export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
  angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const roads = [],
  blocks = [],
  obstacles = [];
export const scenes = [
  { name: "Queens Quay", x: -566, z: 5, a: Math.PI / 2 },
  { name: "King Street", x: -362, z: -293.5, a: Math.PI / 2 },
  { name: "Distillery District", x: 402, z: -18, a: 0 },
];
for (let z = -600; z <= 0; z += 100) roads.push([-600, z, 600, z]);
for (let x = -600; x <= 600; x += 100) {
  roads.push([x, -600, x, 0]);
  if (x === 600) continue;
  for (let z = -600; z < 0; z += 100) {
    const X = x + 50,
      Z = z + 50;
    const park = (Z === -50 && X <= -150) || (X === 150 && Z === -450);
    const mill = X >= 350 && X < 500 && Z >= -150;
    blocks.push({ x: X, z: Z, park, mill });
    if (!park) obstacles.push([X, Z, 35, 35]);
  }
}
obstacles.push([-250, -53, 38, 35], [-150, -58, 16, 16]);
export function land(x, z, r = 0) {
  return Math.abs(x) <= 614 - r && z >= -614 + r && z <= 18 - r;
}
export function clear(x, z, r) {
  if (!land(x, z, r)) return false;
  return !obstacles.some(
    ([a, b, w, h]) => Math.abs(a - x) < w + r && Math.abs(b - z) < h + r,
  );
}
export const jobs = [
  {
    name: "Breakwater",
    tip: "Drive east along Queens Quay",
    limit: 128,
    route: [
      [-320, 5],
      [0, 0],
      [100, 0],
      [100, -293.5],
      [300, -293.5],
      [300, -100],
      [500, -100],
      [500, 0],
    ],
  },
  {
    name: "The night negative",
    tip: "Exit with F and collect the film",
    limit: 144,
    route: [
      [-362, -287.5],
      [0, -293.5],
      [200, -293.5],
      [200, -500],
      [-200, -500],
      [-200, -100],
      [-400, -100],
      [-400, 0],
    ],
  },
  {
    name: "Last call",
    tip: "Hit gates at 100 km/h for extra time",
    limit: 108,
    route: [
      [402, -155],
      [400, -400],
      [0, -400],
      [-400, -400],
      [-400, -200],
      [0, -200],
      [0, 0],
      [400, 0],
    ],
  },
];
export function jump(s, job) {
  s.job = job;
  restart(s);
}
export function create() {
  return {
    paint: 0,
    found: 0,
    patrol: null,
    escaped: false,
    busted: false,
    car: { ...scenes[0], v: 0, steer: 0, slip: 0 },
    person: { x: 0, z: 0, a: 0 },
    foot: false,
    job: 0,
    stage: 0,
    clock: 0,
    phase: "ready",
    boost: 1,
    streak: 0,
    split: 0,
    records: [0, 0, 0],
    damage: 0,
    cash: 0,
    notice: "",
    duration: 0,
    impact: 0,
    elapsed: 0,
    trams: [-319, 158, 492, -74].map((x, i) => ({
      x,
      z: i % 2 ? -297.9 : -302.1,
      dir: i % 2 ? 1 : -1,
      axis: 1,
      v: 7.4,
    })),
    traffic: Array.from({ length: 76 }, (_, i) => {
      const axis = i % 2,
        dir = i % 4 < 2 ? 1 : -1;
      const lane = axis ? ((i % 7) - 6) * 100 : ((i % 13) - 6) * 100;
      const side =
        dir * (axis && (lane === -300 || lane === 0) ? 6.6 : i % 3 ? 2.6 : 6.5);
      const along = axis ? ((i * 181) % 1180) - 590 : ((i * 137) % 570) - 585;
      return {
        axis,
        dir,
        lane,
        along,
        v: 8 + (i % 8),
        x: axis ? along : lane + side,
        z: axis ? lane + side : along,
        a: axis ? (dir * Math.PI) / 2 : dir < 0 ? Math.PI : 0,
      };
    }).filter((t) =>
      t.axis
        ? (t.lane !== 0 || t.dir === -1) && t.lane !== -100
        : t.lane !== 400 && t.lane !== -500,
    ),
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
    for (const d of [1.7, -1.7, 2.8, -2.8]) {
      let x = c.x + d * Math.cos(c.a),
        z = c.z + d * Math.sin(c.a);
      if (clear(x, z, 0.38) && !hitsTram(s, { x, z }, 0.38, 0.38)) {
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
  let best = Infinity,
    next;
  for (const [x, z, X, Z] of roads) {
    let point = { x: clamp(c.x, x, X), z: clamp(c.z, z, Z) };
    if (hitsTram(s, point, 2, 2)) point.z = -293.5;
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
  if (s.phase === "running") {
    s.clock -= 4;
    s.split += 4;
  }
  tell(s, s.phase === "running" ? "Recovered   −4 s" : "Back on the road");
}
export function restart(s) {
  const { cash, job, paint, found, records } = s;
  Object.assign(s, create(), { cash, job, paint, found, records });
  Object.assign(s.car, scenes[job]);
  for (const t of s.traffic)
    if (dist(t, s.car) < 28) {
      t.along -= 86;
      if (t.axis) t.x = t.along;
      else t.z = t.along;
    }
  s.paused = s.hidden = s.boosting = false;
}
function overlaps(t, o, w, h, x = t.x) {
  return Math.abs(o.x - x) < 13.4 + w && Math.abs(o.z - t.z) < 1.3 + h;
}
function hitsTram(s, o, w, h) {
  return s.trams.some((t) => overlaps(t, o, w, h));
}
function move(o, dx, dz, r) {
  let hit = false;
  if (clear(o.x + dx, o.z, r)) o.x += dx;
  else hit = true;
  if (clear(o.x, o.z + dz, r)) o.z += dz;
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
  s.damage = Math.min(100, s.damage + Math.max(0, speed - 5) * 0.21);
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
      const startX = p.x,
        startZ = p.z;
      if (
        !hitsTram(s, future, 0.36, 0.36) &&
        (dist(c, future) > 1.45 || dist(c, future) > dist(c, p))
      )
        move(p, v * Math.sin(a), -v * Math.cos(a), 0.36);
      p.moving = p.x !== startX || p.z !== startZ;
    }
  } else {
    const speed = Math.abs(c.v),
      prevAngle = c.a;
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
    const tramHit = hitsTram(
      s,
      { x: c.x + dx, z: c.z + dz },
      0.92 + Math.abs(Math.sin(c.a)),
      0.92 + Math.abs(Math.cos(c.a)),
    );
    if (tramHit) c.a = prevAngle;
    if (tramHit || move(c, dx, dz, 1.32)) crash(s, speed + (tramHit ? 6 : 0));
  }
  for (const t of s.traffic) {
    let before = t.along;
    t.along += (t.axis ? 1 : -1) * t.v * t.dir * dt;
    let lo = -605,
      hi = t.axis ? 605 : 5;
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
  for (const t of s.trams) {
    if (t.dwell > 0) {
      t.dwell -= dt;
      continue;
    }
    const next = t.x + dt * t.dir * t.v;
    const blocked = (o, w, h) => overlaps(t, o, w, h, next);
    if (
      !blocked(
        c,
        0.92 + Math.abs(Math.sin(c.a)),
        0.92 + Math.abs(Math.cos(c.a)),
      ) &&
      (!s.foot || !blocked(p, 0.36, 0.36))
    ) {
      t.x = next > 630 ? -630 : next < -630 ? 630 : next;
    }
  }
  pursuit(s, dt);
  if (s.phase === "roam" || s.phase === "failed" || s.phase === "won") return;
  const job = jobs[s.job],
    g = target(s),
    pickup = s.job === 1 && !s.stage;
  if (s.phase === "running") {
    s.clock -= dt;
    s.split += dt;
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
    s.streak = s.split = 0;
    s.clock = job.limit;
    s.damage = 0;
  }
  let bonus = "";
  if (s.job === 2) {
    if (c.v * 3.6 >= 100) {
      s.streak++;
      let seconds = Math.min(7, 3 + s.streak);
      s.clock += seconds;
      s.boost = Math.min(1, s.boost + 0.3);
      bonus = "Speed streak ×" + s.streak + "   /   +" + seconds + " s";
    } else s.streak = 0;
  }
  if (s.stage === job.route.length - 1) {
    const best = s.records[s.job];
    if (!best || s.split < best) s.records[s.job] = s.split;
    tell(
      s,
      (!best || s.split < best ? "New best   /   " : "Finish   /   ") +
        s.split.toFixed(2) +
        " s",
      5,
    );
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
      bonus ||
        (pickup
          ? "Film secured  /  Return to the coupe"
          : s.stage === 1
            ? "On the clock"
            : "+  Checkpoint"),
      1.15,
    );
  }
}

// Follow a recorded trail so the patrol respects turns and the street grid.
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
    s.patrol = {
      x: -392,
      z: -293.5,
      a: Math.PI / 2,
      v: 0,
      trail: [],
      caught: 0,
    };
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

export const caches = [
  { x: -142, z: -34, name: "CN Tower" },
  { x: -249, z: -13, name: "Dome" },
  { x: 12, z: -324, name: "Bay Street" },
  { x: 388, z: -74, name: "Distillery" },
  { x: -424, z: 15, name: "Marina" },
  { x: 144, z: -465, name: "City Hall" },
];
