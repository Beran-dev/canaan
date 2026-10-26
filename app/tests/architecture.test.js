import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const root = new URL("../src/", import.meta.url);
function sources(url) {
  return fs
    .readdirSync(url, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? sources(new URL(e.name + "/", url))
        : e.name.endsWith(".js")
          ? [new URL(e.name, url)]
          : [],
    );
}
test("domain and content do not import UI, application or browser infrastructure", () => {
  for (const layer of ["domain", "content"])
    for (const file of sources(new URL(layer + "/", root))) {
      const text = fs.readFileSync(file, "utf8");
      for (const match of text.matchAll(/from\s+["']([^"']+)["']/g)) {
        const target = new URL(match[1], file);
        assert(
          !/\/(ui|application|infrastructure)\//.test(target.pathname),
          file.pathname + " imports " + match[1],
        );
      }
      assert(!/\b(document|window)\./.test(text));
      assert(!text.includes("Math.random("));
    }
});
test("the new application never imports or loads the prototype", () => {
  for (const file of sources(root)) {
    const text = fs.readFileSync(file, "utf8");
    assert(!/prototype[\/\\]/.test(text), file.pathname);
  }
});
