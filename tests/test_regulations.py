import sys, unittest
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parents[1] / "tools"))
from build_regulations import build, topics
def doc(n, type_, date, action="", rin="1", title="Cybersecurity rule", **k):
    return dict({"document_number": n, "type": type_, "action": action, "publication_date": date, "title": title,
      "regulation_id_numbers": [rin] if rin else [], "agencies": [{"name": "Dept"}, {"name": "Bureau"}], "html_url": "u"}, **k)
kinds = lambda docs: [[e["k"] for e in r["e"]] for r in build(docs)]
class T(unittest.TestCase):
    def test_join(self):
        r = build([doc("b", "Rule", "2025-02-01", "Final rule.", effective_on="2025-04-01"), doc("a", "Proposed Rule", "2024-02-01", "Proposed rule.")])
        self.assertEqual([e["k"] for e in r[0]["e"]], ["proposed", "adopted", "effective"]); self.assertEqual(r[0]["by"], "Bureau")
    def test_topics(self):
        for title, want in [("Artificial Intelligence in Ads", ["AI"]), ("Air quality plan", []), ("HIPAA Privacy Rule", ["Privacy"]), ("Said again in Maine", [])]:
            self.assertEqual(topics(title), want)
    def test_delay_moves_the_effective_date(self):
        r = build([doc("a", "Rule", "2024-01-01", "Final rule.", effective_on="2024-02-01"), doc("b", "Rule", "2024-01-20", "Final rule; delay of effective date.", effective_on="2024-09-01")])
        self.assertEqual([e["d"] for e in r[0]["e"] if e["k"] == "effective"], ["2024-09-01"])
    def test_correction_is_not_a_step(self):
        self.assertEqual(kinds([doc("a", "Rule", "2024-01-01", "Final rule; correction.")]), [])
    def test_batch_withdrawal_found_by_number(self):
        self.assertEqual(kinds([doc("a", "Proposed Rule", "2024-01-01", "Proposed rule."), doc("b", "Proposed Rule", "2025-01-01", "Notice of withdrawal.", title="Withdrawal of proposed actions")]), [["proposed", "withdrawn"]])
unittest.main()
