const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

const sizes = [[320,568],[360,800],[390,844],[568,320],[844,390],[640,960],[768,1024],[820,1180],[1024,768],[1180,820],[1366,1024]];
async function test(browser) {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:8081", isMobile: true, hasTouch: true,
    reducedMotion: "reduce", viewport: { width: 320, height: 568 }
  });
  page.setDefaultTimeout(4000);
  const failures = [];
  page.on("pageerror", err => failures.push(err.message));
  await page.route("**/*", route => route.request().url().startsWith("http://127.0.0.1:8081/")
    ? route.continue() : route.abort());
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.locator(".welcome").waitFor({ state: "visible" });
  await page.locator(".welcome").waitFor({ state: "detached", timeout: 5500 });
  assert.equal(await page.locator(".year").evaluate(el => getComputedStyle(el).opacity), "1");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.tap(".welcome-skip");
  assert.equal(await page.locator(".welcome").count(), 0);
  await page.goto("/index.html#catalogo");
  assert.equal(await page.locator(".welcome").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  assert.equal(await page.locator(".welcome").count(), 0);
  for (const url of ["/","/admin.html","/cotizacion.html","/tarjeta.html"]) {
    await page.goto(url);
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height});
      await page.waitForTimeout(100);
      const issues = await page.evaluate(() => {
        const problems = [];
        const max = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > max + 1) problems.push("page");
        const selectors = ["header", ".greeting", ".year", ".hero-actions", ".contact-panel", ".dashboard-main", ".dashboard-sidebar", ".card", ".quote-sheet", ".table-container", ".totals-box", ".client-section", ".catalog-controls", ".product-card:first-child", ".contact-info-card", ".quick-info-grid", ".footer-grid", ".admin-header", ".action-buttons", ".toolbar"];
        for (const el of document.querySelectorAll(selectors.join(","))) {
          const rect = el.getBoundingClientRect();
          if (rect.right > max + 1 || rect.left < -1 || el.scrollWidth > el.clientWidth + 2)
            problems.push([el.className, el.scrollWidth, el.clientWidth]);
        }
        return problems;
      });
      if (issues.length) failures.push([url,width,issues]);
      if (url === "/") assert.equal(await page.locator(".motion, .fa-pause").count(), 0);
      if (url === "/" && width === 568) {
        await page.tap("#menuBtn");
        await page.tap("#mainNav .nav-cta a");
        assert.equal(await page.getAttribute("#menuBtn","aria-expanded"), "false");
        await page.tap("#btnOpenQuiz");
        await page.tap("#btnCloseQuiz");
      }
      if (url === "/" && width === 768) {
        await page.locator("#servicios [data-service]").first().tap();
        assert.equal(await page.inputValue("#servicio"), "Diseño de jardín");
        await page.locator(".faq-question").last().tap();
        assert.equal(await page.locator(".faq-question").last().getAttribute("aria-expanded"), "true");
        assert.equal(await page.locator("header").evaluate(el => el.getBoundingClientRect().top), 0);
      }
      if (url === "/admin.html" && width === 320) {
        await require("./mock-login.cjs")(page);
        await page.tap("#btnOpenCategoryModal");
        await page.tap("#btnCloseCategoryModal");
      }
      if (url === "/cotizacion.html" && width === 390) {
        const rows = page.locator("#itemsTable tbody tr");
        const before = await rows.count();
        await page.tap(".btn-add-item");
        assert.equal(await rows.count(), before + 1);
        const last = rows.last();
        await last.locator(".col-qty input").fill("3");
        await last.locator(".col-price input").fill("125");
        assert.match(await last.locator(".col-total").innerText(), /375/);
        await page.emulateMedia({media:"print"});
        assert.equal(await rows.first().evaluate(el=>getComputedStyle(el).display), "table-row");
        await page.emulateMedia({media:"screen"});
      }
    }
    console.log(url, JSON.stringify(failures.filter(f=>f[0]===url).slice(0,4)));
  }
  assert.equal(failures.length, 0);
  console.log("OK", sizes.length * 4);
}
(async () => {
  const browser = await chromium.launch({channel:"msedge", headless:true});
  try { await test(browser); } finally { await browser.close(); }
})();
