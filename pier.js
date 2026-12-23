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
      for (let i = 0; i < 12; i++)
        box(
          i < 3 || i >= 9 || i === 6 ? 0xcd1f27 : white,
          x - 0.08 - i * 0.145,
          14.36 - 0.088 * Math.sin(i * 0.7),
          -3.2 + 0.13 * Math.sin(i * 0.9),
          0.16,
          0.91,
          0.046,
        );
    }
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
}

// A harbour launch riding at anchor. The water pass renders its reflection.
export function launch(scene) {
  const boat = new T.Group(),
    blue = 0x1d3443,
    cream = 0xf1ebe1,
    seal = 0x17252e;
  const path = new T.Shape();
  path.moveTo(-3.3, -1.16);
  path.lineTo(1.22, -1.16);
  path.quadraticCurveTo(3.1, -1, 4, 0.0);
  path.quadraticCurveTo(3.1, 1, 1.22, 1.16);
  path.lineTo(-3.3, 1.16);
  path.closePath();
  for (let [y, h, color] of [
    [0.56, 0.92, blue],
    [0.63, 0.075, cream],
    [0.74, 0.112, seal],
    [0.79, 0.06, cream],
  ]) {
    const g = new T.ExtrudeGeometry(path, {
      depth: h,
      bevelSize: 0.04,
      bevelThickness: 0.02,
    });
    const hull = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.34 }),
    );
    hull.rotation.x = pi / 2;
    hull.position.y = y;
    boat.add(hull);
  }
  box(cream, 0.45, 1.05, 0, 3.66, 0.59, 1.86);
  box(blue, 0.45, 1.8, 0, 3.53, 1.03, 1.75);
  box(cream, 0.45, 2.35, 0, 3.96, 0.14, 2.03);
  box(0xc6582a, 0.45, 2.44, 0, 4, 0.065, 2.08);
  box(cream, -0.24, 2.64, 0, 0.96, 0.34, 1.29);
  for (let s of [-1, 1]) {
    for (let x = -1.34; x <= 2.3; x += 0.89)
      box(cream, x, 1.81, s * 0.897, 0.079, 1.01, 0.08);
    for (let x = -3.16; x <= 2.54; x += 0.85)
      beam(cream, [x, 0.8, s * 1.078], [x, 1.28, s * 1.078], 0.034);
    beam(cream, [-3.16, 1.28, s * 1.078], [2.4, 1.28, s * 1.078], 0.042);
    for (let x of [-2.62, -1.55, 1.97]) {
      beam(cream, [x, 1.28, s * 1.06], [x, 0.7, s * 1.22], 0.032);
      sphere(cream, x, 0.54, s * 1.23, 0.169, 0.52, 0.176);
    }
    const life = new T.TorusGeometry(0.238, 0.066, 10, 28);
    if (s < 0)
      add(life, bulbMaterial, 0xe85219, -1.87, 1.18, s * 1.12, 1, 1, 1);
  }
  beam(cream, [0.94, 2.49, 0], [0.94, 4.23, 0], 0.076);
  beam(blue, [-1, 2.48, 0], [-1.4, 4.68, 0], 0.03);
  box(cream, 0.94, 3.27, 0, 0.16, 0.088, 1.32);
  sphere(0xffedbe, 0.94, 4.27, 0, 0.11, 0.135, 0.11, bulbMaterial);
  flush(boat);
  boat.position.set(-191.4, 0, 34.8);
  scene.add(boat);
  return (t) => {
    boat.position.y = 0.055 * Math.sin(t * 1.4);
    boat.rotation.set(
      0.032 * Math.sin(t * 1.67),
      -0.14 + 0.041 * Math.sin(t * 0.46),
      0.016 * Math.sin(t * 1.31),
    );
  };
}
const bulbMaterial = new T.MeshBasicMaterial();
