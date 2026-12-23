import { gulls } from "./harbour.js";
import { condo } from "./skyline.js";
import { curtain, rooms } from "./materials.js";
import * as T from "three";
import { blocks, roads } from "./sim.js";
import {
  shade,
  sidewalk,
  pi,
  rand,
  add,
  box,
  sphere,
  beam,
  matte,
  lit,
  texture,
  sign,
  flush,
} from "./geometry.js";
import { planting, bush } from "./streetscape.js";
const dark = 0x22333c;
function streets() {
  for (let [x, z, X, Z] of roads) {
    const vertical = x === X,
      len = X - x + (Z - z);
    const mark = (p, l, w, h, c) =>
      box(
        c,
        x + (vertical ? p : l),
        0.013,
        z + (vertical ? l : p),
        vertical ? w : h,
        0.018,
        vertical ? h : w,
        matte,
      );
    for (let l = 0; l < len; l += 100) {
      if (vertical && x === 400 && z + l >= -200) continue;
      let span = !vertical && z === 0;
      for (let s of [-1, 1]) {
        mark(s * 0.16, l + 50, 0.11, span ? 100 : 79, 0xc09b58);
        mark(s * 8.25, l + 50, 0.16, span ? 100 : 79, 0xcdc6bb);
        for (let k = 13; k < 90; k += 8)
          mark(s * 4.85, l + k, 0.115, 3.7, 0xb6b7b9);
        if (!span) {
          for (let k = -7; k <= 7; k++)
            mark(k, l + (s > 0 ? 90 : 10), 0.51, 2.2, 0xbcb9b0);
          mark(s * 4.1, l + (s > 0 ? 12 : 88), 8, 0.37, 0xc8c6c0);
        }
      }
    }
  }
}
function facade(mode) {
  let map = texture(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = ["#344352", "#61483d", "#868283"][mode];
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64)
      for (let x = 0; x < w; x += 64) {
        let bright = rand() > 0.81,
          lit = rand();
        ctx.fillStyle = bright
          ? lit > 0.4
            ? "#ffe6af"
            : "#e3f4ff"
          : `hsl(${195 + rand() * 22} 23% ${21 + rand() * 22}%)`;
        let i = mode ? 9 : 2;
        ctx.fillRect(x + i, y + 3, 64 - 2 * i, 49);
        ctx.fillStyle = "#02131c77";
        ctx.fillRect(x + i, y + 3, 64 - 2 * i, rand() * 17);
        ctx.fillRect(x + 32, y + 3, 2, 51);
        ctx.fillRect(x, y + 52, 64, 4);
        if (bright)
          for (let u = 0; u < 5; u++)
            ctx.fillRect(x + rand() * 37 + i, y + 31 + rand() * 11, 6, 10);
        ctx.fillStyle = "#ffeacf55";
        ctx.fillRect(x, y + 58, 64, 2);
      }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  let m = new T.MeshStandardMaterial({
    map,
    metalness: mode ? 0.18 : 0.59,
    roughness: mode ? 0.54 : 0.19,
    emissiveMap: map,
    emissive: 0xffd9bf,
    emissiveIntensity: 0.38,
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
 vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vMapUv=uv*max(vec2(1.),floor(vec2(dot(abs(normal.zx),size.xz)/19.,size.y/47.)+.5));
 vEmissiveMapUv=vMapUv;`,
    );
  };
  return m;
}
const faces = [0, 1, 2].map(facade);
function tower(x, z, w, h, d, type) {
  if (x < 80 && z > -390 && (z < -215 || z > -170) && (x + z) % 7 !== 0) {
    // Two taller, setback residential clusters along the harbour.
    const rise =
      z > -175 && x < -230 && x > -500
        ? x === -333 || x === -267
          ? 46
          : 17
        : 0;
    return condo(x, z, w, h + rise, d);
  }
  let c = [0x96d0d6, 0xffc9a0, 0xe4dbe0][type],
    trim = type === 1 ? 0x69483b : 0xa8afb0;
  box(
    type === 0 ? 0xc1d9e3 : c,
    x,
    h / 2 + 6,
    z,
    w,
    h,
    d,
    type === 0 ? curtain : faces[type],
  );
  box(trim, x, h + 6, z, w + 1, 0.64, d + 1);
  box(dark, x, h + 7, z, w * 0.61, 2.25, d * 0.7);
  if (h > 60) {
    beam(dark, [x, h + 8, z], [x, h + 17, z], 0.24);
    sphere(0xff483b, x, h + 17, z, 0.48, 0.48, 0.48, lit);
  }
  for (let i of [-1, 1]) {
    box(trim, x + w * 0.47 * i, h / 2 + 6, z, 1.2, h, d + 0.52);
    box(trim, x, h / 2 + 6, z + d * 0.47 * i, w + 0.48, h, 1.1);
  }
  if (type === 2)
    for (let y = 9; y < h + 6; y += 3.3) box(trim, x, y, z, w + 2, 0.26, d + 2);
}
const bark = 0x433737;
const leaf = new T.MeshLambertMaterial({
  map: new T.TextureLoader().load("/canopy.webp"),
  side: T.DoubleSide,
  alphaTest: 0.21,
});
leaf.map.colorSpace = T.SRGBColorSpace;
const crowns = Array.from({ length: 8 }, (_, i) => {
  const g = new T.PlaneGeometry(),
    uv = g.attributes.uv;
  for (let j = 0; j < 4; j++)
    uv.setXY(
      j,
      (uv.getX(j) * 0.98 + 0.01 + i) / 8,
      (uv.getY(j) * 0.98 + 2.01) / 3,
    );
  return g;
});
function tree(x, z, h) {
  shade(
    x,
    z,
    h * 1.2,
    h * 0.66,
    Math.abs(z) < 85 && z < -17 && x < -300 ? 0.223 : 0.152,
  );
  beam(bark, [x, 0, z], [x, h * 0.71, z], 0.29);
  let c = [0xe6faac, 0xe3f1cf, 0xff9f54, 0xf2ffc9][Math.floor(rand() * 4)];
  for (let i = 0; i < 8; i++) {
    let a = i * 2.4,
      y = h * (0.54 + (0.38 * i) / 8),
      r = h * (0.22 - 0.015 * i),
      X = x + Math.sin(a) * r,
      Z = z + Math.cos(a) * r;
    beam(bark, [x, y - 1.9, z], [X, y, Z], 0.115);
  }
  for (let i = 0; i < 3; i++)
    for (let j = 1; j < 7; j++) {
      let r = (j - 3.5) * h * 0.098;
      add(
        crowns[j],
        leaf,
        c,
        x + (i === 2 ? r * 0.7 : i ? r : 0),
        h * 0.72,
        z + (i === 2 ? r * 0.7 : i ? 0 : r),
        h * 1.03,
        h * 0.89,
        1,
        [0, i === 2 ? pi / 4 : (i * pi) / 2, 0],
      );
    }
}
const shops = facade(0);
shops.color.set(0xe4ccc0);
shops.metalness = 0.24;
shops.roughness = 0.45;
shops.map = shops.emissiveMap = texture(1024, 128, (ctx, w, h) => {
  ctx.fillStyle = "#2d353e";
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 128) {
    ctx.fillStyle = rand() > 0.5 ? "#e8af76" : "#80939a";
    ctx.fillRect(x + 3, 29, 122, 83);
    ctx.fillStyle = "#fff2b2";
    ctx.fillRect(x + 10, 35, 94, 3);
    for (let i = 0; i < 15; i++) {
      ctx.fillStyle = ["#23273455", "#18212c66", "#53566266"][i % 3];
      ctx.fillRect(x + rand() * 104, 46 + rand() * 40, rand() * 21 + 5, 27);
    }
    ctx.fillStyle = "#272e36";
    ctx.fillRect(x + 62, 29, 4, 84);
    ctx.fillRect(x, 104, 128, 6);
  }
});
shops.map.wrapS = shops.map.wrapT = T.RepeatWrapping;
const glassPlane = new T.PlaneGeometry();
function district() {
  let names = [
    "S P A D I N A",
    "LATE   PLATE",
    "HUDSON   HOTEL",
    "KINETIC",
    "BAY   EXCHANGE",
    "RICHMOND",
    "LOON   COFFEE",
    "ADELAIDE",
    "STUDIO  416",
    "NORTH  LINE",
  ];
  for (let { x, z, park, mill } of blocks) {
    if (mill) {
      distillery(x, z);
      continue;
    }
    box(0xddd8d4, x, 0.05, z, 81, 0.16, 81, sidewalk);
    for (let a of [-1, 1]) {
      box(0x99938c, x + a * 40.45, 0.072, z, 0.21, 0.146, 81);
      box(0x99938c, x, 0.072, z + a * 40.45, 81, 0.146, 0.21);
    }
    if (park) box(0x536242, x, 0.14, z, 69, 0.12, 69);
    else {
      let brick = x > 200 && z > -310;
      box(0x5a6771, x, 3, z, 70, 6, 70, shops);
      for (let side of [-1, 1]) {
        box(dark, x + side * 35, 4.6, z, 2.7, 0.42, 70);
        box(0xffe2a4, x + side * 36, 4.3, z, 0.14, 0.11, 69, lit);
        sign(
          names[Math.floor(rand() * names.length)],
          x + side * 35.44,
          5.48,
          z - 12,
          12,
          1.5,
          "#16242c",
          "#ffebcb",
          (side * pi) / 2,
        );
        for (let q of [-26, -9, 8, 25]) {
          let X = x + side * 37;
          box(0x463536, X, 0.47, z + q, 0.6, 0.12, 2.2);
          for (let t of [-0.84, 0.84])
            box(dark, X, 0.26, z + q + t, 0.52, 0.5, 0.11);
          box(0x192930, X + side * 1.8, 0.57, z + q + 3, 0.65, 1.19, 0.65);
          box(0x96b7b4, X + side * 1.8, 1, z + q + 3, 0.68, 0.1, 0.68);
        }
      }
      if (z === -250 || z === -350) {
        const side = z === -250 ? -1 : 1;
        const front = z + 35 * side;
        for (let shop = -28; shop < 34; shop += 14) {
          const X = x + shop;
          for (let k of [-1, 1]) {
            add(
              glassPlane,
              rooms[
                Math.abs((shop / 14 + (x + 50) / 100 + (side > 0 ? 0 : 1)) % 2)
              ],
              k > 0 ? 0xffecd9 : 0xffcba8,
              X + 4.04 * k,
              2.42,
              front + side * 0.16,
              5.87,
              3.81,
              1,
              [0, side > 0 ? 0 : pi, 0],
            );
            for (let j of [-1, 0, 1])
              box(
                0x27262b,
                X + k * 4.04 + j * 1.56,
                2.42,
                front + side * 0.22,
                0.063,
                3.82,
                0.092,
              );
            box(
              0x352d2d,
              X + k * 4.04,
              3.69,
              front + side * 0.23,
              5.82,
              0.094,
              0.12,
            );
          }
          box(0x151c26, X, 0.42, front, 13.9, 0.51, 0.37);
          for (let k of [-1, 1]) {
            box(0x161e25, X + k * 1.21, 2.23, front, 0.147, 4.3, 0.42);
            box(
              0x171d23,
              X + k * 0.51,
              1.69,
              front + 0.24 * side,
              0.85,
              3.11,
              0.12,
            );
            box(
              0x374853,
              X + k * 0.51,
              1.94,
              front + 0.31 * side,
              0.74,
              2.35,
              0.08,
            );
            box(
              0xceac7e,
              X + k * 0.21,
              1.38,
              front + 0.38 * side,
              0.066,
              0.47,
              0.05,
            );
          }
          if (shop !== 0) {
            box(
              shop < 0 ? 0x832429 : 0x1f363b,
              X,
              3.57,
              front + side * 0.85,
              6.2,
              0.15,
              1.88,
              matte,
              [side * 0.25, 0, 0],
            );
            box(
              shop < 0 ? 0x96252e : 0x1d353d,
              X,
              3.15,
              front + side * 1.72,
              6.2,
              0.39,
              0.1,
            );
          }
          if (shop === 14 || shop === -28) {
            box(0x2b2c32, X, 0.42, front + side * 3.6, 3.22, 0.66, 0.9);
            shade(X, front + side * 3.6, 7, 3);
            if (x < -150) {
              for (let i = -1; i <= 1; i++)
                bush(X + i, 0.56, front + side * 3.6, 0.68, 0.81);
            } else
              for (let i = -3; i <= 3; i++)
                sphere(
                  i % 2 ? 0x476239 : 0x5b6735,
                  X + i * 0.41,
                  0.89,
                  front + side * 3.6,
                  0.85,
                  0.72,
                  0.8,
                );
          }
        }
      }
      box(dark, x, 5.9, z, 71, 0.4, 71);
      for (let i = -34; i <= 34; i += 4) {
        box(0x786d66, x + i, 2.85, z, 0.36, 5.7, 70.6);
        box(0x786d66, x, 2.85, z + i, 70.6, 5.7, 0.36);
      }
      for (let s of [-1, 1]) {
        box(dark, x, 4.55, z + s * 35, 70, 0.33, 2.8);
        box(0xffd99d, x, 4.36, z + s * 36, 68, 0.09, 0.08, lit);
        sign(
          names[Math.floor(rand() * names.length)],
          x + 15 * s,
          5.37,
          z + 35.45 * s,
          10,
          1.57,
          s > 0 ? "#222329" : "#a6302e",
          "#fff2c3",
          s > 0 ? 0 : pi,
        );
      }
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          let height = brick ? 12 + rand() * 10 : 17 + rand() ** 1.8 * 85;
          if (Math.abs(x) < 185 && z < -145) height *= 1.56;
          if (z === -50 && x < 200) height *= 0.62;
          if (z === -150 && x < -100) height *= 0.48;
          tower(
            x + 17 * a,
            z + 17 * b,
            20 + rand() * 12,
            height,
            20 + rand() * 12,
            brick ? 1 : rand() < 0.72 ? 0 : 2,
          );
        }
    }
    if (!park)
      for (let i of [-31, 0, 31])
        for (let s of [-38, 38]) tree(x + i, z + s, 6 + rand() * 5);
    if (z === -250 || z === -350) kingLights(x, z);
  }
}
import { distillery, millLane } from "./mills.js";
import { kingStop, kingLights, tracks, streetcars } from "./king.js";
import { waterfront } from "./quay.js";
export function city(scene, s, shrub) {
  planting(shrub);
  streets();
  // Concrete barricades mark the playable grid at the edge of town.
  for (let i = -610; i <= 610; i += 4) {
    box(0x908c89, i, 0.41, -614, 3.97, 0.83, 0.52);
    box(0xd9a741, i, 0.64, -613.71, 0.81, 0.17, 0.085);
    if (i > 14) continue;
    for (let side of [-1, 1]) {
      box(0x908c89, 614 * side, 0.41, i, 0.52, 0.83, 3.97);
      box(0xd9a741, 613.71 * side, 0.64, i, 0.085, 0.17, 0.81);
    }
  }
  district();
  waterfront(scene, tree, faces);
  tracks();
  kingStop();
  millLane(scene);
  flush(scene);
  const flock = gulls(scene),
    trams = streetcars(scene, s);
  return () => {
    trams();
    flock(s.elapsed);
  };
}
