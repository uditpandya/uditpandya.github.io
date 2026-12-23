"""Fetch significant federal rules from the Federal Register API and write projects/regulation-tracker/rules.json.

One record per rulemaking: documents that share a Regulation Identifier Number (RIN)
are joined, so a proposal and its final rule become one thread.
Usage: python3 tools/build_regulations.py [first-year]
"""
import datetime as dt, json, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

API = "https://www.federalregister.gov/api/v1/documents.json"
FIELDS = ["document_number", "title", "type", "action", "publication_date", "effective_on",
          "comments_close_on", "regulation_id_numbers", "agencies", "html_url"]

def get(url):
    out = subprocess.run(["curl", "-gfsS", "-m", "90", "--retry", "3", url], check=True, capture_output=True)
    return json.loads(out.stdout)

def fetch(year, kind):
    q = [("per_page", "1000"), ("order", "oldest"), ("conditions[type][]", kind), ("conditions[significant]", "1"),
         ("conditions[publication_date][gte]", f"{year}-01-01"), ("conditions[publication_date][lte]", f"{year}-12-31")]
    q += [("fields[]", f) for f in FIELDS]
    url, docs, count = API + "?" + urllib.parse.urlencode(q), [], None
    while url:
        page = get(url)
        count = page.get("count", 0) if count is None else count
        docs += page.get("results") or []
        url = page.get("next_page_url")
    if len(docs) != count:
        raise SystemExit(f"{year} {kind}: API says {count}, received {len(docs)}")
    return docs

def step(doc):
    """What kind of event one document is. None means it does not move the rule."""
    a = (doc.get("action") or "").lower()
    if "withdraw" in a: return "withdrawn"
    if re.search(r"correct", a): return None
    if doc["type"] == "Rule":
        return "delayed" if re.search(r"delay|postpone|\bstay\b", a) else "final"
    if re.search(r"extension|reopen", a): return "extended"
    return "proposed"

def department(doc):
    ags = [a for a in doc.get("agencies") or [] if a.get("name")]
    top = [a for a in ags if not a.get("parent_id")]
    return (top or ags or [{"name": "Unlisted agency"}])[0]["name"]

def build(docs):
    threads = {}
    for d in sorted(docs, key=lambda d: (d["publication_date"], d["document_number"])):
        rin = (d.get("regulation_id_numbers") or [None])[0]
        kind = step(d)
        if kind is None: continue
        t = threads.setdefault(rin or d["document_number"], {"id": rin or d["document_number"], "e": []})
        t["t"], t["a"] = d["title"], department(d)
        t["e"].append({"k": kind, "d": d["publication_date"], "c": d.get("comments_close_on"),
                       "f": d.get("effective_on"), "u": d["html_url"]})
    # A thread needs a proposal or a final rule in the window to have a place on the stairs.
    return [t for t in threads.values() if any(e["k"] in ("proposed", "final") for e in t["e"])]

def main():
    today, first = dt.date.today(), int(sys.argv[1]) if len(sys.argv) > 1 else dt.date.today().year - 2
    jobs = [(y, k) for y in range(first, today.year + 1) for k in ("PRORULE", "RULE")]
    with ThreadPoolExecutor(3) as pool:
        docs = [d for part in pool.map(lambda j: fetch(*j), jobs) for d in part]
    rules = build(docs)
    meta = {"meta": 1, "from": f"{first}-01-01", "to": today.isoformat(), "documents": len(docs), "rules": len(rules)}
    (Path(__file__).resolve().parent.parent / "projects/regulation-tracker/rules.json").write_text(
        "[\n" + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in [meta] + rules) + "\n]\n")
    print(meta)

if __name__ == "__main__":
    main()
