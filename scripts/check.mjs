import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { categorizedGallery } from "../js/gallery.js";
import { defaultLocalProducts } from "../js/plants.js";
import { photo } from "../js/media.js";

const files = new Set(readdirSync("dist", { recursive: true }).map(p => p.replaceAll("\\", "/")));
const paths = new Set();
for (const page of ["index", "admin", "cotizacion", "tarjeta"]) {
  const html = readFileSync("dist/" + page + ".html", "utf8");
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, "IDs duplicados en " + page);
  for (const [, path] of html.matchAll(/(?:src|href|data-image)="\.\/([^"]+)"/g)) paths.add(path);
}
for (const { basePath, images } of categorizedGallery) {
  for (const { file } of images) paths.add(photo(basePath + file).slice(2));
}
for (const product of defaultLocalProducts) paths.add(photo(product.imageUrl).slice(2));
const admin = readFileSync("dist/js/admin.js", "utf8");
for (const [, file] of admin.matchAll(/img: "([^"]+)"/g)) paths.add(photo("./assets/images/" + file).slice(2));
assert.deepEqual([...paths].filter(path => !files.has(path)), []);
assert.deepEqual([...files].filter(path => /(^|\/)(\.git|Cotizaciones|docker)(\/|$)|\.(docx?|xlsx?|pdf|yaml|toml)$/i.test(path)), []);
console.log(paths.size + " rutas verificadas en dist");
