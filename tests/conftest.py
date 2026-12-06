"""Shared fixtures: build the site once, serve public/ on a free port, give tests a browser."""
import functools
import http.server
import socket
import subprocess
import sys
import threading
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
LANGS = ["kk", "ru", "en"]
PAGES = ["index.html", "projects.html", "privacy.html"]
ALL_PAGES = [f"{l}/{p}" for l in LANGS for p in PAGES]


@pytest.fixture(scope="session", autouse=True)
def built():
    res = subprocess.run([sys.executable, str(ROOT / "build.py")], capture_output=True, text=True)
    assert res.returncode == 0, res.stdout + res.stderr
    return res


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_error(self, code, message=None, explain=None):
        # behave like the .htaccess ErrorDocument: serve 404.html with status 404
        if code == 404 and (PUBLIC / "404.html").exists():
            body = (PUBLIC / "404.html").read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        super().send_error(code, message, explain)


@pytest.fixture(scope="session")
def base_url(built):
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    handler = functools.partial(_Quiet, directory=str(PUBLIC))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{port}/"
    srv.shutdown()


@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def make_page(browser, base_url):
    """Open a page with the intro already seen, collect console errors and failed requests."""
    opened = []

    def _open(path="en/index.html", width=1440, height=900, reduced=False, js=True, init=None):
        ctx = browser.new_context(viewport={"width": width, "height": height},
                                  reduced_motion="reduce" if reduced else "no-preference",
                                  java_script_enabled=js)
        ctx.add_init_script("try{sessionStorage.setItem('asyl:intro','1')}catch(e){}")
        if init:
            ctx.add_init_script(init)
        page = ctx.new_page()
        page.errors, page.failed = [], []
        page.on("console", lambda m: m.type == "error" and page.errors.append(m.text))
        page.on("pageerror", lambda e: page.errors.append(str(e)))
        page.on("requestfailed", lambda r: page.failed.append(r.url))
        page.on("response", lambda r: r.status >= 400 and page.failed.append(f"{r.status} {r.url}"))
        page.goto(base_url + path, wait_until="networkidle")
        opened.append(ctx)
        return page

    yield _open
    for c in opened:
        c.close()
