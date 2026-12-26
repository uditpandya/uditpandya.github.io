import json, re, unittest
from pathlib import Path
TOP = Path(__file__).parents[1] / "projects/walk-through-history"
class Walk:
    ROOT = TOP; SPOTS = 32
    def setUp(self):
        global ROOT, js, page, meta, rooms, measured
        ROOT = self.ROOT; js = (ROOT / "rooms.js").read_text(); page = (ROOT / "index.html").read_text(); meta = json.loads((ROOT / "depth.json").read_text())
        rooms = re.findall(r"\{ id: '(\w+)', pic: '(\w+)'", js); measured = set(re.findall(r"'(\w+)'", js.split("MEASURED = new Set(")[1]))
    def test_every_room_has_its_pictures(self):
        self.assertEqual(len(rooms), 10)
        for _, pic in rooms:
            self.assertIn(pic, meta)
            for part in ("", "-behind", "-depth", "-s", "-behind-s", "-depth-s", "-card") + (("-pair",) if pic != "bullard" else ()):
                self.assertTrue((ROOT / f"img/{pic}{part}.webp").is_file(), pic + part)
    def test_nine_photographs_make_one_circle(self):
        self.assertEqual(rooms[0][1], rooms[-1][1]); self.assertEqual(len({p for _, p in rooms}), 9)
        self.assertEqual(sum(meta[p]["fov"] for _, p in rooms[:-1]), 360)
    def test_depth_grids_are_whole(self):
        for p, m in meta.items(): self.assertEqual(len(bytes.fromhex(m["grid"])), m["n"] ** 2, p); self.assertLess(m["l0"], m["l1"])
    def test_spots_are_inside_the_picture(self):
        spots = re.findall(r"at: \[([\d.]+), ([\d.]+)\]", js); self.assertEqual(len(spots), 10 + self.SPOTS)
        for x, y in spots: self.assertTrue(0 < float(x) < 1 and 0 < float(y) < 1)
    def test_measured_rooms_really_were_measured(self):
        self.assertEqual(measured, {p for p, m in meta.items() if "matched" in m})
    def test_cards_have_their_scans_and_marks(self):
        c = (ROOT / "words.js").read_text(); pics = re.findall(r"\{ pic: '(\w+)'", c); self.assertEqual(pics, getattr(self, 'PAIRS', None) or [p for _, p in rooms[:-1]])
        for line in re.split(r"\n  (?=\{ pic)", c)[1:]:
            pic = re.match(r"\{ pic: '(\w+)'", line)[1]
            for part in ("front", "mini") + (() if "missing:" in line else ("back",)): self.assertTrue((ROOT / f"img/{pic}-{part}.webp").is_file(), pic + part)
        for box in re.findall(r"box: \[([^\]]+)\]", c):
            x0, y0, x1, y1 = map(float, box.split(",")); self.assertTrue(0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1, box)
    def test_no_em_dashes(self):
        for f in list(ROOT.glob("*.js")) + list(ROOT.glob("*.html")): self.assertNotIn("\u2014", f.read_text(), f.name)
    def test_every_card_links_to_its_record(self):
        self.assertEqual(len(re.findall(r"url: (?:LOC\(\d+\)|BPL\('\w+'\)|AUC\(\d+\)|COM\('(?:[^'\\]|\\.)+'\)|'https://www\.nga\.gov/)", js)), 10)
    def test_page_and_script_agree_on_names(self):
        for i in re.findall(r"'(show stage [^']+)'\.split", (TOP / "walk.js").read_text())[0].split():
            if i != "scrim": self.assertIn(f'id="{i}"', page, i)
class America(Walk, unittest.TestCase): pass
class India(Walk, unittest.TestCase): ROOT = TOP / "india"; SPOTS = 37
class Japan(Walk, unittest.TestCase): ROOT = TOP / "japan"; SPOTS = 37
class Egypt(Walk, unittest.TestCase): ROOT = TOP / "egypt"; SPOTS = 37
class Paris(Walk, unittest.TestCase):
    ROOT = TOP / "paris"; SPOTS = 37; PAIRS = ["pagoda", "porte", "luxembourg", "presse", "ride"]   # here the cards are shop cards, not the nine rooms
class SanFrancisco(Walk, unittest.TestCase):
    ROOT = TOP / "san-francisco"; SPOTS = 37; PAIRS = ["pajamas", "street", "sweater", "bread", "safes"]
if __name__ == "__main__":
    unittest.main()
