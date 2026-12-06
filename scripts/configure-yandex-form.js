'use strict';

const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline/promises');
const process = require('node:process');

function validateFormConfig(config) {
  const url = new URL(config.formUrl);
  if (url.protocol !== 'https:' || url.hostname !== 'forms.yandex.ru') {
    throw new Error('Нужен публичный HTTPS-URL на forms.yandex.ru.');
  }
  if (!/^answer_short_text_\d+$/.test(config.productKey)) {
    throw new Error('Неверный GET-идентификатор артикула.');
  }
  if (!/^answer_(short_text|long_text)_\d+$/.test(config.commentKey)) {
    throw new Error('Неверный GET-идентификатор комментария.');
  }
  if (config.productKey === config.commentKey) {
    throw new Error('Идентификаторы артикула и комментария должны различаться.');
  }
  return config;
}

function renderFormConfig(config) {
  return `'use strict';

(function (root, factory) {
  const config = factory();
  if (typeof module === 'object' && module.exports) module.exports = config;
  else root.SNS_YANDEX_FORM = config;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return Object.freeze(${JSON.stringify(config, null, 2)});
});
`;
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();

  async function ask(question) {
    process.stdout.write(question);
    const { value, done } = await lines.next();
    if (done) {
      throw new Error('Ввод завершён преждевременно: нужны URL и два GET-идентификатора.');
    }
    return value.trim();
  }

  try {
    const formUrl = await ask('Публичный URL Яндекс Формы: ');
    const productKey = await ask('GET-параметр вопроса «Артикул изделия»: ');
    const commentKey = await ask('GET-параметр вопроса «Комментарий»: ');
    const config = validateFormConfig({ formUrl, productKey, commentKey });
    const target = path.join(__dirname, '..', 'assets', 'yandex-form-config.js');
    fs.writeFileSync(target, renderFormConfig(config), 'utf8');
    console.log(`Сохранено: ${target}`);
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { validateFormConfig, renderFormConfig };
