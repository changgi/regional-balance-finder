// 대한민국 정책브리핑 정책뉴스 목록을 RSS 2.0 으로 다시 만드는 서버리스 함수.
//
// 배경: 정책브리핑의 공식 RSS(/rss/*.xml)는 2026년 들어 전부 404다. 원 세션(2026-07-27)에서도
// 같은 사실을 확인하고 "목록을 읽어 RSS 를 재생성"하는 방식으로 요구사항 6번을 처리했다.
//
// 주의: Vercel **prebuilt 정적** 배포에는 이 함수가 포함되지 않는다. 함수까지 쓰려면
//       `vercel deploy`(빌드 포함) 또는 `vercel dev` 로 올리고, 페이지를 `?live=1` 로 연다.
//       기본 정적 배포는 assets/news-fallback.xml 스냅샷을 쓴다.
//
// 환경변수: 없음(공개 목록). 장애 시 503 + 짧은 캐시로 빠르게 폴백하게 둔다.

const LIST_URL = "https://www.korea.kr/news/policyNewsList.do";
const VIEW_URL = "https://www.korea.kr/news/policyNewsView.do?newsId=";
const UA =
  "Mozilla/5.0 (compatible; regional-balance-finder/1.0; +https://github.com/changgi/regional-balance-finder)";

function escapeXml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stripTags(text) {
  return String(text || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();
}

function parseList(page, limit) {
  const starts = [];
  const re = /href="\/news\/policyNewsView\.do\?newsId=\d+"/g;
  let m;
  while ((m = re.exec(page))) starts.push(m.index);
  const items = [];
  const seen = new Set();
  for (let i = 0; i < starts.length && items.length < limit; i++) {
    const block = page.slice(starts[i], starts[i + 1] || starts[i] + 6000);
    const idMatch = /newsId=(\d+)/.exec(block);
    if (!idMatch || seen.has(idMatch[1])) continue;
    seen.add(idMatch[1]);
    const title = /<strong>([\s\S]*?)<\/strong>/.exec(block);
    const sub = /class="stitle">([\s\S]*?)<\/span>/.exec(block);
    const lead = /class="lead">([\s\S]*?)<\/span>/.exec(block);
    const date =
      /attaches\/(20\d{2})\.(\d{2})\/(\d{2})\//.exec(block) || /(20\d{2})\.(\d{2})\/(\d{2})/.exec(block);
    items.push({
      id: idMatch[1],
      title: stripTags(title ? title[1] : "정책뉴스 " + idMatch[1]),
      summary: stripTags(lead ? lead[1] : sub ? sub[1] : "").slice(0, 220),
      date: date ? `${date[1]}-${date[2]}-${date[3]}` : "",
    });
  }
  return items;
}

function toRss(items) {
  const now = new Date().toISOString();
  const body = items
    .map(
      (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${VIEW_URL}${it.id}</link>
      <guid isPermaLink="false">korea-policy-${it.id}</guid>
      <pubDate>${it.date ? it.date + "T09:00:00+09:00" : now}</pubDate>
      <description>${escapeXml(it.summary)}</description>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>대한민국 정책브리핑 정책뉴스</title>
    <link>${LIST_URL}</link>
    <description>정책브리핑 공식 RSS 중단에 대응한 서버리스 재생성 피드</description>
    <lastBuildDate>${now}</lastBuildDate>
${body}
  </channel>
</rss>
`;
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.status(405).setHeader("Allow", "GET, HEAD");
    return res.end("Method Not Allowed");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const upstream = await fetch(LIST_URL, {
      headers: { "User-Agent": UA, "Accept-Language": "ko-KR,ko" },
      signal: controller.signal,
    });
    if (!upstream.ok) throw new Error("upstream " + upstream.status);
    const html = await upstream.text();
    const items = parseList(html, 10);
    if (items.length < 5) throw new Error("only " + items.length + " items");

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    // 방문자 수와 무관하게 원본 호출은 30분에 한 번이 되게 한다.
    res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=600");
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.end(toRss(items));
  } catch (err) {
    res.statusCode = 503;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=60");
    return res.end("feed unavailable: " + (err && err.message ? err.message : "unknown"));
  } finally {
    clearTimeout(timer);
  }
};
