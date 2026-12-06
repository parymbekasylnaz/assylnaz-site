# 05 · Three-language and accessible experience

## 1. Completeness

| Item | kk | ru | en | Evidence |
|---|---|---|---|---|
| All section content | ✓ | ✓ | ✓ | Same keys enforced by build.py (T-01) |
| Navigation labels, buttons, tooltips, aria labels | ✓ | ✓ | ✓ | `ui`, `nav` keys |
| Form labels and validation messages | ✓ | ✓ | ✓ | `contact`, `js.err_*` keys, T-11 checks each language |
| Page metadata (title, description, Open Graph) | ✓ | ✓ | ✓ | `meta` keys, T-03 |
| Privacy page | ✓ | ✓ | ✓ | `privacy` keys |
| 404 page | trilingual on one page | | | T-19 |

Decorative script words ("about me", "the score") are intentionally English in every language: they are `aria-hidden`, drawn in a Latin-only script font, and act as graphics, not content (see rejected suggestion in docs/07).

## 2. Switching without getting lost

Every main page (home, projects, privacy) has the switcher in the header and links in the footer; each opens the same page in the chosen language, and on the home page the current section is kept (T-04 clicks all 18 combinations). The root page remembers the last language.

## 3. Language declaration and encoding

* `<html lang="kk|ru|en">` per folder, `lang` on each language link, `hreflang` alternates in the head.
* `<meta charset="utf-8">`, `AddDefaultCharset UTF-8` in `.htaccess`.
* Kazakh letters ә ғ қ ң ө ұ ү і appear on the Kazakh pages and are covered by the cyrillic-ext font subsets (T-05). Must also be checked on the deployed site (docs/08, L-03).

## 4. Terminology kept consistent

| en | ru | kk |
|---|---|---|
| About | Обо мне | Мен туралы |
| Subjects | Дисциплины | Пәндер |
| Projects | Проекты | Жобалар |
| Hobbies | Хобби | Хобби |
| Contact | Контакты | Байланыс |
| Privacy | Конфиденциальность | Құпиялылық |
| Information Systems | Информационные системы | Ақпараттық жүйелер |

Translation review: drafts were generated with AI assistance and then shortened; **the student reviews all Kazakh and Russian texts before submission** (checklist item in docs/08).

## 5. Accessibility (WCAG 2.2 AA)

| Area | Implementation | Test |
|---|---|---|
| Keyboard | Skip link, logical order, all controls are buttons or links, Escape closes menu, dialog and lightbox, Ctrl+K menu | T-16, T-10, T-21 |
| Focus | Visible 2px outline on every surface, header returns when it holds focus, off-screen player and back-to-top are `inert`, `scroll-padding-bottom` keeps focus above the player | T-16, review R-08 |
| Contrast | Muted text darkened to 4.5:1+, focus rings in blush on red surfaces | T-14 (axe color-contrast) |
| Alternative text | Every photo has a descriptive alt text in each language; decorative SVG is `aria-hidden` | T-15 |
| Structure | One h1, sections labelled by their h2, landmarks | T-15 |
| Motion | `prefers-reduced-motion` skips the intro and disables animations; the motion block is last in CSS | T-17 |
| Character keys | Piano letter keys work only while focus is inside the piano; the "/" shortcut was removed | review R-07 |
| No JavaScript | Full content, plain subject list, GitHub link instead of the form | T-27 |
| Automated | axe-core (wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa) on all 10 pages: 0 serious / critical | T-14 |
