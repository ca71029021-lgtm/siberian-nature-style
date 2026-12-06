'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.SNSYandexInquiry = api;
    const boot = function () {
      api.mountYandexForm(document, root.SNS_YANDEX_FORM);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const COOPERATION_TEXT = 'Сотрудничество для профессионалов. Тип объекта, изделия, размеры: ';

  function validateSettings(settings) {
    if (!settings) throw new Error('Конфигурация Яндекс Формы не загружена.');
    const url = new URL(settings.formUrl);
    if (url.protocol !== 'https:' || url.hostname !== 'forms.yandex.ru') {
      throw new Error('Форма должна находиться на HTTPS-домене forms.yandex.ru.');
    }
    if (!/^answer_short_text_\d+$/.test(settings.productKey)) {
      throw new Error('Неверный GET-идентификатор артикула.');
    }
    if (!/^answer_(short_text|long_text)_\d+$/.test(settings.commentKey)) {
      throw new Error('Неверный GET-идентификатор комментария.');
    }
    return settings;
  }

  function buildYandexFormUrl(settings, pageSearch) {
    validateSettings(settings);
    const url = new URL(settings.formUrl);
    const pageParams = new URLSearchParams(pageSearch || '');
    const product = pageParams.get('product');

    url.searchParams.set('iframe', '1');
    url.searchParams.set('theme', 'light');
    if (product) url.searchParams.set(settings.productKey, product);
    if (pageParams.get('topic') === 'cooperation') {
      url.searchParams.set(settings.commentKey, COOPERATION_TEXT);
    }
    return url.toString();
  }

  function mountYandexForm(doc, settings) {
    const container = doc.getElementById('yandex-form');
    if (!container) return null;

    const pageSearch = doc.defaultView ? doc.defaultView.location.search : '';
    const frame = doc.createElement('iframe');
    frame.id = 'yandex-form-frame';
    frame.className = 'yandex-form-frame';
    frame.title = 'Форма заявки Siberian Nature Style';
    frame.setAttribute('width', '100%');
    frame.setAttribute('height', '1180');
    frame.setAttribute('loading', 'eager');
    frame.src = buildYandexFormUrl(settings, pageSearch);
    container.replaceChildren(frame);
    return frame;
  }

  return { COOPERATION_TEXT, buildYandexFormUrl, mountYandexForm };
});
