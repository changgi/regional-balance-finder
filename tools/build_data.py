#!/usr/bin/env python3
"""지역균형발전 사업 데이터 생성·집계 도구.

원본 프로젝트(2026-07-27)는 행정안전부 담당자가 내려준 두 CSV
(`지역균형발전_사업.csv`, `재정자립도_현황.csv`)를 입력으로 받는 구조였다.
그 CSV는 백업에 남아 있지 않으므로, 같은 스키마·같은 규모(500건·17개 시도)의
**샘플(합성) 데이터**를 고정 시드로 재현 가능하게 만든다.

사용법:
    python3 tools/build_data.py            # CSV + assets/data.js 재생성
    python3 tools/build_data.py --check    # 재생성 후 현재 파일과 같은지만 확인

출력:
    data/지역균형발전_사업.csv   (utf-8-sig, 500행)
    data/재정자립도_현황.csv     (utf-8-sig, 17행)
    assets/data.js               (페이지가 읽는 단일 데이터 파일)
"""

from __future__ import annotations

import argparse
import csv
import json
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets"
SEED = 20260727

# 재정자립도: 원 대화의 값(전남 82.7 · 충남 78.6 · 경북 76.0)을 그대로 두고 나머지는 같은 분포로 채운 샘플.
REGIONS = [
    ("서울", 74.6),
    ("부산", 46.8),
    ("대구", 44.1),
    ("인천", 50.3),
    ("광주", 42.5),
    ("대전", 47.9),
    ("울산", 52.6),
    ("세종", 63.4),
    ("경기", 69.8),
    ("강원", 30.4),
    ("충북", 33.1),
    ("충남", 78.6),
    ("전남", 82.7),
    ("경북", 76.0),
    ("경남", 39.2),
    ("전북", 28.9),
    ("제주", 35.7),
]

FIELDS = ["인프라", "교육", "안전", "환경", "복지"]

# 분야별 사업명 뼈대. {r}은 시도 이름.
NAME_TEMPLATES = {
    "인프라": [
        "{r} 권역 순환 교통망 조성",
        "{r} 스마트 모빌리티 거점 구축",
        "{r} 노후 상수도 정비",
        "{r} 생활SOC 복합화 사업",
        "{r} 물류 공동화 센터 건립",
        "{r} 도시재생 앵커시설 조성",
    ],
    "교육": [
        "{r} 늘봄학교 거점센터 조성",
        "{r} 직업훈련 연계 캠퍼스",
        "{r} 청소년 창의인재센터",
        "{r} 특성화고 실습장 현대화",
        "{r} 평생학습 통합플랫폼",
        "{r} 지역대학 상생협력 사업",
    ],
    "안전": [
        "{r} 재난안전 통합상황실",
        "{r} 급경사지 붕괴위험 정비",
        "{r} 노후 교량 보강 사업",
        "{r} 소방 골목길 출동로 개선",
        "{r} 지하공동구 안전진단",
        "{r} 폭염 저감 쉼터 조성",
    ],
    "환경": [
        "{r} 하천 생태축 복원",
        "{r} 탄소중립 그린인프라",
        "{r} 자원순환센터 현대화",
        "{r} 미세먼지 저감 숲 조성",
        "{r} 농촌 용수 재이용 시설",
        "{r} 친환경 에너지 자립마을",
    ],
    "복지": [
        "{r} 공공 돌봄 통합센터",
        "{r} 청년 주거 지원 거점",
        "{r} 고령친화 돌봄마을",
        "{r} 다문화 가족지원 거점",
        "{r} 장애인 자립생활 지원관",
        "{r} 아동 돌봄 야간 연장 사업",
    ],
}

# 분야별 총사업비 분포(억원). 원 대화의 평균 148억에 맞춰 조정한다.
BUDGET_RANGE = {
    "인프라": (60, 420),
    "교육": (25, 260),
    "안전": (15, 190),
    "환경": (20, 240),
    "복지": (10, 170),
}


