'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const privacy = fs.readFileSync(path.join(root, 'privacy.html'), 'utf8');
const consent = fs.readFileSync(path.join(root, 'consent.html'), 'utf8');

test('политика описывает Яндекс Формы и Gmail', () => {
  assert.match(privacy, /Яндекс Форм/);
  assert.match(privacy, /siberiannaturestyle\.sns@gmail\.com/);
  assert.match(privacy, /город доставки/);
  assert.match(privacy, /Шрифты размещены локально/);
  assert.doesNotMatch(privacy, /Google Fonts/);
  assert.doesNotMatch(privacy, /Форма не отправляет заявку на отдельный сервер сайта/);
});

test('согласие описывает реальную отправку и необязательный WhatsApp', () => {
  assert.match(consent, /Яндекс Форм/);
  assert.match(consent, /тип обращения/);
  assert.match(consent, /WhatsApp является дополнительным/);
  assert.doesNotMatch(consent, /Без вашего подтверждения отправки в мессенджере/);
});

test('политика раскрывает фактически подключённую Метрику', () => {
  assert.match(privacy, /Яндекс Метрика \(счётчик № 115038180\)/);
  assert.match(privacy, /Вебвизор отключён/);
  assert.match(privacy, /может использовать cookie/);
  assert.match(privacy, /не передаёт в события Метрики имя, телефон, e-mail или комментарий/);
  assert.doesNotMatch(privacy, /не подключает системы веб-аналитики/);
});

test('документы сохраняют взаимные ссылки и дату редакции', () => {
  assert.match(privacy, /href="consent\.html"/);
  assert.match(consent, /href="privacy\.html"/);
  assert.match(privacy, /редакция от 13 декабря 2026 года/);
  assert.match(consent, /редакция от 6 декабря 2026 года/);
});
