'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildYandexFormUrl,
  COOPERATION_TEXT
} = require('../assets/yandex-inquiry.js');

const settings = {
  formUrl: 'https://forms.yandex.ru/u/0123456789abcdef/',
  productKey: 'answer_short_text_101',
  commentKey: 'answer_long_text_102'
};

test('добавляет режим iframe, светлую тему и артикул', () => {
  const result = new URL(buildYandexFormUrl(settings, '?product=S001'));
  assert.equal(result.searchParams.get('iframe'), '1');
  assert.equal(result.searchParams.get('theme'), 'light');
  assert.equal(result.searchParams.get(settings.productKey), 'S001');
  assert.equal(result.searchParams.get(settings.commentKey), null);
});

test('предзаполняет сотрудничество и сохраняет одновременно артикул', () => {
  const result = new URL(buildYandexFormUrl(
    settings,
    '?product=SNS033&topic=cooperation'
  ));
  assert.equal(result.searchParams.get(settings.productKey), 'SNS033');
  assert.equal(result.searchParams.get(settings.commentKey), COOPERATION_TEXT);
});

test('оставляет артикул пустым при обычном открытии', () => {
  const result = new URL(buildYandexFormUrl(settings, ''));
  assert.equal(result.searchParams.get(settings.productKey), null);
  assert.equal(result.searchParams.get(settings.commentKey), null);
});

test('кодирует значение как данные, а не как новые параметры', () => {
  const result = new URL(buildYandexFormUrl(
    settings,
    '?product=S001%26theme%3Ddark'
  ));
  assert.equal(result.searchParams.get(settings.productKey), 'S001&theme=dark');
  assert.equal(result.searchParams.get('theme'), 'light');
});

test('отклоняет чужой домен и неверные идентификаторы', () => {
  assert.throws(
    () => buildYandexFormUrl({ ...settings, formUrl: 'https://example.com/form' }, ''),
    /forms\.yandex\.ru/
  );
  assert.throws(
    () => buildYandexFormUrl({ ...settings, productKey: 'product' }, ''),
    /артикула/
  );
});
