import test from "node:test";
import assert from "node:assert/strict";
import {
  jobs,
  create,
  step,
  restart,
  dist,
  jump,
  clear,
  recover,
  scenes,
  caches,
  angle,
  interact,
} from "../sim.js";
import { path } from "../route.js";
for (let job = 0; job < 3; job++)
  test(jobs[job].name + " with steering and pedals", () => {
    let s = create();
    s.job = job;
    restart(s);
    let o = s.car;
    if (job === 1) {
      interact(s);
      for (let i = 0; i < 76; i++)
        step(s, { up: true, shift: true }, 1 / 120, Math.PI);
      for (let i = 0; i < 76; i++)
        step(s, { up: true, shift: true }, 1 / 120, Math.PI + Math.PI);
      interact(s);
    }
    let route = [],
      p = { ...o };
    for (let [x, z] of jobs[job].route.slice(s.stage)) {
      let way = path(p, { x, z });
      route.push(...way.map(([x, z]) => ({ x, z })));
      p = { x, z };
    }

    for (
      let i = 0;
      i < 120 * 300 &&
      route.length &&
      s.phase !== "failed" &&
      s.phase !== "won";
      i++
    ) {
      let g = route[0],
        d = dist(o, g);
      if (d < 9) {
        route.shift();
        continue;
      }
      let delta = angle(
          Math.atan2(g.x - o.x, o.z - g.z) - o.a - o.steer * 0.17,
        ),
        v = Math.min(
          35,
          Math.sqrt(d * 28 + 50),
          Math.abs(delta) > 0.5 ? 8 : 40,
        );
      let k = {
        up: o.v < v,
        down: o.v > v + 1,
        left: delta < -0.018,
        right: delta > 0.018,
      };
      step(s, k, 1 / 120, 0);
    }
    assert.equal(s.phase, "won");
    assert.ok(s.cash > 0);
    if (job === 1) assert.ok(s.escaped);
  });
test("timeout, retry and earnings", () => {
  const s = create();
  s.cash = 500;
  s.phase = "running";
  s.clock = 0.002;
  step(s, {}, 0.008, 0);
  assert.equal(s.phase, "failed");
  restart(s);
  assert.equal(s.phase, "ready");
  assert.equal(s.cash, 500);
});
test("patrol catches a stopped coupe and resets on retry", () => {
  const s = create();
  s.job = 1;
  restart(s);
  s.phase = "running";
  s.stage = 1;
  s.clock = 90;
  for (let i = 0; i < 1600; i++) step(s, {}, 1 / 120, 0);
  assert.ok(s.busted);
  assert.equal(s.phase, "failed");
  restart(s);
  assert.equal(s.patrol, null);
  assert.ok(!s.busted);
});
test("Queens Quay clears without steering", () => {
  const s = create();
  for (let i = 0; i < 1800 && s.phase === "ready"; i++)
    step(s, { up: true }, 1 / 120, 0);
  assert.equal(s.phase, "running");
  assert.equal(s.damage, 0);
});
test("no exiting at speed or remotely reentering", () => {
  let s = create();
  s.car.v = 30;
  interact(s);
  assert.ok(!s.foot);
  s.car.v = 0;
  interact(s);
  assert.ok(s.foot);
  s.person.z -= 10;
  interact(s);
  assert.ok(s.foot);
});

test("jump resets motion, keeps rewards and leaves traffic pool intact", () => {
  const s = create(),
    count = s.traffic.length;
  s.cash = 1500;
  s.records[0] = 72;
  for (const i of [1, 2, 0, 2, 1]) {
    s.foot = s.paused = true;
    s.car.v = 22;
    jump(s, i);
    assert.equal(s.job, i);
    assert.equal(s.traffic.length, count);
    assert.equal(s.foot, false);
    assert.equal(s.paused, false);
    assert.equal(s.records[0], 72);
    assert.equal(s.cash, 1500);
    assert.equal(s.car.v, 0);
    assert.equal(dist(s.car, scenes[i]), 0);
    assert.ok(s.traffic.every((t) => dist(s.car, t) > 8));
  }
});
test("all gates, spawns and foot caches are on solid ground", () => {
  for (const { x, z } of [...caches, ...scenes]) assert.ok(clear(x, z, 0.4));
  for (const job of jobs)
    for (const [x, z] of job.route) assert.ok(clear(x, z, 0.4));
  assert.ok(!clear(0, 19, 1));
});
test("speed streak adds seconds and boost, slow gate breaks it", () => {
  const s = create();
  jump(s, 2);
  s.car.z = -160;
  s.car.v = 36;
  s.boost = 0.2;
  step(s, {}, 0.01, 0);
  assert.equal(s.streak, 1);
  assert.equal(s.clock, jobs[2].limit + 4);
  assert.ok(s.boost >= 0.5);
  s.car.z = -400;
  s.car.v = 0;
  step(s, {}, 0.01, 0);
  assert.equal(s.streak, 0);
  recover(s);
  assert.equal(s.split, 4.01);
});
test("tram blocks a crossing, clears it, and the car can drive on", () => {
  const s = create();
  s.phase = "roam";
  s.traffic = [];
  s.trams = [{ x: 0, z: -297.9, dir: 1, v: 7.4 }];
  Object.assign(s.car, { x: 0, z: -293, a: 0, v: 20 });
  for (let i = 0; i < 40; i++) step(s, { up: true }, 1 / 120, 0);
  assert.ok(s.car.z > -295);
  assert.ok(s.damage > 0);
  for (let i = 0; i < 600; i++) step(s, { up: true }, 1 / 120, 0);
  assert.ok(s.car.z < -310);
});

test("a streetcar waits at the stop, then proceeds and resets on restart", () => {
  const s = create();
  jump(s, 1);
  let t = s.trams[0];
  Object.assign(t, { x: -343, dwell: 6 });
  for (let i = 0; i < 700; i++) step(s, {}, 1 / 120, 0);
  assert.equal(t.x, -343);
  for (let i = 0; i < 120; i++) step(s, {}, 1 / 120, 0);
  assert.ok(t.x < -348);
  jump(s, 1);
  assert.equal(s.trams[0].dwell, undefined);
  assert.equal(s.trams[0].x, -319);
});
