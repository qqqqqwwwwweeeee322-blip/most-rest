#!/usr/bin/env node
/* =====================================================================
   Мост — статический сайт + безопасный бэкенд заказов + iikoCloud
   =====================================================================

   Запуск:
     cd most-rest
     node server.mjs                 # http://127.0.0.1:8000

   Секреты только в .env / переменных окружения, НЕ во фронтенде.
   Реальное пробитие заказов в iiko выключено по умолчанию:
     IIKO_CREATE_ORDERS=0   # dry-run, не отправляет заказ
     IIKO_CREATE_ORDERS=1   # POST /api/1/deliveries/create

   Никогда не коммитьте .env. Никогда не логируйте token/apiKey/clientSecret.
   ===================================================================== */

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const ROOT = resolve(new URL('.', import.meta.url).pathname);
const PORT = Number(process.env.PORT || process.argv[2] || 8000);
const HOST = process.env.HOST || process.argv[3] || '127.0.0.1';

/* ---------- .env локально, без печати секретов ---------- */
loadDotEnv(join(ROOT, '.env'));

const IIKO_API_BASE = (process.env.IIKO_API_BASE || 'https://api-ru.iiko.services').replace(/\/$/, '');
const IIKO_API_LOGIN = process.env.IIKO_API_LOGIN || process.env.IIKO_API_KEY || '';
const IIKO_APP_ID = process.env.IIKO_APP_ID || '';
const IIKO_CLIENT_SECRET = process.env.IIKO_CLIENT_SECRET || '';
const IIKO_ORGANIZATION_ID = process.env.IIKO_ORGANIZATION_ID || '';
const IIKO_TERMINAL_GROUP_ID = process.env.IIKO_TERMINAL_GROUP_ID || '';
const IIKO_MENU_ID = process.env.IIKO_MENU_ID || '';
const IIKO_ORDER_SERVICE_TYPE = process.env.IIKO_ORDER_SERVICE_TYPE || 'DeliveryByCourier';
const IIKO_DELIVERY_ORDER_TYPE_ID = process.env.IIKO_DELIVERY_ORDER_TYPE_ID || process.env.IIKO_ORDER_TYPE_ID || '';
const IIKO_PICKUP_ORDER_TYPE_ID = process.env.IIKO_PICKUP_ORDER_TYPE_ID || process.env.IIKO_ORDER_TYPE_ID || '';
const IIKO_ADDRESS_FORMAT_TYPE = (process.env.IIKO_ADDRESS_FORMAT_TYPE || 'city').toLowerCase();
const IIKO_SOURCE_KEY = process.env.IIKO_SOURCE_KEY || 'most-rest';
const IIKO_CREATE_ORDERS = process.env.IIKO_CREATE_ORDERS === '1' || process.env.IIKO_CREATE_ORDERS === 'true';
const IIKO_CHECK_STOP_LIST = process.env.IIKO_CHECK_STOP_LIST === '1' || process.env.IIKO_CHECK_STOP_LIST === 'true';
const IIKO_PRODUCT_MAP_FILE = process.env.IIKO_PRODUCT_MAP || join(ROOT, 'iiko-product-map.json');
const ORDER_RATE_LIMIT = Number(process.env.ORDER_RATE_LIMIT || 12);
const ORDER_RATE_WINDOW_MS = Number(process.env.ORDER_RATE_WINDOW_MS || 60_000);

