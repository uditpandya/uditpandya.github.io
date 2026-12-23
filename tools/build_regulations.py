"""Build projects/regulation-tracker/rules.json: US federal rules on AI, automated decisions, privacy and security.

Source: Federal Register API. Documents that share a Regulation Identifier Number, or a title where there is
no number, become one record. Laws from everywhere else are kept by hand in laws.json beside it.
Usage: python3 tools/build_regulations.py
"""
import datetime as dt, json, re, subprocess, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

API = "https://www.federalregister.gov/api/v1/documents.json"
OUT = Path(__file__).resolve().parent.parent / "projects/regulation-tracker/rules.json"
FIRST = 2010
FIELDS = ["document_number", "title", "type", "action", "publication_date", "effective_on", "comments_close_on",
          "regulation_id_numbers", "agencies", "html_url", "abstract", "dates"]
TERMS = ['"artificial intelligence"', '"automated decision"', '"algorithm"', '"personal data" | "data privacy" | "consumer privacy"',
         '"privacy rule" | "HIPAA"', "cybersecurity", '"data breach" | "breach notification"']
# A rule is kept only when its title is about the subject; a mention in the text is not enough.
TOPIC = [("AI", r"artificial intelligence|\bAI\b"), ("ADMT", r"automated (decision|valuation|employment)|algorithm"),
         ("Privacy", r"hipaa privacy|online privacy|consumer privacy|privacy of consumer|personal (financial )?data|sensitive personal|substance use disorder.*records"),
         ("Security", r"cyber|breach|hipaa security|connected vehicles|information security|network information security")]
DROP = r"supplemental priorit|privacy act of 1974|medical devices|classification of|town hall|ratification|requests comment on implementation|filing window|scholarship|VA acquisition|regulatory guide|workforce|surety|end-stage|wassenaar|public workshop|talent"
# The same rule filed under two numbers, or none, at different steps.
SAME = {"health breach notification rule": "3084-AB56", "1105-AB72": "1124-AA01",
        "health breach notification": "3084-AB56", "0605-AA61": "0694-AJ35"}
LONG = "modifications to the hipaa privacy security and enforcement rules"   # filed without a number in 2010
NOT_A_STEP = r"notification|request for information|briefing|concept release|circular|posting|correct"

def get(url):
    r = subprocess.run(["curl", "-gfsS", "-m", "60", "--retry", "3", url], check=True, capture_output=True)
    return json.loads(r.stdout)

def fetch(job):
    term, kind, year = job
    q = [("per_page", "1000"), ("order", "oldest"), ("conditions[type][]", kind), ("conditions[term]", term),
         ("conditions[publication_date][year]", str(year))] + [("fields[]", f) for f in FIELDS]
    r = get(API + "?" + urllib.parse.urlencode(q))
    docs = r.get("results") or []
    if len(docs) != r.get("count", 0):
        raise SystemExit(f"{term} {kind} {year}: API says {r.get('count')}, received {len(docs)}")
    return docs

def topics(title):
    if re.search(DROP, title, re.I): return []
    return [name for name, rx in TOPIC if re.search(rx, title, 0 if name == "AI" and "AI" in title else re.I)][:2]

def key(doc):
    rins = doc.get("regulation_id_numbers") or []
    k = rins[0] if rins else re.sub(r"[^a-z0-9]+", " ", doc["title"].lower()).strip()[:110]
    return "0945-AA03" if k.startswith(LONG) else SAME.get(k, k)

def agency(doc):
    named = [a for a in doc.get("agencies") or [] if a.get("name")]
    return (named or [{"name": "US government"}])[-1]["name"]

