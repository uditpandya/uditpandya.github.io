#!/usr/bin/env python3
"""Builds the incident monitor: weekly counts of six public records since 2018, and the records behind them.

data.json    counts per week, a yearly summary, and the busiest ransomware groups and sectors
records.json one row per record: [layer, date, title, detail, size, category, link]
counts.json  the latest 104 weeks of counts, for the small scene on the home page

Standard library only. Usage: python tools/build_incidents.py [--cache DIR]
If a source is unreachable, its layer is kept from the last good build with its old "read" date.
Never stored: names of organisations that criminals claim as victims, names of sensitive breaches,
names of anyone fined less than 1 million euros,
or titles of AI incident reports, since any of those can be wrong or can identify a private person.
"""
import collections, csv, datetime as dt, io, itertools, json, pathlib, re, statistics, sys, tarfile, time, urllib.parse, urllib.request

OUT = pathlib.Path(__file__).resolve().parent.parent / "projects/incident-monitor/data.json"
RECORDS = OUT.with_name("records.json")
UA = "Udit Pandya incident monitor pandyaua@gmail.com"      # the format the SEC asks for, and sent only there
PLAIN = "Mozilla/5.0 (compatible; incident-monitor/1.0)"
cache = pathlib.Path(sys.argv[sys.argv.index("--cache") + 1]) if "--cache" in sys.argv else None
today = dt.datetime.now(dt.timezone.utc).date()
end = today - dt.timedelta(days=today.weekday())            # Monday after the last whole week
start = dt.date(2018, 1, 1)                                 # a Monday
WEEKS = (end - start).days // 7


def get(url, name, timeout=600):
    if cache and (cache / name).exists():
        return (cache / name).read_bytes()
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA if urllib.parse.urlparse(url).netloc.endswith("sec.gov") else PLAIN}), timeout=timeout) as r:
                return r.read()
        except Exception:
            if attempt == 5:
                raise
            time.sleep(5 * (attempt + 1))


def week(day):
    try:
        i = (dt.date.fromisoformat(str(day)[:10]) - start).days // 7
    except ValueError:
        return None
    return i if 0 <= i < WEEKS else None


def layer(rows, since=None):
    """rows: (date, title, detail, size, category, link). Weeks before the source began are None, not zero."""
    n, kept = [0] * WEEKS, []
    for r in rows:
        w = week(r[0])
        if w is not None:
            n[w] += 1
            kept.append([str(r[0])[:10], *r[1:]])
    first = week(since) if since else 0
    return {"n": [None if w < (first or 0) else x for w, x in enumerate(n)], "rows": kept}


def stress(d):
    """Does the year-on-year change survive without repeats, bulk dumps and odd weeks? Counts only: names are compared, never kept."""
    d = sorted(d, key=lambda x: x["published"])
    name = lambda x: re.sub(r"\W+", "", str(x.get("post_title") or x.get("victim") or "").lower())
    if sum(bool(name(x)) for x in d) < .9 * len(d):
        raise ValueError("ransomware: the victim field has moved")
    last, size, rows, born, died = {}, collections.Counter((week(x["published"]), x["group_name"]) for x in d), [], {}, {}
    for x in d:
        w, n, g = week(x["published"]), name(x), x["group_name"]
        rows.append((w, g, bool(n) and n in last and w - last[n] <= 52, size[w, g] >= 50))
        last[n] = w
        born.setdefault(g, w)
        died[g] = w
    def years(keep):
        n = [0] * WEEKS
        for x in rows:
            n[x[0]] += keep(x)
        return n[-104:-52], n[-52:]
    total = lambda keep: [sum(y) for y in years(keep)]
    a, b = years(lambda x: True)
    now = [x for x in rows if x[0] >= WEEKS - 52]
    # Only groups that have been silent for half a year count as finished, so new ones do not shorten the figure.
    spans = [(died[g] - born[g]) / 52 * 12 for g in born if died[g] < WEEKS - 26]
    return {"all": [sum(a), sum(b)], "norepeat": total(lambda x: not x[2]), "nodump": total(lambda x: not x[3]),
            "both": total(lambda x: not x[2] and not x[3]), "median": [statistics.median(a), statistics.median(b)],
            "groups": [len({x[1] for x in rows if WEEKS - 104 <= x[0] < WEEKS - 52}), len({x[1] for x in now})],
            "newshare": round(sum(born[x[1]] >= WEEKS - 52 for x in now) / len(now), 3),
            "life": round(statistics.median(spans), 1) if spans else None, "ended": len(spans)}


