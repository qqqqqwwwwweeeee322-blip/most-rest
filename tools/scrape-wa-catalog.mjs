#!/usr/bin/env node
/* =====================================================================
   Массовая выгрузка WhatsApp-каталога через вошедший WhatsApp Web
   ---------------------------------------------------------------------
   Смысл: публичная ссылка wa.me/c/... не отдаёт товары. Если вы сами
   залогинены в WhatsApp Web, браузер уже получил каталог. Скрипт
   подключается к локальному Chrome/Chromium DevTools Protocol и выгружает
   DOM, текст, картинки, сетевые/WebSocket-данные и скриншот.

   1. Запустите браузер с отладкой (НЕ на машине, которую не контролируете):

      chromium --remote-debugging-port=9222 --user-data-dir=/tmp/wa-debug https://web.whatsapp.com

   2. Войдите в WhatsApp по QR вручную.
   3. Откройте каталог, например:

      https://web.whatsapp.com/catalog/79289875801

   4. Прокрутите каталог до конца хотя бы раз.
   5. Запустите:

      node tools/scrape-wa-catalog.mjs http://127.0.0.1:9222 wa-catalog-export

   Выход в папку wa-catalog-export:
     catalog.json    кандидаты, текст, картинки, мета
     page.txt        видимый текст страницы
     dom.html        HTML как есть
     images.json     <img> и CSS background-image
     websocket.json  перехваченные WS-фреймы (для разбора, не секреты!)
     network.json    JSON-ответы
     screenshot.png  скриншот текущей страницы
     images/         скачанные картинки, если ссылки доступны

   ВАЖНО: выгрузка может содержать ваши личные данные из сессии.
   Секреты/токены не печатаются, но проверьте файлы перед передачей дальше.
   ===================================================================== */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const cdpBase = (process.argv[2] || 'http://127.0.0.1:9222').replace(/\/$/, '');
const outDir = resolve(process.argv[3] || 'wa-catalog-export');
const filter = process.argv[4] || 'catalog';
const settleMs = Number(process.argv[5] || 2500);

mkdirSync(join(outDir, 'images'), { recursive: true });

function log(...args) { console.log(...args); }

async function listTargets() {
  const res = await fetch(cdpBase + '/json');
  if (!res.ok) throw new Error('CDP /json failed: ' + res.status);
  return res.json();
}

let targets = (await listTargets()).filter(t =>
  t.type === 'page' &&
  /web\.whatsapp\.com/i.test(t.url) &&
  (filter ? t.url.toLowerCase().includes(filter.toLowerCase()) : true)
);
if (!targets.length) {
  targets = (await listTargets()).filter(t => t.type === 'page' && /web\.whatsapp\.com/i.test(t.url));
}
if (!targets.length) {
  console.error('Не нашёл открытую вкладку web.whatsapp.com. Откройте каталог и войдите в аккаунт.');
  process.exit(1);
}

const target = targets[0];
log('Подключаюсь к вкладке:', target.url);

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolveOpen, reject) => {
  ws.addEventListener('open', resolveOpen, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

let id = 0;
const pending = new Map();
const webSocketFrames = [];
const networkResponses = [];
const requests = new Map();

ws.addEventListener('message', async e => {
  let msg;
  try { msg = JSON.parse(e.data); } catch { return; }
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); return; }

  if (msg.method === 'Network.webSocketFrameReceived' || msg.method === 'Network.webSocketFrameSent') {
    webSocketFrames.push({ method: msg.method, ...msg.params });
  }
  if (msg.method === 'Network.responseReceived') {
    const r = msg.params.response;
    requests.set(msg.params.requestId, { url: r.url, mime: r.mimeType, status: r.status });
  }
  if (msg.method === 'Network.loadingFinished') {
    const info = requests.get(msg.params.requestId);
    if (!info) return;
    if (!/json|javascript|text/i.test(info.mime || '')) return;
    try {
      const body = await send('Network.getResponseBody', { requestId: msg.params.requestId });
      const text = body.result?.body || '';
      if (!text) return;
      if (looksSecret(text)) return; // не сохраняем ответы с токенами/секретами
      networkResponses.push({ ...info, body: text.slice(0, 2_000_000) });
    } catch { /* body not available */ }
  }
});

function send(method, params = {}) {
  const n = ++id;
  return new Promise(resolveSend => { pending.set(n, resolveSend); ws.send(JSON.stringify({ id: n, method, params })); });
}

function looksSecret(text) {
  const t = text.slice(0, 5000).toLowerCase();
  return /(access_token|refresh_token|id_token|app_secret|client_secret|password|authorization|bearer\s|set-cookie|"token"\s*:|"secret"\s*:)/i.test(t);
}

async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.result?.exceptionDetails) throw new Error(JSON.stringify(res.result.exceptionDetails));
  return res.result?.result?.value;
}

await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });

await new Promise(r => setTimeout(r, settleMs));