/* ---------- Сбербанк Эквайринг (REST register.do/getOrderStatusExtended.do) ---------- */
const PAYMENT_MODE = process.env.PAYMENT_MODE || 'none';
const SBERBANK_API_BASE = (process.env.SBERBANK_API_BASE || 'https://securepayments.sberbank.ru/payment/rest').replace(/\/$/, '');
const SBERBANK_REGISTER_PATH = process.env.SBERBANK_REGISTER_PATH || '/register.do';
const SBERBANK_STATUS_PATH = process.env.SBERBANK_STATUS_PATH || '/getOrderStatusExtended.do';
const SBERBANK_USERNAME = process.env.SBERBANK_USERNAME || process.env.SBERBANK_USER_NAME || '';
const SBERBANK_PASSWORD = process.env.SBERBANK_PASSWORD || '';
const SBERBANK_TOKEN = process.env.SBERBANK_TOKEN || '';
const SBERBANK_RETURN_URL = process.env.SBERBANK_RETURN_URL || '';
const SBERBANK_FAIL_URL = process.env.SBERBANK_FAIL_URL || '';
const SBERBANK_NOTIFICATION_URL = process.env.SBERBANK_NOTIFICATION_URL || '';
const SBERBANK_NOTIFICATION_TOKEN = process.env.SBERBANK_NOTIFICATION_TOKEN || '';
const SBERBANK_CURRENCY = process.env.SBERBANK_CURRENCY || '810';
const SBERBANK_LANGUAGE = process.env.SBERBANK_LANGUAGE || 'ru';
const SBERBANK_TAX_SYSTEM = process.env.SBERBANK_TAX_SYSTEM || '';
const SBERBANK_TAX = process.env.SBERBANK_TAX || '';
const SBERBANK_SESSION_TIMEOUT_SECS = process.env.SBERBANK_SESSION_TIMEOUT_SECS || '600';
const SBERBANK_DRY_RUN = process.env.SBERBANK_DRY_RUN !== '0';
const IIKO_SBERBANK_PAYMENT_TYPE_ID = process.env.IIKO_SBERBANK_PAYMENT_TYPE_ID || '';
const IIKO_SBERBANK_PAYMENT_TYPE_KIND = process.env.IIKO_SBERBANK_PAYMENT_TYPE_KIND || 'Card';
const IIKO_SBERBANK_IS_PROCESSED_EXTERNALLY = process.env.IIKO_SBERBANK_IS_PROCESSED_EXTERNALLY !== '0';
const IIKO_SBERBANK_IS_FISCALIZED_EXTERNALLY = process.env.IIKO_SBERBANK_IS_FISCALIZED_EXTERNALLY !== '0';

function loadDotEnv(file) {
  try {
    if (!existsSync(file)) return;
    const raw = readFileSync(file, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!m) continue;
      const key = m[1];
      let value = m[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch { /* .env необязателен */ }
}

/* ---------- Меню из data.js, без доверия ценам клиента ---------- */
const sandbox = { window: {}, Date, JSON, console: { log() {}, error() {}, warn() {} } };
runInNewContext(readFileSync(join(ROOT, 'assets', 'data.js'), 'utf8'), sandbox);
const RESTAURANT = sandbox.window.RESTAURANT || {};
const MENU = Array.isArray(sandbox.window.MENU) ? sandbox.window.MENU : [];

const menuIndex = new Map();
MENU.forEach(cat => {
  (cat.items || []).forEach((item, index) => {
    const id = cat.id + '--' + index;
    menuIndex.set(id, {
      id,
      categoryId: cat.id,
      title: item.title || 'Блюдо',
      price: Number(item.price) || 0,
      iikoProductId: item.iikoProductId || '',
      whatsappProductId: item.whatsappProductId || '',
      image: item.image || ''
    });
  });
});

let productMap = {};
try {
  if (existsSync(IIKO_PRODUCT_MAP_FILE)) productMap = JSON.parse(readFileSync(IIKO_PRODUCT_MAP_FILE, 'utf8'));
} catch { productMap = {}; }

function productIdFor(item) {
  return item.iikoProductId || productMap[item.id] || productMap[item.whatsappProductId] || '';
}

/* ---------- iiko ---------- */
let tokenCache = { token: '', expiresAt: 0 };

async function iikoFetch(path, body, token, timeoutSeconds = 15) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutSeconds) * 1000);
  try {
    const res = await fetch(IIKO_API_BASE + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        Timeout: String(timeoutSeconds)
      },
      body: JSON.stringify(body || {}),
      signal: controller.signal
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 500) }; }
    if (!res.ok) throw new Error('iiko ' + path + ' HTTP ' + res.status + ' ' + safeError(JSON.stringify(data)));
    return data || {};
  } finally {
    clearTimeout(timer);
  }
}

