#!/usr/bin/env python3
"""Build projects/solar-flare-tracker/data.json from NASA's public space weather records.

Source: the Space Weather Database Of Notifications, Knowledge, Information (DONKI), kept by the
Community Coordinated Modeling Center at NASA Goddard. Four record types are joined:
  FLR          solar flares seen by the GOES X-ray sensors (class, peak time, place on the Sun)
  CMEAnalysis  the measured speed, direction and width of the cloud a flare threw, if it threw one
  IPS          shocks recorded arriving at Earth
  GST          geomagnetic storms, with the Kp index reached

A normal run asks only for the last three months and keeps everything older as it was, because
records are revised for a few weeks and then settle. `--all` rebuilds from April 2010.
Only M and X class flares are kept. Nothing here is estimated: the page does the physics.
"""
import json, os, re, sys, time, urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "projects/solar-flare-tracker/data.json"
API = "https://ccmc.gsfc.nasa.gov/DONKI/WS/get/"
FIRST = (2010, 4)                      # DONKI's first flare record
CACHE = os.environ.get("FLARE_CACHE")  # optional folder of raw monthly answers, for rebuilding offline
AGENT = {"User-Agent": "uditpandya.github.io solar flare tracker (daily rebuild)"}


def minutes(stamp):
    """'2024-05-14T16:51Z' -> whole minutes since 1970, or 0."""
    if not stamp:
        return 0
    t = datetime.strptime(stamp[:16], "%Y-%m-%dT%H:%M").replace(tzinfo=timezone.utc)
    return int(t.timestamp() // 60)


def place(text):
    """'S21E95' -> (-21, -95): north and west are positive, as seen from Earth. None if absent."""
    m = re.fullmatch(r"\s*([NS])(\d{1,2})([EW])(\d{1,3})\s*", text or "")
    if not m or int(m[2]) > 90 or int(m[4]) > 180:   # absent, or a typing slip in the record
        return None
    return (int(m[2]) * (1 if m[1] == "N" else -1), int(m[4]) * (1 if m[3] == "W" else -1))


def flux(cls):
    """'X8.7' -> 8.7e-4 watts per square metre at Earth, or 0 if it is not an M or X class."""
    m = re.fullmatch(r"([MX])(\d+(?:\.\d+)?)", (cls or "").strip())
    return float(m[2]) * {"M": 1e-5, "X": 1e-4}[m[1]] if m else 0


def months(first, last):
    y, m = first
    while (y, m) <= last:
        end = date(y + (m == 12), m % 12 + 1, 1).toordinal() - 1
        yield f"{y}-{m:02d}-01", date.fromordinal(end).isoformat()
        y, m = (y + (m == 12), m % 12 + 1)


def fetch(kind, start, end, extra=""):
    path = Path(CACHE) / f"{kind}_{start}.json" if CACHE else None
    if path and path.exists():
        return json.loads(path.read_text())
    url = f"{API}{kind}?startDate={start}&endDate={end}{extra}"
    for attempt in range(5):
        try:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=120).read()
            break
        except Exception as err:  # the service drops a request now and then
            if attempt == 4:
                raise SystemExit(f"could not read {url}: {err}")
            time.sleep(4 * (attempt + 1))
    rows = json.loads(raw) if raw.strip() else []
    if path and end < date.today().isoformat()[:8] + "01":   # only whole past months are worth keeping
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(rows))
    time.sleep(0.25)
    return rows


def linked(row, kind):
    return [e["activityID"] for e in (row.get("linkedEvents") or []) if f"-{kind}-" in e.get("activityID", "")]


