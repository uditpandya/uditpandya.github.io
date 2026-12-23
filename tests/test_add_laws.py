import copy, datetime as dt, json, pathlib, sys, tempfile, unittest
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
from add_laws import FILE, bills, dump, main, problem

DAY = dt.date(2027, 3, 1)
LAWS = json.loads(FILE.read_text())["laws"]
GOOD = {"id": "ohx-hb9998", "t": "Chatbot notice law (HB 9998)", "w": "Ohio", "tp": ["AI"], "what": "Requires chatbots to say they are not people.", "u": "https://www.legislature.ohio.gov/x",
        "e": [{"k": "adopted", "d": "2027-02-20", "n": "Signed into law"}, {"k": "effective", "d": "2027-07-01", "n": "Takes effect"}]}


class Gate(unittest.TestCase):
    def why(self, **change):
        return problem({**copy.deepcopy(GOOD), **change}, LAWS, DAY)
    def test_good_law_passes(self):
        self.assertIsNone(self.why())
    def test_refusals(self):
        ev = lambda d: [{"k": "adopted", "d": d, "n": "Signed into law"}]
        old = next(l for l in LAWS if l["id"] == "md-sb221")
        for change, word in [(dict(id="md-sb221"), "id already"), (dict(w="France"), "unknown"), (dict(tp=["Tax"]), "topics"), (dict(e=ev("2027-03-02")), "future"), (dict(e=ev("2025-01-01")), "400"),
                             (dict(e=ev("2027-02-30")), "bad dates"), (dict(e=GOOD["e"][1:]), "exactly one"), (dict(e=[{"k": "repealed", "d": "2027-02-20", "n": "Gone"}]), "bad dates"),
                             (dict(u="https://a.com/x"), "official source"), (dict(u="https://a.com/x", also=["https://www.a.com/y"]), "official source"), (dict(u="http://ohio.gov"), "bad link"),
                             (dict(u="javascript:alert(1)"), "bad link"), (dict(what="<img src=x onerror=alert(1)>"), "markup"), (dict(t="Chatbot notice law"), "bill number"),
                             (dict(w="Maryland", t="Another name (S.B. 0221)", e=ev("2027-02-20")), "already listed as " + old["id"])]:
            self.assertIn(word, self.why(**change) or "passed", change)
    def test_two_sites_will_do(self):
        self.assertIsNone(self.why(u="https://a.com/x", also=["https://b.com/y"]))
    def test_bill_numbers_compare(self):
        for a in ("HB 12", "H.12", "HB26-0012", "H 12"): self.assertEqual(bills(a), {"H12"}, a)
        for a, b in (("Pricing ban (Local Law 176 of 2026)", "LOCAL LAW 176"), ("(Ley 116-2026)", "LEY 116-2026"), ("(D.C. Act 26-451)", "DC ACT 26-451")): self.assertEqual(bills(a), {b}, a)
    def test_only_adds(self):
        with tempfile.TemporaryDirectory() as t:
            f = pathlib.Path(t) / "laws.json"; f.write_text(FILE.read_text()); before = json.loads(FILE.read_text())
            self.assertEqual(dump(before), FILE.read_text())  # saving changes no other line
            added, refused = main([GOOD, GOOD, {"id": "zz"}], DAY, f); after = json.loads(f.read_text())
            self.assertEqual((added, len(refused)), (["ohx-hb9998"], 2)); self.assertEqual(after["laws"][:-1], before["laws"]); self.assertEqual(after["checked"], "2027-03-01")
            with self.assertRaises(SystemExit): main([GOOD] * 41, DAY, f)


if __name__ == "__main__": unittest.main()