async function getIikoToken() {
  if (tokenCache.token && tokenCache.expiresAt > Date.now() + 60_000) return tokenCache.token;
  if (!IIKO_API_LOGIN || !IIKO_APP_ID || !IIKO_CLIENT_SECRET) {
    throw new Error('iiko не настроен: нужны IIKO_API_LOGIN, IIKO_APP_ID и IIKO_CLIENT_SECRET на сервере');
  }
  const data = await iikoFetch('/api/v2/access_token', {
    appId: IIKO_APP_ID,
    clientSecret: IIKO_CLIENT_SECRET,
    apiKey: IIKO_API_LOGIN
  }, '', 15);
  const token = data.token || data.accessToken || '';
  if (!token) throw new Error('iiko не вернул token');
  tokenCache = { token, expiresAt: Date.now() + 55 * 60_000 };
  return token;
}

async function waitForCommand(token, correlationId) {
  if (!correlationId || !IIKO_ORGANIZATION_ID) return null;
  let last = null;
  for (let i = 0; i < 12; i++) {
    await new Promise(r => setTimeout(r, i === 0 ? 150 : 400));
    last = await iikoFetch('/api/1/commands/status', {
      organizationId: IIKO_ORGANIZATION_ID,
      correlationId
    }, token, 15);
    const state = last.state || last.status || '';
    if (/success|error/i.test(state)) return last;
  }
  return last;
}

function iikoOrderFrom(order) {
  const itemLines = order.items.map(item => ({
    type: 'Product',
    productId: productIdFor(item),
    price: item.price,
    amount: item.qty,
    positionId: randomUUID(),
    productSizeId: null,
    modifiers: [],
    comboInformation: null
  }));

  const delivery = order.delivery === 'delivery';
  const rawAddress = order.address || '';
  const deliveryPoint = delivery ? {
    coordinates: null,
    externalCartographyId: null,
    comment: order.comment || null,
    address: iikoAddress(rawAddress)
  } : null;

  const orderTypeId = delivery ? IIKO_DELIVERY_ORDER_TYPE_ID : IIKO_PICKUP_ORDER_TYPE_ID;
  const body = {
    organizationId: IIKO_ORGANIZATION_ID,
    terminalGroupId: IIKO_TERMINAL_GROUP_ID || null,
    createOrderSettings: {
      checkStopList: Boolean(IIKO_CHECK_STOP_LIST && IIKO_TERMINAL_GROUP_ID),
      transportToFrontTimeout: Number(process.env.IIKO_TRANSPORT_TO_FRONT_TIMEOUT || 15)
    },
    order: {
      id: order.id,
      externalNumber: order.externalNumber,
      menuId: IIKO_MENU_ID || null,
      phone: order.phone,
      orderServiceType: orderTypeId ? undefined : (delivery ? IIKO_ORDER_SERVICE_TYPE : 'DeliveryByClient'),
      orderTypeId: orderTypeId || undefined,
      deliveryPoint,
      customer: { type: 'one-time', name: order.customerName },
      comment: buildComment(order),
      items: itemLines,
      payments: order.payments || null,
      sourceKey: IIKO_SOURCE_KEY,
      completeBefore: null
    }
  };

  // JSON.stringify удалит undefined
  return JSON.parse(JSON.stringify(body));
}

