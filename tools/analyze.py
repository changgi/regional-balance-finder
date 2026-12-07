#!/usr/bin/env python3
"""지역균형발전 사업 통계 요약 (표준 라이브러리만 사용).

원 세션 산출물 `solution.py`의 요구사항을 그대로 살렸다.

출력
 - 총 사업수(정수)
 - 완료된 사업수(정수)
 - 평균 총사업비(정수, 억원)
 - 사업분야별 사업 수(표)
 - 지역별 평균 재정자립도 상위 3(표)

파일
 - `결과_요약.csv`  (utf-8-sig — 엑셀에서 한글 깨짐 없이 열림)
 - `결과_요약.json` (시스템 연계용)

사용법
    python3 tools/analyze.py                 # ./data 안의 두 CSV를 읽는다
    python3 tools/analyze.py --out build     # 결과 파일 위치 지정
"""

from __future__ import annotations

import argparse
import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECT_CSV = "지역균형발전_사업.csv"
FINANCE_CSV = "재정자립도_현황.csv"


def read_csv(path: Path) -> list[dict]:
    """BOM이 있는 CSV도, CP949로 저장된 CSV도 읽는다."""
    for enc in ("utf-8-sig", "cp949", "utf-8"):
        try:
            with path.open("r", encoding=enc, newline="") as fh:
                return [dict(row) for row in csv.DictReader(fh)]
        except UnicodeDecodeError:
            continue
    raise SystemExit(f"인코딩을 알 수 없는 파일: {path}")


def to_int(value) -> int | None:
    if isinstance(value, (int, float)):
        return int(value)
    text = str(value or "").strip().replace(",", "")
    if text == "":
        return None
    try:
        return int(float(text))
    except ValueError:
        return None


def to_float(value) -> float | None:
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value or "").strip().replace(",", "")
    if text == "":
        return None
    try:
        return float(text)
    except ValueError:
        return None


def summarize(projects: list[dict], finance: list[dict]) -> dict:
    if not projects:
        raise SystemExit("사업 데이터가 비어 있습니다.")

    budgets = [b for b in (to_int(p.get("총사업비_억원")) for p in projects) if b is not None]
    total = len(projects)
    done = sum(1 for p in projects if (p.get("완료여부") or "").strip() == "완료")
    avg_budget = round(sum(budgets) / len(budgets)) if budgets else 0

    by_field: dict[str, int] = defaultdict(int)
    for p in projects:
        by_field[(p.get("사업분야") or "미분류").strip()] += 1

    # 재정자립도: 시·도별 여러 행이 와도 지역 단위 평균으로 접는다.
    rate_sum: dict[str, float] = defaultdict(float)
    rate_cnt: dict[str, int] = defaultdict(int)
    for row in finance:
        region = (row.get("지역") or row.get("시도") or "").strip()
        rate = to_float(row.get("재정자립도"))
        if not region or rate is None:
            continue
        rate_sum[region] += rate
        rate_cnt[region] += 1
    ranking = sorted(
        ((r, rate_sum[r] / rate_cnt[r]) for r in rate_sum), key=lambda x: (-x[1], x[0])
    )[:3]

    # 결측 점검 — 원 세션에서 고용효과 10건, 주민만족도 20건이 비어 있었다.
    missing_jobs = sum(1 for p in projects if to_int(p.get("고용효과_명")) is None)
    missing_sat = sum(1 for p in projects if to_float(p.get("주민만족도")) is None)

    return {
        "총사업수": total,
        "완료사업수": done,
        "완료율": round(done / total * 100, 1),
        "평균총사업비_억원": avg_budget,
        "총사업비합계_억원": sum(budgets),
        "사업분야별": dict(sorted(by_field.items(), key=lambda x: (-x[1], x[0]))),
        "재정자립도상위3": [{"지역": r, "재정자립도": round(v, 1)} for r, v in ranking],
        "결측": {"고용효과": missing_jobs, "주민만족도": missing_sat},
    }


def write_outputs(summary: dict, out_dir: Path) -> tuple[Path, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    csv_path = out_dir / "결과_요약.csv"
    rows: list[list[str]] = [
        ["항목", "값"],
        ["총 사업수", str(summary["총사업수"])],
        ["완료된 사업수", str(summary["완료사업수"])],
        ["완료율(%)", f"{summary['완료율']}"],
        ["평균 총사업비(억원)", str(summary["평균총사업비_억원"])],
        ["총사업비 합계(억원)", str(summary["총사업비합계_억원"])],
        ["", ""],
        ["사업분야", "사업 수"],
    ]
    for field, count in summary["사업분야별"].items():
        rows.append([field, str(count)])
    rows += [["", ""], ["재정자립도 상위 3", "재정자립도(%)"]]
    for item in summary["재정자립도상위3"]:
        rows.append([item["지역"], f"{item['재정자립도']}"])
    rows += [
        ["", ""],
        ["결측 고용효과(건)", str(summary["결측"]["고용효과"])],
        ["결측 주민만족도(건)", str(summary["결측"]["주민만족도"])],
    ]
    with csv_path.open("w", encoding="utf-8-sig", newline="") as fh:
        csv.writer(fh).writerows(rows)

    json_path = out_dir / "결과_요약.json"
    json_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return csv_path, json_path


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="지역균형발전 사업 통계 요약")
    ap.add_argument("--data", default=str(ROOT / "data"), help="CSV가 있는 폴더")
    ap.add_argument("--out", default=".", help="결과 파일을 저장할 폴더")
    args = ap.parse_args(argv)

    data_dir = Path(args.data)
    projects = read_csv(data_dir / PROJECT_CSV)
    finance = read_csv(data_dir / FINANCE_CSV)
    summary = summarize(projects, finance)
    csv_path, json_path = write_outputs(summary, Path(args.out))

    print(f"총 사업수            {summary['총사업수']}건")
    print(f"완료된 사업수        {summary['완료사업수']}건 (완료율 {summary['완료율']}%)")
    print(f"평균 총사업비        {summary['평균총사업비_억원']}억원")
    print("사업분야별 사업 수   " + " · ".join(f"{k} {v}" for k, v in summary["사업분야별"].items()))
    print("재정자립도 상위 3    " + " · ".join(f"{i['지역']} {i['재정자립도']}%" for i in summary["재정자립도상위3"]))
    print(f"저장: {csv_path.name} · {json_path.name}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
