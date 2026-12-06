# 02 · Content, privacy and ethics

## 1. Content inventory (all three languages)

All visible text lives in `content/kk.json`, `content/ru.json` and `content/en.json`; shared data (photos, projects, subjects) lives in `content/site.json`. The build fails if the three language files do not have exactly the same keys, so no section can exist in one language and be missing in another.

| Section | kk | ru | en | Source of the text |
|---|---|---|---|---|
| Meta (title, description) | yes | yes | yes | Written from Asylnaz's data |
| Header, navigation, buttons, aria labels | yes | yes | yes | Written for the site |
| Hero (name, intro) | yes | yes | yes | Asylnaz's data |
| Tracklist (table of contents) | yes | yes | yes | Written for the site |
| About (lyrics-style intro) | yes | yes | yes | Asylnaz's data |
| Education (KBTU, AITU, School No. 125) | yes | yes | yes | Asylnaz's data |
| Subjects (14 courses, descriptions, filters) | yes | yes | yes | Course titles from Asylnaz, descriptions written and reviewed |
| Projects (4 public repositories) | yes | yes | yes | Read from the public repositories on GitHub |
| Wrapped (year summary receipt) | yes | yes | yes | Asylnaz's data |
| Hobbies (piano, swimming, volunteering) | yes | yes | yes | Asylnaz's data |
| Moments (photo captions, alt text) | yes | yes | yes | Written for each photo |
| Plans | yes | yes | yes | Asylnaz's data |
| Contact (GitHub card, form, validation messages, privacy note) | yes | yes | yes | Written for the site |
| Privacy page | yes | yes | yes | Written for the site, matches the code (review R-05) |
| 404 page | yes | yes | yes | One trilingual page |

## 2. Classification of personal details

| Detail | Class | Where / why |
|---|---|---|
| Full name (Asylnaz Parymbek, patronymic Serikkyzy in the heading for screen readers) | Public | Hero, titles; declared on the privacy page |
| City (Almaty, moved in August 2026) | Public | Education |
| University, school, major, year | Public | Hero, Education |
| Previous university (AITU) and school (No. 125, Shymkent) | Public | Education |
| Completed subjects | Public, without grades | Subjects |
| Hobbies, volunteering role | Public | Hobbies |
| GitHub username and public repositories | Public | Projects, Contact, footer |
| Plans | Public | Plans |
| Personal photos chosen by Asylnaz | Public, cropped, metadata removed | Hero, Education, Moments |
| University email (a_parymbek@kbtu.kz) | Public (professional contact, chosen by Asylnaz) | Used by the contact form (mailto); personal email not published |
| Phone, home address, student ID, IIN, grades, GPA, documents | Omitted | Nowhere; automated scan T-22 |
| Information about other people | Omitted | No names or faces of others |

## 3. Sources and owners of media and external items

| Item | Source | Owner / licence | Notes |
|---|---|---|---|
| `static/photos/*.webp` (11 photos) | Asylnaz's personal photos | Asylnaz Parymbek | Cropped to remove bystanders, re-encoded to WebP, EXIF removed (checked by the reviewer, R-verdict) |
| `static/img/favicon.svg`, icons, `og.png` | Made for this site | Asylnaz Parymbek | |
| `static/fonts/*` (Forum, Inter Tight, Old Standard TT, PT Mono, Parisienne) | Fontsource packages | SIL Open Font License 1.1, see `static/fonts/LICENSES.md` | Self-hosted, no Google Fonts requests |
| Für Elise phrase played by the piano | L. van Beethoven | Public domain | Played by the built-in synthesizer, no audio file |
| Inline SVG icons | Hand-written | Asylnaz Parymbek | No icon library |
| Project descriptions | Asylnaz's public GitHub repositories | Asylnaz Parymbek | Links only to public repositories |
| Certificates | None published | | |

## 4. Permission record

| What | Person | Permission | Date |
|---|---|---|---|
| Publishing the 11 photos | Asylnaz Parymbek | (student confirms) | (student to fill) |
| Publishing name, city, education, plans | Asylnaz Parymbek | (student confirms) | (student to fill) |
| Photos showing other people | Nobody else is recognisable | Not needed | |

## 5. Privacy and ethical risk assessment

| Risk | What could go wrong | Control in this project | Residual risk |
|---|---|---|---|
| Oversharing | Phone, address, ID or grades end up on a public site | Omitted by design; T-22 scans the built site for phone, IIN, student ID, GPA and email patterns | Low |
| Location leakage from photos | EXIF GPS data reveals where photos were taken | Photos re-encoded to WebP without metadata | Low |
| Copyright | Fonts, music or images used without a licence | Only OFL fonts, public-domain melody, own photos; licences listed in §3 | Low |
| False claims | AI-generated text invents achievements, skills or experience | Every statement traced to Asylnaz's data or her public repositories; review R-12 removed an unsupported "tested" claim until tests existed and a fake barcode number | Low |
| Bias and tone of generated text | Generated text exaggerates, uses clichés or reads as marketing | Texts shortened and reviewed manually in all three languages; Kazakh and Russian checked by the student | Medium (needs the student's final read) |
| Machine translation errors | Wrong or misleading Kazakh / Russian wording | Translations reviewed by the student; consistent terminology table in docs/05 | Medium |
| Account security | Leaked passwords or tokens in public repositories | T-24 scans the site repository for secrets; separate finding: two older public repositories (`1`, `oop4`) contain a committed database password and must be cleaned or made private | Medium until the old repositories are fixed |
| Third-party tracking | Visitors tracked by CDNs or analytics | No third-party requests (T-18), CSP `default-src 'self'` | Low |
| Contact abuse | Spam to a published address | No address published; the form works on the client only | Low |

## 6. Contact method

The contact section offers the public GitHub profile and a client-side form. The form validates name, email and message, never sends anything to a server, and either opens the visitor's own email app (when a contact address is configured) or copies the message and opens the GitHub profile. Only the university address a_parymbek@kbtu.kz is used (through mailto); no personal email or phone number is published. Without JavaScript the form is hidden and a plain link to GitHub is shown instead (review R-03).