def ransomware():
    """Totals only. The rows are the five busiest groups of each week, never a victim."""
    d = [x for x in json.loads(get("https://data.ransomware.live/victims.json", "rl.json")) if week(x["published"]) is not None]
    g, s, y = [collections.defaultdict(collections.Counter) for _ in range(3)]
    for x in d:
        w = week(x["published"])
        g[w][x["group_name"]] += 1
        y[x["published"][:4]][x["group_name"]] += 1
        if x.get("activity") not in ("", "Not Found", None):
            s[w][x["activity"]] += 1
    out = layer([(x["published"],) for x in d], min(x["published"] for x in d))
    say = lambda c, k: ", ".join(f"{a} {b}" for a, b in c.most_common(k))
    out["items"] = {w: [{"t": "Most active groups", "d": say(g[w], 3)}, {"t": "Most claimed sectors", "d": say(s[w], 3)}] for w in sorted(g)}
    out["top"] = {k: list(c.most_common(1)[0]) for k, c in sorted(y.items())}
    out["stress"] = stress(d)
    print("ransomware stress", json.dumps(out["stress"]), "fields", sorted(d[-1]))
    out["rows"] = [[str(start + dt.timedelta(weeks=w)), a, "", b, a, f"https://www.ransomware.live/group/{urllib.parse.quote(a)}"]
                   for w in sorted(g) for a, b in g[w].most_common(5)]
    return out


def breaches():
    rows = []
    for x in json.loads(get("https://haveibeenpwned.com/api/v3/breaches", "hibp.json")):
        if x["IsSpamList"] or x["IsFabricated"] or x["IsMalware"] or x.get("IsStealerLog"):
            continue
        cat = "Passwords exposed" if "Passwords" in x.get("DataClasses", []) else "No passwords"
        rows.append((x["AddedDate"], "Name withheld (sensitive site)", "", x["PwnCount"], cat, "") if x["IsSensitive"] else
                    (x["AddedDate"], x["Title"], f'Breached {x["BreachDate"][:7]}', x["PwnCount"], cat,
                     "https://haveibeenpwned.com/Breach/" + urllib.parse.quote(x["Name"])))
    return layer(rows)


def exploited():
    d = json.loads(get("https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json", "kev.json"))
    return layer(((v["dateAdded"], v["product"] if v["product"].lower().startswith(v["vendorProject"].lower()) else f'{v["vendorProject"]} {v["product"]}',
                   v["cveID"] + (", used in ransomware" if v.get("knownRansomwareCampaignUse") == "Known" else ""), None, v["vendorProject"],
                   "https://nvd.nist.gov/vuln/detail/" + v["cveID"]) for v in d["vulnerabilities"]), "2021-11-03")


def filings():
    seen, since = {}, dt.date(2023, 12, 18)                     # the day Item 1.05 came into force
    spans = [(max(since, dt.date(y, a, 1)), min(today, dt.date(y, b, c))) for y in range(2023, today.year + 1) for a, b, c in ((1, 6, 30), (7, 12, 31))
             if since <= dt.date(y, b, c) and dt.date(y, a, 1) <= today]
    for (lo, hi), q in itertools.product(spans, ('"Item 1.05"', '"Material Cybersecurity Incident"', '"Material Cybersecurity Incidents"', "cybersecurity incident unauthorized")):
        for frm in range(0, 500, 100):
            u = "https://efts.sec.gov/LATEST/search-index?" + urllib.parse.urlencode(
                {"q": q, "forms": "8-K", "dateRange": "custom", "startdt": lo, "enddt": hi, "from": frm})
            hits = json.loads(get(u, "none")).get("hits", {}).get("hits", [])
            for h in hits:
                s = h["_source"]
                if "1.05" in s.get("items", []) and s["form"] == "8-K":        # first filings, not amendments
                    seen[s["adsh"]] = s
            time.sleep(.4)
            if len(hits) < 100:
                break
    rows = []
    for acc, s in seen.items():
        name = re.sub(r"\s*\(.*", "", s["display_names"][0]).strip(" ,")
        if name.isupper():
            name = name.title()
        rows.append((s["file_date"], name, "First filing under Item 1.05", None, (s.get("biz_states") or [""])[0] or "",
                     f'https://www.sec.gov/Archives/edgar/data/{int(s["ciks"][0])}/{acc.replace("-", "")}/{acc}-index.htm'))
    if not rows:
        raise ValueError("no filings returned")
    return layer(rows, since)


