import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });
  p.on("requestfailed", (r) => errors.push(r.url().slice(0, 120)));
  await p.context().setOffline(true);
  await p.goto(new URL("../Inlet.html", import.meta.url).href);
  await p.waitForSelector("#load", { state: "detached", timeout: 60000 });
  mkdirSync("views", { recursive: true });
  const key = (k) => p.keyboard.press(k);
  for (const [n, label, name] of [
    ["1", "Lions Gate Bridge", "lions-gate"],
    ["2", "Canada Place", "canada-place"],
    ["3", "Gastown", "gastown"],
  ]) {
    await key(n);
    await p.waitForFunction(
      (label) => document.querySelector("#zone").textContent === label,
      label,
    );
    await key("h");
    await p.waitForSelector("#hud", { state: "hidden" });
    await p.waitForTimeout(850);
    await p.screenshot({ path: "views/" + name + ".jpg", quality: 95 });
    let fps = await p.evaluate(async () => {
      let t = performance.now();
      for (let i = 0; i < 60; i++) await new Promise(requestAnimationFrame);
      return Math.round(60000 / (performance.now() - t));
    });
    console.log(label, fps, "fps");
    await key("h");
    if (n !== "1") {
      await key("c");
      await p.waitForTimeout(350);
      await key("f");
      await p.waitForSelector("#dash");
      await key("f");
      await p.waitForSelector("#dash", { state: "hidden" });
      await p.keyboard.down("w");
      await p.waitForTimeout(370);
      await p.keyboard.up("w");
    }
    await p.mouse.move(580, 380);
    await p.mouse.down();
    await p.mouse.move(950, 380, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(280);
  }
  await key("m");
  await p.waitForSelector("#big");
  await key("1");
  await p.waitForSelector("#big", { state: "hidden" });
  // Verify that a take holds its frame and gives control back to free roam.
  await key("3");
  await p.waitForFunction(
    () => document.querySelector("#zone").textContent === "Gastown",
  );
  await key("4");
  await p.waitForSelector("#hud", { state: "hidden" });
  await p.waitForTimeout(400);
  await key("Space");
  await p.waitForTimeout(200);
  const still = await p.screenshot();
  await p.waitForTimeout(270);
  assert.ok(
    still.equals(await p.screenshot()),
    "film hold must keep the same pixels",
  );
  await key("Space");
  await p.waitForTimeout(400);
  assert.ok(
    !still.equals(await p.screenshot()),
    "film should move after resuming",
  );
  for (const keyName of ["5", "6", "6"]) {
    await key(keyName);
    await p.waitForTimeout(240);
    assert.ok(await p.locator("#hud").isHidden());
  }
  await key("Escape");
  await p.waitForSelector("#hud", { state: "visible" });
  assert.equal(await p.locator("#zone").textContent(), "Gastown");
  await key("f");
  await p.waitForSelector("#dash");
  console.log(
    "Filming passed hold, resume, switch, replay, return and re-entry",
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
