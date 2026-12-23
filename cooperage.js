import * as T from "three";
import {
  texture,
  add,
  box,
  beam,
  shade,
  sphere,
  lit,
  matte,
  pi,
} from "./geometry.js";
import { steel, placard, bush, bike } from "./streetscape.js";
const iron = 0x292629,
  brass = 0xb48342;
const oak = new T.MeshStandardMaterial({
  map: texture(512, 512, (c) => {
    for (let i = 0; i < 24; i++) {
      const x = (i * 512) / 24;
      c.fillStyle = "hsl(26,48%," + (32 + 8 * Math.sin(i * 31)) + "%)";
      c.fillRect(x, 0, 22, 512);
      for (let j = 0; j < 17; j++) {
        c.fillStyle = j % 2 ? "#401a0833" : "#ffdeb421";
        c.fillRect(
          x + 1 + ((j * 23) % 19),
          Math.sin(i + j * 29) * 209 + 74,
          1,
          100 + ((i * 71 + j * 47) % 329),
        );
      }
      c.fillStyle = "#29201b";
      c.fillRect(x, 0, 1.63, 512);
    }
  }),
  roughness: 0.58,
  envMapIntensity: 0.27,
});
oak.userData.caster = true;
const form = new T.LatheGeometry(
  [
    [0.35, 0],
    [0.37, 0.15],
    [0.408, 0.43],
    [0.414, 0.55],
    [0.396, 0.87],
    [0.35, 1.025],
  ].map((v) => new T.Vector2(...v)),
  32,
);
const rim = new T.CylinderGeometry(0.5, 0.5, 1, 32, 1, true);
const cap = new T.CylinderGeometry(0.5, 0.5, 1, 32);
function band(x, y, z, diam, h, col, mat = steel) {
  add(cap, mat, col, x, y, z, diam, h, diam);
}
export function cask(x, z, i, green) {
  const y = 0.12;
  shade(x, z, 2.5, 2.2, 0.128);
  add(form, oak, i % 2 ? 0xf2e9cf : 0xc2a887, x, y, z, 1, 1, 1, [0, z, 0]);
  for (let [h, r] of [
    [0.035, 0.365],
    [0.19, 0.389],
    [0.325, 0.408],
    [0.713, 0.419],
    [0.877, 0.405],
    [1.0, 0.369],
  ]) {
    add(rim, steel, iron, x, y + h, z, r * 2, 0.057, r * 2);
    for (let j = 0; j < 7; j++) {
      const a = (j * pi * 2) / 7 + 0.35;
      sphere(
        0x714633,
        x + r * Math.sin(a),
        y + h,
        z + r * Math.cos(a),
        0.032,
        0.028,
        0.032,
      );
    }
  }
  band(x, y + 1, z, 0.68, 0.025, green ? 0x352921 : 0x795132);
  if (green) bush(x, y + 0.94, z, 0.59, 0.73, i % 2 ? 0x9eac68 : 0xd5bb68);
}
const smallMenu = texture(384, 584, (c, w, h) => {
  c.fillStyle = "#1b2120";
  c.fillRect(0, 0, w, h);
  c.lineWidth = 4;
  c.strokeStyle = "#ede0c0";
  c.strokeRect(15, 15, w - 30, h - 30);
  c.textAlign = "center";
  c.fillStyle = "#fff6cf";
  for (let [y, str, font] of [
    [100, "Mill 3", "italic 68px Georgia"],
    [177, "E S P R E S S O", "bold 36px serif"],
    [264, "Coffee & Tea", "italic 40px Georgia"],
    [337, "Daily Bakes", "italic 40px Georgia"],
    [432, "OPEN", "bold 60px serif"],
    [511, "7 AM  –  9 PM", "bold 29px sans-serif"],
  ]) {
    c.font = font;
    c.fillText(str, 192, y, 309);
  }
  for (let y of [206, 371]) c.fillRect(61, y, 262, 3);
});
const brassTag = texture(256, 256, (c, w, h) => {
  c.fillStyle = "#282427";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#b38e58";
  c.lineWidth = 7;
  c.strokeRect(8, 8, 240, 240);
  c.fillStyle = "#fbe5b4";
  c.font = "bold 142px Georgia";
  c.textAlign = "center";
  c.fillText("03", 128, 172);
});
export function millSign(name, X, Z, side) {
  const face = (side * pi) / 2;
  const board = texture(1536, 300, (c, w, h) => {
    c.fillStyle = "#191c1b";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i++) {
      c.fillStyle =
        "rgba(169,105,48," + (0.046 + 0.04 * Math.sin(i * 43)) + ")";
      c.fillRect(0, i, w, 1);
    }
    c.strokeStyle = "#bf9565";
    c.lineWidth = 4;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 2;
    c.strokeRect(23, 23, w - 46, h - 46);
    c.textAlign = "center";
    c.fillStyle = "#f2d7a5";
    c.font = "bold 31px Georgia";
    c.fillText("D I S T I L L E R Y      •      T O R O N T O", w / 2, 72);
    c.font = "bold 146px Georgia";
    c.shadowColor = "#000";
    c.shadowOffsetY = 7;
    c.fillText(name.split("").join(" "), w / 2, 227, w - 181);
    for (let i of [-1, 1]) {
      c.fillStyle = "#c5a06d";
      c.fillRect(w / 2 + i * 486 - 99, 57, 198, 3);
      for (let j of [40, h - 40]) {
        c.beginPath();
        c.arc(w / 2 + i * (w / 2 - 41), j, 7, 0, pi * 2);
        c.fill();
      }
    }
    for (let i of [-1, 0, 1]) {
      const g = c.createRadialGradient(
        w / 2 + i * 535,
        0,
        0,
        w / 2 + i * 535,
        0,
        311,
      );
      g.addColorStop(0, "#ffbd6961");
      g.addColorStop(1, "#fc913200");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
  });
  box(iron, X + side * 0.422, 4.56, Z, 0.39, 1.34, 6.86, steel);
  placard(board, X + side * 0.626, 4.56, Z, 6.71, 1.283, face);
  for (let i of [-1, 0, 1]) {
    const a = Z + i * 2.29;
    const arm = (t) => [
      X + side * (0.53 + 0.66 * t),
      5.255 + 0.25 * Math.sin(pi * t),
      a,
    ];
    for (let j = 0; j < 7; j++)
      beam(iron, arm(j / 7), arm((j + 1) / 7), 0.046, steel);
    add(lamp, steel, iron, X + side * 1.19, 5.204, a, 1, 1, 1);
    sphere(
      new T.Color(3.9, 2.4, 1.15),
      X + side * 1.19,
      5.103,
      a,
      0.178,
      0.121,
      0.178,
      lit,
    );
  }
  if (X !== 385 || Z !== -50) return;
  placard(brassTag, X + 0.057, 2.11, Z - 2.81, 0.47, 0.47, face);
  for (let j of [-1, 1]) {
    let p = Z + j * 2.68;
    band(X + 1, 0.492, p, 0.82, 0.74, iron);
    band(X + 1, 0.83, p, 0.874, 0.052, brass);
    bush(X + 1, 0.801, p, 0.78, 1.1);
    for (let y of [0.31, 0.515, 0.743, 0.99]) {
      box(0x684635, X + 0.416, y, Z + 0.79 * j, 0.046, 0.181, 1.11);
    }
    box(brass, X + 0.44, 0.246, Z + 0.79 * j, 0.044, 0.17, 1.23, steel);
    for (let z of [0.38, 1.16])
      box(0x443023, X + 0.47, 1.74, Z + j * z, 0.089, 3.09, 0.048);
    box(iron, X + side * 0.78, 3.65, Z + j * 2.89, 1.73, 0.08, 0.082, steel);
    beam(
      iron,
      [X + 0.46, 4.06, Z + j * 2.89],
      [X + 1.58, 3.685, Z + j * 2.89],
      0.041,
      steel,
    );
  }
  box(0x3f3733, X + 0.88, 3.686, Z, 1.71, 0.084, 6.06, steel);
  box(0xffd394, X + 0.96, 3.627, Z, 0.034, 0.03, 5.5, lit);
  const x = X + 3.59,
    z = Z - 2.51;
  box(0x7c4e32, x, 0.783, z, 0.09, 1.22, 0.844);
  placard(smallMenu, x + 0.051, 0.794, z, 0.739, 1.092, face);
  for (let j of [-0.39, 0.39]) {
    beam(0x714325, [x, 0.12, z + j], [x, 1.44, z + j], 0.079, steel);
    beam(0x74472e, [x - 0.65, 0.12, z + j], [x, 1.416, z + j], 0.076, steel);
  }
  shade(x - 0.24, z, 2.12, 2.33, 0.13);
  patio(X + 2.28, Z - 4.56);
  patio(X + 2.06, Z + 4.39);
  bike(387.34, -60.56, 0x698583);
}
const lamp = new T.CylinderGeometry(0.073, 0.212, 0.147, 20);
function patio(x, z) {
  band(x, 0.9, z, 0.952, 0.066, 0x845032);
  band(x, 0.18, z, 0.48, 0.086, iron);
  band(x, 0.536, z, 0.093, 0.731, iron);
  band(x, 1.052, z, 0.109, 0.224, 0xffda91, lit);
  shade(x, z, 3, 3, 0.129);
  for (let i of [-1, 1]) {
    const X = x + i * 0.156,
      Z = z + i * 0.862;
    band(X, 0.593, Z, 0.454, 0.062, 0x86532d);
    for (let dx of [-0.154, 0.154]) {
      for (let dz of [-0.147, 0.147])
        beam(
          iron,
          [X + dx * 1.28, 0.117, Z + dz * 1.19],
          [X + dx, 0.577, Z + dz],
          0.032,
          steel,
        );
      beam(
        iron,
        [X + dx, 0.58, Z + 0.14 * i],
        [X + dx, 1.07, Z + 0.23 * i],
        0.031,
        steel,
      );
    }
    for (let j = 0; j < 3; j++)
      box(
        0x794326,
        X,
        1.03 - j * 0.088,
        Z + i * (0.23 - j * 0.02),
        0.423,
        0.069,
        0.047,
      );
    shade(X, Z, 1.56, 1.89, 0.126);
  }
}
