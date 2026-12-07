// 브라우저 실측 — 1920×1080 · 390×844 에서 콘솔 오류 0, 가로 넘침 0, 요소 수, 스크린샷.
//
//   node tests/browser_check.mjs http://localhost:8000/ ./shots
//
// 필요: playwright-core + chromium (개발 환경 전용). CI 에서는 생략해도 되는 보조 검사다.

import { chromium } from "playwright-core";

const url = process.argv[2] || "http://localhost:8000/";
const outDir = process.argv[3] || "./shots";
const browser = await chromium.launch();
const report = [];

for (const vp of [
  { name: "1920", width: 1920, height: 1080 },
  { name: "390", width: 390, height: 844 },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);

  const metrics = await page.evaluate(() => {
    const vw = window.innerWidth;
    const over = [];
    document.querySelectorAll("body *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed") {
        over.push(el.tagName.toLowerCase() + "." + String(el.className).trim().split(/\s+/).join("."));
      }
    });
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      h1: document.querySelectorAll("h1").length,
      cards: document.querySelectorAll(".card").length,
      rateBars: document.querySelectorAll(".rate-bar").length,
      dots: document.querySelectorAll(".dot").length,
      overflow: over.slice(0, 10),
    };
  });

  await page.screenshot({ path: `${outDir}/page-${vp.name}.png`, fullPage: false });
  report.push({ viewport: vp.name, errors, ...metrics });
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
const bad = report.filter((r) => r.errors.length || r.overflow.length || r.h1 !== 1);
process.exit(bad.length ? 1 : 0);