const pageExtractionScript = `(${function extractCatalog() {
  var priceRe = /(?:₽|руб\.?|rub\.?|RUB|\d[\d\s]{1,9}(?:[.,]\d{1,2})?\s*(?:₽|руб\.?|rub\.?|RUB))/i;
  function txt(el) { return ((el && (el.innerText || el.textContent)) || '').replace(/\s+/g, ' ').trim(); }
  function imgList(root) {
    var imgs = [];
    (root || document).querySelectorAll('img').forEach(function (img) {
      imgs.push({ src: img.src, alt: img.alt || '', naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, className: String(img.className || '') });
    });
    return imgs;
  }
  var text = document.body ? document.body.innerText : '';
  var images = imgList(document);
  var links = [];
  document.querySelectorAll('a[href]').forEach(function (a) { links.push(a.href); });
  var backgrounds = [];
  document.querySelectorAll('*').forEach(function (el) {
    var bg = getComputedStyle(el).backgroundImage;
    if (bg && bg !== 'none' && /url\(/i.test(bg)) backgrounds.push({ backgroundImage: bg, tag: el.tagName, className: String(el.className || '') });
  });
  var products = [];
  var seen = {};
  function selfProductUrl(el) {
    var a = el.closest ? el.closest('a[href]') : null;
    return a ? a.href : '';
  }
  function addProduct(el) {
    var t = txt(el);
    if (!t || t.length < 3 || t.length > 900) return;
    if (!priceRe.test(t) && !el.querySelector('img')) return;
    var key = t + '|' + (el.querySelector('img') && el.querySelector('img').src || '');
    if (seen[key]) return;
    seen[key] = true;
    var img = el.querySelector('img');
    products.push({
      text: t,
      image: img ? img.src : '',
      alt: img ? (img.alt || '') : '',
      className: String(el.className || ''),
      tag: el.tagName,
      url: selfProductUrl(el)
    });
  }
  document.querySelectorAll('[role="listitem"], article, [data-testid*="product" i], [data-testid*="catalog" i], [class*="product" i], [class*="Product"], [class*="catalog" i], [class*="Catalog"]').forEach(addProduct);
  if (!products.length) {
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.children.length > 12) return;
      if (priceRe.test(txt(el)) && txt(el).length < 500) addProduct(el);
    });
  }
  return {
    url: location.href,
    title: document.title,
    text: text,
    images: images,
    backgrounds: backgrounds,
    products: products,
    links: links
  };
}})()`;

const extracted = await evaluate(pageExtractionScript);
const domHtml = await evaluate('document.documentElement.outerHTML');

let screenshotBase64 = '';
try {
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  screenshotBase64 = shot.result?.data || '';
} catch { /* screenshot optional */ }

// пытаемся скачать картинки каталога (не секреты); ошибки не критичны
const imageUrls = new Set();
(extracted?.images || []).forEach(i => { if (/^https?:/i.test(i.src)) imageUrls.add(i.src); });
(extracted?.products || []).forEach(p => { if (/^https?:/i.test(p.image)) imageUrls.add(p.image); });

const downloaded = [];
let n = 0;
for (const url of imageUrls) {
  try {
    const res = await fetch(url);
    if (!res.ok) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get('content-type') || '';
    let ext = '.jpg';
    if (/png/i.test(type)) ext = '.png';
    else if (/webp/i.test(type)) ext = '.webp';
    else if (/gif/i.test(type)) ext = '.gif';
    const name = String(++n).padStart(3, '0') + ext;
    writeFileSync(join(outDir, 'images', name), buf);
    downloaded.push({ url, file: 'images/' + name, bytes: buf.length, type });
  } catch { /* пропускаем недоступные картинки */ }
}

const catalog = {
  generatedAt: new Date().toISOString(),
  cdpTarget: { url: target.url, title: target.title },
  ...extracted,
  downloadedImages: downloaded
};

writeFileSync(join(outDir, 'catalog.json'), JSON.stringify(catalog, null, 2));
writeFileSync(join(outDir, 'page.txt'), extracted?.text || '');
writeFileSync(join(outDir, 'dom.html'), domHtml || '');
writeFileSync(join(outDir, 'images.json'), JSON.stringify({ images: extracted?.images || [], backgrounds: extracted?.backgrounds || [], downloaded }, null, 2));
writeFileSync(join(outDir, 'websocket.json'), JSON.stringify(webSocketFrames, null, 2));
writeFileSync(join(outDir, 'network.json'), JSON.stringify(networkResponses, null, 2));
if (screenshotBase64) writeFileSync(join(outDir, 'screenshot.png'), Buffer.from(screenshotBase64, 'base64'));

log('Готово:', outDir);
log('Текстовый кандидатов:', (extracted?.products || []).length, '| картинок:', imageUrls.size, '| скачано:', downloaded.length, '| WS-фреймов:', webSocketFrames.length);

ws.close();
