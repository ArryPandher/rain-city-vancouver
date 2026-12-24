import test from "node:test";
import assert from "node:assert/strict";
import { network } from "../network.js";
import {
  grade,
  deck,
  slope,
  bridgeStart,
  bridgeLength,
  ux,
  uz,
} from "../grades.js";
import { gatheringPlaces } from "../walkways.js";
const n = network();
test("Waterfront platform has a gentle cross slope below the downtown hills", () => {
  const [x, z, a] = n.starts[1];
  assert(Math.abs(slope(x, z, a + Math.PI / 2)) < 0.01);
  assert(grade(0, 0) - grade(x, z) > 12);
  assert(grade(x, z) > grade(...n.starts[2]));
});
test("The roadway follows a continuous bridge profile over the inlet", () => {
  assert.equal(deck(420), 66);
  for (let d = -120; d < 0; d++) {
    const x = bridgeStart[0] + ux * d,
      z = bridgeStart[1] + uz * d;
    assert(Math.abs(slope(x, z, Math.atan2(ux, -uz))) < 0.08);
  }
  for (let d = 0; d <= bridgeLength; d++) {
    assert(
      Math.abs(
        grade(bridgeStart[0] + ux * d, bridgeStart[1] + uz * d) - deck(d),
      ) < 0.001,
    );
    assert(Math.abs(deck(d + 1) - deck(d)) < 0.08);
  }
});
test("Gatherings stay off the road and turn smoothly", () => {
  for (const w of gatheringPlaces()) {
    const l = n.nearest(w.x, w.z);
    assert(l.d > l.w + 1);
    w.locate(0);
    for (let i = 1; i < 500; i++) {
      const before = w.a;
      w.locate(i / 60);
      assert(Math.abs(w.a - before) < 0.06);
    }
  }
});
test("Bridge traffic spawns separately on both sides of the crossing", () => {
  const s = { car: { x: 0, z: 0 } };
  n.populate(s);
  const cars = s.traffic
    .filter((t) => t.line.name === "Lions Gate Bridge")
    .sort((a, b) => a.along - b.along);
  assert(cars.length > 25);
  assert.equal(new Set(cars.map((t) => t.dir)).size, 2);
  for (let i = 1; i < cars.length; i++)
    assert(cars[i].along - cars[i - 1].along > 30);
});
