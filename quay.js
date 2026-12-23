import { bike, steel, placard, bush } from "./streetscape.js";
import { texture } from "./geometry.js";
import * as T from "three";
import {
  sidewalk,
  shade,
  add,
  box,
  beam,
  sphere,
  lit,
  matte,
  flare,
  sign,
  rand,
  pi,
} from "./geometry.js";
const bone = 0xe1dcd0,
  iron = 0x26343c,
  blue = 0x233a50,
  red = 0xff343c;
function drum(x, z, y, h, r, b, c, m = matte) {
  add(new T.CylinderGeometry(r, b, h, 48), m, c, x, y + h / 2, z, 1, 1, 1);
}
function needle(scene) {
  const x = -150,
    z = -58;
  const band = (...args) => drum(x, z, ...args);
  const concrete = 0xbbb5ad;
  band(0, 123, 2.1, 5.3, concrete);
  // Three tapering buttresses with recessed elevator channels.
  for (let i = 0; i < 3; i++) {
    const a = (2 * pi * i) / 3 + 0.24;
    const at = (r, h, t = 0) => [
      x + r * Math.sin(a) + t * Math.cos(a),
      h,
      z + r * Math.cos(a) - t * Math.sin(a),
    ];
    for (let k of [-1, 1]) {
      beam(
        bone,
        at(9, 0, k * 2.55),
        at(2.8, 122, k * 0.66),
        1.78,
        matte,
        new T.BoxGeometry(),
      );
    }
    beam(blue, at(9, 0), at(2.55, 122), 1.56);
    beam(red, at(9.9, 0), at(3.46, 122), 0.31, lit);
  }
  band(0, 5, 14, 16, blue);
  band(5, 1, 14.7, 14.7, bone);
  for (let [y, h, t, b, c, m] of [
    [120, 3, 6, 3, concrete],
    [123, 4, 9, 6, blue],
    [127, 1, 9, 9, red, lit],
    [128, 1.2, 8.8, 8.8, iron],
    [129.2, 0.55, 10, 8.8, bone],
    [129.75, 1.6, 10, 10, blue],
    [131.35, 0.62, 10.3, 10.3, 0xffe7bd, lit],
    [131.97, 1.6, 10, 10, blue],
    [133.57, 0.5, 10.2, 10.2, red, lit],
    [134.07, 1.8, 8.3, 10, concrete],
    [135.87, 1, 7.6, 8.3, iron],
    [136.87, 1.1, 4.3, 7.6, bone],
    [137, 28, 1.75, 2.42, concrete],
    [165, 2, 3.4, 2, bone],
    [167, 1.6, 3.45, 3.45, blue],
    [168.6, 0.9, 2, 3.45, bone],
    [169.5, 9, 1.5, 1.8, concrete],
  ])
    band(y, h, t, b, c, m);
  for (let i = 0; i < 40; i++) {
    let a = (i * pi) / 20;
    beam(
      bone,
      [x + 10 * Math.cos(a), 129, z + 10 * Math.sin(a)],
      [x + 10 * Math.cos(a), 134, z + 10 * Math.sin(a)],
      0.115,
    );
  }
  for (let i = 0; i < 13; i++) {
    const r = 1.27 - i * 0.085;
    band(178.5 + 2.4 * i, 2.4, r, r, i % 2 ? bone : 0xbe2735);
  }
  for (let y of [169, 191, 210]) {
    sphere(red, x, y, z, 0.56, 0.56, 0.56, lit);
    flare(scene, x, y, z, 4.2, red);
  }
  sign("CN   TOWER", x, 3.1, z + 16.1, 10, 1.3, "#182536", "#ffdfc6");
}
function dome() {
  const x = -250,
    z = -53;
  drum(x, z, 0, 14, 35, 35, 0x757779);
  drum(x, z, 6, 4.7, 35.6, 35.6, blue);
  drum(x, z, 13, 1.5, 36, 36, bone);
  for (let i = 0; i < 48; i++) {
    let a = (i * pi) / 24;
    box(
      0xada9a4,
      x + 35.4 * Math.sin(a),
      7,
      z + 35.4 * Math.cos(a),
      1,
      14,
      1.6,
      matte,
      [0, a, 0],
    );
  }
  add(new T.SphereGeometry(0.5, 64, 32), matte, 0xe6e5e2, x, 14, z, 72, 34, 69);
  for (let i = 0; i < 96; i++) {
    const a = (i * pi) / 48;
    box(
      i % 4 === 0 ? 0xffb958 : 0xc8cfd4,
      x + 35.64 * Math.cos(a),
      8,
      z + 35.64 * Math.sin(a),
      0.34,
      3.96,
      0.27,
      i % 4 === 0 ? lit : matte,
    );
  }
  for (let i = -6; i <= 6; i++) {
    const u = i * 0.142,
      r = Math.sqrt(1 - u * u);
    const at = (k) => [
      x + 36.15 * r * Math.cos((k * pi) / 32),
      14 + 17.14 * r * Math.sin((k * pi) / 32),
      z + 34.68 * u,
    ];
    for (let k = 0; k < 32; k++) beam(0x959994, at(k), at(k + 1), 0.21);
  }
  for (let i = -2; i <= 2; i++) {
    let u = i * 0.32,
      r = Math.sqrt(1 - u * u);
    for (let j = 0; j < 18; j++) {
      const point = (k) => [
        x + 36 * u,
        14 + 17.33 * r * Math.sin((k * pi) / 18),
        z + 34.9 * r * Math.cos((k * pi) / 18),
      ];
      beam(0x9ca7af, point(j), point(j + 1), 0.44);
    }
  }
  sign(
    "TORONTO   •   SKYDOME",
    x,
    8.6,
    z + 36.4,
    23,
    2.4,
    "#122740",
    "#fff7df",
  );
}
function marina() {
  for (let x = -572; x < 585; x += 99) {
    box(0x695044, x, 0.34, 40, 2.7, 0.6, 44);
    for (let z = 23; z < 62; z += 9) {
      beam(iron, [x, 0, z], [x, 1.5, z], 0.25);
      for (let s of [-1, 1]) {
        if (rand() < 0.26) continue;
        let X = x + s * 5,
          h = 9 + rand() * 9;
        sphere(bone, X, 0.26, z, 3.66, 2.22, 8.7);
        box(blue, X, 1, z, 2.76, 0.69, 4.3);
        box(0xede4cd, X, 1.45, z, 2.92, 0.17, 4.5);
        beam(bone, [X, 1, z], [X, h, z], 0.105);
        beam(iron, [X, h, z], [X, 1, z + 4], 0.037);
        beam(iron, [X, h, z], [X, 1, z - 4], 0.037);
        beam(s > 0 ? blue : 0xb32b30, [X, 2, z], [X, 2, z + 3.5], 0.31);
      }
    }
  }
  for (let i = 0; i < 125; i++) {
    const x = rand() * 2300 - 1150,
      z = 410 + rand() * 170;
    sphere(0x37483c, x, 0, z, 98, 9 + rand() * 24, 62);
  }
  for (let i = 0; i < 5; i++) {
    let x = -510 + i * 249,
      z = 114 + rand() * 139;
    sphere(bone, x, 0.6, z, 37, 4, 10);
    box(bone, x, 3, z, 29, 5.5, 8);
    for (let h of [2.7, 4.8]) {
      box(blue, x, h, z, 29.4, 1, 8.1);
      for (let k = -14; k <= 14; k += 2) box(bone, x + k, h, z, 0.12, 1, 8.18);
    }
    box(0xc33533, x - 8, 6, z, 3, 4, 3);
    box(iron, x - 8, 8, z, 3.2, 0.7, 3.2);
  }
}
export function waterfront(scene, tree, faces) {
  boardwalk();
  needle(scene);
  dome();
  marina();
  for (let x = -550; x <= -350; x += 100) {
    for (let n = -35; n <= 35; n += 7) {
      box(0x594239, x + n, 0.47, -17, 6.88, 0.61, 1.6);
      shade(x + n, -17, 12, 5, 0.23);
      if (x === -550 && n < 14) {
        for (let i = -2; i <= 2; i++)
          bush(
            x + n + i * 1.32,
            0.65,
            -17,
            0.99,
            1.12 + 0.25 * Math.sin(n + i),
            i % 2 ? 0xdadc83 : 0xa1bc61,
          );
      } else {
        for (let i = -2; i <= 2; i++)
          sphere(
            i % 2 ? 0x374523 : 0x485926,
            x + n + i * 1.3,
            0.81,
            -17,
            1.74,
            0.86,
            1.42,
          );
      }
    }
    for (let z of [-29, -68])
      for (let i = -30; i <= 30; i += 15) tree(x + i, z, 6 + rand() * 5);
    for (let s of [-1, 1]) box(0x8c8882, x + s * 25, 0.22, -50, 3, 0.14, 68);
  }
  // The north and west horizons are continuous city silhouettes.
  for (let i = 0; i < 138; i++) {
    const x =
        i < 86 ? rand() * 1860 - 930 : (i % 2 ? 1 : -1) * (650 + rand() * 220),
      z = i < 86 ? -680 - rand() * 245 : -rand() * 685,
      h = 15 + rand() ** 2 * 126;
    box(0x647981, x, h / 2, z, 23 + rand() * 34, h, 26 + rand() * 28, faces[0]);
  }
  for (let x = -610; x < 612; x += 4) {
    box(iron, x, 0.62, 17.65, 0.105, 1.26, 0.105);
    for (let y of [0.4, 0.73, 1.16])
      box(y > 1 ? 0x976449 : iron, x + 2, y, 17.65, 4, 0.082, 0.09);
    box(0xb3a38d, x + 2, 0.065, 13.7, 3.98, 0.13, 8.5, sidewalk);
    box(0xb1a18a, x + 2, 0.08, 9.45, 3.98, 0.17, 0.34);
  }
  for (let x = -588; x < 600; x += 32) {
    const z = 11;
    shade(x, z, 2.7, 2.5);
    beam(iron, [x, 0.1, z], [x, 1.22, z], 0.275);
    shade(x + 6, 15, 8, 4);
    box(0x272932, x + 11, 0.65, 16, 0.85, 1.2, 0.85);
    box(0x728384, x + 11, 1.16, 16, 0.89, 0.18, 0.89);
    if (x % 64 === -12 || x % 64 === 52) {
      beam(iron, [x, 5.4, z], [x, 5.4, z + 1.41], 0.07);
      box(0xaa263c, x, 4.05, z + 0.71, 0.06, 2.7, 1.22);
      sign(
        "T O",
        x - 0.04,
        4.29,
        z + 0.71,
        1.15,
        0.74,
        "#ab233c",
        "#ffdfb2",
        -pi / 2,
      );
      box(0xf6d9ab, x, 3.06, z + 0.71, 0.08, 0.12, 1.21);
    }
    beam(iron, [x, 0, z], [x, 7, z], 0.136);
    beam(iron, [x, 5.8, z], [x, 6.99, z - 2.25], 0.082);
    beam(iron, [x, 7, z], [x, 7, z - 3.25], 0.12);
    box(0xffdfab, x, 6.91, z - 3, 0.45, 0.1, 1.25, lit);
    flare(scene, x, 6.82, z - 3, 3.4, 0xffb059);
    if (x > -250) {
      box(0x613f33, x + 6, 0.55, 15, 3, 0.18, 0.61);
      box(0x613f33, x + 6, 0.91, 15.3, 3, 0.52, 0.1);
      for (let s of [-1, 1]) box(iron, x + 6 + s, 0.3, 15, 0.11, 0.6, 0.55);
    }
  }
  for (let x = -500; x <= 500; x += 200) {
    beam(iron, [x - 10, 0, -10], [x - 10, 6, -10], 0.15);
    sign(
      "Queens Quay W",
      x - 10,
      5.43,
      -8.85,
      3.4,
      0.68,
      "#114878",
      "white",
      -pi / 2,
    );
    beam(iron, [x - 10, 5.43, -10], [x - 10, 5.43, -7.2], 0.13);
  }
}

