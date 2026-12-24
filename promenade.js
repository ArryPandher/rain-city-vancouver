import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { box, beam, flush, pi } from "./geometry.js";
const cap = new T.SphereGeometry(0.111, 16, 8, 0, pi * 2, 0, 1.47);
const brim = new RoundedBoxGeometry(0.168, 0.015, 0.109, 2, 0.007);
const sack = new RoundedBoxGeometry(0.314, 0.474, 0.19, 3, 0.073);
const pocket = new RoundedBoxGeometry(0.257, 0.187, 0.095, 3, 0.037);
const strap = new RoundedBoxGeometry(0.048, 0.28, 0.054, 1, 0.012);
export function wardrobe(root, index) {
  const fabric = new T.MeshStandardMaterial({
    color: [0x273038, 0x965339, 0x314658, 0x828276, 0x314737][index % 5],
    roughness: 0.81,
  });
  const attach = (bone, g, x, y, z) => {
    const m = new T.Mesh(g, fabric);
    m.position.set(x, y, z);
    root.getObjectByName(bone).add(m);
    return m;
  };
  if (index % 6 === 3) {
    attach("head", cap, 0, 0.093, -0.025).scale.set(1, 1.06, 1.17);
    attach("head", brim, 0, 0.098, 0.119);
  }
  if (index % 5 === 1 || index % 9 === 0) {
    attach("spine_03", sack, 0, 0.061, -0.198);
    attach("spine_03", pocket, 0, -0.037, -0.297);
    for (const side of [-1, 1])
      attach("spine_03", strap, 0.112 * side, 0.151, 0.101).rotation.x = -0.19;
  }
  const height = [1, 0.966, 1.05, 0.988, 1.031, 1.009][index % 6];
  root.scale.multiply(
    new T.Vector3(height * (0.965 + 0.04 * (index % 3)), height, height),
  );
  root.traverse((m) => {
    if (!m.isMesh) return;
    if (m.material.name.startsWith("Hair_")) {
      m.material = m.material.clone();
      m.material.color.set(
        [0x31221c, 0x695440, 0x201916, 0x493020, 0x251f1e, 0x835840, 0x493426][
          index % 7
        ],
      );
      m.material.roughness = 0.78;
    }
    if (m.material.name === "Skin") {
      m.material = m.material.clone();
      m.material.roughness = 0.68;
      m.material.envMapIntensity = 0.48;
      m.material.color.multiply(
        new T.Color(
          [0xffe5ce, 0xfffcf4, 0xbb8c6a, 0xecbb94, 0x9b6953][index % 5],
        ),
      );
    }
  });
}
export function promenade(scene) {
  // Walkways sit beyond the suspension posts and span the full water crossing.
  for (const side of [-1, 1]) {
    box(0x505859, side * 10.95, 0.122, 300, 3.85, 0.25, 574);
    for (let z = 13; z < 588; z += 2.5)
      box(0x4c786e, side * 12.79, 0.85, z, 0.063, 1.2, 0.072);
    for (let y of [0.56, 0.94, 1.42])
      box(0x476967, side * 12.79, y, 300, 0.106, 0.066, 574);
  }
  flush(scene);
  const paths = [];
  // Animate in metres, with starts expressed as actual street positions.
  function walk(x, z, y, v, lo, hi, axis = "x", pace = 1, priority = 0) {
    const start = axis === "x" ? x : z;
    const w = { x, y, z, anim: pace, phase: paths.length * 0.317, priority };
    w.locate = (t) => {
      const length = hi - lo;
      const offset = (start - lo + v * t) % (2 * length);
      const d = offset < 0 ? offset + 2 * length : offset;
      const sign = (d < length ? 1 : -1) * Math.sign(v);
      w[axis] = lo + Math.min(d, 2 * length - d);
      w.a = axis === "x" ? (sign * pi) / 2 : sign > 0 ? pi : 0;
      w.rate = Math.abs(v) / (pace === 2 ? 3.3 : 1.34);
    };
    paths.push(w);
  }
  function watch(x, z, y, a, anim = 3) {
    paths.push({
      x,
      z,
      y,
      a,
      anim,
      rate: 0.86,
      phase: paths.length * 0.632,
      priority: 0,
    });
  }
  // Water Street shopfronts. Route both directions around the clock plinth.
  for (let [x, z, v] of [
    [223, -86.03, 1.18],
    [223.67, -86.76, 1.18],
    [237, -87.36, -1.38],
    [242, -86.21, 1.42],
    [247, -87.64, -1.12],
    [253, -86.21, 1.42],
    [275, -87.21, -1.21],
  ])
    walk(x, z, 0.153, v, 222, 284);
  walk(215, -86.1, 0.15, 0.98, 211, 216.2);
  watch(226.53, -88.93, 0.154, 0.93, 5);
  watch(227.46, -88.81, 0.154, -1.48, 3);
  watch(222.41, -89.12, 0.15, -1.88);
  for (let j = 0; j < 5; j++)
    walk(
      216 + j * 9,
      -112.2 + (j % 2),
      0.15,
      j % 2 ? -1.1 : 1.15,
      211,
      284,
      "x",
      1,
      5,
    );
  // Different distances from the water rail allow groups to pass each other.
  for (const [x, z, v] of [
    [-202, 40.32, 0.99],
    [-201.3, 41.19, 0.99],
    [-191, 42.39, -1.3],
    [-188.35, 40.81, 1.25],
    [-181, 42.13, -1.03],
    [-175, 41.34, 1.33],
    [-168, 42.42, -1.22],
    [-162, 40.32, 1.44],
  ]) {
    walk(x, z, 1.426, v, -222, -148);
  }
  watch(-185.45, 39.66, 1.42, -0.3);
  watch(-186.35, 39.53, 1.42, 0.32, 4);
  watch(-176.9, 39.61, 1.42, 0.5, 5);
  for (let s of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      walk(
        s * (j % 2 ? 11.15 : 12.16),
        497 - j * 22 + (j % 3) * 6 + s * 3,
        0.255,
        j % 2 ? 1.47 : -3.65,
        17,
        582,
        "z",
        j % 2 ? 1 : 2,
      );
  }
  return paths;
}
