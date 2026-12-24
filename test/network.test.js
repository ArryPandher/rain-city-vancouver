import test from "node:test";
import assert from "node:assert/strict";
import { network, data } from "../network.js";
import { create, step, interact, recover } from "../sim.js";
const map = network();
test("each arrival is on its own street and supports walking, driving and recovery", () => {
  for (const [i, [x, z, a]] of map.starts.entries()) {
    const s = create();
    s.phase = "roam";
    s.traffic = [];
    s.network = map;
    Object.assign(s.car, { x, z, a });
    assert.equal(
      map.nearest(x, z).name,
      ["Lions Gate Bridge", "Canada Place", "Water Street"][i],
    );
    assert(map.clear(x, z, 1.32));
    interact(s);
    assert(s.foot);
    interact(s);
    assert(!s.foot);
    for (let k = 0; k < 180; k++) step(s, { up: true }, 1 / 120, a);
    assert(Math.hypot(x - s.car.x, z - s.car.z) > 10);
    recover(s);
    assert(map.nearest(s.car.x, s.car.z).d < 0.001);
  }
});
test("the causeway joins the bridge to West Georgia and the clock is beside Water Street", () => {
  const bridge = map.segments.find((l) => l.name === "Lions Gate Bridge");
  assert(bridge.len > 1500);
  assert(map.nearest(bridge.x, bridge.z, "Stanley Park Causeway").d < 1);
  assert(map.nearest(-1214, -1271, "West Georgia Street").d < 1);
  assert(map.nearest(-1214, -1271, "Stanley Park Causeway").d < 1);
  assert(map.nearest(...data.clock, "Water Street").d < 10);
});
test("southbound traffic continues onto the causeway", () => {
  const line = map.segments.find((l) => l.name === "Lions Gate Bridge");
  const t = { line, dir: -1, along: 0.05, v: 10 };
  map.advance(t, 0.03, { x: 0, z: 0 });
  assert.equal(t.line.name, "Stanley Park Causeway");
  assert(t.z > line.z - 5);
});
test("sidewalk walkers slow down, wait and turn without teleporting", () => {
  const crowd = map.populate({ car: { x: 0, z: 0 } });
  const sample = crowd.filter(
    (w) => w.minX > 675 && w.maxX < 1050 && w.minZ < 0 && w.maxZ > -200,
  );
  assert(sample.length > 10);
  const animations = new Set();
  for (const w of sample) {
    w.locate(0);
    for (let i = 1; i < 900; i++) {
      const { x, z, a } = w;
      w.locate(i / 15);
      assert(Math.hypot(x - w.x, z - w.z) < 0.42);
      assert(Math.abs(a - w.a) < 0.9);
      animations.add(w.anim);
    }
  }
  assert(animations.has(1) && animations.has(3));
});
