// Snap turns to junctions, leaving a short final leg for sidewalk pickups.
const snap = (x) => Math.round(x / 100) * 100;
export function path({ x, z }, { x: X, z: Z }) {
  if (Math.abs(x - X) < 11 || Math.abs(z - Z) < 11) return [[X, Z]];
  const vertical = Math.abs(x - snap(x)) <= Math.abs(z - snap(z));
  const endVertical = Math.abs(X - snap(X)) <= Math.abs(Z - snap(Z));
  const turn = vertical ? [snap(x), snap(Z)] : [snap(X), snap(z)];
  return vertical === endVertical
    ? [turn, [snap(X), snap(Z)], [X, Z]]
    : [turn, [X, Z]];
}