function iikoAddress(raw) {
  if (IIKO_ADDRESS_FORMAT_TYPE === 'legacy') {
    return {
      type: 'legacy',
      street: { name: raw, city: process.env.IIKO_CITY || RESTAURANT.city || '' },
      house: process.env.IIKO_HOUSE || extractHouse(raw) || '1',
      building: null,
      flat: null,
      index: null,
      floor: null,
      entrance: null
    };
  }
  return { type: 'city', line1: raw };
}

function extractHouse(raw) {
  const m = String(raw).match(/\d+[\/\d]*[а-яa-z]?/i);
  return m ? m[0] : '';
}

function buildComment(order) {
  const parts = [order.comment || '', order.time ? 'Время: ' + order.time : ''];
  const d = RESTAURANT.delivery || {};
  const radiusKm = d.radiusKm ?? 3;
  const freeFromRub = d.freeFromRub ?? 800;
  parts.push(order.delivery === 'delivery'
    ? `Доставка в радиусе ${radiusKm} км; от ${freeFromRub} ₽ бесплатно, ниже — тариф такси`
    : 'Самовывоз');
  return parts.filter(Boolean).join('\n').slice(0, 1000);
}

async function createIikoDelivery(order) {
  if (!IIKO_ORGANIZATION_ID) throw new Error('iiko не настроен: нужен IIKO_ORGANIZATION_ID');
  const missing = order.items.filter(i => !productIdFor(i)).map(i => i.title || i.name || i.id);
  if (missing.length) throw new Error('Нет iiko productId для позиций: ' + missing.join(', '));

  const token = await getIikoToken();
  const body = iikoOrderFrom(order);
  const created = await iikoFetch('/api/1/deliveries/create', body, token, 25);
  const correlationId = created.correlationId || created.commandId || '';
  const command = await waitForCommand(token, correlationId);
  const state = command ? (command.state || command.status || '') : '';
  if (/error/i.test(state)) throw new Error('iiko command error: ' + safeError(JSON.stringify(command)));
  return { iikoStatus: 'sent', correlationId, command, orderId: body.order.id, externalNumber: body.order.externalNumber };
}

/* ---------- Сбербанк Эквайринг ---------- */
const pendingPayments = new Map();

function paymentAmountKopecks(order) {
  return Math.round(((order.total || 0) + (order.deliveryFee || 0)) * 100);
}

function paymentReady(order) {
  const d = RESTAURANT.delivery || {};
  const freeFrom = d.freeFromRub ?? 800;
  // Текущий сервер не знает тариф такси. Ниже 800₽ в доставке итоговая сумма неизвестна.
  if (order.delivery === 'delivery' && (order.total || 0) < freeFrom && !order.deliveryFee) return false;
  return paymentAmountKopecks(order) > 0;
}

function sberbankAuthParams() {
  const params = new URLSearchParams();
  if (SBERBANK_TOKEN) params.set('token', SBERBANK_TOKEN);
  else {
    if (SBERBANK_USERNAME) params.set('userName', SBERBANK_USERNAME);
    if (SBERBANK_PASSWORD) params.set('password', SBERBANK_PASSWORD);
  }
  return params;
}

async function sberbankForm(path, params, timeoutSeconds = 15) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, timeoutSeconds) * 1000);
  try {
    const res = await fetch(SBERBANK_API_BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: controller.signal
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text.slice(0, 500) }; }
    if (!res.ok) throw new Error('Sberbank HTTP ' + res.status + ' ' + safeError(JSON.stringify(data)));
    return data || {};
  } finally {
    clearTimeout(timer);
  }
}

