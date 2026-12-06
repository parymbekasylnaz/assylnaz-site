# 01 · Requirements baseline and Agile plan

Project: personal website of Asylnaz Parymbek (KBTU, SITE, Information Systems, 2nd year).
Course: Software Engineering, TSIS #01 "Vibe-Coded Personal Website".
Tool: Claude (claude.ai, model shown in the app: Claude Opus 5.5).

## 1. Target audience and user goals

| Audience | What they want from the site |
|---|---|
| Recruiters and internship coordinators (NetCracker and other IT companies) | Understand in under a minute who Asylnaz is, what she studies, what she has built, and how to reach her |
| KBTU teachers and teaching assistants | Check the required content (education, subjects, plans, privacy) and the engineering evidence |
| Classmates and project teammates | Find her GitHub projects and stack quickly |
| Friends and family | See her interests (piano, swimming, volunteering) and photos she chose to share |

## 2. Scope

In scope: a static, trilingual (kk / ru / en) personal website with a home page (single scroll), a projects page, a privacy page and a 404 page; a language gate at the root; a contact form that needs no server; deployment to InfinityFree with HTTPS.

Out of scope (exclusions): authentication and private areas (no private content is published, so nothing needs protecting); a backend or database; analytics, cookies and third-party scripts; a blog or CMS; buying a domain or hosting.

## 3. Constraints

* Free InfinityFree hosting: static files over Apache, no build step on the server, no SSH, HTTPS certificate managed by the host.
* Must support Kazakh, Russian and English fully, including the Kazakh letters ә ғ қ ң ө ұ ү һ і.
* Must not publish private identifiers, home address, phone, grades or documents.
* Must not be identical or very similar to another student's site.
* Deadline: 6 December 2026, 23:59:59.

## 4. Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| RK-01 | Oversharing personal data | Medium | High | Content inventory with public / private / omitted classes (docs/02); automated scan T-22 |
| RK-02 | Decorative fonts without Kazakh glyphs | High | Medium | Every font checked with fontTools for Kazakh coverage before use (ADR-03) |
| RK-03 | Animations hurt readability, performance or accessibility | Medium | Medium | prefers-reduced-motion support, axe checks T-14, performance budget T-29 |
| RK-04 | AI-generated text contains false claims or untranslated strings | Medium | High | Manual review of all three JSON files, key-parity check in build.py, review R-12 |
| RK-05 | InfinityFree limits (JS cookie check, no HSTS control) | High | Low | Documented in docs/08; site works as plain static HTML |
| RK-06 | Similarity with another student's site | Low | High | Own concept (red editorial "album"), own content, own code structure |
| RK-07 | Stale browser cache after redeploy | Medium | Medium | Asset versioning ?v=hash on CSS, JS and every ES module import (R-01) |

## 5. Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | The root page lets the visitor choose Kazakh, Russian or English and remembers the last choice. |
| FR-02 | Every main page has a language switcher that opens the same page in the selected language. |
| FR-03 | The home page shows a short introduction with name, major, university and a photo. |
| FR-04 | The site presents education: KBTU (SITE, Information Systems, 2nd year), previous first year at AITU, School No. 125 in Shymkent. |
| FR-05 | The site lists the 14 completed subjects with accurate short descriptions and without grades, filterable by category. |
| FR-06 | The site shows projects with stack, description and a link to the public GitHub repository; a separate page shows full project details. |
| FR-07 | The site shows hobbies (piano, swimming), achievements and extracurricular activity (head of the school volunteer department). |
| FR-08 | The site shows future plans (graduate, NetCracker internship, strong IT company). |
| FR-09 | The site provides a contact method that does not expose personal data (GitHub profile and a client-side contact form with validation). |
| FR-10 | The site provides a privacy statement describing what is published, omitted and stored in the browser. |
| FR-11 | Unknown URLs show a trilingual 404 page with links back to all three languages. |
| FR-12 | The visitor can navigate by header links, a command menu (Ctrl+K) and a "back to top" control. |
| FR-13 | Interactive extras (piano, music player, swimming animation, photo lightbox) are optional enhancements and never hide content. |

## 6. Non-functional requirements

| ID | Category | Requirement | Measure |
|---|---|---|---|
| NFR-01 | Responsiveness | Layout works from 320 px to 1920 px | No horizontal overflow at 320 / 390 / 768 / 1024 / 1440 px (T-09) |
| NFR-02 | Usability | Every section reachable in one click from the header; readable text | Navigation test T-06, manual user test |
| NFR-03 | Accessibility | WCAG 2.2 AA | No serious or critical axe violations (T-14), keyboard test T-16, reduced motion T-17 |
| NFR-04 | Privacy | No phone, address, ID, grades or documents; no trackers | T-22, privacy page, no third-party requests (T-18) |
| NFR-05 | Security | HTTPS, CSP, no inline scripts, no secrets, validated input | T-23, T-24, T-30, T-11 |
| NFR-06 | Performance | Home page under 1.6 MB transferred, DOM ready under 3 s locally; self-hosted WOFF2 fonts; responsive WebP photos | T-29 |
| NFR-07 | Maintainability | Content separated from markup (JSON + Jinja2), one build command, documented conventions | README.md, AGENTS.md, T-01 |
| NFR-08 | Dependability | Site stays usable without JavaScript and with blocked storage | T-26, T-27 |

## 7. User stories and acceptance criteria

