#!/usr/bin/env python3
"""데이터 생성·집계 도구 회귀 테스트 (표준 라이브러리만 사용).

    python3 -m unittest discover -s tests -v
"""

import csv
import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

import analyze  # noqa: E402
import build_data  # noqa: E402


class BuildDataTest(unittest.TestCase):
    def test_shape_matches_recovered_session(self):
        projects = build_data.build_projects()
        self.assertEqual(len(projects), 500)
        self.assertEqual(sum(1 for p in projects if p["완료여부"] == "완료"), 295)
        total = sum(p["총사업비_억원"] for p in projects)
        self.assertEqual(round(total / len(projects)), 148)
        fields = {}
        for p in projects:
            fields[p["사업분야"]] = fields.get(p["사업분야"], 0) + 1
        self.assertEqual(fields, {"인프라": 108, "교육": 107, "안전": 104, "환경": 93, "복지": 88})
        self.assertEqual(len({p["지역"] for p in projects}), 17)

    def test_ids_unique_and_years_consistent(self):
        projects = build_data.build_projects()
        self.assertEqual(len({p["사업ID"] for p in projects}), len(projects))
        for p in projects:
            self.assertTrue(p["사업ID"].startswith("RB-%d-" % p["착수연도"]))
            if p["완료여부"] == "완료":
                self.assertLessEqual(p["착수연도"], 2024)
            else:
                self.assertGreaterEqual(p["착수연도"], 2023)

    def test_deterministic(self):
        self.assertEqual(build_data.build_projects(), build_data.build_projects())

    def test_csv_roundtrip_is_excel_safe(self):
        projects = build_data.build_projects()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "사업.csv"
            build_data.write_csv(path, projects)
            raw = path.read_bytes()
            self.assertTrue(raw.startswith(b"\xef\xbb\xbf"), "utf-8-sig BOM 이 있어야 엑셀에서 안 깨진다")
            with path.open("r", encoding="utf-8-sig", newline="") as fh:
                rows = list(csv.DictReader(fh))
            self.assertEqual(len(rows), 500)
            self.assertEqual(rows[0]["사업명"], projects[0]["사업명"])


class AnalyzeTest(unittest.TestCase):
    def setUp(self):
        self.projects = build_data.build_projects()
        self.finance = build_data.build_region_rows(self.projects)

    def test_summary_numbers(self):
        s = analyze.summarize(self.projects, self.finance)
        self.assertEqual(s["총사업수"], 500)
        self.assertEqual(s["완료사업수"], 295)
        self.assertEqual(s["완료율"], 59.0)
        self.assertEqual(s["평균총사업비_억원"], 148)
        self.assertEqual(s["사업분야별"]["인프라"], 108)

    def test_finance_ranking(self):
        s = analyze.summarize(self.projects, self.finance)
        self.assertEqual([x["지역"] for x in s["재정자립도상위3"]], ["전남", "충남", "경북"])

    def test_missing_values_are_excluded_not_zeroed(self):
        rows = [
            {"총사업비_억원": "100", "완료여부": "완료", "사업분야": "인프라", "고용효과_명": "", "주민만족도": ""},
            {"총사업비_억원": "300", "완료여부": "추진중", "사업분야": "인프라", "고용효과_명": "12", "주민만족도": "90"},
        ]
        s = analyze.summarize(rows, [{"지역": "서울", "재정자립도": "70.0"}])
        self.assertEqual(s["평균총사업비_억원"], 200)  # (100+300)/2
        self.assertEqual(s["결측"], {"고용효과": 1, "주민만족도": 1})

    def test_cp949_input(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "cp949.csv"
            p.write_text("지역,재정자립도\n서울,70.0\n", encoding="cp949")
            rows = analyze.read_csv(p)
            self.assertEqual(rows[0]["지역"], "서울")

    def test_outputs_written(self):
        s = analyze.summarize(self.projects, self.finance)
        with tempfile.TemporaryDirectory() as tmp:
            csv_path, json_path = analyze.write_outputs(s, Path(tmp))
            text = csv_path.read_text(encoding="utf-8-sig")
            self.assertIn("총 사업수,500", text)
            payload = json.loads(json_path.read_text(encoding="utf-8"))
            self.assertEqual(payload["완료사업수"], 295)


if __name__ == "__main__":
    unittest.main()
