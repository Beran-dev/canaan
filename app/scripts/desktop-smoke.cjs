// Requires Playwright as a development tool (or supplied through NODE_PATH).
const { _electron: electron } = require("playwright");
const { mkdtemp, mkdir, readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const root = path.resolve(__dirname, "..");
  const output = path.join(root, "work", "electron");
  await mkdir(output, { recursive: true });
  const profile = await mkdtemp(path.join(output, "profile-"));
  const executablePath = process.argv[2] || path.join(root, "out/Canaan-win32-x64/Canaan.exe");
  const env = { ...process.env, CANAAN_TEST_USER_DATA: profile };
  delete env.ELECTRON_RUN_AS_NODE;
  let desktop;
  const errors = [];
  async function close() {
    // Close through the window, so app lifecycle matches the tester's action.
    const stopped = new Promise((resolve) => desktop.process().once("exit", resolve));
    await desktop.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().forEach((w) => w.close()));
    await Promise.race([stopped, new Promise((_, reject) => setTimeout(() => reject(Error("Electron did not exit")), 15000).unref())]);
  }
  async function launch() {
    console.log("Launching", executablePath);
    desktop = await electron.launch({ executablePath, env });
    const page = await desktop.firstWindow();
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(20000);
    await page.locator("[data-start]").waitFor();
    return page;
  }
  try {
    let page = await launch();
    assert.equal(page.url(), "canaan://game/?engine=v2");
    await page.evaluate(() => localStorage.setItem("canaan.animation-speed", "4"));
    await page.reload();
    await page.locator("[data-start]").click();
    await page.locator("[data-seed]").fill("20261025");
    await page.locator("[data-difficulty]").selectOption("hard");
    await page.locator("[data-depart]").click();
    await page.locator(".end-turn").waitFor();
    const assets = await page.evaluate(async () => {
      const image = new Image();
      image.src = "canaan://game/public/assets/salines.png";
      await image.decode();
      const { ASSETS } = await import("/src/infrastructure/assets.js");
      const context = new AudioContext();
      const audio = [];
      for (const url of [ASSETS.menuMusic, "/public/assets/audio/journey.wav", "/public/assets/audio/draw.wav"]) {
        const response = await fetch(url);
        if (!response.ok) throw Error("Audio unavailable: " + url);
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        audio.push(buffer.duration);
      }
      await context.close();
      return { width: image.naturalWidth, audio,
        storage: localStorage.getItem("canaan.v2.journey-save") };
    });
    assert.ok(assets.width > 0);
    assert.ok(assets.storage);
    console.log("Plateau and storage loaded");
    await page.screenshot({ path: path.join(output, "plateau.png") });
    await close();
    console.log("Closed; restarting");
    page = await launch();
    await page.locator("[data-resume]").click();
    await page.locator(".end-turn").waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem("canaan.v2.journey-save")), assets.storage);
    console.log("Resume verified");
    // Reach a real terminal state by playing empty turns, then use the actual export button.
    for (let turn = 0; turn < 40 && !await page.locator("[data-export]").count(); turn++) {
      console.log("Empty turn", turn + 1);
      await page.locator(".end-turn").click();
      await page.waitForFunction(() => document.querySelector("[data-export]") || document.querySelector('.v2-shell[data-resolving="false"]'));
    }
    await page.locator("[data-export]").waitFor();
    const reportPath = path.join(output, "bilan-exporte.json");
    await desktop.evaluate(({ session }, destination) => {
      globalThis.canaanDownload = new Promise((resolve, reject) => {
        session.defaultSession.once("will-download", (_event, item) => {
          item.setSavePath(destination);
          item.once("done", (_event, state) => state === "completed" ? resolve(item.getFilename()) : reject(Error(state)));
        });
      });
    }, reportPath);
    await page.locator("[data-export]").click();
    await desktop.evaluate(() => globalThis.canaanDownload);
    const report = JSON.parse(await readFile(reportPath, "utf8"));
    assert.equal(report.save.options.seed, 20261025);
    assert.equal(report.save.options.difficulty, "hard");
    await page.screenshot({ path: path.join(output, "bilan.png") });
    assert.deepEqual(errors, []);
    const result = { executablePath, profile, assets: { width: assets.width, audio: assets.audio }, resume: true, export: reportPath, errors };
    await writeFile(path.join(output, "smoke.json"), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
  } finally { if (desktop && desktop.process().exitCode === null) await close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
