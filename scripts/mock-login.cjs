// Solo Playwright. Las peticiones se interceptan en este perfil temporal.
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");

module.exports = async function mockLogin(page) {
  const { adminUid } = await import("../js/admin-access.js");
  let active = false;
  await page.route("**/js/firebase-auth.js", route => route.fulfill({
    contentType: "text/javascript", body: "export const auth = {};",
  }));
  await page.route("https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js", route => route.fulfill({
    headers: { "Access-Control-Allow-Origin": "*" }, contentType: "text/javascript",
    body: `export async function signInWithEmailAndPassword(_,email,password) {
      if (password !== "test") throw {code:"auth/invalid-credential"};
      return {user:{uid:email==="admin@example.test" ? "${adminUid}" : "other",getIdToken:async()=>"test-only"}};
    }
    export async function signOut(){}
    export async function sendPasswordResetEmail(_,email) {
      if (email!=="admin@example.test") throw {code:"auth/user-not-found"};
    }`,
  }));
  await page.route("**/local/login", route => {
    assert.deepEqual(route.request().postDataJSON(), { idToken: "test-only" });
    active = true;
    return route.fulfill({status:204});
  });
  await page.route("**/local/session", route => active ? route.fulfill({status:204}) : route.continue());
  await page.route("**/local/logout", route => {
    active = false;
    return route.fulfill({status:204});
  });
  await page.route("**/local/panel", route => active ? route.fulfill({
    contentType: "text/html; charset=utf-8",
    body: readFileSync(join(__dirname, "../admin.html"), "utf8").replace("<head>", '<head><base href="/">'),
  }) : route.continue());
  await page.fill("#loginEmail", "admin@example.test");
  await page.click("#resetPassword");
  await page.getByText(/Si el correo está registrado/).waitFor();
  await page.fill("#loginEmail", "other@example.test");
  await page.fill("#loginPassword", "test");
  await page.click("#btnLogin");
  await page.getByText(/Esta cuenta no tiene acceso/).waitFor();
  assert.equal(active, false);
  await page.fill("#loginEmail", "admin@example.test");
  await page.fill("#loginPassword", "test");
  await page.click("#btnLogin");
  await page.waitForSelector(".admin-plant-row");
};
