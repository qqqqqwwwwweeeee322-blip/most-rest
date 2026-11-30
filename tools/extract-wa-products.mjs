#!/usr/bin/env node
/* =====================================================================
   Вытаскивает данные товара WhatsApp из ПУБЛИЧНОЙ ссылки на товар
   ---------------------------------------------------------------------
   Выяснилось: публичная ссылка на каталог не отдаёт список товаров, но
   ссылка на конкретный товар отдаёт Open Graph мета:

     https://wa.me/p/7075039819291536/79289875801
     https://web.whatsapp.com/product/7075039819291536/79289875801

   Обычно страница содержит:
     <title>... from *Название* on WhatsApp</title>
     og:title, og:description, og:image
     meta description: "Описание · RUB380.00"

   Скрипт берёт одну/несколько ссылок, файл .txt со ссылками по строкам,
   либо wa-catalog-export/catalog.json, скачивает страницы и картинки,
   выдаёт products.json / products.csv / products-data.js.

   Примеры:
     node tools/extract-wa-products.mjs https://wa.me/p/7075039819291536/79289875801
     node tools/extract-wa-products.mjs links.txt wa-products
     node tools/extract-wa-products.mjs wa-catalog-export/catalog.json wa-products
   ===================================================================== */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';

const inputs = process.argv.slice(2);
const args = [];          // источники: ссылки, .txt, .json
const plain = [];         // остальное: папка вывода
let outDir = resolve('wa-products');

for (const input of inputs) {
  if (input.startsWith('http') || input.endsWith('.json') || input.endsWith('.txt')) args.push(input);
  else plain.push(input);
}
if (plain.length) outDir = resolve(plain[plain.length - 1]);

if (!args.length) {
  console.error('Нужна ссылка wa.me/p/... или файл со ссылками, или catalog.json.');
  process.exit(1);
}

mkdirSync(join(outDir, 'images'), { recursive: true });

const urls = new Set();
for (const input of args) {
  if (input.startsWith('http')) { addUrl(input); continue; }
  const path = resolve(input);
  const raw = readFileSync(path, 'utf8');
  if (input.endsWith('.json')) collectFromJson(JSON.parse(raw));
  else raw.split(/\s+/).forEach(addUrl);
}

function addUrl(value) {
  if (!value || typeof value !== 'string') return;
  const cleaned = value.trim().replace(/&amp;/g, '&');
  const re = /(?:wa\.me\/p|web\.whatsapp\.com\/product|wa\.me\/product|whatsapp:\/\/product)\/(\d+)\/(\d+)/gi;
  let match;
  while ((match = re.exec(cleaned)) !== null) {
    urls.add('https://wa.me/p/' + match[1] + '/' + match[2]);
  }
  // если передали чистый wa.me-URL без https, тоже поддерживаем
  if (!/^https?:/i.test(cleaned)) {
    const bare = cleaned.match(/^(?:wa\.me\/p|web\.whatsapp\.com\/product|wa\.me\/product|whatsapp:\/\/product)\/(\d+)\/(\d+)/i);
    if (bare) urls.add('https://wa.me/p/' + bare[1] + '/' + bare[2]);
  }
}

function normalizeProductUrl(value) {
  if (!value || typeof value !== 'string') return '';
  const cleaned = value.trim().replace(/&amp;/g, '&');
  const m = cleaned.match(/https?:\/\/[^\s"']+/i);
  const s = m ? m[0] : cleaned;
  const match = s.match(/(?:wa\.me\/p|web\.whatsapp\.com\/product|wa\.me\/product|whatsapp:\/\/product)\/(\d+)\/(\d+)/i);
  if (!match) return '';
  return 'https://wa.me/p/' + match[1] + '/' + match[2];
}

function collectFromJson(node) {
  if (!node) return;
  if (typeof node === 'string') { addUrl(node); return; }
  if (Array.isArray(node)) { node.forEach(collectFromJson); return; }
  if (typeof node === 'object') Object.values(node).forEach(collectFromJson);
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ');
}

function getMeta(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    new RegExp('<meta[^>]+(?:property|name)=["\']' + escaped + '["\'][^>]+content=["\']([^"\']*)["\'][^>]*>', 'i'),
    new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + escaped + '["\'][^>]*>', 'i')
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return decodeEntities(m[1]).trim();
  }
  return '';
}

function getTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return decodeEntities(m ? m[1] : '').replace(/\s+/g, ' ').trim();
}

function cleanName(s) {
  return String(s || '')
    .replace(/\s+from\s+\*[^*]*\*\s+on\s+WhatsApp\.?/i, '')
    .replace(/\s+on\s+WhatsApp\.?$/i, '')
    .replace(/\s+from\s+\*[^*]*\*\.?$/i, '')
    .trim();
}

function parseMoney(s) {
  const m = String(s || '').match(/(?:RUB|₽|руб\.?)\s*([\d\s]+(?:[.,]\d{1,2})?)/i) ||
            String(s || '').match(/([\d\s]+(?:[.,]\d{1,2})?)\s*(?:RUB|₽|руб\.?)/i);
  if (!m) return null;
  const num = parseFloat(m[1].replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(num) ? num : null;
}

async function download(url, index) {
  try {
    const res = await fetch(url);
    if (!res.ok) return '';
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get('content-type') || '';
    let ext = extname(new URL(url).pathname) || '.jpg';
    if (!/\.(jpg|jpeg|png|webp|gif)$/i.test(ext)) ext = '.jpg';
    if (/png/i.test(type)) ext = '.png';
    else if (/webp/i.test(type)) ext = '.webp';
    const file = String(index + 1).padStart(3, '0') + ext;
    writeFileSync(join(outDir, 'images', file), buf);
    return 'images/' + file;
  } catch { return ''; }
}

const products = [];
let index = 0;
for (const url of urls) {
  const match = url.match(/wa\.me\/p\/(\d+)\/(\d+)/);
  const html = await (await fetch(url)).text();
  const ogTitle = cleanName(getMeta(html, 'og:title') || getTitle(html));
  const metaDesc = getMeta(html, 'og:description') || getMeta(html, 'description');
  const [descriptionRaw, priceRaw] = metaDesc.split(/\s*·\s*/);
  const image = getMeta(html, 'og:image');
  const savedImage = image ? await download(image, index) : '';
  const price = parseMoney(metaDesc);
  products.push({
    id: match ? match[1] : '',
    phone: match ? match[2] : '',
    title: ogTitle,
    description: (descriptionRaw || '').replace(/\s*·\s*(?:RUB|₽|руб\.?).*$/i, '').trim(),
    price,
    currency: 'RUB',
    image,
    savedImage,
    source: url
  });
  index++;
  console.log('OK', url, '->', ogTitle || '(без названия)');
}

function csvEscape(v) {
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const csvHeader = ['id', 'title', 'description', 'price', 'currency', 'image', 'savedImage', 'source'];
const csv = [csvHeader.join(','), ...products.map(p => csvHeader.map(k => csvEscape(p[k])).join(','))].join('\n');

const dataJs = `window.MENU = [{\n  id: 'whatsapp',\n  title: 'WhatsApp каталог',\n  items: [\n` +
  products.map(p =>
    `    { title: ${JSON.stringify(p.title)}, desc: ${JSON.stringify(p.description)}, price: ${p.price == null ? 0 : p.price}, image: ${JSON.stringify(p.savedImage ? outDir + '/' + p.savedImage : p.image || '')} }`
  ).join(',\n') +
  `\n  ]\n}];\n`;

writeFileSync(join(outDir, 'products.json'), JSON.stringify(products, null, 2));
writeFileSync(join(outDir, 'products.csv'), csv);
writeFileSync(join(outDir, 'products-data.js'), dataJs);
console.log('Готово:', outDir, '| товаров:', products.length);
