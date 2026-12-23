import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 760 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.context().setOffline(true);
  await page.goto(new URL("../Inlet.html", import.meta.url).href);
  await page.waitForSelector("#load", { state: "detached" });
  await page.screenshot({ path: "opening.jpg", quality: 94 });
  const press = (k) => page.keyboard.press(k);
  await press("f");
  await page.waitForSelector("#dash", { state: "hidden" });
  await press("f");
  await page.waitForSelector("#dash");
  await press("g");
  await page.getByText("Teal drops", { exact: false }).first().waitFor();
  await press("g");
  await page.waitForSelector("#pin");
  await press("c");
  await press("c");
  await page.waitForTimeout(450);
  await page.screenshot({ path: "hood.jpg" });
  await press("c");
  await page.keyboard.down("w");
  await page.keyboard.down("Shift");
  await page.waitForFunction(
    () => Number(document.querySelector("#speed").textContent) > 110,
  );
  await page.keyboard.up("Shift");
  await page.waitForFunction(
    () =>
      document.querySelector("#objective").textContent.includes("Checkpoint"),
    null,
    { timeout: 55000 },
  );
  await page.keyboard.up("w");
  await press("m");
  await page.waitForSelector("#big");
  const checkpoint = await page.locator("#objective").textContent();
  await press("2");
  await page.waitForSelector("#resumeRun");
  await page.locator('[data-index="2"]').click();
  await page.waitForFunction(
    () => document.querySelector("#zone").textContent === "Gastown",
  );
  await page.locator("#resumeRun").click();
  await page.waitForFunction(
    (c) => document.querySelector("#objective").textContent === c,
    checkpoint,
  );
  await press("m");
  await page.waitForSelector("#big");
  await press("Escape");
  await page.waitForSelector("#big", { state: "hidden" });
  await press("r");
  await page.waitForFunction(
    () => Number(document.querySelector("#speed").textContent) === 0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Offline Chrome passed opening, walking mode, re-entry, roam, cameras, boost, first checkpoint, map, resume and recovery",
  );
} finally {
  await browser.close();
}
