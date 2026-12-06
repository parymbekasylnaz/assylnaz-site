# AGENTS.md

Instructions for AI coding agents working on this repository.

## Scope

Static personal website of Asylnaz Parymbek (KBTU, Information Systems).
Three languages: kk (default), ru, en. Hosting: InfinityFree static hosting with HTTPS.
Out of scope: backend, database, login, analytics, third-party scripts or CDNs.

## Commands

- `python build.py --check` validates content. Run it after every content edit.
- `python build.py` renders the site into `public/`.
- `cd public && python -m http.server 8000` serves a local preview.

## Conventions

- All visible text lives in `content/{kk,ru,en}.json`. Every key must exist in all three files; the build fails otherwise.
- Shared data (subjects, projects, photos, GitHub user) lives in `content/site.json`.
- Templates in `templates/` must stay free of hard-coded language text.
- No inline `<script>` and no inline event handlers: the CSP is `script-src 'self'`.
- JavaScript is progressive enhancement. Each module is wrapped in `safe()` in `main.js`; the page must stay readable with JS disabled.
- Respect `prefers-reduced-motion` in every new animation.
- Use CSS custom properties from section 1 of `main.css`; do not add new raw colours.
- No em dashes in content. No placeholder or invented facts.
- Photos: WebP, metadata stripped, no identifiable bystanders, alt text in all three languages.

## Acceptance criteria (summary)

- AC-01 Every main page offers all three languages; switching keeps the current section.
- AC-02 `lang` attribute and UTF-8 are correct; Kazakh letters render in all fonts used for Kazakh text.
- AC-03 Layout works from 320 px to 1920 px wide.
- AC-04 All interactive elements are reachable and usable with the keyboard.
- AC-05 Contact form shows translated validation messages and sends no data to a server.
- AC-06 No console errors on any page; 404 page is served for unknown URLs.
- AC-07 No grades, phone number, address, ID or documents are published.
