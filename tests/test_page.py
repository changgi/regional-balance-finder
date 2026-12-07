#!/usr/bin/env python3
"""정적 페이지 구조·데이터 계약 검사 (외부 패키지 없음).

    python3 -m unittest discover -s tests -v

브라우저 실측(콘솔 오류·가로 넘침·스크린샷)은 tests/browser_check.mjs 가 담당한다.
"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / "index.html").read_text(encoding="utf-8")
DATA_JS = (ROOT / "assets" / "data.js").read_text(encoding="utf-8")
NEWS_XML = (ROOT / "assets" / "news-fallback.xml").read_text(encoding="utf-8")


def load_data():
    start = DATA_JS.index("{")
    end = DATA_JS.rindex(";")
    return json.loads(DATA_JS[start:end])


class PageContractTest(unittest.TestCase):
    def test_single_h1(self):
        self.assertEqual(HTML.count("<h1"), 1)

    def test_required_sections_and_footer(self):
        for anchor in ("balance", "search", "distribution", "news", "data"):
            self.assertIn('id="%s"' % anchor, HTML, anchor)
        self.assertIn("<footer", HTML)
        self.assertIn('lang="ko"', HTML)

    def test_no_duplicate_ids(self):
        ids = re.findall(r'\sid="([^"]+)"', HTML)
        dupes = {i for i in ids if ids.count(i) > 1}
        self.assertEqual(dupes, set(), "중복 id: %s" % dupes)

    def test_no_inline_event_handlers(self):
        self.assertNotRegex(HTML, r"\son(click|input|change)=")

    def test_scripts_are_deferred(self):
        for tag in re.findall(r"<script[^>]*>", HTML):
            if "src=" in tag:
                self.assertIn("defer", tag, tag)

    def test_assets_exist(self):
        for rel in ("assets/app.css", "assets/app.js", "assets/data.js", "assets/news-fallback.xml"):
            self.assertTrue((ROOT / rel).exists(), rel)

    def test_requirement_title_keywords(self):
        title = re.search(r"<title>(.*?)</title>", HTML, re.S).group(1)
        self.assertTrue("지역균형발전" in title or "사업검색" in title, title)


class DataContractTest(unittest.TestCase):
    def test_projects_shape(self):
        data = load_data()
        self.assertEqual(len(data["projects"]), 500)
        p = data["projects"][0]
        for key in ("id", "name", "region", "field", "budget", "year", "status"):
            self.assertIn(key, p)
        self.assertEqual(data["meta"]["doneCount"], 295)
        self.assertEqual(len(data["regions"]), 17)

    def test_fields_and_status_values(self):
        data = load_data()
        self.assertEqual({p["field"] for p in data["projects"]}, {"인프라", "교육", "안전", "환경", "복지"})
        self.assertEqual({p["status"] for p in data["projects"]}, {"완료", "추진중"})

    def test_region_bars_sum_to_projects(self):
        data = load_data()
        self.assertEqual(sum(r["projects"] for r in data["regions"]), 500)

    def test_no_secret_like_strings(self):
        blob = DATA_JS + HTML + NEWS_XML
        self.assertNotRegex(blob, r"(?i)(api[_-]?key|secret|token)\s*[:=]\s*['\"][A-Za-z0-9]{16,}")

    def test_news_fallback(self):
        items = re.findall(r"<item>", NEWS_XML)
        self.assertGreaterEqual(len(items), 5)
        self.assertIn("korea.kr", NEWS_XML)


if __name__ == "__main__":
    unittest.main()
