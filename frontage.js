import * as T from "three";
import { box, beam, sphere, add, matte, texture } from "./geometry.js";
import { stone, brick } from "./surfaces.js";
import { lettering } from "./storefronts.js";
const plane = new T.PlaneGeometry();
const pane = new T.MeshStandardMaterial({
  color: 0x516677,
  roughness: 0.14,
  metalness: 0.78,
  envMapIntensity: 1.35,
});
export function sash(panel, len, h, light, seed) {
  const rows = Math.max(1, Math.round((h - 4) / 3.55)),
    bays = Math.max(1, Math.round(len / 2.8));
  const rise = (h - 4.2) / rows,
    pitch = len / bays;
  const trim = light ? 0xe4d9be : 0x96715b;
  panel(
    light ? 0xf4eddb : 0xb66e51,
    (h + 3.65) / 2,
    0.055,
    len,
    h - 3.65,
    0.1,
    0,
    light ? stone : brick,
  );
  for (let i = 0; i < rows; i++) {
    const y = 3.77 + (i + 0.5) * rise;
    for (let j = 0; j < bays; j++) {
      const t = (j + 0.5) * pitch - len / 2;
      const w = pitch * (light ? 0.62 : 0.72),
        height = rise * 0.72;
      panel(0x252323, y, 0.119, w + 0.22, height + 0.18, 0.09, t);
      panel(0xffffff, y, 0.18, w, height, 0.04, t, pane);
      const hash = Math.abs(Math.sin(seed * 75 + j * 15.41 + i * 8.21));
      const shade = height * (0.04 + 0.43 * hash);
      panel(
        hash > 0.95 ? 0xe5bf82 : 0x948678,
        y + height / 2 - shade / 2,
        0.216,
        w,
        shade,
        0.02,
        t,
      );
      panel(0x352e29, y + 0.14, 0.246, w, 0.068, 0.075, t);
      panel(0x312e29, y, 0.246, 0.06, height, 0.075, t);
      for (const k of [-1, 1])
        panel(trim, y + k * (height / 2 + 0.1), 0.2, w + 0.48, 0.16, 0.39, t);
      if (!i || light)
        panel(trim, y, 0.15, 0.18, rise, 0.28, t - pitch * 0.5 + 0.09);
    }
    panel(trim, y - rise / 2, 0.2, len, 0.15, 0.38);
  }
  for (let i = 0; i < 4; i++)
    panel(trim, h - 0.14 * i, 0.22, len, 0.15, 1.1 - 0.21 * i);
}
export function baskets(x, z) {
  for (const s of [-1, 1]) {
    const xx = x + 0.52 * s;
    beam(0x26332c, [x, 3.28, z], [xx, 3.28, z], 0.042);
    for (const a of [-1, 1])
      beam(0x2e2d2a, [xx, 3.28, z], [xx + a * 0.22, 2.76, z], 0.015);
    sphere(0x444133, xx, 2.66, z, 0.55, 0.38, 0.55);
    sphere(0x315123, xx, 2.79, z, 0.82, 0.46, 0.77);
    for (let j = 0; j < 22; j++) {
      const a = j * 2.4,
        r = 0.31 + 0.08 * Math.sin(4 * j);
      sphere(
        [0xe6345e, 0xb2317c, 0xfbf1cf, 0x658a38, 0x7f317e][j % 5],
        xx + r * Math.sin(a),
        2.76 + 0.19 * Math.cos(j * 3.9),
        z + r * Math.cos(a),
        0.145,
        0.2,
        0.14,
      );
    }
  }
}
export function corner() {
  // Cast iron posts and hanging chains follow the kerb west of the clock.
  const point = (i, y) => [803.5 - 2.27 * i, y, -152.87 - 0.71 * i];
  for (let i = 0; i <= 10; i++) {
    const [x, , z] = point(i, 0);
    beam(0x242629, [x, 0, z], [x, 0.84, z], 0.125);
    beam(0x202426, [x, 0, z], [x, 0.21, z], 0.24);
    sphere(0x343436, x, 0.85, z, 0.185, 0.18, 0.185);
    if (i < 10)
      for (let j = 0; j < 10; j++) {
        const link = (f) => point(i + f, 0.74 - 0.38 * Math.sin(Math.PI * f));
        beam(0x302f2f, link(j / 10), link((j + 1) / 10), 0.029);
      }
  }
  const x = 808.1,
    z = -152.35;
  beam(0xc9211a, [x, 0, z], [x, 0.74, z], 0.29);
  beam(0xb11812, [x - 0.24, 0.48, z], [x + 0.24, 0.48, z], 0.16);
  sphere(0xe32520, x, 0.79, z, 0.345, 0.22, 0.345);
  for (let y of [0.13, 0.69]) beam(0xcb1a13, [x, y, z], [x, y + 0.06, z], 0.36);
  const stop = new T.MeshBasicMaterial({
    map: texture(256, 256, (c) => {
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 256, 256);
      c.fillStyle = "#b41c22";
      c.beginPath();
      c.arc(128, 128, 119, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "white";
      c.textAlign = "center";
      c.font = "bold 71px Arial";
      c.fillText("STOP", 128, 152);
    }),
  });
  const post = [808.45, -152.88];
  beam(0x35393a, [post[0], 0, post[1]], [post[0], 3.25, post[1]], 0.062);
  add(
    new T.CircleGeometry(0.5, 8, Math.PI / 8),
    stop,
    0xffffff,
    post[0],
    2.52,
    post[1],
    0.83,
    0.83,
    1,
    [0, 1.3, 0],
  );
  add(
    plane,
    lettering("ONE WAY   →", "#171c20"),
    0xffffff,
    post[0],
    3.15,
    post[1],
    1.13,
    0.26,
    1,
    [0, 1.3, 0],
  );
}
export function westEntry() {
  // Local X follows the glass curtain wall, +Z runs out towards Burrard.
  const a = 1.048,
    u = Math.cos(a),
    v = -Math.sin(a);
  const p = (t, y, d) => [330 + u * t - v * d, y, -589.4 + v * t + u * d];
  const panel = (c, t, y, d, w, h, depth, m = matte, g) =>
    g
      ? add(g, m, c, ...p(t, y, d), w, h, depth, [0, a, 0])
      : box(c, ...p(t, y, d), w, h, depth, m, [0, a, 0]);
  for (let i = 0; i < 8; i++)
    panel(
      0xc3bfb6,
      0,
      0.08 * (i + 1),
      7.8 - 0.35 * i,
      11,
      0.16 * (i + 1),
      0.36,
      stone,
    );
  panel(0xa8a29b, 0, 0.64, 2.58, 11, 1.28, 5.16, stone);
  for (let t of [-5.45, -1.7, 1.7, 5.45]) {
    beam(0xcad4d4, p(t, 1, 8.04), p(t, 2.25, 5.22), 0.061);
    for (let i of [0, 3, 7])
      beam(
        0x929fa4,
        p(t, 0.16 * i, 7.9 - i * 0.36),
        p(t, 1.06 + 0.16 * i, 7.9 - i * 0.36),
        0.048,
      );
  }
  for (let t of [-5.5, -2.75, 0, 2.75, 5.5]) {
    beam(0xbac8ce, p(t, 5.5, 0), p(t, 6.6, 8.3), 0.22);
    if (Math.abs(t) > 5) beam(0x9caaae, p(t, 1.3, 3), p(t, 6.42, 7.2), 0.28);
  }
  for (let i = 0; i < 12; i++)
    panel(0x8bc1ca, 0, 5.58 + i * 0.09, 0.34 + i * 0.68, 11.2, 0.08, 0.7, pane);
  for (let j = -2; j <= 2; j++) {
    const t = j * 2.02;
    panel(0xdeeef0, t, 2.72, 0.4, 2, 2.9, 0.18, pane);
    for (let x of [-0.98, 0, 0.98])
      panel(0xc8d2d4, t + x, 2.72, 0.55, 0.07, 2.9, 0.09);
    for (let x of [-0.15, 0.15])
      panel(0xe1ded6, t + x, 2.44, 0.64, 0.045, 0.77, 0.08);
  }
  panel(0xbababa, -2.5, 1.12, 8.42, 6, 2.24, 0.54, stone);
  panel(
    0xffffff,
    -2.5,
    2.49,
    8.43,
    6,
    0.79,
    0.61,
    lettering("Vancouver Convention Centre", "#266a8a"),
  );
  panel(
    0xffffff,
    -2.5,
    1.9,
    8.73,
    5.78,
    0.35,
    1,
    lettering("West  |  Burrard Street Entrance", "#364656"),
    plane,
  );
}

