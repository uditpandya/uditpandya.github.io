#!/usr/bin/env python3
"""Fetch NASA's photograph of the Sun at the minute of each X-class flare, for the solar flare tracker.

Pictures: the AIA 304 angstrom camera on NASA's Solar Dynamics Observatory, through the Helioviewer Project's API.
Each is kept as a small grey picture: the page puts the colour back.
Only missing pictures are fetched, so a daily run does almost nothing. Needs Pillow.
"""
import io, json, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "projects/solar-flare-tracker"
OUT, INDEX = ROOT / "img/sun", ROOT / "img/sun/index.json"
API = "https://api.helioviewer.org/v2/"
AIA304, SCALE, SIZE, KEEP, LATE = 13, 2.1, 1024, 896, 20 * 60   # arcsec a pixel, pixels asked for, pixels kept, seconds


def get(path, **query):
    url = API + path + "/?" + urllib.parse.urlencode(query)
    for attempt in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "uditpandya.github.io solar flare tracker"}), timeout=120).read()
        except Exception as err:
            last = err; time.sleep(3 * (attempt + 1))
    print("  skipped:", last); return b""


def photo(when):
    """(png bytes, radius of the Sun in pixels, time taken) or None if there is no picture within 20 minutes."""
    iso = when.strftime("%Y-%m-%dT%H:%M:%SZ")
    try:
        meta = json.loads(get("getClosestImage", date=iso, sourceId=AIA304))
        taken = datetime.strptime(meta["date"], "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
    except (ValueError, KeyError):
        return None
    if abs((taken - when).total_seconds()) > LATE:
        return None
    png = get("takeScreenshot", date=iso, imageScale=SCALE, layers=f"[{AIA304},1,100]", x0=0, y0=0, width=SIZE, height=SIZE, display="true", watermark="false")
    return (png, meta["rsun"] * meta["scale"] / SCALE, meta["date"]) if png[:4] == b"\x89PNG" else None


def grey(png):
    """Undo the camera's red-to-white colour table: the three channels fill one after another, so their mean is the brightness."""
    from PIL import Image
    r, g, b = Image.open(io.BytesIO(png)).convert("RGB").split()
    from PIL import ImageChops
    third = [c.point(lambda v: v // 3) for c in (r, g, b)]
    return ImageChops.add(ImageChops.add(third[0], third[1]), third[2]).resize((KEEP, KEEP), Image.LANCZOS)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    flares = json.loads((ROOT / "data.json").read_text())["flares"]
    new = 0
    for row in flares:
        key = str(row[0])
        if row[1][0] != "X" or key in index:
            continue
        got = photo(datetime.fromtimestamp(row[0] * 60, timezone.utc))
        if not got:                      # try again on later runs only while the flare is fresh
            if time.time() - row[0] * 60 > 14 * 86400:
                index[key] = 0
            continue
        grey(got[0]).save(OUT / f"{key}.webp", "WEBP", quality=72, method=6)
        index[key] = [round(got[1] / SIZE, 5), got[2]]; new += 1
    INDEX.write_text(json.dumps(index, separators=(",", ":"), sort_keys=True))
    print(f"{new} new photos, {sum(bool(v) for v in index.values())} in all")


if __name__ == "__main__":
    sys.exit(main())
