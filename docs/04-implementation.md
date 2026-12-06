# 04 · Vibe-coded implementation

## 1. AI coding assistant and initial prompt

Tool: Claude in the claude.ai app (model shown: Claude Opus 5.5), with file, shell and publishing tools in a cloud workspace. Chat: "Портфолио-сайт для студентки".

**Exact initial prompt** (Russian, as sent; the link pointed to a classmate's portfolio as a quality reference, not as a design to copy):

> это мой портфолио теперь такой же классный надо сделать Данные для заполнения персонального сайта
> • Имя и город • Имя: Парымбек Асылназ Серікқызы • Город проживания: Алматы (переезд в августе 2026 года для учёбы)
> • Образование • Текущий вуз: Казахстанско-Британский технический университет (КБТУ), школа информационных технологий и инженерии (SITE), специальность «Информационные системы» (2-й год обучения, 2026–2027 учебный год) • Предыдущий вуз / опыт 1-го курса: ASTANA IT UNIVERSITY обучение по ИТ-направлению (включая базу программирования, математику и английский язык) • Предыдущая школа: 125 High School в Шымкенте
> • Пройденные дисциплины (без оценок и баллов) • Программирование и разработка ПО: Принципы программирования I, Принципы программирования II, Объектно-ориентированное программирование и дизайн, Алгоритмы и структуры данных, Базы данных, Информационно-коммуникационные технологии • Математика: Исчисление 1, Исчисление 2, Линейная алгебра для инженеров, Дискретные структуры • Гуманитарные и общеобразовательные курсы: Иностранный язык — английский (B1), История Казахстана, Модуль социально-политических знаний (политология, социология, культурология, психология), Физическая культура
> • Хобби и внеучебная активность • Хобби: плавание, игра на пианино • Внеучебная деятельность: была главой волонтёрского отдела в школе, занималась помощью другим семьям и социальными инициативами
> • Проекты • Учебные проекты на GitHub (названия и ссылки подставьте те, которые готовы открыть публично)
> • Планы на будущее • Окончить университет, пройти стажировку в NetCracker и в дальнейшем работать в сильной ИТ-компании
> • Языки сайта • Обязательные языки: казахский, русский, английский (полное переключение интерфейса и контента)
> и чтобы на фуллку было прям классный как у меня прям куча хуками и фишками анимации и тд прям как сениор разраб потому что очень серьезно все это прям классно сделай для студента ну как я свою сделала

Context given with the prompt: screenshots of the public GitHub repositories, the TSIS #01 assignment PDF, the reference site link, and later 11 photos and 13 design reference images.

**First usable output.** A Python + Jinja2 generator producing `/kk/`, `/ru/`, `/en/` pages with a musical "album" concept: vinyl hero, tracklist navigation, subjects drawn as notes on a music staff, playable piano (Web Audio), swimming-lane animation, photo strip with lightbox, command menu, privacy page, 404 page, README and AGENTS.md. It was published as a private preview artifact and then reworked in iteration 2 (docs/01 §9).

## 2. Code structure

```
build.py                 static generator: validate → render → version assets
content/site.json        shared data (photos, projects, subjects, tracks, links)
content/{kk,ru,en}.json  all visible text, one file per language
templates/               base, page (home + projects), privacy, root gate, 404
static/styles/           fonts.css (self-hosted WOFF2), main.css
static/scripts/          main.js + modules/ (album, audio, gallery, palette, piano, score, store, swim, ui, water)
static/photos, img, fonts
deploy/.htaccess         HTTPS redirect, CSP and security headers, caching, 404
tests/                   pytest + Playwright + axe-core suite (32 test functions, 100+ cases)
.github/workflows/ci.yml build and tests on every push
docs/                    this documentation, diagrams (Mermaid), wireframes
```

Semantic HTML: one `h1` per page, `header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`, `dialog` for the command menu, real `button` and `a` elements, `figure`-like photo frames with alt text. Content is separated from presentation: no visible string is hard-coded in templates (review R-12 moved the last ones into JSON).

## 3. Conventions (also in AGENTS.md)

* Edit text only in `content/*.json`; keep the same keys in all three files (the build checks this).
* No em dashes in content; no placeholder words (the build checks this).
* JavaScript: ES modules, no inline scripts (CSP `script-src 'self'`), every feature wrapped in `safe()`, storage only through `store.js`.
* CSS: tokens in `:root`, reduced-motion block last, focus styles visible on every surface.
* Run `python build.py` and `python -m pytest` before committing.

## 4. Inspection and clean-up of generated code

| Check | Result |
|---|---|
| Unused code | Removed `initStory`, `initRoles`, `initParallax`, the hero water canvas hook and the stale font tokens after review R-10 |
| Placeholder text | Build lint rejects "lorem" and "TODO"; none present |
| Fabricated claims | Fake barcode number and duplicated cashier text removed (R-12); every claim traced to Asylnaz's data or repositories |
| Exposed secrets | None in this repository (T-24). Found in two older public repositories of Asylnaz (`1`, `oop4`: a committed database password), reported to the student to clean |
| Dependencies | Run time: none. Build: Jinja2. Tests: pytest, Playwright, axe-playwright-python (`requirements.txt`) |
