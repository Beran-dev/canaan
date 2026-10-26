const { _electron: electron } = require("playwright");
const { mkdtemp, mkdir, writeFile } = require("node:fs/promises");
const path = require("node:path");
const assert = require("node:assert/strict");

(async () => {
  const root = path.resolve(__dirname, "..");
  const output = path.join(root, "work/bronze-parchment");
  await mkdir(output, { recursive: true });
  const profile = await mkdtemp(path.join(output, "profile-"));
  const executablePath =
    process.argv[2] ||
    path.join(root, "out/bronze-parchment/Canaan-win32-x64/Canaan.exe");
  const env = { ...process.env, CANAAN_TEST_USER_DATA: profile };
  delete env.ELECTRON_RUN_AS_NODE;
  const desktop = await electron.launch({ executablePath, env });
  try {
    const page = await desktop.firstWindow();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.locator("[data-start]").click();
    await page.locator("[data-seed]").fill("20261025");
    await page.locator("[data-depart]").click();
    await page.waitForSelector('.v2-shell[data-resolving="false"]');
    const sizes = [];
    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
      [900, 700],
      [390, 690],
    ]) {
      await desktop.evaluate(
        ({ BrowserWindow }, size) =>
          BrowserWindow.getAllWindows()[0].setContentSize(...size),
        [width, height],
      );
      await page.waitForTimeout(150);
      await page.screenshot({
        path: path.join(output, `plateau-${width}.png`),
      });
      sizes.push(
        await page.evaluate(() => ({
          width: innerWidth,
          height: innerHeight,
          document: [
            document.documentElement.scrollWidth,
            document.documentElement.scrollHeight,
          ],
          board: (() => {
            const e = document.querySelector(".board");
            return [e.clientHeight, e.scrollHeight];
          })(),
          clipped: [...document.querySelectorAll(".objective-content")].map(
            (e) => ({
              title: e.querySelector("h2").textContent,
              height: e.clientHeight,
              scroll: e.scrollHeight,
            }),
          ),
          tokens: [
            ...document.querySelectorAll(".hand-cards .bronze-token"),
          ].map((e) => ({
            name: e.querySelector(".card-name").textContent,
            height: e.getBoundingClientRect().height,
          })),
        })),
      );
      const measured = sizes.at(-1);
      assert.deepEqual(measured.document, [width, height]);
      assert.ok(
        measured.clipped.every((o) => o.scroll <= o.height + 1),
        JSON.stringify(measured.clipped),
      );
      const badge = page.locator(".reward-icon").first();
      await badge.focus();
      await page.waitForSelector(".reward-tooltip:popover-open");
      const box = await page
        .locator(".reward-tooltip:popover-open")
        .boundingBox();
      assert.ok(
        box.x >= 0 &&
          box.y >= 0 &&
          box.x + box.width <= width &&
          box.y + box.height <= height,
      );
      await page.screenshot({
        path: path.join(output, `infobulle-${width}.png`),
      });
      await page.locator("[data-rules]").focus();
      if (width === 390) {
        await page.locator(".board").hover();
        await page.mouse.wheel(0, 450);
        await page.waitForTimeout(200);
        assert.ok(await page.locator(".board").evaluate((e) => e.scrollTop > 0));
        await page.screenshot({ path: path.join(output, "plateau-390-defile.png") });
      }
    }
    await desktop.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].setContentSize(1440, 900),
    );
    const member = page
      .locator(".hand-cards .bronze-token:not(.power-card)")
      .first();
    await member.click();
    const beforeRewardClick = await page.evaluate(() =>
      localStorage.getItem("canaan.v2.journey-save"),
    );
    await page.locator(".reward-icon").first().click();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("canaan.v2.journey-save")),
      beforeRewardClick,
    );
    await page
      .locator(".secondary-objective .objective-target:not(:disabled)")
      .first()
      .click();
    await page.waitForSelector('.v2-shell[data-resolving="false"]');
    assert.equal(await page.locator(".member-token").count(), 1);
    const member2 = page
      .locator(".hand-cards .bronze-token:not(.power-card)")
      .first();
    await member2.dragTo(page.locator(".secondary-objective").nth(1));
    await page.waitForSelector('.v2-shell[data-resolving="false"]');
    assert.equal(await page.locator(".member-token").count(), 2);
    await page.screenshot({ path: path.join(output, "affectations.png") });
    await page.locator(".hand-cards .power-card").first().dblclick();
    await page.waitForSelector('.v2-shell[data-resolving="false"]');
    const playedPower = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("canaan.v2.journey-save")).commands.some(
        (c) => c.type === "PLAY_POWER",
      ),
    );
    assert.ok(playedPower);
    // Exercise all real reward effect badges independently of which encounters are drawn.
    const badgeCoverage = await page.evaluate(async () => {
      const { saltRegion } = await import("/src/content/v2/salt-region.js");
      const { RewardIcons } = await import("/src/ui/v2/RewardIcons.js");
      const dialog = document.querySelector("dialog");
      dialog.replaceChildren();
      for (const o of saltRegion.region.encounters) {
        const heading = document.createElement("h3");
        heading.textContent = o.title;
        dialog.append(heading, RewardIcons(o, 10));
      }
      dialog.showModal();
      return dialog.querySelectorAll(".reward-icon").length;
    });
    await page.screenshot({ path: path.join(output, "recompenses.png") });
    await page.evaluate(() => document.querySelector("dialog").close());
    // Render actual support previews through the shared choice component, on a test snapshot.
    await page.evaluate(async () => {
      const { CardChoices } = await import("/src/ui/v2/CardChoices.js");
      const { SUPPORT_POWERS } =
        await import("/src/content/v2/support-powers.js");
      const { JourneySession } =
        await import("/src/application/v2/JourneySession.js");
      const session = new JourneySession();
      session.restore(
        JSON.parse(localStorage.getItem("canaan.v2.journey-save")),
      );
      const dialog = document.querySelector("dialog");
      dialog.replaceChildren(
        CardChoices(
          session.getState(),
          {
            title: "Choisir un pouvoir de soutien",
            options: SUPPORT_POWERS.map((cardPreview) => ({
              id: cardPreview.id,
              cardPreview,
            })),
          },
          () => {},
        ),
      );
      dialog.showModal();
    });
    await page.screenshot({ path: path.join(output, "offre-1440.png") });
    await desktop.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].setContentSize(390, 690),
    );
    await page.screenshot({ path: path.join(output, "offre-390.png") });
    assert.deepEqual(errors, []);
    const result = {
      executablePath,
      profile,
      sizes,
      assigned: 2,
      rewardClickDoesNotAssign: true,
      playedPower,
      badgeCoverage,
      errors,
    };
    await writeFile(
      path.join(output, "visual-smoke.json"),
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result, null, 2));
  } finally {
    const stopped = new Promise((resolve) =>
      desktop.process().once("exit", resolve),
    );
    await desktop.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows().forEach((w) => w.close()),
    );
    await stopped;
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
