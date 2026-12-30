import { adminUid } from "../../js/admin-access.js";
import { firebaseWebKey } from "../../js/firebase-web.js";

const fail = (status, error) => Response.json({ error }, { status });
export default async function upload(request) {
  if (request.method !== "POST") return fail(405, "Método no permitido.");
  const token = /^Bearer ([\w.-]+)$/.exec(request.headers.get("authorization"))?.[1];
  if (!token) return fail(401, "Inicia sesión.");
  try {
    const check = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseWebKey, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }), signal: AbortSignal.timeout(6000),
    });
    if (!check.ok) return fail(403, "No se pudo verificar la sesión.");
    const user = (await check.json()).users?.[0];
    if (user?.localId !== adminUid || user.disabled) return fail(403, "Acceso denegado.");
    const key = process.env.IMGBB_API_KEY;
    if (!key) return fail(503, "Falta configurar ImgBB en Netlify.");
    const image = await request.blob();
    if (image.size > 4194304) return fail(413, "La foto supera los 4 MB.");
    const bytes = Buffer.from(await image.slice(0,8).arrayBuffer()).toString("hex");
    const ext = bytes.startsWith("ffd8ff") ? "jpg" : bytes === "89504e470d0a1a0a" ? "png" : null;
    if (!ext) return fail(415, "Elige una foto JPG o PNG.");
    const body = new FormData();
    body.append("image", image, "planta." + ext);
    const response = await fetch("https://api.imgbb.com/1/upload?key=" + encodeURIComponent(key), {
      method: "POST", body, signal: AbortSignal.timeout(18000),
    });
    if (response.ok) {
      const url = (await response.json()).data?.url;
      if (url && new URL(url).origin === "https://i.ibb.co") return Response.json({ url });
    }
  } catch {}
  return fail(502, "No se pudo completar la subida. Inténtalo de nuevo.");
}
