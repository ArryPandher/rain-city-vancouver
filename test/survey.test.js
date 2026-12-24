import test from "node:test";
import assert from "node:assert/strict";
import survey from "../survey.json" with { type: "json" };
import { data } from "../network.js";
test("Roof layers have complete contours and attach to the mapped base", () => {
  assert(Object.keys(survey.roofs).length > 1800);
  for (const [id, [base, tiers]] of Object.entries(survey.roofs)) {
    assert(data.buildings[id] && base > 3.65);
    const heights = new Set([base]);
    for (const [bottom, top, ring] of tiers) {
      assert(heights.has(bottom) && top > bottom);
      assert(
        ring.length >= 6 &&
          ring.length % 2 === 0 &&
          ring.every(Number.isFinite),
      );
      heights.add(top);
    }
  }
  const id = data.buildings.findIndex(
    ([, p]) => p[0] === 461.5 && p[1] === -488.6,
  );
  const [base, tiers] = survey.roofs[id];
  assert(base < 15 && tiers.some(([, h]) => h > 60 && h < 75));
});
test("Canopy samples stay in the park window", () => {
  const c = survey.crowns;
  assert(c.length % 3 === 0 && c.length > 27000);
  for (let i = 0; i < c.length; i += 3)
    assert(
      c[i] < -650 &&
        c[i] > -2500 &&
        c[i + 1] < -1500 &&
        c[i + 2] >= 13 &&
        c[i + 2] <= 76,
    );
});
