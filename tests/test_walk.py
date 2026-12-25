import json, re, unittest
from pathlib import Path
ROOT = Path(__file__).parents[1] / "projects/walk-through-history"
js = (ROOT / "rooms.js").read_text(); page = (ROOT / "index.html").read_text(); meta = json.loads((ROOT / "depth.json").read_text())
rooms = re.findall(r"\{ id: '(\w+)', pic: '(\w+)'", js); measured = set(re.findall(r"'(\w+)'", js.split("MEASURED = new Set(")[1]))
class T(unittest.TestCase):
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
        spots = re.findall(r"at: \[([\d.]+), ([\d.]+)\]", js); self.assertEqual(len(spots), 10 + 32)
        for x, y in spots: self.assertTrue(0 < float(x) < 1 and 0 < float(y) < 1)
    def test_measured_rooms_really_were_measured(self):
        self.assertEqual(measured, {p for p, m in meta.items() if "matched" in m})
    def test_table_matches_the_measurements(self):
        got = re.findall(r"<td>(\d+)%</td><td>Measured</td>", page)
        self.assertEqual(sorted(map(int, got)), sorted(round(meta[p]["matched"] * 100) for p in measured)); self.assertEqual(page.count("<td>Estimated</td>"), 2)
    def test_no_em_dashes(self):
        for f in ("rooms.js", "index.html", "walk.js"): self.assertNotIn("\u2014", (ROOT / f).read_text())
    def test_every_card_links_to_its_record(self):
        self.assertEqual(len(re.findall(r"url: (?:LOC\(\d+\)|'https://www\.nga\.gov/)", js)), 10)
    def test_page_and_script_agree_on_names(self):
        for i in re.findall(r"'(show stage [^']+)'\.split", (ROOT / "walk.js").read_text())[0].split():
            if i != "scrim": self.assertIn(f'id="{i}"', page, i)
if __name__ == "__main__":
    unittest.main()
