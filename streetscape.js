import * as T from "three";
import { data } from "./network.js";
import { interiors, placards } from "./gastown.js";
import { box, add, matte, lit, rand, flush, sphere } from "./geometry.js";
import { bridge } from "./city.js";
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
    if (id % 3 === 1) {
      panel(0x2a3934, 2.84, 0.85, w - 0.25, 0.15, 1.75, offset);
      panel(0xffcb88, 2.74, 1.67, w - 0.35, 0.034, 0.06, offset, lit);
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
  function vertex(m, x, y, z, u, v) {
    const id = cell * 10 + m;
    if (!cells.has(id)) cells.set(id, { m, pos: [], uv: [] });
    const b = cells.get(id);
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
  for (const { m, pos, uv } of cells.values()) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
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
  for (const l of net.segments) {
    const { x, z, u, v, len, w, a } = l;
    const q = [0, -a, 0];
    function strip(c, d, t, y, width, h, length, m = matte) {
      box(c, x + u * t - v * d, y, z + v * t + u * d, width, h, length, m, q);
    }
    strip(0xbcb7ac, 0, len / 2, -0.125, 2 * w + 6, 0.22, len + 6, stone);
    strip(
      0x858382,
      0,
      len / 2,
      -0.038,
      w * 2,
      0.076,
      len + Math.min(w, 3),
      road,
    );
    if (len < 12) continue;
    if (len > 75 && z > -1250) {
      for (const t of [9, len - 9]) {
        const crossing = net.segments.some(
          (b) =>
            b !== l &&
            Math.abs(u * b.v - v * b.u) > 0.55 &&
            Math.hypot(b.x - x - u * t, b.z - z - v * t) < 13,
        );
        if (crossing)
          for (let d = 1 - w; d < w; d += 1)
            strip(0xd7d3c9, d, t, 0.024, 0.44, 0.016, 2.4);
      }
    }
    const isBridge = l === span;
    for (const side of [-1, 1]) {
      strip(0xd2cbc0, side * (w - 0.27), len / 2, 0.007, 0.11, 0.013, len - 9);
      if (isBridge)
        strip(0xf4c46c, side * 1.85, len / 2, 0.011, 0.11, 0.018, len);
      if (w >= 5.8 && !isBridge)
        for (let i = 12; i < len - 10; i += 9)
          strip(0xeae0ca, side * w * 0.5, i, 0.012, 0.12, 0.014, 3.2);
      if (isBridge || len < 40) continue;
      for (let t = 16; t < len - 12; t += 35) {
        const d = (w + 0.77) * side;
        strip(0x384248, d, t, 3.8, 0.14, 7.6, 0.14);
        strip(0x33414a, d - 1.1 * side, t, 7.55, 2.35, 0.12, 0.14);
        strip(0xffdb9f, d - 2.1 * side, t, 7.41, 0.84, 0.15, 0.42, lit);
      }
    }
    if (!isBridge && w > 3.5)
      strip(0xe9b64e, 0, len / 2, 0.009, 0.115, 0.014, len - 11);
  }
  function tree(x, z, h) {
    box(0x564333, x, h * 0.28, z, 0.29, h * 0.56, 0.29);
    sphere(
      rand() > 0.8 ? 0x868446 : 0x364d2d,
      x,
      h * 0.78,
      z,
      h * 0.57,
      h * 0.7,
      h * 0.57,
    );
  }
  for (let i = 0; i < data.trees.length; i += 2) {
    const x = data.trees[i],
      z = data.trees[i + 1],
      l = net.nearest(x, z);
    if (l && l.d > l.w + 1.7 && l.d < l.w + 7) tree(x, z, 5 + 5 * rand());
  }
  for (const l of net.segments)
    if (l.name === "Stanley Park Causeway")
      for (let t = 0; t < l.len; t += 3) {
        for (const side of [-1, 1]) {
          const d = (11 + rand() * 17) * side;
          tree(
            l.x + t * l.u - l.v * d,
            l.z + t * l.v + l.u * d,
            12 + rand() * 18,
          );
        }
      }
  flush(scene);
}
