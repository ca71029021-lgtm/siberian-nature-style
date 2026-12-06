'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const inquiry = fs.readFileSync(path.join(root, 'inquiry.html'), 'utf8');
const mainScript = fs.readFileSync(path.join(root, 'assets', 'main.js'), 'utf8');

test('inquiry подключает конфигурацию и модуль до общего main.js', () => {
  assert.match(inquiry, /id="yandex-form"/);
  const configAt = inquiry.indexOf('assets/yandex-form-config.js');
  const moduleAt = inquiry.indexOf('assets/yandex-inquiry.js');
  const mainAt = inquiry.indexOf('assets/main.js');
  assert.ok(configAt >= 0 && configAt < moduleAt && moduleAt < mainAt);
});

test('старая HTML-форма больше не является интерфейсом отправки', () => {
  assert.doesNotMatch(inquiry, /onsubmit="return protoSubmit\(event\)"/);
  assert.doesNotMatch(inquiry, /id="fName"/);
  assert.doesNotMatch(inquiry, /id="fConsent"/);
});

test('WhatsApp остаётся отдельной ссылкой', () => {
  assert.match(inquiry, /class="inquiry-alternative"/);
  assert.match(inquiry, /href="https:\/\/wa\.me\/79231128612"/);
});

test('legacy protoSubmit и старое предзаполнение полностью удалены', () => {
  assert.doesNotMatch(mainScript, /protoSubmit/);
  assert.doesNotMatch(mainScript, /fProduct/);
  assert.doesNotMatch(mainScript, /form textarea/);
  assert.doesNotMatch(inquiry, /protoSubmit/);
});

test('общие меню и социальные ссылки сохранены', () => {
  assert.match(mainScript, /function openMenu\(\)/);
  assert.match(mainScript, /https:\/\/t\.me\/siberiannaturestyle/);
  assert.match(mainScript, /https:\/\/wa\.me\/79231128612/);
});
