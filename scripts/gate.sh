#!/usr/bin/env bash
# regional-balance-finder 품질 게이트: 테스트 → 데이터 멱등성 → 비밀키 스캔 → (선택) UI 100점
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== 1. 단위·계약 테스트"
python3 -m unittest discover -s tests -v

echo "== 2. 데이터 재생성 멱등성"
python3 tools/build_data.py --check

echo "== 3. 요약 계산 재현"
python3 tools/analyze.py --out /tmp >/dev/null && echo "analyze OK"

echo "== 4. 비밀키·개인정보 스캔"
python3 scripts/scan_secrets.py .

if [ -n "${UI_CRAFT:-}" ]; then
  echo "== 5. UI 크래프트 100점 감사"
  python3 "$UI_CRAFT/tests/verify_ui_craft.py" --file "$PWD/index.html" --strict
else
  echo "== 5. UI 감사 생략 (UI_CRAFT 미지정)"
fi

echo "GATE OK"
