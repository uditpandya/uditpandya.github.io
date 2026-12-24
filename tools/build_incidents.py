#!/usr/bin/env python3
"""Builds the incident monitor: weekly counts of six public records since 2018, and the records behind them.

data.json    counts per week, a yearly summary, the busiest ransomware groups and sectors, and "cuts":
             each record broken down by sector, country, vendor, kind of weakness, kind of breach of the rules or kind of harm
records.json one row per record: [layer, date, title, detail, size, category, link]
dots.json    ransomware claims for the 3D scene: how many share a year, country, sector and gang. Never a victim or a day,
             and no sector where a country has fewer than 20 claims, so a count cannot point at one organisation
counts.json  the latest 104 weeks of counts, for the small scene on the home page

Standard library only. Usage: python tools/build_incidents.py [--cache DIR]
If a source is unreachable, its layer is kept from the last good build with its old "read" date.
Never stored: names of organisations that criminals claim as victims, names of sensitive breaches,
names of anyone fined less than 1 million euros,
or titles of AI incident reports, since any of those can be wrong or can identify a private person.
An AI incident carries its kind of harm, and the developer the database names only when that developer is an
organisation named in at least eight incidents.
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


def cut(pairs, top=10, skip=()):
    """pairs: (week, key). Returns [[key, last 52 weeks, the 52 before], ...], busiest first."""
    c = collections.defaultdict(lambda: [0, 0])
    for w, k in pairs:
        if w is None or not k or k in skip:
            continue
        if w >= WEEKS - 52:
            c[k][0] += 1
        elif w >= WEEKS - 104:
            c[k][1] += 1
    return [[k, *v] for k, v in sorted(c.items(), key=lambda x: (-x[1][0], -x[1][1], x[0])) if v[0] or v[1]][:top]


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


def dots(d):
    code = lambda x: (x.get("country") or "").strip().upper()
    size, gangs = collections.Counter(map(code, d)), collections.Counter(x["group_name"] for x in d)
    keep, c = {g for g, _ in gangs.most_common(40)}, collections.Counter()
    for x in d:
        y = (start + dt.timedelta(days=week(x["published"]) * 7 + 3)).year
        sector = (x.get("activity") or "").strip()
        c[y, code(x), "" if sector in ("Not Found", "Other") or size[code(x)] < 20 else sector, x["group_name"] if x["group_name"] in keep else ""] += 1
    names = [sorted({k[i] for k in c}) for i in range(1, 4)]
    rows = [v for k, n in sorted(c.items()) for v in (k[0] - 2018, *(names[i].index(k[i + 1]) for i in range(3)), n)]
    OUT.with_name("dots.json").write_text(json.dumps({"countries": names[0], "sectors": names[1], "gangs": names[2], "gangcount": len(gangs), "rows": rows}, ensure_ascii=False, separators=(",", ":")))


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
    out["items"] = {w: [{"t": "Busiest gangs", "d": say(g[w], 3)}, {"t": "Sectors hit most", "d": say(s[w], 3)}] for w in sorted(g)}
    out["top"] = {k: list(c.most_common(1)[0]) for k, c in sorted(y.items())}
    out["stress"] = stress(d)
    dots(d)
    wk = [(week(x["published"]), x) for x in d]
    now = [x for w, x in wk if w >= WEEKS - 52]
    peak = max(range(WEEKS), key=lambda w: out["n"][w] or 0)
    out["cuts"] = {"sectors": cut(((w, x.get("activity")) for w, x in wk), 14, ("Not Found", "Other")),
                   "countries": cut(((w, (x.get("country") or "").upper()) for w, x in wk), 12),
                   "groups": cut(((w, x["group_name"]) for w, x in wk), 10),
                   "peak": [out["n"][peak], str(start + dt.timedelta(weeks=peak))],
                   "known": [sum(x.get("activity") not in ("", "Not Found", "Other", None) for x in now), sum(bool(x.get("country")) for x in now), len(now)]}
    print("ransomware stress", json.dumps(out["stress"]), "fields", sorted(d[-1]))
    out["rows"] = [[str(start + dt.timedelta(weeks=w)), a, "", b, a, f"https://www.ransomware.live/group/{urllib.parse.quote(a)}"]
                   for w in sorted(g) for a, b in g[w].most_common(5)]
    return out


# What a reader most needs to know was exposed, worst first. Email addresses are in almost every breach, so they are not listed.
EXPOSED = ["Passwords", "Government issued IDs", "Social security numbers", "Passport numbers", "Credit cards", "Partial credit card data", "Bank account numbers",
           "Personal health data", "Health insurance information", "Dates of birth", "Physical addresses", "Phone numbers", "Names", "IP addresses"]


def breaches():
    rows, seen, tot = [], collections.defaultdict(lambda: [0, 0]), [0, 0]
    for x in json.loads(get("https://haveibeenpwned.com/api/v3/breaches", "hibp.json")):
        if x["IsSpamList"] or x["IsFabricated"] or x["IsMalware"] or x.get("IsStealerLog"):
            continue
        classes = [c for c in x.get("DataClasses", []) if c != "Email addresses"]
        w = week(x["AddedDate"])
        if w is not None:
            for c in [*classes, ""]:
                o = seen[c] if c else tot
                o[1] += 1
                o[0] += w >= WEEKS - 104
        cat = "Passwords exposed" if "Passwords" in classes else "No passwords"
        told = sorted(classes, key=lambda c: EXPOSED.index(c) if c in EXPOSED else 99)[:5]
        rows.append((x["AddedDate"], "Name withheld (sensitive site)", "", x["PwnCount"], cat, "") if x["IsSensitive"] else
                    (x["AddedDate"], x["Title"], f'Breached {x["BreachDate"][:7]}' + (". Exposed: " + ", ".join(c.lower() for c in told) if told else ""), x["PwnCount"], cat,
                     "https://haveibeenpwned.com/Breach/" + urllib.parse.quote(x["Name"])))
    out = layer(rows)
    # Share of breaches that exposed each kind of data: the last two years against everything since 2018.
    out["cuts"] = {"exposed": [[c, *v] for c, v in sorted(seen.items(), key=lambda x: -x[1][0])][:12], "n": tot}
    return out


# Weakness numbers (CWE) grouped into families a general reader can follow.
WEAK = {"Memory handling errors": "787 416 119 843 122 125 190 121 120 415 476 824 787 908 401 134 191 129 823 822 788 786 131 193 369 617 754 672",
        "Commands or code slipped in": "78 77 94 917 74 95 1336 88 96 89 91 564 943 116",
        "Missing or broken access checks": "287 306 288 798 862 863 284 269 285 639 290 259 264 732 276 266 272 250 268 1390 303 305 302 294 521 620 640 1188 1392 522 256 312 319 321 327 345 347 295 497",
        "Unsafe handling of files and paths": "22 434 59 73 23 36 35 427 426 428 552 61 98 610",
        "Trusting data it should have checked": "20 502 611 915 1321 502 444 436 470 913 347 829 494 1284 1286 1287 20 843",
        "Web request tricks": "79 918 352 601 80 113 441 384 1021 942"}
FAMILY = {"CWE-" + n: fam for fam, ns in WEAK.items() for n in ns.split()}


def exploited():
    d = json.loads(get("https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json", "kev.json"))["vulnerabilities"]
    def kind(v):
        t = re.sub(r"\s+Vulnerabilit(y|ies)\s*$", "", v.get("vulnerabilityName") or "")
        for lead in (v["product"], v["vendorProject"], v["product"]):
            if lead and t.lower().startswith(lead.lower()):
                t = t[len(lead):].strip()
        return t
    out = layer(((v["dateAdded"], v["product"] if v["product"].lower().startswith(v["vendorProject"].lower()) else f'{v["vendorProject"]} {v["product"]}',
                  v["cveID"] + (". " + kind(v) if kind(v) else "") + (", used in ransomware" if v.get("knownRansomwareCampaignUse") == "Known" else ""), None, v["vendorProject"],
                  "https://nvd.nist.gov/vuln/detail/" + v["cveID"]) for v in d), "2021-11-03")
    fam = lambda v: next((FAMILY[c] for c in v.get("cwes") or [] if c in FAMILY), "Other or not stated")
    wk = [(week(v["dateAdded"]), v) for v in d]
    span = lambda a, b: [sum(v.get("knownRansomwareCampaignUse") == "Known" for w, v in wk if w is not None and a <= w < b), sum(w is not None and a <= w < b for w, v in wk)]
    out["cuts"] = {"weak": cut(((w, fam(v)) for w, v in wk), 8), "ransom": [*span(WEEKS - 52, WEEKS), *span(WEEKS - 104, WEEKS - 52)]}
    return out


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


# The source's wording for what rule was broken, in plain words.
BROKE = {"Insufficient legal basis for data processing": "No legal basis for using the data",
         "Non-compliance with general data processing principles": "Broke the basic rules for handling data",
         "Insufficient technical and organisational measures to ensure information security": "Weak security",
         "Insufficient fulfilment of data subjects rights": "Ignored people's requests about their data",
         "Insufficient fulfilment of information obligations": "Did not tell people how their data is used",
         "Insufficient cooperation with supervisory authority": "Did not cooperate with the regulator",
         "Insufficient fulfilment of data breach notification obligations": "Did not report a breach properly",
         "Insufficient involvement of data protection officer": "Data protection officer problems",
         "Lack of appointment of data protection officer": "Data protection officer problems",
         "Insufficient data processing agreement": "No proper contract with a data processor"}
SECTOR = {"Accomodation and Hospitalty": "Accommodation and Hospitality", "Not assigned": ""}


def fines():
    page = get("https://www.enforcementtracker.com/", "et2.html").decode("utf-8", "replace")
    d = json.loads(re.search(r'<script[^>]*id="et-cases"[^>]*>(.*?)</script>', page, re.S)[1])
    rows, by = [], {k: collections.defaultdict(lambda: [0, 0, 0, 0]) for k in ("types", "sectors", "countries")}
    for x in d:
        euro = x["f"] if isinstance(x.get("f"), (int, float)) else None
        why, sector = BROKE.get(x.get("t"), ""), SECTOR.get(x.get("s"), x.get("s") or "")
        rows.append((x["d"], x["p"] if euro and euro >= 1_000_000 else "Name withheld (under €1 million)" if euro else "Name withheld (source now lists €0)" if euro == 0 else "Name withheld (amount not public)",
                     ". ".join(filter(None, (why, sector))), euro, x["C"], f'https://www.enforcementtracker.com/ETid-{x["e"]}'))
        w = week(x["d"])
        if w is None or w < week("2018-05-25"):
            continue
        for k, v in (("types", why or "Not stated"), ("sectors", sector or "Not stated"), ("countries", x["C"])):
            o = by[k][v]
            o[0] += 1
            o[1] += euro or 0
            if w >= WEEKS - 52:
                o[2] += 1
                o[3] += euro or 0
    out = layer(rows, "2018-05-25")
    # [label, fines since 2018, euros since 2018, fines in the last 52 weeks, euros in the last 52 weeks]
    out["cuts"] = {k: [[a, *b] for a, b in sorted(v.items(), key=lambda x: -x[1][0])] for k, v in by.items()}
    return out


RISK = {"1": "Discrimination and toxicity", "2": "Privacy and security", "3": "Misinformation", "4": "Malicious use",
        "5": "Human-computer interaction", "6": "Socioeconomic and environmental harm", "7": "AI system safety and failures"}
# The database's finer classification, in plain words.
HARM = {"4.3": "Fraud, scams and impersonation", "7.3": "The AI system failed or made errors", "4.1": "Disinformation and surveillance",
        "3.1": "False or misleading answers", "1.2": "Toxic or harmful content", "2.1": "Private information leaked or inferred",
        "1.3": "Worked worse for some groups of people", "1.1": "Unfair discrimination", "5.1": "People relied on it when it was not safe",
        "4.2": "Cyberattacks, weapons and mass harm", "6.3": "Human work copied or devalued", "2.2": "The AI system itself was attacked",
        "7.1": "The AI acted against its instructions", "3.2": "Polluted information", "6.2": "Worse jobs and more inequality",
        "6.1": "Power concentrated in few hands", "5.2": "People lost control of decisions", "7.4": "Could not explain its decisions",
        "6.6": "Environmental harm", "6.5": "Governance failure", "7.6": "Several AI systems interacting", "7.2": "Dangerous capabilities"}
MAKER = {"openai": "OpenAI", "xai": "xAI", "tiktok": "TikTok", "youtube": "YouTube", "character.ai": "Character.AI", "clearview-ai": "Clearview AI",
         "stability-ai": "Stability AI", "flock-safety": "Flock Safety", "google-deepmind": "Google DeepMind", "chatgpt": "OpenAI", "facebook": "Meta", "instagram": "Meta",
         "twitter": "X (Twitter)", "x.com": "X (Twitter)"}
GENERIC = re.compile(r"(^|-)(unknown|developers?|deployers?|creators?|technology|technologies|providers?|operators?|users?|makers?|systems?|tools?|platforms?|apps?|scammers?|actors?|models?)(-|$)")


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
    mit = {c["Incident ID"]: c for c in got.get("classifications_MIT.csv", [])}
    def makers(x):
        try:
            slugs = json.loads(x.get("Alleged developer of AI system") or "[]")
        except ValueError:
            slugs = []
        return list(dict.fromkeys(MAKER.get(s) or s.replace("-", " ").title() for s in slugs if s in MAKER or not GENERIC.search(s)))
    inc = [x for x in got["incidents.csv"] if week(x["date"]) is not None]
    named = collections.Counter(m for x in inc for m in makers(x))
    known = {m for m, n in named.items() if n >= 8}                 # organisations only: a name seen this often is not a private person
    rows, harms, intent, mk, tot = [], collections.defaultdict(lambda: [0, 0]), collections.defaultdict(lambda: [0, 0]), collections.defaultdict(lambda: [0, 0]), [0, 0]
    for x in inc:
        c, w, recent = mit.get(x["incident_id"]) or {}, week(x["date"]), week(x["date"]) >= WEEKS - 104
        harm = HARM.get((c.get("Risk Subdomain") or "")[:3]) or re.sub(r"^[\d. ]+", "", c.get("Risk Subdomain") or "") or "Not yet classified"
        who = [m for m in makers(x) if m in known]
        how = {"Intentional": "done on purpose", "Unintentional": "not on purpose"}.get(c.get("Intent"), "")
        rows.append((x["date"], harm, ". ".join(filter(None, (f'Incident {x["incident_id"]}', "Developer named: " + ", ".join(who) if who else "", how.capitalize()))), None,
                     RISK.get((c.get("Risk Domain") or "")[:1]) or "Not yet classified", f'https://incidentdatabase.ai/cite/{x["incident_id"]}'))
        tot[1] += 1
        tot[0] += recent
        for o in (harms[harm], *(mk[m] for m in who)):
            o[1] += 1
            o[0] += recent
        if how:
            intent[x["date"][:4]][1] += 1
            intent[x["date"][:4]][0] += how == "done on purpose"
    out = layer(rows)
    # harms, makers: [label, incidents in the last two years, incidents since 2018]. intent: year -> [done on purpose, classified]
    out["cuts"] = {"harms": [[a, *b] for a, b in sorted(harms.items(), key=lambda x: -x[1][0]) if a != "Not yet classified"][:10],
                   "makers": [[a, *b] for a, b in sorted(mk.items(), key=lambda x: -x[1][0])][:10], "intent": dict(sorted(intent.items())), "n": tot}
    return out


BUILD = {"ransomware": ransomware, "breaches": breaches, "exploited": exploited, "filings": filings, "fines": fines,
         "ai_incidents": ai_incidents}


def main():
    old, oldrows = [json.loads(p.read_text()) if p.exists() else None for p in (OUT, RECORDS)]
    if old and old["start"] != str(start):
        old = None                                              # a build with another window cannot fill a gap
    layers, rows, failed, cuts = {}, [], [], {}
    for i, (name, fn) in enumerate(BUILD.items()):
        try:
            l = {**fn(), "read": str(today)}
            rows += [[i, *r] for r in l.pop("rows")]
            cuts[name] = l.pop("cuts", {})
        except Exception as e:
            failed.append(name)
            print(f"{name}: {type(e).__name__}: {e}", file=sys.stderr)
            if not old or not oldrows:
                raise
            l = old["layers"][name]
            l["n"] = (l["n"] + [None] * WEEKS)[:WEEKS]
            cuts[name] = old.get("cuts", {}).get(name, {})
            rows += [r for r in oldrows if r[0] == i]
        layers[name] = l
    if len(failed) > 3:
        sys.exit("Too many sources failed; keeping the last build.")
    rows.sort(key=lambda r: (r[1], r[0]), reverse=True)
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
    OUT.write_text(dump({"start": str(start), "end": str(end - dt.timedelta(days=1)), "weeks": WEEKS, "read": str(dt.date.today()), "layers": layers, "cuts": cuts}))
    RECORDS.write_text("[\n" + ",\n".join(map(dump, rows)) + "\n]\n")
    (OUT.parent / "counts.json").write_text(dump([[x or 0 for x in l["n"][-104:]] for l in layers.values()]))
    for i, (k, l) in enumerate(layers.items()):
        a, b = sum(x or 0 for x in l["n"][-104:-52]), sum(x or 0 for x in l["n"][-52:])
        print(f"{k:13} total {sum(x or 0 for x in l['n']):6}  last two years {a:6} -> {b:6}  rows {sum(r[0] == i for r in rows):5}  read {l['read']}")


if __name__ == "__main__":
    main()