def fines():
    page = get("https://www.enforcementtracker.com/", "et2.html").decode("utf-8", "replace")
    d = json.loads(re.search(r'<script[^>]*id="et-cases"[^>]*>(.*?)</script>', page, re.S)[1])
    rows = []
    for x in d:
        euro = x["f"] if isinstance(x.get("f"), (int, float)) else None
        rows.append((x["d"], x["p"] if euro and euro >= 1_000_000 else "Name withheld (under €1 million)" if euro else "Name withheld (source now lists €0)" if euro == 0 else "Name withheld (amount not public)",
                     "", euro, x["C"], f'https://www.enforcementtracker.com/ETid-{x["e"]}'))
    return layer(rows, "2018-05-25")


RISK = {"1": "Discrimination and toxicity", "2": "Privacy and security", "3": "Misinformation", "4": "Malicious use",
        "5": "Human-computer interaction", "6": "Socioeconomic and environmental harm", "7": "AI system safety and failures"}


def ai_incidents():
    page = get("https://incidentdatabase.ai/research/snapshots/", "aiidsnap.html").decode()
    url = sorted(set(re.findall(r'https://[^"<> ]*backup-\d+\.tar\.bz2', page)))[-1]
    csv.field_size_limit(10 ** 9)
    want, got = {"incidents.csv", "classifications_MIT.csv"}, {}
    with tarfile.open(fileobj=io.BytesIO(get(url, "aiid.tar.bz2")), mode="r:bz2") as t:
        for m in t:
            name = m.name.rsplit("/", 1)[-1]
            if name in want:
                got[name] = list(csv.DictReader(io.TextIOWrapper(t.extractfile(m), "utf-8", errors="replace")))
            if len(got) == 2:
                break
    dom = {c["Incident ID"]: RISK.get(c["Risk Domain"][:1]) for c in got.get("classifications_MIT.csv", [])}
    return layer((x["date"], f'Incident {x["incident_id"]}', "", None, dom.get(x["incident_id"]) or "Not yet classified",
                  f'https://incidentdatabase.ai/cite/{x["incident_id"]}') for x in got["incidents.csv"])


BUILD = {"ransomware": ransomware, "breaches": breaches, "exploited": exploited, "filings": filings, "fines": fines,
         "ai_incidents": ai_incidents}


def main():
    old, oldrows = [json.loads(p.read_text()) if p.exists() else None for p in (OUT, RECORDS)]
    if old and old["start"] != str(start):
        old = None                                              # a build with another window cannot fill a gap
    layers, rows, failed = {}, [], []
    for i, (name, fn) in enumerate(BUILD.items()):
        try:
            l = {**fn(), "read": str(today)}
            rows += [[i, *r] for r in l.pop("rows")]
        except Exception as e:
            failed.append(name)
            print(f"{name}: {type(e).__name__}: {e}", file=sys.stderr)
            if not old or not oldrows:
                raise
            l = old["layers"][name]
            l["n"] = (l["n"] + [None] * WEEKS)[:WEEKS]
            rows += [r for r in oldrows if r[0] == i]
        layers[name] = l
    if len(failed) > 3:
        sys.exit("Too many sources failed; keeping the last build.")
    rows.sort(key=lambda r: (r[1], r[0]), reverse=True)
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    OUT.write_text(dump({"start": str(start), "end": str(end - dt.timedelta(days=1)), "weeks": WEEKS, "read": str(dt.date.today()), "layers": layers}))
    RECORDS.write_text("[\n" + ",\n".join(map(dump, rows)) + "\n]\n")
    (OUT.parent / "counts.json").write_text(dump([[x or 0 for x in l["n"][-104:]] for l in layers.values()]))
    for i, (k, l) in enumerate(layers.items()):
        a, b = sum(x or 0 for x in l["n"][-104:-52]), sum(x or 0 for x in l["n"][-52:])
        print(f"{k:13} total {sum(x or 0 for x in l['n']):6}  last two years {a:6} -> {b:6}  rows {sum(r[0] == i for r in rows):5}  read {l['read']}")


if __name__ == "__main__":
    main()
