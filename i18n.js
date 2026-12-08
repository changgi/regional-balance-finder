/*!
 * KO/EN bilingual switch — dictionary overlay, zero network requests.
 *
 *   <script src="i18n.js" data-theme="light" data-slot=".topbar__inner" defer></script>
 *
 * Reads ?lang=en · writes <html lang="en" data-lang="en"> so hub-nav.js follows.
 * The KO/EN control sits in the page header (data-slot) and falls back to a fixed pill.
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"0~100, 결측 가능": "0–100, may be missing",
"17개 시도": "one of 17 provinces",
"17개 시도 · 5개 분야": "17 provinces · 5 fields",
"2021~2025": "2021–2025",
"2026-07-27 Claude 세션에서 만든 ‘사업카드 검색·필터 페이지’를 요구사항 7항목 그대로 다시 세우고, 남은 코드를 문서화한 재구축판입니다.": "A rebuild of the “project-card search and filter page” made in a 2026-07-27 Claude session: the seven requirements were taken as given and the remaining code was documented.",
"5개 분야": "one of 5 fields",
"9개 열 · 500행 · utf-8-sig(엑셀 호환)": "9 columns · 500 rows · utf-8-sig (Excel-friendly)",
"CSV 올리기": "Upload CSV",
"Resident_satisfaction": "Satisfaction",
"© 2026 송창기 · MIT License · 코드와 재현 절차는 저장소에 있습니다.": "© 2026 Song Chang-gi · MIT License · code and reproduction steps are in the repository.",
"· 데이터 재생성:": "· rebuild the data:",
"— 표준 라이브러리만 씁니다. 결과는": "— standard library only. The results are",
"검색어는 사업명과 사업ID를 함께 봅니다. 분야 칩은 여러 개를 켤 수 있고, 완료 여부와 정렬을 겹쳐 쓰면 결과가 즉시 다시 계산됩니다.": "The search looks at project name and project ID together. Field chips can be stacked, and status and sort combine with them, recalculating results immediately.",
"검색으로 바로 가기": "Skip to search",
"결과 500건": "500 results",
"결측 가능": "may be missing",
"고용효과": "Jobs created",
"고용효과_명": "Jobs_created",
"교육": "Education",
"낮은 순": "Low to high",
"높은 순": "High to low",
"더 보기 (476건 남음)": "Show more (476 left)",
"데이터": "Data",
"데이터 고지": "Data notice",
"데이터 기준 2026-07-27 · 재구축 2026-12-08": "Data as of 2026-07-27 · rebuilt 2026-12-08",
"데이터·재현": "Data & reproduction",
"데이터와 재현": "Data and reproduction",
"두 CSV는 담당자 PC에서 갱신되는 원본을 그대로 받는 구조입니다. 아래에서 실제 파일을 올리면 이 브라우저 안에서만 다시 계산되고, 아무것도 서버로 보내지 않습니다.": "Both CSVs are read as the originals maintained on the officer's PC. Upload the real files below and the recalculation happens only in this browser — nothing is sent to a server.",
"두 열이면 충분합니다.": "two columns are enough.",
"를 그대로 올리면 됩니다. 머리글이 같으면 열 순서가 달라도 읽고, BOM·CP949 인코딩도 처리합니다. 재정자립도는": "Upload it as it is. As long as the headers match, column order can differ, and BOM or CP949 encoding is handled. For fiscal independence,",
"막대 하나가 시도 하나입니다. 막대를 누르면 그 지역 사업만 남고, 다시 누르면 풀립니다. 사업 분포와 재정 여건을 같은 화면에서 겹쳐 보려고 지역 버튼 줄을 따로 두지 않았습니다.": "One bar is one province. Click a bar and only that region's projects remain; click again to clear. The region buttons were left out on purpose so that project spread and fiscal capacity sit on the same screen.",
"명": " jobs",
"명령줄에서 같은 계산을 하려면": "To run the same calculation from the command line, use",
"바로 가기": "Shortcuts",
"복지": "Welfare",
"분포": "Distribution",
"분포 차트": "Distribution chart",
"사업": "Projects",
"사업 500건, 17개 시도 재정자립도, 5개 분야를 한 화면에서.": "500 projects, fiscal independence for 17 provinces and 5 fields, on one screen.",
"사업 검색": "Project search",
"사업 검색 결과에서 이어가기": "carry on from the search results",
"사업 상세": "Project detail",
"사업ID": "Project ID",
"사업명": "Project name",
"사업명 가나다 순": "Project name, A–Z",
"사업명·사업ID 검색": "Search project name or ID",
"사업명으로 찾거나, 재정자립도 막대를 눌러 지역을 좁히거나, 분야 칩을 겹쳐 고릅니다. 결과는 건수와 총사업비 합계로 바로 계산되고, 카드를 열면 고용효과·주민만족도·착수연도까지 이어집니다.": "Search by project name, narrow by region on the fiscal-independence bars, or stack field chips. Results recalculate at once as a count and a total budget, and opening a card carries on to jobs created, resident satisfaction and start year.",
"사업분야": "Field",
"샘플 데이터": "Sample data",
"샘플(합성) 데이터입니다.": "This is sample (synthetic) data.",
"샘플(합성) 데이터입니다. 원 세션의 CSV가 백업에 남아 있지 않아, 같은 스키마·같은 규모(500건·17개 시도·평균 148억원·완료 295건)로 재현했습니다. 실제 통계가 아니므로 정책 판단에 쓰지 말고, 아래 데이터에서 실제 CSV를 올려 쓰세요.": "<strong>This is sample (synthetic) data.</strong> The original session's CSV was not kept in any backup, so it was reproduced with the same schema and scale (500 projects, 17 provinces, KRW 14.8bn average, 295 completed). These are not real statistics — do not use them for policy decisions; upload your own CSV in the <a href=\"#data\">Data</a> section below.",
"샘플로 되돌리기": "Back to the sample",
"설명": "Description",
"소식": "News",
"시도 + 사업 뼈대": "province + project type",
"시도 단순평균(샘플)": "simple mean of provinces (sample)",
"시도 재정자립도(%)": "Provincial fiscal independence (%)",
"실제 CSV로 바꿔 보기": "Swap in your own CSV",
"안전": "Safety",
"에서 실제 CSV를 올려 쓰세요.": "and upload the real CSV there.",
"연도-일련번호": "year-serial",
"예": "Example",
"완료": "Completed",
"완료 · 추진중": "completed · in progress",
"완료 사업": "Completed",
"완료 여부": "Status",
"완료여부": "Status",
"완료율 59.0%": "Completion 59.0%",
"원 세션의 CSV가 백업에 남아 있지 않아, 같은 스키마·같은 규모(500건·17개 시도·평균 148억원·완료 295건)로 재현했습니다. 실제 통계가 아니므로 정책 판단에 쓰지 말고, 아래 데이터에서 실제 CSV를 올려 쓰세요.": "The original session's CSV was not kept in any backup, so it was reproduced with the same schema and scale (500 projects, 17 provinces, KRW 14.8bn average, 295 completed). These are not real statistics — do not use them for policy decisions; upload your own CSV in the Data section below.",
"원 세션의 CSV는 백업에 남아 있지 않아 같은 규모로 재현했습니다.": "The original session's CSV was not kept, so they were reproduced at the same scale.",
"이 분야 사업만 보기": "Only projects in this field",
"이 지역 사업만 보기": "Only projects in this region",
"이며 실제 행정 데이터가 아닙니다. 원 세션의 CSV는 백업에 남아 있지 않아 같은 규모로 재현했습니다.": "and not real administrative data. The original session's CSV was not kept, so they were reproduced at the same scale.",
"인프라": "Infrastructure",
"재정자립도": "Fiscal independence",
"재정자립도 필터": "Fiscal independence filter",
"재정자립도로 지역 고르기": "Pick a region by fiscal independence",
"재정자립도와 총사업비의 분포": "Fiscal independence against total budget",
"저장소 ↗": "Repository ↗",
"전국 17개 시도 · 단위 %(샘플) · 지역 미선택": "All 17 provinces · unit % (sample) · no region selected",
"전체": "All",
"점 하나가 사업 하나입니다. 가로축은 그 사업이 속한 시도의 재정자립도, 세로축은 총사업비(억원)입니다. 점에 마우스를 올리면 사업명이 뜨고, 누르면 상세가 열립니다.": "One dot is one project. The horizontal axis is the fiscal independence of its province, the vertical axis its total budget. Hover a dot for the project name, click to open the detail.",
"점이 위로 갈수록 사업비가 큽니다. 같은 지역의 점은 세로줄로 모여 보이도록 조금씩 흔들어 그렸습니다.": "The higher the dot, the bigger the budget. Dots from the same region are given a small jitter so they read as a column.",
"정렬": "Sort",
"정수, 억원": "integer, KRW 100m",
"정적 스냅샷 · 2026-12-08 07:30 수집": "Static snapshot · collected 2026-12-08 07:30",
"정적 호스팅(GitHub Pages)과 Vercel prebuilt 배포를 함께 씁니다.": "It ships on static hosting (GitHub Pages) and a Vercel prebuilt deployment side by side.",
"정책 소식": "Policy news",
"정책 소식 스냅샷 갱신:": "Refresh the news snapshot:",
"정책 소식은 대한민국 정책브리핑 공개 목록에서 가져옵니다.": "Policy news comes from the public Korea Policy Briefing list.",
"정책브리핑": "Korea Policy Briefing",
"정책브리핑 최신 소식": "Latest from Korea Policy Briefing",
"정책브리핑에서 보기 ↗": "Open Korea Policy Briefing ↗",
"정책브리핑의 공식 RSS는 2026년 들어 서비스가 중단됐습니다(전 주소 404). 그래서 배포본은 서버리스 함수가 목록을 읽어 RSS 2.0으로 다시 만들고, 실패하면 정적 스냅샷을 씁니다.": "Korea Policy Briefing's official RSS stopped in 2026 (the old address returns 404). The deployed build therefore has a serverless function read the list and republish it as RSS 2.0, falling back to a static snapshot.",
"조건 초기화": "Reset filters",
"주민만족도": "Satisfaction",
"주민만족도 높은 순": "Satisfaction, high to low",
"지역": "Region",
"지역 선택 해제": "Clear region",
"지역균형발전 사업검색": "Regional Development",
"지역균형발전 사업검색 2026-07-27 Claude 세션에서 만든 ‘사업카드 검색·필터 페이지’를 요구사항 7항목 그대로 다시 세우고, 남은 코드를 문서화한 재구축판입니다.": "A rebuild of the “project-card search and filter page” made in a 2026-07-27 Claude session: the seven requirements were taken as given and the remaining code was documented.",
"지역균형발전_사업.csv": "Project CSV (지역균형발전_사업.csv)",
"지역균형발전_사업.csv를 그대로 올리면 됩니다. 머리글이 같으면 열 순서가 달라도 읽고, BOM·CP949 인코딩도 처리합니다. 재정자립도는 지역, 재정자립도 두 열이면 충분합니다.": "<code>지역균형발전_사업.csv</code> can be uploaded as it is. As long as the headers match, column order can differ, and BOM or CP949 encoding is handled. For fiscal independence, the <code>지역, 재정자립도</code> columns are enough.",
"착수연도": "Start year",
"착수연도 오래된 순": "Start year, oldest first",
"착수연도 최신 순": "Start year, newest first",
"총사업비": "Budget",
"총사업비 74,000억원": "Total budget KRW 7.4tn",
"총사업비 낮은 순": "Budget, low to high",
"총사업비 높은 순": "Budget, high to low",
"총사업비 합계": "Total budget",
"총사업비 합계 74,000억원 · 완료 295건": "Total budget KRW 7.4tn · 295 completed",
"총사업비(억원)": "Total budget (KRW 100m)",
"총사업비_억원": "Budget_100m_KRW",
"추진중": "In progress",
"출처: 대한민국 정책브리핑 정책뉴스 · 정적 스냅샷": "Source: Korea Policy Briefing policy news · static snapshot",
"컬럼": "Column",
"컬럼 정의": "Column definitions",
"평균 148억원": "KRW 14.8bn average",
"평균 재정자립도": "Average fiscal independence",
"합성 샘플": "synthetic samples",
"행정안전부 균형발전정책과 · 업무 도구 재구축판": "Ministry of the Interior and Safety · Balanced Development Division · rebuilt work tool",
"화면의 사업·재정 수치는": "The project and fiscal figures on screen are",
"화면의 사업·재정 수치는 합성 샘플이며 실제 행정 데이터가 아닙니다. 원 세션의 CSV는 백업에 남아 있지 않아 같은 규모로 재현했습니다.": "The project and fiscal figures on screen are <strong>synthetic samples</strong> and not real administrative data. The original session's CSV was not kept, so they were reproduced at the same scale.",
"환경": "Environment",
"🏚️ 같은 지역 미분양 분석 ↗": "🏚️ Unsold homes in this region ↗",
"📈 수요·탄력성 곡면 ↗": "📈 Demand & elasticity surface ↗",
"🔗 이어서": "🔗 Continue"
};
  var RULES = [["이어받은 질의 “([^”]*)”", "g", "Carried query “$1”"], ["지금 “([^”]*)”", "g", "now “$1”"], ["“([^”]*)”로 사업을 좁혔습니다 — 같은 지역으로 미분양 분석에 넘길 수 있습니다\\.", "g", "Narrowed the projects to “$1” — you can pass the same region on to the unsold-housing analysis."], ["강원", "g", "Gangwon"], ["경남", "g", "Gyeongnam"], ["경북", "g", "Gyeongbuk"], ["경기", "g", "Gyeonggi"], ["광주", "g", "Gwangju"], ["대구", "g", "Daegu"], ["대전", "g", "Daejeon"], ["부산", "g", "Busan"], ["서울", "g", "Seoul"], ["세종", "g", "Sejong"], ["울산", "g", "Ulsan"], ["인천", "g", "Incheon"], ["전남", "g", "Jeonnam"], ["전북", "g", "Jeonbuk"], ["제주", "g", "Jeju"], ["충남", "g", "Chungnam"], ["충북", "g", "Chungbuk"], ["직업훈련 연계 캠퍼스", "g", "vocational training campus"], ["급경사지 붕괴위험 정비", "g", "steep-slope collapse-risk works"], ["생활SOC 복합화 사업", "g", "community SOC complex"], ["자원순환센터 현대화", "g", "recycling centre modernisation"], ["권역 순환 교통망 조성", "g", "regional ring transit network"], ["소방 골목길 출동로 개선", "g", "fire-lane access improvements"], ["하천 생태축 복원", "g", "river ecological corridor restoration"], ["스마트 모빌리티 거점 구축", "g", "smart mobility hub"], ["고령친화 돌봄마을", "g", "age-friendly care village"], ["청소년 창의인재센터", "g", "youth creative talent centre"], ["폭염 저감 쉼터 조성", "g", "heat-relief shelters"], ["재난안전 통합상황실", "g", "integrated disaster-safety control room"], ["도시재생 앵커시설 조성", "g", "urban-renewal anchor facility"], ["지역대학 상생협력 사업", "g", "regional university partnership"], ["평생학습 통합플랫폼", "g", "lifelong-learning platform"], ["다문화 가족지원 거점", "g", "multicultural family support hub"], ["노후 상수도 정비", "g", "ageing water-main renewal"], ["늘봄학교 거점센터 조성", "g", "all-day school hub"], ["친환경 에너지 자립마을", "g", "green energy self-reliant village"], ["탄소중립 그린인프라", "g", "carbon-neutral green infrastructure"], ["미세먼지 저감 숲 조성", "g", "fine-dust reduction woodland"], ["물류 공동화 센터 건립", "g", "shared logistics centre"], ["특성화고 실습장 현대화", "g", "vocational school workshop upgrade"], ["노후 교량 보강 사업", "g", "ageing bridge strengthening"], ["장애인 자립생활 지원관", "g", "independent-living centre for disabled people"], ["청년 주거 지원 거점", "g", "youth housing support hub"], ["아동 돌봄 야간 연장 사업", "g", "extended evening child care"], ["공공 돌봄 통합센터", "g", "public care one-stop centre"], ["지하공동구 안전진단", "g", "underground utility tunnel safety audit"], ["농촌 용수 재이용 시설", "g", "rural water reuse facility"], ["([\\d,.]+)억원", "g", "", "eok"], ["([\\d,.]+)점", "g", "$1 pts"], ["([\\d,]+)건", "g", "$1 projects"], ["([\\d,]+)개 시도", "g", "$1 provinces"], ["([\\d,]+)개 열", "g", "$1 columns"], ["([\\d,]+)행", "g", "$1 rows"]];
  var TITLE_EN = "Regional Balanced Development Project Finder | 500 projects and 17 provinces on one screen";
  var META_EN = {"description": "Search 500 regional balanced development projects by name, region and field, alongside fiscal independence and total budgets for all 17 provinces. A rebuilt version of the Ministry of the Interior and Safety's balanced-development workflow.", "og:title": "Regional Balanced Development Project Finder", "og:description": "500 projects · fiscal independence for 17 provinces · field filters. Find regional development projects on one screen.", "twitter:title": "Regional Balanced Development Project Finder", "twitter:description": "500 projects · fiscal independence for 17 provinces · field filters. Find regional development projects on one screen."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var theme = ds.theme || 'light';
  var slotSel = ds.slot || '';

  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  /* ── 접속 환경 자동 언어 (2026-12-08) ──────────────────────────────────────
     우선순위: ① ?lang=ko|en  ② KO|EN 을 직접 눌러 저장한 localStorage  ③ 자동 판별.
     시간대가 Asia/Seoul 이거나 브라우저 언어가 ko* 이면 한국어, 그 외(해외 시간대 +
     비한국어 브라우저)면 영어. 외부 네트워크 요청 없음 — Intl·localStorage 만 쓴다. */
  var LKEY = 'ls-lang:' + (location.pathname.split('/')[1] || 'root');
  var qLang = '', savedLang = '';
  try { qLang = String((params && params.get('lang')) || '').toLowerCase(); } catch (e) { qLang = ''; }
  try { savedLang = String(localStorage.getItem(LKEY) || '').toLowerCase(); } catch (e) { savedLang = ''; }

  function autoLang() {
    try {
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nl = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nl.indexOf('ko') === 0) return 'ko';
    } catch (e) { /* noop */ }
    return 'en';
  }

  var LANG = (qLang === 'ko' || qLang === 'en') ? qLang
           : (savedLang === 'ko' || savedLang === 'en') ? savedLang
           : autoLang();
  var isEN = LANG === 'en';

  /* 자동으로 정한 언어도 주소에 반영한다 — 일부 앱 스크립트가 ?lang= 을 직접 읽어
     데이터 라벨·영문 스냅샷을 고르기 때문(예: regional-balance-finder·semi-dashboard).
     방문 기록을 늘리지 않도록 replaceState 로만 바꾼다. */
  if (!qLang) {
    try {
      var u0 = new URL(location.href);
      u0.searchParams.set('lang', LANG);
      history.replaceState(null, '', u0.pathname + (u0.search || '') + u0.hash);
    } catch (e) { /* noop */ }
  }

  /* KO|EN 을 직접 누르면 그 선택을 저장한다 — 해외에서도 한국어로 고정되고 다음 방문에도 유지된다 */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('.ls a[lang], #lang-switch a[lang]') : null;
    if (!a) return;
    var v = String(a.getAttribute('hreflang') || a.getAttribute('lang') || '').toLowerCase();
    if (v !== 'ko' && v !== 'en') return;
    try { localStorage.setItem(LKEY, v); } catch (e) { /* noop */ }
  }, true);

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Interactive or media descendants are never replaced unless the EN edition carries
     its own <a> markup, so links, buttons, images and players keep working. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  function applyAll() {
    applyBlocks(document.body);
    applyTextNodes(document.body);
    applyAttrs(document.body);
    setMeta();
    document.documentElement.lang = 'en';
    document.documentElement.setAttribute('data-lang', 'en');
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.30);--ls-hover:rgba(255,255,255,.12);--ls-on:rgba(255,255,255,.18)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 좁은 화면: 헤더 흐름에서 빠져 왼쪽 아래에 떠 있는다 (사이트 내비가 세로로 접히지 않게).
       backdrop-filter 가 걸린 헤더 안에서는 position:fixed 의 기준이 헤더가 되므로 body 로 옮겨 단다. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:12px;z-index:2147483000;--ls-ink:#f8fafc;' +
    '--ls-line:rgba(255,255,255,.30);--ls-hover:rgba(255,255,255,.14);--ls-on:rgba(255,255,255,.20);' +
    'background:rgba(18,22,30,.86);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed{position:fixed;left:12px;bottom:12px;z-index:2147483000;background:rgba(18,22,30,.82);' +
    'color:#f8fafc;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.9);color:#0f172a}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(lang) {
    var u;
    try { u = new URL(location.href); } catch (e) { return lang === 'en' ? '?lang=en' : '?'; }
    /* KO 도 ?lang=ko 로 남긴다 — 해외 접속자가 링크를 복사·북마크해도 한국어로 고정된다 */
    u.searchParams.set('lang', lang === 'en' ? 'en' : 'ko');
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' hreflang="' + (isEN ? 'ko' : 'en') + '" aria-label="' + (isEN ? '한국어로 보기' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    function place() {
      if (!host) { box.id = 'ls-fixed'; box.setAttribute('data-placed', 'float'); document.body.appendChild(box); return; }
      var float = narrow();
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
