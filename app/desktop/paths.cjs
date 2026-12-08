const path = require("node:path");

const LAUNCHER = ["launcher/index.html", "launcher/launcher.css", "launcher/launcher.js", "launcher/canaan.ico"];

function resolveResource(root, address) {
  const url = new URL(address);
  if (url.protocol !== "canaan:" || url.host !== "game") return null;
  const name = decodeURIComponent(url.pathname);
  if (name.includes("\\") || name.includes("\0")) return null;
  const relative = name === "/" ? "index.html" : name.slice(1);
  // The home screen (launcher) is the only menu: its page, style, script and icon, and the
  // version number it shows (package.json).
  const allowed = ["index.html", "package.json", ...LAUNCHER].includes(relative) || relative.startsWith("src/") || relative.startsWith("public/");
  if (!allowed) return null;
  const target = path.resolve(root, relative);
  const inside = path.relative(root, target);
  return inside && !inside.startsWith("..") && !path.isAbsolute(inside) ? target : null;
}

module.exports = { resolveResource, LAUNCHER };
