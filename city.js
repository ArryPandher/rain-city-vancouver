import { highRise, profile, waterfrontTowers } from "./skyline.js";
import { portals } from "./span.js";
import { waterfront, bridgeDetail } from "./waterfront.js";
import { oldBlock, waterStreet } from "./gastown.js";
import { stone, curtain, patina, mineral } from "./surfaces.js";
import * as T from "three";
import { blocks, roads, obstacles } from "./sim.js";
import {
  V,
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
  flare,
} from "./geometry.js";
const steel = 0x417e74,
  dark = 0x22333c,
  ivory = 0xfff2d5;
export function bridge(scene, x) {
  for (let side of [-1, 1]) {
    const X = x + side * 9;
    if (!scene.userData.mapped)
      box(0x41474b, X, 0.36, 300, 0.38, 0.72, 574, mineral);
    if (!scene.userData.mapped)
      for (let h of [0.87, 1.12]) box(dark, X, h, 300, 0.13, 0.09, 574);
    for (let z = 15; z < 586; z += 3) box(steel, X, 0.68, z, 0.15, 1.35, 0.15);
    for (let z = 30; z < 586; z += 35) {
      let t = X - side * 3;
      beam(dark, [X, 0, z], [X, 8, z], 0.135);
      beam(dark, [X, 7.96, z], [t, 8.65, z], 0.11);
      box(0xffdfa3, t, 8.6, z, 1.1, 0.12, 0.36, lit);
      if (x === 0) flare(scene, t, 8.49, z, 4, 0xffb067);
    }
    if (x) continue;
    for (let z of [155, 445]) {
      for (let dx of [-0.84, 0.84])
        for (let dz of [-1.2, 1.2])
          box(steel, X + dx, 32, z + dz, 0.44, 64, 0.48);
      box(0x22393a, X, 32, z, 1.56, 64, 2.25, patina);
      for (let h = 1; h < 64; h += 3) box(steel, X, h, z, 2.25, 0.28, 3.06);
      box(steel, X, 64, z, 2.65, 1.4, 3.5);
      sphere(0xff623c, X, 65, z, 0.45, 0.58, 0.45, lit);
      flare(scene, X, 65, z, 5, 0xff4020);
      if (side === 1) {
        for (let h of [30, 48, 60]) {
          box(steel, 0, h, z, 18, 1.4, 2.4);
          for (let d of [-1, 1]) {
            box(0x457577, 0, h + 0.65, z + d * 1.22, 18, 0.17, 0.13);
            for (let k = -8; k < 8; k += 2)
              beam(
                dark,
                [k, h - 0.62, z + d * 1.22],
                [k + 2, h + 0.62, z + d * 1.22],
                0.13,
              );
            if (h < 60)
              beam(
                steel,
                [8 * d, h, z],
                [-8 * d, h + (h === 48 ? 12 : 18), z],
                0.72,
                matte,
                new T.BoxGeometry(),
              );
          }
        }
      }
    }
    const height = (z) =>
      z < 155
        ? 2 + 61 * (z / 155) ** 1.6
        : z > 445
          ? 2 + 61 * ((600 - z) / 155) ** 1.6
          : 9 + 54 * ((z - 300) / 145) ** 2;
    for (let z = 0; z < 600; z += 5) {
      let y = height(z);
      beam(steel, [X, y, z], [X, height(z + 5), z + 5], 0.64);
      beam(steel, [X, 0.9, z], [X, y, z], 0.092);
      box(0xffd58c, X, y + 0.38, z, 0.17, 0.18, 0.17, lit);
    }
  }
  if (!x) portals(scene, scene.userData.mapped);
}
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
      let span = vertical && z === 0;
      if (span && !x) continue;
      if (!vertical && z === -100 && x + l >= 100) continue;
      for (let s of [-1, 1]) {
        mark(s * 0.16, l + 50, 0.11, span ? 100 : 79, 0xe6ad4a);
        mark(s * 8.25, l + 50, 0.16, span ? 100 : 79, 0xcdc6bb);
        for (let k = 13; k < 90; k += 8)
          mark(s * 4.85, l + k, 0.115, 3.7, 0xeeeeea);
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
  if (
    z > -300 &&
    [
      [132, -233],
      [267, -267],
      [-322, -165],
      [-236, -270],
      [333, -142],
      [232, -158],
    ].some(([a, b]) => Math.abs(x - a) < 16 && Math.abs(z - b) < 17)
  )
    return;
  if (h > 29 && type !== 1) return highRise(x, z, w, h, d);
  let c = [0x96d0d6, 0xffc9a0, 0xe4dbe0][type],
    trim = type === 1 ? 0x69483b : 0xa8afb0;
  box(c, x, h / 2 + 6, z, w, h, d, type === 0 ? curtain : faces[type]);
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
export function tree(x, z, h) {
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
  for (let i = 0; i < 2; i++)
    for (let j = 1; j < 7; j++) {
      let r = (j - 3.5) * h * 0.098;
      add(
        crowns[j],
        leaf,
        c,
        x + (i ? r : 0),
        h * 0.72,
        z + (i ? 0 : r),
        h * 0.84,
        h * 0.78,
        1,
        [0, (i * pi) / 2, 0],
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
function district() {
  let names = [
    "NORTH  /  09",
    "PACIFIC   鮨",
    "HOTEL   WEST",
    "CORDOVA",
    "B U R R A R D",
    "NIGHT OWL",
    "ORCA   COFFEE",
    "WATER ST",
    "MOTEL",
    "KITS  STUDIO",
  ];
  for (let { x, z, park } of blocks) {
    box(0xcac2bd, x, 0.05, z, 81, 0.16, 81, stone);
    for (let i = -40; i <= 40; i += 4)
      for (let s of [-38, 38]) {
        box(0x706963, x + i, 0.134, z + s, 0.034, 0.01, 5);
        box(0x706963, x + s, 0.134, z + i, 5, 0.01, 0.034);
      }
    if (x >= 150 && z >= -150) {
      oldBlock(x, z);
      if (x > 300)
        for (let i of [-18, 16]) tree(x + i, z + (z === -50 ? -39 : 39), 9);
      continue;
    }
    if (z === -50 && (x === 50 || x === -150)) continue;
    if (park) box(0x536242, x, 0.14, z, 69, 0.12, 69);
    else {
      let brick = x > 100 && z > -240;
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
          let height = brick ? 10 + rand() * 12 : 10 + rand() ** 2 * 112;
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
    for (let i of [-31, 0, 31])
      for (let s of [-38, 38]) tree(x + i, z + s, 6 + rand() * 5);
    for (let s of [-39, 39]) {
      let X = x + s,
        Z = z + s;
      beam(dark, [X, 0, Z], [X, 6, Z], 0.16);
      beam(dark, [X, 5.8, Z], [X + Math.sign(s) * 9, 5.8, Z], 0.13);
      box(0x222328, X + Math.sign(s) * 7, 5.3, Z, 1.44, 0.65, 0.55);
      sphere(0x78ffce, X + Math.sign(s) * 7.42, 5.3, Z, 0.32, 0.32, 0.6, lit);
    }
  }
  for (let x = -350; x < 400; x += 100)
    for (let z of [650, 750]) {
      box(0x445943, x, 0.02, z, 80, 0.12, 80);
      for (let i = 0; i < 31; i++) {
        let X = x + rand() * 70 - 35,
          Z = z + rand() * 70 - 35;
        tree(X, Z, 9 + rand() * 12);
        obstacles.push([X, Z, 0.22, 0.22]);
      }
    }
}
function harbour(scene) {
  // Observatory and stadium
  const globe = new T.IcosahedronGeometry(24, 3);
  let dome = new T.Mesh(
    globe,
    new T.MeshStandardMaterial({
      metalness: 0.72,
      roughness: 0.22,
      color: 0xccdded,
      flatShading: true,
    }),
  );
  dome.position.set(265, 25, -650);
  scene.add(dome);
  let frame = new T.LineSegments(
    new T.WireframeGeometry(globe),
    new T.LineBasicMaterial({ color: ivory }),
  );
  frame.position.copy(dome.position);
  scene.add(frame);
  box(dark, 265, 3, -647, 58, 7, 65);
  sphere(0xece3d9, 90, 9, -676, 178, 54, 123);
  for (let i = 0; i < 42; i++) {
    let a = (i * pi) / 21,
      X = Math.cos(a) * 80,
      Z = Math.sin(a) * 56;
    beam(
      ivory,
      [90 + X * 0.92, 0, -676 + Z * 0.92],
      [90 + X, 49, -676 + Z],
      0.84,
    );
    beam(
      ivory,
      [90 + X, 49, -676 + Z],
      [90 + X * 0.45, 32, -676 + Z * 0.45],
      0.19,
    );
  }
  for (let z of [-612, 12, 588, 812])
    for (let x = -400; x <= 400; x += 4) {
      if (z === 12 && x >= -304 && x <= -20) continue;
      if ((z === 12 || z === 588) && (Math.abs(x) < 12 || x >= 388)) continue;
      box(dark, x, 0.5, z, 0.1, 1, 0.1);
      for (let y of [0.55, 1]) box(steel, x, y, z, 4, 0.064, 0.084);
    }
  for (let i = 0; i < 33; i++) {
    let x = rand() * 600 - 290,
      z = rand() * 420 + 99;
    if (Math.abs(x) < 27 || (x < -15 && z < 205)) continue;
    sphere(ivory, x, 0.04, z, 3, 2, 10);
    box(dark, x, 1, z, 2, 0.9, 4);
    beam(ivory, [x, 1, z], [x, 14, z], 0.12);
    beam(ivory, [x, 14, z], [x, 1, z + 4], 0.045);
  }
}
export function city(scene) {
  streets();
  bridge(scene, 0);
  bridge(scene, 400);
  district();
  profile();
  waterfrontTowers();
  waterfront(scene);
  bridgeDetail(scene);
  harbour(scene);
  waterStreet(scene);
  flush(scene);
}

// Far canopy stays visible from the bridge. Keep its crossed foliage cards
// separate from the detailed street trees culled around the vehicle.
export function canopyStand(scene, points, ground) {
  const group = new T.Group();
  const foliage = leaf.clone();
  foliage.color.setHex(0x96b392);
  const card = crowns[3];
  for (let i = 0; i < points.length; i += 3) {
    const x = points[i],
      z = points[i + 1],
      height = points[i + 2];
    const angle = (i * 2.39996) % Math.PI;
    const y = ground(x, z) + height * 0.52;
    const tint = [0x86aa76, 0x587d64, 0x809a64, 0x5c8874, 0x98a77b][i % 5];
    for (const a of [angle, angle + Math.PI / 2])
      add(card, foliage, tint, x, y, z, Math.min(24, height * 0.7), height, 1, [
        0,
        a,
        0,
      ]);
  }
  flush(group);
  for (const mesh of group.children) mesh.userData.pavement = true;
  scene.add(group);
}
