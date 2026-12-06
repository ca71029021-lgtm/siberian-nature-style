'use strict';

(function (root, factory) {
  const config = factory();
  if (typeof module === 'object' && module.exports) module.exports = config;
  else root.SNS_YANDEX_FORM = config;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return Object.freeze({
  "formUrl": "https://forms.yandex.ru/u/6b158fcf2c4f89183c4bb309/",
  "productKey": "answer_short_text_9008995831437092",
  "commentKey": "answer_short_text_9008995831625200"
});
});
