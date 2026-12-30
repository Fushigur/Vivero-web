import { auth } from "./firebase-auth.js";

export const uploadImage = file => sendImage(file, false);
export const testUpload = () => sendImage(null, true);

async function sendImage(file, test) {
  if (!auth.currentUser) throw new Error("Inicia sesión de nuevo.");
  if (!test && file.size > 4 * 1024 * 1024) throw new Error("Elige una foto de hasta 4 MB.");
  const headers = { Authorization: "Bearer " + await auth.currentUser.getIdToken() };
  if (test) headers["X-Vivero-Test"] = "1";
  const response = await fetch("/.netlify/functions/upload", {
    method: "POST",
    headers,
    body: file,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.url) throw new Error(result.error || "No se pudo subir la foto.");
  return result.url;
}
