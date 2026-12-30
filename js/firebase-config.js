import { app } from "./firebase-auth.js";
export { auth } from "./firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";
export const db = getFirestore(app);
