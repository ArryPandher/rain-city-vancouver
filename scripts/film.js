import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { duration } from "../takes.js";
const credits = readFileSync(new URL("../CREDITS.md", import.meta.url), "utf8");
const attribution = [
  "INLET • Vancouver gameplay",
  ...credits.split("\n").slice(4, 7),
  credits.slice(credits.indexOf("## Vancouver scene art")),
].join("\n\n");
const preview = process.argv.includes("--preview");
const fps = preview ? 12 : 24;
const dir = preview ? "qa/rushes" : "views";
mkdirSync(dir, { recursive: true });
if (!preview) writeFileSync(dir + "/Video-Credits.txt", attribution);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal"],
});
try {
  const p = await b.newPage({
    viewport: preview
      ? { width: 960, height: 540 }
      : { width: 1920, height: 1080 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text().slice(0, 300));
    }
  });
  // Advance the real game by one film frame per capture, regardless of encoder speed.
  await p.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    let pending, now;
    window.requestAnimationFrame = (fn) => {
      if (!window.manual) return raf(fn);
      pending = fn;
      return 1;
    };
    window.advance = (ms, save) => {
      if (!pending) throw Error("No game frame queued");
      const frame = pending;
      pending = null;
      now = (now ?? performance.now()) + ms;
      frame(now);
      if (save)
        return document
          .querySelector("#world canvas")
          .toDataURL("image/jpeg", 0.978)
          .split(",")[1];
    };
  });
  if (!preview) await p.context().setOffline(true);
  await p.goto(
    preview
      ? "http://localhost:5317"
      : new URL("../Inlet.html", import.meta.url).href,
  );
  await p.waitForSelector("#load", { state: "detached", timeout: 60000 });
  await p.waitForTimeout(900);
  await p.evaluate(() => (window.manual = true));
  await p.waitForTimeout(300);
  for (const [index, name] of [
    "lions-gate",
    "canada-place",
    "gastown",
  ].entries()) {
    let encoder, done;
    if (!preview) {
      encoder = spawn(
        "ffmpeg",
        [
          "-loglevel",
          "error",
          "-y",
          "-f",
          "image2pipe",
          "-framerate",
          String(fps),
          "-vcodec",
          "mjpeg",
          "-i",
          "-",
          "-vf",
          "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
          "-c:v",
          "libx264",
          "-preset",
          "fast",
          "-crf",
          "15",
          "-colorspace",
          "bt709",
          "-color_primaries",
          "bt709",
          "-color_trc",
          "bt709",
          "-metadata",
          "comment=" + attribution,
          "-movflags",
          "+faststart",
          dir + "/" + name + ".mp4",
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
      done = once(encoder, "exit");
    }
    await p.keyboard.press(String(index + 4));
    const frames = duration * fps;
    for (let i = 0; i < frames; i++) {
      const snap = [0, frames / 2, frames - 1].indexOf(i);
      const data = await p.evaluate(
        ([step, save]) => window.advance(step, save),
        [1000 / fps, !preview || snap !== -1],
      );
      if (!i) assert.ok(await p.locator("#hud").isHidden());
      if (data) {
        const buf = Buffer.from(data, "base64");
        if (snap !== -1)
          writeFileSync(dir + "/" + name + "-" + snap + ".jpg", buf);
        if (encoder && !encoder.stdin.write(buf))
          await once(encoder.stdin, "drain");
      }
    }
    if (encoder) {
      encoder.stdin.end();
      assert.equal((await done)[0], 0);
    }
    console.log(name, frames, "frames");
    await p.keyboard.press("Escape");
    await p.evaluate(() => window.advance(0, false));
    assert.ok(await p.locator("#hud").isVisible());
  }
  assert.deepEqual(errors, []);
  if (!preview) {
    writeFileSync(
      dir + "/reel.txt",
      ["lions-gate", "canada-place", "gastown"]
        .map((name) => "file " + name + ".mp4")
        .join("\n"),
    );
    const reel = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        "reel.txt",
        "-c",
        "copy",
        "-metadata",
        "comment=" + attribution,
        "-movflags",
        "+faststart",
        "Inlet-Vancouver.mp4",
      ],
      { cwd: dir, stdio: "inherit" },
    );
    assert.equal((await once(reel, "exit"))[0], 0);
  }
} finally {
  await b.close();
}
