import * as T from "three";
import {
  pi,
  contact,
  add,
  box,
  beam,
  sphere,
  sign,
  flare,
  texture,
  lit,
  matte,
} from "./geometry.js";
import { surface, brick, stone, mineral } from "./surfaces.js";
const iron = 0x272326,
  brass = 0xb77946,
  cream = 0xffdeb0;
const plane = new T.PlaneGeometry();
const murals = ["gastown-lofts", "gastown-arches", "palms-sash"].map(
  (file, i) => {
    const map = surface(file);
    map.offset.set(0.047, 0.13);
    map.repeat.set(0.912, 0.85);
    if (i === 2) {
      map.repeat.set(3, 3);
      map.offset.set(0, 0);
    }
    return new T.MeshStandardMaterial({ map, roughness: 0.78 });
  },
);
// A perspective-dependent view through a row of shop windows into a box-shaped interior.
const opposite = surface("gastown-lofts");
function room(file) {
  const panorama = surface(file);
  return new T.ShaderMaterial({
    uniforms: { facade: { value: opposite }, pano: { value: panorama } },
    vertexShader: `varying vec2 v;varying vec3 eye;
 void main(){
  v=uv;mat4 m=modelMatrix*instanceMatrix;
  vec4 world=m*vec4(position,1.);
  eye=mat3(inverse(m))*(world.xyz-cameraPosition);
  gl_Position=projectionMatrix*viewMatrix*world;
 }`,
    fragmentShader: `varying vec2 v;varying vec3 eye;uniform sampler2D pano,facade;
 void main(){
 vec3 p=vec3(v-.5,.5);
 vec3 inv=1./eye;
 vec3 a=abs(inv)*.5-inv*p;
 vec3 hit=p+eye*min(a.x,min(a.y,a.z));
 vec3 dir=normalize(hit*vec3(3.6,1.,1.9)+vec3(0.,.09,0.));
 vec3 image=texture2D(pano,vec2(atan(dir.x,-dir.z)/6.283+.5,.5+asin(dir.y)/3.1416)).rgb;
 vec3 tint=vec3(.034,.048,.071)*pow(1.+normalize(eye).z,2.);
 vec2 street=v+eye.xy/max(.02,abs(eye.z))*vec2(1.5,1.16);
 street.x+=.007*sin(v.y*26.+v.x*9.);
 vec3 reflected=texture2D(facade,vec2(street.x*.71,-.10+street.y*.28)).rgb;
 float fresnel=.046+.74*pow(1.-abs(normalize(eye*vec3(3.6,1.,1.9)).z),4.);
 gl_FragColor=vec4(mix(image*vec3(1.24,.73,.44),reflected*vec3(.32,.36,.51),fresnel)+tint+.006,1.);
 #include <colorspace_fragment>
 }`,
  });
}
export const interiors = [room("comfy_cafe"), room("decor_shop")];
const shops = [
  "PORTSIDE  ROASTERS",
  "MERCER  &  CO.",
  "WATER STREET BOOKS",
  "THE BRASS FOX",
  "CORDOVA  STUDIO",
  "BLOOM",
  "ALDER & ASH",
  "PACIFIC HOTEL",
  "UNION   No. 9",
  "THE NIGHT OWL",
  "SALT & CEDAR",
  "WESTERN RECORDS",
];
export const placards = shops.map(
  (label, i) =>
    new T.MeshBasicMaterial({
      map: texture(1024, 128, (c) => {
        c.fillStyle = ["#232522", "#3b2320", "#1c302c", "#202126"][i % 4];
        c.fillRect(0, 0, 1024, 128);
        c.fillStyle = "#ffda96";
        c.textAlign = "center";
        c.font = i % 2 ? "64px Georgia" : "bold 54px Georgia";
        c.fillText(label, 512, 85, 935);
        for (let y of [9, 117]) c.fillRect(14, y, 996, 2);
      }),
    }),
);
function face(x, y, z, w, h, side, m, c = 0xffffff, depth = 1) {
  add(plane, m, c, x, y, z, w, h, depth, [0, side === 1 ? 0 : pi, 0]);
}
export function oldBlock(x, z) {
  let s = z === -150 ? 1 : -1,
    Z = z + 35 * s;
  let index = (x - 150) / 100 + (s > 0 ? 3 : 0);
  returns(x, z, s, index);
  for (let j = 0; j < 5; j++) {
    let id = (index * 5 + j) % 12,
      X = x - 28 + 14 * j,
      h = 15 + [3, 6, 0, 4, 0, 8, 2][(index * 2 + j) % 7],
      trim = [0xa1937c, 0x6a4640, 0x9a7b65][id % 3];
    contact(X, 0.143, Z, 0.1 + 22, 3.2);
    const front = (c, y, off, w, height, d, m = matte, p = 0) =>
      box(c, X + p, y, Z + s * off, w, height, d, m);
    front([0xb07561, 0x956d63, 0x87584b][id % 3], h / 2, -35, 14, h, 70, brick);
    face(
      X,
      (h + 5) / 2,
      Z + s * 0.06,
      13.52,
      h - 5,
      s,
      murals[id % 3],
      0xcdb2a2,
    );
    for (let [y, dep, b] of [
      [h + 0.18, 0.46, 0.25],
      [h - 0.31, 0.38, 0.47],
      [h - 0.82, 0.25, 0.16],
      [4.92, 0.48, 0.25],
      [4.03, 0.29, 0.15],
      [0.42, 0.22, 0.5],
    ])
      front(trim, y, 0.15, 14, b, dep, mineral);
    for (let i = -6.85; i < 7; i += 13.7)
      front(trim, h / 2, 0.08, 0.43, h, 0.46, brick, i);
    for (let i = -6.7; i < 7; i += 0.54)
      front(trim, h - 0.63, 0.25, 0.24, 0.27, 0.32, matte, i);
    face(X, 2.33, Z + s * 0.105, 13.3, 3.28, s, interiors[id % 2], 0xffffff, 6);
    face(X, 4.48, Z + s * 0.27, 12.95, 0.82, s, placards[id]);
    for (let k = -6.6; k < 6.7; k += 1.1)
      front(iron, 2.36, 0.17, 0.073, 3.38, 0.19, matte, k);
    for (let k of [-5.5, -3.3, 0, 3.3, 5.5])
      front(iron, 2.31, 0.21, 0.18, 3.5, 0.27, matte, k);
    for (let y of [0.63, 3.12, 3.94]) front(iron, y, 0.19, 13.45, 0.13, 0.21);
    for (let p of [-0.78, 0.78])
      front(brass, 1.75, 0.28, 0.064, 0.61, 0.088, matte, p);
    if (id % 3 !== 1) {
      const color = [0x781d19, 0x242122, 0x1d413b, 0x4f1d25][id % 4];
      box(color, X, 3.57, Z + s * 0.91, 13.12, 0.1, 1.69, matte, [
        s * 0.34,
        0,
        0,
      ]);
      front(color, 3.18, 1.68, 13.12, 0.26, 0.12);
      front(0xffd098, 3.04, 1.69, 13, 0.023, 0.1, lit);
    }
    for (let k of [-5.3, -2.65, 0, 2.65, 5.3]) {
      front(iron, 5.32, 0.52, 0.055, 0.055, 1, matte, k);
      front(iron, 5.22, 1, 0.37, 0.15, 0.31, matte, k);
      front(cream, 5.13, 1, 0.29, 0.055, 0.24, lit, k);
    }
    if (id % 2 === 0) {
      let A = X + 5.95;
      box(iron, A, 6.8, Z + s * 1.08, 0.08, 0.08, 2.2);
      box(iron, A, 5.53, Z + s * 1.54, 0.26, 2.27, 1.35);
      for (let a of [-1, 1])
        add(
          plane,
          placards[id],
          0xffffff,
          A + 0.14 * a,
          5.53,
          Z + s * 1.54,
          2.07,
          0.69,
          1,
          [0, (a * pi) / 2, pi / 2],
        );
    }
  }
}
export function lamp(scene, x, z, h = 4.2) {
  contact(x, 0.139, z, 1.95, 1.55);
  beam(iron, [x, 0.08, z], [x, h, z], 0.127);
  for (let [y, r, l] of [
    [0.18, 0.46, 0.2],
    [0.55, 0.32, 0.74],
    [0.96, 0.36, 0.11],
    [1.07, 0.24, 0.13],
    [h - 0.63, 0.24, 0.13],
    [h - 0.14, 0.26, 0.24],
  ])
    beam(iron, [x, y - l / 2, z], [x, y + l / 2, z], r);
  for (let k of [-1, 0, 1]) {
    let X = x + 0.57 * k,
      Y = h + 0.48 - 0.36 * Math.abs(k);
    if (k) beam(iron, [x, h - 0.58, z], [X, h - 0.1, z], 0.07);
    beam(iron, [X, h - 0.15, z], [X, Y, z], 0.097);
    sphere(iron, X, Y - 0.17, z, 0.38, 0.17, 0.38);
    sphere(0xffeac1, X, Y + 0.05, z, 0.45, 0.51, 0.45, lit);
    sphere(iron, X, Y + 0.29, z, 0.32, 0.08, 0.32);
    if (!k) flare(scene, X, Y + 0.03, z + 0.16, 3.75, 0xffab4f);
  }
}
export function waterStreet(scene) {
  for (let s of [-1, 1]) {
    let z = -100 + s * 10.35;
    for (let x = 122; x < 390; x += 14) {
      if (Math.abs(x - Math.round(x / 100) * 100) < 11 || Math.abs(x - 219) < 6)
        continue;
      lamp(scene, x, z);
    }
    for (let i = 0; i < 3; i++) {
      let x = 150 + i * 100;
      for (let j = -38; j <= 38; j += 2)
        box(0x9e9387, x + j, 0.145, z - s * 0.65, 1.975, 0.175, 0.34, stone);
      for (let a of [-25, 0, 25]) {
        let X = x + a;
        contact(X, 0.14, z + s * 0.61, 3.77, 1.7);
        if (s === 1 && X === 225) continue;
        for (let i = 0; i < 4; i++)
          box(0x895b39, X, 0.62, z + s * (0.4 + i * 0.136), 2.42, 0.09, 0.119);
        for (let i = 0; i < 3; i++)
          box(0x84512b, X, 0.8 + i * 0.14, z + s * 0.91, 2.42, 0.12, 0.075);
        for (let r of [-0.98, 0.98])
          box(iron, X + r, 0.37, z + s * 0.61, 0.11, 0.54, 0.63);
      }
    }
  }
  contact(219, 0.143, -88.1, 6.72, 5.9);
  contact(219, 0.226, -88.1, 2.83, 2.43);
  for (let x of [129, 173, 232, 268, 328, 373]) {
    const z = -89.1;
    box(0x2d3534, x, 0.45, z, 2.35, 0.57, 0.88);
    contact(x, 0.144, z, 3.45, 1.8);
    for (let i = 0; i < 5; i++)
      box(0x7a523a, x, 0.28 + i * 0.101, z - 0.452, 2.28, 0.079, 0.049);
    for (let i = 0; i < 40; i++) {
      let a = i * 2.38,
        r = Math.sqrt(i / 40);
      sphere(
        [0x466237, 0x586938, 0x344e2d][i % 3],
        x + r * 0.99 * Math.sin(a),
        0.74 + 0.22 * (1 - r),
        z + r * 0.32 * Math.cos(a),
        0.44,
        0.32,
        0.39,
      );
      sphere(
        i % 3 ? 0xac4245 : 0xdaa17b,
        x + r * Math.sin(a),
        0.91 + 0.24 * (1 - r),
        z + r * 0.39 * Math.cos(a),
        0.085,
        0.08,
        0.086,
      );
    }
  }
  sign("Water St", 212, 3.52, -89.32, 2.1, 0.42, "#2c403d", "#fff5cf", pi);
  beam(iron, [212, 0.1, -89.25], [212, 3.82, -89.25], 0.09);
  for (let X of [124, 150, 176, 224, 250, 276, 324, 350, 376]) {
    const cable = (z) => 6.4 + 0.008 * (z + 100) ** 2;
    for (let z = -115; z < -85; z += 1.25) {
      beam(iron, [X, cable(z), z], [X, cable(z + 1.25), z + 1.25], 0.028);
      sphere(0xffde94, X, cable(z) - 0.105, z, 0.125, 0.17, 0.125, lit);
    }
  }
}

