import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const root = fileURLToPath(new URL("..", import.meta.url));
let count = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.m?js$/.test(p)) {
      const r = spawnSync(process.execPath, ["--check", p], {
        encoding: "utf8",
      });
      if (r.status) {
        console.error(r.stderr);
        process.exit(1);
      }
      count++;
    }
  }
}
for (const dir of ["src", "scripts", "tests"]) walk(path.join(root, dir));
for (const name of ["salines.png", "portraits.png", "menu.wav"])
  if (!fs.existsSync(path.join(root, "public/assets", name)))
    throw Error("Asset absent : " + name);
console.log(count + " modules vérifiés ; ressources principales présentes.");
