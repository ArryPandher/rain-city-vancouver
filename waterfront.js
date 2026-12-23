import * as T from "three";
import {
  pi,
  contact,
  add,
  box,
  beam,
  flare,
  sign,
  lit,
  matte,
  texture,
  sphere,
} from "./geometry.js";
import { stone, patina, mineral } from "./surfaces.js";
const iron = 0x34404a,
  cream = 0xffdfa1;
export function waterfront(scene) {
  // Granite walk and steel cable balustrades.
  box(0xb9aca4, -162, 0.038, 14, 282, 0.118, 10, stone);
  for (let x = -301; x <= -23; x += 2) {
    box(0x3c3939, x, 0.1, 14, 0.014, 0.008, 10);
    box(0x675f5a, x, 0.09, 9, 1.985, 0.17, 0.27, mineral);
    box(iron, x, 0.67, 18.7, 0.085, 1.22, 0.092);
    box(iron, x, 0.18, 18.7, 0.21, 0.15, 0.2);
    if ((x + 301) % 12 === 0) {
      box(0x373940, x, 0.64, 9.57, 0.16, 1.14, 0.16);
      box(cream, x, 1.12, 9.57, 0.171, 0.084, 0.171, lit);
    }
  }
  for (let x = -223; x < -167; x += 2) {
    for (let y of [0.25, 0.42, 0.59, 0.76, 0.93, 1.1]) {
      beam(0xa7b3b9, [x - 0.114, y, 18.71], [x + 0.114, y, 18.71], 0.047);
    }
    for (let d of [-1, 1])
      sphere(0x9a9b94, x + 0.074 * d, 0.174, 18.64, 0.031, 0.028, 0.031);
    box(0x7d858b, x, 1.243, 18.702, 0.132, 0.036, 0.112);
  }
  for (let y of [0.25, 0.42, 0.59, 0.76, 0.93, 1.1, 1.29])
    beam(0x586472, [-302, y, 18.71], [-22, y, 18.71], y > 1.2 ? 0.075 : 0.024);
  for (let z = 10; z < 19; z += 1.5)
    box(0x4a4240, -162, 0.1, z, 282, 0.009, 0.018);
  for (let x = -290; x < -27; x += 20) {
    let z = 12;
    contact(x, 0.106, z, 1.4, 1.4);
    contact(x + 4, 0.106, z + 0.3, 4.3, 1.74);
    beam(iron, [x, 0.13, z], [x, 5.23, z], 0.106);
    beam(iron, [x, 0.1, z], [x, 0.65, z], 0.24);
    beam(iron, [x, 4.52, z], [x, 5.33, z - 1.14], 0.064);
    box(iron, x, 5.35, z - 0.63, 0.36, 0.119, 1.72);
    box(cream, x, 5.28, z - 0.94, 0.28, 0.045, 0.91, lit);
    flare(scene, x, 5.19, z - 1, 1.96, 0xffbe80);
    for (let i = 0; i < 6; i++)
      box(0x845840, x + 4, 0.55, z + 0.12 * i, 3, 0.082, 0.103);
    for (let i of [3, 5]) box(iron, x + i, 0.32, z + 0.28, 0.16, 0.46, 0.73);
  }
  // Continuous wharf edge below the facade, raised signage, pilings, fenders and bollards.
  box(0x665f5b, -161, 0.61, 41, 273, 1.36, 5, mineral);
  box(0x373437, -161, 1.35, 41, 273, 0.14, 5.1);
  for (let x = -295; x <= -27; x += 3) {
    box(iron, x, 1.86, 39, 0.048, 0.93, 0.048);
    box(iron, x, 2.31, 39, 3, 0.065, 0.072);
    box(0x222631, x, 0.52, 38.4, 0.34, 1.34, 0.26);
    if (x % 2) {
      box(cream, x, 1.09, 38.25, 0.31, 0.075, 0.06, lit);
      box(0xc9903c, x, 1.53, 38.8, 0.38, 0.23, 0.32);
    }
  }
  // Dock hardware, waterline stains and mooring stations.
  for (let x = -290; x < -28; x += 8) {
    const ring = new T.TorusGeometry(0.416, 0.141, 7, 21);
    add(ring, matte, 0x1b2024, x, 0.58, 38.18, 1, 1, 1);
    for (let dx of [-0.29, 0.29])
      beam(iron, [x + dx, 0.8, 38.17], [x + dx * 1.75, 1.4, 38.42], 0.042);
  }
  for (let y of [0.1, 0.19, 0.29])
    box(0x393532, -161, y, 38.47, 273, 0.096, 0.08);
  for (let x = -196; x <= -108; x += 2) {
    box(iron, x, 2.08, 40.1, 0.047, 0.63, 0.063);
    box(0xffc586, x, 1.41, 38.79, 1.74, 0.041, 0.04, lit);
  }
  // Dock access ladders, hazard paint and shore power boxes.
  for (let x = -268; x < -28; x += 17) {
    for (const k of [-0.26, 0.26]) {
      beam(0xe7aa37, [x + k, 0.03, 38.17], [x + k, 1.85, 38.17], 0.058);
      beam(0xe7aa37, [x + k, 1.84, 38.17], [x + k, 1.84, 38.74], 0.062);
      beam(0xe7aa37, [x + k, 1.84, 38.74], [x + k, 1.39, 38.74], 0.059);
    }
    for (let y = 0.19; y < 1.45; y += 0.276)
      beam(0xba8941, [x - 0.26, y, 38.17], [x + 0.26, y, 38.17], 0.048);
    box(0x4a5660, x - 1.75, 1.89, 39.14, 0.56, 0.94, 0.29);
    box(0xd9d4bd, x - 1.75, 1.98, 38.98, 0.46, 0.53, 0.025);
    box(0xbd4524, x - 1.75, 2.16, 38.962, 0.29, 0.063, 0.018);
  }
  const letters = texture(2048, 190, (c) => {
    c.fillStyle = "#f9f1dc";
    c.textAlign = "center";
    c.font = "bold 144px Georgia";
    c.fillText("C A N A D A    P L A C E", 1024, 149, 1900);
  });
  for (let x of [-157, -143]) box(iron, x, 2.4, 39.5, 0.16, 2.1, 0.22);
  box(0x253740, -150, 3.13, 39.5, 17.8, 1.97, 0.44);
  add(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: letters, alphaTest: 0.4 }),
    0xffffff,
    -150,
    3.13,
    39.19,
    16.43,
    1.59,
    1,
    [0, pi, 0],
  );
  for (let x of [-237, -224, -211, -102, -89, -76]) {
    beam(iron, [x, 1.28, 39], [x, 10.5, 39], 0.105);
    let flag = texture(256, 128, (c) => {
      c.fillStyle = "#eee";
      c.fillRect(0, 0, 256, 128);
      c.fillStyle = "#bc1726";
      c.fillRect(0, 0, 64, 128);
      c.fillRect(192, 0, 64, 128);
      c.beginPath();
      for (let [a, b] of [
        [128, 11],
        [139, 34],
        [150, 28],
        [145, 65],
        [162, 45],
        [165, 55],
        [182, 53],
        [176, 70],
        [183, 74],
        [155, 91],
        [159, 100],
        [131, 95],
        [131, 115],
        [125, 115],
        [125, 95],
        [97, 100],
        [101, 91],
        [73, 74],
        [80, 70],
        [74, 53],
        [91, 55],
        [94, 45],
        [111, 65],
        [106, 28],
        [117, 34],
      ])
        c.lineTo(a, b);
      c.fill();
    });
    const g = new T.PlaneGeometry(3, 1.5, 18, 2),
      pos = g.attributes.position;
    for (let j = 0; j < pos.count; j++)
      pos.setZ(j, 0.24 * Math.sin(5 * pos.getX(j)));
    let fabric = new T.Mesh(
      g,
      new T.MeshLambertMaterial({ side: T.DoubleSide, map: flag }),
    );
    fabric.position.set(x - 1.52, 9.62, 39);
    scene.add(fabric);
  }
}
export function bridgeDetail(scene) {
  for (let side of [-1, 1]) {
    const x = side * 8.71;
    for (let z = 18; z < 585; z += 3) {
      box(0x324446, x, 0.36, z, 0.1, 0.7, 0.087);
      box(iron, x, 0.33, z + 0.22, 0.062, 0.08, 0.067);
      if (z % 12 === 0) {
        box(0x252930, x, 0.5, z, 0.13, 0.19, 0.32);
        box(0xffb951, x, 0.49, z + 0.171, 0.11, 0.11, 0.045, lit);
      }
    }
    for (let y of [0.05, 0.62, 0.74])
      box(0x263137, x, y, 300, 0.078, 0.055, 574);
    for (let z = 25; z < 580; z += 5) {
      box(0x172b2c, side * 9, 1.67, z, 0.192, 0.87, 0.198, patina);
      for (let y of [1.35, 1.96]) box(iron, side * 9, y, z, 0.21, 0.063, 0.22);
    }
    for (let z of [155, 445]) {
      for (let d of [-1, 1]) {
        let Z = z + 1.47 * d;
        for (let h = 0; h < 62; h += 3) {
          box(0x24484b, side * 9, h + 0.66, Z, 2.13, 1.11, 0.15);
          for (let j of [-0.82, -0.54, 0.54, 0.82])
            sphere(
              0x72928b,
              side * 9 + j,
              h + 0.48,
              Z + d * 0.088,
              0.097,
              0.105,
              0.112,
            );
        }
        for (let a of [-0.74, 0, 0.74])
          box(0x27505a, side * 9 + a, 31, Z + 0.09 * d, 0.115, 62, 0.14);
      }
      for (let y of [3, 7.5, 11, 15, 21, 28, 34, 41]) {
        box(iron, side * 8.05, y, z + 1.81, 0.55, 0.21, 0.39);
        box(cream, side * 8.05, y - 0.03, z + 2.04, 0.34, 0.117, 0.075, lit);
        flare(scene, side * 8.05, y, z + 2.15, 1.75, 0xffc575);
      }
    }
  }
  for (let z = 20; z < 585; z += 29) {
    for (let d of [-0.1, 0.1])
      box(0x252428, 0, 0.019, z + d, 16.76, 0.015, 0.074);
    for (let x = -8; x <= 8; x += 0.22)
      box(0x49464a, x, 0.019, z, 0.086, 0.014, 0.18);
  }
}