function sberbankReceipt(order, amountKopecks) {
  const items = order.items.map(item => {
    const quantity = item.qty;
    const price = Math.round(item.price * 100);
    return {
      name: item.title.slice(0, 128),
      quantity,
      price,
      sum: price * quantity,
      tax: SBERBANK_TAX || undefined,
      paymentObject: 'commodity',
      paymentMethod: 'full_prepayment',
      measurementUnit: 'piece'
    };
  });
  if (order.deliveryFee > 0) {
    items.push({ name: 'Доставка', quantity: 1, price: Math.round(order.deliveryFee * 100), sum: Math.round(order.deliveryFee * 100), tax: SBERBANK_TAX || undefined, paymentObject: 'service', paymentMethod: 'full_prepayment', measurementUnit: 'piece' });
  }
  return JSON.parse(JSON.stringify({
    taxSystem: SBERBANK_TAX_SYSTEM || undefined,
    phone: order.phone,
    items
  }));
}

async function registerSberbankPayment(order) {
  if (!paymentReady(order)) throw new HttpError(400, 'Нельзя рассчитать итоговую сумму оплаты: доставка ниже 800 ₽ по тарифу такси; нужен deliveryFee/отдельный способ оплаты');
  if (!SBERBANK_DRY_RUN && !SBERBANK_TOKEN && (!SBERBANK_USERNAME || !SBERBANK_PASSWORD)) throw new HttpError(500, 'Sberbank не настроен: SBERBANK_TOKEN или SBERBANK_USERNAME/SBERBANK_PASSWORD');
  if (!SBERBANK_DRY_RUN && !SBERBANK_RETURN_URL) throw new HttpError(500, 'Sberbank не настроен: SBERBANK_RETURN_URL');
  if (!SBERBANK_DRY_RUN && !IIKO_SBERBANK_PAYMENT_TYPE_ID) throw new HttpError(500, 'iiko не настроен: IIKO_SBERBANK_PAYMENT_TYPE_ID');

  const orderNumber = order.externalNumber;
  const amount = paymentAmountKopecks(order);
  const pending = { order, orderNumber, bankOrderId: null, amount, currency: SBERBANK_CURRENCY, status: 'created' };
  pendingPayments.set(orderNumber, pending);

  if (SBERBANK_DRY_RUN) {
    pending.status = 'sberbank-dry-run';
    return { ok: true, paymentRequired: true, sberbankStatus: 'dry-run', formUrl: null, orderNumber, amount, currency: SBERBANK_CURRENCY, message: 'Сбербанк не вызван; SBERBANK_DRY_RUN=1' };
  }

  const params = sberbankAuthParams();
  params.set('orderNumber', orderNumber);
  params.set('amount', String(amount));
  params.set('currency', SBERBANK_CURRENCY);
  params.set('language', SBERBANK_LANGUAGE);
  params.set('returnUrl', SBERBANK_RETURN_URL);
  params.set('failUrl', SBERBANK_FAIL_URL || SBERBANK_RETURN_URL);
  params.set('description', ('Заказ ' + orderNumber + ' ' + (RESTAURANT.name || 'Семейное пространство - Мост')).slice(0, 512));
  params.set('sessionTimeoutSecs', SBERBANK_SESSION_TIMEOUT_SECS);
  params.set('jsonParams', JSON.stringify({ orderNumber }));
  params.set('receipt', JSON.stringify(sberbankReceipt(order, amount)));
  if (SBERBANK_NOTIFICATION_URL) params.set('notificationUrl', SBERBANK_NOTIFICATION_URL); // игнорируем, если Сбер требует настройку в кабинете

  const data = await sberbankForm(SBERBANK_REGISTER_PATH, params, 25);
  if (String(data.errorCode || '0') !== '0' || !data.formUrl) throw new HttpError(502, 'Sberbank register error: ' + safeError(data.errorMessage || JSON.stringify(data)));
  pending.bankOrderId = data.orderId || null;
  pending.status = 'registered';
  return { ok: true, paymentRequired: true, sberbankStatus: 'registered', formUrl: data.formUrl, orderId: data.orderId, orderNumber, amount, currency: SBERBANK_CURRENCY };
}

async function verifySberbankStatus({ orderId, orderNumber }) {
  const params = sberbankAuthParams();
  if (orderId) params.set('orderId', orderId);
  if (orderNumber) params.set('orderNumber', orderNumber);
  params.set('language', SBERBANK_LANGUAGE);
  return sberbankForm(SBERBANK_STATUS_PATH, params, 15);
}

