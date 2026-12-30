import { defaultLocalProducts } from "./plants.js";

// Nginx sirve este módulo como /js/backend.js solo en Docker.
export const local = true;
export const auth = null;
export const db = null;
async function requireSession() {
  const response = await fetch("/local/session", { cache: "no-store" });
  if (response.status !== 204) {
    location.replace("/admin.html");
    throw new Error("Sesión local finalizada");
  }
}

export async function onAuthStateChanged(_, callback) {
  await requireSession();
  callback({ local: true });
  window.addEventListener("pageshow", event => {
    if (event.persisted) location.reload();
  });
  window.addEventListener("pagehide", () => document.getElementById("dashboardSection").classList.add("hidden"));
  window.addEventListener("focus", requireSession);
  setInterval(requireSession, 30000);
}
export async function signOut() {
  const result = await fetch("/local/logout", { method: "POST" });
  if (result.ok) location.replace("/admin.html");
  else alert("No se pudo cerrar la sesión. Intenta nuevamente.");
}
export const serverTimestamp = Date.now;
export const collection = (_, name) => name;
export const doc = (_, name, id) => ({ name, id });
export const orderBy = field => field;
export const query = (name, field) => ({ name, field });

const initial = {
  products: defaultLocalProducts,
  categories: [
    { id: "sombra", name: "Sombra e interior" },
    { id: "florales", name: "Flores y sol" },
    { id: "ornamental", name: "Ornamentales y palmas" },
    { id: "huerto", name: "Cítricos y huerto" },
  ],
};
const key = name => "vivero.demo.v1." + name;
const read = name => JSON.parse(localStorage.getItem(key(name))) ?? [...initial[name]];
const save = (name, rows) => localStorage.setItem(key(name), JSON.stringify(rows));

export function getDocs({ name, field }) {
  const rows = read(name);
  if (field === "name") rows.sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (field === "createdAt") rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return {
    empty: !rows.length,
    size: rows.length,
    forEach: fn => rows.forEach(row => fn({ id: row.id, data: () => row })),
  };
}

export async function setDoc({ name, id }, data) {
  await requireSession();
  const rows = read(name).filter(row => row.id !== id);
  save(name, [...rows, { ...data, id }]);
}
export const addDoc = (name, data) => setDoc(doc(db, name, crypto.randomUUID()), data);
export async function updateDoc({ name, id }, data) {
  await requireSession();
  save(name, read(name).map(row => row.id === id ? { ...row, ...data } : row));
}
export async function deleteDoc({ name, id }) {
  await requireSession();
  save(name, read(name).filter(row => row.id !== id));
}

export async function uploadImage(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.78);
}
