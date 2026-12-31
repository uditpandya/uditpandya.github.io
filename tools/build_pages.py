#!/usr/bin/env python3
"""Write a teaching project's page from its page.html: a JSON block of facts about the page, the stage, and what goes under it.
The head, header and footer live here once.   python3 tools/build_pages.py   (--check only reports)
"""
import json, sys
from html import escape as e
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
V = dict(style=7, site=5, full=1, panel=4, kit=1)
FOOT = """<footer class="site"><div class="wrap">
  <p>Product leader for privacy, data, and AI, building on trust by design.</p>
  <p><a href="https://www.linkedin.com/in/udit-a-pandya/">LinkedIn</a><a href="https://github.com/uditpandya">GitHub</a><a href="mailto:pandyaua@gmail.com">Email</a><a href="/feed.xml">RSS</a></p>
  <p>© Udit Pandya 2026 · Personal views. Always building.</p>
</div></footer>"""
HEADER = """<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap">
  <a class="brand" href="/" aria-label="Udit Pandya, home">udit<span>.</span></a>
  <nav aria-label="Site"><a href="/writing/">Writing</a><a href="/work/">Work</a><a href="/projects/" aria-current="page">Projects</a><a href="/mentoring/">Mentoring</a><a href="/about/">About</a></nav>
  <a class="search-link" href="/search/" title="Search (Ctrl or Cmd K)"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.6 10.6 14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>Search</span><kbd hidden></kbd></a>
</div></header>"""


def page(slug, src):
    meta, rest = src.split("\n---stage---\n"); stage, body = rest.split("\n---body---\n"); m = json.loads(meta)
    t, d, u, img = e(m["title"]), e(m["about"]), f"https://uditpandya.github.io/projects/{slug}/", f"https://uditpandya.github.io/projects/cards/{slug}.jpg"
    ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": m["title"], "url": u, "description": m["about"], "image": img, "applicationCategory": "EducationalApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": {"@type": "Person", "name": "Udit Pandya", "url": "https://uditpandya.github.io/"}}
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t} · Udit Pandya</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{u}">
<meta property="og:type" content="website">
<meta property="og:title" content="{t} · Udit Pandya">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{t}, a project by Udit Pandya">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0D12" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#F3F4F7" media="(prefers-color-scheme: light)">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/udit.jpg">
<link rel="alternate" type="application/rss+xml" title="Udit Pandya" href="/feed.xml">
<link rel="stylesheet" href="/assets/style.css?v={V['style']}">
<link rel="stylesheet" href="/assets/panel.css?v={V['panel']}">
<link rel="stylesheet" href="/assets/kit.css?v={V['kit']}">
<link rel="stylesheet" href="/projects/{slug}/main.css?v={m['v']}">
<script src="/assets/site.js?v={V['site']}" defer></script>
<script type="importmap">{{"imports":{{"three":"/projects/patient-simulator/vendor/three.min.js","three/addons/":"/projects/patient-simulator/vendor/addons/"}}}}</script>
<script src="/projects/{slug}/main.js?v={m['v']}" type="module"></script>
<script src="/assets/full.js?v={V['full']}" data-stage="#stage" data-into="#ktop" defer></script>
<script type="application/ld+json">{json.dumps(ld)}</script>
</head>
<body>
{HEADER}

<main id="main" class="kx" style="--pop:{m['pop']}">
<div class="ks" id="stage">
<div class="kl" id="tags" aria-hidden="true"></div>
<div class="khead"><p class="kick">{e(m['kick'])}</p><h1>{t}</h1><p id="how">{e(m['how'])}</p></div>
<div class="ktop" id="ktop"><button class="learnb" id="learn" type="button">Learn it together</button></div>
{stage.strip()}
<div id="msg" role="status">{e(m['loading'])}</div>
</div>
<p class="sr" id="say" role="status" aria-live="polite"></p>
<noscript><p class="kbody">This page needs JavaScript for the hands-on part. Everything it teaches is written out below.</p></noscript>
<div class="kbody">
{body.strip()}
</div>
</main>

{FOOT}
</body>
</html>
"""


if __name__ == "__main__":
    bad = 0
    for f in sorted(ROOT.glob("projects/*/page.html")):
        out = f.parent / "index.html"; s = page(f.parent.name, f.read_text())
        if out.is_file() and out.read_text() == s:
            continue
        bad += 1
        if "--check" in sys.argv: print(f"{out.relative_to(ROOT)} is out of date: run python3 tools/build_pages.py")
        else: out.write_text(s); print("wrote", out.relative_to(ROOT))
    sys.exit(1 if bad and "--check" in sys.argv else 0)