async function handleSberbankNotification(body) {
  const orderNumber = String(body.orderNumber || body.order_number || '');
  const orderId = String(body.orderId || body.order_id || '');
  const pending = pendingPayments.get(orderNumber);
  if (!pending) throw new HttpError(404, 'Неизвестный orderNumber');

  const status = await verifySberbankStatus({ orderId: orderId || pending.bankOrderId, orderNumber });
  const paid = String(status.orderStatus) === '2' || /paid|success/i.test(status.paymentState || status.status || '');
  const amountOk = status.amount == null || Number(status.amount) === pending.amount;
  const currencyOk = !status.currency || String(status.currency) === String(pending.currency);
  const orderNumberOk = !status.orderNumber || status.orderNumber === pending.orderNumber;
  if (!paid || !amountOk || !currencyOk || !orderNumberOk || String(status.errorCode || '0') !== '0') {
    pending.status = 'not-paid';
    return { ok: false, paid: false, orderNumber, status };
  }

  pending.status = 'paid';
  const paymentTypeId = IIKO_SBERBANK_PAYMENT_TYPE_ID;
  const payments = paymentTypeId ? [{
    paymentTypeKind: IIKO_SBERBANK_PAYMENT_TYPE_KIND,
    sum: pending.amount / 100,
    paymentTypeId,
    isProcessedExternally: IIKO_SBERBANK_IS_PROCESSED_EXTERNALLY,
    isFiscalizedExternally: IIKO_SBERBANK_IS_FISCALIZED_EXTERNALLY
  }] : null;

  if (!IIKO_CREATE_ORDERS) {
    pending.status = 'paid-iiko-dry-run';
    return { ok: true, paid: true, orderNumber, iikoStatus: 'dry-run', payments, iikoOrder: iikoOrderFrom({ ...pending.order, payments }) };
  }

  if (!paymentTypeId) throw new HttpError(500, 'iiko Sberbank paymentTypeId не настроен');
  const iiko = await createIikoDelivery({ ...pending.order, payments });
  pending.status = 'paid-iiko-sent';
  return { ok: true, paid: true, orderNumber, iikoStatus: 'sent', ...iiko };
}

/* ---------- Проверка заказа; цены берём с сервера ---------- */
function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  if (d.length === 10) d = '7' + d;
  if (d.length === 11 && d[0] === '7') return '+' + d;
  if (d.length >= 8 && d.length <= 15) return '+' + d;
  return '';
}

function buildOrder(body) {
  const name = String(body.customerName || body.name || '').trim().slice(0, 80);
  const phone = normalizePhone(body.phone);
  const delivery = body.delivery === 'delivery' ? 'delivery' : 'pickup';
  const address = String(body.address || '').trim().slice(0, 300);
  const comment = String(body.comment || '').trim().slice(0, 800);
  const time = String(body.time || '').trim().slice(0, 120);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (name.length < 2) throw new HttpError(400, 'Укажите имя');
  if (!phone) throw new HttpError(400, 'Укажите корректный телефон');
  if (delivery === 'delivery' && address.length < 5) throw new HttpError(400, 'Укажите адрес доставки');
  if (!rawItems.length) throw new HttpError(400, 'Корзина пуста');

  const items = rawItems.map(raw => {
    const id = String(raw.id || raw.menuItemId || '');
    const known = menuIndex.get(id);
    if (!known) throw new HttpError(400, 'Неизвестная позиция меню: ' + id);
    const qty = Math.floor(Number(raw.qty ?? raw.amount ?? 1));
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) throw new HttpError(400, 'Некорректное количество');
    return { ...known, qty, title: known.title, name: known.title, price: known.price };
  });

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const orderId = randomUUID();
  const externalNumber = 'most-' + Date.now().toString(36) + '-' + orderId.slice(0, 8);
  return {
    id: orderId,
    externalNumber,
    customerName: name,
    phone,
    delivery,
    address,
    time,
    comment,
    items,
    total
  };
}

