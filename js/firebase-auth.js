import { firebaseWebKey } from "./firebase-web.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { initializeAuth, inMemoryPersistence } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";

import { projectId } from "./admin-access.js";
const firebaseConfig = {
  apiKey: firebaseWebKey,
  authDomain: "vivero-web-3776a.firebaseapp.com",
  projectId,
  storageBucket: "vivero-web-3776a.firebasestorage.app",
  messagingSenderId: "799570652318",
  appId: "1:799570652318:web:e162da39f86dee26245f8f",
  measurementId: "G-9P5ZXKRD5N"
};

export const app = initializeApp(firebaseConfig);
export const auth = initializeAuth(app, { persistence: inMemoryPersistence });
auth.languageCode = "es";
