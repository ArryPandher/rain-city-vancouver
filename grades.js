import grid from "./elevation.json" with { type: "json" };
const { x0, z0, step, w, h, decimetres: g } = grid;
const smooth = (t) => ((t = Math.max(0, Math.min(1, t))), t * t * (3 - 2 * t));
function cubic(a, b, c, d, t) {
  return (
    b +
    0.5 *
      t *
      (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  );
}
function raw(x, z) {
  const a = Math.max(1, Math.min(w - 3, (x - x0) / step)),
    b = Math.max(1, Math.min(h - 3, (z - z0) / step));
  const i = Math.floor(a),
    j = Math.floor(b),
    t = a - i;
  const row = (k) => cubic(g[k - 1], g[k], g[k + 1], g[k + 2], t);
  const k = j * w + i;
  return Math.max(
    0,
    0.1 * cubic(row(k - w), row(k), row(k + w), row(k + 2 * w), b - j),
  );
}
// The convention centre plaza sits on a continuous platform above the shore.
export function terrain(x, z) {
  const y = raw(x, z);
  if (x > 20 && x < 625 && z < -340 && z > -930) {
    const distance = z + 568 - (x - 325) * 0.42;
    const weight =
      smooth((x - 20) / 90) *
      smooth((625 - x) / 104) *
      smooth((distance + 210) / 96) *
      smooth((135 - distance) / 107);
    return y + (11.6 + 0.004 * (x - 325) - y) * weight;
  }
  return y;
}
export const bridgeStart = [-1590.2, -3184.4],
  bridgeLength = Math.hypot(800.1, 1324.7),
  ux = 800.1 / bridgeLength,
  uz = -1324.7 / bridgeLength;
// Tie the road to the park upland. The contours at the edge of the
// bluff describe the ground below the approach, not the carriageway.
const south = terrain(bridgeStart[0] - 120 * ux, bridgeStart[1] - 120 * uz);
// Road surface above the channel, including depth of the deck. The north
// approach is a viaduct, outside the limits of the municipal terrain survey.
export function deck(d) {
  if (d <= 420) return south + (66 - south) * (1 - (1 - d / 420) ** 2);
  const t = Math.min(1, (d - 420) / (bridgeLength - 420));
  return 66 - 59 * t * t * (2 - t);
}
export function grade(x, z) {
  if (z < -3040) {
    const dx = x - bridgeStart[0],
      dz = z - bridgeStart[1];
    const d = dx * ux + dz * uz,
      across = Math.abs(dx * uz - dz * ux);
    if (across < 32 && d > -105) {
      const mix = smooth((d + 105) / 105) * smooth((32 - across) / 16);
      if (mix >= 1) return deck(d);
      return terrain(x, z) * (1 - mix) + deck(d) * mix;
    }
  }
  return terrain(x, z);
}
export function slope(x, z, a) {
  const dx = Math.sin(a) * 2,
    dz = -Math.cos(a) * 2;
  return Math.atan((grade(x + dx, z + dz) - grade(x - dx, z - dz)) * 0.25);
}
