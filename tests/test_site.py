"""TSIS #01 test suite. Each test id (T-xx) is referenced from the traceability table in docs/06-testing.md."""
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse

import pytest
from axe_playwright_python.sync_playwright import Axe

from conftest import ALL_PAGES, LANGS, PAGES, PUBLIC, ROOT

KAZAKH = set("әғқңөұүі")
WIDTHS = [320, 390, 768, 1024, 1440]


def html(path):
    return (PUBLIC / path).read_text(encoding="utf-8")


# T-01 -------------------------------------------------------------------------------------------
def test_t01_build_validates_content(built):
    """Build passes key parity between kk/ru/en and the content lint (no placeholders, no em dash)."""
    data = {l: json.loads((ROOT / "content" / f"{l}.json").read_text(encoding="utf-8")) for l in LANGS}

    def keys(d, pre=""):
        out = set()
        if isinstance(d, dict):
            for k, v in d.items():
                out |= {pre + k} | keys(v, pre + k + ".")
        return out

    ref = keys(data["en"])
    for l in LANGS:
        assert keys(data[l]) == ref, f"{l} keys differ from en"


# T-02 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ["index.html", "404.html"] + ALL_PAGES)
def test_t02_every_page_is_served(make_page, path):
    page = make_page(path)
    assert page.title().strip(), f"{path} has an empty title"


# T-03 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ALL_PAGES)
def test_t03_language_metadata(path):
    src = html(path)
    lang = path.split("/")[0]
    assert re.search(rf'<html lang="{lang}"', src)
    assert '<meta charset="utf-8">' in src.lower()
    assert re.search(r'<meta name="description" content="[^"]{20,}"', src)
    assert src.count('rel="alternate" hreflang=') >= 3


# T-04 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("page_file", PAGES)
def test_t04_language_switch_keeps_page(make_page, page_file):
    """From every main page, every language link opens the same page in the other language."""
    for src in LANGS:
        for dst in LANGS:
            if src == dst:
                continue
            page = make_page(f"{src}/{page_file}")
            page.locator(f'.langs [data-lang-link="{dst}"]').click()
            page.wait_for_load_state("networkidle")
            assert page.url.endswith(f"/{dst}/{page_file}")
            assert page.locator("html").get_attribute("lang") == dst


# T-05 -------------------------------------------------------------------------------------------
def test_t05_kazakh_characters_and_font():
    src = html("kk/index.html")
    assert KAZAKH <= set(src.lower()), "Kazakh letters missing from kk page"
    css = (PUBLIC / "static/styles/fonts.css").read_text(encoding="utf-8")
    assert "cyrillic-ext" in css and "U+0400-045F" in css.replace(" ", "")


# T-06 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("lang", LANGS)
def test_t06_navigation_reaches_sections(make_page, lang):
    page = make_page(f"{lang}/index.html")
    links = page.locator(".nav [data-nav-link]")
    assert links.count() == 5
    for i in range(links.count()):
        href = links.nth(i).get_attribute("href")
        target = href.split("#")[1]
        links.nth(i).evaluate("a => a.click()")  # header slides away while scrolling, so click via DOM
        page.wait_for_timeout(1200)
        box = page.locator(f"#{target}").bounding_box()
        assert box and box["y"] < 400, f"#{target} not scrolled into view"


# T-07 -------------------------------------------------------------------------------------------
def test_t07_internal_links_and_anchors_resolve():
    broken = []
    for path in ["index.html", "404.html"] + ALL_PAGES:
        src = html(path)
        for href in re.findall(r'href="([^"]+)"', src):
            if href.startswith(("http", "mailto:", "data:")):
                continue
            url = urlparse(urljoin("http://x/" + path, href))
            file = PUBLIC / url.path.lstrip("/")
            if url.path.endswith("/") or not url.path:
                file = file / "index.html"
            if not file.exists():
                broken.append(f"{path}: {href}")
                continue
            if url.fragment and file.suffix == ".html":
                if f'id="{url.fragment}"' not in file.read_text(encoding="utf-8"):
                    broken.append(f"{path}: #{url.fragment}")
    assert not broken, broken


# T-08 -------------------------------------------------------------------------------------------
def test_t08_external_links_are_safe():
    for path in ALL_PAGES:
        for tag in re.findall(r"<a [^>]*href=\"http[^\"]*\"[^>]*>", html(path)):
            assert 'href="https://' in tag, tag
            assert 'target="_blank"' in tag and "noopener" in tag, tag


