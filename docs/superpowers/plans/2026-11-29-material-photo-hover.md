# Material Photo Hover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Подготовить изолированный предварительный просмотр эффекта «Тактильная глубина» для шести фотографий на `material.html`, не изменяя основную версию сайта.

**Architecture:** Скопировать `.audit-site` в `.preview-material-hover`, добавить каждой целевой фотографии контейнер `.material-photo` и локальные CSS-правила. JavaScript не требуется; увеличение изображения обрезается контейнером, а тень и подъём применяются к самому контейнеру.

**Tech Stack:** HTML5, CSS3, стандартная библиотека Python 3 для статического регрессионного теста, временный `python -m http.server` и встроенный браузер для визуальной проверки.

## Global Constraints

- Основная версия `.audit-site`, релиз `.release-site`, ZIP-архив и файлы сайта в `.github-sync` не изменяются.
- Эффект применяется только к трём изображениям `.macros` и трём изображениям `.slot.filled` на `material.html`.
- Увеличение изображения — `scale(1.035)` за `0.55s`; контейнер поднимается на `2px` и получает мягкую тень.
- Пропорции 16:9, 4:3 и 3:2, кадрирование, тексты и фирменная палитра сохраняются.
- Эффект работает только при `hover: hover` и `pointer: fine`; при `prefers-reduced-motion: reduce` переходы отключены.
- Фоновая тайга, логотип и другие страницы не изменяются. Все шесть фотографий становятся ссылками на соответствующие карточки товаров; по уточнению пользователя нижние крайние снимки заменены на `SNS032_2.jpg` и `SN010_2.jpg`.
- Временный сервер останавливается после проверки; независимо работающих серверов не остаётся.

---

### Task 1: Изолированная копия и failing-тест

**Files:**
- Create: `.preview-material-hover/` как копия `.audit-site/`
- Create: `.preview-material-hover/test_material_hover.py`
- Test: `.preview-material-hover/test_material_hover.py`

**Interfaces:**
- Consumes: существующие `.audit-site/material.html` и `.audit-site/assets/style.css`.
- Produces: изолированную копию и тест `test_material_photo_hover_contract()`, проверяющий шесть контейнеров и обязательные CSS-правила.

- [ ] **Step 1: Создать копию без перезаписи существующих файлов**

Run from workspace root:

```bash
test ! -e ".preview-material-hover" && cp -R ".audit-site" ".preview-material-hover"
```

Expected: код выхода 0, основная версия не изменена. Если каталог уже существует, остановиться и проверить его происхождение, не удалять автоматически.

- [ ] **Step 2: Записать статический тест**

Create `.preview-material-hover/test_material_hover.py`:

```python
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent


class MaterialPhotoCounter(HTMLParser):
    def __init__(self):
        super().__init__()
        self.count = 0

    def handle_starttag(self, tag, attrs):
        if tag != "div":
            return
        classes = dict(attrs).get("class", "").split()
        if "material-photo" in classes:
            self.count += 1


def test_material_photo_hover_contract():
    parser = MaterialPhotoCounter()
    parser.feed((ROOT / "material.html").read_text(encoding="utf-8"))
    assert parser.count == 6, f"Expected 6 material-photo containers, got {parser.count}"

    css = (ROOT / "assets" / "style.css").read_text(encoding="utf-8")
    required = [
        ".material-photo",
        "scale(1.035)",
        "translateY(-2px)",
        "0 14px 34px rgba(36,53,42,.14)",
        "@media(hover:hover) and (pointer:fine)",
        ".55s var(--ease)",
    ]
    for rule in required:
        assert rule in css, f"Missing CSS contract: {rule}"


if __name__ == "__main__":
    test_material_photo_hover_contract()
    print("PASS: material photo hover contract")
```

- [ ] **Step 3: Убедиться, что тест падает до реализации**

Run:

```bash
python test_material_hover.py
```

Expected: FAIL `AssertionError: Expected 6 material-photo containers, got 0`.

### Task 2: HTML-контейнеры и CSS-эффект

**Files:**
- Modify: `.preview-material-hover/material.html:46-50,61-65`
- Modify: `.preview-material-hover/assets/style.css:114-125`
- Test: `.preview-material-hover/test_material_hover.py`

**Interfaces:**
- Consumes: тест `test_material_photo_hover_contract()` из Task 1.
- Produces: шесть контейнеров `.material-photo`; первый контейнер `.macros` сохраняет широкий формат через `:first-child`.

- [ ] **Step 1: Обернуть три верхние фотографии**

Replace the contents of `.macros` with:

```html
<div class="material-photo"><img src="assets/macro_s002.jpg" alt="Фактура кедра крупно" loading="lazy" width="1600" height="1064"></div>
<div class="material-photo"><img src="assets/macro_sns031.jpg" alt="Фактура кедра SNS031 крупно: годовые кольца и эпоксидная заливка" width="1600" height="1065"></div>
<div class="material-photo"><img src="assets/macro_sns033.jpg" alt="Эпоксидная река с мхом" loading="lazy" width="1600" height="1064"></div>
```

