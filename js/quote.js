export function createQuote(products) {
  const selected = new Map();
  const dialog = document.querySelector("#quoteDialog");
  const open = document.querySelector("#quoteOpen");
  const list = document.querySelector("#quoteList");
  const send = document.querySelector("#quoteSend");
  open.onclick = () => dialog.showModal();

  function refresh() {
    list.replaceChildren();
    for (const [id, quantity] of selected) {
      const product = products.find(p => p.id === id);
      const row = document.createElement("li");
      const label = document.createElement("label");
      label.textContent = product.name;
      const count = document.createElement("input");
      count.type = "number";
      count.min = 1;
      count.max = 999;
      count.value = quantity;
      count.setAttribute("aria-label", "Cantidad de " + product.name);
      count.onchange = () => {
        const next = Math.min(999, Math.max(1, Math.floor(Number(count.value))));
        selected.set(id, next);
        count.value = next;
        updateLink();
      };
      const remove = document.createElement("button");
      remove.textContent = "Quitar";
      remove.onclick = () => toggle(product);
      label.append(count);
      row.append(label, remove);
      list.append(row);
    }
    open.hidden = !selected.size;
    open.textContent = "Ver cotización (" + selected.size + ")";
    if (!selected.size) dialog.close();
    document.querySelectorAll(".quote-add").forEach(button => {
      const active = selected.has(button.dataset.product);
      button.textContent = active ? "✓ En cotización · Quitar" : "+ Añadir a cotización";
      button.setAttribute("aria-pressed", String(active));
    });
    updateLink();
  }

  function updateLink() {
    const lines = Array.from(selected, ([id, n]) => n + " × " + products.find(p => p.id === id).name);
    const message = "¡Hola! ¿Me pueden cotizar estas plantas y confirmar disponibilidad?\n" + lines.join("\n");
    send.href = "https://wa.me/529842342665?text=" + encodeURIComponent(message);
  }

  function toggle(product) {
    if (selected.has(product.id)) selected.delete(product.id);
    else selected.set(product.id, 1);
    refresh();
  }

  return { toggle, refresh };
}
