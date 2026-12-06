# 03 · AI Evidence

**Student:** Parymbek Asylnaz · **Course:** Software Engineering, TSIS #01
**Vibe coding platform / tool:** Claude (claude.ai app), model shown in the app: **Claude Opus 5.5**, with a cloud workspace (shell, files, browser automation for screenshots, artifact preview). Independent reviewer: a Claude sub-agent with its own context.
**Period:** December 2026 (final day: 6 December 2026).
**Chat title:** "Портфолио-сайт для студентки".

How to read this document: prompts are quoted exactly as sent (Russian, informal; profanity, if any, would be masked with `*`). Where the assistant's turn consisted mostly of tool actions (editing files, building, taking screenshots), the response is given as the assistant's final message plus a list of the actions it performed; the files themselves are in the repository. Exchanges E4 to E7 are reproduced in full.

---

## E0 · Planning: initial prompt and first version

**Prompt (exact):**

> это мой портфолио теперь такой же классный надо сделать Данные для заполнения персонального сайта • Имя и город • Имя: Парымбек Асылназ Серікқызы • Город проживания: Алматы (переезд в августе 2026 года для учёбы) • Образование • Текущий вуз: Казахстанско-Британский технический университет (КБТУ), школа информационных технологий и инженерии (SITE), специальность «Информационные системы» (2-й год обучения, 2026–2027 учебный год) • Предыдущий вуз / опыт 1-го курса: ASTANA IT UNIVERSITY обучение по ИТ-направлению (включая базу программирования, математику и английский язык) • Предыдущая школа: 125 High School в Шымкенте • Пройденные дисциплины (без оценок и баллов) • Программирование и разработка ПО: Принципы программирования I, Принципы программирования II, Объектно-ориентированное программирование и дизайн, Алгоритмы и структуры данных, Базы данных, Информационно-коммуникационные технологии • Математика: Исчисление 1, Исчисление 2, Линейная алгебра для инженеров, Дискретные структуры • Гуманитарные и общеобразовательные курсы: Иностранный язык — английский (B1), История Казахстана, Модуль социально-политических знаний (политология, социология, культурология, психология), Физическая культура • Хобби и внеучебная активность • Хобби: плавание, игра на пианино • Внеучебная деятельность: была главой волонтёрского отдела в школе, занималась помощью другим семьям и социальными инициативами • Проекты • Учебные проекты на GitHub (названия и ссылки подставьте те, которые готовы открыть публично) • Планы на будущее • Окончить университет, пройти стажировку в NetCracker и в дальнейшем работать в сильной ИТ-компании • Языки сайта • Обязательные языки: казахский, русский, английский (полное переключение интерфейса и контента) и чтобы на фуллку было прям классный как у меня прям куча хуками и фишками анимации и тд прям как сениор разраб потому что очень серьезно все это прям классно сделай для студента ну как я свою сделала

Attached context: screenshots of the public GitHub repositories, the TSIS #01 PDF, a link to a classmate's site as a quality bar (the assignment forbids similar sites, so it was used only to understand the expected level).

**Response (actions and outcome):** read the assignment, cloned the public repositories to describe the projects accurately (GitHub API was rate-limited, so `git clone` was used), chose a different concept from the reference site (a music "album" built around her piano hobby), wrote `build.py` (Python + Jinja2, key-parity validation), `content/{kk,ru,en}.json`, templates, CSS and ES modules (Web Audio piano, swimming lanes, photo strip, command menu), privacy and 404 pages, README and AGENTS.md, and published a private preview. It also reported a security problem found while reading the repositories: two public repositories (`1`, `oop4`) contain a committed database password.

**Evaluation:** useful: the generator and three-language structure are still the backbone. Problems: the first visual style was judged "AI-looking" and too playful; several fonts lacked Kazakh letters (fixed in E1).

---

## E1 · Implementation: design direction and fonts

**Prompts (exact, in order):**

> ээйййй классные контрастные цвета которые еще классно сочетаются делай и чтобы дизайн был классным и сразу запоминался и еще шрифты которые классно подходят к тематике и она очень сама женственная девочка щя фотки отправлю ее

> я же говорила выбрать шрифты необычные и красивые а не иишные

> и чтобы не выглядело иишно и безвкусно

**Response (actions and outcome):** new palette and type; each candidate font was checked with fontTools for the Kazakh letters ә ғ қ ң ө ұ ү һ і; Playfair, Unbounded, Great Vibes and others were rejected because they lack them; Forum, Inter Tight, Old Standard TT and PT Mono were kept, Parisienne only for Latin decorative words. Photos converted to responsive WebP without metadata.

