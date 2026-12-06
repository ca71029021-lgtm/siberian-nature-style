# Yandex Forms Inquiry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Подключить сохранение заявок через Яндекс Формы, уведомления на Gmail и передачу артикула из всех 33 товарных страниц без публикации изменений в `main`.

**Architecture:** Официальная Яндекс Форма встраивается в существующий `.form-card` через `iframe`. Реальные URL и GET-идентификаторы вопросов сохраняются в отдельном сгенерированном конфигурационном файле; модуль `assets/yandex-inquiry.js` безопасно строит URL предзаполнения через `URL` и `URLSearchParams`. Старый `protoSubmit` сохраняется неиспользуемым до успешных сквозных проверок и удаляется отдельным изменением.

**Tech Stack:** Статический HTML, CSS, vanilla JavaScript, Node.js 24 (`node:test`, без новых npm-зависимостей), существующий `dev-server.js`, Яндекс Формы, Gmail, InAppBrowser для сквозных проверок.

## Global Constraints

- Не изменять дизайн остальных страниц, фотографии, логотип, каталог, цены и характеристики товаров.
- Не добавлять YouTube, Pinterest и видео.
- Не выдумывать юридические реквизиты владельца.
- Не запрашивать пароли; авторизацию в Яндексе при необходимости выполняет владелец.
- Не объединять ветку с `main`, не отправлять изменения в `main` и не обновлять публичный сайт без отдельного явного разрешения владельца.
- Не удалять `protoSubmit` до успешной проверки новой формы.
- Не считать успешный журнал интеграции доказательством получения письма в Gmail; получение подтверждает владелец.
- Получатель уведомлений: `siberiannaturestyle.sns@gmail.com`.
- WhatsApp остаётся отдельным каналом: `https://wa.me/79231128612`.
- Telegram остаётся `https://t.me/siberiannaturestyle`, почта отображается через существующую иконку `@`.
- Все работы выполняются в `feature/yandex-forms-inquiry` от коммита `7520ea8589974532eb39985ee69073c42333841c`.
- Спецификация: `docs/superpowers/specs/2026-12-06-yandex-forms-inquiry-design.md`.

---

## File Structure

- `assets/yandex-form-config.js` — создаётся из реальных настроек формы; экспортирует `formUrl`, `productKey`, `commentKey` для браузера и Node.js.
- `scripts/configure-yandex-form.js` — интерактивно принимает реальные параметры формы, валидирует их и создаёт `assets/yandex-form-config.js`; не содержит секретов.
- `assets/yandex-inquiry.js` — чистый построитель URL предзаполнения и небольшой браузерный монтер `iframe`.
- `inquiry.html` — содержит контейнер формы, отдельную ссылку WhatsApp и подключение двух новых скриптов; старый `protoSubmit` до контрольной точки не вызывает.
- `assets/style.css` — только scoped-стили `.yandex-form*` и `.inquiry-alternative`.
- `assets/main.js` — общие меню и соцсети сохраняются; блоки строк 124–183 удаляются только после сквозных проверок.
- `privacy.html`, `consent.html` — фактическое описание Яндекс Форм, Gmail и необязательного WhatsApp.
- `tests/yandex-form-config.test.js` — проверяет реальную конфигурацию формы.
- `tests/yandex-inquiry.test.js` — модульные тесты URL и предзаполнения.
- `tests/site-inquiry.test.js` — статическая проверка интеграции и финального удаления старой логики.
- `tests/product-links.test.js` — проверка 33 товарных страниц, 66 ссылок и построения URL для каждого артикула.
- `tests/browser-product-audit.js` — браузерный проход по всем 33 `inquiry.html?product=...` без массовой отправки форм.
- `docs/superpowers/specs/2026-12-06-yandex-forms-inquiry-design.md` — подтверждённая спецификация, уже сохранена в ветке.
- `docs/superpowers/plans/2026-12-06-yandex-forms-inquiry.md` — этот пошаговый план реализации.
- `docs/superpowers/reports/2026-12-06-yandex-forms-inquiry-verification.md` — только наблюдаемые результаты проверок, ссылка на форму и список файлов.
- `package.json` — добавляет команду `npm test`; существующий `npm run dev` сохраняется.

---

### Task 1: Создать и настроить реальную Яндекс Форму

