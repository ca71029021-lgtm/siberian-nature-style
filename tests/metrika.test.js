'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  COUNTER_ID,
  createLinkEvent,
  install
} = require('../assets/metrika.js');

function fakeLink(href, options = {}) {
  return {
    getAttribute(name) {
      if (name === 'href') return href;
      if (name === 'data-social') return options.social || null;
      return null;
    },
    closest(selector) {
      if (selector === options.zone) return {};
      if (selector === 'body.pdp' && options.productPage) return {};
      return null;
    }
  };
}

function fakeDocument() {
  const listeners = {};
  const inserted = [];
  const firstScript = {
    parentNode: {
      insertBefore(node) { inserted.push(node); }
    }
  };
  return {
    listeners,
    inserted,
    createElement(tag) {
      assert.equal(tag, 'script');
      return {};
    },
    getElementsByTagName(tag) {
      return tag === 'script' ? [firstScript] : [];
    },
    addEventListener(name, handler) {
      listeners[name] = handler;
    }
  };
}

test('использует только подтверждённый номер счётчика', () => {
  assert.equal(COUNTER_ID, 115038180);
});

test('создаёт отдельные события для всех каналов связи', () => {
  const cases = [
    ['https://vk.com/example', null, 'contact_vk'],
    ['https://t.me/siberiannaturestyle', null, 'contact_telegram'],
    ['https://wa.me/79231128612', null, 'contact_whatsapp'],
    ['https://www.livemaster.ru/example', null, 'contact_livemaster'],
    ['mailto:siberiannaturestyle.sns@gmail.com', 'gmail', 'contact_email'],
    ['tel:+79231128612', null, 'contact_phone']
  ];
  for (const [href, social, expected] of cases) {
    const event = createLinkEvent(
      fakeLink(href, { social, zone: '.ftr' }),
      { pathname: '/contacts.html' }
    );
    assert.equal(event.name, expected);
    assert.deepEqual(event.params, { location: 'footer', page: '/contacts.html' });
  }
});

test('не создаёт событие для отключённой или посторонней ссылки', () => {
  assert.equal(createLinkEvent(fakeLink(null, { social: 'vk' }), { pathname: '/' }), null);
  assert.equal(createLinkEvent(fakeLink('catalog.html'), { pathname: '/' }), null);
});

test('передаёт артикул и место нажатия кнопки заявки', () => {
  const event = createLinkEvent(
    fakeLink('inquiry.html?product=SNS033', { zone: '.mcta', productPage: true }),
    { pathname: '/product-SNS033.html' }
  );
  assert.equal(event.name, 'inquiry_click');
  assert.deepEqual(event.params, {
    location: 'product_sticky',
    page: '/product-SNS033.html',
    product: 'SNS033'
  });
});

test('различает контакты, мобильное меню и дополнительный WhatsApp', () => {
  const whatsapp = 'https://wa.me/79231128612';
  assert.equal(createLinkEvent(
    fakeLink(whatsapp, { zone: '.contact-grid' }),
    { pathname: '/contacts.html' }
  ).params.location, 'contacts');
  assert.equal(createLinkEvent(
    fakeLink('inquiry.html', { zone: '.mmenu' }),
    { pathname: '/' }
  ).params.location, 'mobile_menu');
  assert.equal(createLinkEvent(
    fakeLink(whatsapp, { zone: '.inquiry-alternative' }),
    { pathname: '/inquiry.html' }
  ).params.location, 'inquiry_alternative');
});

test('инициализирует счётчик без Вебвизора и регистрирует клик', () => {
  const doc = fakeDocument();
  const win = { location: { pathname: '/product-S001.html' } };
  install(win, doc);

  assert.equal(typeof win.ym, 'function');
  assert.equal(doc.inserted.length, 1);
  assert.equal(doc.inserted[0].async, true);
  assert.equal(doc.inserted[0].src, 'https://mc.yandex.ru/metrika/tag.js');
  assert.equal(typeof doc.listeners.click, 'function');

  const init = win.ym.a.find(args => args[1] === 'init');
  assert.equal(init[0], COUNTER_ID);
  assert.equal(init[2].trackLinks, true);
  assert.equal(init[2].clickmap, true);
  assert.equal(Object.hasOwn(init[2], 'webvisor'), false);

  doc.listeners.click({
    target: {
      closest(selector) {
        return selector === 'a[href]'
          ? fakeLink('inquiry.html?product=S001', { zone: '.nav' })
          : null;
      }
    }
  });
  const goal = win.ym.a.find(args => args[1] === 'reachGoal');
  assert.equal(goal[0], COUNTER_ID);
  assert.equal(goal[2], 'inquiry_click');
  assert.deepEqual(goal[3], {
    location: 'header',
    page: '/product-S001.html',
    product: 'S001'
  });
});

test('повторная инициализация не дублирует счётчик и обработчики', () => {
  const doc = fakeDocument();
  const win = { location: { pathname: '/' } };
  install(win, doc);
  install(win, doc);
  assert.equal(doc.inserted.length, 1);
  assert.equal(win.ym.a.filter(args => args[1] === 'init').length, 1);
});

test('все HTML-страницы подключают один счётчик и noscript-пиксель', () => {
  const root = path.join(__dirname, '..');
  const pages = fs.readdirSync(root).filter(file => file.endsWith('.html'));
  assert.equal(pages.length, 45);
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    const tags = html.match(/<script defer src="assets\/metrika\.js"><\/script>/g) || [];
    assert.equal(tags.length, 1, `${page}: внешний счётчик`);
    assert.match(html, /<noscript><div><img src="https:\/\/mc\.yandex\.ru\/watch\/115038180"/, page);
  }
});
