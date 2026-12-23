import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parents[1] / "tools"))
from build_regulations import build, step
def doc(n, type_, date, action="", rin="1", **k):
    return dict({"document_number": n, "type": type_, "action": action, "publication_date": date, "title": n,
      "regulation_id_numbers": [rin] if rin else [], "agencies": [{"name": "Sub", "parent_id": 9}, {"name": "Dept", "parent_id": None}], "html_url": "u"}, **k)
class T(unittest.TestCase):
    def test_join(self):
        r = build([doc("b", "Rule", "2025-02-01", "Final rule."), doc("a", "Proposed Rule", "2024-02-01", "Proposed rule.")])
        self.assertEqual([[e["k"] for e in x["e"]] for x in r], [["proposed", "final"]]); self.assertEqual(r[0]["a"], "Dept")
    def test_no_rin_stays_apart(self):
        self.assertEqual(len(build([doc("a", "Rule", "2024-01-01", rin=None), doc("b", "Rule", "2024-01-01", rin=None)])), 2)
    def test_steps(self):
        for a, t, want in [("Final rule; correction.", "Rule", None), ("Final rule; delay of effective date.", "Rule", "delayed"),
          ("Proposed rule; withdrawal.", "Proposed Rule", "withdrawn"), ("Proposed rule; extension of comment period.", "Proposed Rule", "extended")]:
            self.assertEqual(step(doc("x", t, "2024-01-01", a)), want)
    def test_orphan_delay_dropped(self):
        self.assertEqual(build([doc("a", "Rule", "2024-01-01", "Final rule; delay of effective date.")]), [])
unittest.main()
