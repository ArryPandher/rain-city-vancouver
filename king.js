import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  add,
  box,
  texture,
  beam,
  sphere,
  flare,
  lit,
  matte,
  pi,
  flush,
  sign,
} from "./geometry.js";
const metal = 0x323337,
  red = 0xe51429,
  cream = 0xf5efe7,
  night = 0x0c1321;
const glass = new T.MeshStandardMaterial({
  color: 0x405367,
  metalness: 0.66,
  roughness: 0.16,
});
export function tracks() {
  for (let side of [-1, 1]) {
    const z = -300 + side * 2.1;
    for (let r of [-0.745, 0.745]) {
      box(0x131a22, 0, 0.023, z + r, 1224, 0.018, 0.21);
      box(0x9d9fa1, 0, 0.035, z + r, 1224, 0.012, 0.078);
    }
    beam(metal, [-612, 5.82, z], [612, 5.82, z], 0.033);
    for (let x = -581; x <= 600; x += 25) {
      const Z = -300 + side * 10.15;
      beam(metal, [x, 0, Z], [x, 7.48, Z], 0.15);
      beam(metal, [x, 7.21, Z], [x, 7.21, Z - side * 3], 0.083);
      beam(metal, [x, 6.17, Z], [x, 7.21, Z - side * 2.4], 0.07);
      box(0xffd59b, x, 7.13, Z - side * 3, 0.46, 0.12, 1.22, lit);
      beam(metal, [x, 6.65, Z], [x, 5.84, z], 0.029);
      if (side === 1) beam(metal, [x, 5.84, -302.1], [x, 5.84, -297.9], 0.029);
      beam(metal, [x, 6.28, Z], [x + 25, 6.28, Z], 0.056);
    }
  }
}
export function kingLights(x, z) {
  const s = z < -300 ? -1 : 1,
    X = x + 39 * s,
    Z = -300 + 10 * s;
  const a = s > 0 ? -pi / 2 : pi / 2;
  beam(metal, [X, 0, Z], [X, 6.8, Z], 0.2);
  beam(metal, [X, 6.58, Z], [X, 6.58, Z - s * 7.8], 0.145);
  beam(metal, [X, 5.34, Z], [X, 6.58, Z - s * 4.4], 0.1);
  for (let d of [1.6, 7.5]) {
    box(0xffb010, X, 5.86, Z - s * d, 0.44, 1.46, 0.62);
    box(night, X - 0.24 * s, 5.86, Z - s * d, 0.09, 1.29, 0.46);
    for (let j = -1; j <= 1; j++) {
      sphere(
        j === -1 ? 0x4fffc7 : 0x333037,
        X - 0.31 * s,
        5.86 + j * 0.41,
        Z - s * d,
        0.11,
        0.326,
        0.326,
        j === -1 ? lit : matte,
      );
    }
  }
  sign(
    [
      "Bathurst St",
      "Spadina Ave",
      "John St",
      "University Ave",
      "York St",
      "Bay St",
      "Yonge St",
      "Church St",
      "Jarvis St",
      "Sherbourne St",
      "Parliament St",
      "Cherry St",
    ][(x + 550) / 100],
    X - 0.21 * s,
    6.1,
    Z - 4.5 * s,
    3.6,
    0.71,
    "#124881",
    "#ffffff",
    a,
  );
  sign(
    "King St W",
    X,
    4.45,
    Z + 0.2 * s,
    3.1,
    0.68,
    "#104679",
    "#fff",
    s < 0 ? pi : 0,
  );
  // Transit stops and illuminated shelter panels
  const q = x + 3 * s;
  box(metal, q, 2.72, Z + s * 1.2, 6.4, 0.19, 1.85);
  for (let k of [-3, 0, 3])
    box(metal, q + k, 1.38, Z + 2 * s, 0.09, 2.74, 0.09);
  box(0x597078, q, 1.41, Z + 2 * s, 6, 2.56, 0.06, glass);
  box(red, q, 2.5, Z + s * 0.32, 6.3, 0.22, 0.14);
  for (let u of [-1, 1])
    box(metal, q + 1.62 * u, 0.29, Z + s * 1.5, 0.13, 0.53, 0.57);
  box(0x69514b, q, 0.51, Z + s * 1.5, 4, 0.16, 0.7);
  sign(
    "504    KING",
    q,
    2.23,
    Z + s * 0.245,
    3.1,
    0.51,
    "#b61425",
    "#fff",
    s < 0 ? 0 : pi,
  );
}
const passengerWindows = Array.from({ length: 5 }, (_, i) => {
  const map = texture(128, 180, (c) => {
    const g = c.createLinearGradient(0, 0, 40, 180);
    g.addColorStop(0, "#edd599");
    g.addColorStop(0.45, "#908675");
    g.addColorStop(1, "#353744");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 180);
    c.fillStyle = "#ffefb7";
    c.fillRect(2, 8, 125, 5);
    for (let j = 0; j < 3; j++) {
      const x = 15 + j * 49,
        y = 98 + ((i * 31 + j * 11) % 46);
      c.fillStyle = j === i ? "#5f5050" : "#272635";
      c.beginPath();
      c.arc(x, y, 15, 0, 2 * pi);
      c.fill();
      c.fillRect(x - 6, y, 12, 27);
      c.beginPath();
      c.ellipse(x, y + 41, 24, 28, 0, 0, 2 * pi);
      c.fill();
    }
    c.fillStyle = "#21303b";
    c.fillRect(0, 37, 128, 6);
    c.fillStyle = "#ffbe576b";
    c.fillRect(19, 12, 4, 168);
  });
  return new T.MeshBasicMaterial({ map, color: 0xccc4bf });
});
function tram() {
  const group = new T.Group();
  const curved = (c, x, y, z, w, h, d, r, m = matte, q) =>
    add(new RoundedBoxGeometry(w, h, d, 3, r), m, c, x, y, z, 1, 1, 1, q);
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.22;
    curved(cream, x, 1.88, 0, 5, 2.96, 2.46, 0.21);
    curved(red, x, 0.82, 0, 5.04, 0.95, 2.52, 0.18);
    curved(night, x, 2.14, 0, 5.05, 1.68, 2.53, 0.13);
    curved(red, x, 3.27, 0, 5.08, 0.49, 2.54, 0.13);
    box(0x576470, x, 3.64, 0, 3.7, 0.27, 1.96);
    if (i < 2) {
      box(metal, x + 2.61, 1.87, 0, 0.48, 2.83, 2.25);
      for (let k = 0; k < 4; k++)
        box(night, x + 2.47 + 0.09 * k, 1.87, 0, 0.05, 2.91, 2.33);
    }
    for (let s of [-1, 1]) {
      for (let p = -2; p <= 2; p++) {
        const door = p === 0 || p === 1;
        box(
          0xffffff,
          x + p * 0.94,
          2.11,
          s * 1.279,
          0.875,
          1.35,
          0.04,
          passengerWindows[p + 2],
        );
        box(cream, x + p * 0.94, 1.326, s * 1.29, 0.94, 0.148, 0.037);
        if (!door) box(red, x + p * 0.94, 0.792, s * 1.289, 0.937, 0.85, 0.03);

        box(0xffdea5, x + p * 0.94, 2.73, s * 1.306, 0.76, 0.048, 0.02, lit);
        if (door) {
          box(night, x + p * 0.94, 0.83, s * 1.31, 0.91, 0.78, 0.04);
          box(0xffae37, x + p * 0.94, 0.44, s * 1.31, 0.94, 0.06, 0.05);
        }
      }
      for (let a of [-1.46, 1.46])
        beam(night, [x + a, 0.36, s * 0.76], [x + a, 0.36, s * 1.11], 0.71);
      box(0xd6c8b5, x, 0.24, s * 1.18, 4.7, 0.14, 0.09);
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      box(night, s * 13.342, 0.6 + j * 0.054, 0, 0.036, 0.031, 1.58);
    for (let side of [-1, 1]) {
      beam(
        night,
        [s * 13.41, 1.49, 0.12 * side],
        [s * 13.29, 2.33, side * 0.78],
        0.029,
      );
      beam(
        metal,
        [s * 13.29, 2.51, side * 1.05],
        [s * 13.29, 2.37, side * 1.36],
        0.051,
      );
      box(night, s * 13.29, 2.21, side * 1.36, 0.16, 0.36, 0.13);
    }
    box(night, s * 13.31, 0.77, 0, 0.13, 0.24, 1.29);
    box(cream, s * 13.33, 1.25, 0, 0.07, 0.085, 1.88);
    curved(red, s * 12.86, 0.98, 0, 0.95, 1.24, 2.53, 0.32);
    curved(night, s * 12.87, 2.22, 0, 0.74, 1.84, 2.42, 0.29, matte, [
      0,
      0,
      0.15 * s,
    ]);
    curved(0x344759, s * 13.19, 2.02, 0, 0.23, 1.22, 2.12, 0.1, glass, [
      0,
      0,
      0.15 * s,
    ]);
    sign(
      s === 1 ? "504   KING" : "504   DOWNTOWN",
      s * 13.223,
      2.89,
      0,
      1.95,
      0.335,
      "#100f13",
      "#ffb73c",
      (s * pi) / 2,
    );
    for (let t of [-1, 1]) {
      sphere(
        s === 1 ? 0xfff7d3 : 0xff251a,
        13.34 * s,
        1,
        t * 0.895,
        0.14,
        0.22,
        0.32,
        lit,
      );
      flare(
        group,
        s * 13.42,
        1,
        0.88 * t,
        s > 0 ? 1.05 : 0.75,
        s > 0 ? 0xffd392 : 0xff1911,
      );
    }
  }
  for (let s of [-1, 1]) {
    beam(metal, [0, 3.65, s * 0.76], [-1.42, 4.61, s * 0.63], 0.079);
    beam(metal, [-1.42, 4.61, s * 0.63], [0.5, 5.79, s * 0.59], 0.085);
  }
  box(night, 0.5, 5.77, 0, 0.19, 0.1, 1.85);
  flush(group);
  return group;
}
export function streetcars(scene, s) {
  const base = tram();
  const cars = s.trams.map(() => {
    const m = base.clone();
    scene.add(m);
    return m;
  });
  return () =>
    cars.forEach((m, i) => {
      const t = s.trams[i];
      m.position.set(t.x, 0, t.z);
      m.rotation.y = t.dir === 1 ? 0 : pi;
    });
}