**Files:**
- Create: `scripts/configure-yandex-form.js`
- Create: `assets/yandex-form-config.js`
- Create: `tests/yandex-form-config.test.js`
- Modify: `package.json:6-8`

**Interfaces:**
- Consumes: реальные публичный URL формы и имена GET-параметров из DOM опубликованной формы.
- Produces: `require('../assets/yandex-form-config.js')` и `window.SNS_YANDEX_FORM` со свойствами `{ formUrl: string, productKey: string, commentKey: string }`; команда `npm test`.

- [ ] **Step 1: Создать форму в авторизованном браузере владельца**

Открыть `https://forms.yandex.ru/` через браузерный инструмент. Если сессия не авторизована, открыть страницу входа и через `AskUserQuestion` попросить владельца войти самостоятельно; пароль не запрашивать.

Создать форму «Заявка с сайта Siberian Nature Style» с вопросами в точном порядке:

1. «Имя» — короткий текст, обязательный.
2. «Телефон» — телефон, обязательный.
3. «E-mail» — электронная почта, необязательный.
4. «Тип обращения» — один вариант, необязательный: «готовое изделие», «изготовление по индивидуальным размерам», «похожее изделие», «консультация».
5. «Артикул изделия» — короткий текст, необязательный.
6. «Город доставки» — короткий текст, необязательный.
7. «Комментарий» — длинный текст, необязательный.
8. Отдельный обязательный флажок: «Я даю согласие на обработку персональных данных» со ссылкой «условия согласия» на `https://ca71029021-lgtm.github.io/siberian-nature-style/consent.html`.

В «Настройки» → «Тексты и логика отправки» → «Событие после отправки» задать:

- Заголовок: «Заявка отправлена».
- Текст: «Спасибо! Мы получили ваше обращение и свяжемся с вами по указанным контактам.».

В «Интеграции» добавить действие «Почта»: получатель `siberiannaturestyle.sns@gmail.com`, тема «Новая заявка с сайта Siberian Nature Style», текст со всеми восьмими ответами через переменные формы. Сохранить форму и опубликовать её.

- [ ] **Step 2: Получить реальные URL и GET-идентификаторы**

В интерфейсе «Поделиться» скопировать публичный URL на `https://forms.yandex.ru/`. В опубликованной форме через инспектор браузера найти поле «Артикул изделия» и скопировать его атрибут `name`, соответствующий `answer_short_text_ЧИСЛО`. Для «Комментария» скопировать `name`, соответствующий `answer_long_text_ЧИСЛО` либо `answer_short_text_ЧИСЛО`, если Яндекс использует такой тип для выбранного поля.

Не переносить в проект идентификаторы других вопросов и не угадывать числовые значения.

- [ ] **Step 3: Написать failing-тест конфигурации**

Создать `tests/yandex-form-config.test.js`:

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

