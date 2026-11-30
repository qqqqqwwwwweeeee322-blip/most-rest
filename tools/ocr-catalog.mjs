#!/usr/bin/env node
/* =====================================================================
   Массовое распознавание текста каталога (OCR)
   ---------------------------------------------------------------------
   Складываете скриншоты карточек WhatsApp-каталога в папку скриншотов
   (по умолчанию most-rest/screenshots), запускаете:

     node tools/ocr-catalog.mjs [папка-со-скриншотами] [выходной-файл]

   Требуется программа tesseract (языки rus + eng) в системе.
   Результат — один текстовый файл: по скриншотам, с разделителями.
   Названия/цены затем можно превратить в assets/data.js; OCR нужно сверить.
   ===================================================================== */

import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join, basename, resolve } from 'node:path';

const inputDir = resolve(process.argv[2] || 'screenshots');
const outputFile = resolve(process.argv[3] || join(process.cwd(), 'catalog-ocr.txt'));

if (!existsSync(inputDir)) {
  mkdirSync(inputDir, { recursive: true });
  console.log('Создал папку для скриншотов: ' + inputDir);
  console.log('Положите туда скриншоты каталога и запустите снова.');
  process.exit(0);
}

const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.tif', '.tiff']);

function listImages(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...listImages(full));
    else if (EXT.has(extname(name).toLowerCase())) out.push(full);
  }
  return out.sort((a, b) => basename(a).localeCompare(basename(b), 'ru'));
}

function hasTesseract() {
  try { execFileSync('tesseract', ['--version'], { stdio: 'ignore' }); return true; }
  catch { return false; }
}

if (!hasTesseract()) {
  console.error('Не найден tesseract. Установите его и повторите.');
  process.exit(1);
}

const images = listImages(inputDir);
if (!images.length) {
  console.log('В папке нет изображений (' + Array.from(EXT).join(', ') + '): ' + inputDir);
  process.exit(0);
}

let result = '';
for (const image of images) {
  let text = '';
  try {
    text = execFileSync('tesseract', [image, 'stdout', '-l', 'rus+eng', '--psm', '6'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  } catch (e) {
    text = '(не удалось распознать: ' + e.message + ')';
  }
  result += '\n\n===== ' + basename(image) + ' =====\n' + text.trim() + '\n';
  console.log('OK  ' + basename(image));
}

writeFileSync(outputFile, result.trimStart());
console.log('\nГотово: ' + images.length + ' файлов -> ' + outputFile);
