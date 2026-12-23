#!/usr/bin/env python3
"""Adds newly signed US state laws to laws.json. The weekly search publishes without anyone looking first, so this script is the gate:
it can only add laws, never change or remove one, and it turns away anything it cannot vouch for.

Usage: python3 tools/add_laws.py found.json [--dry]
found.json is a list of {"id","t","w","tp","e":[{"k","d","n"}],"what","u","official","also","note"}, as in laws.json. See tools/weekly-laws.md.
A law gets in only when
  - it has a signing date in the past 400 days, and that date is not in the future
  - its main link is an official (.gov or legislature) page, or it has links on at least two different sites
  - no law with that id, or that state, bill number and year, is already listed
"""
import datetime as dt, json, pathlib, re, sys, urllib.parse

FILE = pathlib.Path(__file__).resolve().parent.parent / "projects/regulation-tracker/laws.json"
TOPICS = {"AI", "ADMT", "Privacy", "Security", "Governance"}
RANK = dict(adopted=1, effective=2, applies=3, note=4)
KEYS = ["id", "t", "w", "st", "tp", "e", "what", "u", "official", "also", "note", "nostart"]
MOST = 40  # more than this in one week means something went wrong
BILL = re.compile(r"\b(HB|SB|HF|SF|LB|LD|AB|HEA|SEA|HP|SP|[HSA])[\s.\-]*(?:\d\d-)?0*(\d{1,5})\b", re.I)
ACT = re.compile(r"\b(Local Law|Ley|DC Act|DC Law)\s+(\d+(?:-\d+)?)\b", re.I)  # New York City, Puerto Rico and D.C. number their laws, not their bills


def bills(text):
    """HB 12, H.12 and HB26-0012 are all H12."""
    text = text.replace(".", "")
    return {a[0].upper() + n for a, n in BILL.findall(text)} | {f"{a} {n}".upper() for a, n in ACT.findall(text)}


def day(text):
    try:
        return dt.date.fromisoformat(text) if re.fullmatch(r"\d{4}-\d\d-\d\d", text or "") else None
    except ValueError:
        return None


def host(url):
    return (urllib.parse.urlsplit(url).hostname or "").removeprefix("www.")


def official(url):
    h = host(url)
    return h.endswith((".gov", ".us")) or h in {"nysenate.gov", "flsenate.gov", "njleg.state.nj.us", "palegis.us", "scstatehouse.gov", "wvlegislature.gov", "sutra.oslpr.org"}


def problem(x, laws, today):
    """Why this law cannot go in, or None."""
    states = {l["w"] for l in laws if l.get("st")} | {"New York City"}
    if not re.fullmatch(r"[a-z]{2,3}-[a-z0-9-]{2,40}", x.get("id") or ""): return "bad id"
    if x.get("w") not in states: return f"unknown state {x.get('w')}"
    if not x.get("tp") or not set(x["tp"]) <= TOPICS: return "bad topics"
    for k, most in (("t", 120), ("what", 260)):
        if not isinstance(x.get(k), str) or not 8 <= len(x[k]) <= most: return f"{k} missing or too long"
    if any(re.search(r"[<>]", s) for s in [x["t"], x["what"], x.get("note") or ""] + [e.get("n") or "" for e in x.get("e") or []]): return "markup in text"
    if len(x.get("note") or "") > 260: return "note too long"
    if not x.get("e") or any(e.get("k") not in RANK or not day(e.get("d")) or not 3 <= len(e.get("n") or "") <= 90 for e in x["e"]): return "bad dates"
    signed = [day(e["d"]) for e in x["e"] if e["k"] == "adopted"]
    if len(signed) != 1: return "needs exactly one signing date"
    if signed[0] > today: return "signed in the future"
    if (today - signed[0]).days > 400: return "signed more than 400 days ago"
    if min(day(e["d"]) for e in x["e"]) < signed[0]: return "a date comes before the signing"
    links = [x.get("u") or ""] + list(x.get("also") or [])
    if any(urllib.parse.urlsplit(u).scheme != "https" or not host(u) for u in links): return "bad link"
    if not official(links[0]) and len({host(u) for u in links}) < 2: return "needs an official source or two different sites"
    mine = bills(x["t"])
    if not mine: return "no bill number in the title"
    for l in laws:
        if l["id"] == x["id"]: return "id already listed"
        years = {int(e["d"][:4]) for e in l["e"] if e["k"] in ("adopted", "effective")}
        if l["w"] == x["w"] and mine & bills(l["t"]) and any(abs(y - signed[0].year) <= 1 for y in years): return f"already listed as {l['id']}"
    return None


def clean(x):
    y = {**x, "st": 1, "official": official(x["u"]), "e": sorted(({k: e[k] for k in ("k", "d", "n")} for e in x["e"]), key=lambda e: (e["d"], RANK[e["k"]]))}
    y["also"] = [u for u in dict.fromkeys(x.get("also") or []) if u != x["u"]][:4]
    y.pop("nostart", None)
    if not {"effective", "applies"} & {e["k"] for e in y["e"]}: y["nostart"] = 1
    return {k: y[k] for k in KEYS if y.get(k) not in (None, "", [])}


def dump(d):
    j = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    return '{"checked":%s,"laws":[\n%s\n],\n"fixes":%s}\n' % (j(d["checked"]), ",\n".join(map(j, d["laws"])), j(d["fixes"]))


def main(found, today, file=FILE, dry=False):
    d = json.loads(file.read_text()); added = []; refused = []
    if len(found) > MOST: sys.exit(f"{len(found)} laws in one week is too many to add without a person looking. Nothing was changed.")
    for x in found:
        why = problem(x, d["laws"], today)
        if why: refused.append((x.get("id"), why)); continue
        d["laws"].append(clean(x)); added.append(x["id"])
    d["checked"] = today.isoformat()
    if not dry: file.write_text(dump(d))
    return added, refused


if __name__ == "__main__":
    a, r = main(json.load(open(sys.argv[1])), dt.datetime.now(dt.timezone.utc).date(), dry="--dry" in sys.argv)
    print("added", len(a), *a); print("refused", len(r))
    for i, why in r: print(" ", i, "-", why)
