import * as T from "three";
import {
  add,
  box,
  beam,
  sphere,
  texture,
  flare,
  lit,
  pi,
  shade,
} from "./geometry.js";
import { steel, placard } from "./streetscape.js";

export const enamel = new T.MeshStandardMaterial({
  metalness: 0.28,
  roughness: 0.32,
  envMapIntensity: 0.56,
});
const red = 0xef172b,
  trim = 0x101217,
  ivory = 0xfff5e4;
const amber = new T.Color(2.3, 0.56, 0.03);
const lamp = new T.Color(4, 3.6, 2.9);
const display = texture(768, 128, (c, w, h) => {
  c.fillStyle = "#100e0d";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffb237";
  c.font = "900 102px sans-serif";
  c.textAlign = "center";
  c.fillText("504   KING", 384, 103, 703);
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#100e0d";
  for (let x = 0; x < w; x += 8) c.fillRect(x, 0, 1.65, h);
  for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 1.65);
});
const routeNumber = texture(256, 96, (c, w, h) => {
  c.fillStyle = "#f5eee4";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#111521";
  c.font = "bold 89px sans-serif";
  c.fillText("4438", 14, 80);
});
const windscreen = new T.MeshStandardMaterial({
  color: 0x23384a,
  roughness: 0.09,
  metalness: 0.9,
  envMapIntensity: 0.62,
  emissive: 0xffffff,
  emissiveIntensity: 0.32,
  emissiveMap: texture(768, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#192533");
    g.addColorStop(0.5, "#455765");
    g.addColorStop(1, "#10212f");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 13; i++) {
      c.fillStyle = "#11202a";
      c.fillRect(52 + i * 58, 75, 9, 390);
      c.fillStyle = "#e2ad6a";
      c.fillRect(56 + i * 58, 81, 2, 312);
    }
    c.fillStyle = "#fbd591";
    c.fillRect(61, 39, 646, 6);
    c.fillStyle = "#18202a";
    c.fillRect(0, 411, w, 101);
    c.beginPath();
    c.ellipse(527, 248, 43, 56, 0.06, 0, pi * 2);
    c.fill();
    c.beginPath();
    c.ellipse(527, 393, 109, 106, 0, 0, pi * 2);
    c.fill();
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#ff9655" : "#77bccf";
      c.fillRect(61 + i * 71, 400 + i * 3, 46, 6);
    }
  }),
});
export function tramReflection(map) {
  windscreen.envMap = enamel.envMap = map;
  windscreen.needsUpdate = enamel.needsUpdate = true;
}

