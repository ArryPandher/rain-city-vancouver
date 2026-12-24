import * as T from "three";
import { data } from "./network.js";
import { interiors, placards } from "./gastown.js";
import { box, add, matte, lit, rand, flush, sphere } from "./geometry.js";
import { streetSigns } from "./streetsigns.js";
import { bridge, tree } from "./city.js";
import { surface, stone } from "./surfaces.js";

const glass = new T.PlaneGeometry();
function frontage(net, x, z, X, Z, h) {
  const dx = X - x,
    dz = Z - z,
    len = Math.hypot(dx, dz);
  if (len < 5) return;
  const mx = (x + X) / 2,
    mz = (z + Z) / 2,
    l = net.nearest(mx, mz);
  if (!l || l.d > l.w + 12 || l.d < l.w) return;
  const u = dx / len,
    v = dz / len;
  const dir = (l.x - mx) * -v + (l.z - mz) * u > 0 ? 1 : -1;
  const rot = [0, Math.atan2(-dir * v, dir * u), 0];
  const panel = (c, y, d, w, height, depth, t = 0, m = matte, g = null) => {
    const a = mx + u * t - v * dir * d,
      b = mz + v * t + u * dir * d;
    if (g) add(g, m, c, a, y, b, w, height, depth, rot);
    else box(c, a, y, b, w, height, depth, m, rot);
  };
  panel(0x86796b, 3.61, 0.1, len, 0.23, 0.42);
  panel(0x958777, h, 0.05, len, 0.28, 0.35);
  const count = Math.max(1, Math.round(len / 10));
  const w = len / count;
  for (let i = 0; i < count; i++) {
    const offset = -len / 2 + (i + 0.5) * w,
      id = Math.floor(rand() * 12);
    panel(
      0xffffff,
      1.62,
      0.08,
      w - 0.32,
      2.63,
      5,
      offset,
      interiors[id % 2],
      glass,
    );
    panel(0xffffff, 3.22, 0.12, w - 0.4, 0.56, 1, offset, placards[id], glass);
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
    if (id % 3 === 1 || (l.name === "Water Street" && id % 2 === 0)) {
      const paint = [0x213d37, 0x762e2a, 0x253246, 0x3b3034][id % 4];
      panel(paint, 2.84, 0.85, w - 0.25, 0.15, 1.75, offset);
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
    new T.MeshLambertMaterial({ color: 0x645c55, side: T.DoubleSide }),
  );
  const cells = new Map();
  const tint = new T.Color();
  function vertex(m, x, y, z, u, v) {
    const id = cell * 10 + m;
    if (!cells.has(id)) cells.set(id, { m, pos: [], uv: [], color: [] });
    const b = cells.get(id);
    b.color.push(tint.r, tint.g, tint.b);
    b.pos.push(x, y, z);
    b.uv.push(u, v);
  }
  let cell;
  for (const [h, p] of data.buildings) {
    const ring = [];
    cell = 100 * Math.floor(p[0] / 300) + Math.floor(p[1] / 300);
    const type =
      h > 24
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
      wall(3, -0.4, 3.65, 3, 3.87);
      if (x > 160 && x < 1080 && z < 0 && z > -760)
        frontage(net, x, z, X, Z, h);
      wall(type, 3.65, h, type ? 19 : 22, type ? 14 : 25.6);
    }
    for (const f of T.ShapeUtils.triangulateShape(ring, []))
      for (const j of f) vertex(4, ring[j].x, h, ring[j].y, 0, 0);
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
    new T.PlaneGeometry(11000, 11000),
    new T.MeshLambertMaterial({ color: 0x78736a }),
  );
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
  flush(scene);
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
  steel.scale.set(1, 1.35, span.len / 574);
  steel.translateZ(-13 * steel.scale.z);
  scene.add(steel);
  const detail = new T.Group();
  scene.add(detail);
  for (const l of net.segments) {
    const { x, z, u, v, len, w, a } = l;
    const q = [0, -a, 0];
    function strip(c, d, t, y, width, h, length, m = matte) {
      box(c, x + u * t - v * d, y, z + v * t + u * d, width, h, length, m, q);
    }
    const heritage = l.name === "Water Street";
    strip(0xbcb7ac, 0, len / 2, -0.13, 2 * w + 10, 0.23, len + 3, stone);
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
        strip(0xf4c46c, side * 1.85, middle, 0.011, 0.11, 0.018, run);
      if (l.name === "Water Street") {
        for (let t = from + 6; t < to - 2; t += 22) {
          const d = side * (w + 0.55),
            X = x + u * t - v * d,
            Z = z + v * t + u * d;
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
  for (const mesh of detail.children) mesh.computeBoundingSphere();
  scene.userData.cullStreetDetail = (o) => {
    for (const mesh of detail.children) {
      const b = mesh.boundingSphere;
      mesh.visible =
        (b.center.x - o.x) ** 2 + (b.center.z - o.z) ** 2 <
        (b.radius + 195) ** 2;
    }
  };
}