# T-09 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("width", WIDTHS)
@pytest.mark.parametrize("path", ["en/index.html", "kk/projects.html", "ru/privacy.html"])
def test_t09_no_horizontal_overflow(make_page, path, width):
    page = make_page(path, width=width, height=800)
    over = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    assert over <= 1, f"{path} overflows by {over}px at {width}px"


# T-10 -------------------------------------------------------------------------------------------
def test_t10_mobile_menu(make_page):
    page = make_page("ru/index.html", width=390, height=844)
    toggle = page.locator("[data-menu-toggle]")
    assert toggle.is_visible()
    assert toggle.get_attribute("aria-expanded") == "false"
    toggle.click()
    assert toggle.get_attribute("aria-expanded") == "true"
    assert page.locator(".nav [data-nav-link]").first.is_visible()
    page.keyboard.press("Escape")
    assert toggle.get_attribute("aria-expanded") == "false"


# T-11 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("lang", LANGS)
def test_t11_form_validation_messages(make_page, lang):
    strings = json.loads((ROOT / "content" / f"{lang}.json").read_text(encoding="utf-8"))["js"]
    page = make_page(f"{lang}/index.html#contact")
    form = page.locator("[data-form]")
    form.locator("button[type=submit]").click()
    assert form.locator("[data-form-summary]").inner_text() == strings["err_summary"]
    for name in ["name", "email", "message"]:
        assert form.locator(f'[name="{name}"]').get_attribute("aria-invalid") == "true"
    assert page.evaluate("document.activeElement.name") == "name"
    form.locator('[name="email"]').fill("not-an-email")
    form.locator('[name="email"]').blur()
    assert form.locator('[data-err-for="email"]').inner_text() == strings["err_email"]


# T-12 -------------------------------------------------------------------------------------------
def test_t12_form_accepts_valid_input(make_page):
    page = make_page("en/index.html#contact")
    page.context.grant_permissions(["clipboard-read", "clipboard-write"])
    form = page.locator("[data-form]")
    form.locator('[name="name"]').fill("Test User")
    form.locator('[name="email"]').fill("test@example.com")
    form.locator('[name="message"]').fill("Hello, this is a test message.")
    assert form.locator("[data-count]").inner_text().startswith("30")
    strings = json.loads((ROOT / "content" / "en.json").read_text(encoding="utf-8"))["js"]
    form.locator("button[type=submit]").click()
    page.wait_for_timeout(300)
    assert strings["ok_mailto"] in page.locator("body").inner_text()  # mailto: to the university address
    assert form.locator("[data-form-summary]").is_hidden()
    for name in ["name", "email", "message"]:
        assert form.locator(f'[name="{name}"]').get_attribute("aria-invalid") != "true"


# T-13 -------------------------------------------------------------------------------------------
def test_t13_form_limits_in_markup():
    src = html("en/index.html")
    assert re.search(r'name="name"[^>]*required[^>]*maxlength="80"', src)
    assert re.search(r'name="email"[^>]*type="email"[^>]*required[^>]*maxlength="120"', src)
    assert re.search(r'name="message"[^>]*required[^>]*minlength="10"[^>]*maxlength="2000"', src)


# T-14 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ["index.html"] + ALL_PAGES)
def test_t14_axe_accessibility(make_page, path):
    page = make_page(path, reduced=True)
    page.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>{e.classList.add('in');e.classList.remove('pre')})")
    result = Axe().run(page, options={"runOnly": ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]})
    bad = [v for v in result.response["violations"] if v["impact"] in ("serious", "critical")]
    assert not bad, [(v["id"], v["impact"], len(v["nodes"]), v["nodes"][0]["target"]) for v in bad]


# T-15 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ALL_PAGES)
def test_t15_images_have_alt_and_one_h1(path):
    src = html(path)
    for img in re.findall(r"<img [^>]*>", src):
        assert "alt=" in img, img
    assert len(re.findall(r"<h1[ >]", src)) == 1


# T-16 -------------------------------------------------------------------------------------------
def test_t16_keyboard_skip_link_and_focus(make_page):
    page = make_page("kk/index.html")
    page.keyboard.press("Tab")
    focused = page.evaluate("document.activeElement.className")
    assert "skip" in focused
    assert page.locator(".skip").is_visible()
    page.keyboard.press("Enter")
    assert page.evaluate("document.activeElement.id") == "main"
    outline = page.evaluate("""(() => { const a=document.querySelector('.nav a'); a.focus();
        const s=getComputedStyle(a); return s.outlineStyle + ' ' + s.outlineWidth })()""")
    assert "none" not in outline


