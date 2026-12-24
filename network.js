import flow from "./traffic.json" with { type: "json" };
import { sidewalkCrowd, gatheringPlaces, bridgeWalkers } from "./walkways.js";
import data from "./vancouver.json" with { type: "json" };
export { data };
export function network() {
  const segments = [],
    tiles = new Map();
  const key = (x, z) => Math.floor(x / 50) * 1000 + Math.floor(z / 50);
  for (const [name, w, p, oneway, lanes, way, forward] of data.roads) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z,
        len = Math.hypot(dx, dz);
      if (!len) continue;
      const line = {
        name,
        oneway,
        lanes,
        way,
        forward,
        x,
        z,
        w,
        len,
        u: dx / len,
        v: dz / len,
        a: Math.atan2(dx, -dz),
      };
      line.id = segments.length;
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
    if (Math.hypot(x - data.clock[0], z - data.clock[1]) < 0.65 + r)
      return false;
    for (const l of tiles.get(key(x, z)) || []) {
      const dx = x - l.x,
        dz = z - l.z,
        t = Math.max(0, Math.min(l.len, dx * l.u + dz * l.v));
      const width = l.w + (r < 1 ? 6 : 0.65) - r;
      if ((dx - l.u * t) ** 2 + (dz - l.v * t) ** 2 < width * width)
        return true;
    }
    return false;
  }
  const starts = [
    [-1197, -3836, "Lions Gate Bridge"],
    [363, -552, "Canada Place"],
    [831, -141, "Water Street"],
  ].map(([x, z, name], i) => {
    const l = nearest(x, z, name),
      direction = i === 0 ? -1 : 1,
      lateral =
        i === 0
          ? 3.7
          : l.oneway
            ? l.lanes > 1
              ? l.w * (1 - 1 / l.lanes)
              : 0
            : 1.7;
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
  const turns = new Map();
  for (const [x, z, from, to, kind] of flow.turns) {
    const key = joint(x, z);
    if (!exits.has(key)) continue;
    if (!turns.has(key)) turns.set(key, []);
    turns.get(key).push({ from, to, kind });
  }

  function legal(line, dir, out, sign) {
    if (line === out || (out.oneway && sign < 0)) return false;
    const d = dir > 0 ? line.len : 0;
    const restrictions = turns.get(
      joint(line.x + line.u * d, line.z + line.v * d),
    );
    if (!restrictions) return true;
    return restrictions.every(
      (r) =>
        r.from !== line.way ||
        (r.kind.startsWith("only_") ? out.way === r.to : out.way !== r.to),
    );
  }
  const intersections = [];
  for (const choices of exits.values()) {
    const names = [...new Set(choices.map((c) => c.line.name))];
    if (names.length < 2) continue;
    const { line, dir } = choices[0],
      d = dir > 0 ? 0 : line.len;
    const junction = {
      names,
      x: line.x + line.u * d,
      z: line.z + line.v * d,
      choices,
    };
    junction.signal = flow.signals.some(
      ([x, z]) => (junction.x - x) ** 2 + (junction.z - z) ** 2 < 16 ** 2,
    );
    intersections.push(junction);
    for (const { line, dir } of choices) {
      const cross = choices
        .filter((c) => c.line.name !== line.name)
        .sort((a, b) => b.line.w - a.line.w)[0].line;
      line[dir > 0 ? "startCross" : "endCross"] = {
        name: cross.name,
        w: cross.w,
        phase: junction.signal ? (line.name === names[0] ? 0 : 1) : null,
      };
    }
  }
  function nextRoad(line, dir) {
    const d = dir > 0 ? line.len : 0;
    const choices = exits.get(joint(line.x + line.u * d, line.z + line.v * d));
    let best,
      score = -0.55;
    for (const option of choices) {
      const l = option.line;
      if (!legal(line, dir, l, option.dir)) continue;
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
  // Carry junction widths through short bends so lanes stop before the crosswalk.
  for (const l of segments) {
    for (const dir of [1, -1]) {
      const cross = dir === 1 ? l.startCross : l.endCross;
      if (!cross) continue;
      let segment = l,
        travel = 0,
        sign = dir;
      while (segment && travel < cross.w + 18) {
        if (cross.phase !== null)
          segment[sign === 1 ? "reverseLight" : "forwardLight"] = {
            phase: cross.phase,
            stop: cross.w + 7 - travel,
          };
        const end = sign === 1 ? "startTrim" : "endTrim";
        segment[end] = Math.max(segment[end] || 0, cross.w + 4 - travel);
        travel += segment.len;
        const d = sign === 1 ? segment.len : 0;
        const options = exits.get(
          joint(segment.x + segment.u * d, segment.z + segment.v * d),
        );
        const continuation = options.find(
          (v) => v.line !== segment && v.line.name === l.name,
        );
        if (!continuation || options.length > 2) break;
        segment = continuation.line;
        sign = continuation.dir;
      }
    }
  }
  const lanes = segments.filter((l) => l.len > 40);
  function populate(s) {
    s.traffic = [];
    const walkers = sidewalkCrowd(data.sidewalks).concat(
      gatheringPlaces(),
      bridgeWalkers(segments.find((l) => l.name === "Lions Gate Bridge")),
    );
    for (const [i, l] of lanes.entries()) {
      const span = l.len - 22;
      const count = Math.ceil(
        span / (l.name === "Lions Gate Bridge" ? 38 : 70),
      );
      for (let j = 0; j < count; j++) {
        const dir = l.oneway || (j + i) % 2 ? 1 : -1;
        s.traffic.push({
          line: l,
          origin: l,
          dir,
          along: 11 + (span * (j + ((0.23 + i * 0.013) % 1))) / count,
          v: 7 + (i % 6),
          a: l.a + (dir < 0 ? Math.PI : 0),
        });
      }
    }
    for (const t of s.traffic) advance(t, 0, s.car);
    return walkers;
  }
  function advance(t, dt, car, time = 0) {
    let l = t.line,
      dir = t.dir,
      a = t.along + t.v * dt * dir;
    const light = dir > 0 ? l.forwardLight : l.reverseLight;
    if (light && dt) {
      const remaining = (dir > 0 ? l.len - t.along : t.along) - light.stop;
      if (
        remaining >= 0 &&
        (time + light.phase * 18) % 36 >= 15 &&
        remaining <= t.v * dt
      )
        return;
    }
    while (a < 0 || a > l.len) {
      const next = nextRoad(l, dir);
      if (next) {
        const over = dir > 0 ? a - l.len : -a;
        l = next.line;
        dir = next.dir;
        a = dir > 0 ? over : l.len - over;
      } else {
        if (l.oneway) {
          if (Math.hypot(car.x - t.x, car.z - t.z) < 125) return;
          l = t.origin;
          dir = 1;
          a = 0;
        } else dir = -dir;
        a = Math.max(0, Math.min(l.len, a));
      }
    }
    const d = l.oneway
      ? l.lanes > 1
        ? l.w * (1 - 1 / l.lanes)
        : 0
      : (l.name === "Lions Gate Bridge" ? 3.7 : Math.min(2, l.w * 0.54)) * dir;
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
  return {
    legal,
    intersections,
    segments,
    nearest,
    clear,
    starts,
    populate,
    advance,
  };
}
