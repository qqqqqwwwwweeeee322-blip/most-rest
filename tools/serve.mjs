#!/usr/bin/env node
/* Простой локальный статический сервер без зависимостей */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const port = Number(process.argv[2] || 8000);
const host = process.argv[3] || '127.0.0.1';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://' + host);
    let pathname = decodeURIComponent(url.pathname);
    pathname = normalize(pathname).replace(/^([/\\])+/, '');
    const parts = pathname.split('/');
    if (parts.some(part => part === '.env' || part === '.git' || part === 'node_modules' || part.startsWith('.env.')) || pathname.endsWith('.log')) { res.writeHead(403); res.end('Forbidden'); return; }
    let filePath = join(root, pathname);
    if (!(filePath === root || filePath.startsWith(root + '/'))) { res.writeHead(403); res.end('Forbidden'); return; }
    const s = await stat(filePath).catch(() => null);
    if (s?.isDirectory()) filePath = join(filePath, 'index.html');
    else if (!s && !extname(filePath)) filePath = join(root, 'index.html');
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': types[extname(filePath).toLowerCase()] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(port, host, () => {
  console.log('Мост: http://' + host + ':' + port + ' -> ' + root);
});
