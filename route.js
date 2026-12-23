// Project onto the street grid, then choose the shorter bridge crossing.
const snap = (x) => Math.round(x / 100) * 100;
const bridge = (x) => (x > 200 ? 400 : 0);
export function path(o, goal) {
  let { x, z } = o,
    X = goal.x,
    Z = goal.z,
    points = [];
  const push = (a, b) => {
    if (a !== x || b !== z) points.push([a, b]);
    x = a;
    z = b;
  };
  const span = (z) => z > 14 && z < 586;
  function grid(a, b) {
    if (Math.abs(x - a) < 11 || Math.abs(z - b) < 11) {
      push(a, b);
      return;
    }
    let vertical = Math.abs(x - snap(x)) <= Math.abs(z - snap(z));
    if (vertical) {
      push(snap(x), snap(b));
      push(a, snap(b));
    } else {
      push(snap(a), snap(z));
      push(snap(a), b);
    }
    push(a, b);
  }
  if (span(z)) {
    if (span(Z) && bridge(x) === bridge(X)) {
      push(X, Z);
      return points;
    }
    push(bridge(x), span(Z) ? (z + Z > 600 ? 600 : 0) : Z > 300 ? 600 : 0);
  }
  if (span(Z)) {
    grid(bridge(X), z > 300 ? 600 : 0);
    push(X, Z);
    return points;
  }
  if (z > 300 !== Z > 300) {
    const cost = (a) => Math.abs(x - a) + Math.abs(X - a);
    let a = cost(400) < cost(0) ? 400 : 0;
    grid(a, z > 300 ? 600 : 0);
    push(a, Z > 300 ? 600 : 0);
  }
  grid(X, Z);
  return points;
}
