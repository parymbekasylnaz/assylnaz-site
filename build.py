#!/usr/bin/env python3
"""Static build for the personal site of Asylnaz Parymbek.

Content lives in content/*.json, markup in templates/*.j2, assets in static/.
The script checks that all three languages have exactly the same keys, renders
every page for kk / ru / en and writes the deployable site to public/.

Usage:
    pip install jinja2
    python build.py            # build into public/
    python build.py --check    # only validate content, write nothing
"""
from __future__ import annotations

import datetime
import hashlib
import json
import shutil
import sys
from pathlib import Path

import re

from jinja2 import Environment, FileSystemLoader, StrictUndefined
from markupsafe import Markup, escape

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / "content"
OUT = ROOT / "public"

NOTE_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]
# Physical key positions (event.code), so the piano works on any keyboard layout.
WHITE_CODES = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon"]
WHITE_LABELS = ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";"]
BLACK_CODES = {61: ("KeyW", "W"), 63: ("KeyE", "E"), 66: ("KeyT", "T"), 68: ("KeyY", "Y"),
               70: ("KeyU", "U"), 73: ("KeyO", "O"), 75: ("KeyP", "P")}
# Staff steps from the bottom line (E4) upwards, mapped to MIDI.
STAFF_MIDI = [64, 65, 67, 69, 71, 72, 74, 76, 77]

ROOT_TEXT = {
    "kk": {"hello": "Сәлем! Тілді таңдаңыз.", "go": "Кіру", "last": "соңғы таңдау"},
    "ru": {"hello": "Привет! Выберите язык.", "go": "Войти", "last": "последний выбор"},
    "en": {"hello": "Hello! Choose a language.", "go": "Enter", "last": "last used"},
}


def load(name: str) -> dict:
    with open(CONTENT / f"{name}.json", encoding="utf-8") as fh:
        return json.load(fh)