test('конфигурация содержит реальную форму и GET-идентификаторы', () => {
  const config = require('../assets/yandex-form-config.js');
  const url = new URL(config.formUrl);

  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, 'forms.yandex.ru');
  assert.match(config.productKey, /^answer_short_text_\d+$/);
  assert.match(config.commentKey, /^answer_(short_text|long_text)_\d+$/);
  assert.notEqual(config.productKey, config.commentKey);
});
```

Добавить в `package.json` скрипт, сохранив `dev`:

```json
"scripts": {
  "dev": "node dev-server.js",
  "test": "node --test"
}
```

- [ ] **Step 4: Запустить тест и убедиться в ожидаемом сбое**

Run: `npm test`

Expected: FAIL с `Cannot find module '../assets/yandex-form-config.js'`.

- [ ] **Step 5: Создать настроечный скрипт и реальную конфигурацию**

Создать `scripts/configure-yandex-form.js`:

```javascript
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
  try {
    const formUrl = (await rl.question('Публичный URL Яндекс Формы: ')).trim();
    const productKey = (await rl.question('GET-параметр вопроса «Артикул изделия»: ')).trim();
    const commentKey = (await rl.question('GET-параметр вопроса «Комментарий»: ')).trim();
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
```

Run: `node scripts/configure-yandex-form.js`

Ввести три значения, полученные в Step 2. Скрипт должен создать `assets/yandex-form-config.js` с реальными значениями, без ручного редактирования сгенерированного файла.

- [ ] **Step 6: Проверить конфигурацию**

Run: `npm test`

Expected: PASS, 1 тест; сгенерированный модуль можно подключить через Node.js и браузер.

- [ ] **Step 7: Commit**

```bash
git add package.json scripts/configure-yandex-form.js assets/yandex-form-config.js tests/yandex-form-config.test.js
git commit -m "chore: configure Yandex Forms inquiry"
```

---

### Task 2: Реализовать безопасный построитель URL предзаполнения

**Files:**
- Create: `assets/yandex-inquiry.js`
- Create: `tests/yandex-inquiry.test.js`

**Interfaces:**
- Consumes: `{ formUrl, productKey, commentKey }` из Task 1.
- Produces: `buildYandexFormUrl(settings, pageSearch): string`, `mountYandexForm(doc, settings): HTMLIFrameElement|null`, `COOPERATION_TEXT: string`; в браузере API доступно как `window.SNSYandexInquiry`.

- [ ] **Step 1: Написать модульные failing-тесты**

Создать `tests/yandex-inquiry.test.js`:

```javascript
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
```

- [ ] **Step 2: Запустить тесты и убедиться в ожидаемом сбое**

Run: `npm test`

Expected: FAIL с `Cannot find module '../assets/yandex-inquiry.js'`; тест конфигурации из Task 1 остаётся PASS.

- [ ] **Step 3: Реализовать модуль**

Создать `assets/yandex-inquiry.js`:

```javascript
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
```

- [ ] **Step 4: Запустить тесты**

Run: `npm test`

Expected: PASS, 6 тестов; все значения `product` передаются только через `URLSearchParams`.

- [ ] **Step 5: Commit**

```bash
git add assets/yandex-inquiry.js tests/yandex-inquiry.test.js
git commit -m "feat: add Yandex form prefill builder"
```

---

### Task 3: Встроить форму, сохранив старый обработчик до контрольной точки

**Files:**
- Modify: `inquiry.html:41-65,95`
- Modify: `assets/style.css:174-191`
- Create: `tests/site-inquiry.test.js`

**Interfaces:**
- Consumes: `window.SNS_YANDEX_FORM`, автоматический вызов `mountYandexForm(document, window.SNS_YANDEX_FORM)` из Task 2.
- Produces: DOM `#yandex-form` и созданный `#yandex-form-frame`; отдельная ссылка WhatsApp; неиспользуемый `window.protoSubmit` пока остаётся в `assets/main.js`.

- [ ] **Step 1: Написать failing-тест интеграции**

Создать `tests/site-inquiry.test.js`:

```javascript
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const inquiry = fs.readFileSync(path.join(root, 'inquiry.html'), 'utf8');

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
```

- [ ] **Step 2: Запустить тест и убедиться в ожидаемом сбое**

Run: `npm test`

Expected: FAIL в трёх тестах `site-inquiry.test.js`; модульные тесты остаются PASS.

- [ ] **Step 3: Заменить только блок формы в inquiry.html**

Заменить строки 41–58 на:

```html
<div class="form-card">
<p class="form-required">* — обязательные поля. Заявка сохраняется в Яндекс Формах и отправляется мастерской.</p>
<div id="yandex-form" class="yandex-form">
<p class="form-required">Загружаем форму заявки…</p>
</div>
<noscript><p class="form-required">Для отправки через форму включите JavaScript либо свяжитесь с нами через WhatsApp.</p></noscript>
<div class="inquiry-alternative">
<strong>Дополнительный способ связи:</strong> <a href="https://wa.me/79231128612" target="_blank" rel="noopener noreferrer">написать в WhatsApp</a>.<br>
Изготовление — от 7 до 21 дня. Доставка по всей России.
</div>
</div>
```

Удалить старый inline-скрипт строк 60–65. В конце страницы заменить единственное подключение `assets/main.js` на:

```html
<script src="assets/yandex-form-config.js"></script>
<script src="assets/yandex-inquiry.js"></script>
<script src="assets/main.js"></script>
```

`window.protoSubmit` в `assets/main.js` в этой задаче не удалять и не вызывать.

- [ ] **Step 4: Добавить scoped-стили**

Добавить в `assets/style.css` сразу после `.proto-note a`:

```css
.yandex-form{width:100%;min-height:1180px}
.yandex-form-frame{display:block;width:100%;height:1180px;border:0;background:#fff}
.inquiry-alternative{margin-top:20px;padding-top:18px;border-top:1px solid var(--border);font-size:14px;line-height:1.65;color:var(--muted)}
.inquiry-alternative a{text-decoration:underline;text-underline-offset:2px}
@media(max-width:700px){
  .yandex-form{min-height:1500px}
  .yandex-form-frame{height:1500px}
}
```

- [ ] **Step 5: Проверить интеграцию**

Run: `npm test`

Expected: PASS, 9 тестов.

Run: `git diff --check`

Expected: пустой вывод и код возврата 0.

- [ ] **Step 6: Commit**

```bash
git add inquiry.html assets/style.css tests/site-inquiry.test.js
git commit -m "feat: embed Yandex form on inquiry page"
```

---

### Task 4: Провести сквозные заявки и проверку всех 33 карточек до удаления protoSubmit

**Files:**
- Create: `tests/product-links.test.js`
- Create: `tests/browser-product-audit.js`

**Interfaces:**
- Consumes: реальные конфигурация, `buildYandexFormUrl` и опубликованная Яндекс Форма из Tasks 1–3.
- Produces: наблюдаемые результаты трёх сохранённых заявок, 33 проверенных страниц, 66 ссылок и 33 браузерных предзаполнений; разрешение на Task 5 появляется только при успешном сохранении ответов.

- [ ] **Step 1: Добавить статическую проверку 33 страниц и 66 ссылок**

Создать `tests/product-links.test.js`:

```javascript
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
```

Run: `npm test`

Expected: PASS, 11 тестов. Это characterization-тест уже существующих ссылок; сбой означает регрессию или неправильное имя файла, а не повод менять товар.

- [ ] **Step 2: Добавить браузерный аудит предзаполнения всех 33 страниц**

Создать `tests/browser-product-audit.js`:

```javascript
'use strict';

window.auditProductPrefill = async function auditProductPrefill(origin) {
  const ids = [
    'S001', 'S002', 'S003', 'S004', 'S005', 'S006', 'S007',
    'SN008', 'SN009', 'SN010', 'SN011', 'SN012', 'SN013', 'SN014',
    'SN015', 'SN016', 'SN017', 'SN018', 'SN019', 'SN020', 'SN021',
    'SN022', 'SN023', 'SN024', 'SN025', 'SN026', 'SNS027', 'SNS028',
    'SNS029', 'SNS030', 'SNS031', 'SNS032', 'SNS033'
  ];
  const config = window.SNS_YANDEX_FORM;
  const results = [];

  for (const id of ids) {
    const loader = document.createElement('iframe');
    loader.hidden = true;
    loader.src = new URL(`inquiry.html?product=${encodeURIComponent(id)}`, origin).toString();
    document.body.appendChild(loader);

    try {
      const frame = await new Promise((resolve, reject) => {
        const started = Date.now();
        const timer = setInterval(() => {
          const candidate = loader.contentDocument &&
            loader.contentDocument.getElementById('yandex-form-frame');
          if (candidate) {
            clearInterval(timer);
            resolve(candidate);
          } else if (Date.now() - started > 10000) {
            clearInterval(timer);
            reject(new Error(`Тайм-аут ${id}`));
          }
        }, 100);
      });
      const url = new URL(frame.src);
      results.push({
        id,
        ok: url.searchParams.get(config.productKey) === id,
        actual: url.searchParams.get(config.productKey)
      });
    } catch (error) {
      results.push({ id, ok: false, actual: error.message });
    } finally {
      loader.remove();
    }
  }
  return results;
};
```

- [ ] **Step 3: Запустить локальный сайт и браузерный аудит**

Run через фоновую задачу: `npm run dev -- --host 127.0.0.1 --port 7100`

Expected: `SNS proto7: http://127.0.0.1:7100/`.

Открыть `http://localhost:7100/inquiry.html`, выполнить содержимое `tests/browser-product-audit.js` в контексте страницы, затем выполнить:

```javascript
const audit = await window.auditProductPrefill(location.origin);
console.table(audit);
console.log({ total: audit.length, passed: audit.filter((row) => row.ok).length });
```

Expected: `{ total: 33, passed: 33 }`; в таблице нет `ok: false`. Этот проход не нажимает кнопку отправки и не создаёт 33 ответа.

- [ ] **Step 4: Отправить три сквозные тестовые заявки**

По очереди открыть `http://localhost:7100/inquiry.html?product=S001`, `http://localhost:7100/inquiry.html?product=SN008`, `http://localhost:7100/inquiry.html?product=SNS033`. Для каждой проверить видимый артикул и заполнить:

| Артикул | Имя | Телефон | E-mail | Тип обращения | Город | Комментарий |
| --- | --- | --- | --- | --- | --- | --- |
| S001 | ТЕСТ S001 — НЕ ОБРАБАТЫВАТЬ | +1 202-555-0101 | s001@example.invalid | готовое изделие | Тестовый город | ТЕСТ — НЕ ОБРАБАТЫВАТЬ |
| SN008 | ТЕСТ SN008 — НЕ ОБРАБАТЫВАТЬ | +1 202-555-0102 | sn008@example.invalid | изготовление по индивидуальным размерам | Тестовый город | ТЕСТ — НЕ ОБРАБАТЫВАТЬ |
| SNS033 | ТЕСТ SNS033 — НЕ ОБРАБАТЫВАТЬ | +1 202-555-0103 | sns033@example.invalid | консультация | Тестовый город | ТЕСТ — НЕ ОБРАБАТЫВАТЬ |

Номера `202-555-0101`–`0103` относятся к диапазону для вымышленных номеров; реальные данные не вводить.

Для S001 сначала нажать отправку без согласия и убедиться, что Яндекс блокирует отправку. Затем отметить согласие. Для каждой заявки зафиксировать:

- подтверждение «Заявка отправлена»;
- новый ответ в разделе ответов;
- точное совпадение имени, телефона, типа, артикула, города и комментария;
- успешную запись действия «Почта» в журнале интеграции либо текст фактической ошибки.

- [ ] **Step 5: Проверить тему сотрудничества**

Открыть `http://localhost:7100/inquiry.html?product=SN008&topic=cooperation`.

Expected: артикул `SN008`; комментарий начинается с «Сотрудничество для профессионалов. Тип объекта, изделия, размеры: ». Отдельно открыть `inquiry.html`: артикул и комментарий пустые.

- [ ] **Step 6: Попросить подтверждение Gmail**

Через `AskUserQuestion` попросить владельца проверить `siberiannaturestyle.sns@gmail.com`, включая спам, и подтвердить получение трёх писем с артикулами S001, SN008, SNS033. Варианты: «Все три письма получены» и «Получены не все». Не переходить к заявлению о доставке без ответа владельца.

- [ ] **Step 7: Зафиксировать контрольную точку**

Если три ответа сохранены с правильными артикулами, разрешить Task 5. Если хотя бы один ответ не сохранился или артикул потерян, остановиться и исправить интеграцию; `protoSubmit` не удалять. Состояние Gmail фиксировать отдельно от состояния формы.

---

### Task 5: Удалить protoSubmit только после успешной контрольной точки

**Files:**
- Modify: `assets/main.js:124-183`
- Modify: `tests/site-inquiry.test.js`

**Interfaces:**
- Consumes: успешное сохранение S001, SN008 и SNS033 из Task 4.
- Produces: общий `assets/main.js` без кода заявки, но с неизменными соцсетями, меню и material-обложкой; `#yandex-form-frame` продолжает создаваться модулем Task 2.

- [ ] **Step 1: Добавить failing-assertions финального состояния**

Добавить в `tests/site-inquiry.test.js` чтение общего скрипта:

```javascript
const mainScript = fs.readFileSync(path.join(root, 'assets', 'main.js'), 'utf8');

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
```

- [ ] **Step 2: Запустить тест и убедиться в ожидаемом сбое**

Run: `npm test`

Expected: FAIL только нового теста удаления; тест общих меню и соцсетей PASS.

- [ ] **Step 3: Удалить только legacy-блок**

Удалить из `assets/main.js` строки 124–183 целиком: комментарий о предзаполнении, `fp`, `qs`, обработку `topic` и `window.protoSubmit`. Сохранить закрывающий `})();` после блока material. Не менять строки 1–123.

- [ ] **Step 4: Повторить автоматические и браузерные проверки**

Run: `npm test`

Expected: PASS, 13 тестов.

Run: `git diff --check`

Expected: пустой вывод.

Повторить браузерный аудит: `{ total: 33, passed: 33 }`. Отправить ещё одну заявку S001 с именем «ТЕСТ S001 ПОСЛЕ ОЧИСТКИ — НЕ ОБРАБАТЫВАТЬ», телефоном `+1 202-555-0101`, без реальных данных. Expected: подтверждение, сохранённый ответ с S001 и успешная почтовая интеграция.

- [ ] **Step 5: Commit**

```bash
git add assets/main.js tests/site-inquiry.test.js
git commit -m "refactor: remove legacy WhatsApp form handler"
```

---

### Task 6: Обновить политику и согласие под фактическую обработку

**Files:**
- Modify: `privacy.html:8,40,43,46-49`
- Modify: `consent.html:8,40,42-46`
- Create: `tests/legal-documents.test.js`

**Interfaces:**
- Consumes: фактически настроенные Яндекс Формы и Gmail из Tasks 1–5.
- Produces: документы без утверждения, что форма лишь открывает WhatsApp; канонический `consent.html` остаётся целью обязательного флажка.

- [ ] **Step 1: Написать failing-тесты документов**

Создать `tests/legal-documents.test.js`:

```javascript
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
  assert.doesNotMatch(privacy, /Форма не отправляет заявку на отдельный сервер сайта/);
});

test('согласие описывает реальную отправку и необязательный WhatsApp', () => {
  assert.match(consent, /Яндекс Форм/);
  assert.match(consent, /тип обращения/);
  assert.match(consent, /WhatsApp является дополнительным/);
  assert.doesNotMatch(consent, /Без вашего подтверждения отправки в мессенджере/);
});

test('документы сохраняют взаимные ссылки и дату редакции', () => {
  assert.match(privacy, /href="consent\.html"/);
  assert.match(consent, /href="privacy\.html"/);
  assert.match(privacy, /редакция от 6 декабря 2026 года/);
  assert.match(consent, /редакция от 6 декабря 2026 года/);
});
```

- [ ] **Step 2: Запустить тесты и убедиться в ожидаемом сбое**

Run: `npm test`

Expected: FAIL трёх тестов документов; остальные 13 тестов PASS.

- [ ] **Step 3: Обновить privacy.html**

В обоих meta description заменить описание на:

```text
Политика конфиденциальности Siberian Nature Style: Яндекс Формы, Gmail, состав данных, цели обработки, сроки хранения и отзыв согласия.
```

Во вводном абзаце установить `редакция от 6 декабря 2026 года.`. Заменить раздел 2 на:

```html
<section class="legal-section"><h2>2. Какие данные обрабатываются</h2><p>При отправке заявки вы можете указать имя, номер телефона, адрес электронной почты, тип обращения, артикул интересующего изделия, город доставки и текст комментария. Имя, телефон и отдельное согласие обязательны для отправки формы; остальные сведения передаются по вашему усмотрению. Просьба не включать в сообщение специальные категории персональных данных и сведения, не связанные с обращением.</p></section>
```

Заменить разделы 5, 6 и 8 на:

```html
<section class="legal-section"><h2>5. Как работают форма, почта и WhatsApp</h2><p>После нажатия кнопки отправки данные передаются через встроенную Яндекс Форму и сохраняются в разделе ответов этой формы. Яндекс Формы направляет уведомление с содержимым заявки на почтовый адрес мастерской siberiannaturestyle.sns@gmail.com, размещённый в Gmail. Обработка этими сервисами регулируется также их собственными правилами. WhatsApp является дополнительным способом связи: он не используется для отправки формы и получает данные только если вы самостоятельно напишете в мессенджер.</p></section>
<section class="legal-section"><h2>6. Сроки хранения и защита</h2><p>Сведения могут храниться в ответах Яндекс Формы и в почтовом ящике мастерской не дольше, чем это необходимо для ответа, работы по заказу и исполнения применимых требований законодательства. По достижении целей обработки данные удаляются или обезличиваются, если иной срок не предусмотрен законом. Мастерская принимает разумные организационные и технические меры для ограничения доступа к ответам и переписке.</p></section>
<section class="legal-section"><h2>8. Cookie и внешние ресурсы</h2><p>Сайт не использует собственные рекламные или аналитические cookie и не подключает системы веб-аналитики. Встроенная Яндекс Форма загружается с домена Яндекса; сервис может получать технические сведения и использовать необходимые для своей работы cookie по собственным правилам. Для отображения шрифтов используется Google Fonts: при загрузке шрифтов сервис может получать технические сведения, включая IP-адрес и параметры браузера. Переход в WhatsApp происходит только по вашему действию.</p></section>
```

Не добавлять названия юридических лиц, ИНН, ОГРН или адреса, которых нет в исходных документах.

- [ ] **Step 4: Обновить consent.html**

В обоих meta description заменить описание на:

```text
Согласие на обработку персональных данных Siberian Nature Style: Яндекс Формы, Gmail, состав данных, цели, срок действия и порядок отзыва.
```

Во вводном абзаце установить `редакция от 6 декабря 2026 года.`. Заменить разделы 1, 2, 4 и 5 на:

```html
<section class="legal-section"><h2>1. Как даётся согласие</h2><p>Отмечая отдельное обязательное поле согласия во встроенной Яндекс Форме и нажимая кнопку отправки, вы свободно, своей волей и в своём интересе даёте мастерской Siberian Nature Style согласие на обработку персональных данных на условиях этой страницы. До нажатия кнопки отправки вы можете закрыть страницу, не передавая введённые сведения через форму.</p></section>
<section class="legal-section"><h2>2. Состав данных</h2><p>Согласие распространяется на сведения, которые вы указываете в форме:</p><ul class="legal-list"><li>имя и номер телефона;</li><li>адрес электронной почты, если он указан;</li><li>тип обращения, артикул интересующего изделия и город доставки;</li><li>пожелания, размеры и иной текст комментария;</li><li>содержимое дальнейшей переписки, если вы продолжите общение.</li></ul></section>
<section class="legal-section"><h2>4. Разрешённые действия и способ передачи</h2><p>Разрешаются сбор, запись, систематизация, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, блокирование и удаление указанных данных с применением средств автоматизации и без них. После отправки ответ сохраняется в Яндекс Формах, а уведомление с заявкой направляется на адрес мастерской в Gmail.</p></section>
<section class="legal-section"><h2>5. Яндекс Формы, Gmail и WhatsApp</h2><p>Передача и хранение ответа в Яндекс Формах, а также доставка уведомления через Gmail связаны с обработкой данных соответствующими сервисами по их правилам. WhatsApp является дополнительным способом связи и не участвует в отправке формы; данные попадают в мессенджер только если вы самостоятельно решите через него написать.</p></section>
```

- [ ] **Step 5: Проверить документы**

Run: `npm test`

Expected: PASS, 16 тестов.

Открыть локально `privacy.html` и `consent.html`: ссылки друг на друга работают, внешний вид не изменён, отсутствуют старые утверждения о WhatsApp как обязательной отправке.

- [ ] **Step 6: Commit**

```bash
git add privacy.html consent.html tests/legal-documents.test.js
git commit -m "docs: describe Yandex Forms data processing"
```

---

### Task 7: Финальная адаптивная проверка, отчёт и отправка только рабочей ветки

**Files:**
- Create: `docs/superpowers/reports/2026-12-06-yandex-forms-inquiry-verification.md`

**Interfaces:**
- Consumes: все предыдущие задачи и ответ владельца о Gmail.
- Produces: итоговый отчёт со ссылкой на форму, фактическими проверками и `git diff --name-only main...HEAD`; удалённая ветка `origin/feature/yandex-forms-inquiry` без изменения `main`.

- [ ] **Step 1: Проверить мобильную и настольную версии**

Открыть `inquiry.html?product=SNS033` на ширине 390 px и высоте 844 px, затем на 1440×900. Проверить и записать наблюдаемое:

- восемь вопросов доступны, включая ссылку согласия;
- нет горизонтальной прокрутки страницы;
- кнопка отправки и подтверждение доступны;
- артикул SNS033 видим;
- WhatsApp остаётся отдельной ссылкой;
- шапка, мобильное меню и подвал работают;
- Telegram, WhatsApp и `@` в подвале сохраняют исходные адреса.

Если любой пункт не выполняется, зафиксировать наблюдаемый дефект и не переходить к итоговому коммиту до его устранения.

- [ ] **Step 2: Выполнить полный автоматический прогон**

Run: `npm test`

Expected: PASS, 16 тестов.

Run: `node --check assets/main.js && node --check assets/yandex-inquiry.js && node --check assets/yandex-form-config.js`

Expected: пустой вывод и код возврата 0 для каждого файла.

Run: `git diff --check && git status --short --branch`

Expected: пустой `git diff --check`; ветка `feature/yandex-forms-inquiry`; перед созданием отчёта только файл отчёта может быть неотслеживаемым.

- [ ] **Step 3: Создать фактический отчёт**

Создать `docs/superpowers/reports/2026-12-06-yandex-forms-inquiry-verification.md` и записать в него только наблюдённые результаты:

1. Реальная публичная ссылка на Яндекс Форму.
2. Ветка и список коммитов из `git log --oneline main..HEAD`.
3. Для S001, SN008, SNS033 и контрольной S001 после очистки: время отправки, наличие подтверждения, наличие сохранённого ответа, сверка артикула и статус почтовой интеграции.
4. Отдельный статус Gmail со словами владельца о входящих и спаме; при отсутствии ответа — «Получение владельцем ещё не подтверждено».
5. Результат `33/33` браузерных предзаполнений и `66/66` товарных ссылок с командами проверки.
6. Результат проверок 390×844 и 1440×900.
7. Полный список из `git diff --name-only main...HEAD`, дополненный именем создаваемого файла отчёта.
8. Отдельная строка: `main и публичный сайт не обновлялись`, только после проверки Step 4.

Не включать в отчёт несуществующие результаты или реальные персональные данные.

- [ ] **Step 4: Доказать неизменность main и отсутствие публикации**

Run: `git branch --show-current && git rev-parse main && git status --short --branch`

Expected:

```text
feature/yandex-forms-inquiry
7520ea8589974532eb39985ee69073c42333841c
```

Run: `git diff --name-only main...HEAD`

Expected: только файлы из раздела File Structure этого плана; никакие товарные HTML, фотографии, логотип и каталог не изменены.

- [ ] **Step 5: Сохранить отчёт и отправить только рабочую ветку**

```bash
git add docs/superpowers/reports/2026-12-06-yandex-forms-inquiry-verification.md
git commit -m "test: document Yandex Forms verification"
git push -u origin feature/yandex-forms-inquiry
```

Expected: удалённая ветка `origin/feature/yandex-forms-inquiry`; команды `push` для `main`, merge и публикация не выполняются.

Остановить временный `npm run dev` перед ответом. В итоговом сообщении дать ссылку на Яндекс Форму, ссылку на GitHub-ветку, краткий отчёт, список изменённых файлов и статус Gmail. Не предлагать публикацию как уже выполненную; запросить отдельное разрешение на перенос в `main`.

---

## Self-Review Checklist

- Спецификация §5 покрыта Task 1: восемь вопросов, точные варианты, согласие, хранение, Gmail, подтверждение.
- Спецификация §6 покрыта Tasks 2–4: iframe, светлая тема, `product`, `topic=cooperation`, отдельный WhatsApp.
- Спецификация §7 покрыта контрольной точкой Task 4 и удалением только в Task 5.
- Спецификация §8 покрыта Task 6 и тестами устаревших утверждений.
- Спецификация §9 покрыта модульными, статическими, браузерными, сквозными и адаптивными проверками Tasks 4, 5 и 7.
- Спецификация §§10–11 покрыта Task 7: отчёт, Gmail отдельно, список файлов, доказательство неизменности `main`.
- Имена интерфейсов согласованы: `formUrl`, `productKey`, `commentKey`; `buildYandexFormUrl(settings, pageSearch)`; `mountYandexForm(doc, settings)`; `window.SNSYandexInquiry`; `window.SNS_YANDEX_FORM`.
- В коде нет выдуманных production URL или ID: реальные значения вводятся в Task 1; синтетический URL используется только в изолированном unit-тесте.
