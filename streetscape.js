import * as T from "three";
import { add, box, beam, texture, pi, shade, matte } from "./geometry.js";
export const steel = new T.MeshStandardMaterial({
  metalness: 0.44,
  roughness: 0.43,
  envMapIntensity: 0.49,
});
steel.userData.caster = true;
const tile = new T.PlaneGeometry();
export function placard(map, x, y, z, w, h, angle, tint = 0xffffff) {
  add(tile, new T.MeshBasicMaterial({ map }), tint, x, y, z, w, h, 1, [
    0,
    angle,
    0,
  ]);
}
let foliage;
export function bush(x, y, z, r, h, tint = 0xedffbc) {
  add(foliage.geometry, foliage.material, tint, x, y, z, r, h, r, [
    0,
    x * 3.5 + z * 9,
    0,
  ]);
}
const cover = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    c.translate(256, 256);
    c.fillStyle = "#1c1c20";
    c.fillRect(-256, -256, 512, 512);
    function ring(r, w, col) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    for (const r of [238, 212, 176, 119, 79]) {
      ring(r, 14, "#635c55");
      ring(r - 5, 2, "#9e978b");
    }
    for (let i = 0; i < 48; i++) {
      c.rotate(pi / 24);
      c.fillStyle = "#706962";
      c.fillRect(-8, 186, 16, 14);
      if (i % 2 === 0) c.fillRect(-10, 87, 20, 23);
      if (i % 6 === 0) c.fillRect(-3, 125, 6, 43);
    }
    c.fillStyle = "#b1a69c";
    c.font = "bold 29px serif";
    c.textAlign = "center";
    [..."T O R O N T O"].forEach((letter, i) => {
      c.save();
      c.rotate((i - 6) * 0.186);
      c.fillText(letter, 0, -135);
      c.restore();
    });
    c.font = "bold 35px serif";
    c.fillText("W", 0, 12);
  }),
  metalness: 0.25,
  roughness: 0.77,
  envMapIntensity: 0.15,
});
const lid = new T.CircleGeometry(0.5, 48);
const leaf = new T.Shape();
leaf.moveTo(0, 0.55);
for (let k = 1; k <= 14; k++) {
  const a = (2 * pi * k) / 15,
    r = k % 3 === 0 ? 0.52 : k % 3 === 1 ? 0.26 : 0.36;
  leaf.lineTo(r * Math.sin(a), r * Math.cos(a));
}
const fallen = new T.ShapeGeometry(leaf);
function grille(x, z) {
  box(0x1e2024, x, 0.016, z, 0.77, 0.026, 0.46);
  for (let k = -6; k <= 6; k++)
    box(0x201f1f, x + k * 0.057, 0.032, z, 0.027, 0.024, 0.43, steel);
  for (let i of [-1, 1])
    box(0x201f1f, x, 0.034, z + i * 0.215, 0.81, 0.032, 0.047, steel);
}
export function planting(shrub) {
  foliage = shrub;
  foliage.material.envMapIntensity = 0.23;
  foliage.material.alphaTest = 0.36;
  foliage.material.userData.caster = true;
  let seed = 7769;
  const pick = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  for (let [x, z] of [
    [-568, 7.4],
    [-535, 1.52],
    [-454, 6.4],
    [-344, -294.9],
    [-368, -299.95],
    [-324, -304.6],
    [396, -63],
    [403, -49],
    [401, -124],
  ]) {
    add(lid, cover, 0x91918b, x, 0.032, z, 0.78, 0.78, 1, [-pi / 2, 0, 0]);
  }
  for (let x = -588; x < -205; x += 27) {
    for (let z of [9.02, -291.03, -309.02]) grille(x, z);
  }
  for (let [x, z, vertical] of [
    [-569, 9.07],
    [-537, 9.1],
    [-359, -291],
    [-359, -309],
    [390.1, -55, true],
    [409.85, -48, true],
    [390.1, -134, true],
  ]) {
    for (let i = 0; i < 95; i++) {
      const offset = pick() * 38 - 16,
        across = (pick() - 0.58) * (0.31 + pick() ** 6 * 4.3);
      const w = 0.055 + pick() * 0.12;
      add(
        fallen,
        matte,
        [0xa9611f, 0xc49739, 0x6a401e, 0x7d6e32][i % 4],
        x + (vertical ? across : offset),
        0.015 + pick() * 0.006,
        z + (vertical ? offset : across),
        w,
        w * 1.13,
        1,
        [-pi / 2, 0, pick() * pi * 2],
      );
    }
  }
}
// Stainless rings and a road bike. The frame is built between the hubs,
// saddle, headset and bottom bracket so both wheels rest on the sidewalk.
const rim = new T.TorusGeometry(0.34, 0.019, 6, 40);
const tyre = new T.TorusGeometry(0.344, 0.037, 7, 40);
export function bike(x, z, color) {
  const chrome = 0xa7a39b,
    black = 0x232229;
  const link = (a, b, w = 0.036, c = color) =>
    beam(c, [x + a[0], a[1], z], [x + b[0], b[1], z], w, steel);
  for (let i of [-0.54, 0.54]) {
    add(tyre, steel, black, x + i, 0.522, z, 1, 1, 1);
    add(rim, steel, chrome, x + i, 0.522, z + 0.021, 0.956, 0.956, 1);
    for (let k = 0; k < 10; k++) {
      let a = (k * pi) / 10;
      link(
        [i + 0.32 * Math.sin(a), 0.522 + 0.32 * Math.cos(a)],
        [i - 0.32 * Math.sin(a), 0.522 - 0.32 * Math.cos(a)],
        0.006,
        chrome,
      );
    }
  }
  const seat = [-0.2, 1.04],
    pedal = [-0.08, 0.49],
    fork = [0.36, 1.06];
  for (const a of [[-0.54, 0.522], fork]) {
    link(a, seat);
    link(a, pedal);
  }
  link(pedal, seat);
  link(fork, [0.54, 0.522]);
  link(fork, [0.32, 1.21], 0.032, chrome);
  link(seat, [-0.24, 1.17], 0.032, chrome);
  box(black, x - 0.24, 1.18, z, 0.23, 0.057, 0.14, steel);
  box(black, x + 0.32, 1.21, z, 0.036, 0.036, 0.54, steel);
  beam(
    chrome,
    [x - 0.08, 0.49, z - 0.11],
    [x - 0.08, 0.49, z + 0.11],
    0.153,
    steel,
  );
  beam(black, [x, 0, z - 0.26], [x, 1.17, z - 0.26], 0.079, steel);
  add(rim, steel, chrome, x, 0.82, z - 0.24, 1, 1, 1);
  shade(x, z, 2.7, 1.35);
}