def build_projects() -> list[dict]:
    rng = random.Random(SEED)
    counts = {"인프라": 108, "교육": 107, "안전": 104, "환경": 93, "복지": 88}
    # 원 세션 실측값을 그대로 재현한다 — 총 500건 중 완료 295건(59.0%), 평균 총사업비 148억원.
    done_total = 295
    rows: list[dict] = []
    serial = 0
    for field, n in counts.items():
        for _ in range(n):
            serial += 1
            region, _rate = REGIONS[rng.randrange(len(REGIONS))]
            lo, hi = BUDGET_RANGE[field]
            budget = rng.triangular(lo, hi, (lo + hi) / 2.4)
            jobs = "" if rng.random() < 0.02 else rng.randint(8, 240)
            satisfaction = "" if rng.random() < 0.04 else round(rng.uniform(62.0, 96.5), 1)
            rows.append(
                {
                    "사업ID": f"RB-{serial:04d}",
                    "사업명": rng.choice(NAME_TEMPLATES[field]).format(r=region),
                    "지역": region,
                    "사업분야": field,
                    "총사업비_억원": budget,
                    "착수연도": 0,
                    "완료여부": "",
                    "고용효과_명": jobs,
                    "주민만족도": satisfaction,
                }
            )

    # 총사업비 평균을 148억에 맞춘다(반올림 후 합계도 함께 맞춤).
    target_total = 148 * len(rows)
    scale = target_total / sum(r["총사업비_억원"] for r in rows)
    for r in rows:
        r["총사업비_억원"] = max(5, int(round(r["총사업비_억원"] * scale)))
    diff = target_total - sum(r["총사업비_억원"] for r in rows)
    step = 1 if diff > 0 else -1
    for i in range(abs(diff)):
        rows[i % len(rows)]["총사업비_억원"] += step

    # 완료/추진중과 착수연도를 정확히 295건 완료로 배정한다.
    order = list(range(len(rows)))
    rng.shuffle(order)
    done_idx = set(order[:done_total])
    for i, r in enumerate(rows):
        if i in done_idx:
            r["완료여부"] = "완료"
            r["착수연도"] = rng.choice([2021, 2021, 2022, 2022, 2022, 2023, 2023, 2023, 2024])
        else:
            r["완료여부"] = "추진중"
            r["착수연도"] = rng.choice([2023, 2024, 2024, 2024, 2025, 2025])
        r["사업ID"] = f"RB-{r['착수연도']}-{i + 1:04d}"

    rows.sort(key=lambda r: (r["지역"], r["사업ID"]))
    return rows


def build_region_rows(projects: list[dict]) -> list[dict]:
    rows = []
    for region, rate in REGIONS:
        mine = [p for p in projects if p["지역"] == region]
        rows.append(
            {
                "지역": region,
                "재정자립도": rate,
                "사업수": len(mine),
                "총사업비_억원": sum(p["총사업비_억원"] for p in mine),
            }
        )
    return rows


def write_csv(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def write_assets(projects: list[dict], region_rows: list[dict], news: list[dict]) -> None:
    done = sum(1 for p in projects if p["완료여부"] == "완료")
    payload = {
        "meta": {
            "dataset": "샘플(합성) 데이터",
            "generatedFor": "지역균형발전 사업검색 — 2026-07-27 Claude 세션 재구축",
            "projectCount": len(projects),
            "doneCount": done,
            "totalBudget": sum(p["총사업비_억원"] for p in projects),
            "avgBudget": round(sum(p["총사업비_억원"] for p in projects) / len(projects), 2),
            "regionCount": len(REGIONS),
            "fieldCount": len(FIELDS),
        },
        "regions": [
            {"name": r["지역"], "rate": r["재정자립도"], "projects": r["사업수"], "budget": r["총사업비_억원"]}
            for r in region_rows
        ],
        "projects": [
            {
                "id": p["사업ID"],
                "name": p["사업명"],
                "region": p["지역"],
                "field": p["사업분야"],
                "budget": p["총사업비_억원"],
                "year": p["착수연도"],
                "status": p["완료여부"],
                "jobs": p["고용효과_명"],
                "satisfaction": p["주민만족도"],
            }
            for p in projects
        ],
        "news": news,
    }
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    text = "/* 자동 생성 파일 — tools/build_data.py 를 실행해 만듭니다. 직접 고치지 마세요. */\n"
    text += "window.RB_DATA = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ASSETS_DIR / "data.js").write_text(text, encoding="utf-8")


def load_news() -> list[dict]:
    """assets/news-fallback.json 이 있으면 그대로 싣는다(없으면 빈 목록)."""
    p = ASSETS_DIR / "news-fallback.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return []


def main() -> int:
    ap = argparse.ArgumentParser(description="지역균형발전 샘플 데이터 생성")
    ap.add_argument("--check", action="store_true", help="생성 결과가 현재 파일과 같은지 확인")
    args = ap.parse_args()

    projects = build_projects()
    region_rows = build_region_rows(projects)
    news = load_news()

    if args.check:
        before = (ASSETS_DIR / "data.js").read_text(encoding="utf-8") if (ASSETS_DIR / "data.js").exists() else ""
        write_csv(DATA_DIR / "지역균형발전_사업.csv", projects)
        write_csv(DATA_DIR / "재정자립도_현황.csv", region_rows)
        write_assets(projects, region_rows, news)
        after = (ASSETS_DIR / "data.js").read_text(encoding="utf-8")
        print("data.js 변화:", "없음(동일)" if before == after else "있음(재생성됨)")
        return 0

    write_csv(DATA_DIR / "지역균형발전_사업.csv", projects)
    write_csv(DATA_DIR / "재정자립도_현황.csv", region_rows)
    write_assets(projects, region_rows, news)
    done = sum(1 for p in projects if p["완료여부"] == "완료")
    avg = sum(p["총사업비_억원"] for p in projects) / len(projects)
    print(f"사업 {len(projects)}건 · 완료 {done}건 · 평균 총사업비 {avg:.2f}억원")
    return 0


if __name__ == "__main__":
    sys.exit(main())
