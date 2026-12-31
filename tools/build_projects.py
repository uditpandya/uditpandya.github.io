#!/usr/bin/env python3
"""Write the Projects gallery from projects/projects.json.

One entry in that file is the whole job of listing a project: this script writes its card and the
topic filters into projects/index.html, and site.js reads the same file for "More projects".
Run it after editing the list:  python3 tools/build_projects.py   (--check only reports)
"""
import json, re, sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIST, PAGE = ROOT / "projects/projects.json", ROOT / "projects/index.html"
START, END = "<!-- projects:start (written by tools/build_projects.py) -->", "<!-- projects:end -->"
NEED = ("slug", "title", "url", "tag", "topics", "added", "thumb", "text")


def problems(data, root=ROOT):
    out, seen = [], set()
    for p in data["projects"]:
        name = p.get("slug", "?")
        out += [f"{name}: missing {k}" for k in NEED if not p.get(k)]
        if out and out[-1].startswith(f"{name}: missing"):
            continue
        if name in seen or not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name):
            out.append(f"{name}: slug must be unique, lower case words joined by hyphens")
        seen.add(name)
        out += [f"{name}: unknown topic {t}" for t in p["topics"] if t not in data["topics"]]
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", p["added"]):
            out.append(f"{name}: added must be YYYY-MM-DD")
        page = root / p["url"].lstrip("/")
        if not (page / "index.html" if p["url"].endswith("/") else page).is_file():
            out.append(f"{name}: no page at {p['url']}")
        if not (root / "projects/thumbs" / p["thumb"]).is_file():
            out.append(f"{name}: no picture projects/thumbs/{p['thumb']}")
        share = root / "projects/cards" / f"{name}.jpg"
        if not share.is_file():
            out.append(f"{name}: no share picture projects/cards/{name}.jpg (1200 by 630)")
        elif f"/projects/cards/{name}.jpg" not in (page / "index.html" if p["url"].endswith("/") else page).read_text():
            out.append(f"{name}: its page does not use the share picture projects/cards/{name}.jpg")
    return out


def card(p, topics, first):
    e = escape
    lazy = "" if first else ' loading="lazy"'
    find = " ".join([p["title"], p["tag"], p["text"]] + [topics[t] for t in p["topics"]]).lower()
    rows = [
        f'    <li class="proj" id="p-{p["slug"]}" data-topics="{" ".join(p["topics"])}" data-find="{e(find)}">',
        f'      <div class="shot"><img src="/projects/thumbs/{e(p["thumb"])}" alt="" width="800" height="500"{lazy} decoding="async"></div>',
        '      <div class="body">',
        f'        <span class="tag">{e(p["tag"])}</span>',
        f'        <h2><a href="{e(p["url"])}">{e(p["title"])}</a></h2>',
        f'        <p>{e(p["text"])}</p>',
    ]
    if p.get("caveat"):
        rows.append(f'        <p class="caveat">{e(p["caveat"])}</p>')
    if p.get("links"):
        links = ", ".join(f'<a href="{e(l["url"])}">{e(l["label"])}</a>' for l in p["links"])
        rows.append(f'        <p class="also">Also: {links}</p>')
    rows.append(f'        <span class="stat" data-stat="{p["slug"]}">{e(p.get("stat", ""))}</span>')
    rows.append('        <ul class="topics">' + "".join(f"<li>{e(topics[t])}</li>" for t in p["topics"]) + "</ul>")
    return "\n".join(rows + ["      </div>", "    </li>"])


