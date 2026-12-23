import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { box, beam, flush, sphere, texture, add, pi } from "./geometry.js";

// Waterlines are scaled toward the keel, with extra flare and sheer at the bow.
function hull(boat) {
  const outline = new T.Shape();
  outline.moveTo(-3.4, -0.94);
  outline.quadraticCurveTo(-3.4, -1.23, -2.65, -1.23);
  outline.bezierCurveTo(0.7, -1.33, 2.55, -1.27, 4.18, 0);
  outline.bezierCurveTo(2.55, 1.27, 0.7, 1.33, -2.65, 1.23);
  outline.quadraticCurveTo(-3.4, 1.23, -3.4, 0.94);
  outline.closePath();
  const rim = outline.getPoints(20);
  const levels = [
    [-0.64, 0.72, 0.79],
    [0.1, 0.91, 0.93],
    [0.22, 0.94, 0.95],
    [0.27, 0.95, 0.96],
    [0.7, 1, 1],
    [0.72, 1.012, 1.009],
    [0.82, 1.012, 1.009],
    [0.85, 1, 1],
    [0.905, 1, 1],
  ];
  function section(p, i) {
    const [y, w, l] = levels[i];
    return [p.x * l, y + Math.pow(Math.max(0, p.x / 4.18), 2) * 0.37, p.y * w];
  }
  const shell = new T.BufferGeometry(),
    pos = [],
    colors = [];
  function triangle(a, b, c, rgb) {
    pos.push(...a, ...b, ...c);
    colors.push(...rgb, ...rgb, ...rgb);
  }
  for (let i = 0; i < levels.length; i++) {
    const rgb = new T.Color(
      [
        0x4e2821, 0x15354a, 0xf1d2a2, 0x214860, 0x14202a, 0x111d22, 0x252326,
        0xe3d7ba, 0x8c816c,
      ][i],
    );
    for (let j = 1; j < rim.length; j++) {
      const a = section(rim[j - 1], i),
        b = section(rim[j], i);
      if (i === levels.length - 1) triangle(b, a, [0, 0.91, 0], rgb);
      else {
        const c = section(rim[j], i + 1),
          d = section(rim[j - 1], i + 1);
        triangle(a, b, c, rgb);
        triangle(c, d, a, rgb);
      }
    }
  }
  shell.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  shell.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  shell.computeVertexNormals();
  boat.add(
    new T.Mesh(
      shell,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.4,
        metalness: 0.19,
        side: T.DoubleSide,
      }),
    ),
  );
}
export function launch(scene) {
  const boat = new T.Group(),
    white = 0xfff4dd,
    rail = 0xa7afb2,
    black = 0x162433,
    red = 0xaf3e21;
  const iron = new T.MeshStandardMaterial({ metalness: 0.69, roughness: 0.28 });
  const glass = new T.MeshStandardMaterial({
    metalness: 0.63,
    roughness: 0.08,
    color: 0x546570,
    envMapIntensity: 1.12,
  });
  const light = new T.MeshBasicMaterial({ color: new T.Color(3.7, 2.4, 1.37) });
  hull(boat);
  function rounded(c, x, y, z, w, h, d, r) {
    const m = new T.Mesh(
      new RoundedBoxGeometry(w, h, d, 3, r),
      new T.MeshStandardMaterial({ color: c, roughness: 0.37 }),
    );
    m.position.set(x, y, z);
    boat.add(m);
  }
  rounded(white, 0.18, 1.13, 0, 4.34, 0.55, 2.02, 0.16);
  rounded(white, 1.96, 1.29, 0, 1.77, 0.52, 1.67, 0.22);
  rounded(white, -0.12, 1.93, 0, 3.33, 1.25, 1.92, 0.18);
  rounded(black, -0.12, 2.514, 0, 3.87, 0.11, 2.2, 0.055);
  rounded(red, -0.12, 2.585, 0, 3.84, 0.115, 2.19, 0.055);
  rounded(white, -0.12, 2.66, 0, 3.57, 0.09, 2.06, 0.04);
  rounded(white, -0.93, 2.81, 0, 0.68, 0.28, 0.78, 0.09);
  for (let side of [-1, 1]) {
    const z = side * 0.975;
    for (let j = 0; j < 4; j++) {
      const x = -1.265 + j * 0.77;
      rounded(black, x, 1.94, z, 0.756, 0.923, 0.056, 0.026);
      box(white, x, 1.946, z * 1.036, 0.68, 0.821, 0.026, glass);
      box(rail, x, 2.17, z * 1.054, 0.69, 0.026, 0.026, iron);
    }
    for (let i = 0; i < 2; i++) {
      const x = side * 1.68 - 0.12,
        Z = i * 0.83 - 0.415;
      box(black, x, 1.97, Z, 0.071, 0.91, 0.783);
      box(white, x + 0.043 * side, 1.973, Z, 0.033, 0.803, 0.706, glass);
      beam(
        black,
        [x + 0.076 * side, 1.6, Z - 0.2],
        [x + 0.076 * side, 2.2, Z + 0.15],
        0.026,
      );
    }
    for (let i = 0; i < 4; i++)
      beam(
        black,
        [-1.17, 2.76 + i * 0.035, side * 0.4],
        [-0.72, 2.76 + i * 0.035, side * 0.4],
        0.016,
      );
    for (let x of [-1.3, -0.47, 0.45, 1.27])
      sphere(black, x, 1.17, 1.026 * side, 0.287, 0.164, 0.052);
    for (let j = 0; j < 2; j++) {
      let last;
      for (let [x, w, y] of [
        [-3.32, 1.04, 0.91],
        [-2.5, 1.17, 0.91],
        [-1.63, 1.21, 0.91],
        [1.5, 1.16, 0.96],
        [2.25, 1.03, 1.02],
        [3, 0.74, 1.1],
        [3.65, 0.34, 1.19],
        [4, 0, 1.26],
      ]) {
        const pt = [x, y + 0.275 + j * 0.243, w * side];
        if (j === 1) beam(rail, [x, y, w * side], pt, 0.033, iron);
        if (last && x !== 1.5) beam(rail, last, pt, 0.032, iron);
        last = pt;
      }
    }
    for (let x of [-2.79, -1.36, 1.49]) {
      beam(
        white,
        [x, 1.43, 1.17 * side],
        [x + 0.08, 0.79, side * 1.302],
        0.022,
      );
      sphere(white, x + 0.08, 0.565, side * 1.302, 0.185, 0.577, 0.185);
      sphere(black, x + 0.08, 0.81, side * 1.306, 0.114, 0.098, 0.114);
    }
    for (let x of [-1.56, 1.33])
      box(white, x, 2.48, side, 0.37, 0.035, 0.038, light);
    beam(rail, [-0.02, 2.66, side * 0.84], [0.09, 3.57, 0], 0.043, iron);
    box(
      side === 1 ? 0xff1d08 : 0x1ce687,
      0.68,
      2.77,
      side * 0.91,
      0.19,
      0.13,
      0.13,
      light,
    );
  }
  const buoy = new T.TorusGeometry(0.258, 0.064, 12, 48);
  add(
    buoy,
    new T.MeshStandardMaterial({ color: 0xff5313 }),
    0xffffff,
    -2.386,
    1.37,
    -1.19,
    1,
    1,
    1,
  );
  for (let i = 0; i < 4; i++)
    add(
      new T.TorusGeometry(0.259, 0.068, 10, 6, 0.28),
      iron,
      white,
      -2.386,
      1.37,
      -1.19,
      1,
      1,
      1,
      [0, 0, (i * pi) / 2 + 0.62],
    );
  for (let z of [-0.83, 0.83]) {
    beam(rail, [-3.29, 0.92, z], [-3.29, 1.49, z], 0.046);
    beam(rail, [-3.29, 1.49, z], [-3.29, 1.49, 0], 0.042);
  }
  box(black, -3.48, 0.46, 0, 0.54, 0.09, 2.05);
  for (let z of [-0.44, 0.44])
    rounded(black, -3.5, 0.75, z, 0.53, 0.71, 0.53, 0.17);
  beam(white, [0, 2.66, 0], [0.04, 4.3, 0], 0.093);
  beam(black, [-1.39, 2.69, 0], [-1.83, 4.6, 0], 0.024);
  rounded(white, 0.06, 3.26, 0, 0.62, 0.155, 0.63, 0.07);
  box(white, 0, 3.79, 0, 0.1, 0.056, 1.28);
  sphere(white, 0.04, 4.31, 0, 0.12, 0.15, 0.12, light);
  const name = texture(512, 80, (c) => {
    c.fillStyle = "#f7eee1";
    c.textAlign = "center";
    c.font = "bold 63px Georgia";
    c.fillText("S E A   F I N C H", 256, 64);
  });
  add(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: name, transparent: true }),
    white,
    0.05,
    0.508,
    -1.241,
    1.84,
    0.27,
    1,
    [0, pi, 0],
  );
  flush(boat);
  scene.add(boat);
  boat.position.set(-191.4, 0, 34.8);
  return (t) => {
    boat.position.y = 0.041 * Math.sin(t * 1.4);
    boat.rotation.set(
      0.031 * Math.sin(t * 1.67),
      -0.086 + 0.041 * Math.sin(t * 0.46),
      0.019 * Math.sin(t * 1.31),
    );
  };
}
