const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

async function optimize() {
  for (const dir of ["assets/images", "Vivero Ejido Photos"]) {
    for (const file of fs.readdirSync(dir, { recursive: true })) {
      if (!/\.(jpe?g|png)$/i.test(file)) continue;
      const source = path.join(dir, file);
      const out = path.join("assets/webp", source + ".webp");
      if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(source).mtimeMs) continue;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const size = file === "IMG_20250820_103934_4.jpg" ? 1920 : 1200;
      await sharp(source).rotate()
        .resize(size, size, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 }).toFile(out);
    }
  }
}
optimize();
