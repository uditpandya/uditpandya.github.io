#!/usr/bin/env python3
"""Opens the source page of every law in laws.json and looks for each of its dates in the text.

Writes projects/regulation-tracker/checks.json: law id -> {"s": "ok" | "part" | "none" | "shut", "f": [dates found], "d": day read, "p": the page with most of the dates when it is not the main source, "x": [dead links]}
  ok    every past date is on a source page       part  some are
  none  the page opened but shows none of them    shut  no source page could be read
This proves a date is written on the page, not that it means what the tracker says it means.
A page that could be read before and is shut today keeps its last good reading.
Standard library, plus pdftotext for PDFs. Usage: python tools/check_sources.py
"""
import collections, concurrent.futures as cf, datetime as dt, html, json, pathlib, re, subprocess, sys, tempfile, time, urllib.parse, urllib.request

DIR = pathlib.Path(__file__).resolve().parent.parent / "projects/regulation-tracker"
HEAD = {"User-Agent": "source-date-check/1.0", "Accept": "text/html,application/pdf;q=0.9,*/*;q=0.8", "Accept-Language": "en"}
OTHER = ["janvier|enero|janeiro", "février|febrero|fevereiro", "mars|marzo|março", "avril|abril", "mai|mayo|maio", "juin|junio|junho", "juillet|julio|julho", "août|agosto",
         "septembre|septiembre|setiembre|setembro", "octobre|octubre|outubro", "novembre|noviembre|novembro", "décembre|diciembre|dezembro"]
MONTHS = "January February March April May June July August September October November December".split()


def forms(day):
    """Every way a page is likely to write this date."""
    y, m, d = map(int, day.split("-"))
    name, short = MONTHS[m - 1], MONTHS[m - 1][:3]
    o = f"{d}(?:st|nd|rd|th)?"
    return re.compile(rf"(?<!\d)(?:{y}-{m:02}-{d:02}|{y}/{m:02}/{d:02}|0?{m}/0?{d}/{y}|0?{d}/0?{m}/{y}|0?{d}\.0?{m}\.{y}|0?{m}/0?{d}/{y % 100:02}"
                      rf"|(?:{name}|{short}\.?|{'Sept.?' if m == 9 else name})\s+{o},?\s+{y}|{o}\s+(?:day\s+)?(?:of\s+)?(?:{name}|{short}\.?),?\s+{y}|0?{d}(?:er|º|°)?\s+(?:de\s+)?(?:{OTHER[m - 1]})(?:\s+del?)?,?\s+{y}|{y}年\s?{m}月\s?{d}日)(?!\d)", re.I)


def get(url, **extra):
    for attempt in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={**HEAD, **extra}), timeout=40) as r:
                return r.read(25_000_000), ""
        except Exception as e:
            code = getattr(e, "code", 0)
            if attempt or code in (401, 403, 404, 410):
                return b"", f"{type(e).__name__} {code or getattr(e, 'reason', '')}".strip()[:80]
            time.sleep(4)


def plain(raw):
    if raw[:5] == b"%PDF-":
        with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
            f.write(raw); f.flush()
            out = subprocess.run(["pdftotext", "-q", f.name, "-"], capture_output=True, timeout=90).stdout.decode("utf-8", "replace")
    else:
        out = raw.decode("utf-8", "replace")
        out = re.sub(r"(?is)<(style|noscript)\b.*?</\1>|<!--.*?-->", " ", out)
        out = html.unescape(re.sub(r"<[^>]+>", " ", out))
    out = re.sub(r"\s+", " ", out)
    return out if len(out) > 1500 else ""


def celex(url):
    """EU laws by number: the EU Publications Office offers the texts to programs through its own open service."""
    if m := re.search(r"CELEX(?::|%3A)(\w+)", url):
        return m[1]
    if m := re.search(r"eli/(reg|dir|dec)[a-z_]*/(\d{4})/(\d+)", url):
        return f"3{m[2]}{ {'reg': 'R', 'dir': 'L', 'dec': 'D'}[m[1]] }{int(m[3]):04}"


def text(url):
    """The page's words, or why not. A site that refuses scripts is left alone and marked as not read."""
    if ("eur-lex" in url or "data.europa" in url) and (c := celex(url)):
        out = plain(get("http://publications.europa.eu/resource/celex/" + c, Accept="application/xhtml+xml, text/html", **{"Accept-Language": "eng"})[0])
        if out:
            return out, ""
    raw, why = get(url)
    if out := plain(raw):
        return out, ""
    return None, why or "too little text"


def main():
    laws = json.loads((DIR / "laws.json").read_text())["laws"]
    path, today = DIR / "checks.json", str(dt.date.today())
    old = json.loads(path.read_text()) if path.exists() else {}
    hosts = collections.defaultdict(list)
    for u in {u for l in laws for u in (l["u"], l.get("u2"), *l.get("also", [])) if u}:
        hosts[urllib.parse.urlparse(u).netloc].append(u)

    def visit(urls):                                    # one site at a time, politely
        got = {}
        no = 0                                          # a site that refuses or hangs three times running is left alone
        for u in urls:
            got[u] = text(u) if no < 3 else ("", "not tried, the site kept refusing")
            why = got[u][1] or ""
            no = no + 1 if why.startswith(("URLError", "TimeoutError")) or why.endswith((" 401", " 403", " 429", " 503")) else 0 if no < 3 else no
            time.sleep(1.5 if no < 3 else 0)
        return got
    pages = {}
    with cf.ThreadPoolExecutor(40) as pool:
        for got in pool.map(visit, hosts.values()):
            pages.update(got)
    out, tally = {}, collections.Counter()
    for l in laws:
        want = sorted({e["d"] for e in l["e"] if e["d"] <= today}) or [l["e"][0]["d"]]
        read = {u: pages[u] for u in (l["u"], l.get("u2"), *l.get("also", [])) if u}
        open_ = [t for t, _ in read.values() if t]
        if not open_ and old.get(l["id"], {}).get("s") not in (None, "shut"):
            out[l["id"]] = old[l["id"]]
        else:
            found = [e for e in sorted({e["d"] for e in l["e"]}) if any(forms(e).search(t) for t in open_)]
            hit = [d for d in want if d in found]
            out[l["id"]] = {"s": "shut" if not open_ else "ok" if len(hit) == len(want) else "part" if found else "none", "f": found, "d": today}
            best = max(read, key=lambda u: sum(bool(read[u][0] and forms(d).search(read[u][0])) for d in found)) if found else l["u"]
            if best != l["u"]:
                out[l["id"]]["p"] = best
        if dead := [u for u, (_, why) in read.items() if why and why.endswith((" 404", " 410"))]:
            out[l["id"]]["x"] = dead
        else:
            out[l["id"]].pop("x", None)
        c = out[l["id"]]
        tally[c["s"]] += 1
        if c["s"] != "ok":
            print(f'{c["s"]:5}{l["id"]:28} missing {[d for d in want if d not in c["f"]]} ' + " | ".join(f"{u} {why or 'read'}" for u, (_, why) in read.items()))
    path.write_text("{\n" + ",\n".join(f"{json.dumps(k)}:{json.dumps(v, separators=(',', ':'))}" for k, v in out.items()) + "\n}\n")
    print(dict(tally), "of", len(laws))


if __name__ == "__main__":
    main()
