#!/usr/bin/env python3
"""Write everything the walks share, from projects/walk-through-history/walks.json.

To add a walk: make its folder (rooms.js, words.js, depth.json, img/, next.webp), add one entry to walks.json, run
  python3 tools/build_walks.py           (--check only reports, for the tests)
If the folder has no index.html yet, one is started. The page's own story sits inside <div class="wh-body"> and is never touched,
except for the section that points to the next walk. Walks are in order of the year they start in, so nothing else needs to be told.
"""
import json, re, sys
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOP, HUB = ROOT / "projects/walk-through-history", "/projects/walk-through-history/"
V = dict(css=15, walk=10, cards=4, own=1, atlas=2)     # raise a number here when that file changes; every page follows
NEED = ("slug", "title", "country", "lat", "lon", "from", "to", "line", "do", "about")
FILES = ("rooms.js", "words.js", "depth.json", "next.webp")


def load(): return sorted(json.loads((TOP / "walks.json").read_text())["walks"], key=lambda w: (w["from"], w["to"], w["title"]))
def years(w): return str(w["from"]) if w["from"] == w["to"] else f'{w["from"]} to {w["to"]}'
def place(w): return ", ".join(x for x in (w.get("place"), w["country"]) if x)
def url(w): return f'{HUB}{w["slug"]}/'


def problems(ws):
    out, seen = [], set()
    for w in ws:
        n = w.get("slug", "?"); out += [f"{n}: missing {k}" for k in NEED if w.get(k) in (None, "")]
        if n in seen or not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", n): out.append(f"{n}: slug must be unique, lower case words joined by hyphens")
        seen.add(n)
        out += [f"{n}: no {f}" for f in FILES + ((w["script"],) if w.get("script") else ()) if not (TOP / n / f).is_file()]
        if not (1826 <= w["from"] <= w["to"]): out.append(f"{n}: years out of order")
        if not (-90 <= w["lat"] <= 90 and -180 <= w["lon"] <= 180): out.append(f"{n}: not on the globe")
    out += [f"{p.name}: folder is not in walks.json" for p in TOP.iterdir() if p.is_dir() and p.name not in seen]
    return out + [f'{w["slug"]}: not in search.json' for w in ws if f'"{url(w)}"' not in (ROOT / "search.json").read_text()]


def shell(name):    # the site's own header and footer, taken from the page they already live in
    s = (ROOT / "projects/index.html").read_text()
    return re.search(r'<header class="site">.*?</header>' if name == "header" else r'<footer class="site">.*?</footer>', re.sub(r"\s*<p>Heart shape.*?</p>", "", s), re.S)[0]


def head(title, about, path, picture, css, scripts):
    u = "https://uditpandya.github.io" + path
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · Udit Pandya</title>
<meta name="description" content="{e(about)}">
<link rel="canonical" href="{u}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(about)}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="https://uditpandya.github.io{picture}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0D12" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F3F4F7" media="(prefers-color-scheme: light)">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/udit.jpg">
<link rel="alternate" type="application/rss+xml" title="Udit Pandya" href="/feed.xml">
<link rel="stylesheet" href="/assets/style.css?v=7">
<script src="/assets/site.js?v=5" defer></script>
{chr(10).join(f'<link rel="stylesheet" href="{HUB}{c}">' for c in css)}
<script type="importmap">{{"imports":{{"three":"/projects/patient-simulator/vendor/three.min.js","three/addons/":"/projects/patient-simulator/vendor/addons/"}}}}</script>
{chr(10).join(f'<script src="{HUB}{s}" type="module"></script>' for s in scripts)}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{shell("header")}

