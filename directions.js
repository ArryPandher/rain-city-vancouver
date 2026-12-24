// Route over directed street segments. The incoming segment matters at
// intersections where only certain approaches can make a turn.
const key = (x, z) => x.toFixed(1) + "," + z.toFixed(1);
export function directions(network) {
  const incoming = new Map(),
    edges = [];
  for (const l of network.segments) {
    for (const dir of l.oneway ? [1] : [1, -1]) {
      const x = l.x + l.u * l.len,
        z = l.z + l.v * l.len;
      const a = [l.x, l.z],
        b = [x, z],
        start = dir > 0 ? a : b,
        end = dir > 0 ? b : a;
      const edge = { l, dir, start, end, id: 2 * l.id + (dir < 0 ? 1 : 0) };
      edges.push(edge);
      const node = key(...end);
      if (!incoming.has(node)) incoming.set(node, []);
      incoming.get(node).push(edge);
    }
  }
  for (const edge of edges)
    edge.before = (incoming.get(key(...edge.start)) ?? []).filter((e) =>
      network.legal(e.l, e.dir, edge.l, edge.dir),
    );
  function pick(x, z) {
    let best,
      score = Infinity;
    for (const l of network.segments) {
      const t = Math.max(0, Math.min(l.len, (x - l.x) * l.u + (z - l.z) * l.v));
      const X = l.x + t * l.u,
        Z = l.z + t * l.v,
        d = (x - X) ** 2 + (z - Z) ** 2;
      if (d < score) {
        score = d;
        best = { x: X, z: Z, l, t };
      }
    }
    return best;
  }
  function to(x, z) {
    const goal = pick(x, z),
      cost = new Float64Array(network.segments.length * 2).fill(Infinity),
      queue = [],
      path = [];
    function update(edge, d, next) {
      if (cost[edge.id] <= d) return;
      cost[edge.id] = d;
      path[edge.id] = next;
      queue.push(edge);
    }
    for (const edge of edges)
      if (edge.l === goal.l)
        update(edge, edge.dir > 0 ? goal.t : goal.l.len - goal.t, null);
    for (let i = 0; i < queue.length; i++) {
      const next = queue[i];
      for (const e of next.before) update(e, cost[next.id] + e.l.len, next);
    }
    function from(x, z) {
      const start = pick(x, z);
      if (start.l === goal.l && (goal.t >= start.t || !start.l.oneway))
        return {
          points: [
            [start.x, start.z],
            [goal.x, goal.z],
          ],
          distance: Math.abs(start.t - goal.t),
          goal,
        };
      let edge,
        distance = Infinity;
      for (const e of edges) {
        if (e.l !== start.l) continue;
        const d = cost[e.id] - (e.dir > 0 ? start.t : e.l.len - start.t);
        if (d >= 0 && d < distance) {
          edge = e;
          distance = d;
        }
      }
      if (!edge) return null;
      const points = [[start.x, start.z]];
      let turn,
        travel = 0;
      while (path[edge.id]) {
        const next = path[edge.id];
        travel += Math.hypot(
          edge.end[0] - points.at(-1)[0],
          edge.end[1] - points.at(-1)[1],
        );
        points.push(edge.end);
        if (!turn && next.l.name !== edge.l.name) {
          const dx = edge.dir * edge.l.u,
            dz = edge.dir * edge.l.v,
            ox = next.dir * next.l.u,
            oz = next.dir * next.l.v;
          const angle = Math.atan2(dx * oz - dz * ox, dx * ox + dz * oz);
          turn = {
            name: next.l.name,
            meters: Math.round(travel),
            arrow: Math.abs(angle) < 0.52 ? "↑" : angle > 0 ? "→" : "←",
          };
        }
        edge = next;
      }
      points.push([goal.x, goal.z]);
      return { points, distance, turn, goal };
    }
    return { from, goal };
  }
  return { to };
}
