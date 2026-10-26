const path = require("node:path");

function resolveResource(root, address) {
  const url = new URL(address);
  if (url.protocol !== "canaan:" || url.host !== "game") return null;
  const name = decodeURIComponent(url.pathname);
  if (name.includes("\\") || name.includes("\0")) return null;
  const relative = name === "/" ? "index.html" : name.slice(1);
  if (relative !== "index.html" && !relative.startsWith("src/") && !relative.startsWith("public/")) return null;
  const target = path.resolve(root, relative);
  const inside = path.relative(root, target);
  return inside && !inside.startsWith("..") && !path.isAbsolute(inside) ? target : null;
}

module.exports = { resolveResource };