'''


GLOBE = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="M1.7 8h12.6M8 1.7c4 3.6 4 9 0 12.6M8 1.7c-4 3.6-4 9 0 12.6"/></svg>'
def stage(): return (TOP / "stage.html").read_text()


def top(w, nxt):
    own = [f'{w["slug"]}/{w["script"]}?v={w.get("v", V["own"])}'] if w.get("script") else []
    m = stage().replace("{{SLUG}}", w["slug"]).replace("{{TITLE}}", e(w["title"])).replace("{{WHERE}}", (e(w["place"]) + f'<i>, {e(w["country"])}</i>' if w.get("place") else e(w["country"])) + f", {years(w)}").replace("{{HUB}}", HUB).replace("{{GLOBE}}", GLOBE).replace("{{NEXT}}", url(nxt)).replace("{{NEXTLINE}}", e(f"Next walk: {nxt.get('place') or nxt['country']}, {years(nxt)}"))
    return head(f'{w["title"]}: a walk through history', w["about"], url(w), f'/projects/cards/walk-{w["slug"]}.jpg', [f'walk.css?v={V["css"]}'], [f'walk.js?v={V["walk"]}', f'cards.js?v={V["cards"]}'] + own) + m


def onward(w): return f'''<section><h2>The next walk</h2>
<a class="nextwalk" href="{url(w)}"><img src="{url(w)}next.webp" alt="" loading="lazy"><span><small>{e(place(w))}, {years(w)}</small><b>{e(w["title"])}</b><i>{e(w["line"])}</i></span></a>
<p class="allwalks"><a href="{HUB}#{w["slug"]}">See all the walks on the globe</a></p></section>'''
START = '<div class="wh-body">\n<p class="lead">TO WRITE</p>\n\n<section><h2>The words on the cards</h2>\n<div id="cards" data-walk="./{}/"></div>\n</section>\n\n<section><h2>The next walk</h2></section>\n\n<section><details id="sources"><summary>Sources and how it was made</summary></details></section>\n</div>\n</main>\n\n'


def walk_page(w, nxt):
    p = TOP / w["slug"] / "index.html"; s = p.read_text() if p.is_file() else START.format(w["slug"])
    body = s[s.index('<div class="wh-body">'):s.index("</main>")] + "</main>\n\n" + shell("footer") + "\n</body>\n</html>\n"
    return top(w, nxt) + re.sub(r"<section><h2>The next walk</h2>.*?</section>", lambda _: onward(nxt), body, count=1, flags=re.S)


def hub_page(ws):
    span, n = f'{ws[0]["from"]} to {max(w["to"] for w in ws)}', len(ws); about = f"Real photographs you can stand inside, from {span}. Find a place on the globe or a year on the line, and step in."
    items = "\n".join(f'''    <li id="w-{w["slug"]}" data-slug="{w["slug"]}" data-country="{e(w["country"])}" data-from="{w["from"]}"><a href="{url(w)}"><img src="{url(w)}next.webp" alt="" loading="lazy" width="1000" height="620"><span class="wk">{e(place(w))}, {years(w)}</span><b>{e(w["title"])}</b><span class="wl">{e(w["line"])}</span><span class="wd">{e(w["do"])}</span></a></li>''' for w in ws)
    data = json.dumps([{**{k: w[k] for k in ("slug", "title", "country", "lat", "lon", "from", "to", "line", "do")}, "place": w.get("place", "")} for w in ws], ensure_ascii=False).replace("</", "<\\/")
    old = "|".join(re.findall(r"\{ id: '(\w+)'", (TOP / "slavery-to-freedom/rooms.js").read_text()))
    return head("A walk through history", about, HUB, "/projects/cards/walk-through-history.jpg", [f'atlas.css?v={V["atlas"]}'], [f'atlas.js?v={V["atlas"]}']).replace("</head>", f'''<script>if(/^#({old})$/.test(location.hash))location.replace("slavery-to-freedom/"+location.hash)</script>
</head>''') + (TOP / "atlas.html").read_text().replace("{{DATA}}", data).replace("{{ITEMS}}", items).replace("{{SPAN}}", span) + "\n" + shell("footer") + "\n</body>\n</html>\n"


WORDS = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve".split()
def outputs(ws):
    out = {TOP / w["slug"] / "index.html": walk_page(w, ws[(i + 1) % len(ws)]) for i, w in enumerate(ws)}
    out[TOP / "index.html"] = hub_page(ws); n = len(ws); p = ROOT / "projects/projects.json"
    tag = f'{WORDS[n] if n < len(WORDS) else n} walks, from {ws[0]["from"]} to {max(w["to"] for w in ws)}'
    out[p] = re.sub(r'("slug": "walk-through-history".*?"tag": ")[^"]*', lambda m: m[1] + tag, p.read_text(), count=1, flags=re.S)
    return out


if __name__ == "__main__":
    ws = load(); bad = problems(ws); out = {} if bad else outputs(ws); stale = [p for p, s in out.items() if not p.is_file() or p.read_text() != s]
    if bad or ("--check" in sys.argv and stale): print("\n".join(bad + [f"out of date: {p.relative_to(ROOT)}" for p in stale])); sys.exit(1)
    if "--check" not in sys.argv:
        for p in stale: p.write_text(out[p])
        print(f"{len(ws)} walks, {len(stale)} files written. Now run tools/build_projects.py")