function boardwalk() {
  const banner = texture(384, 896, (c, w, h) => {
    c.fillStyle = "#912131";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#ffbd87";
    c.lineWidth = 4;
    for (let j = 0; j < 14; j++) {
      c.beginPath();
      c.moveTo(-24, 611 + 19 * j);
      c.bezierCurveTo(134, 393 + j * 8, 196, 705 + j * 14, 421, 490 + j * 22);
      c.stroke();
    }
    c.fillStyle = "#ffedca";
    c.font = "bold 64px serif";
    c.fillText("Toronto", 64, 112, 260);
    c.font = "bold 27px sans-serif";
    c.fillText("W A T E R F R O N T", 66, 162, 254);
    c.beginPath();
    c.moveTo(192, 211);
    c.lineTo(227, 479);
    c.lineTo(122, 479);
    c.fill();
    c.beginPath();
    c.moveTo(214, 267);
    c.lineTo(289, 471);
    c.lineTo(245, 471);
    c.fill();
  });
  for (let x = -588; x < -250; x += 32) {
    if (x % 64 !== -12) {
      beam(iron, [x, 5.68, 11], [x, 5.68, 12.48], 0.062, steel);
      beam(iron, [x, 2.55, 11], [x, 2.55, 12.48], 0.062, steel);
      placard(banner, x - 0.053, 4.12, 11.79, 1.26, 3.07, -pi / 2);
    }
    for (let y of [0.27, 1.15, 1.24])
      beam(0x4f5257, [x, y, 11], [x, y + 0.07, 11], 0.315, steel);
    box(iron, x, 7.025, 8, 0.49, 0.16, 1.29, steel);
    for (let s of [-1, 1]) {
      box(iron, x + 6 + s, 0.33, 15, 0.105, 0.61, 0.58, steel);
      box(iron, x + 6 + s, 0.66, 15.28, 0.089, 0.92, 0.089, steel);
    }
    for (let j = 0; j < 5; j++) {
      box(0x84573c, x + 6, 0.574, 14.71 + 0.122 * j, 2.72, 0.083, 0.109);
      box(0x926444, x + 6, 0.684 + 0.116 * j, 15.31, 2.72, 0.089, 0.08);
    }
    for (let j of [-1, 1]) {
      box(0x35403b, x + 13, 0.444, 15 + j * 0.57, 3.12, 0.54, 0.073, steel);
      box(0x35403b, x + 13 + 1.54 * j, 0.444, 15, 0.084, 0.54, 1.14, steel);
      bush(x + 13 + j * 0.69, 0.52, 15, 0.8, 0.93, j < 0 ? 0xf3db82 : 0xa3ce8a);
    }
    shade(x + 13, 15, 6, 2.6);
    bike(x - 1.84, 11.1, 0xb94b29);
  }
}
