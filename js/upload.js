import { auth } from "./firebase-auth.js";

export async function uploadImage(file) {
  if (!auth.currentUser) throw new Error("Inicia sesión de nuevo.");
  if (file.size > 4 * 1024 * 1024) throw new Error("Elige una foto de hasta 4 MB.");
  const response = await fetch("/.netlify/functions/upload", {
    method: "POST",
    headers: { Authorization: "Bearer " + await auth.currentUser.getIdToken() },
    body: file,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.url) throw new Error(result.error || "No se pudo subir la foto.");
  return result.url;
}
