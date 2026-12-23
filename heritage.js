import * as T from "three";
import {
  add,
  box,
  beam,
  flush,
  sphere,
  texture,
  pi,
  flare,
  contact,
} from "./geometry.js";
import { surface, stone } from "./surfaces.js";
const gilt = 0xdeab64,
  iron = 0x392b23;
const bronze = new T.MeshStandardMaterial({
  metalness: 0.76,
  roughness: 0.32,
  map: surface("patina-color"),
});
const brass = new T.MeshStandardMaterial({ metalness: 0.7, roughness: 0.27 });
const lamp = new T.MeshBasicMaterial({ color: new T.Color(6, 3.55, 1.38) });
const ring = new T.TorusGeometry(1, 0.062, 8, 60);
const hoop = (x, y, z, r, c = gilt) => add(ring, brass, c, x, y, z, r, r, r);

function pavement(scene) {
  const pavers = texture(1024, 1024, (c) => {
    c.fillStyle = "#393431";
    c.fillRect(0, 0, 1024, 1024);
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 8; i++) {
        const x = 128 * i + (j % 2) * 64,
          y = 64 * j;
        const a = Math.sin(j * 85 + ((i + 8) % 8) * 344);
        c.fillStyle = "hsl(" + (14 + a * 5) + " 29% " + (40 + a * 8) + "%)";
        c.beginPath();
        c.roundRect(x + 2, y + 2, 124, 60, 5);
        c.fill();
        c.fillStyle = "#ffdbc230";
        c.fillRect(x + 6, y + 2, 116, 2);
      }
  });
  pavers.wrapS = pavers.wrapT = T.RepeatWrapping;
  pavers.repeat.set(48, 3);
  const grime = surface("aggregate");
  grime.repeat.set(33, 2);
  const m = new T.MeshStandardMaterial({
    map: pavers,
    bumpMap: pavers,
    bumpScale: 0.016,
    roughnessMap: grime,
    roughness: 0.93,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      "#include <roughnessmap_fragment>\ndiffuseColor.rgb*=.45+texture2D(roughnessMap,vRoughnessMapUv).g*3.;",
    );
  };
  for (let x of [150, 250, 350])
    for (let z of [-87.5, -112.5]) {
      const mesh = new T.Mesh(new T.PlaneGeometry(79.7, 4.97), m);
      mesh.rotation.x = -pi / 2;
      mesh.position.set(x, 0.141, z);
      scene.add(mesh);
    }
  for (let i = 0; i < 40; i++) {
    const a = (i * pi) / 20,
      r = 1.55;
    box(
      0x877970,
      219 + r * Math.cos(a),
      0.16,
      -88.1 + r * Math.sin(a),
      0.21,
      0.032,
      0.231,
      stone,
      [0, -a, 0],
    );
  }
  contact(219, 0.145, -88.1, 5.8, 5.8);
}
function gear(r) {
  const wheel = new T.Group();
  hoop(0, 0, 0, r);
  hoop(0, 0, 0, r * 0.26);
  for (let i = 0; i < 30; i++) {
    const a = (i * pi) / 15;
    box(
      gilt,
      r * 1.05 * Math.cos(a),
      r * 1.05 * Math.sin(a),
      0,
      0.017,
      0.009,
      0.017,
      brass,
      [0, 0, a],
    );
    if (i % 5 === 0)
      beam(
        gilt,
        [0, 0, 0],
        [r * Math.sin(a), r * Math.cos(a), 0],
        0.009,
        brass,
      );
  }
  sphere(iron, 0, 0, 0.017, 0.026, 0.026, 0.022, brass);
  flush(wheel);
  return wheel;
}
export function heritage(scene) {
  // Whistle collars, corner flutes and crown seams.
  for (let i = 0; i < 4; i++) {
    const a = 0.28 + (i * pi) / 2,
      dx = Math.sin(a),
      dz = Math.cos(a);
    const x = 219 + 0.397 * (dx + dz),
      z = -88.1 + 0.397 * (dz - dx);
    beam(gilt, [x, 4.39, z], [x, 4.78, z], 0.051, brass);
    beam(iron, [x, 4.73, z], [x, 4.88, z], 0.063, bronze);
    for (let y of [4.45, 4.68, 4.74, 4.87])
      sphere(gilt, x, y, z, 0.081, 0.028, 0.081, brass);
    beam(
      gilt,
      [x, 4.405, z],
      [219 + 0.11 * (dx + dz), 4.885, -88.1 + 0.11 * (dz - dx)],
      0.023,
      brass,
    );
  }
  for (let y of [4.95, 5.04, 5.2, 5.28])
    sphere(gilt, 219, y, -88.1, 0.162, 0.038, 0.162, brass);
  pavement(scene);
  flush(scene);
  const side = new T.Group();
  box(iron, 0, 2.21, 0.329, 0.66, 1.91, 0.05, bronze);
  box(0x120f11, 0, 2.21, 0.361, 0.45, 1.69, 0.018);
  for (let s of [-1, 1]) {
    const x = 0.292 * s;
    beam(gilt, [x, 1.27, 0.36], [x, 3.23, 0.36], 0.073, brass);
    for (let y of [1.32, 1.39, 1.45, 2.97, 3.04, 3.1, 3.17]) {
      sphere(gilt, x, y, 0.36, 0.125, 0.062, 0.125, brass);
    }
    for (let u of [0.229, 0.346])
      box(gilt, s * u, 2.21, 0.377, 0.014, 1.8, 0.021, brass);
    beam(gilt, [s * 0.161, 1.5, 0.402], [s * 0.161, 2.91, 0.402], 0.01, brass);
    for (let j = 0; j < 53; j++)
      sphere(
        gilt,
        s * 0.161,
        1.5 + 0.026 * j,
        0.403,
        0.014,
        0.019,
        0.015,
        brass,
      );
    box(gilt, s * 0.16, s > 0 ? 1.86 : 2.32, 0.403, 0.05, 0.22, 0.053, brass);
    for (let b of [-1, 1]) {
      const y = 3.834 + b * 0.292;
      for (let i = 0; i < 6; i++) {
        const a = (i * pi) / 3;
        sphere(
          0xffedbe,
          s * 0.29 + 0.038 * Math.cos(a),
          y + 0.038 * Math.sin(a),
          0.477,
          0.05,
          0.049,
          0.022,
          brass,
        );
      }
      sphere(gilt, s * 0.29, y, 0.494, 0.042, 0.042, 0.033, brass);
    }
  }
  for (let [y, w, d] of [
    [0.29, 1.01, 0.504],
    [0.41, 0.96, 0.48],
    [1.16, 0.96, 0.48],
    [1.24, 0.93, 0.46],
    [1.31, 0.84, 0.42],
    [3.16, 0.84, 0.42],
    [3.23, 0.94, 0.47],
    [3.32, 1, 0.5],
    [4.26, 1.02, 0.51],
    [4.34, 1.09, 0.544],
  ]) {
    box(iron, 0, y, d, w, 0.077, 0.062, bronze);
    box(gilt, 0, y + 0.04, d + 0.027, w, 0.017, 0.019, brass);
    for (let j = -5; j <= 5; j++)
      sphere(gilt, (j * w) / 12, y, d + 0.037, 0.023, 0.024, 0.018, brass);
  }
  // Turned corner posts, cast leaf sprays and aged edging around each face.
  for (const side of [-1, 1]) {
    const x = 0.398 * side;
    beam(gilt, [x, 3.38, 0.414], [x, 4.285, 0.414], 0.056, brass);
    for (const y of [3.405, 3.456, 4.186, 4.245])
      sphere(gilt, x, y, 0.414, 0.085, 0.062, 0.085, brass);
    for (let b of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const a = 0.24 + i * 0.106;
        const u = side * 0.362 * Math.cos(a),
          v = b * 0.362 * Math.sin(a);
        sphere(0x497557, u, 3.834 + v, 0.468, 0.044, 0.078, 0.024, bronze);
        sphere(0x497557, v, 3.834 + u, 0.467, 0.078, 0.044, 0.024, bronze);
      }
  }
  hoop(0, 3.834, 0.46, 0.301);
  hoop(0, 3.834, 0.453, 0.331, iron);
  for (let i = 0; i < 48; i++)
    sphere(
      gilt,
      0.327 * Math.cos((i * pi) / 24),
      3.834 + 0.327 * Math.sin((i * pi) / 24),
      0.478,
      0.017,
      0.018,
      0.018,
      brass,
    );
  box(0xffcd81, 0, 3.05, 0.407, 0.34, 0.024, 0.027, lamp);
  flush(side);
  const glass = new T.Mesh(
    new T.PlaneGeometry(0.444, 1.62),
    new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.19,
      metalness: 0.91,
      roughness: 0.07,
      depthWrite: false,
    }),
  );
  glass.position.set(0, 2.21, 0.453);
  side.add(glass);
  const pendulum = new T.Group();
  beam(gilt, [0, 0, 0], [0, -0.84, 0], 0.017, brass);
  sphere(gilt, 0, -0.84, 0, 0.229, 0.229, 0.048, brass);
  hoop(0, -0.84, 0.026, 0.084, iron);
  flush(pendulum);
  const wheels = [gear(0.101), gear(0.076)],
    parts = [];
  for (let i = 0; i < 4; i++) {
    const face = side.clone();
    face.rotation.y = 0.28 + (i * pi) / 2;
    face.position.set(219, 0, -88.1);
    const [a, b, c] = [pendulum, ...wheels].map((o) => o.clone());
    a.position.set(0, 2.55, 0.399);
    b.position.set(-0.071, 2.67, 0.416);
    c.position.set(0.078, 2.8, 0.414);
    face.add(a, b, c);
    scene.add(face);
    parts.push([a, b, c]);
  }
  for (let [x, y, z, intensity, dist] of [
    [217.4, 3, -89.45, 6, 5],
    [219, 2.55, -86.56, 8, 6],
    [224, 2.21, -86.12, 29, 8],
    [231, 4, -89.6, 24, 10],
  ]) {
    const light = new T.PointLight(0xffb569, intensity, dist);
    light.position.set(x, y, z);
    scene.add(light);
  }
  for (let j = 0; j < 150; j++) {
    const a = j * 2.4,
      r = 1.28 + 0.81 * Math.sin(j * 7),
      y = 3.45 + 1.54 * Math.cos(j * 1.87);
    const x = 232 + r * Math.sin(a),
      z = -89 + r * Math.cos(a);
    sphere(0xffdd93, x, y, z, 0.054, 0.054, 0.054, lamp);
    if (j % 9 === 0) flare(scene, x, y, z, 0.48, 0xffad55);
  }
  flush(scene);
  return (t) => {
    for (let [a, b, c] of parts) {
      a.rotation.z = 0.115 * Math.sin(t * pi);
      b.rotation.z = t * 0.33;
      c.rotation.z = 0.11 - t * 0.33;
    }
  };
}
