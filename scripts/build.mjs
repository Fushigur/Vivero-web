import { cpSync, mkdirSync, readdirSync, existsSync } from "node:fs";

// Evitar que un archivo residual se publique por error.
const output = "dist";
mkdirSync(output, { recursive: true });
const files = [
  "index.html", "admin.html", "cotizacion.html", "tarjeta.html",
  "robots.txt", "sitemap.xml", "google3e78f3f70ae9d396.html",
  "assets/webp", "assets/vendor", "css", "js",
];
for (const entry of readdirSync(output, { recursive: true, encoding: "utf8" })) {
  const name = entry.replaceAll("\\", "/");
  if (!existsSync(name) || !files.some(file => name === file || name.startsWith(file + "/") || file.startsWith(name + "/"))) {
    throw new Error("Archivo fuera de la lista de publicación: " + name);
  }
}
for (const file of files) {
  cpSync(file, output + "/" + file, { recursive: true });
}