// Sweep a sequence of cross-sections over the curved cab. Each station gives
// height, front overhang, half-width and corner setback, in metres.
function shell(sign, stations, colour, mat = enamel) {
  const vertices = [],
    uv = [],
    indices = [],
    cols = 32;
  for (let [j, [h, x, r, b]] of stations.entries()) {
    for (let i = 0; i <= cols; i++) {
      let u = i / cols,
        t = u * 2 - 1;
      vertices.push(
        sign * (x - b * (0.49 * t * t + 0.51 * t ** 6)),
        h,
        -sign * t * r,
      );
      uv.push(u, (h - stations[0][0]) / (stations.at(-1)[0] - stations[0][0]));
      if (i * j) {
        const a = j * (cols + 1) + i;
        indices.push(a - cols - 2, a - cols - 1, a, a - cols - 2, a, a - 1);
      }
    }
  }
  const mesh = new T.BufferGeometry();
  mesh.setIndex(indices);
  mesh.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  mesh.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  mesh.computeVertexNormals();
  add(mesh, mat, colour, 0, 0, 0, 1, 1, 1);
}
export function cab(group, s) {
  const strip = (y, x, w, h, c, mat = enamel) =>
    shell(
      s,
      [
        [y, x, w, 0.47],
        [y + h, x, w, 0.47],
      ],
      c,
      mat,
    );
  shell(
    s,
    [
      [0.145, 13.16, 1.12, 0.42],
      [0.25, 13.32, 1.2, 0.45],
      [0.49, 13.41, 1.26, 0.5],
      [0.77, 13.44, 1.28, 0.5],
      [1.15, 13.39, 1.28, 0.5],
      [1.34, 13.38, 1.27, 0.5],
    ],
    red,
  );
  strip(0.19, 13.33, 1.18, 0.058, trim);
  strip(0.48, 13.44, 1.26, 0.042, trim);
  strip(1.09, 13.43, 1.28, 0.24, ivory);
  shell(
    s,
    [
      [1.29, 13.42, 1.27, 0.5],
      [1.46, 13.42, 1.28, 0.49],
      [2.64, 13.24, 1.26, 0.47],
      [3.1, 13.11, 1.24, 0.45],
      [3.24, 13.03, 1.2, 0.41],
    ],
    trim,
  );
  shell(
    s,
    [
      [1.415, 13.44, 1.09, 0.295],
      [1.56, 13.437, 1.185, 0.39],
      [2.56, 13.285, 1.137, 0.369],
      [2.71, 13.247, 1.06, 0.298],
    ],
    0xffffff,
    windscreen,
  );
  shell(
    s,
    [
      [3.11, 13.14, 1.25, 0.469],
      [3.31, 13.115, 1.255, 0.448],
      [3.45, 13.035, 1.21, 0.41],
      [3.5, 12.92, 1.15, 0.385],
    ],
    red,
  );
  box(red, 12.89 * s, 3.32, 0, 0.31, 0.318, 2.14, enamel);
  box(trim, s * 13.145, 2.911, 0, 0.137, 0.41, 1.95, enamel);
  placard(
    display,
    s * 13.22,
    2.916,
    0,
    1.88,
    0.338,
    (s * pi) / 2,
    new T.Color(2, 1.5, 1),
  );
  placard(routeNumber, s * 13.445, 1.205, 0, 0.444, 0.157, (s * pi) / 2);
  for (let i = -1; i <= 1; i++)
    box(0x17181b, 13.472 * s, 0.603 + i * 0.044, 0, 0.03, 0.033, 1.18, steel);
  for (let k of [-1, 1]) {
    const pt = (x, y, z) => [x * s, y, z * k];
    beam(
      0x121218,
      pt(13.48, 1.39, 0.05),
      pt(13.367, 2.134, 0.65),
      0.031,
      steel,
    );
    beam(trim, pt(13.443, 1.64, 0.231), pt(13.281, 2.49, 0.916), 0.046, steel);
    beam(trim, pt(12.73, 2.73, 1.18), pt(12.98, 2.68, 1.487), 0.059, steel);
    beam(trim, pt(12.98, 2.68, 1.487), pt(13.01, 2.345, 1.487), 0.052, steel);
    box(trim, ...pt(13.01, 2.26, 1.487), 0.152, 0.382, 0.132, steel);
    sphere(trim, ...pt(13.286, 0.895, 0.843), 0.236, 0.304, 0.665, enamel);
    for (let j = 0; j < 2; j++) {
      const p = pt(13.409 - j * 0.054, 0.901, 0.735 + 0.188 * j);
      sphere(0xb9c2c7, ...p, 0.081, 0.178, 0.178, steel);
      sphere(
        s === 1 ? lamp : 0xff150d,
        p[0] + 0.033 * s,
        p[1],
        p[2],
        0.073,
        0.139,
        0.139,
        lit,
      );
    }
    beam(
      s === 1 ? lamp : 0xff2416,
      pt(13.402, 0.805, 0.674),
      pt(13.312, 0.805, 1.033),
      0.026,
      lit,
    );
    sphere(amber, ...pt(13.058, 3.212, 0.57), 0.079, 0.057, 0.106, lit);
    flare(
      group,
      ...pt(13.5, 0.895, 0.823),
      s > 0 ? 1.14 : 0.7,
      s > 0 ? 0xffe9be : 0xff120a,
    );
    for (let i = 0; i < 3; i++)
      box(
        0x303942,
        12.31 * s,
        3.32,
        k * (0.26 + 0.23 * i),
        0.51,
        0.27,
        0.19,
        steel,
      );
  }
  shade(11.3 * s, 0, 6.15, 4.54, 0.054);
}
