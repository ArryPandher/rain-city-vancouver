import { breeze } from "./breeze.js";
import * as T from "three";
import { add, box, beam, flush, sphere, texture, pi } from "./geometry.js";
import { mineral } from "./surfaces.js";

// Extract the outside hems from the triangulated sail cloth in model space.
// Adjacent panels can have split normals, so key on position instead of index.
export function hems(mesh) {
  const g = mesh.geometry,
    p = g.attributes.position,
    edges = new Map();
  const keys = Array.from({ length: p.count }, (_, i) =>
    [p.getX(i), p.getY(i), p.getZ(i)].join(","),
  );
  for (let i = 0; i < g.index.count; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = g.index.getX(i + j),
        b = g.index.getX(i + ((j + 1) % 3));
      const key =
        keys[a] < keys[b] ? keys[a] + "/" + keys[b] : keys[b] + "/" + keys[a];
      if (edges.has(key)) edges.delete(key);
      else edges.set(key, [a, b]);
    }
  const point = (i) =>
    new T.Vector3()
      .fromBufferAttribute(p, i)
      .applyMatrix4(mesh.matrixWorld)
      .toArray();
  for (const [a, b] of edges.values())
    beam(0x968882, point(a), point(b), 0.094);
  const uv = [];
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = point(i);
    uv.push((x * 0.879 - z * 0.477) / 1.45, y / 2);
  }
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  const cloth = texture(256, 256, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#c3bcb2";
    c.fillRect(0, 0, 5, 256);
    for (let j = 0; j < 256; j += 8) {
      c.fillStyle = "#dfdcd9";
      c.fillRect(0, j, 10, 2);
    }
  });
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping;
  mesh.material.map = cloth;
}
export function terrace(scene, maple) {
  flush(scene);
  const deck = new T.Group();
  deck.position.set(-112.6, 0, 58);
  deck.rotation.y = 0.498;
  const white = 0xe9e5e1,
    slate = 0x273237;
  const glass = new T.MeshStandardMaterial({
    metalness: 0.79,
    roughness: 0.105,
    envMapIntensity: 0.77,
  });
  const bulbs = new T.MeshBasicMaterial({ color: new T.Color(3, 2.3, 1.6) });
  for (let level of [1.45, 5.15, 10.1]) {
    const depth = level < 2 ? 14 : level < 6 ? 9 : 5;
    box(
      0xbdb7ad,
      -61,
      level - 0.38,
      -depth * 0.47,
      122,
      0.64,
      depth + 1,
      mineral,
    );
    box(white, -61, level - 0.11, -depth, 122, 0.32, 0.28);
    for (let i = 0; i <= 122; i += 2) {
      box(slate, -i, level + 0.53, -depth + 0.21, 0.046, 1.08, 0.056);
      for (let y of [0.26, 0.58, 1.05])
        box(slate, -i, level + y, -depth + 0.21, 2, 0.046, 0.056);
    }
  }
  for (let i = 0; i < 61; i++) {
    const x = -1 - i * 2,
      h = Math.sin(i * 12.965) * 0.5 + 0.5;
    for (let y of [3.1, 7.5]) {
      box(
        new T.Color(0.065 + h * 0.062, 0.128 + h * 0.076, 0.164 + h * 0.084),
        x,
        y,
        -1.28,
        1.96,
        4.22,
        0.21,
        glass,
      );
      box(slate, x - 1, y, -1.46, 0.078, 4.26, 0.27);
      if (h > 0.68) box(0xffd093, x, y + 1.13, -1.41, 1.65, 0.055, 0.05, bulbs);
    }
    box(white, x, 11.44, -1.62, 1.974, 1.92, 0.34);
    if (i % 20 < 7)
      for (let j = 0; j < 6; j++)
        box(0x727270, x, 11 + j * 0.157, -1.82, 2, 0.083, 0.12);
    if (i % 4 === 1) {
      box(white, x, 5.63, -4, 0.55, 9, 0.55);
      beam(white, [x, 7.8, -4], [x, 10, -2], 0.22);
      box(0xffc888, x, 4.71, -7, 3, 0.084, 0.32, bulbs);
    }
  }
  for (let x of [-17, -47, -88]) {
    for (let i = 0; i < 24; i++) {
      const y = 1.52 + 0.156 * i,
        X = x - i * 0.345;
      box(0xbeb7a3, X, y, -10.84, 0.35, 0.21, 3.35);
      for (let z of [-12.57, -9.17])
        if (i % 3 === 0) box(slate, X, y + 0.53, z, 0.06, 1.1, 0.06);
    }
    for (let z of [-12.57, -9.17])
      beam(slate, [x, 2.59, z], [x - 8.27, 6.34, z], 0.083);
  }
  for (let x of [-9, -14, -37, -42, -62, -68, -77, -99, -104, -109]) {
    box(0x878788, x, 5.54, -7.5, 3, 0.8, 1.9, mineral);
    const tree = maple.scene.clone();
    tree.position.set(x, 5.91, -7.5);
    tree.scale.setScalar(0.72);
    tree.rotation.y = x;
    deck.add(tree);
  }
  for (let x = -4; x > -121; x -= 4) {
    beam(slate, [x, -0.5, -12.7], [x, 1.4, -12.7], 0.78);
    if (x % 12 === 0) {
      beam(white, [x, 10, -3.2], [x, 15, -3.2], 0.087);
    }
  }
  // A cafe on the raised deck with shaded tables and a line of warm pendants.
  const awning = new T.ConeGeometry(1.87, 0.56, 10);
  const fabric = new T.MeshStandardMaterial({
    roughness: 0.9,
    side: T.DoubleSide,
  });
  const stool = new T.CylinderGeometry(0.32, 0.32, 0.097, 14);
  const top = new T.CylinderGeometry(0.68, 0.68, 0.084, 24);
  for (let x of [-23, -27, -31, -51, -55, -84, -92, -96]) {
    const z = -6.6;
    beam(slate, [x, 5.15, z], [x, 8.21, z], 0.063);
    add(awning, fabric, x < -61 ? 0x36515b : 0xbd6946, x, 7.83, z, 1, 1, 1);
    add(top, fabric, 0xac8966, x, 5.96, z, 1, 1, 1);
    for (let side of [-1, 1]) {
      const X = x + side * 0.93;
      add(stool, fabric, 0x927353, X, 5.64, z, 1, 1, 1);
      beam(slate, [X, 5.15, z], [X, 5.61, z], 0.085);
      box(slate, X + side * 0.23, 5.91, z, 0.09, 0.47, 0.47);
    }
  }
  for (let x = -120; x < 0; x += 3) {
    beam(slate, [x, 9.03, -4.53], [x, 9.81, -4.53], 0.04);
    sphere(0xffc984, x, 8.95, -4.53, 0.192, 0.212, 0.192, bulbs);
  }
  flush(deck);
  scene.add(deck);
  for (let [x, z] of [
    [-153.4, 87],
    [-165, 93.7],
    [-178.3, 100.4],
    [-190.1, 107.2],
    [-202.1, 113.6],
  ]) {
    for (let s of [-1, 1]) {
      const anchor = [x + 5.5 * s - 5.6, 12.5, z - 3 * s - 10.4];
      beam(0x85766e, [x, 33.42, z], anchor, 0.081);
      beam(white, [x, 33.42, z], [anchor[0] + 0.27, 12.5, anchor[2]], 0.063);
    }
    sphere(0xfbf7f2, x, 33.47, z, 0.24, 0.24, 0.24);
  }
  flush(scene);
  return breeze(scene, deck);
}