**Evaluation:** the font check prevented broken Kazakh text, a real defect the first version had. The style still did not match the taste, which led to E2.

---

## E2 · Refactoring: red editorial redesign from references

**Prompts (exact):**

> короче вот и референсы мне кажется тут есть примерные шрифты чего я хочу и у меня не как у амины детский я хочу что то такое classy серьезнее и со вкусом вайб и slay прям и red как будто и вот а так еще твои идеи тоже нрав

> так что детские там вещи убери ок

> и прям чтобы не резало глаза и чтобы все было понятно ок потому что прошлые работы твои ту мач и безвкусно

**Response (actions and outcome):** a "red editorial" layer: oxblood / red / blush / cream palette, uppercase Forum titles, black label boxes, film-strip education lanes, record-label table of contents, receipt-style year summary, lace footer; removed stickers and other childish decorations; verified kk / ru / en at desktop and mobile widths with no console errors.

**Evaluation:** accepted by the stakeholder ("а так все нрав молодец"). Side effect found later: too much text and some proportions were heavy (E3).

---

## E3 · Refactoring: less text, keep the single scroll

**Prompts (exact):**

> почему все не идет через еще скроллер че то неудобно мне

> и еще я говорила что там что где то режет глаза из за того что там много текскта и если надо создать там еще страницы и где то использовать вот но не говорила тебе удалить скроллер чтобы все видела ты не так понял а так все идеи и типа элементы нрав но где то ту мач текста и пропорцианальность типа чтобы тоже не резало глаза тоже не соблюдено

**Response (actions and outcome):** the assistant admitted it had misread "скроллер" in an earlier turn and had split the site into several pages; it restored the single scrolling home page, reduced title sizes, hid long intros on the home page, and moved full project details to a new `projects.html` page (the home page shows a compact shelf of four covers).

**Evaluation:** a real misunderstanding by the AI, corrected after a clearer prompt. Lesson: describe the problem ("too much text") rather than a solution ("more pages").

---

## E4 · Debugging: empty space above the hero (full exchange)

**Prompt (exact):** screenshot of the hero with a large empty band at the top, and:

> почему тут большой спэйс?

**Response (actions):** took screenshots at 1264x1400, 1440x900 and 390x844; measured the top of the hero content (327 px at 1264x1400); found the cause: the hero had `min-height: 100svh` with vertically centred content; replaced it with fixed padding, published.

**Follow-up prompt (exact):**

> ну слишком убирать тоже не надо

**Response (final message, exact):**

> Убрала пустое место, но в меру. Hero стоит сразу под верхней строкой, над фото и именем остался нормальный воздух, и снизу до бегущей строки тоже. Раньше большой отступ был из-за того, что блок растягивался на всю высоту экрана, а контент центрировался внутри. На высоких мониторах из-за этого сверху и появлялась пустая полоса. Теперь отступы фиксированные, поэтому на любом экране выглядит одинаково. На телефоне ничего не поменялось.
>
> Сайт обновлён по той же ссылке, полный архив во вложении assylnaz-site.zip. Если хочется ещё чуть плотнее или наоборот свободнее, напиши, это одна цифра.

**Evaluation:** correct root cause, verified with measurements at three viewports (content top moved from 327 px to 168 px). The first fix overshot (too tight); the second iteration balanced it.

---

## E5 · Planning and review: gap analysis against TSIS (full exchange)

**Prompt (exact):**

> по тсис наберем фуллку с этим портфолио?

**Response (actions):** extracted the text of the TSIS PDF, listed the project files, compared them with the eight assessed tasks.

**Response (final message, exact):**

