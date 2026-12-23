import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { texture, flare, pi } from "./geometry.js";

// Body sections run from the nose (-Z) to the tail. Each row specifies the
// shoulder width and the height of the belt line.
const finishes = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.27,
  metalness: 0.48,
});
const lights = new T.MeshBasicMaterial({ vertexColors: true });
const wheel = new T.Group();
function axle(radius, depth, x, color) {
  const g = new T.CylinderGeometry(radius, radius, depth, 28).rotateZ(pi / 2);
  const m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ color, metalness: 0.43, roughness: 0.45 }),
  );
  m.position.x = x;
  wheel.add(m);
}
axle(0.349, 0.214, 0, 0x111117);
axle(0.236, 0.22, 0, 0x929ba2);
axle(0.207, 0.227, 0, 0x282830);
const spokes = [];
for (let i = 0; i < 8; i++)
  spokes.push(
    new T.BoxGeometry(0.23, 0.04, 0.21)
      .translate(0, 0, 0.095)
      .rotateX((i * pi) / 4),
  );
wheel.add(
  new T.Mesh(
    mergeGeometries(spokes),
    new T.MeshStandardMaterial({
      color: 0xb5bdbe,
      metalness: 0.76,
      roughness: 0.26,
    }),
  ),
);
const beamMap = texture(256, 256, (c) => {
  for (let y = 0; y < 256; y++) {
    const u = y / 256;
    const w = 32 + u * 85;
    const g = c.createLinearGradient(128 - w, 0, 128 + w, 0);
    for (let f of [0, 0.25, 0.5, 0.75, 1])
      g.addColorStop(
        f,
        "rgba(255,243,211," + Math.sin(f * pi) * (1 - u) ** 1.6 + ")",
      );
    c.fillStyle = g;
    c.fillRect(0, y, 256, 1);
  }
});
const pool = new T.MeshBasicMaterial({
  map: beamMap,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  opacity: 0.17,
});
const rear = pool.clone();
rear.color.set(0xf6250e);
rear.opacity = 0.114;
const patch = new T.PlaneGeometry();
const taxiSign = texture(256, 72, (c) => {
  c.fillStyle = "#ffe8aa";
  c.fillRect(0, 0, 256, 72);
  c.font = "900 58px sans-serif";
  c.textAlign = "center";
  c.fillStyle = "#161622";
  c.fillText("T A X I", 128, 57);
});
export function vehicle(paint, kind = "sedan", parked = false) {
  const body = [],
    bulbs = [],
    car = new T.Group(),
    van = kind === "van",
    tall = van || kind === "suv",
    cab = kind === "taxi",
    h = van ? 2.18 : tall ? 1.74 : 1.49;
  const ink = 0x14191f,
    metal = 0xa0acaf,
    glass = 0x243549;
  function part(g, color, group = body) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute("uv");
    const rgb = new T.Color(color),
      colors = new Float32Array(g.attributes.position.count * 3);
    for (let k = 0; k < colors.length; k += 3) rgb.toArray(colors, k);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    group.push(g);
  }
  function box(c, x, y, z, w, H, d, r = 0, group) {
    const g = r
      ? new RoundedBoxGeometry(w, H, d, 2, r)
      : new T.BoxGeometry(w, H, d);
    part(g.translate(x, y, z), c, group);
  }
  function strip(c, a, b, w) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      mid = A.clone().lerp(B, 0.5);
    part(
      new T.BoxGeometry(w, w, A.distanceTo(B))
        .applyQuaternion(
          new T.Quaternion().setFromUnitVectors(
            new T.Vector3(0, 0, 1),
            B.sub(A).normalize(),
          ),
        )
        .translate(...mid),
      c,
    );
  }
  function shell(sections, base, c) {
    const points = [];
    for (let i = 1; i < sections.length; i++) {
      const row = ([z, w, y, k]) => [
        [-w, base, z],
        [-w, y - 0.094, z],
        [-k, y, z],
        [k, y, z],
        [w, y - 0.094, z],
        [w, base, z],
      ];
      const A = row(sections[i - 1]),
        B = row(sections[i]);
      function tri(a, b, c) {
        points.push(...a, ...b, ...c);
      }
      for (let j = 0; j < 5; j++) {
        tri(A[j], B[j], A[j + 1]);
        tri(A[j + 1], B[j], B[j + 1]);
      }
      for (let j = 1; j < 5; j++) {
        if (i === 1) tri(A[0], A[j], A[j + 1]);
        if (i === sections.length - 1) tri(B[0], B[j + 1], B[j]);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    g.computeVertexNormals();
    part(g, c);
  }
  box(ink, 0, 0.38, 0, 1.69, 0.39, 4.36, 0.12);
  shell(
    [
      [-2.24, 0.76, 0.773, 0.61],
      [-2.06, 0.902, 0.86, 0.74],
      [-1.11, 0.914, 0.983, 0.76],
      [1.55, 0.925, 1.02, 0.76],
      [2.18, 0.86, 0.952, 0.72],
    ],
    0.392,
    paint,
  );
  const front = van ? -1.01 : -0.46,
    back = van ? 1.99 : tall ? 1.28 : 0.88,
    tail = van ? 2.09 : tall ? 1.94 : 1.69;
  shell(
    [
      [-1.31, 0.827, 0.951, 0.72],
      [front, 0.747, h - 0.047, 0.65],
      [back, 0.734, h - 0.047, 0.64],
      [tail, 0.837, 1.014, 0.72],
    ],
    0.919,
    glass,
  );
  box(
    paint,
    0,
    h - 0.049,
    (front + back) / 2,
    1.49,
    0.129,
    back - front + 0.14,
    0.059,
  );
  if (van) box(paint, 0, 1.46, 1.053, 1.66, 1.31, 2.132, 0.092);
  for (const s of [-1, 1]) {
    strip(
      paint,
      [s * 0.83, 0.935, -1.32],
      [s * 0.733, h - 0.035, front],
      0.082,
    );
    strip(
      paint,
      [s * 0.82, 0.964, tail],
      [s * 0.725, h - 0.035, back],
      tall ? 0.145 : 0.106,
    );
    strip(ink, [s * 0.832, 0.95, 0.22], [s * 0.752, h - 0.055, 0.22], 0.09);
    strip(metal, [s * 0.866, 0.94, -1.26], [s * 0.865, 0.98, tail], 0.028);
    box(ink, s * 0.91, 0.328, 0, 0.052, 0.105, 2.22);
    box(ink, s * 0.928, 0.654, 0.21, 0.012, 0.57, 0.013);
    for (let z of [-0.01, 1.06])
      box(metal, s * 0.932, 0.855, z, 0.022, 0.039, 0.177);
    box(paint, s * 0.967, 1.044, -0.74, 0.24, 0.116, 0.19, 0.043);
    box(ink, s * 0.974, 1.045, -0.645, 0.174, 0.07, 0.018);
    for (let z of [-1.385, 1.397]) {
      part(
        new T.CylinderGeometry(0.388, 0.388, 0.082, 24)
          .rotateZ(pi / 2)
          .translate(s * 0.895, 0.343, z),
        ink,
      );
    }
    if (tall)
      box(ink, s * 0.6, h + 0.051, 0.56, 0.055, 0.06, back - front - 0.18);
    box(ink, s * 0.601, 0.653, -2.233, 0.42, 0.19, 0.09, 0.037);
    box(
      0xffffff,
      s * 0.604,
      0.682,
      -2.281,
      0.352,
      0.052,
      0.015,
      0,
      parked ? body : bulbs,
    );
    box(0xffba66, s * 0.785, 0.649, -2.274, 0.029, 0.113, 0.021, 0, bulbs);
    box(0x8d0807, s * 0.638, 0.775, 2.171, 0.436, 0.176, 0.093, 0.028);
    box(
      0xff2910,
      s * 0.642,
      0.791,
      2.226,
      0.385,
      0.051,
      0.02,
      0,
      parked ? body : bulbs,
    );
    box(0xb60502, s * 0.616, 0.39, 2.2, 0.243, 0.033, 0.018);
    const tire = wheel.clone();
    tire.position.set(s * 0.873, 0.353, -1.385);
    tire.name = "rolling";
    car.add(tire);
    const other = tire.clone();
    other.position.z = 1.397;
    car.add(other);
    if (!parked) {
      const f = flare(car, s * 0.603, 0.683, -2.311, 1.5, 0xffeabe);
      f.material.opacity = 0.74;
      flare(car, s * 0.634, 0.787, 2.25, 0.924, 0xff240a).material.opacity =
        0.56;
      for (const sign of [-1, 1]) {
        const spot = new T.Mesh(patch, sign < 0 ? pool : rear);
        spot.rotation.set(-pi / 2, 0, sign < 0 ? pi : 0);
        spot.position.set(0.63 * s, 0.03, sign < 0 ? -5.68 : 3.21);
        spot.scale.set(sign < 0 ? 3.22 : 1.27, sign < 0 ? 7.03 : 2.13, 1);
        car.add(spot);
      }
    }
  }
  for (const z of [-2.24, 2.17]) {
    box(ink, 0, 0.431, z, 1.54, 0.091, 0.086, 0.036);
    box(0xd6d7ce, 0, 0.546, z * 1.029, 0.353, 0.124, 0.024);
  }
  box(ink, 0, 0.663, -2.246, 0.732, 0.189, 0.055, 0.017);
  for (let i = 0; i < 3; i++)
    box(metal, 0, 0.617 + 0.043 * i, -2.28, 0.69, 0.012, 0.015);
  if (!van) {
    for (let i = 1; i <= 8; i++) {
      const f = i / 9;
      box(
        0x49444a,
        0,
        0.947 + (h - 0.99) * f,
        tail + (back - tail) * f + 0.007,
        1.29,
        0.006,
        0.018,
      );
    }
    strip(ink, [-0.16, 1.04, tail - 0.04], [0.45, 1.1, tail - 0.15], 0.027);
    box(ink, 0, h - 0.112, back + 0.069, 1.57, 0.066, 0.178, 0.02);
    box(
      0xd2150b,
      0,
      h - 0.142,
      back + 0.167,
      0.52,
      0.021,
      0.014,
      0,
      parked ? body : bulbs,
    );
    box(paint, 0, 0.951, 1.984, 1.73, 0.127, 0.44, 0.055);
    box(ink, 0, 0.892, 2.212, 1.69, 0.064, 0.031);
    for (let d of [-1, 1]) {
      box(ink, d * 0.418, 0.63, 2.196, 0.016, 0.411, 0.017);
      box(ink, d * 0.622, 0.771, 2.206, 0.444, 0.042, 0.053);
      box(metal, d * 0.628, 0.734, 2.225, 0.38, 0.026, 0.018);
      box(0x97100f, d * 0.869, 0.771, 2.012, 0.056, 0.126, 0.338, 0.021);
      box(ink, d * 0.724, 0.342, 2.198, 0.195, 0.082, 0.083, 0.03);
      box(metal, d * 0.724, 0.335, 2.249, 0.134, 0.047, 0.014);
    }
  } else {
    for (let d of [-1, 1]) {
      box(glass, d * 0.394, 1.65, 2.122, 0.714, 0.715, 0.027, 0.012);
      box(metal, d * 0.553, 1.103, 2.126, 0.197, 0.052, 0.031);
    }
    box(ink, 0, 1.49, 2.13, 0.017, 1.19, 0.017);
  }
  box(metal, 0, 0.774, 2.215, 0.108, 0.073, 0.028, 0.014);
  box(ink, 0, 0.564, 2.233, 0.463, 0.205, 0.021);
  box(0xbbbfc2, 0, 0.565, 2.25, 0.392, 0.15, 0.012);
  for (let n = -3; n <= 3; n++)
    if (n) box(0x3a4657, n * 0.048, 0.566, 2.26, 0.023, 0.068, 0.01);
  box(ink, 0, 0.345, 2.166, 1.698, 0.101, 0.136, 0.036);
  if (cab) {
    box(0xffd365, 0, h + 0.106, 0.16, 0.69, 0.194, 0.319, 0.058, bulbs);
    for (let s of [-1, 1]) {
      const sign = new T.Mesh(
        patch,
        new T.MeshBasicMaterial({ map: taxiSign }),
      );
      sign.position.set(0, h + 0.106, 0.16 + 0.161 * s);
      sign.rotation.y = s < 0 ? pi : 0;
      sign.scale.set(0.615, 0.165, 1);
      car.add(sign);
    }
  }
  car.add(
    new T.Mesh(mergeGeometries(body), finishes),
    new T.Mesh(mergeGeometries(bulbs), lights),
  );
  return car;
}
