"""Generates the low-fidelity wireframes in docs/img/ (desktop and mobile home page)."""
from pathlib import Path

OUT = Path(__file__).parent / "img"

def box(x, y, w, h, label="", fill="#fff", dash=False, size=13):
    d = ' stroke-dasharray="6 4"' if dash else ""
    t = f'<text x="{x + w / 2}" y="{y + h / 2 + 4}" text-anchor="middle" font-size="{size}">{label}</text>' if label else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="#333"{d}/>' + t

def lines(x, y, w, n, gap=14):
    return "".join(f'<line x1="{x}" y1="{y + i * gap}" x2="{x + w * (0.95 if i < n - 1 else 0.6)}" y2="{y + i * gap}" stroke="#999" stroke-width="4"/>' for i in range(n))

def desktop():
    W = 1000
    s, y = [], 0
    s.append(box(0, y, W, 50, "", "#eee")); s.append(box(20, 12, 120, 26, "A.P. logo")); s.append(box(420, 15, 330, 20, "nav: about · subjects · projects · hobbies · contact", "#fff", size=11))
    s.append(box(770, 12, 90, 26, "KAZ RU EN")); s.append(box(875, 12, 105, 26, "⌘  ♪  ☾", size=12)); y += 50
    s.append(box(0, y, W, 380, "", "#f6f6f6")); s.append(box(60, y + 40, 330, 300, "photo (polaroid) + vinyl")); s.append(box(470, y + 40, 120, 26, "eyebrow"))
    s.append(box(470, y + 80, 420, 90, "script name + SURNAME (h1)")); s.append(lines(470, y + 200, 400, 3)); s.append(box(470, y + 260, 60, 50, "▶")); s.append(box(545, y + 270, 160, 34, "view projects")); s.append(box(715, y + 270, 110, 34, "about")); y += 380
    s.append(box(0, y, W, 34, "marquee ticker", "#ddd")); y += 34
    for name, h in [("tracklist (record label = table of contents)", 120), ("about · lyrics", 120), ("education · 3 lanes", 140), ("subjects · staff with 14 notes + filters", 150),
                    ("projects · shelf of 4 covers → projects.html", 140), ("wrapped · year receipt", 120), ("hobbies · piano | swimming | volunteering", 150),
                    ("moments · photo strip + lightbox", 120), ("plans · stairs", 110), ("contact · GitHub card | form | privacy note", 150), ("footer · name, time, GitHub, languages", 80)]:
        s.append(box(20, y + 8, W - 40, h - 16, name, "#fff", dash=True)); y += h
    s.append(box(250, y - 70, 500, 40, "sticky player (appears after the hero)", "#e8e8e8"))
    return W, y, s

def mobile():
    W = 360
    s, y = [], 0
    s.append(box(0, y, W, 50, "", "#eee")); s.append(box(12, 12, 90, 26, "A.P.")); s.append(box(220, 12, 128, 26, "⌘ ♪ ☾ ☰", size=12)); y += 50
    s.append(box(0, y, W, 40, "KAZ RU EN · in menu", "#f6f6f6", size=11)); y += 40
    s.append(box(30, y + 20, 300, 260, "photo")); y += 300
    s.append(box(20, y, 140, 24, "eyebrow")); s.append(box(20, y + 34, 320, 70, "script name + SURNAME")); s.append(lines(20, y + 124, 310, 4)); s.append(box(20, y + 190, 50, 44, "▶")); s.append(box(80, y + 195, 150, 34, "view projects")); y += 250
    for name, h in [("tracklist", 90), ("about", 100), ("education (stacked)", 140), ("subjects (list)", 140), ("projects (2 per row)", 140), ("hobbies (stacked)", 160), ("moments (swipe)", 110), ("plans", 100), ("contact + form", 180), ("footer", 70)]:
        s.append(box(12, y + 6, W - 24, h - 12, name, "#fff", dash=True)); y += h
    return W, y, s

for name, (W, H, parts) in {"wireframe-desktop": desktop(), "wireframe-mobile": mobile()}.items():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -10 {W + 20} {H + 20}" width="{W + 20}" height="{H + 20}" font-family="Arial, sans-serif" fill="#222"><rect x="-10" y="-10" width="{W + 20}" height="{H + 20}" fill="#fff"/>{"".join(parts)}</svg>'
    (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
print("wireframes written")
