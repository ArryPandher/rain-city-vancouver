import { cab, enamel } from "./cab.js";
import { shade } from "./geometry.js";
import { steel, bike, placard } from "./streetscape.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  add,
  box,
  texture,
  beam,
  sphere,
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
  const curved = (c, x, y, z, w, h, d, r, m = enamel, q) =>
    add(new RoundedBoxGeometry(w, h, d, 3, r), m, c, x, y, z, 1, 1, 1, q);
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.22;
    shade(x, 0, 9.3, 4.73, 0.052);
    box(0x13181f, x, 0.29, 0, 4.82, 0.354, 2.29);
    box(0x242932, x, 3.46, 0, 4.56, 0.18, 2.36, steel);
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
        box(cream, x + p * 0.94, 1.243, s * 1.29, 0.94, 0.244, 0.037, enamel);
        if (!door) {
          box(metal, x + p * 0.94, 2.52, s * 1.31, 0.931, 0.044, 0.042);
          box(0xff9434, x + p * 0.94, 0.48, s * 1.314, 0.16, 0.041, 0.025, lit);
        }
        if (!door)
          box(red, x + p * 0.94, 0.729, s * 1.289, 0.937, 0.775, 0.03, enamel);

        box(0xffdea5, x + p * 0.94, 2.73, s * 1.306, 0.76, 0.048, 0.02, lit);
        if (door) {
          box(night, x + p * 0.94, 0.83, s * 1.31, 0.91, 0.78, 0.04);
          box(
            0x16212c,
            x + p * 0.94,
            0.898,
            s * 1.335,
            0.74,
            0.789,
            0.025,
            enamel,
          );
          box(night, x + p * 0.94, 1.69, s * 1.332, 0.054, 2.37, 0.03);
          box(0xffae37, x + p * 0.94, 0.44, s * 1.31, 0.94, 0.06, 0.05);
        }
      }
      for (let a of [-1.46, 1.46])
        beam(night, [x + a, 0.36, s * 0.76], [x + a, 0.36, s * 1.11], 0.71);
      box(0xd6c8b5, x, 0.24, s * 1.18, 4.7, 0.14, 0.09);
    }
  }
  for (const side of [-1, 1]) cab(group, side);
  for (let s of [-1, 1]) {
    beam(metal, [0, 3.65, s * 0.76], [-1.42, 4.61, s * 0.63], 0.079);
    beam(metal, [-1.42, 4.61, s * 0.63], [0.5, 5.79, s * 0.59], 0.085);
  }
  box(night, 0.5, 5.77, 0, 0.19, 0.1, 1.85);
  flush(group);
  group.traverse((o) => {
    if (o.isMesh && !o.material.transparent && !o.material.isMeshBasicMaterial)
      o.castShadow = o.receiveShadow = true;
  });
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

// A stop map, a projecting coffee sign and the busier catenary fittings are
// shared by the west end platforms instead of duplicating each canvas.
const timetable = texture(512, 768, (c, w, h) => {
  c.fillStyle = "#eee7db";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#bd1827";
  c.fillRect(0, 0, w, 154);
  c.font = "900 95px sans-serif";
  c.fillStyle = "#fff";
  c.fillText("504", 28, 109);
  c.font = "bold 59px sans-serif";
  c.fillText("KING", 255, 106);
  c.fillStyle = "#172331";
  c.font = "bold 46px sans-serif";
  c.fillText("Westbound", 31, 216);
  const stops = [
    "King",
    "York",
    "University",
    "John",
    "Spadina",
    "Portland",
    "Bathurst",
  ];
  c.fillStyle = "#c22129";
  c.fillRect(52, 259, 12, 420);
  for (const [i, name] of stops.entries()) {
    const y = 270 + i * 67;
    c.fillStyle = "#102332";
    c.beginPath();
    c.arc(58, y, 16, 0, 2 * pi);
    c.fill();
    c.fillStyle = i === 3 ? "#f24823" : "#faf5e4";
    c.beginPath();
    c.arc(58, y, 10, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#172331";
    c.font = "bold 33px sans-serif";
    c.fillText(name, 97, y + 11);
    for (let k = 0; k < 4; k++)
      c.fillRect(301, y - 14 + k * 8, 129 + 25 * Math.sin(i + k), 4);
  }
});
const blade = texture(256, 1024, (c, w, h) => {
  c.fillStyle = "#38191d";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#ffbf73";
  c.lineWidth = 6;
  c.strokeRect(9, 9, w - 18, h - 18);
  c.strokeRect(20, 20, w - 40, h - 40);
  c.fillStyle = "#ffe0ab";
  c.shadowColor = "#ff6433";
  c.shadowBlur = 21;
  c.textAlign = "center";
  c.font = "bold 149px serif";
  [..."COFFEE"].forEach((l, i) => c.fillText(l, 128, 163 + 150 * i));
});
export function kingStop() {
  for (let x of [-447, -347, -247]) {
    box(0x202024, x - 2.85, 1.39, -288.81, 0.14, 2.32, 1.44, steel);
    placard(timetable, x - 2.94, 1.41, -288.81, 1.34, 2.13, -pi / 2);
    box(0xf7eacf, x - 2.88, 2.52, -288.81, 0.26, 0.056, 1.48, lit);
    beam(0x383539, [x - 4, 0, -289.93], [x - 4, 3.49, -289.93], 0.072, steel);
    box(red, x - 4, 3.12, -289.93, 0.16, 0.66, 0.54, steel);
    placard(timetable, x - 4.09, 3.12, -289.93, 0.493, 0.609, -pi / 2);
    bike(x - 7, -289.45, 0xd19a48);
  }
  for (let x of [-354.08, -268]) {
    for (let y of [5.6, 8.52])
      beam(night, [x, y, -284.2], [x, y, -287.35], 0.093, steel);
    box(night, x, 7, -286.95, 0.33, 4.46, 1.19, steel);
    placard(
      blade,
      x - 0.178,
      7,
      -286.95,
      1.13,
      4.38,
      -pi / 2,
      new T.Color(2.5, 1.65, 1.2),
    );
    placard(
      blade,
      x + 0.178,
      7,
      -286.95,
      1.13,
      4.38,
      pi / 2,
      new T.Color(2.5, 1.65, 1.2),
    );
  }
  for (let x = -506; x < -170; x += 25) {
    for (let z of [-302.1, -297.9]) {
      beam(metal, [x, 6.23, z], [x + 12.5, 5.98, z], 0.018);
      beam(metal, [x + 12.5, 5.98, z], [x + 25, 6.23, z], 0.018);
      for (let i = 0; i < 4; i++)
        beam(
          metal,
          [x + i * 6.25, 5.82, z],
          [x + i * 6.25, 6.23 - Math.min(i, 4 - i) * 0.125, z],
          0.016,
        );
      box(0x454043, x, 5.94, z, 0.32, 0.11, 0.127);
      beam(
        metal,
        [x, 6.23, z],
        [x, 5.86, z + Math.sign(z + 300) * 3.21],
        0.023,
      );
    }
  }
}
