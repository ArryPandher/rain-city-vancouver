import test from "node:test";
import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { create } from "../sim.js";
import { startTake, frameTake, duration } from "../takes.js";

for (let index = 0; index < 3; index++) {
  test(
    "Film " +
      (index + 4) +
      " preserves a running contract and repeats its camera path",
    () => {
      const s = create();
      Object.assign(s, {
        phase: "running",
        stage: 1,
        elapsed: 33,
        damage: 0.2,
        patrol: { trail: [{ x: 3, z: 7 }] },
        cash: 1700,
        found: 12,
        paint: 2,
        hidden: false,
        paused: false,
      });
      const saved = structuredClone(s);
      const camera = new PerspectiveCamera(50, 16 / 9, 0.08, 4700);
      let first;
      for (let attempt = 0; attempt < 2; attempt++) {
        const take = startTake(s, index);
        const path = [];
        assert.ok(s.hidden && s.filming);
        assert.equal(s.paint, 2);
        for (let i = 0; i <= duration * 24; i++) {
          frameTake(take, s, camera, i / 24);
          const subject =
            index === 0
              ? new Vector3(s.car.x, 0.78, s.car.z)
              : index === 1
                ? new Vector3(-154, 16, 89)
                : new Vector3(219, 3.83, -88.1);
          subject.project(camera);
          assert.ok(
            Math.abs(subject.x) < 0.9 &&
              Math.abs(subject.y) < 0.9 &&
              subject.z < 1 &&
              subject.z > 0,
          );
          assert.ok(camera.position.y > 0 && camera.userData.focus > 0);
          path.push(camera.matrixWorld.toArray());
        }
        assert.notDeepEqual(path[0], path.at(-1));
        if (first) assert.deepEqual(first, path);
        first = path;
        take.restore();
        assert.deepEqual(s, saved);
      }
    },
  );
}

test("Bridge and Water Street traffic keep clearance in every exported frame", () => {
  const s = create(),
    camera = new PerspectiveCamera(50, 16 / 9, 0.08, 4700);
  for (const index of [0, 2]) {
    const take = startTake(s, index);
    const region =
      index === 0
        ? (t) => !t.axis && t.lane === 0 && t.z >= 180 && t.z <= 535
        : (t) => t.axis && t.lane === -100 && t.x >= 184 && t.x <= 365;
    const seen = new Set();
    for (let frame = 0; frame < duration * 24; frame++) {
      frameTake(take, s, camera, frame / 24);
      const cars = s.traffic.filter(region);
      for (const car of cars) if (car.style !== undefined) seen.add(car.style);
      cars.push(s.car);
      for (let i = 0; i < cars.length; i++)
        for (const other of cars.slice(i + 1)) {
          const x = Math.abs(cars[i].x - other.x),
            z = Math.abs(cars[i].z - other.z);
          assert.ok(
            index === 0 ? x > 1.88 || z > 4.6 : x > 4.6 || z > 1.88,
            "overlap at frame " + frame,
          );
        }
    }
    assert.ok(seen.size >= 4);
    take.restore();
  }
});
