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

// Stand clear of through traffic. Friends face one another while visitors
// turn from the clock to their companions at different points in the cycle.
export function gatheringPlaces() {
  const groups = [
    [804.6, -153.4, 805, -154.5],
    [802.6, -156.3, 801.5, -156.2],
    [798.7, -140.85, 797.6, -141.25],
    [824, -149.4, 824.95, -149.15],
    [346, -568.2, 347.1, -568.4],
    [337.5, -573, 338.3, -573.9],
    [353, -549.15, 354.1, -548.9],
    [380, -553.2, 380.9, -552.4],
    [407, -542.4, 408.25, -542.7],
    [463, -518.9, 464.15, -518.8],
    [355, -564.7, 356.1, -564.8],
    [361, -560.5, 361.9, -561.2],
    [800.3, -155.92, 799.5, -156.65],
    [792.6, -143.27, 791.5, -143.47],
    [821.7, -147.9, 822.9, -148.3],
    [344, -550.51, 343, -551.1],
  ];
  return groups.flatMap(([x, z, X, Z], j) =>
    [
      [x, z, X, Z],
      [X, Z, x, z],
    ].map(([x, z, tx, tz], k) => {
      const id = j * 2 + k,
        phase = id * 2.399;
      const facing = Math.atan2(tx - x, z - tz);
      return {
        minX: x,
        maxX: x,
        minZ: z,
        maxZ: z,
        x,
        z,
        y: -0.008,
        phase,
        offset: id,
        talking: j >= 2 && id !== 11,
        photo: id === 2 || id === 11,
        anim: 3 + (id % 3),
        rate: 0.81 + ((id * 7) % 13) * 0.021,
        locate(t) {
          const target =
            id === 11
              ? -0.88
              : j < 2
                ? Math.atan2(806.5 - x, z + 153.1)
                : facing + 0.35;
          const angle = target - facing;
          this.a =
            (this.photo ? target : facing) +
            (this.photo ? 0 : Math.atan2(Math.sin(angle), Math.cos(angle))) *
              (0.5 + 0.5 * Math.tanh(3 * Math.sin(0.62 * t + phase))) +
            0.045 * Math.sin(t + phase);
        },
      };
    }),
  );
}

// The bridge footpaths aren't present in the downtown sidewalk extract.
export function bridgeWalkers(line) {
  return [-1, 1].flatMap((side) =>
    Array.from({ length: 17 }, (_, i) => {
      const speed = i % 4 === 0 ? 2.95 : 1.32;
      const phase = (i + (side === 1 ? 0.36 : 0.8)) / 17;
      const dir = i % 2 ? 1 : -1;
      const d = side * 7.04 - dir * 0.35;
      return {
        minX: Math.min(line.x, line.x + line.u * line.len) - 10,
        maxX: Math.max(line.x, line.x + line.u * line.len) + 10,
        minZ: Math.min(line.z, line.z + line.v * line.len) - 10,
        maxZ: Math.max(line.z, line.z + line.v * line.len) + 10,
        phase: phase * 7,
        offset: i,
        y: 0.096,
        anim: speed > 2 ? 2 : 1,
        rate: speed / (speed > 2 ? 3.3 : 1.34),
        locate(t) {
          const pos =
            (line.len * (2 + phase) + ((speed * t * dir) % (line.len * 2))) %
            (2 * line.len);
          const along = Math.min(pos, 2 * line.len - pos);
          this.x = line.x + along * line.u - line.v * d;
          this.z = line.z + along * line.v + line.u * d;
          this.a = line.a + ((pos > line.len ? -dir : dir) < 0 ? Math.PI : 0);
        },
      };
    }),
  );
}
