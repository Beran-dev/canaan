const { _electron: electron } = require("playwright");
const { mkdtemp, mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const output = path.resolve(__dirname, "../work/electron");
  await mkdir(output, { recursive: true });
  const profile = await mkdtemp(path.join(output, "audio-profile-"));
  const executablePath = process.argv[2] || path.resolve(__dirname, "../out/Canaan-win32-x64/Canaan.exe");
  const env = { ...process.env, CANAAN_TEST_USER_DATA: profile };
  delete env.ELECTRON_RUN_AS_NODE;
  const desktop = await electron.launch({ executablePath, env });
  try {
    const page = await desktop.firstWindow();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const cdp = await page.context().newCDPSession(page);
    async function tracks() {
      const { result: prototype } = await cdp.send("Runtime.evaluate", { expression: "HTMLAudioElement.prototype" });
      const { objects } = await cdp.send("Runtime.queryObjects", { prototypeObjectId: prototype.objectId });
      const { result } = await cdp.send("Runtime.callFunctionOn", {
        objectId: objects.objectId,
        functionDeclaration: "function() { return this.map(t => ({ src: t.src, paused: t.paused, time: t.currentTime, volume: t.volume })); }",
        returnByValue: true,
      });
      await cdp.send("Runtime.releaseObject", { objectId: objects.objectId });
      await cdp.send("Runtime.releaseObject", { objectId: prototype.objectId });
      return result.value;
    }
    async function sample() {
      await page.locator("[data-start]").waitFor();
      // Observe real media elements without clicking or calling unlock/play.
      await new Promise((resolve) => setTimeout(resolve, 1600));
      return tracks();
    }
    const initial = await sample();
    const menu = initial.find((t) => t.src.endsWith("/menu.wav"));
    assert.ok(menu && !menu.paused && menu.time > 0 && menu.volume > 0, JSON.stringify(initial));
    await page.evaluate(() => localStorage.setItem("canaan.audio.v1", JSON.stringify({ muted: true, music: 0.35, effects: 0.3 })));
    await page.reload();
    const muted = await sample();
    assert.ok(muted.length >= 2 && muted.every((t) => t.paused && t.volume === 0));
    await page.evaluate(() => localStorage.setItem("canaan.audio.v1", JSON.stringify({ muted: false, music: 0, effects: 0.3 })));
    await page.reload();
    const zero = await sample();
    assert.ok(zero.length >= 2 && zero.every((t) => t.paused && t.volume === 0));
    assert.deepEqual(errors, []);
    const result = { executablePath, profile, initial, muted, zero, errors };
    await writeFile(path.join(output, "audio-smoke.json"), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } finally {
    const stopped = new Promise((resolve) => desktop.process().once("exit", resolve));
    await desktop.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().forEach((w) => w.close()));
    await stopped;
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
