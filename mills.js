import { millSign, cask } from "./cooperage.js";
import { brick as wall, rooms } from "./materials.js";
import * as T from "three";
import {
  shade,
  sidewalk,
  box,
  beam,
  add,
  sphere,
  sign,
  texture,
  matte,
  lit,
  pi,
  rand,
  flare,
} from "./geometry.js";
const iron = 0x241f23,
  wood = 0x663c29,
  sand = 0xd2ae89,
  bulb = 0xffdb8e;
const windows = Array.from({ length: 6 }, (_, i) => {
  const map = texture(192, 320, (c) => {
    c.fillStyle = "#211b1b";
    c.fillRect(0, 0, 192, 320);
    c.beginPath();
    c.moveTo(10, 320);
    c.lineTo(10, 59);
    c.quadraticCurveTo(96, -35, 182, 59);
    c.lineTo(182, 320);
    c.clip();
    let g = c.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, i % 3 ? "#fff1aa" : "#7a89a2");
    g.addColorStop(0.45, i % 3 ? "#e6a353" : "#545763");
    g.addColorStop(1, i % 3 ? "#974225" : "#1f2331");
    c.fillStyle = g;
    c.fillRect(0, 0, 192, 320);
    for (let j = 0; j < 15; j++) {
      c.fillStyle = "#180f115c";
      c.fillRect(rand() * 192, rd(), 6 + rand() * 30, 320);
      function rd() {
        return 175 + rand() * 99;
      }
    }
    // Hanging factory lights and surviving roof trusses behind the top sash.
    for (let j = 0; j < 3; j++) {
      const u = 35 + ((31 * i + j * 56) % 141),
        v = 65 + ((i * 31 + j * 17) % 67);
      c.fillStyle = "#31222180";
      c.fillRect(u, 0, 2, v);
      c.fillStyle = i % 3 ? "#fffac7" : "#a2b5c0";
      c.fillRect(u - 15, v, 30, 4);
    }
    c.strokeStyle = "#241a163d";
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 35);
    c.lineTo(161, 145);
    c.lineTo(192, 107);
    c.stroke();
    const shade = c.createLinearGradient(0, 0, 192, 0);
    shade.addColorStop(0, "#090d17c6");
    shade.addColorStop(0.29, "#251f2317");
    shade.addColorStop(0.7, "#040a0e11");
    shade.addColorStop(1, "#0d0d18ae");
    c.fillStyle = shade;
    c.fillRect(0, 0, 192, 320);
    c.fillStyle = "#211d20";
    for (let y = 55; y < 319; y += 52)
      c.fillRect(0, y, 192, y === 159 ? 11 : 5);
    for (let x = 48; x < 190; x += 48) c.fillRect(x - 3, 0, 6, 320);
  });
  return new T.MeshBasicMaterial({ map });
});
const plane = new T.PlaneGeometry();
function bay(x, z, a, y) {
  const u = Math.sin(a),
    v = Math.cos(a);
  add(
    plane,
    windows[Math.floor(rand() * 6)],
    0xffffff,
    x + u * 0.07,
    y,
    z + v * 0.07,
    1.83,
    2.84,
    1,
    [0, a, 0],
  );
  if (y < 4) {
    add(
      plane,
      rooms[Math.abs(Math.round(z / 4.38)) % 2],
      0xffd69e,
      x + u * 0.084,
      y - 0.12,
      z + v * 0.084,
      1.64,
      2.42,
      1,
      [0, a, 0],
    );
    for (let j = -2; j <= 2; j++) {
      box(
        iron,
        x + j * 0.41 * v + u * 0.11,
        y - 0.12,
        z - j * 0.41 * u + v * 0.11,
        j === 0 ? 0.074 : 0.042,
        2.48,
        0.064,
        matte,
        [0, a, 0],
      );
      box(
        iron,
        x + u * 0.11,
        y - 0.12 + j * 0.593,
        z + v * 0.11,
        1.66,
        0.048,
        0.071,
        matte,
        [0, a, 0],
      );
    }
  }
  for (let j of [-1, 1])
    box(
      0x683c2d,
      x + j * 0.97 * v,
      y - 0.05,
      z - j * 0.97 * u,
      0.116,
      2.77,
      0.39,
      matte,
      [0, a, 0],
    );
  box(sand, x, y - 1.44, z, 2.18, 0.17, 0.55, matte, [0, a, 0]);
  for (let j = -5; j <= 5; j++) {
    const offset = j * 0.193;
    box(
      [0x7c4334, 0x804631, 0x73392b, 0x93513a][Math.abs(j + Math.round(z)) % 4],
      x + offset * v,
      y + 1.52 - offset ** 2 * 0.32,
      z - offset * u,
      0.18,
      0.36,
      0.35,
      matte,
      [0, a, -offset * 0.56, "YXZ"],
    );
  }
}
export function distillery(x, z) {
  const side = x < 400 ? 1 : -1,
    X = x + 35 * side;
  box(0xc9af97, x, 0.055, z, 81, 0.12, 81, sidewalk);
  for (let k = -1; k <= 1; k++) {
    let Z = z + k * 23,
      H = k === 0 ? 16 : (x === 350) === (k === 1) ? 12 : 8;
    box(0xffffff, x, H / 2, Z, 70, H, 23, wall);
    for (let y = 0; y < H; y += 4) {
      for (let p = -2; p <= 2; p++)
        bay(X, Z + p * 4.38, (side * pi) / 2, y + 2.14);
      for (let s of [-1, 1]) {
        if (s !== k) continue;
        for (let p = -7; p <= 7; p++)
          bay(x + p * 4.46, Z + s * 11.5, s > 0 ? 0 : pi, y + 2.15);
        box(iron, x, H, Z + 11.5 * s, 70, 0.4, 0.52);
      }
      box(0x6d3525, X, y + 0.25, Z, 0.44, 0.24, 23);
    }
    for (let p = -2.5; p <= 2.5; p++)
      box(0xebe1cc, X, H / 2, Z + p * 4.38, 0.5, H, 0.49, wall);
    for (let y of [H - 0.47, H - 0.16, H + 0.12])
      box(y === H + 0.12 ? iron : 0x713a2a, x, y, Z, 71, 0.24, 23.32);
    for (let i = -11; i <= 11; i++) {
      const h = (11.6 - Math.abs(i)) * 0.29;
      box(0xffffff, x, H + h / 2, Z + i, 69.98, h, 1, wall);
    }
    for (let s of [-1, 1])
      box(0x302e30, x, H + 1.75, Z + s * 5.88, 71, 0.28, 12.5, matte, [
        0.28 * s,
        0,
        0,
      ]);
    box(iron, X + side * 0.28, 3.74, Z, 0.85, 0.28, 6.4);
    box(wood, X + 0.21 * side, 1.8, Z, 0.22, 3.6, 3.4);
    for (let s of [-1, 1])
      box(iron, X + 0.35 * side, 1.85, Z + 0.79 * s, 0.1, 3.35, 1.43);
    for (let j of [-1, 1]) {
      add(
        plane,
        rooms[0],
        0xffd8af,
        X + side * 0.414,
        2.26,
        Z + j * 0.79,
        1.15,
        2.04,
        1,
        [0, (side * pi) / 2, 0],
      );
      for (let h of [1.26, 2.26, 3.26])
        box(iron, X + side * 0.44, h, Z + j * 0.79, 0.08, 0.05, 1.24);
      box(iron, X + side * 0.44, 2.26, Z + j * 0.79, 0.08, 2.1, 0.056);
      beam(
        0xe5bd84,
        [X + side * 0.52, 1.06, Z + j * 0.25],
        [X + side * 0.52, 1.68, Z + j * 0.25],
        0.046,
      );
    }
    const names = [
      "COOPERAGE",
      "MILL  No. 3",
      "SPIRIT  HOUSE",
      "CASK  &  OAK",
      "THE   KILN",
      "BREAD   CO.",
    ];
    millSign(names[k + 1 + (side > 0 ? 0 : 3)], X, Z, side);
    for (let edge of [-10.72, 10.72]) {
      const p = X + 0.38 * side;
      beam(iron, [p, 0.24, Z + edge], [p, H, Z + edge], 0.132);
      for (let y = 1; y < H; y += 2.8)
        box(0x615444, p, y, Z + edge, 0.19, 0.093, 0.19);
    }
    for (let a of [-7, 7]) {
      let q = X + side * 2;
      shade(q, Z + a + 1, 3, 7);
      for (let i = 0; i < 3; i++) {
        const t = Z + a + i * 0.92;
        cask(q, t, i, i === 1 && (Z === -50 || Z === -150));
      }
      beam(iron, [X, 3.7, Z + a], [X + side * 1.16, 3.7, Z + a], 0.072);
      beam(
        iron,
        [X + side * 1.12, 3.41, Z + a],
        [X + side * 1.12, 3.71, Z + a],
        0.077,
      );
      beam(
        iron,
        [X + side * 1.12, 3.35, Z + a],
        [X + side * 1.12, 3.43, Z + a],
        0.66,
      );
      sphere(bulb, X + side * 1.12, 3.27, Z + a, 0.31, 0.24, 0.31, lit);
    }
  }
}
export function millLane(scene) {
  for (let Z of [-27, -50, -73, -127, -150, -173]) {
    for (let x of [386.12, 413.88])
      for (let dz of [-7, 7]) flare(scene, x, 3.24, Z + dz, 1.8, 0xff9a42);
  }
  for (let z of [-35, -179]) {
    for (let x of [390, 410]) {
      for (let s of [-0.39, 0.39]) box(iron, x + s, 4.5, z, 0.26, 9, 0.56);
      for (let y = 1; y < 9; y++)
        beam(iron, [x - 0.39, y, z], [x + 0.39, y + 1, z], 0.17);
    }
    for (let y of [7.2, 9]) box(iron, 400, y, z, 21, 0.27, 0.52);
    for (let x = 390; x < 410; x += 1)
      beam(iron, [x, 7.2, z], [x + 1, 9, z], 0.13);
    sign(
      "D I S T I L L E R Y     D I S T R I C T",
      400,
      8.12,
      z + 0.32,
      18.8,
      1.72,
      "#221e1d",
      "#ffe3b6",
    );
    sign(
      "G O O D E R H A M   &   W O R T S",
      400,
      8.12,
      z - 0.32,
      18.8,
      1.72,
      "#221e1d",
      "#ffe3b6",
      pi,
    );
  }
  for (let z = -44; z >= -176; z -= 9) {
    if (Math.abs(z + 100) < 14) continue;
    const point = (i) => [385 + i, 5.55 + 2.53 * ((i - 15) / 15) ** 2, z];
    for (let i = 0; i < 30; i++) {
      let [x, y] = point(i);
      beam(iron, point(i), point(i + 1), 0.026);
      sphere(
        new T.Color(4.4, 2.45, 0.87),
        x,
        y - 0.16,
        z,
        0.132,
        0.173,
        0.132,
        lit,
      );
      beam(iron, [x, y + 0.02, z], [x, y - 0.086, z], 0.065);
      if (i % 2 === 0) flare(scene, x, y - 0.14, z, 0.93, 0xff9e35);
    }
  }
  for (let [x, z, h] of [
    [375, -62, 48],
    [421, -129, 40],
    [369, -139, 28],
  ]) {
    add(
      new T.CylinderGeometry(1.68, 2.9, h, 32),
      matte,
      0x884934,
      x,
      h / 2,
      z,
      1,
      1,
      1,
    );
    for (let y of [h - 5, h - 4, h - 1, h])
      beam(y === h ? iron : sand, [x, y, z], [x, y + 0.47, z], 4.12);
  }
  for (let s of [-1, 1])
    for (let k of [-1, 1]) {
      let x = 425 + s * 2,
        z = -61 + k * 2;
      beam(iron, [x, 10, z], [x, 22, z], 0.24);
      beam(iron, [x, 13, z], [425 - s * 2, 22, z], 0.14);
    }
  add(
    new T.CylinderGeometry(3.3, 3.3, 6, 32),
    matte,
    wood,
    425,
    25,
    -61,
    1,
    1,
    1,
  );
  add(new T.ConeGeometry(3.9, 2, 32), matte, iron, 425, 29, -61, 1, 1, 1);
  for (let y = 22; y < 29; y++)
    beam(iron, [425, y, -61], [425, y + 0.14, -61], 7);
}
