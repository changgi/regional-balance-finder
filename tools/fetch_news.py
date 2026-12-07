#!/usr/bin/env python3
"""korea.kr 정책브리핑 최신 정책뉴스 10건을 받아 정적 스냅샷으로 저장한다.

배경(2026-07-27 원 세션 확인): 정책브리핑의 공식 RSS(`/rss/*.xml`)는 서비스가
중단되어 전부 404다. 그래서 배포본은 두 겹으로 대응한다.

1) Vercel 서버리스 `api/rss.js` 가 목록 페이지를 읽어 RSS 2.0 으로 재생성(30분 캐시)
2) 함수가 실패하거나 정적 호스팅(GitHub Pages)만 쓰는 경우 이 스크립트가 만든
   `assets/news-fallback.xml` / `assets/news-fallback.json` 스냅샷을 쓴다.

사용법: python3 tools/fetch_news.py [--limit 10]
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
LIST_URL = "https://www.korea.kr/news/policyNewsList.do"
VIEW_URL = "https://www.korea.kr/news/policyNewsView.do?newsId={}"
UA = "Mozilla/5.0 (compatible; regional-balance-finder/1.0; +https://github.com/changgi/regional-balance-finder)"


def fetch(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ko-KR,ko"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        raw = resp.read()
    for enc in ("utf-8", "euc-kr"):
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            continue
    return raw.decode("utf-8", "replace")


def strip_tags(text: str) -> str:
    text = re.sub(r"<[^>]+>", "", text)
    return html.unescape(re.sub(r"\s+", " ", text)).strip()


def parse_list(page: str, limit: int) -> list[dict]:
    starts = [m.start() for m in re.finditer(r'href="/news/policyNewsView\.do\?newsId=\d+"', page)]
    items: list[dict] = []
    seen: set[str] = set()
    for idx, start in enumerate(starts):
        end = starts[idx + 1] if idx + 1 < len(starts) else min(len(page), start + 6000)
        block = page[start:end]
        m = re.search(r"newsId=(\d+)", block)
        if not m:
            continue
        news_id = m.group(1)
        if news_id in seen:
            continue
        seen.add(news_id)
        title_m = re.search(r"<strong>(.*?)</strong>", block, re.S)
        sub_m = re.search(r'class="stitle">(.*?)</span>', block, re.S)
        lead_m = re.search(r'class="lead">(.*?)</span>', block, re.S)
        date_m = re.search(r"attaches/(20\d\d)\.(\d\d)/(\d\d)/", block) or re.search(
            r"(20\d\d)\.(\d\d)/(\d\d)", block
        )
        date = f"{date_m.group(1)}-{date_m.group(2)}-{date_m.group(3)}" if date_m else ""
        items.append(
            {
                "id": news_id,
                "title": strip_tags(title_m.group(1)) if title_m else f"정책뉴스 {news_id}",
                "subtitle": strip_tags(sub_m.group(1)) if sub_m else "",
                "summary": strip_tags(lead_m.group(1))[:220] if lead_m else "",
                "date": date,
                "link": VIEW_URL.format(news_id),
            }
        )
        if len(items) >= limit:
            break
    return items


def write_outputs(items: list[dict]) -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    collected = datetime.now(timezone(timedelta(hours=9))).isoformat(timespec="seconds")
    (ASSETS / "news-fallback.json").write_text(
        json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    body = []
    for it in items:
        pub = f"{it['date']}T09:00:00+09:00" if it["date"] else collected
        body.append(
            "    <item>\n"
            f"      <title>{escape(it['title'])}</title>\n"
            f"      <link>{escape(it['link'])}</link>\n"
            f"      <guid isPermaLink=\"false\">korea-policy-{it['id']}</guid>\n"
            f"      <pubDate>{pub}</pubDate>\n"
            f"      <description>{escape(it['summary'] or it['subtitle'])}</description>\n"
            "    </item>"
        )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0">\n'
        "  <channel>\n"
        "    <title>대한민국 정책브리핑 정책뉴스</title>\n"
        "    <link>https://www.korea.kr/news/policyNewsList.do</link>\n"
        "    <description>정책브리핑 공식 RSS 중단에 대응한 정적 스냅샷 피드</description>\n"
        f"    <lastBuildDate>{collected}</lastBuildDate>\n"
        + "\n".join(body)
        + "\n  </channel>\n</rss>\n"
    )
    (ASSETS / "news-fallback.xml").write_text(xml, encoding="utf-8")
    (ASSETS / "news-meta.json").write_text(
        json.dumps({"collectedAt": collected, "count": len(items), "source": LIST_URL}, ensure_ascii=False)
        + "\n",
        encoding="utf-8",
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--limit", type=int, default=10)
    args = ap.parse_args()
    try:
        page = fetch(LIST_URL)
    except Exception as exc:  # 네트워크가 막힌 환경에서는 기존 스냅샷을 유지한다.
        print(f"목록을 받지 못했습니다: {exc}", file=sys.stderr)
        print("기존 assets/news-fallback.xml 을 그대로 둡니다.", file=sys.stderr)
        return 1
    items = parse_list(page, args.limit)
    if len(items) < 5:
        print(f"항목이 {len(items)}건뿐이라 스냅샷을 갱신하지 않습니다.", file=sys.stderr)
        return 1
    write_outputs(items)
    print(f"{len(items)}건 저장 — 최신: {items[0]['date']} {items[0]['title'][:40]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
