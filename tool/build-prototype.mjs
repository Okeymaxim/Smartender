import { readFileSync, writeFileSync } from 'node:fs';

const template = new URL('./prototype/template.html', import.meta.url);
const output = new URL('./prototype/index.html', import.meta.url);
const source = readFileSync(template, 'utf8');
for (const [index, line] of source.split('\n').entries()) {
  if (!/^\s*<(?:script\s+defer\s+src|link\s+rel="stylesheet"\s+href)=/.test(line)) continue;
  const asset = line.match(/^\s*<script defer src="([^"<>]+)"><\/script>\s*$/)
    ?? line.match(/^\s*<link rel="stylesheet" href="([^"<>]+)">\s*$/);
  if (!asset) throw new Error(`prototype/template.html:${index + 1}: неверная разметка подключения ресурса`);
}
const html = source.replace(/<!-- @section ([a-z-]+)(?:\/([a-z-]+))? -->\n/g, (_, section, name = 'prototype') =>
  readFileSync(new URL('./sections/' + section + '/' + name + '.html', import.meta.url), 'utf8'),
);

if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== html) {
    console.error('Соберите прототип: node output/research/build-prototype.mjs');
    process.exitCode = 1;
  }
} else {
  writeFileSync(output, html);
}
