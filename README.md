# Asylnaz Parymbek · personal site

Trilingual (Қазақша / Русский / English) personal website for Software Engineering TSIS #01, KBTU.
Static site, no backend, no third-party scripts. Hosted on InfinityFree over HTTPS.

Concept: the site is a debut album. The hero is an album page with a cover, a spinning
record and a tonearm; the sections are tracks on Side A and Side B (01 Prelude ... 09 Coda);
a sticky player at the bottom shows the current track, jumps between tracks and plays a
piano loop generated in the browser. Visual language: coquette / balletcore, cream paper,
cherry red, baby blue and blush, ink outlines with flat offset shadows, bows, cherries,
gingham and handwritten notes. Typography: Old Standard TT (engraved sheet-music serif),
PT Sans, Shantell Sans (handwriting), PT Mono (receipt) and Bad Script, all checked for
Kazakh letters.

## Features

- Intro: the record slides out of its sleeve (fades by itself, skipped on repeat visits)
- Album hero: cover, spinning vinyl with a photo label, tonearm that drops when the music plays
- Play button: a generated Am-F-C-G piano loop (Web Audio, nothing downloaded)
- Tracklist as the main navigation, current track highlighted with an equaliser
- Sticky player: now playing, previous / next track, seek bar bound to scroll position
- "Lyrics": the about text lights up line by line while scrolling
- "Asylnaz Wrapped 2026": a record-store receipt that prints out when it scrolls into view
- Projects as singles with designed covers and a record that slides out on hover; credits list
- Contact ends with the back cover of the sleeve (tracklist, credits, barcode)
- Three full language versions with identical structure; switching keeps the current section
- Language gate at `/` that remembers the last choice
- Light and dark themes with a circular View Transitions reveal (falls back instantly)
- Water ripple canvas on the language gate (static with reduced motion)
- Record-label tracklist as the table of contents; sticky player with a generated piano loop
- Completed subjects drawn as a musical score: filter by voice, open a note, arrow-key navigation, list view
- Projects shelf on the home page and a full projects page with a language filter
- Playable two-octave piano: mouse with glissando, touch, physical keys by position (any layout) while focus is inside the piano, record and play back, mini staff
- Swimming pool canvas with a lap counter
- Photo strip with drag and momentum, accessible lightbox (keyboard, buttons, swipe)
- Plans path measured from the real layout and drawn on scroll
- Command menu: `Ctrl/Cmd + K`
- Contact form with validation messages in three languages (no data leaves the browser; hidden without JavaScript, GitHub link shown instead)
- Works without JavaScript: full content, plain subject list
- Custom cursor, magnetic buttons, reveal on scroll, scroll progress, back-to-top ring, Almaty clock
- Easter egg: type `a s y l`
- Accessibility: semantic HTML, skip link, focus styles, ARIA where needed, alt text in all languages, `prefers-reduced-motion`, works without JavaScript
- Security: Content-Security-Policy, no inline scripts, HTTPS redirect and security headers in `.htaccess`

## Structure

```
content/            all text and data (site.json + kk.json, ru.json, en.json)
templates/          Jinja2 templates (base, page, privacy, root gate, 404)
static/styles/      fonts.css, main.css
static/scripts/     main.js, root.js, modules/*.js (ES modules)
static/fonts/       self-hosted WOFF2 subsets (OFL), see LICENSES.md
static/photos/      WebP photos, metadata stripped
static/img/         favicon, icons, social image
deploy/             .htaccess, manifest, robots.txt
docs/               diagrams (Mermaid) and content inventory
build.py            validates content and renders public/
public/             build output: upload this folder's contents
```

## Commands

```bash
pip install jinja2
python build.py --check   # validate that kk/ru/en have the same keys, no em dashes, no placeholders
python build.py           # build into public/
cd public && python -m http.server 8000   # preview at http://localhost:8000
```

## Tests

```
pip install -r requirements.txt
python -m playwright install chromium
python -m pytest
```

32 test functions (108 cases): navigation, language switching, responsive layouts from 320 px, links, form validation in three languages, axe-core WCAG 2.2 AA, keyboard, reduced motion, no-JS, blocked storage, 404, CSP, privacy and secret scans. CI runs them on every push (`.github/workflows/ci.yml`). Documentation for TSIS tasks is in `docs/01-08`.

## Deploy to InfinityFree

1. Create a free account and a free subdomain in the InfinityFree client area.
2. Open the File Manager (or connect over FTP) and go to `htdocs/`.
3. Upload everything inside `public/`, including the hidden `.htaccess`.
4. Enable the free SSL certificate for the subdomain, wait until it is issued, then open the `https://` address.
5. Check: `/`, `/kk/`, `/ru/`, `/en/`, privacy pages, a wrong URL (404), mobile layout, Kazakh letters.

## Configuration

- `content/site.json` → `email`: empty by default. When empty, the contact form copies the message and opens GitHub. Put an address there to make the form open the visitor's mail app instead.
- Text changes go only into `content/*.json`, never into templates.

## License

Code: MIT. Photos and personal text: © Asylnaz Parymbek, all rights reserved. Fonts: SIL OFL 1.1.