- [ ] **Step 2: Обернуть три фотографии нижней галереи**

Replace the three `.slot.filled` blocks with:

```html
<div class="slot filled"><div class="material-photo"><img src="assets/material-textura.jpg" alt="Живой край и годовые кольца алтайского кедра" loading="lazy" width="1600" height="1065"></div></div>
<div class="slot filled"><div class="material-photo"><img src="assets/material-suchki.jpg" alt="Сучки и природный рисунок кедра крупным планом" loading="lazy" width="1600" height="1065"></div></div>
<div class="slot filled"><div class="material-photo"><img src="assets/material-reka.jpg" alt="Стол-река: эпоксидная смола с камнем в слэбе кедра" loading="lazy" width="1600" height="1065"></div></div>
```

- [ ] **Step 3: Заменить правила изображений на контейнерные правила**

Replace `.macros img`, `.macros img:first-child` and `.slot.filled img` rules with the following, keeping all unrelated rules unchanged:

```css
.material-photo{display:block;position:relative;overflow:hidden;transition:transform .55s var(--ease),box-shadow .55s var(--ease)}
.material-photo img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .55s var(--ease)}
.macros .material-photo{aspect-ratio:4/3}
.macros .material-photo:first-child{grid-column:1/-1;grid-row:auto;aspect-ratio:16/9}
.slot.filled .material-photo{aspect-ratio:3/2}
@media(hover:hover) and (pointer:fine){
  .material-photo:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(36,53,42,.14)}
  .material-photo:hover img{transform:scale(1.035)}
}
@media(prefers-reduced-motion:reduce){
  .material-photo,.material-photo img{transition:none!important}
}
```

- [ ] **Step 4: Запустить статический тест после реализации**

Run:

```bash
python test_material_hover.py
```

Expected: `PASS: material photo hover contract`.

### Task 3: Визуальная проверка и завершение preview

**Files:**
- Verify: `.preview-material-hover/material.html`
- Verify: `.preview-material-hover/assets/style.css`
- Do not modify: `.audit-site/`, `.release-site/`, `Siberian-Nature-Style-hosting.zip`

**Interfaces:**
- Consumes: готовую изолированную копию из Task 2.
- Produces: проверенный preview; никаких изменений основной версии или архива.

- [ ] **Step 1: Запустить временный сервер**

Run from `.preview-material-hover` as a controlled background task:

```bash
python -m http.server 7103 --bind 127.0.0.1
```

Expected: сервер доступен на `http://127.0.0.1:7103/material.html`; задание остаётся под контролем исполнителя для последующей остановки.

- [ ] **Step 2: Проверить навигацию и загрузку изображений**

Open `http://127.0.0.1:7103/material.html` in a new in-app-browser tab. At widths 1440, 768 and 390 px verify:

```javascript
({
  width: innerWidth,
  overflow: document.documentElement.scrollWidth > innerWidth,
  photos: [...document.querySelectorAll('.material-photo')].length,
  broken: [...document.querySelectorAll('.material-photo img')].filter(img => !img.complete || !img.naturalWidth).length
})
```

Expected: `photos: 6`, `broken: 0`, `overflow: false` on every width.

- [ ] **Step 3: Проверить эффект на точном указателе**

At 1440 px move the pointer over the first `.material-photo`, then inspect the container and image:

```javascript
({
  frameTransform: getComputedStyle(document.querySelector('.material-photo')).transform,
  imageTransform: getComputedStyle(document.querySelector('.material-photo img')).transform,
  shadow: getComputedStyle(document.querySelector('.material-photo')).boxShadow
})
```

Expected after the transition: frame transform includes translation by `-2px`, image transform corresponds to scale `1.035`, shadow is not `none`. Move the pointer away and confirm both return to the initial state without moving surrounding content.

- [ ] **Step 4: Проверить уменьшение движения и мобильную ширину**

Emulate `prefers-reduced-motion: reduce` and verify that `.material-photo` and its image have `transitionDuration: 0s`. At 390 px verify that the gallery remains one column, photographs preserve their aspect ratios and no horizontal overflow appears.

- [ ] **Step 5: Остановить временный сервер и сверить изоляцию**

Stop the controlled background task. Confirm that `http://127.0.0.1:7103/material.html` is no longer served and that only `.preview-material-hover/` contains the six `.material-photo` containers; `.audit-site/material.html` and `.release-site/material.html` remain unchanged.

Expected: временный сервер остановлен, основная версия и релиз не содержат нового эффекта. Для повторного просмотра передать пользователю абсолютный путь `.preview-material-hover` и стандартную preview-ссылку Kimi Work.