/* ---------- HTTP ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf'
};

const hits = new Map();
function rateLimit(req) {
  const key = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const list = (hits.get(key) || []).filter(t => now - t < ORDER_RATE_WINDOW_MS);
  list.push(now);
  hits.set(key, list);
  return list.length <= ORDER_RATE_LIMIT;
}

function send(res, status, data, headers = {}) {
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': typeof data === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', ...headers });
  res.end(body);
}

async function readJson(req, limit = 1_000_000) {
  let size = 0; const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'Слишком большой запрос');
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  try { return raw ? JSON.parse(raw) : {}; } catch { throw new HttpError(400, 'Некорректный JSON'); }
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function safeError(message) {
  let s = String(message || '');
  for (const secret of [IIKO_API_LOGIN, IIKO_CLIENT_SECRET, IIKO_APP_ID, tokenCache.token]) {
    if (secret && secret.length > 4) s = s.split(secret).join('[redacted]');
  }
  return s.slice(0, 500);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://' + HOST);

    if (url.pathname === '/api/health') return send(res, 200, { ok: true });

    if (url.pathname === '/api/iiko/status') {
      return send(res, 200, {
        apiBase: IIKO_API_BASE,
        apiLoginSet: Boolean(IIKO_API_LOGIN),
        appIdSet: Boolean(IIKO_APP_ID),
        clientSecretSet: Boolean(IIKO_CLIENT_SECRET),
        organizationIdSet: Boolean(IIKO_ORGANIZATION_ID),
        terminalGroupIdSet: Boolean(IIKO_TERMINAL_GROUP_ID),
        orderTypeIdSet: Boolean(IIKO_DELIVERY_ORDER_TYPE_ID || IIKO_PICKUP_ORDER_TYPE_ID),
        menuIdSet: Boolean(IIKO_MENU_ID),
        menuItemCount: menuIndex.size,
        mappedProductCount: Array.from(menuIndex.values()).filter(productIdFor).length,
        createOrders: IIKO_CREATE_ORDERS
      });
    }

    if (url.pathname === '/api/payments/status') {
      return send(res, 200, {
        paymentMode: PAYMENT_MODE,
        sberbankApiBase: SBERBANK_API_BASE,
        sberbankConfigured: Boolean(SBERBANK_TOKEN || (SBERBANK_USERNAME && SBERBANK_PASSWORD)),
        returnUrlSet: Boolean(SBERBANK_RETURN_URL),
        notificationUrlSet: Boolean(SBERBANK_NOTIFICATION_URL),
        notificationTokenSet: Boolean(SBERBANK_NOTIFICATION_TOKEN),
        sberbankDryRun: SBERBANK_DRY_RUN,
        sberbankCurrency: SBERBANK_CURRENCY,
        iikoSberbankPaymentTypeIdSet: Boolean(IIKO_SBERBANK_PAYMENT_TYPE_ID),
        iikoCreateOrders: IIKO_CREATE_ORDERS,
        persistentPaymentStore: false,
        pendingPayments: pendingPayments.size
      });
    }

    if (url.pathname === '/api/payments/sberbank/create' && req.method === 'POST') {
      if (!rateLimit(req)) throw new HttpError(429, 'Слишком много заказов, попробуйте позже');
      const order = buildOrder(await readJson(req));
      const payment = await registerSberbankPayment(order);
      return send(res, 200, { orderId: order.id, externalNumber: order.externalNumber, total: order.total, ...payment });
    }

    if ((url.pathname === '/api/payments/sberbank/notify' || url.pathname === '/api/payments/sberbank/sync') && req.method === 'POST') {
      const body = await readJson(req);
      if (SBERBANK_NOTIFICATION_TOKEN && url.pathname.endsWith('/notify')) {
        const token = req.headers['x-notification-token'] || req.headers.authorization?.replace(/^Bearer\s+/i, '') || body.token || '';
        if (token !== SBERBANK_NOTIFICATION_TOKEN) throw new HttpError(401, 'Bad notification token');
      }
      const result = await handleSberbankNotification(body);
      return send(res, 200, result);
    }

    if (url.pathname === '/api/orders' && req.method === 'POST') {
      if (!rateLimit(req)) throw new HttpError(429, 'Слишком много заказов, попробуйте позже');
      const body = await readJson(req);
      const order = buildOrder(body);
      const missingProductIds = order.items.filter(i => !productIdFor(i)).map(i => ({ id: i.id, title: i.title }));

      if (PAYMENT_MODE === 'sberbank') {
        if (missingProductIds.length) throw new HttpError(400, 'Нет iiko productId для позиций: ' + missingProductIds.map(x => x.title).join(', '));
        const payment = await registerSberbankPayment(order);
        return send(res, 200, { orderId: order.id, externalNumber: order.externalNumber, total: order.total, ...payment });
      }

      if (!IIKO_CREATE_ORDERS) {
        const iikoOrder = iikoOrderFrom(order);
        return send(res, 200, {
          ok: true,
          orderId: order.id,
          externalNumber: order.externalNumber,
          total: order.total,
          iikoStatus: 'dry-run',
          missingProductIds,
          iikoOrder,
          message: 'Заказ проверен сервером, но не отправлен в iiko: IIKO_CREATE_ORDERS=0'
        });
      }

      if (missingProductIds.length) throw new HttpError(400, 'Нет iiko productId для позиций: ' + missingProductIds.map(x => x.title).join(', '));
      const iiko = await createIikoDelivery(order);
      return send(res, 200, { ok: true, orderId: order.id, externalNumber: order.externalNumber, total: order.total, iikoStatus: 'sent', ...iiko });
    }

    if (url.pathname.startsWith('/api/')) throw new HttpError(404, 'API not found');

    if (url.pathname === '/payment/sberbank/return' || url.pathname === '/payment-return.html') {
      const body = await readFile(join(ROOT, 'payment-return.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(body);
      return;
    }

    /* статические файлы + защита секретов */
    let pathname = decodeURIComponent(url.pathname);
    pathname = normalize(pathname).replace(/^([/\\])+/, '');
    if (isBlockedStatic(pathname)) throw new HttpError(403, 'Forbidden');
    let filePath = join(ROOT, pathname);
    if (!(filePath === ROOT || filePath.startsWith(ROOT + '/'))) throw new HttpError(403, 'Forbidden');
    const s = await stat(filePath).catch(() => null);
    if (s?.isDirectory()) filePath = join(filePath, 'index.html');
    else if (!s && !extname(filePath)) filePath = join(ROOT, 'index.html');
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': MIME[extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch (err) {
    const status = err.status || (err.name === 'AbortError' ? 504 : 500);
    const message = safeError(err.message || 'Server error');
    if (status >= 500) console.error('request error:', message);
    send(res, status, { ok: false, error: message });
  }
});

function isBlockedStatic(pathname) {
  const p = pathname.replace(/\\/g, '/');
  if (!p) return false;
  const parts = p.split('/');
  return parts.some(part => part === '.env' || part === '.env.local' || part === '.git' || part === 'node_modules' || part === '.local' || part.startsWith('.env.')) ||
    p === '.env' || p.startsWith('.env/') || p.startsWith('data/') || p.endsWith('.log');
}

server.listen(PORT, HOST, () => {
  console.log('Семейное пространство - Мост: http://' + HOST + ':' + PORT);
  console.log('iiko create orders:', IIKO_CREATE_ORDERS ? 'enabled' : 'dry-run');
});
