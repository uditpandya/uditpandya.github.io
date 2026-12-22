#!/usr/bin/env python3
"""Builds projects/incident-monitor/data.json: 104 whole weeks of eight public records.

Standard library only. Usage: python tools/build_incidents.py [--cache DIR]
If a source is unreachable, its layer is kept from the last good build with its old "read" date.
Never stored: names of organisations that criminals claim as victims, names of sensitive breaches,
or titles of AI incident reports, since any of those can be wrong or can identify a private person.
"""
import collections, csv, datetime as dt, io, json, pathlib, re, sys, tarfile, time, urllib.parse, urllib.request

OUT = pathlib.Path(__file__).resolve().parent.parent / "projects/incident-monitor/data.json"
UA = "Udit Pandya incident monitor pandyaua@gmail.com"      # the format the SEC asks for
WEEKS = 104
cache = pathlib.Path(sys.argv[sys.argv.index("--cache") + 1]) if "--cache" in sys.argv else None
today = dt.datetime.now(dt.timezone.utc).date()
end = today - dt.timedelta(days=today.weekday())            # Monday after the last whole week
start = end - dt.timedelta(weeks=WEEKS)


def get(url, name, timeout=600):
    if cache and (cache / name).exists():
        return (cache / name).read_bytes()
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=timeout) as r:
                return r.read()
        except Exception:
            if attempt == 2:
                raise
            time.sleep(5 * (attempt + 1))


def week(day):
    try:
        i = (dt.date.fromisoformat(str(day)[:10]) - start).days // 7
    except ValueError:
        return None
    return i if 0 <= i < WEEKS else None


def layer(rows):
    """rows: (date, item or None) -> weekly counts and the items to list for each week."""
    n, items = [0] * WEEKS, collections.defaultdict(list)
    for day, item in rows:
        w = week(day)
        if w is None:
            continue
        n[w] += 1
        if item:
            items[w].append(item)
    return {"n": n, "items": items}


def ransomware():
    d = json.loads(get("https://data.ransomware.live/victims.json", "rl.json"))
    out = layer((x["published"], None) for x in d)
    g, s = [collections.Counter() for _ in range(WEEKS)], [collections.Counter() for _ in range(WEEKS)]
    for x in d:
        w = week(x["published"])
        if w is not None:
            g[w][x["group_name"]] += 1
            if x.get("activity") not in ("", "Not Found", None):
                s[w][x["activity"]] += 1
    out["items"] = {w: [{"t": "Most active groups", "d": ", ".join(f"{a} {b}" for a, b in g[w].most_common(3))},
                        {"t": "Most claimed sectors", "d": ", ".join(f"{a} {b}" for a, b in s[w].most_common(3))}]
                    for w in range(WEEKS) if g[w]}
    return out


def breaches():
    rows = []
    for x in json.loads(get("https://haveibeenpwned.com/api/v3/breaches", "hibp.json")):
        if x["IsSpamList"] or x["IsFabricated"] or x["IsMalware"] or x.get("IsStealerLog"):
            continue
        item = {"t": "Name withheld (sensitive site)", "d": f'{x["PwnCount"]:,} accounts'} if x["IsSensitive"] else {
            "t": x["Title"], "d": f'{x["PwnCount"]:,} accounts, breached {x["BreachDate"][:7]}',
            "u": "https://haveibeenpwned.com/Breach/" + urllib.parse.quote(x["Name"])}
        rows.append((x["AddedDate"], item))
    return layer(rows)


def exploited():
    d = json.loads(get("https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json", "kev.json"))
    return layer((v["dateAdded"], {"t": v["product"] if v["product"].lower().startswith(v["vendorProject"].lower()) else f'{v["vendorProject"]} {v["product"]}', "d": v["cveID"],
                                   "u": "https://nvd.nist.gov/vuln/detail/" + v["cveID"]}) for v in d["vulnerabilities"])


def filings():
    seen = {}
    for q in ('"Item 1.05"', '"Material Cybersecurity Incident"', '"Material Cybersecurity Incidents"', "cybersecurity incident unauthorized"):
        for frm in range(0, 500, 100):
            u = "https://efts.sec.gov/LATEST/search-index?" + urllib.parse.urlencode(
                {"q": q, "forms": "8-K", "dateRange": "custom", "startdt": start, "enddt": today, "from": frm})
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
        rows.append((s["file_date"], {"t": name, "d": "Filed " + s["file_date"],
                     "u": f'https://www.sec.gov/Archives/edgar/data/{int(s["ciks"][0])}/{acc.replace("-", "")}/{acc}-index.htm'}))
    if not rows:
        raise ValueError("no filings returned")
    return layer(rows)


def fines():
    page = get("https://www.enforcementtracker.com/", "et2.html").decode("utf-8", "replace")
    d = json.loads(re.search(r'<script[^>]*id="et-cases"[^>]*>(.*?)</script>', page, re.S)[1])
    rows = []
    for x in d:
        big = isinstance(x.get("f"), (int, float)) and x["f"] >= 1_000_000
        rows.append((x["d"], {"t": x["p"], "d": f'€{x["f"]:,.0f}, {x["C"]}', "u": f'https://www.enforcementtracker.com/ETid-{x["e"]}', "v": x["f"]} if big else None))
    out = layer(rows)
    for k in out["items"].values():
        k.sort(key=lambda i: -i.pop("v"))
    return out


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
    return layer((x["date"], {"t": f'Incident {x["incident_id"]}', "d": dom.get(x["incident_id"]) or "Not yet classified",
                              "u": f'https://incidentdatabase.ai/cite/{x["incident_id"]}'}) for x in got["incidents.csv"])


def laws(kind):
    d = json.loads((pathlib.Path(__file__).parent / "laws.json").read_text())
    return layer((x["date"], {"t": x["t"], "d": x["date"], "u": x["u"]}) for x in d[kind])


BUILD = {"ransomware": ransomware, "breaches": breaches, "exploited": exploited, "filings": filings, "fines": fines,
         "privacy_laws": lambda: laws("privacy"), "ai_incidents": ai_incidents, "ai_rules": lambda: laws("ai")}


def shift(old, prev_start):
    """Move a kept layer onto the new window."""
    k = (start - prev_start).days // 7
    n = (old["n"][k:] + [None] * WEEKS)[:WEEKS] if k else old["n"]
    return {**old, "n": n, "items": {str(int(w) - k): v for w, v in old["items"].items() if int(w) >= k}}


def main():
    prev = json.loads(OUT.read_text()) if OUT.exists() else None
    out, failed = {"start": str(start), "end": str(end - dt.timedelta(days=1)), "weeks": WEEKS, "layers": {}}, []
    for name, fn in BUILD.items():
        try:
            out["layers"][name] = {**fn(), "read": str(today)}
        except Exception as e:
            failed.append(name)
            print(f"{name}: {type(e).__name__}: {e}", file=sys.stderr)
            if not prev:
                raise
            out["layers"][name] = shift(prev["layers"][name], dt.date.fromisoformat(prev["start"]))
    if len(failed) > 3:
        sys.exit("Too many sources failed; keeping the last build.")
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    # Counts alone, for the small scene on the home page.
    (OUT.parent / "counts.json").write_text(json.dumps([[x or 0 for x in l["n"]] for l in out["layers"].values()], separators=(",", ":")))
    for k, l in out["layers"].items():
        a, b = sum(x or 0 for x in l["n"][:52]), sum(x or 0 for x in l["n"][52:])
        print(f"{k:13} {a:6} -> {b:6}  {(b / a - 1) * 100 if a else 0:+.0f}%  read {l['read']}")


if __name__ == "__main__":
    main()
