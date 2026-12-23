import test from "node:test";
import assert from "node:assert/strict";
import { create, step, clear, interact } from "../sim.js";
import { locations, visit } from "../locations.js";
for (const [i, spot] of locations.entries()) {
  test(spot.name + " fast travel, freedom of movement and re-entry", () => {
    let s = create();
    s.cash = 800;
    s.found = 2;
    s.car.v = 45;
    assert.ok(visit(s, i));
    assert.equal(s.car.v, 0);
    assert.equal(s.cash, 800);
    assert.equal(s.found, 2);
    const o = s.foot ? s.person : s.car;
    assert.ok(clear(o.x, o.z, s.foot ? 0.36 : 1.32));
    if (s.foot) interact(s);
    assert.equal(s.foot, false);
    for (let n = 0; n < 30; n++) step(s, { up: true }, 1 / 120, 0);
    assert.ok(s.car.v > 1);
    assert.equal(s.phase, "roam");
  });
}
test("running contracts are protected", () => {
  let s = create();
  s.phase = "running";
  assert.equal(visit(s, 1), false);
  assert.equal(s.phase, "running");
});
test("waterfront extension is walkable and ends before the water", () => {
  assert.ok(clear(-165, 17.8, 0.36));
  assert.ok(!clear(-165, 19, 0.36));
  assert.ok(!clear(-165, 17, 1.32));
});
