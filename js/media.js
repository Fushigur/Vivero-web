const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => entities[char]);

export function photo(url = "") {
  const path = url.replace(/^\.\//, "");
  if (/^(assets\/images|Vivero Ejido Photos)\/.*\.(jpe?g|png)$/i.test(path)) {
    return "./assets/webp/" + path + ".webp";
  }
  return url;
}
