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
  ]) assert.equal(paths.resolveResource(root, url), path.resolve(root, relative));
  for (const url of [
    "https://game/src/main.js", "canaan://elsewhere/src/main.js",
    "canaan://game/package.json", "canaan://game/work/save.json",
    "canaan://game/src/../../package.json", "canaan://game/src/%2e%2e%2f%2e%2e%2fsecret",
    "canaan://game/src/%5c..%5csecret", "canaan://game/src/%00",
  ]) assert.equal(paths.resolveResource(root, url), null, url);
});
