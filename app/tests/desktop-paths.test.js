import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import paths from "../desktop/paths.cjs";

test("desktop serves only bundled public resources", () => {
  const root = path.resolve("example");
  for (const [url, relative] of [
    ["canaan://game/?engine=v2", "index.html"],
    ["canaan://game/src/main.js", "src/main.js"],
    ["canaan://game/public/assets/audio/menu.ogg", "public/assets/audio/menu.ogg"],
    ["canaan://game/launcher/index.html", "launcher/index.html"],
    ["canaan://game/launcher/launcher.js", "launcher/launcher.js"],
    ["canaan://game/package.json", "package.json"],
  ]) assert.equal(paths.resolveResource(root, url), path.resolve(root, relative));
  for (const url of [
    "https://game/src/main.js", "canaan://elsewhere/src/main.js",
    "canaan://game/launcher/Canaan.ps1", "canaan://game/work/save.json",
    "canaan://game/src/../../work/save.json", "canaan://game/src/%2e%2e%2f%2e%2e%2fsecret",
    "canaan://game/src/%5c..%5csecret", "canaan://game/src/%00",
  ]) assert.equal(paths.resolveResource(root, url), null, url);
});

test("the desktop window opens the same home screen as start-canaan.bat", async () => {
  const { readFile } = await import("node:fs/promises");
  const main = await readFile(new URL("../desktop/main.cjs", import.meta.url), "utf8");
  assert.ok(main.includes('loadURL("canaan://game/launcher/index.html")'));
  const app = await readFile(new URL("../src/ui/v2/V2App.js", import.meta.url), "utf8");
  assert.match(app, /renderMenu\(\) \{[\s\S]{0,400}launcher\.home\(\)/);
});
