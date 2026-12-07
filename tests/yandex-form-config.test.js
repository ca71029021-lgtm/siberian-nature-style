'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const {
  validateFormConfig,
  renderFormConfig
} = require('../scripts/configure-yandex-form.js');

const EXPECTED_CONFIG = {
  formUrl: 'https://forms.yandex.ru/u/6b158fcf2c4f89183c4bb309/',
  productKey: 'answer_short_text_9008995831437092',
  commentKey: 'answer_short_text_9008995831625200'
};
const configPath = path.join(__dirname, '..', 'assets', 'yandex-form-config.js');
const scriptPath = path.join(__dirname, '..', 'scripts', 'configure-yandex-form.js');

test('конфигурация содержит точную реальную форму и GET-идентификаторы', () => {
  const config = require('../assets/yandex-form-config.js');
  const url = new URL(config.formUrl);

  assert.deepEqual(config, EXPECTED_CONFIG);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, 'forms.yandex.ru');
  assert.match(config.productKey, /^answer_short_text_\d+$/);
  assert.match(config.commentKey, /^answer_(short_text|long_text)_\d+$/);
  assert.notEqual(config.productKey, config.commentKey);
});

test('validateFormConfig принимает реальные значения и отклоняет неверные', () => {
  const config = { ...EXPECTED_CONFIG };
  assert.equal(validateFormConfig(config), config);
  assert.throws(
    () => validateFormConfig({ ...config, formUrl: 'https://example.com/form' }),
    /forms\.yandex\.ru/
  );
  assert.throws(
    () => validateFormConfig({ ...config, productKey: 'product' }),
    /артикула/
  );
  assert.throws(
    () => validateFormConfig({ ...config, commentKey: config.productKey }),
    /различаться/
  );
});

function normalizeEol(value) {
  return value.replace(/\r\n/g, '\n');
}

test('renderFormConfig воспроизводит файл и браузерный экспорт', () => {
  const rendered = renderFormConfig(EXPECTED_CONFIG);
  assert.equal(normalizeEol(rendered), normalizeEol(fs.readFileSync(configPath, 'utf8')));

  const sandbox = {};
  vm.runInNewContext(rendered, sandbox);
  assert.deepEqual({ ...sandbox.SNS_YANDEX_FORM }, EXPECTED_CONFIG);
});

test('CLI завершается ошибкой при EOF на любом вопросе без ложного успеха', () => {
  const partialInputs = [
    '',
    `${EXPECTED_CONFIG.formUrl}\n`,
    `${EXPECTED_CONFIG.formUrl}\n${EXPECTED_CONFIG.productKey}\n`
  ];

  for (const input of partialInputs) {
    const result = spawnSync(process.execPath, [scriptPath], { input, encoding: 'utf8' });
    assert.notEqual(result.status, 0, `EOF принят как успех для ввода: ${JSON.stringify(input)}`);
    assert.match(result.stderr, /преждевременно/);
    assert.doesNotMatch(result.stdout + result.stderr, /Сохранено:/);
  }
});

test('CLI принимает обычный pipe трёх строк и сохраняет ту же конфигурацию', () => {
  const before = fs.readFileSync(configPath, 'utf8');
  const input = Object.values(EXPECTED_CONFIG).join('\n') + '\n';
  const result = spawnSync(process.execPath, [scriptPath], { input, encoding: 'utf8' });

  try {
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Сохранено:/);
    assert.equal(
      normalizeEol(fs.readFileSync(configPath, 'utf8')),
      normalizeEol(before)
    );
  } finally {
    fs.writeFileSync(configPath, before, 'utf8');
  }
});
