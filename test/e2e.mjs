// Smoke e2e on a phone-sized viewport with the synthetic course: node test/e2e.mjs [baseUrl]
// Uses the locally installed Chrome via playwright-core. Golfr's WebKit harness is the real gate.
import { chromium } from "playwright-core";
const base = process.argv[2] || "http://localhost:4173/";
const exe = process.env.CHROME || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(base); await page.waitForSelector(".hit");
const shot = (n) => page.screenshot({ path: `test/e2e_${n}.png` });
await shot("01_tee");
const scrollable = await page.evaluate(() => document.scrollingElement.scrollHeight > innerHeight || document.scrollingElement.scrollWidth > innerWidth);
console.log("page scrolls:", scrollable);
// double-tap guard: two fast taps must be one shot
await page.tap(".hit"); await page.tap(".hit").catch(() => {});
await page.waitForTimeout(4500); await shot("02_after_drive");
let strokes = 1; let txt = "";
for (let i = 0; i < 12; i++) {
  txt = await page.textContent(".hud");
  if ((await page.$(".hit:disabled")) && !(await page.$(".chip"))) break;
  const label = await page.textContent(".hit span");
  if (i === 0) { await page.tap(".hud"); await shot("03_hud_open"); await page.tap(".hud"); }
  if (label === "PUTT") { await shot(`04_putt_${i}`); }
  if (await page.$(".hit:disabled")) { await page.waitForTimeout(3000); continue; }
  await page.tap(".hit"); strokes++; await page.waitForTimeout(4500);
}
console.log("taps:", strokes, "| hud:", txt.replace(/\s+/g, " "));
// aim by drag then tap: should move the reticle, not fire
await page.waitForTimeout(3000); await shot("05_next_hole");
const box = await page.locator(".map").boundingBox();
await page.touchscreen.tap(box.x + 150, box.y + 300); await page.waitForTimeout(300); await shot("06_tap_aim");
await page.tap(".side button[aria-label=Menu]"); await page.waitForTimeout(300); await shot("07_menu");
await page.tap(".scrim", { position: { x: 20, y: 40 } });
await page.tap(".dock-side >> nth=0"); await page.waitForTimeout(300); await shot("08_clubs");
console.log("errors:", errors.length ? errors.join(" | ") : "none");
await browser.close();