def daily(data):
    """Today's challenges: plain links that work without a script. today.js fills in what you have done."""
    e, ps = escape, [p for p in data["projects"] if p.get("daily")]
    rows = "".join(
        f'<li data-slug="{p["slug"]}" data-topics="{" ".join(p["topics"])}" data-title="{e(p["title"])}"><a href="{e(p["url"])}?today=1"><img src="/projects/thumbs/{e(p["thumb"])}" alt="" width="800" height="500" decoding="async"><span><small>{e(p["title"])}</small><b>{e(p["daily"]["do"])}</b><em>{e(p["daily"]["ask"])}</em></span></a></li>'
        for p in ps)
    return "\n".join([
        '  <section class="today" id="today" aria-labelledby="today-h">',
        f'    <div class="today-top"><h2 id="today-h">Today</h2><p id="today-p">{len(ps)} quick challenges, one from each project. The same for everyone, new every day.</p><button type="button" id="today-share" hidden>Share my day</button></div>',
        f'    <ol>{rows}</ol>',
        '    <p class="today-note" id="today-note" hidden>Saved in this browser and sent nowhere. <button type="button" id="today-clear">Clear it</button></p>',
        "  </section>",
    ])


def build(data):
    topics, ps = data["topics"], data["projects"]
    used = [t for t in topics if any(t in p["topics"] for p in ps)]
    chips = [f'<button type="button" class="chip" data-topic="" aria-pressed="true">All <span>{len(ps)}</span></button>']
    chips += [f'<button type="button" class="chip" data-topic="{t}" aria-pressed="false">{escape(topics[t])} <span>{sum(t in p["topics"] for p in ps)}</span></button>' for t in used]
    return "\n".join([
        START,
        '  <div class="tabs" id="tabs" hidden><div class="chips" role="group" aria-label="Show projects about">' + "".join(chips) + "</div></div>",
        '  <section class="now" id="now" aria-labelledby="now-h" hidden><div class="today-top"><h2 id="now-h">Right now</h2><p>From the projects with live data.</p></div><ul id="now-list"></ul></section>',
        daily(data),
        '  <div class="gal-tools" id="tools" hidden>',
        '    <h2>Every project</h2>',
        '    <label class="find"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.6 10.6 14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span class="vh">Find a project</span><input id="find" type="search" placeholder="Find a project" autocomplete="off" spellcheck="false"></label>',
        '    <div class="gal-view" role="group" aria-label="Layout"><button type="button" data-view="grid" aria-pressed="true">Gallery</button><button type="button" data-view="list" aria-pressed="false">List</button></div>',
        "  </div>",
        '  <p class="vh" id="status" role="status"></p>',
        '  <ul class="gal" id="gal">',
        "\n".join(card(p, topics, i < 3) for i, p in enumerate(ps)),
        "  </ul>",
        '  <p class="gal-empty" id="empty" hidden>Nothing matches that. <button type="button" id="reset">Show every project</button></p>',
        "  " + END,
    ])


SITE = "https://uditpandya.github.io"


def sitemap(root=ROOT):
    """Every page meant to be read: one with a canonical address and no noindex."""
    urls = []
    for f in sorted(root.rglob("*.html")):
        if any(x.startswith(".") or x in ("vendor", "tests", "tools") for x in f.relative_to(root).parts):
            continue
        head = f.read_text(errors="ignore")[:6000]
        m = re.search(r'<link rel="canonical" href="([^"]+)"', head)
        if m and "noindex" not in head and m[1].startswith(SITE):
            urls.append(m[1])
    return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{escape(u)}</loc></url>\n" for u in sorted(set(urls))) + "</urlset>\n"


def written(html, block):
    a, b = html.index(START), html.index(END) + len(END)
    return html[:a] + block + html[b:]


def main():
    data = json.loads(LIST.read_text())
    bad = problems(data)
    if bad:
        sys.exit("projects.json needs fixing:\n  " + "\n  ".join(bad))
    old = PAGE.read_text()
    new = written(old, build(data))
    site = ROOT / "sitemap.xml"
    if "--check" in sys.argv:
        ok = new == old and site.is_file() and site.read_text() == sitemap()
        sys.exit(0 if ok else "projects/index.html or sitemap.xml is out of date: run python3 tools/build_projects.py")
    PAGE.write_text(new)
    site.write_text(sitemap())
    print(f"{len(data['projects'])} projects written to projects/index.html")


if __name__ == "__main__":
    main()
