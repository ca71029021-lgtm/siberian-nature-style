'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const config = require('../assets/yandex-form-config.js');
const { buildYandexFormUrl } = require('../assets/yandex-inquiry.js');

const root = path.join(__dirname, '..');
const files = fs.readdirSync(root)
  .filter((file) => /^product-[A-Z0-9]+\.html$/.test(file))
  .sort();

test('каталог содержит ровно 33 товарные страницы', () => {
  assert.equal(files.length, 33);
});

test('66 товарных ссылок передают собственный артикул', () => {
  let linksTotal = 0;
  for (const file of files) {
    const id = file.slice('product-'.length, -'.html'.length);
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const links = [...html.matchAll(/href="inquiry\.html\?product=([A-Z0-9]+)"/g)]
      .map((match) => match[1]);
    assert.equal(links.length, 2, file);
    assert.deepEqual(links, [id, id], file);
    linksTotal += links.length;

    const embedded = new URL(buildYandexFormUrl(config, `?product=${id}`));
    assert.equal(embedded.searchParams.get(config.productKey), id);
  }
  assert.equal(linksTotal, 66);
});
