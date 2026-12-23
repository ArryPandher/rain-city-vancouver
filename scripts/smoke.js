import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("evidence", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1536, height: 864 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  page.on("console", (m) => {
    if (
      m.type() === "error" ||
      /WebGL: INVALID|Shader Error|CONTEXT_LOST/.test(m.text())
    ) {
      errors.push(m.text());
      console.error(m.text());
    }
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url());
  });
  await page.context().setOffline(true);
  const url = new URL("../TorontoDrive.html", import.meta.url).href;
  const press = (k) => page.keyboard.press(k);
  const shot = async (name) => {
    await page.waitForTimeout(320);
    await page.screenshot({ path: "evidence/" + name + ".jpg", quality: 94 });
  };
  const check = async (selector, content) =>
    page.waitForFunction(
      ([id, text]) => document.querySelector(id)?.textContent.includes(text),
      [selector, content],
      { timeout: 12000 },
    );
  const open = async (hash = "") => {
    await page.goto(url + hash);
    await page.waitForSelector("#load", { state: "detached" });
    await page.waitForSelector("#objective");
    await page.evaluate(() => document.fonts.ready);
  };
  await open();
  await check("#zone", "Queens Quay");
  await shot("queens-quay");
  await press("g");
  await check("#objective", "Teal drops");
  await press("g");
  await press("c");
  await press("c");
  await press("h");
  await page.waitForSelector("#hud", { state: "hidden" });
  await shot("hood");
  await press("h");
  await press("c");
  await page.keyboard.down("w");
  await page.keyboard.down("Shift");
  await page.waitForFunction(
    () => Number(document.querySelector("#speed").textContent) > 110,
  );
  await page.keyboard.up("Shift");
  await check("#objective", "Checkpoint 2");
  await page.keyboard.up("w");
  await press("m");
  await page.waitForSelector("#big");
  await shot("map");
  await press("Escape");
  await page.waitForSelector("#big", { state: "hidden" });
  await press("r");
  await check("#speed", "000");
  console.log(
    "Quay drive, boost, gate, cameras, map, free roam, recovery passed",
  );
  await press("2");
  await check("#zone", "King Street");
  await shot("king-street");
  await press("f");
  await page.waitForSelector("#dash", { state: "hidden" });
  await page.keyboard.down("d");
  await check("#objective", "Return to your coupe");
  await page.keyboard.up("d");
  await page.keyboard.down("a");
  await page.waitForTimeout(530);
  await page.keyboard.up("a");
  await press("f");
  await check("#objective", "Checkpoint 2");
  await check("#notify", "Patrol");
  console.log("King pickup on foot, re-entry and patrol passed");
  await press("3");
  await check("#zone", "Distillery");
  await shot("distillery");
  await press("f");
  await page.keyboard.down("w");
  await page.keyboard.down("Shift");
  await page.waitForTimeout(1700);
  await shot("walking");
  await page.keyboard.up("w");
  await page.keyboard.up("Shift");
  await press("f");
  await check("#notify", "Move closer");
  await press("3");
  await page.keyboard.down("w");
  await page.keyboard.down("Shift");
  await check("#objective", "Speed gate 2");
  await check("#notify", "Speed streak");
  await page.keyboard.up("w");
  await page.keyboard.up("Shift");
  await press("m");
  await page.waitForSelector("#big");
  await press("1");
  await check("#zone", "Queens Quay");
  await press("h");
  await page.waitForSelector("#hud", { state: "hidden" });
  await press("h");
  await page.waitForSelector("#hud");
  console.log(
    "Mills sprint, remote entry rejection, speed bonus, paused jump, HUD passed",
  );
  for (const [key, name] of [
    ["4", "skyline"],
    ["5", "streetcar"],
    ["6", "mill"],
  ]) {
    await press(key);
    await page.waitForSelector("#hud", { state: "hidden" });
    await shot(name);
    await page.keyboard.down("w");
    await page.waitForSelector("#hud", { state: "visible" });
    await page.waitForFunction(
      () => Number(document.querySelector("#speed").textContent) > 8,
    );
    await page.keyboard.up("w");
  }
  console.log(
    "All three live roadside views passed including transition to driving",
  );
  for (let [hash, name] of [
    ["#king", "King Street"],
    ["#mills", "Distillery"],
  ]) {
    await page.goto("about:blank");
    await open(hash);
    await check("#zone", name);
  }
  assert.deepEqual(errors, []);
  console.log(
    "Offline Chrome passed including direct scene links, no HTTP requests or page/console errors",
  );
} finally {
  await browser.close();
}
