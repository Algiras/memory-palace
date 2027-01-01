#!/usr/bin/env node
/** Fails when a page in dist/ links to one of the site's own pages, files or sections that is not there. */
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, 'dist');
const base = 'https://algiras.github.io/memory-palace/';
const pages = new Map();
for (const name of fs.readdirSync(dist, { recursive: true })) {
  if (!name.endsWith('.html')) continue;
  const html = fs.readFileSync(path.join(dist, name), 'utf8').replace(/<script(?![^>]*\ssrc=)[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, '');
  pages.set(name, { html, ids: new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map(m => m[1])) });
}

const broken = new Set();
for (const [name, { html }] of pages) {
  for (const [, link] of html.matchAll(/\s(?:(?:href|src|poster)="(?!data:|mailto:|javascript:)|content="(?=https:))([^"]+)"/g)) {
    const url = new URL(link.replaceAll('&amp;', '&'), base + name);
    if (url.origin !== new URL(base).origin) continue;
    let file = url.href.startsWith(base) ? decodeURIComponent(url.pathname.slice(new URL(base).pathname.length)) : null;
    if (file !== null && (file === '' || file.endsWith('/'))) file += 'index.html';
    const section = decodeURIComponent(url.hash.slice(1));
    if (file === null || !fs.existsSync(path.join(dist, file)) || (section && pages.has(file) && !pages.get(file).ids.has(section))) broken.add(`${name}: ${link}`);
  }
}
if (broken.size) {
  console.error(`Broken links:\n${[...broken].join('\n')}`);
  process.exit(1);
}
console.log(`✓ No broken links in ${pages.size} pages`);