export function patio() {
  const iron = 0x202324;
  // Café sidewalk on the Cambie side of the corner.
  const pos = (t, y, d) => [
    801.5 - 0.264 * t + 0.965 * d,
    y,
    -139.1 + 0.965 * t + 0.264 * d,
  ];
  const rot = [0, 1.304, 0];
  for (let t = 1.5; t < 15; t += 2.35) {
    beam(iron, pos(t, 0.01, 1.22), pos(t, 0.72, 1.22), 0.068);
    beam(0xf1e6d1, pos(t, 0.72, 1.22), pos(t, 0.775, 1.22), 0.84);
    beam(0xffffff, pos(t, 0.77, 1.22), pos(t, 0.89, 1.22), 0.097);
    for (let s of [-1, 1]) {
      const j = t + 0.69 * s;
      box(iron, ...pos(j, 0.45, 1.22), 0.42, 0.05, 0.44, matte, rot);
      for (let k of [-0.18, 0.18])
        for (let v of [-0.18, 0.18])
          beam(
            iron,
            pos(j + k, 0, 1.22 + v),
            pos(j + k, 0.46, 1.22 + v),
            0.027,
          );
      for (let v of [-0.18, 0, 0.18])
        beam(
          iron,
          pos(j + 0.18 * s, 0.43, 1.22 + v),
          pos(j + 0.24 * s, 0.92, 1.22 + v),
          0.026,
        );
      beam(
        iron,
        pos(j + 0.24 * s, 0.92, 1.04),
        pos(j + 0.24 * s, 0.92, 1.4),
        0.042,
      );
    }
  }
  for (let i = 0; i < 8; i++) {
    box(
      0x383631,
      ...pos(i * 2 + 0.98, 0.25, 2.04),
      1.93,
      0.53,
      0.34,
      matte,
      rot,
    );
    for (let j = 0; j < 7; j++)
      sphere(
        0x355632,
        ...pos(i * 2 + 0.2 + 0.26 * j, 0.58, 2.04),
        0.48,
        0.44,
        0.45,
      );
  }
}
