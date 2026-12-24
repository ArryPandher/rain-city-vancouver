export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const roads = [],
  blocks = [],
  obstacles = [];
for (let z of [-600, -500, -400, -300, -200, -100, 0, 600, 700, 800])
  roads.push([-400, z, 400, z]);
for (let x = -400; x <= 400; x += 100) {
  roads.push([x, -600, x, 0], [x, 600, x, 800]);
  if (x < 400)
    for (let z = -600; z < 0; z += 100) {
      const park =
        (x === -400 && z === -100) ||
        (x === 200 && z === -600) ||
        (x === -200 && z === -300);
      blocks.push({ x: x + 50, z: z + 50, park });
      if (!park) obstacles.push([x + 50, z + 50, 35, 35]);
    }
}
for (let x of [0, 400]) roads.push([x, 0, x, 600]);
export function land(x, z, r = 0) {
  return (
    Math.abs(x) <= 414 - r &&
    ((r < 1 && x > -302 + r && x < -22 - r && z >= 12 && z <= 18.51 - r) ||
      (z >= -614 + r && z <= 14 - r) ||
      (z >= 586 + r && z <= 814 - r) ||
      (z >= 0 &&
        z <= 600 &&
        Math.min(Math.abs(x), Math.abs(x - 400)) <= 10 - r))
  );
}
export function clear(x, z, r) {
  if (!land(x, z, r)) return false;
  return !obstacles.some(
    ([a, b, w, h]) => Math.abs(a - x) < w + r && Math.abs(b - z) < h + r,
  );
}
export const jobs = [
  {
    name: "Last ferry",
    tip: "Reach the waterfront",
    limit: 165,
    route: [
      [3, 20],
      [200, 0],
      [400, -100],
      [400, -400],
      [300, -500],
      [0, -500],
      [-200, -400],
      [-300, -200],
      [-300, 0],
    ],
  },
  {
    name: "Cold storage",
    tip: "Collect the case on foot",
    limit: 185,
    route: [
      [-313, -35],
      [-300, -200],
      [-100, -300],
      [200, -300],
      [400, -200],
      [400, 100],
      [400, 600],
      [200, 700],
      [0, 700],
    ],
  },
  {
    name: "Northbound",
    tip: "Beat the clock back to the park",
    limit: 250,
    route: [
      [0, 580],
      [0, 0],
      [-200, -100],
      [-400, -200],
      [-400, -500],
      [-200, -600],
      [100, -600],
      [300, -400],
      [400, 0],
      [400, 600],
      [0, 700],
    ],
  },
];
// Extra north/south commuter traffic and east/west Water Street traffic.
// The film uses the same vehicles and lane centres as the live simulation.
function commuters() {
  const streams = [
    [0, -2.5, 486, 14, 1],
    [0, -6.45, 446, 12, 2],
    [0, -6.45, 385, 12, 3],
    [0, -2.5, 351, 14, 0],
    [0, -6.45, 292, 12, 1],
    [0, -2.5, 258, 14, 5],
    [0, 6.5, 484, 12, 4],
    [0, 6.5, 421, 12, 0],
    [0, 6.5, 310, 12, 3],
    [1, -95, 201, 8, 3],
    [1, -95, 166, 8, 0],
    [1, -95, 120, 8, 4],
    [1, -103, 268, 10, 1],
    [1, -103, 312, 10, 5],
    [1, -103, 351, 10, 3],
    [1, -97.5, 248, 12, 2],
    [1, -97.5, 277, 12, 4],
  ];
  return streams.map(([axis, cross, along, v, style]) => {
    const lane = axis ? -100 : 0,
      dir = Math.sign(cross - lane);
    return {
      axis,
      lane,
      dir,
      along,
      v,
      style,
      x: axis ? along : cross,
      z: axis ? cross : along,
      a: axis ? (dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0,
    };
  });
}
export function create() {
  return {
    paint: 0,
    found: 0,
    patrol: null,
    escaped: false,
    busted: false,
    car: { x: 2.45, z: 487, a: 0, v: 0, steer: 0, slip: 0 },
    person: { x: 0, z: 0, a: 0 },
    foot: false,
    job: 0,
    stage: 0,
    clock: 0,
    phase: "ready",
    boost: 1,
    damage: 0,
    cash: 0,
    notice: "",
    duration: 0,
    impact: 0,
    elapsed: 0,
    traffic: Array.from({ length: 82 }, (_, i) => {
      const axis = i % 2,
        dir = i % 4 < 2 ? 1 : -1,
        lane = (axis ? (i % 7) - 6 : (i % 9) - 4) * 100,
        along = axis
          ? ((i * 181) % 790) - 395
          : i === 22
            ? 430
            : i === 4
              ? 355
              : ((i * 137) % 570) - 585;
      return {
        axis,
        dir,
        lane,
        along,
        v: 8 + (i % 8),
        x: axis ? along : lane + dir * (i === 4 ? 6.5 : i % 3 ? 2.5 : 6.5),
        z: axis ? lane + dir * (i === 4 ? 6.5 : i % 3 ? 2.5 : 6.5) : along,
        a: axis ? (dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0,
      };
    }).concat(commuters()),
  };
}
export const target = (s) => {
  const [x, z] = jobs[s.job].route[s.stage];
  return { x, z };
};
export function tell(s, m, t = 2) {
  s.notice = m;
  s.duration = t;
}
export function interact(s) {
  const c = s.car,
    p = s.person;
  if (s.foot) {
    if (dist(p, c) > 3.8) return tell(s, "Move closer to the coupe");
    s.foot = false;
  } else {
    if (Math.abs(c.v) > 3) return tell(s, "Stop to step out");
    for (const d of [-1.7, 1.7, -2.8, 2.8]) {
      let x = c.x + d * Math.cos(c.a),
        z = c.z + d * Math.sin(c.a);
      if ((s.network?.clear ?? clear)(x, z, 0.38)) {
        Object.assign(p, { x, z, a: c.a });
        s.foot = true;
        c.v = c.slip = 0;
        return;
      }
    }
    tell(s, "Door blocked");
  }
}
export function recover(s) {
  let c = s.car;
  if (s.network) {
    const l = s.network.nearest(c.x, c.z);
    Object.assign(c, {
      x: l.x,
      z: l.z,
      a: l.a + (Math.cos(c.a - l.a) < 0 ? Math.PI : 0),
      v: 0,
      slip: 0,
      steer: 0,
    });
    s.foot = false;
    return;
  }
  let best = Infinity,
    next;
  for (const [x, z, X, Z] of roads) {
    let point = { x: clamp(c.x, x, X), z: clamp(c.z, z, Z) };
    if (dist(c, point) < best) {
      best = dist(c, point);
      next = {
        ...point,
        a:
          X === x
            ? Math.cos(c.a) >= 0
              ? 0
              : Math.PI
            : Math.sin(c.a) >= 0
              ? Math.PI / 2
              : -Math.PI / 2,
      };
    }
  }
  Object.assign(c, next, { v: 0, steer: 0, slip: 0 });
  s.foot = false;
  if (s.phase === "running") s.clock -= 4;
  tell(s, s.phase === "running" ? "Recovered   −4 s" : "Back on the road");
}
export function restart(s) {
  const { cash, job, paint, found } = s;
  Object.assign(s, create(), { cash, job, paint, found });
  if (job === 1) Object.assign(s.car, { x: -303, z: -28 });
  if (job === 2) Object.assign(s.car, { x: 2.5, z: 699 });
}
function move(o, dx, dz, r, check = clear) {
  let hit = false;
  if (check(o.x + dx, o.z, r)) o.x += dx;
  else hit = true;
  if (check(o.x, o.z + dz, r)) o.z += dz;
  else hit = true;
  return hit;
}
function contact(c, t) {
  if (dist(c, t) > 4.55) return false;
  let x = Math.sin(c.a),
    z = -Math.cos(c.a);
  for (let i of [-1.18, 0, 1.18])
    for (let j of [-1.18, 0, 1.18]) {
      let dx = c.x + i * x - t.x - (t.axis ? j : 0),
        dz = c.z + i * z - t.z - (t.axis ? 0 : j);
      if (dx * dx + dz * dz < 3.36) return true;
    }
  return false;
}
function crash(s, speed) {
  if (s.impact > 0) return;
  s.car.v *= -0.24;
  s.car.slip = 0;
  s.impact = 0.38;
  s.damage = Math.min(100, s.damage + Math.max(0, speed - 5) * 0.37);
}
export function step(s, k, dt, yaw) {
  let c = s.car,
    p = s.person;
  s.elapsed += dt;
  s.duration -= dt;
  s.impact = Math.max(0, s.impact - dt);
  const turn = +!!k.right - +!!k.left,
    gas = +!!k.up - +!!k.down;
  s.boosting = !s.foot && k.shift && gas > 0 && s.boost > 0.005;
  if (s.foot) {
    p.run = k.shift;
    p.moving = !!(turn || gas);
    if (p.moving) {
      let a = yaw + Math.atan2(turn, gas),
        v = (k.shift ? 7 : 2.2) * dt;
      p.a += angle(a - p.a) * Math.min(1, dt * 13);
      let future = { x: p.x + v * Math.sin(a), z: p.z - v * Math.cos(a) };
      if (dist(c, future) > 1.45 || dist(c, future) > dist(c, p))
        move(p, v * Math.sin(a), -v * Math.cos(a), 0.36, s.network?.clear);
    }
  } else {
    const speed = Math.abs(c.v);
    c.steer += (turn - c.steer) * dt * 7.8;
    c.v +=
      dt *
      (gas * (gas * c.v < 0 ? 24 : gas < 0 ? 8 : 13) +
        (s.boosting ? 16 : 0) -
        c.v * (0.05 + 0.005 * speed));
    c.v =
      Math.sign(c.v) *
      Math.max(0, Math.abs(c.v) - dt * (k.brake ? 15 : gas ? 0.3 : 2.9));
    c.v = clamp(c.v, -12, 65);
    s.boost = clamp(
      s.boost + dt * (s.boosting ? -0.32 : k.shift ? 0 : 0.085),
      0,
      1,
    );
    let spin =
      c.steer *
      Math.sign(c.v) *
      Math.min(speed * 0.21, 2.3 / (1 + speed * 0.033)) *
      (k.brake ? 1.85 : 1);
    c.a += spin * dt;
    c.slip += (-spin * c.v - c.slip * (k.brake ? 2.8 : 9)) * dt;
    const dx = (Math.sin(c.a) * c.v + Math.cos(c.a) * c.slip) * dt,
      dz = (-Math.cos(c.a) * c.v + Math.sin(c.a) * c.slip) * dt;
    if (move(c, dx, dz, 1.32, s.network?.clear)) crash(s, speed);
  }
  if (s.network) {
    if ((s.nextTraffic ?? 0) <= s.elapsed) {
      const delta = Math.min(0.06, s.elapsed - (s.lastTraffic ?? s.elapsed));
      s.lastTraffic = s.elapsed;
      s.nextTraffic = s.elapsed + 0.025;
      for (const t of s.traffic) s.network.advance(t, delta, c, s.elapsed);
    }
    return;
  }
  for (const t of s.traffic) {
    let before = t.along;
    t.along += (t.axis ? 1 : -1) * t.v * t.dir * dt;
    let lo = t.axis ? -405 : -605,
      hi = t.axis ? 405 : [0, 400].includes(t.lane) ? 805 : 5;
    if (t.along > hi) t.along = lo;
    if (t.along < lo) t.along = hi;
    if (t.axis) t.x = t.along;
    else t.z = t.along;
    if (contact(c, t) || (s.foot && dist(p, t) < 2.7)) {
      t.along = before;
      if (t.axis) t.x = before;
      else t.z = before;
      if (
        !s.foot &&
        Math.abs(c.v) > 2 &&
        ((t.x - c.x) * Math.sin(c.a) - (t.z - c.z) * Math.cos(c.a)) * c.v > 0
      )
        crash(s, Math.abs(c.v) + 5);
    }
  }
  pursuit(s, dt);
  if (s.phase === "roam" || s.phase === "failed" || s.phase === "won") return;
  const job = jobs[s.job],
    g = target(s),
    pickup = s.job === 1 && !s.stage;
  if (s.phase === "running") {
    s.clock -= dt;
    if (s.clock <= 0 || s.damage >= 100) {
      s.phase = "failed";
      s.patrol = null;
      s.clock = Math.max(s.clock, 0);
      return;
    }
  }
  if (pickup ? !s.foot || dist(p, g) > 3.5 : s.foot || dist(c, g) > 12) return;
  if (!s.stage) {
    s.phase = "running";
    s.clock = job.limit;
    s.damage = 0;
  }
  if (s.stage === job.route.length - 1) {
    s.phase = "won";
    s.patrol = null;
    s.reward =
      (s.escaped ? 500 : 0) +
      Math.round((1250 + 25 * s.clock) * (1 - 0.005 * s.damage));
    s.cash += s.reward;
  } else {
    s.stage++;
    s.damage = Math.max(0, s.damage - 4);
    tell(
      s,
      pickup
        ? "Case secured  /  Return to the coupe"
        : s.stage === 1
          ? "On the clock"
          : "+  Checkpoint",
      1.15,
    );
  }
}

// Follow a recorded trail so the patrol respects turns and the bridge boundaries.
function pursuit(s, dt) {
  const c = s.car;
  if (
    s.job !== 1 ||
    s.phase !== "running" ||
    s.escaped ||
    (s.foot && !s.patrol)
  )
    return;
  if (!s.patrol) {
    s.patrol = { x: -302, z: 0, a: 0, v: 0, trail: [], caught: 0 };
    tell(s, "Patrol behind you  /  Pull 140 m ahead", 3);
  }
  const p = s.patrol,
    tail = p.trail.at(-1);
  if (!tail || dist(tail, c) > 2.5) p.trail.push({ x: c.x, z: c.z });
  const goal = p.trail[0],
    distance = dist(c, p);
  if (goal && distance > 5) {
    let d = dist(goal, p);
    if (d < 1.3) p.trail.shift();
    else {
      p.a +=
        angle(Math.atan2(goal.x - p.x, p.z - goal.z) - p.a) *
        Math.min(1, dt * 8);
      p.v = Math.min(25, p.v + dt * 7);
      let step = Math.min(d, dt * p.v);
      p.x += ((goal.x - p.x) * step) / d;
      p.z += ((goal.z - p.z) * step) / d;
    }
  }
  p.caught = clamp(
    p.caught + dt * (distance < 9 && Math.abs(c.v) < 6 ? 1 : -1.5),
    0,
    6,
  );
  if (p.caught >= 6) {
    s.phase = "failed";
    s.busted = true;
    s.patrol = null;
  }
  if (distance > 140) {
    s.escaped = true;
    s.patrol = null;
    tell(s, "Patrol lost   + $500");
  }
}
