// Run on an isolated localhost preview with public/course.json. No external traffic.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const base = "http://127.0.0.1:5173/";
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    headless: true,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    await p.route("**/*", (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    );
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = (t) => p.getByText(t, { exact: true }).first().tap();
    const snap = async (n) => {
      await p.waitForTimeout(200);
      if (process.env.CAPTURE)
        await p.screenshot({ path: process.env.CAPTURE + "/" + n + ".png" });
    };
    const career = async () => {
      await tap("Career");
      await tap("Club Career · Build your golfer");
      await p.waitForSelector(".cc");
    };
    // The regular app refreshes savedAt on boot. Compare the actual profile, settings and checkpoint.
    const original = () =>
      p.evaluate(() => {
        const regular = JSON.parse(
          localStorage.getItem("newport-save") || "null",
        );
        if (regular) delete regular.savedAt;
        return [regular, localStorage.getItem("newport-resume-round-v1")];
      });
    const save = () =>
      p.evaluate(() =>
        JSON.parse(localStorage.getItem("newport-club-v1:guest")),
      );
    await p.goto(base);
    await career();
    const prior = await original();
    await snap("lobby");
    await tap("Play 3 holes");
    await snap("shot");
    await p.tap(".ccdock .green");
    await p.waitForFunction(
      () => !document.querySelector(".ccdock button:disabled"),
    );
    const after = await save();
    await p.reload();
    await career();
    assert.deepEqual(await save(), after);
    for (let i = 0; i < 30 && (await p.locator(".ccdock").count()); i++) {
      await p.tap(".ccdock .green");
      await p.waitForFunction(
        () => !document.querySelector(".ccdock button:disabled"),
      );
    }
    await p.getByText("Train golfer").waitFor();
    await snap("prize");
    await tap("Skills");
    await p.locator(".ccrow button").first().tap();
    await snap("skills");
    await tap("Pro Shop");
    await p.getByLabel("Launch 01").tap();
    await snap("gear");
    await tap("Season");
    await snap("up");
    assert.match(await p.locator(".cc").innerText(), /198 yd/);
    const earned = await save();
    assert.deepEqual(earned.ranks, [1, 0, 0, 0]);
    assert.deepEqual(earned.gear, [0, -1, -1, -1]);
    await tap("Exit");
    assert.deepEqual(await original(), prior);
    await p.reload();
    await career();
    assert.deepEqual(await save(), earned);
    await p.setViewportSize({ width: 320, height: 640 });
    assert(
      await p.locator(".cc").evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: phone flow, reload, first event, spend, fit, isolation, 320px",
      earned,
    );
  } finally {
    await browser.close();
  }
})();
