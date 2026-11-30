#!/usr/bin/env node
/* Авто-маппинг сайта -> iiko productId + ручные alias'ы. */
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const iiko = JSON.parse(readFileSync(process.argv[2] || resolve(ROOT, 'iiko-menu.snapshot.json'), 'utf8'));
const sandbox = { window: {}, Date, JSON };
runInNewContext(readFileSync(resolve(ROOT, 'assets/data.js'), 'utf8'), sandbox);
const menu = sandbox.window.MENU || [];

const norm = s => String(s || '')
  .toLowerCase()
  .replace(/ё/g, 'е')
  .replace(/[«»"'’“”]/g, '')
  .replace(/[-–—_/.,;:()]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/\s+[.,;]+$/, '');

const iikoItems = (iiko.itemsGroups || []).flatMap(g => g.items || []);
const nomenclatureFile = resolve(ROOT, 'iiko-nomenclature.json');
const nomenclatureItems = (() => {
  try {
    const data = JSON.parse(readFileSync(nomenclatureFile, 'utf8'));
    return (data.items || [])
      .filter(item => item && !item.deleted && item.productId)
      .map(item => ({ productId: item.productId, name: item.name, orderItemType: 'Product' }));
  } catch { return []; }
})();
const byName = new Map();
for (const item of [...iikoItems, ...nomenclatureItems]) {
  const key = norm(item.name);
  if (!key || !item.productId) continue;
  if (!byName.has(key)) byName.set(key, item);
}

const ID_ALIASES = {
  // rolls
  'rolls--0': 'Ролл Цезарь с курицей',
  'rolls--1': 'Ролл Филадельфия',
  'rolls--2': 'Ролл Ойси',
  'rolls--3': 'Ролл Филадельфия шик',
  'rolls--4': 'Ролл Стамбульская ночь',
  'rolls--5': 'Ролл Фуджи',
  'rolls--6': 'Ролл Аляска',
  'rolls--7': 'Ролл Бакинский вечер',
  'rolls--8': 'Ролл Осака',
  'rolls--9': 'Ролл Калифорния с лососем',
  'rolls--10': 'Ролл Калифорния с креветкой',
  'rolls--12': 'Ролл Император',
  'rolls--13': 'Ролл Канада',
  'rolls--14': 'Ролл Бешеный лосось',
  'rolls--15': 'Панко темпура',
  'rolls--16': 'Ролл Цезарь с креветкой',
  'rolls--17': 'Ролл Япоша',
  'rolls--18': 'Банког', // возможная опечатка iiko: Банког/Бангкок
  'rolls--19': 'Ролл Горячая Филадельфия',
  'rolls--20': 'Ролл Горячая калифорния',
  'rolls--21': 'Ролл Горячий шик',
  'rolls--22': 'Ролл Запеченный цезарь',
  'rolls--23': 'Горячий мост',
  'rolls--24': 'Холодный ролл Цезарь',
  'rolls--25': 'Ролл Запеченый спайси',
  'rolls--26': 'Ролл Запеченная Калифорния',

  // pizza
  'pizza--0': 'Пицца Сицилия',
  'pizza--1': 'Пицца Ассорти',
  'pizza--2': 'Пицца Мясная',
  'pizza--3': 'Пицца Жульен',
  'pizza--4': 'Пицца Цезарь',
  'pizza--5': 'Пицца Курица с грибамии',
  'pizza--6': 'Пицца Четыре сыра',
  'pizza--7': 'Пицца Пепперони',
  'pizza--8': 'Пицца Грибная',
  'pizza--9': 'Пицца Куриная',
  'pizza--10': 'Пицца Маргарита',
  'pizza--11': 'Пицца 4 сезона',
  'pizza--12': 'Пицца Охотничья',
  'pizza--13': 'Пицца Барбекю',
  'pizza--14': 'Пицца Ойси',
  'pizza--15': 'Пицца с креветками',
  'pizza--16': 'Пицца с лососем',
  'pizza--17': 'Пицца Море',
  'pizza--18': 'Пицца Молодежная',
  'pizza--19': 'Пицца Мексика (острая)',
  'pizza--20': 'Пицца Турецкая',

  // starters
  'starters--0': 'Картофель по деревенски',
  'starters--1': 'Картофель фри',
  'starters--2': 'Креветки в кляре',
  'starters--5': 'Крылышки куриные острые',
  'starters--6': 'Курица по французски с картофелем по деревенски',
  'starters--7': 'Курица по арабски с картофелем фри',

  // gyro / shawarma
  'gyro--3': 'Гиро сырно-острый',
  'shawarma--0': 'Шаурма в тандыре',
  'shawarma--1': 'Шаурма в булке',
  'shawarma--2': 'Шаурма куриная',

  // sauces
  'sauces--6': 'Соус кетчуп',

  // drinks
  'drinks--0': 'Пепси 2л',
  'drinks--1': 'Пепси 1л',
  'drinks--2': 'Палпи 1л',
  'drinks--4': 'Кока кола ж/б',
  'drinks--5': 'Коко кола 2л',
  'drinks--6': 'Кока кола 1л',
  'drinks--3': 'Натуральный сок 1л',
  'drinks--7': 'GORILLA Mango 0.45',
  'drinks--8': 'Адреналин',

  // pasta / soup / salads / bowls
  'pasta--2': 'Удон с креветкой',
  'soup--0': 'Суп Том Ям',
  'salads--1': 'Салат Греческий',
  'salads--2': 'Салат Креветки с авокадо',
  'salads--3': 'Салат Цезарь с креветкой',
  'bowls--1': 'Боул с курицей',
  'bowls--2': 'Боул с креветкой'
};

const NAME_ALIASES = {
  'адриналин': 'Адреналин',
  'гиро сырно острое': 'Гиро сырно-острый',
  'бангкок': 'Банког'
};

const map = {};
const unmatched = [];
const suggestions = [];

function findIiko(siteTitle, id) {
  if (ID_ALIASES[id]) return byName.get(norm(ID_ALIASES[id])) || null;
  const n = norm(siteTitle);
  return byName.get(n) || byName.get(norm(NAME_ALIASES[n])) || null;
}

for (const cat of menu) {
  (cat.items || []).forEach((item, index) => {
    const id = cat.id + '--' + index;
    const found = findIiko(item.title, id);
    if (found?.productId) {
      map[id] = found.productId;
      if (item.whatsappProductId) map[item.whatsappProductId] = found.productId;
    } else {
      const unmatchedItem = { id, title: item.title, price: item.price, category: cat.title };
      unmatched.push(unmatchedItem);
      suggestions.push({ ...unmatchedItem, suggestion: 'Проверить iiko external menu и вписать productId вручную; productSizeId/modifiers не маппятся автоматически.' });
    }
  });
}

writeFileSync(resolve(ROOT, 'iiko-product-map.json'), JSON.stringify(map, null, 2));
writeFileSync(resolve(ROOT, 'iiko-unmatched.json'), JSON.stringify(unmatched, null, 2));
writeFileSync(resolve(ROOT, 'iiko-unmatched-suggestions.json'), JSON.stringify(suggestions, null, 2));
console.log('mappedProductCount', Object.keys(map).filter(k => k.includes('--')).length, 'menuItemCount', menu.reduce((n, c) => n + (c.items || []).length, 0), 'unmatched', unmatched.length);