def join(flares, analyses, shocks, storms):
    """Raw DONKI rows -> the page's rows: [peak, class, lat, lon, region, record, cloud]."""
    best = {}
    for a in analyses:                 # one measured cloud per CME: the one marked most accurate
        if a.get("speed") and a.get("halfAngle") and a.get("time21_5") and a.get("associatedCMEID"):
            best.setdefault(a["associatedCMEID"], a)
    hit, kp = {}, {}
    for s in shocks:                   # the first shock recorded at Earth for each cloud
        if s.get("location") == "Earth":
            for c in linked(s, "CME"):
                t = minutes(s.get("eventTime"))
                hit[c] = min(hit.get(c, t), t)
    for g in storms:                   # the highest Kp of a storm linked to each cloud
        top = max((k.get("kpIndex") or 0 for k in g.get("allKpIndex") or []), default=0)
        for c in linked(g, "CME"):
            kp[c] = max(kp.get(c, 0), top)
    out, seen = [], set()
    for f in flares:
        cls = (f.get("classType") or "").strip()
        peak = minutes(f.get("peakTime"))
        if not flux(cls) or not peak or peak in seen:
            continue
        seen.add(peak)
        at = place(f.get("sourceLocation"))
        cloud = 0
        for c in linked(f, "CME"):
            a = best.get(c)
            if a and minutes(a["time21_5"]) >= peak - 120:
                arrive = hit.get(c, 0)
                cloud = [minutes(a["time21_5"]), round(a["speed"]), round(a.get("halfAngle") or 0),
                         round(a.get("latitude") or 0), round(a.get("longitude") or 0),
                         arrive if arrive > peak else 0, round(kp.get(c, 0), 2)]
                break
        record = re.search(r"/FLR/(\d+)/", f.get("link") or "")
        out.append([peak, cls, at[0] if at else None, at[1] if at else None,
                    int(f.get("activeRegionNum") or 0), int(record[1]) if record else 0, cloud])
    return sorted(out)


def problems(data):
    rows, bad = data["flares"], []
    if len(rows) < 1000:
        bad.append(f"only {len(rows)} flares")
    if any(a[0] >= b[0] for a, b in zip(rows, rows[1:])):
        bad.append("flares are not in time order, or two share a minute")
    for r in rows:
        if len(r) != 7 or not flux(r[1]):
            bad.append(f"bad row {r[:2]}"); break
        if r[2] is not None and not (-90 <= r[2] <= 90 and -180 <= r[3] <= 180):
            bad.append(f"bad place {r[:4]}"); break
        if r[6] and not (len(r[6]) == 7 and 50 <= r[6][1] <= 4000 and 0 <= r[6][2] <= 180 and r[6][0] >= r[0] - 120):
            bad.append(f"bad cloud {r[0]} {r[6]}"); break
    return bad


def main():
    everything = "--all" in sys.argv or not OUT.exists()
    now = datetime.now(timezone.utc)
    last = (now.year, now.month)
    first = FIRST if everything else ((now.year, now.month - 2) if now.month > 2 else (now.year - 1, now.month + 10))
    raw = {"FLR": [], "CMEAnalysis": [], "IPS": [], "GST": []}
    for start, end in months(first, last):
        for kind in raw:
            raw[kind] += fetch(kind, start, end, "&mostAccurateOnly=true&speed=0&halfAngle=0&catalog=ALL" if kind == "CMEAnalysis" else "")
    rows = join(raw["FLR"], raw["CMEAnalysis"], raw["IPS"], raw["GST"])
    if not everything:                 # keep the settled past, replace the window just read
        cut = minutes(f"{first[0]}-{first[1]:02d}-01T00:00")
        rows = [r for r in json.loads(OUT.read_text())["flares"] if r[0] < cut] + [r for r in rows if r[0] >= cut]
    data = {"built": now.strftime("%Y-%m-%dT%H:%MZ"), "source": "NASA CCMC DONKI", "flares": rows}
    bad = problems(data)
    if bad:
        sys.exit("not written: " + "; ".join(bad))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, separators=(",", ":")))
    x = sum(r[1][0] == "X" for r in rows)
    print(f"{len(rows)} flares ({x} X class), {sum(bool(r[6]) for r in rows)} with a measured cloud, to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
