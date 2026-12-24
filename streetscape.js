import survey from "./survey.json" with { type: "json" };
import { sash, baskets, corner, westEntry, patio } from "./frontage.js";
import { flagMaterial } from "./breeze.js";
import {
  tenant,
  lettering,
  buildingKind,
  waterfrontFace,
} from "./storefronts.js";
import { grade, deck } from "./grades.js";
import { liftInstances, liftSteel, relief, pavement } from "./hillside.js";
import * as T from "three";
import { data } from "./network.js";
import { interiors } from "./gastown.js";
import { box, add, matte, lit, rand, flush, sphere } from "./geometry.js";
import { streetSigns } from "./streetsigns.js";
import { bridge, tree, canopyStand } from "./city.js";
import { surface, stone } from "./surfaces.js";

const glass = new T.PlaneGeometry();
function frontage(used, net, x, z, X, Z, h, kind, base) {
  const dx = X - x,
    dz = Z - z,
    len = Math.hypot(dx, dz);
  if (len < 5) return;
  const mx = (x + X) / 2,
    mz = (z + Z) / 2,
    l = net.nearest(mx, mz);
  const harbour =
    kind && kind !== "Water St. Café" && kind !== "Leckie Building";
  if (!harbour && (!l || l.d > l.w + 12 || l.d < l.w)) return;

  const u = dx / len,
    v = dz / len;
  const dir = harbour ? 1 : (l.x - mx) * -v + (l.z - mz) * u > 0 ? 1 : -1;
  const rot = [0, Math.atan2(-dir * v, dir * u), 0];
  const panel = (c, y, d, w, height, depth, t = 0, m = matte, g = null) => {
    const a = mx + u * t - v * dir * d,
      b = mz + v * t + u * dir * d;
    y += base;
    if (g) add(g, m, c, a, y, b, w, height, depth, rot);
    else box(c, a, y, b, w, height, depth, m, rot);
  };
  if (harbour) {
    waterfrontFace(kind, h, len, panel);
    return;
  }
  const heritage =
    l.name === "Water Street" ||
    kind === "Leckie Building" ||
    kind === "Water St. Café";
  if (heritage && mx > 740 && mx < 884 && Math.abs(mz + 150) < 42) {
    sash(
      panel,
      len,
      h,
      (Math.abs(mx - 801) < 13 && mz < -151) || kind === "Water St. Café",
      mx,
    );
  } else if (heritage) {
    const bays = Math.max(1, Math.round(len / 3.55));
    const trim = kind === "Leckie Building" ? 0x906755 : 0xbf9b7c;
    for (let k = 0; k <= bays; k++)
      panel(
        trim,
        (h + 3.6) / 2,
        0.11,
        0.24,
        h - 3.6,
        0.25,
        (k / bays - 0.5) * len,
      );
    for (let k = 0; k < 3; k++)
      panel(trim, h - 0.34 * k, 0.14, len, 0.18, 0.86 - 0.18 * k);
    for (let k = 0; k < len; k += 0.54)
      panel(trim, h - 0.49, 0.32, 0.23, 0.36, 0.39, k - len / 2);
    for (let y = 3.6; y < h; y += 3.34) panel(trim, y, 0.1, len, 0.14, 0.32);
  }
  panel(0x86796b, 3.61, 0.1, len, 0.23, 0.42);
  panel(0x958777, h, 0.05, len, 0.28, 0.35);
  const count = Math.max(1, Math.round(len / 10));
  const w = len / count;
  for (let i = 0; i < count; i++) {
    const offset = -len / 2 + (i + 0.5) * w,
      id = Math.floor(rand() * 12);
    let name =
      kind === "Water St. Café" &&
      ((mx > 793 && mz < -135) || (mx > 796 && mz > -135))
        ? "Water St. Café"
        : tenant(mx + u * offset, mz + v * offset);
    if (mx > 824 && mx < 835 && mz < -149 && mz > -163) name = "Lee’s Donuts";
    if (name) {
      const key = name + ":" + Math.round(Math.atan2(u, v) * 2);
      if (used.has(key)) name = null;
      else used.add(key);
    }
    const restaurant =
      name &&
      /Café|Cafe|Coffee|Sushi|Pizza|Restaurant|Pourhouse|Donuts|Deli/.test(
        name,
      );
    panel(
      0xffffff,
      1.62,
      0.08,
      w - 0.32,
      2.63,
      5,
      offset,
      interiors[restaurant ? 0 : id % 2],
      glass,
    );
    if (name && !restaurant)
      panel(
        0xffffff,
        3.22,
        0.12,
        w - 0.4,
        0.56,
        1,
        offset,
        lettering(name, restaurant ? "#281c19" : "#192528"),
        glass,
      );
    else panel(0x243032, 3.22, 0.12, w - 0.25, 0.64, 0.23, offset);
    if (heritage) {
      panel(0x3b3430, 1.65, 0.13, 0.36, 3.3, 0.44, offset - w * 0.48);
      panel(0x232425, 2.28, 0.19, w, 0.11, 0.29, offset);
      panel(0x92765c, 0.29, 0.19, w, 0.18, 0.32, offset);
      panel(0x333336, 1.4, 0.2, 0.095, 2.23, 0.23, offset - 1.05);
      panel(0xe5bc74, 1.07, 0.345, 0.05, 0.55, 0.06, offset - 0.22);
    }
    for (let j = -3; j <= 3; j++)
      panel(
        0x271f1e,
        1.62,
        0.1,
        j % 3 === 0 ? 0.19 : 0.067,
        2.8,
        0.2,
        offset + (w * j) / 6,
      );
    if (
      restaurant ||
      (mx > 790 && mx < 818 && mz < -151) ||
      id % 3 === 1 ||
      (l.name === "Water Street" && id % 2 === 0)
    ) {
      const paint =
        kind === "Water St. Café"
          ? 0x162937
          : mx > 790 && mx < 818 && mz < -151
            ? 0x19344a
            : [0x213d37, 0x762e2a, 0x253246, 0x3b3034][id % 4];
      for (let j = 0; j < 12; j++)
        panel(
          paint,
          3.02 - j * 0.035,
          0.17 + j * 0.135,
          w - 0.18,
          0.092,
          0.16,
          offset,
        );
      if (restaurant)
        panel(
          0xffffff,
          2.62,
          1.78,
          w - 0.25,
          0.39,
          1,
          offset,
          lettering(name),
          glass,
        );
      panel(paint, 2.69, 1.69, w - 0.25, 0.28, 0.09, offset);
      panel(0xffcb88, 2.55, 1.67, w - 0.35, 0.034, 0.06, offset, lit);
    }
  }
}
function buildings(scene, net) {
  const materials = [
    "curtain",
    "gastown-lofts",
    "gastown-arches",
    "granite",
  ].map(
    (name, i) =>
      new T.MeshStandardMaterial({
        map: surface(name),
        side: T.DoubleSide,
        roughness: i ? 0.76 : 0.28,
        metalness: i ? 0.04 : 0.46,
        ...(i
          ? {}
          : {
              emissiveMap: surface("windows"),
              emissive: 0xffcd8e,
              emissiveIntensity: 0.39,
            }),
      }),
  );
  materials.push(
    new T.MeshLambertMaterial({
      color: 0x98948d,
      map: surface("granite"),
      side: T.DoubleSide,
    }),
  );
  const cells = new Map();
  const tint = new T.Color();
  function vertex(m, x, y, z, u, v) {
    const id = cell * 10 + m;
    if (!cells.has(id)) cells.set(id, { m, pos: [], uv: [], color: [] });
    const b = cells.get(id);
    b.color.push(tint.r, tint.g, tint.b);
    b.pos.push(x, (y < 0 ? grade(x, z) : base) + y, z);
    b.uv.push(...(m === 4 ? [x / 8, z / 8] : [u, v]));
  }
  const used = new Set();
  let cell, base;
  for (const [id, [fallback, p]] of data.buildings.entries()) {
    const [h, levels] = survey.roofs[id] ?? [fallback, []];
    const ring = [],
      kind = buildingKind(p[0], p[1]);
    base = 0;
    for (let i = 0; i < p.length; i += 2)
      base += (grade(p[i], p[i + 1]) * 2) / p.length;
    cell = 100 * Math.floor(p[0] / 300) + Math.floor(p[1] / 300);
    const type =
      kind && kind !== "Water St. Café" && kind !== "Leckie Building"
        ? 0
        : h > 24 || levels.length > 0
          ? 0
          : p[0] > 620 && p[1] < 220
            ? 1 + Math.floor(rand() * 2)
            : rand() > 0.55
              ? 1
              : 0;
    tint.set(
      (type
        ? [0xb98170, 0xefe3d5, 0xdca985, 0xa87664, 0xcebb9b]
        : [0x8298aa, 0xa7b3b5, 0x9ca7ac, 0x70889c, 0xb1a99a])[
        Math.floor(rand() * 5)
      ],
    );
    // Each upper contour is a set-back wall with a separate level roof.
    for (const [bottom, top, outline] of [[0, h, p], ...levels]) {
      const p = outline;
      ring.length = 0;
      for (let i = 0; i < p.length; i += 2) {
        const x = p[i],
          z = p[i + 1],
          X = p[(i + 2) % p.length],
          Z = p[(i + 3) % p.length];
        ring.push(new T.Vector2(x, z));
        const len = Math.hypot(X - x, Z - z);
        function wall(m, low, high, w, ht) {
          const u = len / w,
            v = (high - low) / ht;
          vertex(m, x, low, z, 0, 0);
          vertex(m, X, low, Z, u, 0);
          vertex(m, X, high, Z, u, v);
          vertex(m, x, low, z, 0, 0);
          vertex(m, X, high, Z, u, v);
          vertex(m, x, high, z, 0, v);
        }
        if (!bottom) {
          wall(3, -3, 3.65, 3, 3.87);
          if (x > 160 && x < 1170 && z < 0 && z > -760)
            frontage(used, net, x, z, X, Z, h, kind, base);
        }
        wall(
          type,
          bottom || 3.65,
          top,
          type ? len / Math.max(1, Math.round(len / 16)) : 22,
          type ? 13.36 : 25.6,
        );
        // Cast parapets on terraces. Vertical fins follow the scanned edge.
        if (levels.length && len > 1.4) {
          const angle = [0, Math.atan2(z - Z, X - x), 0];
          const midX = (X + x) / 2,
            midZ = (Z + z) / 2;
          box(
            0x9da39e,
            midX,
            base + top + 0.16,
            midZ,
            len,
            0.34,
            0.33,
            matte,
            angle,
          );
          if (bottom && top - bottom > 14 && len > 5) {
            const n = Math.ceil(len / 3.6);
            for (let j = 0; j < n; j++)
              box(
                0x94a2a7,
                x + ((X - x) * j) / n,
                base + (bottom + top) / 2,
                z + ((Z - z) * j) / n,
                0.13,
                top - bottom,
                0.39,
                matte,
                angle,
              );
            const step = kind === "Fairmont Pacific Rim" ? 3.22 : 3.49;
            for (let y = bottom + step; y < top - 0.45; y += step)
              box(
                0xa2afb3,
                midX,
                base + y,
                midZ,
                len,
                0.16,
                kind === "Fairmont Pacific Rim" && y > 66 ? 1.15 : 0.32,
                matte,
                angle,
              );
          }
        }
      }
      for (const f of T.ShapeUtils.triangulateShape(ring, []))
        for (const j of f) vertex(4, ring[j].x, top, ring[j].y, 0, 0);
    }
  }
  for (const { m, pos, uv, color } of cells.values()) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    materials[m].vertexColors = true;
    g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
    g.computeVertexNormals();
    scene.add(new T.Mesh(g, materials[m]));
  }
}
export function streetscape(scene, net) {
  const asphalt = new T.TextureLoader().load("/asphalt_02-color.jpg");
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  asphalt.colorSpace = T.SRGBColorSpace;
  const road = new T.MeshStandardMaterial({ map: asphalt, roughness: 0.76 });
  road.onBeforeCompile = (s) =>
    (s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      "#include <uv_vertex>\n vMapUv=uv*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz))/6.;",
    ));
  const land = new T.Mesh(
    new T.PlaneGeometry(10000, 10000, 650, 650),
    new T.MeshLambertMaterial({ color: 0x78736a }),
  );
  relief(land);
  land.rotation.x = -Math.PI / 2;
  land.position.y = -0.28;
  scene.add(land);
  const ocean = new T.Shape();
  for (let i = 0; i < data.water.length; i += 2)
    ocean[i ? "lineTo" : "moveTo"](data.water[i], -data.water[i + 1]);
  const water = new T.Mesh(
    new T.ShapeGeometry(ocean),
    new T.MeshStandardMaterial({
      color: 0x345562,
      metalness: 0.45,
      roughness: 0.34,
      side: T.DoubleSide,
    }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.24;
  scene.add(water);
  const stoneRoad = road.clone();
  stoneRoad.map = new T.TextureLoader().load("/cobblestone_floor_05-color.jpg");
  stoneRoad.map.colorSpace = T.SRGBColorSpace;
  stoneRoad.map.wrapT = stoneRoad.map.wrapS = T.RepeatWrapping;
  stoneRoad.onBeforeCompile = road.onBeforeCompile;
  buildings(scene, net);
  const shops = new T.Group();
  flush(shops);
  scene.add(shops);
  canopyStand(scene, survey.crowns, grade);
  const north = new T.Mesh(new T.PlaneGeometry(7000, 1173), water.material);
  north.rotation.x = -Math.PI / 2;
  north.position.set(0, -0.23, -3924);
  scene.add(north);
  const span = net.segments.find((l) => l.name === "Lions Gate Bridge");
  const steel = new T.Group();
  steel.userData.mapped = true;
  bridge(steel, 0);
  flush(steel);
  steel.rotation.y = Math.atan2(span.u, span.v);
  steel.position.set(span.x, 0, span.z);
  liftSteel(steel);
  const paving = pavement();
  for (const side of [-1, 1]) {
    paving.paint(
      span,
      0xb4afa5,
      side * 7.45,
      span.len / 2,
      0.09,
      2.92,
      0.012,
      span.len,
      stone,
    );
    for (let t = 1; t < span.len; t += 2) {
      const x = span.x + t * span.u - side * 6.08 * span.v,
        z = span.z + t * span.v + side * 6.08 * span.u;
      const q = new T.Quaternion().setFromEuler(
        new T.Euler(
          Math.atan((deck(t + 1) - deck(t - 1)) / 2),
          -span.a,
          0,
          "YXZ",
        ),
      );
      box(0x919490, x, deck(t) + 0.135, z, 0.33, 0.27, 2.04, matte, q);
      box(0x38564c, x, deck(t) + 0.52, z, 0.068, 0.64, 0.068);
      for (let h of [0.48, 0.82])
        box(0x44665d, x, deck(t) + h, z, 0.085, 0.073, 2.04, matte, q);
    }
    const x = span.x - side * 9.5 * span.v,
      z = span.z + side * 9.5 * span.u;
    for (let i = 0; i < 4; i++)
      box(
        0xaba59a,
        x,
        deck(0) + 1.1 + i * 2.2,
        z,
        3.4 - 0.18 * i,
        2.21,
        4.4 - 0.2 * i,
        stone,
        [0, -span.a, 0],
      );
    for (let j = -2; j <= 2; j++)
      box(
        0xbbb6a9,
        x + j * 0.5 * span.v,
        deck(0) + 5,
        z - j * 0.5 * span.u,
        0.23,
        8,
        4.22,
        stone,
        [0, -span.a, 0],
      );
  }
  for (let t = 2; t < span.len; t += 4) {
    for (const side of [-1, 1]) {
      const x = span.x + t * span.u - side * 8.95 * span.v,
        z = span.z + t * span.v + side * 8.95 * span.u;
      const angle = Math.atan((deck(t + 2) - deck(t - 2)) / 4);
      const q = new T.Quaternion().setFromEuler(
        new T.Euler(angle, -span.a, 0, "YXZ"),
      );
      box(0x465055, x, deck(t) + 0.31, z, 0.47, 0.62, 4.08, matte, q);
      for (const h of [0.9, 1.44])
        box(0x315d52, x, deck(t) + h, z, 0.11, 0.1, 4.09, matte, q);
      if (t > 890)
        for (const j of [-1, 0, 1])
          box(
            0x38665f,
            x + span.u * j,
            deck(t) + 1,
            z + span.v * j,
            0.07,
            0.9,
            0.07,
          );
    }
  }
  flush(scene);
  scene.add(steel);
  const detail = new T.Group();
  scene.add(detail);
  for (const l of net.segments) {
    const { x, z, u, v, len, w, a } = l;
    const q = [0, -a, 0];
    function strip(c, d, t, y, width, h, length, m = matte) {
      if (y < 0.1) return paving.paint(l, c, d, t, y, width, h, length, m);
      box(c, x + u * t - v * d, y, z + v * t + u * d, width, h, length, m, q);
    }
    const heritage = l.name === "Water Street";
    strip(
      0xbcb7ac,
      0,
      len / 2,
      -0.13,
      l === span ? 18 : 2 * w + 10,
      0.23,
      len + 3,
      stone,
    );
    strip(
      0x858382,
      0,
      len / 2,
      -0.038,
      w * 2,
      0.076,
      len + Math.min(w, 3),
      heritage ? stoneRoad : road,
    );
  }
  flush(scene);
  for (const l of net.segments) {
    const { x, z, u, v, w, len, a } = l;
    const q = [0, -a, 0],
      isBridge = l === span;
    function strip(c, d, t, y, width, h, length, m = matte) {
      if (y < 0.1) return paving.paint(l, c, d, t, y, width, h, length, m);
      box(c, x + u * t - v * d, y, z + v * t + u * d, width, h, length, m, q);
    }
    const from = Math.max(0, l.startTrim || 0),
      to = len - Math.max(0, l.endTrim || 0);
    for (const [cross, direction] of [
      [l.startCross, 1],
      [l.endCross, -1],
    ]) {
      if (!cross || z < -1250) continue;
      const t = direction === 1 ? from - 1.7 : to + 1.7;
      if (l.name === "Water Street" || cross.name === "Water Street") {
        for (let d = 1 - w; d < w; d += 1)
          strip(0xebe5d8, d, t, 0.023, 0.44, 0.015, 2.5);
      } else
        for (const gap of [-1.45, 1.45])
          strip(0xdad9d1, 0, t + gap, 0.02, 2 * w - 0.4, 0.012, 0.19);
      if (!l.oneway || direction === -1)
        strip(
          0xe2dfd8,
          l.oneway ? 0 : -direction * w * 0.5,
          t + direction * 2.4,
          0.02,
          l.oneway ? 2 * w - 0.4 : w - 0.2,
          0.015,
          0.34,
        );
    }
    if (to <= from) continue;
    const middle = (from + to) * 0.5,
      run = to - from;
    for (const side of [-1, 1]) {
      if (!isBridge) {
        strip(0xb5aca0, side * (w + 0.085), middle, 0.043, 0.17, 0.135, run);
        for (let t = from + 2; t < to; t += 2.4)
          strip(0x716961, side * (w + 1.6), t, -0.009, 2.9, 0.008, 0.026);
      }
      if (isBridge)
        for (let t = from + 2; t < to - 2; t += 7)
          for (const gap of [-0.12, 0.12])
            strip(0xf4c46c, side * 1.85 + gap, t, 0.011, 0.11, 0.018, 3.9);
      if (l.name === "Water Street") {
        for (let t = from + 6; t < to - 2; t += 22) {
          const d = side * (w + 0.55),
            X = x + u * t - v * d,
            Z = z + v * t + u * d;
          if (X > 650 && X < 990) baskets(X, Z);
          strip(0x162828, d, t, 1.86, 0.105, 3.8, 0.105);
          strip(0x182524, d, t, 0.41, 0.24, 0.82, 0.24);
          for (let j = 0; j < 5; j++) {
            const r = j === 4 ? 0 : 0.36,
              px = X + r * Math.sin(j * 1.571),
              pz = Z + r * Math.cos(j * 1.571);
            sphere(
              0xffe4ae,
              px,
              j === 4 ? 4.15 : 3.73,
              pz,
              0.36,
              0.4,
              0.36,
              lit,
            );
            box(
              0x22312f,
              (X + px) / 2,
              3.51,
              (Z + pz) / 2,
              Math.abs(X - px) + 0.085,
              0.068,
              Math.abs(Z - pz) + 0.085,
            );
          }
        }
        continue;
      }
      if (isBridge || l.name === "Stanley Park Causeway" || len < 30) continue;
      for (let t = from + 10; t < to - 3; t += 35) {
        const d = side * (w + 0.65);
        strip(0x384248, d, t, 3.8, 0.13, 7.6, 0.13);
        strip(0x33414a, d - 1.1 * side, t, 7.55, 2.35, 0.12, 0.14);
        strip(0xffdb9f, d - 2.1 * side, t, 7.41, 0.84, 0.15, 0.42, lit);
      }
    }
    if (!isBridge) {
      if (!l.oneway && l.lanes > 1 && !(l.lanes % 2))
        strip(0xd3a344, 0, middle, 0.013, 0.13, 0.016, run);
      for (let j = 1; j < l.lanes; j++) {
        if (!l.oneway && j === l.lanes / 2) continue;
        if (
          !l.oneway &&
          l.lanes % 2 &&
          (l.name === "Stanley Park Causeway" ||
            j === l.lanes - (l.forward || Math.ceil(l.lanes / 2)))
        ) {
          strip(
            0xd3a344,
            w * ((2 * j) / l.lanes - 1),
            middle,
            0.013,
            0.13,
            0.016,
            run,
          );
          continue;
        }
        for (let t = from + 2; t < to - 1; t += 8)
          strip(
            0xe6e3da,
            w * ((2 * j) / l.lanes - 1),
            t,
            0.012,
            0.115,
            0.014,
            2.6,
          );
      }
    }
  }
  // Jack Poole Plaza and the promenade east of the west building.
  const plaza = { x: 325, z: -568, u: Math.cos(0.394), v: Math.sin(0.394) };
  paving.paint(plaza, 0xb9b7ad, -27, 44, -0.045, 44, 0.01, 92, stone);
  for (let i = 0; i < 16; i++) {
    const t = 12 + 4.4 * i;
    const x = plaza.x + t * plaza.u + 5.35 * plaza.v,
      z = plaza.z + t * plaza.v - 5.35 * plaza.u;
    box(0x39474c, x, 0.46, z, 0.21, 0.94, 0.21);
    box(0xdfd8bf, x, 0.81, z, 0.22, 0.075, 0.22);
    if (i % 3 === 0) {
      const X = x + 5 * plaza.v,
        Z = z - 5 * plaza.u;
      box(0xaaa9a3, X, 0.29, Z, 2.65, 0.64, 2.65, matte, [0, -0.394, 0]);
      box(0x434b32, X, 0.65, Z, 2.45, 0.11, 2.45, matte, [0, -0.394, 0]);
      tree(X, Z, 6 + i * 0.11);
    }
  }
  const flags = flagMaterial();
  for (let i = 0; i < 5; i++) {
    const x = 334 + i * 4.6,
      z = -578 + i * 1.94;
    const flag = new T.Mesh(flags.cloth, flags.material);
    flag.rotation.y = 1.18;
    flag.position.set(
      x + 1.105 * Math.cos(1.18),
      grade(x, z) + 9.35,
      z - 1.105 * Math.sin(1.18),
    );
    scene.add(flag);
    box(0xd1d7d8, x, 5, z, 0.104, 10, 0.104);
  }
  corner();
  patio();
  westEntry();
  for (const [x, z] of [
    [794, -146.3],
    [786, -158.9],
    [777, -151.6],
    [799, -154.5],
    [828, -146.7],
    [311, -565],
    [304, -573],
    [340, -554],
  ])
    tree(x, z, 8.3 + rand() * 2.4);
  paving.flush(scene);
  streetSigns(net);
  flush(detail);
  for (let i = 0; i < data.trees.length; i += 2) {
    const x = data.trees[i],
      z = data.trees[i + 1],
      l = net.nearest(x, z);
    if (l && l.d > l.w + 0.5 && l.d < l.w + 8) tree(x, z, 6 + 5 * rand());
  }
  for (const l of net.segments)
    if (l.name === "Stanley Park Causeway")
      for (let t = 0; t < l.len; t += 6) {
        for (const side of [-1, 1]) {
          const d = (11 + rand() * 17) * side;
          tree(
            l.x + t * l.u - l.v * d,
            l.z + t * l.v + l.u * d,
            12 + rand() * 18,
          );
        }
      }
  flush(detail);
  liftInstances(detail);
  for (const mesh of detail.children) mesh.computeBoundingSphere();
  scene.userData.cullStreetDetail = (o) => {
    flags.time.value = performance.now() / 1000;
    for (const mesh of detail.children) {
      const b = mesh.boundingSphere;
      mesh.visible =
        (b.center.x - o.x) ** 2 + (b.center.z - o.z) ** 2 <
        (b.radius + 195) ** 2;
    }
  };
}
