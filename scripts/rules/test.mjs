import { readFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, setLogLevel } from "firebase/firestore";
import { adminUid } from "./admin-access.mjs";

setLogLevel("silent");
for (let i = 0; i < 60; i++) {
  try { await fetch("http://127.0.0.1:8080/"); break; }
  catch { await wait(500); }
}
const env = await initializeTestEnvironment({
  projectId: "demo-vivero",
  firestore: { host: "127.0.0.1", port: 8080, rules: readFileSync("/checks/firestore.rules", "utf8") },
});
try {
  const admin = env.authenticatedContext(adminUid).firestore();
  const visitors = [env.unauthenticatedContext().firestore(), env.authenticatedContext("otro").firestore()];
  for (const name of ["products", "categories"]) {
    const record = doc(admin, name, "sample");
    await assertSucceeds(setDoc(record, { name: "Planta" }));
    await assertSucceeds(updateDoc(record, { name: "Flor" }));
    for (const db of visitors) {
      await assertSucceeds(getDocs(collection(db, name)));
      await assertSucceeds(getDoc(doc(db, name, "sample")));
      await assertFails(setDoc(doc(db, name, "new"), {name: "Otra"}));
      await assertFails(updateDoc(doc(db, name, "sample"), {name: "Otra"}));
      await assertFails(deleteDoc(doc(db, name, "sample")));
    }
    await assertSucceeds(deleteDoc(record));
  }
  for (const db of [admin, ...visitors]) {
    for (const path of ["private/doc", "products/sample/private/doc"]) {
      await assertFails(getDoc(doc(db, path)));
      await assertFails(setDoc(doc(db, path), {test:true}));
    }
  }
  console.log("PASS: 38 comprobaciones de Firestore");
} finally {
  await env.cleanup();
}
