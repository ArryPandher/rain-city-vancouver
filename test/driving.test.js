import test from "node:test";
import assert from "node:assert/strict";
import { network } from "../network.js";
import { directions } from "../directions.js";
import { create, step, angle } from "../sim.js";
const n = network(),
  nav = directions(n);
for (const [i, j] of [
  [0, 1],
  [1, 2],
  [2, 1],
  [2, 0],
]) {
  test(
    "Drive mapped streets from " +
      n.nearest(n.starts[i][0], n.starts[i][1]).name +
      " to " +
      n.nearest(n.starts[j][0], n.starts[j][1]).name,
    () => {
      const s = create();
      s.network = n;
      s.traffic = [];
      s.phase = "roam";
      const [x, z, a] = n.starts[i];
      Object.assign(s.car, { x, z, a });
      const c = s.car;
      const r = nav.to(...n.starts[j]).from(x, z);
      let pts = [];
      for (let k = 1; k < r.points.length; k++) {
        const [x, z] = r.points[k - 1],
          [X, Z] = r.points[k],
          d = Math.ceil(Math.hypot(X - x, Z - z));
        for (let m = 0; m < d; m++)
          pts.push([x + ((X - x) * m) / d, z + ((Z - z) * m) / d]);
      }
      const dist = ([x, z]) => Math.hypot(c.x - x, c.z - z);
      let p = 0;
      for (
        let frame = 0;
        frame < r.distance * 48 && p < pts.length - 4;
        frame++
      ) {
        while (p < pts.length - 4 && dist(pts[p]) < 5) p++;
        const [X, Z] = pts[p];
        const err = angle(Math.atan2(X - c.x, c.z - Z) - c.a);
        step(
          s,
          { up: c.v < 4.5, left: err < -0.045, right: err > 0.045 },
          1 / 120,
          0,
        );
      }
      assert(dist(r.points.at(-1)) < 12);
      assert.equal(s.damage, 0);
    },
  );
}

test("Water Street traffic must continue to Richards, avoiding both prohibited Cordova turns", () => {
  const j = n.intersections.find(
    (j) =>
      j.names.includes("Richards Street") && j.names.includes("Water Street"),
  );
  const water = j.choices.find((c) => c.line.name === "Water Street");
  for (const c of j.choices)
    assert.equal(
      n.legal(water.line, 1, c.line, c.dir),
      c.line.name === "Richards Street",
    );
  const route = nav.to(...n.starts[1]).from(...n.starts[2]);
  assert.equal(route.turn.name, "Richards Street");
  assert.equal(route.turn.meters, 180);
  const car = { line: water.line, dir: 1, along: water.line.len - 0.05, v: 10 };
  n.advance(car, 0.03, { x: 0, z: 0 });
  assert.equal(car.line.name, "Richards Street");
});
test("One-way traffic travels in the source direction", () => {
  const s = { car: { x: 0, z: 0 } };
  n.populate(s);
  for (let i = 0; i < 240; i++) {
    for (const t of s.traffic) {
      n.advance(t, 0.05, s.car, i * 0.05);
      if (t.line.oneway) assert.equal(t.dir, 1);
      assert(t.along >= 0 && t.along <= t.line.len);
    }
  }
});