// Continuous return elevations wrap all four sides of the old warehouse blocks.
function returns(x, z, s, index) {
  for (let side of [-1, 1]) {
    let id = (index * 5 + (side < 0 ? 0 : 4)) % 12,
      h = 15 + [3, 6, 0, 4, 0, 8, 2][(index * 2 + (side < 0 ? 0 : 4)) % 7],
      X = x + side * 35;
    for (let j = -2; j <= 2; j++) {
      let Z = z + j * 14;
      const panel = (mat, y, w, ht, d, depth = 1) =>
        add(plane, mat, 0xdbc9b6, X + d * side, y, Z, w, ht, depth, [
          0,
          (side * pi) / 2,
          0,
        ]);
      panel(murals[2], (h + 5) / 2, 12.1, h - 5, 0.04);
      panel(interiors[(id + j + 2) % 2], 2.2, 12.1, 3.45, 0.09, 6);
      panel(placards[(id + j + 3) % 12], 4.47, 11.96, 0.91, 0.17);
      for (let k = -6; k <= 6; k++)
        box(
          iron,
          X + side * 0.16,
          2.17,
          Z + k,
          0.21,
          3.51,
          k % 3 ? 0.074 : 0.18,
        );
      for (let y of [0.42, 3.86, 4.98, h - 0.5, h])
        box(0xbda786, X + side * 0.14, y, Z, 0.43, 0.22, 14, mineral);
      box(0x865949, X + side * 0.14, h * 0.5, Z - 6.55, 0.32, h, 1.17, brick);
    }
  }
  for (let j = 0; j < 5; j++) {
    let X = x - 28 + 14 * j,
      h = 15 + [3, 6, 0, 4, 0, 8, 2][(index * 2 + j) % 7],
      Z = z - 35 * s;
    face(
      X,
      (h + 5) / 2,
      Z - 0.09 * s,
      13.3,
      h - 5,
      -s,
      murals[(j + index) % 3],
    );
    if (s < 0) {
      box(iron, X, h + 0.43, Z - 5, 10.18, 1.02, 4.34);
      box(0x6d6d71, X + 2.15, h + 1.25, Z - 5, 3.11, 1.55, 3);
      for (let k = 0; k < 3; k++)
        box(iron, X + 2.15, h + 0.84 + k * 0.39, Z - 3.47, 2.88, 0.165, 0.054);
      if (j % 2 === 0)
        beam(iron, [X - 3, h, Z - 3], [X - 3, h + 3.7, Z - 3], 0.56);
    }
    face(X, 2.34, Z - 0.08 * s, 13.15, 3.76, -s, interiors[j % 2], 0xffffff, 6);
    face(X, 4.75, Z - 0.17 * s, 13.1, 0.96, -s, placards[(j + index) % 12]);
    for (let k = -6; k <= 6; k++)
      box(iron, X + k, 2.21, Z - 0.18 * s, 0.16, 4.1, 0.25);
    box(0xb7ab94, X, h, Z - 0.17 * s, 14, 0.46, 0.52, mineral);
  }
}
