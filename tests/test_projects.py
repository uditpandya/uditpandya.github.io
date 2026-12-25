import json, sys, tempfile, unittest
from pathlib import Path
sys.dont_write_bytecode = True
ROOT = Path(__file__).parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from build_projects import build, problems, written, START, END
data = json.loads((ROOT / "projects/projects.json").read_text())
page = (ROOT / "projects/index.html").read_text()
class T(unittest.TestCase):
    def test_list_is_sound(self):
        self.assertEqual(problems(data), [])
    def test_page_is_current(self):
        self.assertEqual(written(page, build(data)), page, "run python3 tools/build_projects.py")
    def test_every_project_has_one_card(self):
        for p in data["projects"]:
            self.assertEqual(page.count(f'id="p-{p["slug"]}"'), 1); self.assertEqual(page.count(f'<h2><a href="{p["url"]}">'), 1)
    def test_filters_count_right(self):
        block = build(data)
        self.assertIn(f'All <span>{len(data["projects"])}</span>', block)
        for t, label in data["topics"].items():
            n = sum(t in p["topics"] for p in data["projects"])
            self.assertEqual(f'data-topic="{t}"' in block, n > 0); self.assertTrue(n == 0 or f"{label} <span>{n}</span>" in block)
    def test_text_is_escaped(self):
        d = {"topics": {"a": "A & B"}, "projects": [dict(slug="x", title="<b>", url="/x/", tag="t", topics=["a"], added="2026-01-01", thumb="x.webp", text='say "hi"')]}
        b = build(d); self.assertIn("&lt;b&gt;", b); self.assertNotIn("<b>", b); self.assertIn("A &amp; B", b)
    def test_problems_are_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = {"topics": {"a": "A"}, "projects": [dict(slug="Bad Slug", title="T", url="/nowhere/", tag="t", topics=["zz"], added="soon", thumb="none.webp", text="x"), {"slug": "y"}]}
            got = " | ".join(problems(d, Path(tmp)))
            for want in ("slug must be", "unknown topic zz", "YYYY-MM-DD", "no page at /nowhere/", "no picture", "y: missing title"):
                self.assertIn(want, got)
    def test_site_script_reads_the_same_list(self):
        js = (ROOT / "assets/site.js").read_text()
        self.assertIn("/projects/projects.json", js)
        for k in ("p.url", "p.topics", "p.thumb", "p.tag", "p.title"):
            self.assertIn(k, js)
if __name__ == "__main__":
    unittest.main()
