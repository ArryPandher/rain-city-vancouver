import grid from "./elevation.json" with { type: "json" };
import * as T from "three";
import { grade, terrain, deck } from "./grades.js";
// Keep individual street props vertical. Drape continuous road surfaces over
// the same height field sampled by the suspension, camera and walkers.
export function liftInstances(group) {
  const m = new T.Matrix4();
  for (const mesh of group.children) {
    if (!mesh.isInstancedMesh) continue;
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, m);
      const e = m.elements;
      e[13] += grade(e[12], e[14]);
      mesh.setMatrixAt(i, m);
    }
    mesh.boundingSphere = null;
  }
}
export function liftSteel(group) {
  const m = new T.Matrix4(),
    scale = 472 / 290;
  group.scale.set(1, 1.04, scale);
  group.translateZ(187 - 155 * scale);
  const height = (z) => deck(187 + (z - 155) * scale) / group.scale.y;
  for (const mesh of group.children) {
    if (mesh.isInstancedMesh) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m);
        const e = m.elements;
        e[13] += height(e[14]);
        mesh.setMatrixAt(i, m);
      }
    } else mesh.position.y += height(mesh.position.z);
  }
}
// A separate subdivided terrain mesh allows the water to stay level.
export function relief(land) {
  const g = land.geometry,
    p = g.attributes.position,
    mask = atob(grid.ocean);
  const colors = new Float32Array(p.count * 3).fill(1);
  land.material.vertexColors = true;
  g.setAttribute("color", new T.BufferAttribute(colors, 3));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = -p.getY(i);
    if (z < -1510 && x < -660 && x > -2490) {
      const s = 0.78 + 0.22 * Math.sin(x * 42 + z * 17);
      colors.set([0.14 * s, 0.37 * s, 0.18 * s], i * 3);
    }
    p.setZ(
      i,
      mask.charCodeAt(i >> 3) & (128 >> (i % 8)) || z < -3420
        ? -6
        : terrain(x, z) - 0.35,
    );
  }
  g.computeVertexNormals();
}
export function pavement() {
  const tiles = new Map();
  const materials = new Map();
  function paint(l, c, d, t, y, width, height, length, material) {
    const { x, z, u, v } = l;
    const X = x + u * t - v * d,
      Z = z + v * t + u * d;
    const id =
      Math.floor(X / 200) +
      Math.floor(Z / 200) * 100 +
      100000 * (material?.id ?? 0);
    if (!tiles.has(id))
      tiles.set(id, { positions: [], colors: [], uv: [], index: [], material });
    const b = tiles.get(id),
      color = new T.Color(c);
    const nw = Math.max(1, Math.ceil(width / 2.5)),
      nl = Math.max(1, Math.ceil(length / 2.5));
    const base = b.positions.length / 3;
    for (let i = 0; i <= nl; i++)
      for (let j = 0; j <= nw; j++) {
        const a = length * (i / nl - 0.5),
          r = width * (j / nw - 0.5),
          px = X + a * u - r * v,
          pz = Z + a * v + r * u;
        b.positions.push(px, grade(px, pz) + y + height / 2, pz);
        b.uv.push(px / 4, pz / 4);
        b.colors.push(color.r, color.g, color.b);
        if (i < nl && j < nw) {
          const k = base + i * (nw + 1) + j;
          b.index.push(k, k + 1, k + nw + 1, k + 1, k + nw + 2, k + nw + 1);
        }
      }
  }
  function flush(root) {
    for (const { positions, colors, uv, index, material } of tiles.values()) {
      const g = new T.BufferGeometry();
      for (const [name, a, size] of [
        ["position", positions, 3],
        ["color", colors, 3],
        ["uv", uv, 2],
      ])
        g.setAttribute(name, new T.Float32BufferAttribute(a, size));
      g.setIndex(index);
      g.computeVertexNormals();
      if (!materials.has(material)) {
        const m = new T.MeshStandardMaterial({
          map: material?.map ?? null,
          vertexColors: true,
          roughness: 0.83,
          side: T.DoubleSide,
        });
        materials.set(material, m);
      }
      const mesh = new T.Mesh(g, materials.get(material));
      mesh.userData.pavement = true;
      root.add(mesh);
    }
    tiles.clear();
  }
  return { paint, flush };
}
