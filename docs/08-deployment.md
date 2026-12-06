# 08 · Deployment, launch evidence and reflection

## 1. Deployment steps (InfinityFree, free subdomain)

1. Create an InfinityFree account and a hosting account with a free subdomain (for example `asylnaz.free.nf` or `<studentid>.freedev.app`). Do not buy a domain or hosting.
2. Locally: `pip install -r requirements.txt`, `python build.py`, `python -m pytest`.
3. Open the File Manager (or FTP) of the hosting account, go to `htdocs/`, delete the default `index2.html`, and upload **the contents of `public/`**, including the hidden `.htaccess`, keeping the folder structure (`kk/`, `ru/`, `en/`, `static/`).
4. In the control panel enable the free SSL certificate and wait until it is issued; then open the `https://` address. `.htaccess` redirects HTTP to HTTPS.
5. Put the public URL into `content/site.json` → `base_url`, rebuild and re-upload the HTML files (absolute `og:image` and `hreflang`).
6. Run the live checks below and fill in the table.
7. Commit, tag the release (`git tag v1.0.0`), push, and record the commit id.

## 2. Live checks on the public URL (student to run)

| ID | Check | Result |
|---|---|---|
| L-01 | `http://` redirects to `https://`, padlock shown | |
| L-02 | `/`, `/kk/`, `/ru/`, `/en/` open; language gate remembers the choice | |
| L-03 | Kazakh letters ә ғ қ ң ө ұ ү і render correctly on `/kk/` | |
| L-04 | All header links, language switch on home, projects and privacy pages | |
| L-05 | Photos, fonts, favicon load (no 404 in DevTools Network) | |
| L-06 | Contact form: empty submit shows errors; valid submit copies the text | |
| L-07 | Unknown URL shows the 404 page | |
| L-08 | Phone check (Safari or Chrome): no sideways scrolling, menu works | |

## 3. Launch record

| Item | Value |
|---|---|
| Public URL | (student to fill) |
| Repository | (student to fill) |
| Final commit id | (student to fill) |
| Release tag | v1.0.0 |
| Launch date | (student to fill) |
| Screenshots | desktop and mobile of the live site (student to add) |

## 4. Hosting limitations

* InfinityFree serves a JavaScript cookie check on the first visit; automated tools without JavaScript may get that page instead of the site.
* The SSL certificate is managed by the host; HSTS is sent by `.htaccess`, but its effect depends on the host keeping HTTPS enabled.
* Some `.htaccess` directives may be ignored by the free plan; the CSP is therefore also set in a `<meta>` tag on every page.
* No server-side code is used, so there is nothing to back up on the host; the source of truth is the Git repository (and the release archive).

## 5. Reflection (400–600 words)

(Student writes this in her own words: what changed from the first prompt to launch, what she verified herself, remaining limitations, and the next improvement.)
