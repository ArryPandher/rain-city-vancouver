// Follow the bends of a surveyed sidewalk at a speed tied to the walk cycle.
// At the end, slow down, wait, turn in place and use the other side to return.
export function sidewalkCrowd(paths) {
  const people = [];
  for (const [id, p] of paths.entries()) {
    let length = 0;
    const edges = [];
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z,
        d = Math.hypot(dx, dz);
      if (d < 0.05) continue;
      edges.push({
        x,
        z,
        u: dx / d,
        v: dz / d,
        start: length,
        a: Math.atan2(dx, -dz),
      });
      length += d;
    }
    if (length < 10) continue;
    const minX = Math.min(...edges.map((e) => e.x), p.at(-2)),
      maxX = Math.max(...edges.map((e) => e.x), p.at(-2));
    const minZ = Math.min(...edges.map((e) => e.z), p.at(-1)),
      maxZ = Math.max(...edges.map((e) => e.z), p.at(-1));
    const count = Math.ceil(length / 25),
      speed = 1.14 + (0.37 * ((id * 73) % 101)) / 101;
    const walk = length / speed + 1,
      rest = 2.8 + (id % 7) * 0.65,
      half = walk + rest;
    for (let j = 0; j < count; j++) {
      const phase = (id * 0.61803399 + j / count) % 1;
      people.push({
        minX,
        maxX,
        minZ,
        maxZ,
        y: -0.008,
        phase: phase * 5,
        offset: id * 9 + j,
        locate(t) {
          const c = (t + phase * 2 * half) % (2 * half),
            back = c >= half,
            b = c % half;
          const elapsed = Math.min(b, walk);
          const distance =
            elapsed < 1
              ? (speed * elapsed * elapsed) / 2
              : elapsed > walk - 1
                ? length - (speed * (walk - elapsed) ** 2) / 2
                : speed * (elapsed - 0.5);
          const position = back ? length - distance : distance;
          let i = edges.length - 1;
          while (i && edges[i].start > position) i--;
          const e = edges[i],
            d = position - e.start;
          const u = Math.min(1, Math.max(0, (b - walk - rest + 0.98) / 0.98));
          const turn = u * u * (3 - 2 * u);
          const wanted = e.a + (back ? Math.PI : 0) + Math.PI * turn;
          const dt = t - (this.last ?? -1);
          this.a =
            dt <= 0 || dt > 0.25
              ? wanted
              : this.a +
                Math.max(
                  -dt * 5,
                  Math.min(
                    dt * 5,
                    Math.atan2(
                      Math.sin(wanted - this.a),
                      Math.cos(wanted - this.a),
                    ) * Math.min(1, dt * 14),
                  ),
                );
          this.x = e.x + d * e.u + 0.38 * Math.cos(this.a);
          this.z = e.z + d * e.v + 0.38 * Math.sin(this.a);
          this.last = t;
          this.anim = b < walk - 0.15 ? 1 : 3 + ((id + j) % 3);
          this.rate =
            this.anim === 1
              ? (Math.max(0.22, Math.min(1, elapsed, walk - elapsed)) * speed) /
                1.34
              : 0.78 + phase * 0.25;
        },
      });
    }
  }
  return people;
}