**US-01** As a recruiter, I want to understand who Asylnaz is from the first screen, so that I can decide quickly whether to read on.
* AC-01 Given I open /en/index.html, when the page loads, then I see her name, major, university and a call to view projects without scrolling (desktop 1440x900).

**US-02** As a Kazakh-speaking visitor, I want to read the whole site in Kazakh, so that I am not forced into another language.
* AC-02 Given I am on any main page, when I click "ҚАЗ", then the same page opens in Kazakh with `<html lang="kk">`.
* AC-03 Given the Kazakh page, when it renders, then all Kazakh letters display in the site fonts (no missing glyph boxes).

**US-03** As a teacher, I want to see education and completed subjects, so that I can check the required content.
* AC-04 Given the home page, when I open Education, then KBTU, Information Systems, AITU and School No. 125 are listed.
* AC-05 Given the Subjects section, when I choose a category filter, then only subjects of that category are shown and the filter state is announced (aria-pressed).

**US-04** As a classmate, I want to open her projects and their code, so that I can see what she built.
* AC-06 Given the projects shelf, when I click a project, then projects.html opens at that project with stack, description and a GitHub link opening in a new tab.

**US-05** As a visitor, I want to contact Asylnaz without her publishing a phone number, so that her privacy is protected.
* AC-07 Given the contact form, when I submit it empty or with an invalid email, then each field shows a message in the page language and focus moves to the first invalid field.
* AC-08 Given valid input, when I submit, then the message is prepared without sending data to any server.

**US-06** As a keyboard or screen-reader user, I want to use the site without a mouse, so that I get the same information.
* AC-09 Given I press Tab on page load, then a visible "skip to content" link appears and moves focus to the main content.
* AC-10 Given any page, when it is checked with axe-core, then there are no serious or critical WCAG 2.2 AA violations.

**US-07** As a visitor sensitive to motion, I want animations reduced, so that the site does not make me dizzy.
* AC-11 Given prefers-reduced-motion is set, when I open the site, then the intro is skipped and animations are effectively disabled.

**US-08** As a phone user, I want the site to fit my screen, so that I do not need to zoom or scroll sideways.
* AC-12 Given a 320 to 430 px wide screen, when I open any page, then there is no horizontal scrolling and the menu opens from a menu button.

**US-09** As a visitor who mistypes a URL, I want a helpful error page, so that I can get back.
* AC-13 Given an unknown URL, when it loads, then a trilingual 404 page links to all three home pages.

## 8. Prioritized backlog

| ID | Item | Priority (MoSCoW) | Iteration | Status |
|---|---|---|---|---|
| B-01 | Content collection and privacy classification | Must | 1 | Done |
| B-02 | Static generator (JSON + Jinja2), key-parity check | Must | 1 | Done |
| B-03 | Home page sections in kk / ru / en | Must | 1 | Done |
| B-04 | Language gate, switcher on every page | Must | 1 | Done |
| B-05 | Privacy page, 404 page, .htaccess | Must | 1 | Done |
| B-06 | Contact form with validation | Must | 1 | Done |
| B-07 | Visual concept and fonts with Kazakh coverage | Must | 1, reworked in 2 | Done |
| B-08 | Interactive extras: piano, player, swim, lightbox, command menu | Should | 1 | Done |
| B-09 | Red editorial redesign after stakeholder feedback | Should | 2 | Done |
| B-10 | Text reduction, proportions, projects detail page | Should | 2 | Done |
| B-11 | Automated test suite, CI, agentic review fixes | Must | 2 | Done |
| B-12 | Deployment to InfinityFree, live checks | Must | 2 | Student task |
| B-13 | Fourth language | Could | later | Not started |
| B-14 | Dedicated contact email | Could | later | Waiting for address |

## 9. Iterations and change log

**Iteration 1 (prototype).** Initial prompt with all personal data and the reference portfolio; first usable version: musical "album" concept, Python + Jinja2 generator, three languages, piano, swimming animation, photo strip, command menu.

**Iteration 2 (redesign and quality).** Driven by feedback on the prototype:

| Change | Trigger (feedback) | What changed |
|---|---|---|
| CR-01 | "looks AI-made, fonts look generic" | Fonts replaced; each candidate checked for Kazakh glyphs (ADR-03) |
| CR-02 | Reference images: "classy, serious, red, editorial; remove childish parts" | Red editorial visual layer; childish decorations removed |
| CR-03 | "Too much text, proportions hurt the eyes, keep the scrolling page" | Calmer type scale, shorter intros, home keeps one scroll, full project details moved to projects.html |
| CR-04 | Name spelling "Asylnaz" | Latin spelling unified; hero shows the script name and the Cyrillic surname once |
| CR-05 | "Why is there a big empty space?" | Hero no longer forced to full viewport height (D-04) |
| CR-06 | Privacy cards unreadable | Card text colour fixed in light and dark themes (D-05) |
| CR-07 | Agentic code review R-01 to R-15 | Fixes listed in docs/07 and the defect log |

## 10. Teacher supervision checkpoints

| Checkpoint | Date | Teacher feedback | What changed after it |
|---|---|---|---|
| CP-01 Requirements approval | (student to fill) | (student to fill) | (student to fill) |
| CP-02 Design approval | (student to fill) | (student to fill) | (student to fill) |
| CP-03 Prototype review | (student to fill) | (student to fill) | (student to fill) |
| CP-04 Quality review | (student to fill) | (student to fill) | (student to fill) |
| CP-05 Launch review | (student to fill) | (student to fill) | (student to fill) |