> Нет, только с сайтом фуллку не наберёте. Сайт закрывает примерно половину оценки, остальное это документы. В задании прямо сказано, что сайт без инженерных доказательств считается незаконченным. И дедлайн **сегодня в 23:59**, осталось около 4 часов.
>
> | Задача | Статус |
> |---|---|
> | T1. Требования (8 FR, 6 NFR, 6 user stories с Given/When/Then, бэклог, 2 итерации) | ❌ нет |
> | T2. Контент и приватность | 🟡 content inventory и privacy-страница есть, нет оценки рисков |
> | T3. Дизайн и UML | 🟡 Mermaid-диаграммы есть (sitemap, компоненты, sequence), нет вайрфреймов и описания 2 design decisions |
> | T4. Реализация | 🟡 код, README, AGENTS.md есть, но **нет git-репозитория с коммитами** |
> | T5. Три языка | ✅ полностью |
> | T6. Тесты (трассировка, 12+ тестов, тест с другим человеком) | ❌ нет |
> | T7. AI-доказательства (6 обменов, review агентом: 3 принятых, 1 исправленный, 1 отклонённый совет) | ❌ нет |
> | T8. Деплой на InfinityFree, скриншоты, рефлексия 400–600 слов | ❌ нет |
>
> **Что нужно сдать:** `01_Report.pdf`, ссылку на репозиторий, `03_AI_Evidence.pdf`, `04_Demo.txt`. Всё отправить письмом на kibo.kz.contact.01@gmail.com с темой «Software Engineering - TSIS #01 - Parymbek Asylnaz».
>
> (followed by the list of what the assistant can do itself and what only the student can do: InfinityFree account and upload, pushing the repository, a user test with another person, sending the email; and a reminder that the student must be able to explain the code at the defence)

**Evaluation:** honest and accurate; it did not claim the site alone was enough. It became the plan for the rest of the work.

---

## E6 · Debugging and testing: unreadable privacy cards (full exchange)

**Prompt (exact):** screenshot of the privacy page where the card text is almost invisible, and:

> ты видел ? и нам надо прям чтобы было на фуллку давай не считая мои части типа гит деплой и рефлекс и еще какие то проверки и чисто ты

**Response (actions):** found the cause: the privacy page sits on the red band whose variables set cream text, while the cards have a cream background; added explicit card colours for light and dark themes; also found and fixed invisible footer key caps (white on white) and a duplicated "Projects" heading on projects.html; verified with screenshots in both themes; then wrote the automated test suite (`tests/`, pytest + Playwright + axe-core) and ran it. The first run found real defects: horizontal overflow at 320 px, axe contrast and label problems, and two test bugs, all fixed (defect log D-06 to D-12).

**Evaluation:** fixed the reported bug and two related ones that the student had not noticed. The tests immediately paid off by catching the 320 px overflow.

---

## E7 · Agentic code review (full exchange)

**Prompt to the reviewer agent (exact):**

