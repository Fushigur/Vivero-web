export { auth, db } from "./firebase-config.js";
export {
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
export {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  updateDoc,
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";

export const local = false;

export async function uploadImage(file) {
  const upload = await import("./upload.js");
  return upload.uploadImage(file);
}
