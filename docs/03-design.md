# 03 · Software design and UML

## 1. Sitemap

![Sitemap](img/sitemap.svg)

Every language folder (`/kk/`, `/ru/`, `/en/`) has the same three pages. The root `index.html` is a language gate that remembers the last chosen language; `404.html` is shared and trilingual. Source: `docs/diagrams/sitemap.mmd`.

## 2. Low-fidelity wireframes

| Desktop (1440 px) | Mobile (390 px) |
|---|---|
| ![Desktop wireframe](img/wireframe-desktop.svg) | ![Mobile wireframe](img/wireframe-mobile.svg) |

Generated from `docs/wireframes.py`, so they can be edited and regenerated.

## 3. UML

**Use cases** (`docs/diagrams/usecase.mmd`)

![Use-case diagram](img/usecase.svg)

**Sequence: language switching** (`docs/diagrams/sequence-language-switch.mmd`)

![Sequence diagram](img/sequence-language-switch.svg)

**Components: build time and run time** (`docs/diagrams/components.mmd`)

![Component diagram](img/components.svg)

## 4. Architecture

The site is a **static site generated at build time**. InfinityFree serves plain files, so all logic that needs data runs on the developer's machine:

1. `content/site.json` holds shared data (photos and their sizes, projects, subjects, tracks, links).
2. `content/{kk,ru,en}.json` hold every visible string, including aria labels, validation messages and page metadata.
3. `build.py` validates the content (same keys in all languages, no placeholder words, no em dashes), renders `templates/*.j2` with Jinja2 (autoescape on, `StrictUndefined` so a missing key fails the build), copies `static/`, adds a content hash `?v=` to CSS, JS and every ES module import, and writes `public/`.
4. `public/` is uploaded to InfinityFree `htdocs/` as is, together with `.htaccess`.

At run time the HTML is complete without JavaScript. `static/scripts/main.js` loads ES modules and wraps each feature in `safe()`, so one failing feature never stops the others. It also sets `html.js`, which CSS uses to switch from the no-JS layout (plain subject list, GitHub link instead of the form) to the interactive one.

### Page and component structure

| Page | Template | Sections / components |
|---|---|---|
| `/index.html` | `root.html.j2` | Language gate with three large choices |
| `/<lang>/index.html` | `page.html.j2` (compact) | hero (album cover), ticker, tracklist, about, education, subjects, projects shelf, wrapped, hobbies, moments, plans, contact, sticky player |
| `/<lang>/projects.html` | `page.html.j2` (full) | page head, four project "singles" with stack, description and GitHub link, filter by language |
| `/<lang>/privacy.html` | `privacy.html.j2` | Seven privacy cards |
| `/404.html` | `404.html.j2` | Trilingual message, three language links |

All pages share `base.html.j2`: head (CSP, metadata, hreflang alternates), header (brand, navigation, language switcher, command menu, sound, theme, menu button), footer, command palette dialog, toast area and the i18n JSON block.

### Navigation

* Header links point to section anchors on the home page (`index.html#subjects` from other pages).
* `ui.js` highlights the active section (IntersectionObserver), hides the header on scroll down and shows it on scroll up or when it holds focus.
* Command menu (Ctrl+K): go to a section, switch language, toggle theme or sound.
* Mobile: a menu button opens the navigation; Escape closes it.
* Skip link, "back to top" control, and focus is moved to the target section after an anchor jump.

### Language switching

* Each language is a separate static folder, so every URL is shareable and indexable and `<html lang>` is always correct.
* Each page links to the same page in the other languages (`hreflang` alternates in the head and visible links in the header and footer).
* `ui.js` appends the current section anchor to the language links, so switching keeps the visitor in the same place, and stores the choice as `asyl:lang`. The root gate reads it on the next visit.
* Without JavaScript the plain links still work (sequence diagram above).

### Storage approach

No server storage and no cookies. The browser stores only preferences through `store.js`, which wraps localStorage in try/catch so blocked storage never breaks the page (T-26):

| Key | Storage | Purpose |
|---|---|---|
| `asyl:lang` | localStorage | Last language, used by the root gate |
| `asyl:theme` | localStorage | Light or dark theme |
| `asyl:sound` | localStorage | Sound on or off |
| `asyl:subjects-view` | localStorage | Staff or list view of subjects |
| `asyl:intro` | sessionStorage | Intro already shown in this tab |

## 5. Design decisions and trade-offs (ADR)

**ADR-01 · Static generator in Python + Jinja2 instead of a SPA framework.**
Decision: render three complete static language versions at build time.
Pros: works on free static hosting, full content without JavaScript, fast first paint, correct `lang` per URL, no npm dependencies at run time.
Cons: a rebuild is needed for every text change; no live preview; templates are less component-like than React.

**ADR-02 · One folder per language instead of client-side translation.**
Pros: each URL has one language (good for screen readers, search engines and sharing), no flash of the wrong language, works without JS.
Cons: three copies of each page to upload; a shared change needs a rebuild (handled by `build.py`).

**ADR-03 · Self-hosted fonts checked for Kazakh glyphs.**
Several fashionable display fonts (Playfair, Unbounded, Great Vibes and others) lack ә ғ қ ң ө ұ ү һ і. Each candidate was checked with fontTools; the site uses Forum, Inter Tight, Old Standard TT and PT Mono for text, and Parisienne only for decorative Latin words.
Pros: correct Kazakh everywhere, no Google Fonts requests (privacy, CSP), predictable rendering.
Cons: narrower choice of display fonts; about 600 KB of font files across subsets (only the needed subsets are downloaded thanks to `unicode-range`).

**ADR-04 · Interactive extras as progressive enhancement.**
Piano, generated music loop, player, swimming animation and lightbox are optional layers over complete HTML.
Pros: memorable experience without risking content; each feature is isolated in its own module.
Cons: more JavaScript to maintain; needs extra accessibility care (keyboard shortcuts limited to the focused piano after review R-07, off-screen controls made inert after R-08).

**ADR-05 · Client-side contact form instead of a mail backend.**
Pros: no server code, no stored personal data, no spam endpoint, nothing to secure on InfinityFree.
Cons: the visitor must send the prepared message themselves; without a configured address the form can only copy the text and open GitHub (documented limitation).

## 6. Reuse and licences

| Reused component | Where | Licence |
|---|---|---|
| Jinja2, MarkupSafe | build.py | BSD-3-Clause |
| Fonts from Fontsource (Forum, Inter Tight, Old Standard TT, PT Mono, Parisienne) | static/fonts | SIL OFL 1.1 (`static/fonts/LICENSES.md`) |
| Playwright, pytest, axe-playwright-python (axe-core) | tests only, not deployed | Apache-2.0, MIT, MPL-2.0 |
| Mermaid CLI | diagram rendering only | MIT |
| Für Elise melody | piano.js | Public domain |

No CSS framework and no run-time JavaScript library is used. All site code is original and released under the MIT licence (`LICENSE`).
