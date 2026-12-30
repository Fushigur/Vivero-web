import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { adminUid, projectId } from "./admin-access.mjs";

const auth = getAuth(initializeApp({ projectId }));
const sessions = new Map();
const duration = 30 * 60 * 1000;
const cookie = "vivero_session";
const flags = "; Path=/local/; HttpOnly; SameSite=Strict";
const template = () => readFileSync("/app/admin.html", "utf8")
  .replace("<head>", '<head><base href="/">');
let failures = [];

function loginForm() {
  const html = template();
  const end = html.indexOf("</section>");
  if (end < 0 || end > html.indexOf('id="dashboardSection"')) throw Error("Formulario no encontrado");
  return html.slice(0, end + 10)
    .replace('<form id="loginForm">', '<form id="loginForm" data-local>')
    .replace('Acceso exclusivo para la administración del vivero.', 'Cuenta de Firebase · Catálogo de pruebas')
    + '<script type="module" src="./js/login.js"></script></body></html>';
}

createServer(async (req, res) => {
  const send = (status, body = "") => res.writeHead(status, {"Content-Type":"text/html; charset=utf-8"}).end(body);
  const redirect = path => res.writeHead(303, {Location: path}).end();
  const host = req.headers.host;
  if (!["127.0.0.1:8081", "localhost:8081"].includes(host)) return send(403);
  const path = req.url.split("?")[0];
  const now = Date.now();
  for (const [key, deadline] of sessions) if (now >= deadline) sessions.delete(key);
  const token = req.headers.cookie?.match(/(?:^|; *)vivero_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  try {
    if (req.method === "GET") {
      if (path === "/admin.html") {
        return send(200, loginForm());
      }
      if (path === "/local/panel") {
        if (!sessions.has(token)) return redirect("/admin.html");
        return send(200, template().replace("login-split-screen show", "login-split-screen hidden"));
      }
      if (path === "/local/session") return send(sessions.has(token) ? 204 : 401);
      return send(404);
    }
    if (req.method !== "POST" || req.headers.origin !== "http://" + host) return send(403);
    if (path === "/local/logout") {
      sessions.delete(token);
      res.setHeader("Set-Cookie", cookie + "=; Max-Age=0" + flags);
      return send(204);
    }
    if (path !== "/local/login") return send(404);
    failures = failures.filter(time => now - time < 60000);
    if (failures.length >= 8) return send(429);
    if (!req.headers["content-type"]?.startsWith("application/json")) return send(400);
    let body = "";
    for await (const part of req) body += part;
    let identity;
    try {
      identity = await auth.verifyIdToken(JSON.parse(body).idToken);
    } catch {
      failures.push(now);
      return send(401);
    }
    if (identity.uid !== adminUid || identity.firebase.sign_in_provider !== "password"
        || identity.auth_time < now / 1000 - 300) return send(403);
    failures = [];
    sessions.delete(token);
    const id = randomBytes(32).toString("hex");
    sessions.set(id, now + duration);
    res.setHeader("Set-Cookie", cookie + "=" + id + flags);
    return send(204);
  } catch {
    return send(500, "No se pudo abrir el panel local.");
  }
}).listen(3000, "0.0.0.0");
