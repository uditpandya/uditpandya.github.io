import sys, unittest
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "tools"))
from build_flares import flux, join, minutes, months, place, problems
def flr(peak, cls, loc="S18W89", cmes=(), n=7):
    return {"peakTime": peak, "classType": cls, "sourceLocation": loc, "activeRegionNum": 13664, "link": f"https://ccmc.gsfc.nasa.gov/DONKI/view/FLR/{n}/-1", "linkedEvents": [{"activityID": c} for c in cmes] or None}
class T(unittest.TestCase):
    def test_small_parts(self):
        self.assertEqual(minutes("1970-01-01T00:02Z"), 2); self.assertEqual(minutes(None), 0)
        self.assertEqual(place("S21E95"), (-21, -95)); self.assertEqual(place("N07W10"), (7, 10))
        for bad in ("", None, "N07W634", "N95W10", "center"):
            self.assertIsNone(place(bad))
        self.assertAlmostEqual(flux("X8.7"), 8.7e-4); self.assertAlmostEqual(flux("M1.0"), 1e-5); self.assertEqual(flux("C9.9"), 0); self.assertEqual(flux(None), 0)
    def test_months_stay_inside_the_service_limit(self):
        got = list(months((2023, 11), (2024, 2)))
        self.assertEqual(got, [("2023-11-01", "2023-11-30"), ("2023-12-01", "2023-12-31"), ("2024-01-01", "2024-01-31"), ("2024-02-01", "2024-02-29")])
    def test_join(self):
        cme = "2024-05-08T05:36:00-CME-001"
        rows = join(
            [flr("2024-05-08T05:09Z", "X1.0", "S22W10", [cme], 2), flr("2024-05-08T05:09Z", "X1.0", n=3), flr("2024-05-07T01:00Z", "C5.0"), flr("2024-05-01T00:00Z", "M2.0", "", n=1), flr("2024-05-09T00:00Z", "M1.5", cmes=["2024-05-01T00:00:00-CME-001"], n=4)],
            [{"associatedCMEID": cme, "time21_5": "2024-05-08T09:30Z", "speed": 870.0, "halfAngle": 43.0, "latitude": -7.0, "longitude": 9.0},
             {"associatedCMEID": cme, "time21_5": "2024-05-08T10:00Z", "speed": 1.0, "halfAngle": 1.0}, {"associatedCMEID": "x", "time21_5": "2024-05-08T10:00Z", "speed": 500.0, "halfAngle": None},
             {"associatedCMEID": "2024-05-01T00:00:00-CME-001", "time21_5": "2024-05-01T03:00Z", "speed": 400.0, "halfAngle": 20.0}],
            [{"location": "Earth", "eventTime": "2024-05-10T16:36Z", "linkedEvents": [{"activityID": cme}]}, {"location": "STEREO A", "eventTime": "2024-05-10T14:00Z", "linkedEvents": [{"activityID": cme}]}],
            [{"allKpIndex": [{"kpIndex": 7.67}, {"kpIndex": 9.0}], "linkedEvents": [{"activityID": cme}]}])
        self.assertEqual([r[1] for r in rows], ["M2.0", "X1.0", "M1.5"], "C class and a repeated minute are dropped, and rows are in time order")
        self.assertEqual(rows[0][2:4], [None, None]); self.assertEqual(rows[1][2:6], [-22, 10, 13664, 2])
        self.assertEqual(rows[1][6], [minutes("2024-05-08T09:30Z"), 870, 43, -7, 9, minutes("2024-05-10T16:36Z"), 9.0], "the first analysis wins, and only Earth's shock counts")
        self.assertEqual(rows[2][6], 0, "a cloud measured days before the flare is not that flare's cloud")
        self.assertEqual(problems({"flares": rows * 400})[:1], ["flares are not in time order, or two share a minute"])
    def test_problems(self):
        ok = [[1000 + i, "M1.0", 0, 0, 0, 0, 0] for i in range(1200)]
        self.assertEqual(problems({"flares": ok}), [])
        self.assertIn("only 3 flares", problems({"flares": ok[:3]}))
        self.assertTrue(problems({"flares": ok[:-1] + [[9999, "M1.0", 0, 0, 0, 0, [9999, 5000, 40, 0, 0, 0, 0]]]})[0].startswith("bad cloud"))
if __name__ == "__main__":
    unittest.main()
