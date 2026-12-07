# Проверка интеграции Яндекс Формы

## Объект и границы проверки

- Публичная форма: <https://forms.yandex.ru/u/6b158fcf2c4f89183c4bb309/>.
- Проверенная страница: `inquiry.html?product=SNS033`.
- Рабочая ветка: `feature/yandex-forms-inquiry`.
- Базовый и текущий локальный `main`: `7520ea8589974532eb39985ee69073c42333841c`.
- Удалённый `origin/main` перед отправкой рабочей ветки также указывал на `7520ea8589974532eb39985ee69073c42333841c`.
- Сквозные и адаптивные результаты ниже зафиксированы контроллером; новые отправки форм при подготовке этого отчёта не выполнялись.

## Коммиты рабочей ветки

Фактический вывод `git log --oneline main..HEAD` до создания отчёта:

```text
9fb329a docs: describe Yandex Forms data processing
16fd97d refactor: remove legacy WhatsApp form handler
922e5f1 test: add product inquiry audits
3286d3a feat: embed Yandex form on inquiry page
db8a381 feat: add Yandex form prefill builder
f2e3788 chore: configure Yandex Forms inquiry
a075589 Plan Yandex Forms inquiry implementation
9b1f09a Document Yandex Forms inquiry design
```

## Сквозные заявки

Для всех четырёх заявок наблюдалось подтверждение «Заявка отправлена». Сохранённый ответ сверен с артикулом. В журнале «Выполненные интеграции» действие почты `19984383` для `siberiannaturestyle.sns@gmail.com` имеет статус «Успешно».

| Заявка | ID ответа | Время отправки | Подтверждение | Сохранённый ответ и артикул | Почтовая интеграция |
| --- | --- | --- | --- | --- | --- |
| S001 | `2623983087` | 07.12.2026 01:38:16 | «Заявка отправлена» | Сохранён, S001 совпадает | «Успешно», 01:38 |
| SN008 | `2624022005` | 07.12.2026 02:28:19 | «Заявка отправлена» | Сохранён, SN008 совпадает | «Успешно», 02:28 |
| SNS033 | `2624023014` | 07.12.2026 02:29:46 | «Заявка отправлена» | Сохранён, SNS033 совпадает | «Успешно», 02:29 |
| S001 после очистки | `2624033741` | 07.12.2026 02:45:11 | «Заявка отправлена» | Сохранён, S001 совпадает | «Успешно», 02:45 |

Успешный статус интеграции зафиксирован отдельно от фактического получения писем в Gmail.

## Подтверждение Gmail

Владельцу был задан вопрос проверить Gmail, включая спам. Его точный ответ: «Все три письма получены».

Это подтверждение относится только к первым трём заявкам S001, SN008 и SNS033. Для контрольной заявки S001 после очистки отдельное подтверждение получения письма в Gmail не заявляется. Для дополнительной мобильной заявки ниже также нет отдельного Gmail-подтверждения.

## Автоматические проверки

### `npm test`

- 20 тестов из 20: PASS.
- FAIL: 0; cancelled: 0; skipped: 0; todo: 0.

### `node --check assets/main.js && node --check assets/yandex-inquiry.js && node --check assets/yandex-form-config.js`

- Код возврата 0; ошибок синтаксиса нет.

### `node --test tests/product-links.test.js`

- 2 теста из 2: PASS; FAIL: 0.
- Статически проверены 33/33 товарные страницы и 66/66 товарных ссылок.
- Каждая ссылка передаёт собственный артикул товара.

### Браузерный аудит предзаполнения

После загрузки содержимого `tests/browser-product-audit.js` в контекст `inquiry.html` использовался существующий аудит:

```javascript
const audit = await window.auditProductPrefill(location.origin);
console.table(audit);
console.log({ total: audit.length, passed: audit.filter((row) => row.ok).length });
```

После очистки legacy-кода контроллер наблюдал: `total: 33`, `passed: 33`, `failed: []`; `typeof window.protoSubmit === "undefined"`. Аудит не отправлял 33 формы.

## Адаптивная проверка

### 390×844

- Родительская страница: `width=390`, `horizontalOverflow=false`; iframe: `width=292`.
- Артикул SNS033 присутствует в `src` iframe и виден в форме.
- Доступны все 8 вопросов, ссылка `consent.html` и активная кнопка «Отправить».
- WhatsApp остаётся отдельной ссылкой: <https://wa.me/79231128612>.
- Telegram: <https://t.me/siberiannaturestyle>; WhatsApp в подвале имеет тот же адрес; почта: `mailto:siberiannaturestyle.sns@gmail.com`.
- Подвал присутствует. Мобильное меню открыто и закрыто во встроенном браузере: наблюдались состояния `expanded` `true`/`false` и кнопка «Закрыть меню».
- Дополнительная мобильная тестовая заявка SNS033 отправлена без реальных данных: имя «ТЕСТ SNS033 MOBILE — НЕ ОБРАБАТЫВАТЬ», вымышленный телефон `+1 202-555-0103`. Наблюдалось «Заявка отправлена».
- Ответ ID `2624066941` сохранён 07.12.2026 03:40:16 с артикулом SNS033 и согласием «Да».
- Почтовая интеграция этой дополнительной заявки имеет статус «Успешно», 03:40; отдельного подтверждения получения в Gmail нет.

