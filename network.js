import data from "./vancouver.json" with { type: "json" };
export { data };
export function network() {
  const segments = [],
    tiles = new Map();
  const key = (x, z) => Math.floor(x / 50) * 1000 + Math.floor(z / 50);
  for (const [name, w, p] of data.roads) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z,
        len = Math.hypot(dx, dz);
      if (!len) continue;
      const line = {
        name,
        x,
        z,
        w,
        len,
        u: dx / len,
        v: dz / len,
        a: Math.atan2(dx, -dz),
      };
      segments.push(line);
      for (
        let X = Math.min(x, x + dx) - 15;
        X <= Math.max(x, x + dx) + 65;
        X += 50
      )
        for (
          let Z = Math.min(z, z + dz) - 15;
          Z <= Math.max(z, z + dz) + 65;
          Z += 50
        ) {
          const id = key(X, Z);
          if (!tiles.has(id)) tiles.set(id, []);
          tiles.get(id).push(line);
        }
    }
  }
  function nearest(x, z, name) {
    let best = Infinity,
      result;
    for (const l of name ? segments : tiles.get(key(x, z)) || []) {
      if (name && l.name !== name) continue;
      const t = Math.min(l.len, Math.max(0, (x - l.x) * l.u + (z - l.z) * l.v));
      const X = l.x + t * l.u,
        Z = l.z + t * l.v,
        d = (x - X) ** 2 + (z - Z) ** 2;
      if (d < best) {
        best = d;
        result = { ...l, x: X, z: Z, d: Math.sqrt(d) };
      }
    }
    return result;
  }
  function clear(x, z, r) {
    const l = nearest(x, z);
    return (
      !!l &&
      l.d + r < l.w + (r < 1 ? 3.2 : 0.65) &&
      Math.hypot(x - data.clock[0], z - data.clock[1]) > 0.65 + r
    );
  }
  const starts = [
    [-943, -4250, "Lions Gate Bridge"],
    [363, -552, "Canada Place"],
    [831, -141, "Water Street"],
  ].map(([x, z, name], i) => {
    const l = nearest(x, z, name),
      direction = i === 2 ? 1 : -1,
      lateral = i === 0 ? 3.7 : 1.7;
    return [
      l.x - l.v * direction * lateral,
      l.z + l.u * direction * lateral,
      l.a + (direction < 0 ? Math.PI : 0),
    ];
  });
  // Continue through bends and connected streets instead of reversing at
  // each vertex in the source polyline. Prefer the same named street.
  const exits = new Map();
  const joint = (x, z) => x.toFixed(1) + "," + z.toFixed(1);
  for (const line of segments) {
    for (const dir of [1, -1]) {
      const d = dir > 0 ? 0 : line.len;
      const id = joint(line.x + line.u * d, line.z + line.v * d);
      if (!exits.has(id)) exits.set(id, []);
      exits.get(id).push({ line, dir });
    }
  }
  function nextRoad(line, dir) {
    const d = dir > 0 ? line.len : 0;
    const choices = exits.get(joint(line.x + line.u * d, line.z + line.v * d));
    let best,
      score = -0.55;
    for (const option of choices) {
      const l = option.line;
      if (l === line) continue;
      const rank =
        dir * option.dir * (l.u * line.u + l.v * line.v) +
        (line.name === l.name ? 0.45 : 0);
      if (rank > score) {
        best = option;
        score = rank;
      }
    }
    return best;
  }
  const lanes = segments.filter((l) => l.len > 65);
  function populate(s) {
    s.traffic = [];
    const walkers = [];
    for (const [i, l] of lanes.entries()) {
      const span = l.len - 22;
      for (let j = 0; j < Math.ceil(span / 70); j++) {
        const dir = (j + i) % 2 ? 1 : -1;
        s.traffic.push({
          line: l,
          dir,
          along: 11 + ((span * (j + 0.23 + i * 0.013)) % span),
          v: 7 + (i % 6),
          a: l.a + (dir < 0 ? Math.PI : 0),
        });
        if (
          l.name === "Lions Gate Bridge" ||
          l.name === "Stanley Park Causeway"
        )
          continue;
        for (const side of [-1, 1]) {
          const offset = i * 17 + j * 49 + side * 7 + 50;
          walkers.push({
            y: 0,
            offset,
            rate: 1,
            locate(t) {
              const q = (t * 1.36 + offset) % (2 * span),
                d = 11 + Math.min(q, 2 * span - q);
              this.x = l.x + d * l.u - side * l.v * (l.w + 1.25);
              this.z = l.z + d * l.v + side * l.u * (l.w + 1.25);
              this.a = l.a + (q > span ? Math.PI : 0);
            },
          });
        }
      }
    }
    for (const t of s.traffic) advance(t, 0, s.car);
    return walkers;
  }
  function advance(t, dt, car) {
    let l = t.line,
      dir = t.dir,
      a = t.along + t.v * dt * dir;
    if (a < 0 || a > l.len) {
      const next = nextRoad(l, dir);
      if (next) {
        const over = dir > 0 ? a - l.len : -a;
        l = next.line;
        dir = next.dir;
        a = dir > 0 ? over : l.len - over;
      } else {
        dir = -dir;
        a = Math.max(0, Math.min(l.len, a));
      }
    }
    const d =
      (l.name === "Lions Gate Bridge" ? 3.7 : Math.min(2, l.w * 0.54)) * dir;
    const x = l.x + a * l.u - l.v * d,
      z = l.z + a * l.v + l.u * d;
    if (
      dt &&
      Math.hypot(car.x - x, car.z - z) < 5 &&
      Math.hypot(car.x - x, car.z - z) < Math.hypot(car.x - t.x, car.z - t.z)
    )
      return;
    Object.assign(t, {
      line: l,
      dir,
      a: l.a + (dir < 0 ? Math.PI : 0),
      along: a,
      x,
      z,
    });
  }
  return { segments, nearest, clear, starts, populate, advance };
}