def record(docs):
    """One rule from its documents, oldest first. Notes carry steps that do not move the rule."""
    docs = sorted(docs, key=lambda d: d["publication_date"])
    ev, effective, final = [], None, None
    for d in docs:
        a, day, u = (d.get("action") or "").lower(), d["publication_date"], d["html_url"]
        if re.search(NOT_A_STEP, a): continue
        c = d.get("comments_close_on")
        if "withdraw" in a or "terminat" in a:
            ev.append({"k": "withdrawn", "d": day, "n": "Withdrawn", "u": u})
        elif d["type"] == "Rule":
            if re.search(r"delay|postpone|\bstay\b", a):
                ev.append({"k": "note", "d": day, "n": "Effective date changed", "u": u})
            else:
                ev.append({"k": "note" if final else "adopted", "d": day, "n": "Amended" if final else "Final rule published", "u": u})
                if not final: final, effective = day, d.get("effective_on")
                elif d.get("effective_on"): ev.append({"k": "applies", "d": max(day, d["effective_on"]), "n": "Amendment takes effect"})
                continue
            effective = d.get("effective_on") or effective
        elif re.search(r"extension|reopen", a):
            ev.append({"k": "note", "d": day, "n": "Comment period changed", "u": u, "c": c})
        elif final or any(e["k"] == "proposed" for e in ev):
            ev.append({"k": "note", "d": day, "n": "Further proposal", "u": u, "c": c})
        else:
            ev.append({"k": "proposed", "d": day, "n": "Early notice, asking for input" if "advance" in a else "Proposed", "u": u, "c": c})
    if final and effective:
        ev.append({"k": "effective", "d": max(effective, final), "n": "Takes effect"})
    ev = [{k: v for k, v in e.items() if v} for e in sorted(ev, key=lambda e: e["d"])]
    if not any(e["k"] in ("proposed", "adopted") for e in ev): return None
    last = [d for d in docs if not re.search(NOT_A_STEP, (d.get("action") or "").lower())][-1]
    main = max((d for d in docs if topics(d["title"]) and "Technical Corrections" not in d["title"]), key=lambda d: (d["type"] == "Rule", d["publication_date"]), default=last)
    text = re.sub(r"\s+", " ", main.get("abstract") or "").strip()
    return {"id": key(last).replace(" ", "-"), "t": main["title"], "w": "US federal", "by": agency(last), "tp": topics(main["title"]),
            "e": ev, "what": text[:320].rsplit(" ", 1)[0] + "…" if len(text) > 320 else text,
            "dates": re.sub(r"\s+", " ", last.get("dates") or "").strip()[:600], "u": last["html_url"]}

def build(docs):
    unique, groups = {d["document_number"]: d for d in docs}, {}
    for d in sorted(unique.values(), key=lambda d: (d["publication_date"], d["document_number"])):
        if topics(d["title"]): groups.setdefault(key(d), []).append(d)
    # Agencies withdraw rules in batches under a general title, so match those by number.
    for d in unique.values():
        if re.search(r"withdraw", d["title"] + (d.get("action") or ""), re.I) and not topics(d["title"]):
            for rin in d.get("regulation_id_numbers") or []:
                rin = SAME.get(rin, rin)
                if rin in groups: groups[rin].append({**d, "action": "withdrawn", "title": groups[rin][-1]["title"], "abstract": groups[rin][-1].get("abstract")})
    return [r for r in map(record, groups.values()) if r]

def main():
    with ThreadPoolExecutor(4) as pool:
        jobs = [(t, k, y) for t in TERMS + ['"withdrawal" | "withdrawing"'] for k in ("PRORULE", "RULE") for y in range(FIRST, dt.date.today().year + 1)]
        docs = [d for part in pool.map(fetch, jobs) for d in part]
    rules = build(docs)
    if len(rules) < 20: raise SystemExit(f"Only {len(rules)} rules found; keeping the last build.")
    head = {"read": dt.date.today().isoformat(), "from": f"{FIRST}-01-01", "rules": len(rules)}
    OUT.write_text("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in [head] + rules) + "\n]\n")
    print(head)

if __name__ == "__main__":
    main()
