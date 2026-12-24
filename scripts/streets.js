import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 200));
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text().slice(0, 250));
      console.log(errors.at(-1));
    }
  });
  await p.context().setOffline(true);
  await p.goto(new URL("../Vancouver.html", import.meta.url).href);
  await p.waitForSelector("#load", { state: "detached", timeout: 60000 });
  const check = async (name) => {
    await p.waitForFunction(
      (name) => document.querySelector("#zone")?.textContent === name,
      name,
      { timeout: 5000 },
    );
    await p.waitForTimeout(800);
    await p.screenshot({
      path:
        "views/" +
        (p.url().includes("?film") ? "film" : "street") +
        name.replaceAll(" ", "") +
        ".jpg",
    });
    console.log(name, await p.locator("#objective").textContent());
  };
  async function hood(name) {
    await p.keyboard.press("c");
    await p.keyboard.press("c");
    await p.keyboard.press("h");
    await p.waitForSelector("#hud", { state: "hidden" });
    await p.waitForTimeout(750);
    await p.screenshot({ path: "views/hood" + name + ".jpg", quality: 95 });
    await p.keyboard.press("v");
    await p.waitForTimeout(900);
    await p.screenshot({ path: "views/survey" + name + ".jpg", quality: 95 });
    await p.keyboard.press("v");
    await p.keyboard.press("h");
    await p.keyboard.press("c");
    await p.waitForSelector("#hud", { state: "visible" });
  }
  await check("Gastown");
  await hood("Gastown");
  await p.keyboard.press("m");
  await p.waitForSelector("#big");
  await p.screenshot({ path: "views/map.jpg" });
  await p.locator('[data-route="1"]').click();
  await p.waitForFunction(() =>
    document.querySelector("#turn").textContent.includes("Richards"),
  );
  await p.keyboard.press("c");
  await p.keyboard.press("c");
  await p.keyboard.down("w");
  await p.waitForFunction(
    () => +document.querySelector("#speed").textContent > 58,
  );
  await p.screenshot({ path: "views/WaterDrive.jpg", quality: 94 });
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#balance").textContent) < 0.85,
    null,
    { timeout: 30000 },
  );
  await p.keyboard.up("w");
  await p.keyboard.press("m");
  await p.waitForSelector("#big");
  await p.screenshot({ path: "views/DriveMap.jpg", quality: 94 });
  await p.locator('[data-index="1"]').click();
  await check("Canada Place");
  await hood("CanadaPlace");
  await p.keyboard.press("Numpad1");
  await check("Lions Gate Bridge");
  await hood("LionsGateBridge");
  await p.keyboard.down("w");
  await p.waitForFunction(
    () => +document.querySelector("#speed").textContent > 34,
  );
  await p.keyboard.up("w");
  await p.evaluate(() =>
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "3" })),
  );
  await check("Gastown");
  await p.keyboard.press("f");
  await p.waitForSelector("#dash", { state: "hidden" });
  await p.keyboard.press("f");
  await p.waitForSelector("#dash");
  await Promise.all([
    p.waitForURL("**/*?film"),
    p.locator("#travel a").click(),
  ]);
  await p.waitForSelector("#zone", { state: "attached", timeout: 60000 });
  await p.waitForSelector("#load", { state: "detached", timeout: 60000 });
  await p.keyboard.press("2");
  await check("Canada Place");
  for (const [n, name] of [
    [3, "Gastown"],
    [1, "Lions Gate Bridge"],
  ]) {
    await p.keyboard.press(String(n));
    await check(name);
  }
  await Promise.all([
    p.waitForURL("**/*?streets"),
    p.locator("#travel a").click(),
  ]);
  await p.waitForSelector("#zone", { state: "visible", timeout: 60000 });
  await check("Gastown");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