def key_paths(obj, prefix=""):
    """Yield every key path of a JSON object; list items are compared by length."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from key_paths(v, f"{prefix}.{k}" if prefix else k)
    elif isinstance(obj, list):
        yield f"{prefix}[len={len(obj)}]"
        for i, v in enumerate(obj):
            if isinstance(v, (dict, list)):
                yield from key_paths(v, f"{prefix}[{i}]")
    else:
        yield prefix


def validate(site: dict, langs: dict) -> list[str]:
    errors = []
    base = set(key_paths(langs["en"]))
    for code, data in langs.items():
        paths = set(key_paths(data))
        for missing in sorted(base - paths):
            errors.append(f"{code}: missing {missing}")
        for extra in sorted(paths - base):
            errors.append(f"{code}: extra {extra}")
        for s in site["subjects"]:
            if s["id"] not in data["subjects"]["items"]:
                errors.append(f"{code}: no text for subject {s['id']}")
        for p in site["projects"]:
            if p["id"] not in data["projects"]["items"]:
                errors.append(f"{code}: no text for project {p['id']}")
        blob = json.dumps(data, ensure_ascii=False)
        if "—" in blob:
            errors.append(f"{code}: contains an em dash")
        for bad in ("lorem", "TODO", "placeholder text"):
            if bad.lower() in blob.lower():
                errors.append(f"{code}: contains '{bad}'")
    return errors


def score_layout(subjects: list[dict]):
    """Place notes on the staff: three measures (one per voice), widths by note count."""
    order = ["prog", "math", "gen"]
    groups = {c: [s for s in subjects if s["cat"] == c] for c in order}
    start, end = 9.0, 98.5  # leave room for the time signature
    total = sum(len(g) + 1 for g in groups.values())
    unit = (end - start) / total
    x = start
    measures, notes = [], []
    for c in order:
        g = groups[c]
        m_start = x
        for i, s in enumerate(g):
            nx = m_start + unit * (i + 1)
            notes.append({
                "id": s["id"], "cat": c, "pitch": s["pitch"],
                "x": round(nx, 2),
                "y": round((8 - s["pitch"]) / 8, 4),
                "midi": STAFF_MIDI[s["pitch"]],
                "ledger": False,
            })
        x = m_start + unit * (len(g) + 1)
        measures.append({"cat": c, "start": round(m_start, 2), "end": round(x, 2)})
    return measures, notes


def piano_keys():
    keys, wi = [], 0
    for midi in range(60, 84):  # C4 .. B5
        name = NOTE_NAMES[midi % 12]
        octave = midi // 12 - 1
        black = "♯" in name
        k = {"midi": midi, "label": f"{name}{octave}", "color": "black" if black else "white",
             "wi": wi, "code": "", "key": ""}
        if black:
            if midi in BLACK_CODES:
                k["code"], k["key"] = BLACK_CODES[midi]
        else:
            if wi < len(WHITE_CODES):
                k["code"], k["key"] = WHITE_CODES[wi], WHITE_LABELS[wi]
            wi += 1
        keys.append(k)
    return keys


def asset_version() -> str:
    h = hashlib.sha1()
    for p in sorted((ROOT / "static").rglob("*")):
        if p.is_file() and p.suffix in {".css", ".js"}:
            h.update(p.read_bytes())
    return h.hexdigest()[:8]


def version_module_imports(v: str) -> None:
    """R-01: every ES module import gets the same ?v=hash as main.js, so a redeploy never mixes
    a fresh entry file with stale cached modules."""
    rx = re.compile(r"""(from\s+["'])(\./[^"'?]+\.js)(["'])""")
    for js in (OUT / "static" / "scripts").rglob("*.js"):
        src = js.read_text(encoding="utf-8")
        js.write_text(rx.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={v}{m.group(3)}", src), encoding="utf-8")


def main() -> int:
    site = load("site")
    langs = {code: load(code) for code in site["langs"]}
    errors = validate(site, langs)
    if errors:
        print("Content check failed:")
        for e in errors:
            print("  -", e)
        return 1
    print(f"Content check passed for {', '.join(site['langs'])}.")
    if "--check" in sys.argv:
        return 0

    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(ROOT / "static", OUT / "static")

    env = Environment(loader=FileSystemLoader(ROOT / "templates"), autoescape=True,
                      undefined=StrictUndefined, trim_blocks=False, lstrip_blocks=False)
    env.filters["em"] = lambda text: Markup(re.sub(r"\*(.+?)\*", r"<em>\1</em>", str(escape(text))))
    env.filters["plain"] = lambda text: str(text).replace("*", "")
    v = asset_version()
    version_module_imports(v)
    measures, notes = score_layout(site["subjects"])
    keys = piano_keys()
    seen, project_langs = set(), []
    for p in site["projects"]:
        if p["lang"] not in seen:
            seen.add(p["lang"])
            project_langs.append({"name": p["lang"], "color": p["color"]})

    sec_page = {sec: "index.html" for pg in site["pages"] for sec in pg["sections"]}
    for code, t in langs.items():
        (OUT / code).mkdir(parents=True, exist_ok=True)
        i18n = {
            "lang": code,
            "langs": site["langs"],
            "sections": [{"id": s, "name": t["nav"][s], "mv": t["movements"][s]} for s in site["sections"]],
            "tracks": [{"id": s, "name": t["tracks"][s]["t"], "page": sec_page[s]} for s in site["tracks"]],
            "pages": [{"file": "index.html#" + pg["sections"][0], "name": t["nav"][pg["key"]]} for pg in site["pages"]],
            "langNames": {c: langs[c]["lang_name"] for c in site["langs"]},
            "roles": t["hero"]["roles"],
            "subjects": {s["id"]: {**t["subjects"]["items"][s["id"]], "cat": s["cat"],
                                   "catName": t["subjects"]["filters"][s["cat"]]} for s in site["subjects"]},
            "keyMap": {k["code"]: k["midi"] for k in keys if k["code"]},
            "github": site["github_url"],
            "email": site["email"],
            "nameFull": t["name"]["full"],
            "gallery": [{"id": g[0], "alt": t["photos"][g[0]], "mark": g[1],
                         "src": f"../static/photos/{g[0]}-{site['photos'][g[0]]['sizes'][-1]}.webp"}
                        for g in site["gallery"]],
            "groups": {"go": t["ui"]["palette_group_go"], "lang": t["ui"]["palette_group_lang"],
                       "do": t["ui"]["palette_group_do"]},
            "s": t["js"],
        }
        common = dict(t=t, site=site, langs=langs, R="../", v=v, build_date=datetime.date.today().strftime("%d.%m.%Y"),
                      i18n_json=json.dumps(i18n, ensure_ascii=False).replace("</", "<\\/"))
        base_extra = dict(nav_prefix="", measures=measures, notes=notes, piano_keys=keys,
                          project_langs=project_langs, sec_page=sec_page)
        everything = ["hero", "tracklist"] + [sec for pg in site["pages"] for sec in pg["sections"]] + ["player"]
        pages = [("page.html.j2", "index.html", dict(base_extra, show=everything, page_head=None, compact=True))]
        proj_head = {"title": t["nav"]["projects"], "script": "singles", "sections": ["projects"]}
        pages.append(("page.html.j2", "projects.html", dict(base_extra, nav_prefix="index.html", show=["projects", "player"], page_head=proj_head, compact=False)))
        pages.append(("privacy.html.j2", "privacy.html", dict(nav_prefix="index.html")))
        for tpl, fname, extra in pages:
            html = env.get_template(tpl).render(page_file=fname, **common, **extra)
            (OUT / code / fname).write_text(html, encoding="utf-8")

    (OUT / "index.html").write_text(
        env.get_template("root.html.j2").render(site=site, langs=langs, v=v, root_text=ROOT_TEXT),
        encoding="utf-8")
    (OUT / "404.html").write_text(
        env.get_template("404.html.j2").render(site=site, langs=langs, v=v), encoding="utf-8")

    for name in ("manifest.webmanifest", "robots.txt", ".htaccess"):
        shutil.copy(ROOT / "deploy" / name, OUT / name)

    count = sum(1 for p in OUT.rglob("*") if p.is_file())
    print(f"Built {count} files into {OUT.relative_to(ROOT)}/ (assets v={v}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
