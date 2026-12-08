/* 지역균형발전 사업검색 — 화면 동작
   외부 라이브러리 없음. 데이터는 assets/data.js(window.RB_DATA) 또는 업로드한 CSV. */
(function () {
  "use strict";

  var FIELD_ORDER = ["인프라", "교육", "안전", "환경", "복지"];
  var FIELD_CLASS = {
    인프라: "infra",
    교육: "edu",
    안전: "safe",
    환경: "env",
    복지: "care",
  };
  var FIELD_EN = {
    인프라: "Infrastructure",
    교육: "Education",
    안전: "Safety",
    환경: "Environment",
    복지: "Welfare",
  };
  var PAGE_SIZE = 24;

  var state = {
    projects: [],
    regions: [],
    meta: {},
    news: [],
    q: "",
    region: null,
    fields: new Set(),
    status: "all",
    sort: "budget-desc",
    page: 1,
    rateSort: "desc",
    usingUpload: false,
  };

  var el = {};
  var nf = new Intl.NumberFormat("ko-KR");

  function $(id) {
    return document.getElementById(id);
  }

  function fmt(n) {
    return nf.format(n);
  }

  /* ?lang=en — English labels, units and currency are written where the numbers
     are made, so the English page does not depend on a later text overlay. */
  var EN = (function () {
    try {
      return (new URLSearchParams(location.search).get("lang") || "").toLowerCase() === "en";
    } catch (e) { return false; }
  })();
  function L(ko, en) { return EN ? en : ko; }
  function krw(v) {
    var n = Number(v) || 0, x, u, d;
    if (n >= 10000) { x = n / 10000; u = "tn"; }
    else if (n >= 10) { x = n / 10; u = "bn"; }
    else { x = n * 100; u = "m"; }
    d = x >= 100 ? 0 : 1;
    return "KRW " + x.toFixed(d).replace(/\.0$/, "") + u;
  }
  function budget(v) { return EN ? krw(v) : fmt(v) + "억원"; }

  function fieldClass(field) {
    return "pill pill--" + (FIELD_CLASS[field] || "region");
  }

  /* ── 초기 데이터 ─────────────────────────────────────── */
  function loadDefaultData() {
    var raw = window.RB_DATA;
    if (!raw) {
      throw new Error("데이터 파일(assets/data.js)을 읽지 못했습니다.");
    }
    state.projects = raw.projects.map(normalize);
    state.regions = raw.regions.slice();
    state.meta = raw.meta;
    state.news = raw.news || [];
  }

  function normalize(p) {
    return {
      id: String(p.id || ""),
      name: String(p.name || ""),
      region: String(p.region || ""),
      field: String(p.field || ""),
      budget: Number(p.budget) || 0,
      year: Number(p.year) || 0,
      status: p.status === "완료" ? "완료" : "추진중",
      jobs: p.jobs === "" || p.jobs === null || p.jobs === undefined ? null : Number(p.jobs),
      satisfaction:
        p.satisfaction === "" || p.satisfaction === null || p.satisfaction === undefined
          ? null
          : Number(p.satisfaction),
    };
  }

  /* ── KPI ─────────────────────────────────────────────── */
  function renderKpi() {
    var done = state.projects.filter(function (p) {
      return p.status === "완료";
    });
    var totalBudget = state.projects.reduce(function (s, p) {
      return s + p.budget;
    }, 0);
    var avg = state.projects.length ? Math.round(totalBudget / state.projects.length) : 0;
    var rates = state.regions.map(function (r) {
      return r.rate;
    });
    var avgRate = rates.length
      ? (rates.reduce(function (a, b) {
          return a + b;
        }, 0) /
          rates.length)
      : 0;

    var cells = [
      {
        label: L("사업", "Projects"),
        value: fmt(state.projects.length),
        unit: L("건", "projects"),
        note: L("17개 시도 · 5개 분야", "17 provinces · 5 fields"),
      },
      {
        label: L("완료 사업", "Completed"),
        value: fmt(done.length),
        unit: L("건", "projects"),
        note:
          state.projects.length
            ? L("완료율 ", "Completion ") + ((done.length / state.projects.length) * 100).toFixed(1) + "%"
            : "—",
      },
      {
        label: L("총사업비 합계", "Total budget"),
        value: EN ? krw(totalBudget) : fmt(totalBudget),
        unit: EN ? "" : "억원",
        note: L("평균 " + fmt(avg) + "억원", krw(avg) + " average"),
      },
      {
        label: L("평균 재정자립도", "Average fiscal independence"),
        value: avgRate.toFixed(1),
        unit: "%",
        note: L("시도 단순평균(샘플)", "simple mean of provinces (sample)"),
      },
    ];

    el.kpi.textContent = "";
    cells.forEach(function (c) {
      var cell = document.createElement("div");
      cell.className = "kpi__cell";
      var label = document.createElement("span");
      label.className = "kpi__label";
      label.textContent = c.label;
      var value = document.createElement("span");
      value.className = "kpi__value";
      value.textContent = c.value;
      var unit = document.createElement("span");
      unit.className = "kpi__unit";
      unit.textContent = c.unit;
      value.appendChild(unit);
      var note = document.createElement("span");
      note.className = "kpi__note";
      note.textContent = c.note;
      cell.append(label, value, note);
      el.kpi.appendChild(cell);
    });
  }

  /* ── 재정자립도 막대 ─────────────────────────────────── */
  function renderRateChart() {
    var max = Math.max.apply(
      null,
      state.regions.map(function (r) {
        return r.rate;
      }).concat([1])
    );
    var rows = state.regions.slice().sort(function (a, b) {
      return state.rateSort === "desc" ? b.rate - a.rate : a.rate - b.rate;
    });

    el.rateChart.textContent = "";
    rows.forEach(function (r) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rate-bar";
      btn.dataset.region = r.name;
      btn.setAttribute("aria-pressed", state.region === r.name ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        r.name + " 재정자립도 " + r.rate + "%, 사업 " + r.projects + "건. 누르면 이 지역만 봅니다."
      );

      var value = document.createElement("span");
      value.className = "rate-bar__value";
      value.textContent = r.rate.toFixed(1);

      var col = document.createElement("span");
      col.className = "rate-bar__col";
      col.setAttribute("aria-hidden", "true");
      var fill = document.createElement("span");
      fill.className = "rate-bar__fill";
      fill.style.setProperty("--fill", (Math.max(6, (r.rate / max) * 100) / 100).toFixed(4));
      col.appendChild(fill);

      var name = document.createElement("span");
      name.className = "rate-bar__name";
      name.textContent = r.name;

      btn.append(value, col, name);
      btn.addEventListener("click", function () {
        state.region = state.region === r.name ? null : r.name;
        state.page = 1;
        renderAll();
        el.rateChart.querySelector('[data-region="' + CSS.escape(r.name) + '"]').focus();
      });
      el.rateChart.appendChild(btn);
    });

    el.rateFootText.textContent =
      "전국 " +
      state.regions.length +
      "개 시도 · 단위 %(샘플) · " +
      (state.region ? state.region + " 선택됨" : "지역 미선택");
    el.rateReset.disabled = !state.region;
  }

  /* ── 분야 칩 ─────────────────────────────────────────── */
  function renderChips() {
    el.chips.textContent = "";
    FIELD_ORDER.forEach(function (field) {
      var count = state.projects.filter(function (p) {
        return p.field === field;
      }).length;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip";
      btn.setAttribute("aria-pressed", state.fields.has(field) ? "true" : "false");
      btn.dataset.field = field;

      var dot = document.createElement("span");
      dot.className = "chip__dot";
      dot.style.background = "var(--field-" + FIELD_CLASS[field] + ")";
      dot.setAttribute("aria-hidden", "true");

      var label = document.createElement("span");
      label.textContent = field;

      var cnt = document.createElement("span");
      cnt.className = "chip__count";
      cnt.textContent = fmt(count);

      btn.append(dot, label, cnt);
      btn.addEventListener("click", function () {
        if (state.fields.has(field)) {
          state.fields.delete(field);
        } else {
          state.fields.add(field);
        }
        state.page = 1;
        renderAll();
      });
      el.chips.appendChild(btn);
    });
  }

  /* ── 필터·정렬 ───────────────────────────────────────── */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = state.projects.filter(function (p) {
      if (state.region && p.region !== state.region) return false;
      if (state.fields.size && !state.fields.has(p.field)) return false;
      if (state.status !== "all" && p.status !== state.status) return false;
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.id.toLowerCase().indexOf(q) === -1) {
        return false;
      }
      return true;
    });

    var cmp = {
      "budget-desc": function (a, b) {
        return b.budget - a.budget || a.name.localeCompare(b.name, "ko");
      },
      "budget-asc": function (a, b) {
        return a.budget - b.budget || a.name.localeCompare(b.name, "ko");
      },
      "year-desc": function (a, b) {
        return b.year - a.year || b.budget - a.budget;
      },
      "year-asc": function (a, b) {
        return a.year - b.year || b.budget - a.budget;
      },
      "name-asc": function (a, b) {
        return a.name.localeCompare(b.name, "ko");
      },
      "satisfaction-desc": function (a, b) {
        return (b.satisfaction || -1) - (a.satisfaction || -1);
      },
    }[state.sort];

    return list.sort(cmp);
  }

  function renderResults() {
    var list = filtered();
    var shown = list.slice(0, state.page * PAGE_SIZE);
    var budget = list.reduce(function (s, p) {
      return s + p.budget;
    }, 0);
    var done = list.filter(function (p) {
      return p.status === "완료";
    }).length;

    el.count.textContent = "";
    var strong = document.createElement("b");
    strong.textContent = fmt(list.length);
    if (EN) el.count.append(strong, " results");
    else el.count.append("결과 ", strong, "건");
    el.meta.textContent =
      list.length &&
        L(
          "총사업비 합계 " + fmt(budget) + "억원 · 완료 " + fmt(done) + "건",
          "Total budget " + krw(budget) + " · " + fmt(done) + " completed"
        );

    el.tags.textContent = "";
    if (state.region) {
      el.tags.appendChild(tag(state.region, function () {
        state.region = null;
        state.page = 1;
        renderAll();
      }));
    }
    state.fields.forEach(function (f) {
      el.tags.appendChild(tag(f, function () {
        state.fields.delete(f);
        state.page = 1;
        renderAll();
      }));
    });
    if (state.status !== "all") {
      el.tags.appendChild(tag(state.status, function () {
        state.status = "all";
        state.page = 1;
        renderAll();
        syncStatusButtons();
      }));
    }
    if (state.q.trim()) {
      el.tags.appendChild(tag("‘" + state.q.trim() + "’", function () {
        state.q = "";
        el.q.value = "";
        state.page = 1;
        renderAll();
      }));
    }

    el.cards.textContent = "";
    if (!list.length) {
      var empty = document.createElement("li");
      empty.className = "empty";
      var t = document.createElement("strong");
      t.textContent = "조건에 맞는 사업이 없습니다.";
      var d = document.createElement("p");
      d.textContent = "지역·분야·완료 여부를 하나씩 풀어 보거나 검색어를 짧게 바꿔 보세요.";
      d.style.margin = "0";
      empty.append(t, d);
      el.cards.appendChild(empty);
      el.moreWrap.hidden = true;
      return;
    }

    shown.forEach(function (p) {
      el.cards.appendChild(card(p));
    });

    var remaining = list.length - shown.length;
    el.moreWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      el.more.textContent = L("더 보기 (" + fmt(remaining) + "건 남음)", "Show more (" + fmt(remaining) + " left)");
    }
  }

  function tag(label, onRemove) {
    var wrap = document.createElement("span");
    wrap.className = "tag";
    var text = document.createElement("span");
    text.textContent = label;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "✕";
    btn.setAttribute("aria-label", label + " 필터 해제");
    btn.addEventListener("click", onRemove);
    wrap.append(text, btn);
    return wrap;
  }

  function card(p) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card";
    btn.setAttribute("aria-label", p.name + " 상세 보기");

    var top = document.createElement("div");
    top.className = "card__top";
    var fp = document.createElement("span");
    fp.className = fieldClass(p.field);
    fp.textContent = p.field;
    var rp = document.createElement("span");
    rp.className = "pill pill--region";
    rp.textContent = p.region;
    var sp = document.createElement("span");
    sp.className = "pill " + (p.status === "완료" ? "pill--done" : "pill--ongoing");
    sp.textContent = p.status;
    top.append(fp, rp, sp);

    var name = document.createElement("p");
    name.className = "card__name";
    name.textContent = p.name;

    var id = document.createElement("span");
    id.className = "card__id";
    id.textContent = p.id;

    var metrics = document.createElement("div");
    metrics.className = "card__metrics";
    metrics.append(
      metric(L("총사업비", "Budget"), EN ? krw(p.budget) : fmt(p.budget), EN ? "" : "억원", true),
      metric(L("착수연도", "Start year"), String(p.year), "", false),
      metric(
        L("주민만족도", "Satisfaction"),
        p.satisfaction === null ? "—" : p.satisfaction.toFixed(1),
        p.satisfaction === null ? "" : L("점", "pts"),
        false
      )
    );

    btn.append(top, name, id, metrics);
    btn.addEventListener("click", function () {
      openDetail(p);
    });
    li.appendChild(btn);
    return li;
  }

  function metric(label, value, unit, main) {
    var box = document.createElement("div");
    box.className = "metric" + (main ? " metric--main" : "");
    var l = document.createElement("span");
    l.className = "metric__label";
    l.textContent = label;
    var v = document.createElement("span");
    v.className = "metric__value";
    v.textContent = value;
    if (unit) {
      var u = document.createElement("span");
      u.textContent = unit;
      v.appendChild(u);
    }
    box.append(l, v);
    return box;
  }

  /* ── 상세 대화상자 ───────────────────────────────────── */
  var current = null;

  function openDetail(p) {
    current = p;
    el.detailId.textContent = p.id;
    el.detailTitle.textContent = p.name;
    var na = L("미기재", "not recorded");
    var rows = [
      [L("지역", "Region"), p.region],
      [L("사업분야", "Field"), p.field],
      [L("총사업비", "Total budget"), budget(p.budget)],
      [L("착수연도", "Start year"), L(p.year + "년", String(p.year))],
      [L("완료여부", "Status"), p.status],
      [L("고용효과", "Jobs created"), p.jobs === null ? na : L(fmt(p.jobs) + "명", fmt(p.jobs) + " jobs")],
      [
        L("주민만족도", "Resident satisfaction"),
        p.satisfaction === null ? na : p.satisfaction.toFixed(1) + L("점", " pts"),
      ],
      [
        L("집행 밀도", "Cost per job"),
        p.budget && p.jobs
          ? L(
              (p.budget / Math.max(p.jobs, 1)).toFixed(2) + "억원/명",
              krw(p.budget / Math.max(p.jobs, 1)) + " per job"
            )
          : "—",
      ],
    ];
    el.detailDl.textContent = "";
    rows.forEach(function (r) {
      var dt = document.createElement("dt");
      dt.textContent = r[0];
      var dd = document.createElement("dd");
      dd.textContent = r[1];
      el.detailDl.append(dt, dd);
    });
    if (typeof el.detail.showModal === "function") {
      el.detail.showModal();
    } else {
      el.detail.setAttribute("open", "");
    }
    el.detailClose.focus();
  }

  function closeDetail() {
    if (el.detail.open) el.detail.close();
  }

  /* ── 산점도 ──────────────────────────────────────────── */
  function renderScatter() {
    var svg = el.scatter;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var NS = "http://www.w3.org/2000/svg";
    var W = 720;
    var H = 360;
    var pad = { l: 52, r: 16, t: 18, b: 42 };
    var rateMap = {};
    state.regions.forEach(function (r) {
      rateMap[r.name] = r.rate;
    });
    var rates = Object.keys(rateMap).map(function (k) {
      return rateMap[k];
    });
    var minR = Math.min.apply(null, rates) - 4;
    var maxR = Math.max.apply(null, rates) + 4;
    var maxB = Math.max.apply(
      null,
      state.projects.map(function (p) {
        return p.budget;
      })
    );

    function x(rate) {
      return pad.l + ((rate - minR) / (maxR - minR)) * (W - pad.l - pad.r);
    }
    function y(b) {
      return H - pad.b - (b / maxB) * (H - pad.t - pad.b);
    }

    function node(tagName, attrs) {
      var n = document.createElementNS(NS, tagName);
      Object.keys(attrs).forEach(function (k) {
        n.setAttribute(k, attrs[k]);
      });
      return n;
    }

    var grid = node("g", { class: "grid", "aria-hidden": "true" });
    var yTicks = [0, 100, 200, 300, 400];
    yTicks.forEach(function (v) {
      if (v > maxB) return;
      var yy = y(v);
      grid.appendChild(node("line", { x1: pad.l, x2: W - pad.r, y1: yy, y2: yy }));
      var label = node("text", { x: pad.l - 8, y: yy + 4, "text-anchor": "end" });
      label.textContent = fmt(v);
      grid.appendChild(label);
    });
    svg.appendChild(grid);

    var xTicks = [20, 30, 40, 50, 60, 70, 80, 90];
    xTicks.forEach(function (v) {
      if (v < minR || v > maxR) return;
      var label = node("text", { x: x(v), y: H - pad.b + 18, "text-anchor": "middle" });
      label.textContent = v + "%";
      svg.appendChild(label);
    });

    var xAxis = node("text", {
      class: "axis-label",
      x: (W + pad.l - pad.r) / 2,
      y: H - 6,
      "text-anchor": "middle",
    });
    xAxis.textContent = "시도 재정자립도(%)";
    svg.appendChild(xAxis);

    var yAxis = node("text", {
      class: "axis-label",
      x: 14,
      y: H / 2,
      "text-anchor": "middle",
      transform: "rotate(-90 14 " + H / 2 + ")",
    });
    yAxis.textContent = L("총사업비(억원)", "Total budget (KRW 100m)");
    svg.appendChild(yAxis);

    var colors = {
      인프라: "#2563eb",
      교육: "#7c3aed",
      안전: "#c02b2b",
      환경: "#08794f",
      복지: "#b06a06",
    };

    var dots = node("g", {});
    state.projects
      .slice()
      .sort(function (a, b) {
        return a.budget - b.budget;
      })
      .forEach(function (p, i) {
        var rate = rateMap[p.region];
        if (rate === undefined) return;
        var jitter = ((i % 7) - 3) * 0.22;
        var g = node("g", { class: "dot" });
        var circle = node("circle", {
          cx: x(rate + jitter),
          cy: y(p.budget),
          r: 3.4,
          fill: colors[p.field] || "#475467",
          "fill-opacity": "0.55",
        });
        var title = document.createElementNS(NS, "title");
        title.textContent = p.name + " · " + p.region + " · " + budget(p.budget);
        circle.appendChild(title);
        g.appendChild(circle);
        g.addEventListener("click", function () {
          openDetail(p);
        });
        dots.appendChild(g);
      });
    svg.appendChild(dots);

    el.scatterLegend.textContent = "";
    FIELD_ORDER.forEach(function (f) {
      var item = document.createElement("span");
      item.className = "legend__item";
      var sw = document.createElement("span");
      sw.className = "legend__swatch";
      sw.style.background = colors[f];
      var t = document.createElement("span");
      var n = state.projects.filter(function (p) {
        return p.field === f;
      }).length;
      t.textContent = EN ? FIELD_EN[f] + " " + fmt(n) : f + " " + fmt(n) + "건";
      item.append(sw, t);
      el.scatterLegend.appendChild(item);
    });
    var note = document.createElement("p");
    note.className = "legend__note";
    note.textContent =
      "점이 위로 갈수록 사업비가 큽니다. 같은 지역의 점은 세로줄로 모여 보이도록 조금씩 흔들어 그렸습니다.";
    el.scatterLegend.appendChild(note);
  }

  /* ── 정책 소식 ───────────────────────────────────────── */
  /* ?lang=en — the source publishes in Korean, so the English page reads a
     translated snapshot of the same 10 items (assets/news-en.json). */
  function isEnPage() {
    try {
      if (new URLSearchParams(location.search).get("lang") === "en") return true;
    } catch (e) { /* noop */ }
    return (document.documentElement.getAttribute("lang") || "").slice(0, 2) === "en";
  }

  function renderNews(items, sourceLabel, stateLabel) {
    el.newsList.textContent = "";
    if (!items.length) {
      var p = document.createElement("p");
      p.className = "news__item";
      p.textContent = isEnPage() ? "Could not load the news. Please try again in a moment." : "소식을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.";
      el.newsList.appendChild(p);
      return;
    }
    items.slice(0, 10).forEach(function (it) {
      var a = document.createElement("a");
      a.className = "news__item";
      a.href = it.link;
      a.target = "_blank";
      a.rel = "noopener";

      var meta = document.createElement("span");
      meta.className = "news__meta";
      var date = document.createElement("span");
      date.textContent = (it.date || "").replace(/-/g, ".");
      var src = document.createElement("span");
      src.textContent = isEnPage() ? "Korea Policy Briefing" : "정책브리핑";
      meta.append(date, src);

      var title = document.createElement("span");
      title.className = "news__title";
      title.textContent = it.title;

      var summary = document.createElement("span");
      summary.className = "news__summary";
      summary.textContent = it.summary || it.subtitle || "";

      a.append(meta, title, summary);
      el.newsList.appendChild(a);
    });
    if (sourceLabel) el.newsSource.textContent = sourceLabel;
    if (stateLabel) el.newsState.textContent = stateLabel;
  }

  function loadNews() {
    if (isEnPage()) {
      loadNewsEn();
      return;
    }
    // 기본은 정적 스냅샷이다. 서버리스 함수까지 배포한 환경에서만 ?live=1 로 실시간 수집을 켠다.
    // (Vercel prebuilt 정적 배포에는 api/ 함수가 포함되지 않는다 — README 3절 참고)
    var canUseFunction = /[?&]live=1/.test(location.search);
    if (!canUseFunction) {
      loadNewsFallback();
      return;
    }
    fetch("api/rss", { headers: { Accept: "application/xml,text/xml,*/*" } })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.text();
      })
      .then(function (xml) {
        var items = parseRss(xml);
        if (items.length < 5) throw new Error("few items");
        renderNews(items, "출처: 대한민국 정책브리핑 정책뉴스 · 서버리스 수집", "실시간 수집");
      })
      .catch(loadNewsFallback);
  }

  function loadNewsEn() {
    fetch("assets/news-en.json")
      .then(function (res) {
        if (!res.ok) throw new Error("en news missing");
        return res.json();
      })
      .then(function (items) {
        if (!items || !items.length) throw new Error("empty");
        renderNews(items, "Source: Korea Policy Briefing policy news · English snapshot", "English snapshot");
        fetch("assets/news-meta.json")
          .then(function (r) { return r.json(); })
          .then(function (meta) {
            if (!meta || !meta.collectedAt) return;
            var t = meta.collectedAt.replace("T", " ").slice(0, 16);
            if (el.newsState) el.newsState.textContent = "English snapshot · collected " + t;
          })
          .catch(function () {});
      })
      .catch(function () {
        renderNews([], "", "");
      });
  }

  function loadNewsFallback() {
    fetch("assets/news-fallback.xml")
      .then(function (res) {
        if (!res.ok) throw new Error("fallback missing");
        return res.text();
      })
      .then(function (xml) {
        var items = parseRss(xml);
        if (!items.length) throw new Error("empty");
        renderNews(items, "출처: 대한민국 정책브리핑 정책뉴스 · 정적 스냅샷", "정적 스냅샷");
        fetch("assets/news-meta.json")
          .then(function (r) {
            return r.json();
          })
          .then(function (meta) {
            if (!meta || !meta.collectedAt) return;
            var t = meta.collectedAt.replace("T", " ").slice(0, 16);
            if (el.newsState) el.newsState.textContent = "정적 스냅샷 · " + t + " 수집";
          })
          .catch(function () {});
      })
      .catch(function () {
        renderNews(state.news, "출처: 대한민국 정책브리핑 정책뉴스", "내장 스냅샷");
      });
  }

  function parseRss(xml) {
    var doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror")) return [];
    return Array.prototype.map
      .call(doc.querySelectorAll("item"), function (item) {
        function txt(tag) {
          var n = item.querySelector(tag);
          return n ? n.textContent.trim() : "";
        }
        var date = txt("pubDate");
        var m = /(\d{4})-(\d{2})-(\d{2})/.exec(date);
        return {
          title: txt("title"),
          link: txt("link"),
          summary: txt("description"),
          date: m ? m[1] + "-" + m[2] + "-" + m[3] : date.slice(0, 10),
        };
      })
      .filter(function (it) {
        return it.title && it.link;
      });
  }

  /* ── CSV 업로드 ──────────────────────────────────────── */
  function parseCsv(text) {
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (quoted) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            quoted = false;
          }
        } else {
          cell += ch;
        }
        continue;
      }
      if (ch === '"') {
        quoted = true;
      } else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") {
        cell += ch;
      }
    }
    if (cell !== "" || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter(function (r) {
      return r.some(function (c) {
        return c.trim() !== "";
      });
    });
  }

  function findCol(header, names) {
    for (var i = 0; i < header.length; i++) {
      var h = header[i].replace(/\s/g, "");
      for (var j = 0; j < names.length; j++) {
        if (h === names[j]) return i;
      }
    }
    return -1;
  }

  function handleFile(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var buffer = reader.result;
      var text = decode(buffer);
      var rows = parseCsv(text);
      if (rows.length < 2) {
        setFileStatus("행이 1개뿐이라 읽을 수 없습니다.", "warn");
        return;
      }
      var header = rows[0];
      var iRegion = findCol(header, ["지역", "시도", "지역명"]);
      var iRate = findCol(header, ["재정자립도", "재정자립도(%)", "재정자립도_"]);
      var iName = findCol(header, ["사업명"]);
      var iBudget = findCol(header, ["총사업비_억원", "총사업비", "사업비_억원"]);

      if (iName === -1 && iBudget === -1) {
        setFileStatus(
          "사업 CSV가 아닌 것 같습니다. ‘사업명’ 또는 ‘총사업비_억원’ 열이 필요합니다.",
          "warn"
        );
        return;
      }
      if (iRate !== -1) {
        applyFinance(rows, iRegion, iRate);
        return;
      }
      applyProjects(rows, header, iName, iRegion, iBudget);
    };
    reader.readAsArrayBuffer(file);
  }

  function decode(buffer) {
    var bytes = new Uint8Array(buffer);
    var utf8 = new TextDecoder("utf-8").decode(bytes);
    // 잘못된 UTF-8은 U+FFFD로 바뀐다. 많으면 CP949로 다시 읽는다.
    var bad = (utf8.match(/\uFFFD/g) || []).length;
    if (bad > 3) {
      try {
        return new TextDecoder("euc-kr").decode(bytes);
      } catch (err) {
        return utf8;
      }
    }
    return utf8.replace(/^\uFEFF/, "");
  }

  function applyProjects(rows, header, iName, iRegion, iBudget) {
    var iId = findCol(header, ["사업ID", "ID", "사업번호"]);
    var iField = findCol(header, ["사업분야", "분야"]);
    var iYear = findCol(header, ["착수연도", "연도"]);
    var iStatus = findCol(header, ["완료여부", "상태"]);
    var iJobs = findCol(header, ["고용효과_명", "고용효과"]);
    var iSat = findCol(header, ["주민만족도", "만족도"]);

    var list = rows.slice(1).map(function (r, idx) {
      function get(i) {
        return i >= 0 && r[i] !== undefined ? String(r[i]).trim() : "";
      }
      var budget = Number(get(iBudget).replace(/,/g, ""));
      return normalize({
        id: get(iId) || "ROW-" + (idx + 1),
        name: get(iName) || "(이름 없음)",
        region: get(iRegion) || "미분류",
        field: get(iField) || "기타",
        budget: isNaN(budget) ? 0 : budget,
        year: Number(get(iYear)) || 0,
        status: get(iStatus) === "완료" ? "완료" : "추진중",
        jobs: get(iJobs),
        satisfaction: get(iSat),
      });
    });

    state.projects = list;
    state.usingUpload = true;
    state.page = 1;
    state.region = null;
    state.fields = new Set();
    state.status = "all";
    el.fileReset.disabled = false;
    syncStatusButtons();
    recomputeRegions();
    renderAll();
    setFileStatus("사업 " + fmt(list.length) + "건을 이 브라우저에서만 불러왔습니다.", "ok");
  }

  function applyFinance(rows, iRegion, iRate) {
    var regions = rows.slice(1).map(function (r) {
      return {
        name: String(r[iRegion] || "").trim(),
        rate: Number(String(r[iRate] || "").replace(/[^0-9.\-]/g, "")) || 0,
        projects: 0,
        budget: 0,
      };
    }).filter(function (r) {
      return r.name;
    });
    if (!regions.length) {
      setFileStatus("재정자립도 CSV에서 지역을 읽지 못했습니다.", "warn");
      return;
    }
    state.regions = regions;
    state.region = null;
    recomputeRegionCounts();
    renderAll();
    setFileStatus(
      "재정자립도 " + fmt(regions.length) + "개 시도를 적용했습니다. 사업 데이터는 그대로입니다.",
      "ok"
    );
  }

  function recomputeRegions() {
    var names = [];
    state.projects.forEach(function (p) {
      if (names.indexOf(p.region) === -1) names.push(p.region);
    });
    var byName = {};
    state.regions.forEach(function (r) {
      byName[r.name] = r;
    });
    state.regions = names.map(function (n) {
      return byName[n] || { name: n, rate: 0, projects: 0, budget: 0 };
    });
    recomputeRegionCounts();
  }

  function recomputeRegionCounts() {
    state.regions.forEach(function (r) {
      var mine = state.projects.filter(function (p) {
        return p.region === r.name;
      });
      r.projects = mine.length;
      r.budget = mine.reduce(function (s, p) {
        return s + p.budget;
      }, 0);
    });
  }

  function setFileStatus(text, tone) {
    el.fileStatus.textContent = text;
    if (tone === "warn") {
      el.fileStatus.dataset.tone = "warn";
    } else {
      delete el.fileStatus.dataset.tone;
    }
  }

  /* ── 렌더 묶음 ───────────────────────────────────────── */
  function renderAll() {
    renderRateChart();
    renderChips();
    renderResults();
    renderKpi();
    renderScatter();
  }

  function syncStatusButtons() {
    Array.prototype.forEach.call(el.status.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", b.dataset.status === state.status ? "true" : "false");
    });
  }

  function bind() {
    el.q.addEventListener("input", function () {
      state.q = el.q.value;
      state.page = 1;
      renderResults();
    });

    el.sort.addEventListener("change", function () {
      state.sort = el.sort.value;
      state.page = 1;
      renderResults();
    });

    el.status.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-status]");
      if (!btn) return;
      state.status = btn.dataset.status;
      state.page = 1;
      syncStatusButtons();
      renderResults();
    });

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-rate-sort]"),
      function (btn) {
        btn.addEventListener("click", function () {
          state.rateSort = btn.dataset.rateSort;
          Array.prototype.forEach.call(
            document.querySelectorAll("[data-rate-sort]"),
            function (b) {
              b.setAttribute("aria-pressed", b === btn ? "true" : "false");
            }
          );
          renderRateChart();
        });
      }
    );

    el.rateReset.addEventListener("click", function () {
      state.region = null;
      state.page = 1;
      renderAll();
    });

    el.resetAll.addEventListener("click", function () {
      state.q = "";
      el.q.value = "";
      state.region = null;
      state.fields = new Set();
      state.status = "all";
      state.page = 1;
      state.sort = "budget-desc";
      el.sort.value = "budget-desc";
      syncStatusButtons();
      renderAll();
      el.q.focus();
    });

    el.more.addEventListener("click", function () {
      state.page += 1;
      renderResults();
    });

    el.detailClose.addEventListener("click", closeDetail);
    el.detail.addEventListener("click", function (e) {
      if (e.target === el.detail) closeDetail();
    });
    el.detailRegion.addEventListener("click", function () {
      if (!current) return;
      state.region = current.region;
      state.page = 1;
      closeDetail();
      renderAll();
      document.getElementById("search").scrollIntoView({ block: "start" });
    });
    el.detailField.addEventListener("click", function () {
      if (!current) return;
      state.fields = new Set([current.field]);
      state.page = 1;
      closeDetail();
      renderAll();
      document.getElementById("search").scrollIntoView({ block: "start" });
    });

    el.file.addEventListener("change", function () {
      var f = el.file.files && el.file.files[0];
      if (f) handleFile(f);
      el.file.value = "";
    });

    el.fileReset.addEventListener("click", function () {
      loadDefaultData();
      state.usingUpload = false;
      state.q = "";
      el.q.value = "";
      state.region = null;
      state.fields = new Set();
      state.status = "all";
      state.page = 1;
      state.sort = "budget-desc";
      el.sort.value = "budget-desc";
      el.fileReset.disabled = true;
      syncStatusButtons();
      renderAll();
      setFileStatus("샘플 데이터로 돌아왔습니다.", "ok");
    });
  }

  function init() {
    el = {
      kpi: $("kpi"),
      rateChart: $("rate-chart"),
      rateFootText: $("rate-foot-text"),
      rateReset: $("rate-reset"),
      chips: $("chips"),
      status: $("status"),
      q: $("q"),
      sort: $("sort"),
      count: $("result-count"),
      meta: $("result-meta"),
      tags: $("result-tags"),
      cards: $("cards"),
      moreWrap: $("more-wrap"),
      more: $("more"),
      scatter: $("scatter"),
      scatterLegend: $("scatter-legend"),
      newsList: $("news-list"),
      newsSource: $("news-source"),
      newsState: $("news-state"),
      detail: $("detail"),
      detailId: $("detail-id"),
      detailTitle: $("detail-title"),
      detailDl: $("detail-dl"),
      detailClose: $("detail-close"),
      detailRegion: $("detail-region"),
      detailField: $("detail-field"),
      resetAll: $("reset-all"),
      file: $("file"),
      fileReset: $("file-reset"),
      fileStatus: $("file-status"),
      footStamp: $("foot-stamp"),
    };
    try {
      loadDefaultData();
    } catch (err) {
      el.cards.innerHTML =
        '<li class="empty"><strong>데이터를 읽지 못했습니다.</strong><p>assets/data.js 파일이 있는지 확인해 주세요.</p></li>';
      return;
    }
    bind();
    renderAll();
    loadNews();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
