'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.SNSMetrika = api;
    api.install(root, root.document);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const COUNTER_ID = 115038180;
  const SITE_ORIGIN = 'https://siberiannaturestyle.ru/';
  const SOCIAL_CHANNELS = {
    vk: 'vk',
    telegram: 'telegram',
    whatsapp: 'whatsapp',
    livemaster: 'livemaster',
    gmail: 'email'
  };

  function detectChannel(href, social) {
    if (SOCIAL_CHANNELS[social]) return SOCIAL_CHANNELS[social];
    if (/^mailto:/i.test(href)) return 'email';
    if (/^tel:/i.test(href)) return 'phone';

    let url;
    try {
      url = new URL(href, SITE_ORIGIN);
    } catch (error) {
      return null;
    }
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'vk.com' || host.endsWith('.vk.com')) return 'vk';
    if (host === 't.me' || host === 'telegram.me') return 'telegram';
    if (host === 'wa.me' || host === 'whatsapp.com' || host.endsWith('.whatsapp.com')) return 'whatsapp';
    if (host === 'livemaster.ru' || host.endsWith('.livemaster.ru')) return 'livemaster';
    return null;
  }

  function getLocation(link, productPage) {
    const zones = [
      ['.mcta', 'product_sticky'],
      ['.mmenu', 'mobile_menu'],
      ['.ftr', 'footer'],
      ['.nav', 'header'],
      ['.inquiry-alternative', 'inquiry_alternative'],
      ['.contact-grid', 'contacts'],
      ['.card', 'product_card']
    ];
    for (const [selector, location] of zones) {
      if (link.closest(selector)) return location;
    }
    if (productPage) return 'product_main';
    if (link.closest('main')) return 'content';
    return 'other';
  }

  function createLinkEvent(link, page) {
    if (!link) return null;
    const href = link.getAttribute('href');
    if (!href) return null;

    let url;
    try {
      url = new URL(href, SITE_ORIGIN);
    } catch (error) {
      return null;
    }

    const channel = detectChannel(href, link.getAttribute('data-social'));
    const isInquiry = url.origin === new URL(SITE_ORIGIN).origin && url.pathname === '/inquiry.html';
    if (!channel && !isInquiry) return null;

    const pathname = page.pathname || '/';
    const productPage = Boolean(link.closest('body.pdp'));
    const params = {
      location: getLocation(link, productPage),
      page: pathname === '/' ? '/index.html' : pathname
    };
    const pageParams = new URLSearchParams(page.search || '');
    const pathProduct = pathname.match(/^\/product-([A-Z0-9]+)\.html$/i);
    const product = url.searchParams.get('product') || pageParams.get('product') || (pathProduct && pathProduct[1]);
    if (product) params.product = product;

    return {
      name: channel ? 'contact_' + channel : 'inquiry_click',
      params
    };
  }

  function install(win, doc) {
    if (!win || !doc || win.__snsMetrikaInstalled) return;
    win.__snsMetrikaInstalled = true;

    if (typeof win.ym !== 'function') {
      win.ym = function () {
        (win.ym.a = win.ym.a || []).push(arguments);
      };
      win.ym.l = 1 * new Date();
      const tag = doc.createElement('script');
      tag.async = true;
      tag.src = 'https://mc.yandex.ru/metrika/tag.js';
      const firstScript = doc.getElementsByTagName('script')[0];
      firstScript.parentNode.insertBefore(tag, firstScript);
    }

    win.ym(COUNTER_ID, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true
    });

    doc.addEventListener('click', function (event) {
      const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      const goal = createLinkEvent(link, win.location);
      if (goal) win.ym(COUNTER_ID, 'reachGoal', goal.name, goal.params);
    });
  }

  return { COUNTER_ID, createLinkEvent, install };
});
