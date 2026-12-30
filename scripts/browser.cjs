const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async()=>{
const browser=await chromium.launch({channel:"msedge",headless:true});
try {
const page=await browser.newPage({baseURL:"http://127.0.0.1:8081",reducedMotion:"reduce"});
page.setDefaultTimeout(3500);
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
await page.route("**/*",route=>{
const url=route.request().url();
if(url.startsWith("http://127.0.0.1:8081"))return route.continue();
if(/firebase|imgbb|gstatic.com\/firebasejs/.test(url))errors.push("external data request");
return route.abort()});
try{
await page.goto("/");
const n=s=>page.locator(s).count();
console.log("initial",await n(".product-card"),await n(".carousel-item"),errors);
assert.equal(await n(".quote-add"),8);
await page.click("#btnOpenQuiz");
for(let i=1;i<=3;i++)await page.locator(".quiz-step[data-step="+JSON.stringify(String(i))+"] .quiz-option-card").first().click();
await page.locator(".quiz-result-card").first().waitFor();
await page.keyboard.press("Escape");
for(const path of ["/.git/config","/compose.yaml","/Cotizaciones/","/js/firebase-config.js","/docker/local.js","/js/upload.js"]) assert.equal((await page.request.get(path)).status(),404);
await page.click("#btnLoadMore");
assert.equal(await n(".quote-add"),14);
await page.locator(".quote-add").first().click();
await page.fill("#catalogSearchInput","citricos");
assert.ok(await n(".quote-add"));
await page.locator(".quote-add").first().click();
await page.click("#quoteOpen");
assert.equal(await n("#quoteList li"),2);
await page.locator("#quoteList input").first().fill("3");
await page.keyboard.press("Tab");
assert.ok(decodeURIComponent(await page.getAttribute("#quoteSend","href")).includes("3 ×"));
await page.locator("#quoteList button").last().click();
await page.keyboard.press("Escape");
await page.setViewportSize({width:375,height:812});
await page.click("#menuBtn");
await page.keyboard.press("Escape");
assert.equal(await page.getAttribute("#menuBtn","aria-expanded"),"false");
for(const url of ["/","/cotizacion.html","/tarjeta.html","/admin.html"]){
await page.goto(url);
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),375,url);
}
await page.setViewportSize({width:1280,height:900});
await page.goto("/");
await page.click(".admin-lock-link");
await page.waitForSelector("#loginForm");
assert.equal(await n("#dashboardSection"), 0);
assert.equal((await page.request.get("/.local-admin.json")).status(), 404);
assert.equal((await page.request.get("/local/session")).status(), 401);
await page.goto("/local/panel");
await page.waitForSelector("#loginForm");
assert.equal(await n("#dashboardSection"), 0);
const denied = await page.request.post("/local/login", {
  headers: { Origin: "http://127.0.0.1:8081" }, data: { idToken: "invalid-test" }
});
assert.equal(denied.status(), 401);
await require("./mock-login.cjs")(page);
console.log("admin",await n(".admin-plant-row"));
assert.equal(await n(".admin-plant-row"),14);
await page.fill("#plantName","Prueba <local>");
await page.selectOption("#plantCategory","sombra");
await page.fill("#plantDescription","Descripción local");
await page.setInputFiles("#plantImage","assets/images/login-illustration.png");
await page.click("#btnSubmitPlant");

await page.waitForSelector(".admin-plant-row:nth-child(15)");
await page.locator(".btn-edit").first().click();
await page.fill("#plantName","Prueba editada");
await page.click("#btnSubmitPlant");
await page.getByText("Prueba editada",{exact:true}).waitFor();
await page.locator(".btn-delete").first().click();
await page.click("#btnConfirmDelete");
await page.waitForSelector(".admin-plant-row:nth-child(15)",{state:"detached"});
assert.equal(await n(".admin-plant-row"),14);
await page.click("#btnLogout");
await page.waitForSelector("#loginForm");
assert.equal(await n("#dashboardSection"),0);
assert.equal((await page.request.get("/local/session")).status(),401);
await page.goto("/local/panel");
await page.waitForSelector("#loginForm");
assert.deepEqual(errors,[]);
console.log("PASS");
}finally{ console.log("errors",errors.slice(0,5)) }
}finally{await browser.close()}
})()
