# 07 · Repository, AI workflow and agentic code review

## 1. Tools

| Tool | Model / version | Used for |
|---|---|---|
| Claude (claude.ai app, cloud workspace with shell and file tools) | Claude Opus 5.5 (as shown in the app) | Planning, implementation, debugging, refactoring, documentation |
| Claude sub-agent ("general-purpose" reviewer, separate context) | same model | Independent code review against the TSIS requirements |
| Playwright 1.5x + axe-core | | Automated testing |

The full prompts and responses of the meaningful exchanges are in **03_AI_Evidence.pdf**.

## 2. Context engineering

Prompts gave the assistant concrete context instead of vague requests:

* **Requirements:** the TSIS #01 PDF, the full list of personal data, the language requirement and the privacy rules.
* **Constraints:** InfinityFree static hosting, no grades / phone / address, must differ from another student's site, deadline.
* **Repository map and files:** the reviewer prompt listed every folder and module with its role (see 03_AI_Evidence, E7); debugging prompts came with screenshots of the exact problem.
* **Design references:** 13 reference images and 11 photos, plus explicit dislikes ("AI-looking", "childish", "too much text").

## 3. Agentic code review

A separate agent reviewed the repository read-only against requirements, security, accessibility and maintainability and returned 15 findings (R-01 to R-15). Every important finding was verified by hand before acting (file and line opened, behaviour reproduced in the browser or by a test).

| ID | Finding (short) | Verified? | Decision | What was done |
|---|---|---|---|---|
| R-01 | ES module imports not versioned, stale cache after redeploy can break JS | Yes: imports had no `?v=` | **Accepted** | build.py adds `?v=hash` to every module import |
| R-02 | Subject descriptions hidden without JS | Yes: `display:none` by default | **Accepted** | List visible by default; hidden only under `html.js`; T-27 |
| R-03 | Form without action leaks fields into the URL without JS | Yes: GET to the same page | **Accepted** | Form hidden without JS, `noscript` GitHub link shown |
| R-04 | Form has no recipient; toast promised a "GitHub message" | Yes | **Corrected** | Texts rewritten to describe exactly what happens; then the university address a_parymbek@kbtu.kz was added, so the form now opens the visitor's email app |
| R-05 | Privacy page lists 3 storage keys, code uses 5; patronymic not declared | Yes | **Accepted** | Privacy text lists every key; "Full name" declared |
| R-06 | Command menu "go to" does nothing on projects.html | Yes | **Accepted** | Own body class for projects page; `go()` falls back to `index.html#id` |
| R-07 | Global single-letter shortcuts (piano, "/", easter egg) violate WCAG 2.1.4 | Yes | **Accepted** | Piano keys only when focus is inside the piano; "/" removed; egg ignores piano |
| R-08 | Hidden player and back-to-top still focusable; hidden header traps focus | Yes | **Accepted** | `inert` when hidden, `.header:focus-within`, `scroll-padding-bottom` |
| R-09 | Low contrast (muted text 4.38:1, focus ring 1.23:1 on red) | Yes, also found by axe | **Accepted** | Darker muted colour, blush focus rings, stronger inactive lyrics |
| R-10 | Dead JS, CSS and content keys | Yes | **Accepted (partly)** | Dead JS functions and imports removed; orphan CSS selectors listed as a known limitation |
| R-11 | CSS override layers; reduced-motion block not last; "fonts.css only provides Forum and Inter Tight" | Partly: fonts.css provides all five fonts | **Corrected** | Font claim was wrong (fonts.css has Old Standard TT, PT Mono, Parisienne); only the two stale early token lines were dead and were removed; reduced-motion block moved to the end |
| R-12 | Hard-coded text, fake barcode number, duplicated cashier name, "Built and tested" claim | Yes | **Accepted** for strings, barcode and cashier; **Rejected** for translating the decorative English script words and for the "tested" claim | See §4 |
| R-13 | projects.html reuses the home `<title>` | Yes | **Accepted** | Own title per projects page |
| R-14 | Stray `</div>` in Wrapped | Yes | **Accepted** | Removed |
| R-15 | No CSP header, no webp caching, relative og:image / hreflang | Yes | **Accepted** CSP header and caching; **Corrected** absolute URLs | The public URL is only known after deployment, so a `base_url` setting was added instead of hard-coding a domain |

### Summary required by the brief

* **Accepted (at least 3):** R-01 module versioning, R-02 no-JS subject list, R-07 keyboard shortcuts (and R-03, R-05, R-06, R-08, R-09, R-13, R-14).
* **Corrected (at least 1):** R-11: the agent claimed only two fonts were hosted; checking `static/styles/fonts.css` showed all five are, so only the truly dead tokens were removed. Also R-04 and R-15 were applied in a corrected form.
* **Rejected (at least 1):** R-12 "translate the English decorative words": they are `aria-hidden` graphics in a Latin-only script font (Parisienne has no Cyrillic), part of the visual identity, and carry no information. The "Built and tested" footer claim was kept because the repository now has a 100+ case test suite and CI.

## 4. Meaningful AI exchanges (overview)

| # | Phase | Prompt (short) | Outcome |
|---|---|---|---|
| E0 | Planning | Initial prompt with all data, TSIS PDF, repositories | First version, concept and architecture |
| E1 | Implementation | Design feedback: "contrast colours, feminine, memorable", photos | Visual concept and fonts |
| E2 | Refactoring | References: "classy, serious, red; remove childish parts" | Red editorial layer, childish elements removed |
| E3 | Refactoring | "Too much text, keep the scroller, proportions" | Calm pass, projects detail page |
| E4 | Debugging | Screenshot: "why is there a big space?" | Hero height fix, verified at 3 viewports |
| E5 | Planning / review | "Will we get full marks for TSIS?" | Gap analysis against the 8 tasks |
| E6 | Debugging / testing | Screenshot of unreadable privacy cards | Contrast fix in both themes; test suite written |
| E7 | Review | Agent prompt with requirements and repository map | 15 findings, decisions above |

Full text: 03_AI_Evidence.pdf.
