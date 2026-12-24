import * as T from "three";
import { beam, box, flare, sphere, matte } from "./geometry.js";
const paint = 0x49877b,
  trim = 0x72ae97,
  iron = 0x193239;
const leds = new T.MeshBasicMaterial({ color: new T.Color(6, 6, 6) });
export function portals(scene, mapped = false) {
  const arch = new T.Shape();
  const bottom = (x) => 11.7 - 0.054 * x * x;
  arch.moveTo(-9, 14.1);
  arch.lineTo(9, 14.1);
  for (let i = 36; i >= -36; i--) arch.lineTo(i / 4, bottom(i / 4));
  arch.closePath();
  for (let x = -7; x <= 7; x += 2) {
    const p = new T.Path(),
      b = bottom(x) + 0.72;
    p.moveTo(x - 0.64, b + 0.32);
    p.quadraticCurveTo(x - 0.64, b, x - 0.32, b);
    p.lineTo(x + 0.32, b);
    p.quadraticCurveTo(x + 0.64, b, x + 0.64, b + 0.32);
    p.lineTo(x + 0.64, 13.19);
    p.quadraticCurveTo(x + 0.64, 13.63, x + 0.18, 13.63);
    p.lineTo(x - 0.18, 13.63);
    p.quadraticCurveTo(x - 0.64, 13.63, x - 0.64, 13.19);
    p.closePath();
    arch.holes.push(p);
  }
  const g = new T.ExtrudeGeometry(arch, {
    depth: 1.74,
    bevelSize: 0.046,
    bevelThickness: 0.056,
    bevelSegments: 2,
  });
  const m = new T.MeshStandardMaterial({
    color: paint,
    roughness: 0.49,
    metalness: 0.3,
  });
  for (let z of [155, 445]) {
    const span = new T.Mesh(g, m);
    span.position.z = z - 0.87;
    scene.add(span);
    for (let s of [-1, 1]) {
      const Z = z + s * 0.98;
      box(trim, 0, 14.12, Z, 18, 0.23, 0.43);
      for (let i = -17; i < 17; i++) {
        const x = i * 0.5;
        beam(trim, [x, bottom(x), Z], [x + 0.5, bottom(x + 0.5), Z], 0.24);
      }
      for (let i = -8; i <= 8; i += 2) {
        box(trim, i, (bottom(i) + 14) / 2, Z, 0.13, 14 - bottom(i), 0.18);
        for (let h = bottom(i) + 0.17; h < 14; h += 0.27)
          sphere(iron, i, h, Z + s * 0.1, 0.064, 0.064, 0.057);
      }
      beam(
        paint,
        [8 * s, 14.1, z],
        [-8 * s, 30, z],
        0.68,
        matte,
        new T.BoxGeometry(),
      );
    }
  }
  for (let z of [110, 268, 403, 461]) {
    for (let d of [-0.37, 0.37]) {
      for (let y of [6.6, 7.34])
        beam(paint, [-9, y, z + d], [9, y, z + d], 0.13);
      for (let i = -9; i < 9; i++)
        beam(
          paint,
          [i, i % 2 ? 7.34 : 6.6, z + d],
          [i + 1, i % 2 ? 6.6 : 7.34, z + d],
          0.074,
        );
    }
    for (let s of [-1, 1]) {
      box(paint, s * 8.55, 3.7, z, 0.26, 7.4, 0.95);
      beam(trim, [s * 8.55, 5.13, z], [s * 7.15, 6.6, z], 0.17);
      for (let x of mapped ? [-3.7, 0, 3.7] : [-6, -2, 2, 6]) {
        const Z = z + 0.72 * s;
        box(0x101618, x, 6.92, z + 0.5 * s, 1.37, 1.38, 0.36);
        box(iron, x, 7.65, z + 0.68 * s, 1.46, 0.08, 0.62);
        const open = x * s > 0 || (mapped && x === 0 && s === 1),
          c = open ? 0x3eff92 : 0xff2716;
        for (let k of [-1, 1])
          beam(
            c,
            [x + 0.4 * k, open ? 6.99 : 7.34, Z],
            [open ? x : x - 0.4 * k, 6.54, Z],
            0.125,
            leds,
          );
        if (open) beam(c, [x, 7.39, Z], [x, 6.59, Z], 0.14, leds);
        flare(scene, x, 6.91, Z + s * 0.08, 1.76, c).material.opacity = 0.33;
      }
    }
  }
  for (let X of [-9, 9]) {
    for (let z = 16; z < 586; z += 0.39)
      box(paint, X, 1.08, z, 0.05, 0.79, 0.038);
    if (!mapped) box(trim, X, 1.49, 300, 0.14, 0.095, 574);
  }
}
