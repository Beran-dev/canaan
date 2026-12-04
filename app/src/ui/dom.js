export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function html(markup) {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  return template.content.firstElementChild;
}
/** Small cross at the top right of an information window (Échap and a click outside close it too). */
export function closeButton(onClose, label = "Fermer") {
  const button = html(`<button type="button" class="dialog-close" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"><span aria-hidden="true">×</span></button>`);
  button.onclick = onClose;
  return button;
}
export function replace(container, node) {
  container.replaceChildren(node);
}
