---
name: regional-balance-finder
description: "지역균형발전 사업검색(regional-balance-finder)을 이어서 고칠 때의 절차 — CSV 스키마와 화면 데이터(assets/data.js) 재생성, 정책브리핑 RSS 스냅샷 갱신, 필터·차트 동작 검증, 배포 전 게이트. 사업 카드·재정자립도 막대·분포 차트·CSV 업로드를 손볼 때 읽는다."
---

# 지역균형발전 사업검색 유지보수 스킬

## 언제 쓰나

- 실제 사업 CSV로 바꾸거나 데이터를 갱신할 때
- 필터(지역·분야·완료 여부)·정렬·차트를 고칠 때
- 정책브리핑 소식을 갱신하거나 서버리스 피드 동작을 확인할 때
- 배포 전 품질 게이트를 돌릴 때

## 지키는 것

1. **샘플 데이터임을 화면에서 지우지 않는다.** 원 CSV가 없어 합성 데이터이며, 배지·고지·푸터가 그 역할을 한다. 실제 데이터를 넣었을 때만 문구를 바꾼다.
2. **원 세션의 실측값을 기준선으로 둔다** — 500건 · 완료 295 · 평균 148억 · 분야 108/107/104/93/88. 이 숫자가 바뀌면 테스트가 먼저 깨진다.
3. **정책브리핑 공식 RSS는 죽어 있다.** `/rss/*.xml`은 404다. 스냅샷(`assets/news-fallback.xml`)을 쓰고, 함수 배포 시에만 `?live=1`로 실시간 수집을 켠다.
4. **필터 상태는 URL로 공유되지 않는다**(의도). 공유가 필요하면 `history.replaceState`로 쿼리를 붙이는 기능을 따로 설계한다.

## 절차

### 1) 데이터 갱신

```bash
# data/*.csv 를 새 파일로 교체한 뒤
python3 tools/build_data.py --check   # assets/data.js 재생성 결과 비교
python3 tools/analyze.py              # 결과_요약.csv · 결과_요약.json
python3 -m unittest discover -s tests -v   # 21건
```

CSV는 `utf-8-sig`(엑셀 호환) 또는 CP949 모두 읽는다. 컬럼은 `사업ID, 사업명, 지역, 사업분야, 총사업비_억원, 착수연도, 완료여부, 고용효과_명, 주민만족도`.

### 2) 소식 갱신

```bash
python3 tools/fetch_news.py           # 목록 페이지 → assets/news-fallback.xml/json + news-meta.json
```

실패하면 기존 스냅샷을 그대로 둔다(스크립트가 종료코드 1로 알린다). 화면에는 수집 시각이 함께 표시된다.

### 3) 배포 전 게이트

```bash
bash scripts/gate.sh
UI_CRAFT=/path/to/ui-craft-harness bash scripts/gate.sh   # UI 100점까지
```

### 4) 브라우저 확인

```bash
python3 -m http.server 8000   # file:// 은 XML fetch 가 막혀 서버로 연다
```

- 재정자립도 막대를 누르면 그 지역만 남고, 다시 누르면 풀리는가
- 분야 칩 2개를 겹쳐 켜면 두 분야가 함께 나오는가
- ‘조건 초기화’가 검색어·지역·분야·완료 여부를 모두 되돌리는가
- 카드를 누르면 대화상자가 열리고 Esc·바깥 클릭으로 닫히는가
- CSV를 올리면 결과 건수·합계가 즉시 다시 계산되는가(브라우저 밖으로 전송 없음)
- 390px 폭에서 가로 스크롤이 없는가

## 함정

- `<section id="scatter">`와 `<svg id="scatter">`처럼 **id가 겹치면** `getElementById`가 먼저 나온 요소를 돌려줘 차트가 사라진다. 이 저장소는 `#distribution`(섹션) / `#scatter`(SVG)로 나눠 두었다.
- 재정자립도 막대는 값이 0인 지역도 그린다. 0으로 나누지 않도록 `max`에 `1`을 더해 계산한다.
- 카드뉴스 이미지는 원본이 없다. 이미지를 넣으면 `<img>`에 `width`·`height`·`alt`를 반드시 함께 넣어야 UI 감사 E3(CLS)를 통과한다.
- Vercel prebuilt 정적 배포에는 `api/rss.js`가 없다. 함수를 기대하는 문구를 넣지 말 것.