> You are an independent code reviewer. Review the static personal website project at /home/claude/assylnaz-site (read-only: do NOT edit any files). It is a KBTU Software Engineering TSIS #01 assignment: a trilingual (Kazakh/Russian/English) personal website for a student, Asylnaz Parymbek, to be hosted on InfinityFree (Apache, static files, HTTPS).
>
> Context / repository map:
> - build.py: Python 3 + Jinja2 static site generator; content in content/site.json and content/{kk,ru,en}.json; templates in templates/*.j2; output in public/ (kk/, ru/, en/ folders each with index.html, projects.html, privacy.html; root index.html language gate; 404.html).
> - static/styles/main.css, static/styles/fonts.css (self-hosted WOFF2 fonts), static/scripts/main.js + static/scripts/modules/*.js (ES modules: album.js, audio.js Web Audio synth, piano.js, score.js, swim.js, gallery.js, palette.js command palette, ui.js, water.js, store.js localStorage wrapper), static/scripts/root.js.
> - deploy/.htaccess (HTTPS redirect, security headers, caching, 404).
> - README.md, AGENTS.md, docs/ (content-inventory.md, diagrams/*.mmd).
>
> Requirements the site must satisfy (from the assignment):
> - Complete kk/ru/en content incl. navigation, buttons, validation messages, page metadata; language switch available from every main page; correct lang attribute and UTF-8.
> - Required content: home intro + language selector; education (KBTU, major, previous school); completed subjects; hobbies/achievements/extracurricular; projects with safe links; future plans; contact + short privacy statement; accessible navigation, meaningful page titles, alt text, responsive layout.
> - Must NOT publish private identifiers, home address, phone, grades, documents. No exposed secrets, placeholder text, fabricated claims, unused code or unnecessary packages.
> - Security/dependability: HTTPS, input validation, secret handling, graceful failure.
>
> Review the code against: (1) requirements coverage, (2) security, (3) accessibility (WCAG 2.2 AA: keyboard, focus, contrast, reduced motion, ARIA, alt text, headings), (4) maintainability (dead code, duplication, structure, CSS size/override layering). Actually read the files; cite file paths and line numbers. You may run read-only commands (grep, python to parse, etc.) but do not modify the project.
>
> Output a numbered list of 8-15 concrete findings, each with: ID (R-01...), severity (high/medium/low), category, file:line, what is wrong, and a concrete suggested fix. Be specific and skeptical; do not pad with generic advice. End with a 3-sentence overall verdict.

**Response (exact, as returned by the agent; 34 tool uses, about 5 minutes):**

> I found 15 issues: 2 high, 8 medium and 5 low. I changed no project files. To check things, I rebuilt a copy in /tmp/rv/site; the content check passed and the result matches `public/` exactly. I also parsed the built HTML, worked out contrast ratios, checked the photos for metadata (none found), and compared the selectors used in JS and CSS against the templates.
>
> **R-01 · high · Graceful failure / caching.** `static/scripts/main.js:3-16`, `build.py:134-139`, `deploy/.htaccess:35`. Only `main.js` gets the `?v=hash` suffix. The ten imported modules are loaded without it, and `.htaccess` caches JS for 30 days. After a redeploy, a visitor can get the new `main.js` with old cached modules; a missing export then stops the whole module graph, and `safe()` cannot catch that. Fix: version the module URLs too (build.py rewrites the imports), emit one bundle, or use `Cache-Control: no-cache` for `*.js`.
>
> **R-02 · high · Requirements / graceful failure.** `static/styles/main.css:400-402`, `templates/page.html.j2:200`. `.subject-list` is `display:none` unless JS adds `.is-list`. Without JS, or after the R-01 failure, the 14 course descriptions can't be reached. This contradicts the comment at `main.js:1-2` and the "works without JavaScript" claim in README. Fix: show the list by default; have main.js set `html.js` and hide the list only under `.js .score-ui:not(.is-list)`.
>
> **R-03 · medium · Security / privacy.** `templates/page.html.j2:465`. The `<form ... novalidate>` has no `action` or `method`. Without JS it does a GET to the current page, so name, email and message end up in the URL, browser history and the host's access logs. Fix: render the form hidden and unhide it in `initForm`, with a `<noscript>` pointer to GitHub; or at least `method="post" action="#"`.
>
> **R-04 · medium · Requirements (contact).** `content/site.json:10` (`"email": ""`), `ui.js:465-477`. There is no recipient address, so the mailto branch never runs. The form requires and validates the visitor's email, then copies everything to the visitor's own clipboard and opens a GitHub profile. GitHub has no private messages, so the toast "Paste it into ... a GitHub message" is misleading, and the privacy text "opens your own email app" never happens. Fix: publish a dedicated contact email, or drop the form and keep GitHub as the stated channel; update the privacy text.
>
> **R-05 · medium · Privacy statement accuracy.** `content/en.json:352`. The statement says three localStorage keys; the code also writes `asyl:subjects-view` and sessionStorage `asyl:intro`. `asyl:lang` is written on every page load. The patronymic is published in visually hidden heading text but is not in the "Published on purpose" list. Fix: list every key, write `lang` only on an explicit choice, remove or declare the patronymic.
>
> **R-06 · medium · Bug (navigation).** `templates/page.html.j2:2`, `main.js:67-75`. `projects.html` also gets `body class="page-home"`, so the command-menu "Go to" entries call `getElementById` on sections that don't exist there and only rewrite the hash. Fix: own body class, or fall back to `index.html#id` when the target is missing.
>
> **R-07 · medium · Accessibility (WCAG 2.1.4).** `piano.js:156-167`, `palette.js:272`, `ui.js:483-494`. Global single-key shortcuts that can't be turned off: piano letter keys whenever the piano is 35% visible (with `preventDefault`), `/` opens the palette, and the `a s y l` easter egg; A, S, Y, L are piano keys, so playing can trigger confetti. Fix: piano keys only when focus is inside the piano, drop `/`, ignore the egg inside the piano.
>
> **R-08 · medium · Accessibility (2.4.7, 2.4.11).** `main.css:1029, 596, 140, 76`. The off-screen `.player` keeps its controls in the tab order; `.to-top` is `opacity:0` but focusable; `.header.is-hidden` has no `:focus-within` rule; only `scroll-padding-top` is set, so the fixed player can cover focused elements. Fix: `inert` or `visibility:hidden` when hidden, `.header:focus-within{transform:none}`, `scroll-padding-bottom: 100px`.
>
> **R-09 · medium · Accessibility (contrast).** A later `.section__intro{color:var(--muted)}` overrides `ink-2`: `#7b6a6d` on `#f4ede4` is 4.38:1 (3.97:1 on `--bg-2`). `.form` and `.pagehead` keep `--a1`, so focus outlines are 1.23:1 and 1.78:1; inputs remove the outline; inactive lyrics are at 0.22 opacity. Fix: darker `--muted` or `ink-2`, `--a1: var(--blush)` on red surfaces, 2px input outline on `:focus-visible`, inactive lyrics at least 0.5.
>
> **R-10 · medium · Maintainability (dead code).** `initStory` (album.js), `initRoles` (ui.js), `initParallax` (main.js) and `initWater` on language pages have no markup to attach to; about 70 CSS class selectors match nothing (about 179 lines); many content keys are never rendered; README lines 29, 30, 33 describe removed features. Fix: delete them; add checks for unused keys and orphan selectors.
>
> **R-11 · low-medium · Maintainability (CSS layering).** `main.css` (1585 lines, 138 KB) has four stacked override layers, redefined `:root` tokens, restated selectors and 16 `!important`. The reduced-motion block comes before later `animation-delay ... !important` rules, so those delays still apply. `--ital`, `--mono` and `--script` name Old Standard TT, PT Mono and Parisienne, but `fonts.css` only provides Forum and Inter Tight. Fix: merge rule sets or use `@layer`, move the motion block last, set font tokens to hosted fonts.
>
> **R-12 · low · Requirements (i18n, fabricated details).** English shown on kk/ru pages ("my playlist", "KBTU · SITE · Almaty", English markings, "singles"); a fixed date "06.12.2026"; barcode digits "4 870 2026 0125 9" start with Kazakhstan's GS1 prefix and look like a real product code; `ROOT_TEXT` sits in build.py outside content JSON; `r_cashier` plus initials renders "Cashier: Asylnaz AP"; the footer says "Built and tested" but the repo has no tests. Fix: move strings into JSON, generate the date, use bars without digits, correct the receipt and the footer claim.
>
> **R-13 · low · Accessibility (2.4.2).** `projects.html` doesn't override the title block, so all projects pages share the home `<title>`. Fix: a title block that uses `page_head.title`.
>
> **R-14 · low · Markup validity.** `templates/page.html.j2:306-307`: an extra `</div>` in the Wrapped section. Fix: delete it; add an HTML validator.
>
> **R-15 · low · Security headers / caching.** CSP only via `<meta>` (cannot express `frame-ancestors`); 1.4 MB of WebP photos have no expiry rule; `og:image` and `hreflang` alternates are relative but must be absolute. Fix: CSP header with `frame-ancestors 'self'`, `ExpiresByType image/webp`, a `site.base_url` for absolute URLs.
>
> **Verdict:** The required content is covered well in all three languages, the Jinja escaping and JSON embedding are safe, the build checks that the three languages match, and the photos really have no metadata. The weak points are failure handling and keyboard access: stale cached modules or missing JS hide the subject descriptions, the form leaks its fields into a URL, single-letter shortcuts and invisible focusable controls break WCAG 2.2 AA, and the privacy statement and contact form don't match what the code does. Before submission, the main jobs are fixing R-01 through R-09 and cutting the dead JS, CSS and content (R-10, R-11).

(The agent's original message is lightly condensed in formatting only: bullet lists merged into paragraphs; all findings, locations and suggested fixes are kept.)

**Evaluation of the review:** each finding was opened and checked before acting. 12 findings were confirmed and fixed (R-01 to R-03, R-05 to R-10, R-13 to R-15). One claim was wrong: R-11 says `fonts.css` only provides Forum and Inter Tight, but it also defines Old Standard TT, PT Mono and Parisienne; only two stale token lines were dead (**corrected suggestion**). R-04 and R-15 were applied in a corrected form (no email exists yet; the public URL is only known after deployment, so a `base_url` setting was added). Translating the decorative English script words (part of R-12) was **rejected**: they are `aria-hidden` graphics in a Latin-only font. The "Built and tested" claim was kept because the repository now has a test suite and CI. Decisions are tabled in docs/07-ai-workflow.md.

---

## Overall evaluation of the AI workflow

* **What worked:** giving the assistant the full assignment, the data, screenshots of concrete problems and an explicit repository map; asking for measurements (viewport sizes, contrast ratios, axe results) instead of opinions; using a separate agent for review so the code was not grading itself.
* **What failed:** the AI misread an informal request once (E3) and its first visual direction was generic (E1); the review agent made one factual mistake (R-11). All were caught because every claim was checked against the files or the running site.
* **Verification sources:** the TSIS #01 PDF, the built HTML in `public/`, browser screenshots at several viewports, axe-core reports, the pytest log (`docs/evidence/pytest.log`), and the public GitHub repositories.