### 1440×900

- После смены размера экрана подтверждение «Заявка отправлена» осталось доступным; `horizontalOverflow=false`.
- Родительская страница: `horizontalOverflow=false`; iframe: `width=622`; SNS033 присутствует в `src`.
- Навигация визуально доступна; подвал и адреса ссылок сохранены.
- В форме доступны все 8 вопросов, согласие, SNS033 и активная кнопка «Отправить»; `horizontalOverflow=false`.

### Визуальный просмотр

Фактически просмотрены служебные скриншоты:

- `.superpowers/sdd/inquiry-mobile-390x844.png`;
- `.superpowers/sdd/form-mobile-390x844.png`;
- `.superpowers/sdd/form-mobile-success-390x844.png`;
- `.superpowers/sdd/inquiry-desktop-1440x900.png`;
- `.superpowers/sdd/form-desktop-1440x900.png`.

Страница и форма визуально читаемы; обрезки и горизонтальная прокрутка не наблюдались. Скриншоты являются служебными ignored-файлами и не включаются в коммит.

## Git-состояние и изменённые файлы

Перед созданием отчёта выполнены:

```bash
git branch --show-current && git rev-parse main && git status --short --branch
git diff --check
```

Наблюдались ветка `feature/yandex-forms-inquiry`, `main=7520ea8589974532eb39985ee69073c42333841c`, чистый статус и успешный `git diff --check`.

Полный фактический вывод `git diff --name-only main...HEAD`, дополненный создаваемым отчётом последней строкой:

```text
assets/main.js
assets/style.css
assets/yandex-form-config.js
assets/yandex-inquiry.js
consent.html
docs/superpowers/plans/2026-12-06-yandex-forms-inquiry.md
docs/superpowers/specs/2026-12-06-yandex-forms-inquiry-design.md
inquiry.html
package.json
privacy.html
scripts/configure-yandex-form.js
tests/browser-product-audit.js
tests/legal-documents.test.js
tests/product-links.test.js
tests/site-inquiry.test.js
tests/yandex-form-config.test.js
tests/yandex-inquiry.test.js
docs/superpowers/reports/2026-12-06-yandex-forms-inquiry-verification.md
```

Товарные HTML, фотографии, логотип и каталог в этом списке не изменены.

main и публичный сайт не обновлялись


## Исправления после общего review

После общего review исправлены два замечания:

1. В тему почтового уведомления добавлен артикул изделия. В действии почты `19984383` сохранена тема `Новая заявка с сайта Siberian Nature Style — Артикул изделия`, где «Артикул изделия» — переменная ответа на вопрос `answer_short_text_9008995831437092` (`type=form.question_answer`, `id=6b15ce3c6a768282e57c33d1`). После перезагрузки настроек переменная сохранилась.
2. В `privacy.html` исправлено описание шрифтов: теперь указано, что они размещены локально и не требуют обращения к внешнему сервису шрифтов. Соответствующие проверки добавлены в `tests/legal-documents.test.js`.

Связанные коммиты:

- `df91201` — `test: document Yandex Forms verification`;
- `2a5d3a3` — `fix: describe local fonts in privacy policy`.

### Контрольная заявка после изменения темы

- Отправлена тестовая заявка S001 без реальных персональных данных: имя «ТЕСТ S001 ТЕМА — НЕ ОБРАБАТЫВАТЬ».
- Наблюдалось подтверждение «Заявка отправлена».
- Ответ ID `2624081534` сохранён 07.12.2026 04:11:21 с артикулом S001 и согласием «Да»; всего в форме 6 тестовых ответов.
- В журнале «Выполненные интеграции» действие почты `19984383` для `siberiannaturestyle.sns@gmail.com` в 04:11 имеет статус «Успешно».
- Владелец проверил новое письмо и на вопрос «Проверьте, пожалуйста, новое тестовое письмо для S001: содержит ли его тема артикул «S001»?» ответил: «Да, артикул S001 есть». Получение письма и подстановка артикула в тему подтверждены. Отдельно ранее были подтверждены первые три письма S001, SN008 и SNS033.

Новых заявок после этой контрольной отправки не создавалось. `main` и публичный сайт не обновлялись.