# T-17 -------------------------------------------------------------------------------------------
def test_t17_reduced_motion(make_page, browser, base_url):
    ctx = browser.new_context(reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(base_url + "en/index.html", wait_until="networkidle")
    assert page.locator("[data-intro]").count() == 0, "intro must be skipped with reduced motion"
    dur = page.evaluate("getComputedStyle(document.querySelector('.marquee__track') || document.body).animationDuration")
    assert dur in ("0s", "1e-05s", "0.00001s", "0.001s") or float(dur.rstrip("s")) < 0.02
    ctx.close()


# T-18 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ["index.html"] + ALL_PAGES)
def test_t18_no_console_errors_or_missing_assets(make_page, path):
    page = make_page(path)
    page.mouse.wheel(0, 4000)
    page.wait_for_timeout(600)
    assert not page.errors, page.errors
    assert not page.failed, page.failed


# T-19 -------------------------------------------------------------------------------------------
def test_t19_404_page(make_page, base_url):
    page = make_page("en/this-page-does-not-exist.html")
    assert page.locator("h1").inner_text().count("·") == 2
    assert page.locator(".lost__links a").count() == 3
    page.locator('.lost__links a[hreflang="ru"]').click()
    page.wait_for_load_state()
    assert page.url.endswith("/ru/index.html")


# T-20 -------------------------------------------------------------------------------------------
def test_t20_theme_persists(make_page):
    page = make_page("en/index.html")
    before = page.locator("html").get_attribute("data-theme")
    page.locator("[data-theme-toggle]").click()
    page.wait_for_timeout(700)
    after = page.locator("html").get_attribute("data-theme")
    assert after != before
    page.reload(wait_until="networkidle")
    assert page.locator("html").get_attribute("data-theme") == after


# T-21 -------------------------------------------------------------------------------------------
def test_t21_command_palette(make_page):
    page = make_page("ru/index.html")
    page.keyboard.press("Control+k")
    dialog = page.locator("[data-palette]")
    assert dialog.evaluate("d => d.open")
    page.keyboard.type("контакт")
    assert page.locator("[data-palette-list] [role=option]").count() >= 1
    page.keyboard.press("Enter")
    page.wait_for_timeout(2000)
    assert not dialog.evaluate("d => d.open")
    target = page.evaluate("location.hash").lstrip("#")
    assert target in ("plans", "contact")
    assert page.locator(f"#{target}").bounding_box()["y"] < 400


# T-22 -------------------------------------------------------------------------------------------
def test_t22_no_private_data_published():
    """No phone numbers, e-mail addresses, IIN/student ID, GPA or grades in the built site."""
    patterns = {
        "phone": r"(?:\+7|8)[\s(-]*7\d{2}[\s)-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}",
        "iin": r"\b\d{12}\b",
        "student id": r"\b\d{2}B\d{6}\b",
        "gpa": r"\bGPA\b",
        "email": r"[\w.+-]+@[\w-]+\.[\w.]{2,}",
    }
    hits = []
    for f in PUBLIC.rglob("*"):
        if f.suffix in (".html", ".js", ".css", ".json", ".webmanifest", ".txt"):
            text = f.read_text(encoding="utf-8")
            for name, rx in patterns.items():
                for m in re.findall(rx, text):
                    if name == "email" and (m.endswith((".woff2", ".webp", ".png", ".svg")) or m.startswith("name@mail.com") or m == "a_parymbek@kbtu.kz"):
                        continue  # asset names, the form placeholder and the published university address are allowed
                    hits.append(f"{f.relative_to(PUBLIC)}: {name}: {m}")
    assert not hits, hits


# T-23 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("path", ["index.html", "404.html"] + ALL_PAGES)
def test_t23_csp_and_no_inline_scripts(path):
    src = html(path)
    assert "Content-Security-Policy" in src and "script-src 'self'" in src
    for tag in re.findall(r"<script[^>]*>", src):
        assert "src=" in tag or 'type="application/json"' in tag, f"inline script in {path}: {tag}"
    assert not re.search(r"\son[a-z]+=\"", src), f"inline event handler in {path}"


# T-24 -------------------------------------------------------------------------------------------
def test_t24_no_secrets_in_repository():
    rx = re.compile(r"(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['\"][^'\"]{4,}", re.I)
    hits = []
    for f in ROOT.rglob("*"):
        if f.is_file() and f.suffix in (".py", ".js", ".json", ".j2", ".md", ".yml", ".txt", ".htaccess", ".html") \
                and "node_modules" not in f.parts and ".git" not in f.parts:
            for m in rx.findall(f.read_text(encoding="utf-8", errors="ignore")):
                hits.append(f"{f.relative_to(ROOT)}: {m}")
    assert not hits, hits


# T-25 -------------------------------------------------------------------------------------------
def test_t25_subject_filter(make_page):
    page = make_page("en/index.html#subjects")
    total = page.locator(".note").count()
    page.locator('[data-filter="math"]').click()
    page.wait_for_timeout(500)
    visible = page.locator(".note:not(.is-dim)").count()
    assert page.locator(".subject[data-cat=math]").count() == visible  # list view gets the same filter
    assert 0 < visible < total
    assert page.locator('[data-filter="math"]').get_attribute("aria-pressed") == "true"


# T-26 -------------------------------------------------------------------------------------------
def test_t26_blocked_storage_does_not_break_page(make_page):
    block = """Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}});
               Object.defineProperty(window,'sessionStorage',{get(){throw new Error('blocked')}});"""
    page = make_page("ru/index.html", init=block)
    page.locator("[data-theme-toggle]").click()
    page.wait_for_timeout(500)
    assert not page.errors, page.errors
    assert page.locator("#projects").is_visible()


# T-27 -------------------------------------------------------------------------------------------
@pytest.mark.parametrize("lang", LANGS)
def test_t27_content_without_javascript(make_page, lang):
    page = make_page(f"{lang}/index.html", js=False)
    for sec in ["prelude", "education", "subjects", "projects", "hobbies", "plans", "contact"]:
        el = page.locator(f"#{sec}")
        assert el.count() == 1 and el.inner_text().strip(), f"#{sec} empty without JS"
    opacity = page.evaluate("getComputedStyle(document.querySelector('#education [data-reveal]') || document.body).opacity")
    assert float(opacity) > 0.9


# T-28 -------------------------------------------------------------------------------------------
def test_t28_required_content_present():
    en = html("en/index.html")
    for needle in ["KBTU", "Information Systems", "AITU", "125", "NetCracker", "Piano", "Swimming", "volunteer"]:
        assert needle.lower() in en.lower(), needle
    priv = html("en/privacy.html")
    assert "localStorage" in priv


# T-29 -------------------------------------------------------------------------------------------
def test_t29_performance_budget(make_page):
    page = make_page("en/index.html")
    total = page.evaluate("performance.getEntriesByType('resource').reduce((s,e)=>s+(e.transferSize||e.encodedBodySize||0),0)"
                          " + performance.getEntriesByType('navigation')[0].encodedBodySize")
    assert total < 1_600_000, f"home page weighs {total/1024:.0f} KB"
    lcp = page.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd")
    assert lcp < 3000


# T-30 -------------------------------------------------------------------------------------------
def test_t30_htaccess_security():
    ht = (ROOT / "deploy/.htaccess").read_text(encoding="utf-8")
    for needle in ["RewriteCond %{HTTPS} off", "ErrorDocument 404", "X-Content-Type-Options",
                   "Referrer-Policy", "Options -Indexes", "AddDefaultCharset UTF-8"]:
        assert needle in ht, needle
    assert (PUBLIC / ".htaccess").exists(), "build must copy .htaccess into public/"


# T-31 -------------------------------------------------------------------------------------------
def test_t31_piano_keyboard(make_page):
    page = make_page("en/index.html#hobbies")
    key = page.locator("[data-note]").first
    key.scroll_into_view_if_needed()
    key.click()
    page.wait_for_timeout(100)
    assert not page.errors, page.errors


# T-32 -------------------------------------------------------------------------------------------
def test_t32_projects_detail_page(make_page):
    page = make_page("kk/index.html#projects")
    page.locator(".shelf a").first.click()
    page.wait_for_load_state("networkidle")
    assert "/kk/projects.html" in page.url
    assert page.locator("[id^=proj-]").count() == 4
    for a in page.locator("[id^=proj-] a[href^='https://github.com']").all():
        assert a.get_attribute("href").startswith("https://github.com/parymbekasylnaz/")
