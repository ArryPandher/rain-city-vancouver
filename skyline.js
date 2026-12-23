import * as T from "three";
import { box, beam, sphere, lit } from "./geometry.js";

// Vary the reflected sky by orientation, window bay and height. Interior
// lights are grouped by suite and broken up by blinds, partitions and desks.
const glass = new T.MeshStandardMaterial({
  color: 0xffffff,
  roughness: 0.27,
  metalness: 0.47,
  envMapIntensity: 0.31,
});
glass.onBeforeCompile = (shader) => {
  shader.vertexShader =
    "varying vec3 facadePos;varying vec3 facadeNormal;\n" +
    shader.vertexShader.replace(
      "#include <worldpos_vertex>",
      `#include <worldpos_vertex>
 facadePos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 facadeNormal=normal;`,
    );
  shader.fragmentShader =
    `varying vec3 facadePos;varying vec3 facadeNormal;
 float cell(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 ` +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
 if(abs(facadeNormal.y)<.4){
 vec2 p=vec2(abs(facadeNormal.x)>.5?facadePos.z:facadePos.x,facadePos.y)/vec2(1.72,3.24);
 vec2 id=floor(p),f=fract(p);
 float pane=cell(id),suite=cell(vec2(floor(id.x/3.),id.y));
 float floorTint=cell(vec2(id.y,11.4));
 vec3 view=normalize(cameraPosition-facadePos);
 vec3 ray=reflect(-view,normalize(facadeNormal+vec3(.009*pane,.025*(pane-.5),.009*suite)));
 float sky=smoothstep(-.15,.27,ray.y+.065*sin(15.*ray.x+ray.z*5.));
 float edge=1.-abs(dot(facadeNormal,view));
 vec3 tint=mix(vec3(.015,.032,.049),vec3(.21,.32,.38),sky)*(.69+.25*pane+.19*floorTint);
 float dusk=1.-smoothstep(60.,215.,distance(cameraPosition.xz,vec2(249.,-100.)));
 vec3 glaze=mix(outgoingLight*.49,tint,.48+.26*edge);
 glaze*=mix(1.,.115,dusk);
 glaze*=.68+.24*floorTint+.36*abs(facadeNormal.z);
 glaze+=vec3(.61,.26,.063)*(.014/(.07+abs(ray.x+.33)*4.))*sky*(1.-dusk);
 float shadow=smoothstep(.025,.095,f.y)*(1.-smoothstep(.845,.96,f.y));
 float occupied=step(.869-dusk*.2,suite)*step(.12,pane);
 float blind=step(f.y,.94-.32*cell(id+7.));
 float clearPane=step(.134,f.y)*step(f.y,.885)*step(.036,f.x)*step(f.x,.964);
 vec3 interior=mix(vec3(1.,.521,.213),vec3(.68,.79,1.),step(.81,floorTint));
 float divider=step(.093,abs(f.x-.63))*step(.29+.12*pane,f.y);
 vec3 room=interior*(.105+.44*divider+.32*step(.72,f.y))*occupied*blind;
 vec3 panel=glaze*(.57+.31*shadow)+vec3(.035,.047,.05)*(1.-dusk*.8);
 vec3 windowLight=glaze*(.91+pane*.21)+room;
 float farFade=smoothstep(.24,.95,max(fwidth(p.x),fwidth(p.y)));
 outgoingLight=mix(mix(panel,windowLight,clearPane),glaze+room*.38,farFade*.9)*(1.-.49*dusk);
 }
 #include <opaque_fragment>`,
    );
};
const trim = 0x8496a0,
  edge = 0xa6b4b8,
  black = 0x293844;
export function highRise(x, z, w, h, d) {
  const key = Math.floor(Math.abs(x * 13 + z * 5) / 7) % 6;
  const tint = [0x5d8291, 0x899c9c, 0x616777, 0x837c70, 0x497182, 0x788c93][
    key
  ];
  const rooftop = 6 + Math.floor(h / 3.24) * 3.24;
  const setback = key % 2 ? 6.48 : 0;
  box(
    tint,
    x,
    (6 + rooftop - setback) * 0.5,
    z,
    w,
    rooftop - setback - 6,
    d,
    glass,
  );
  if (setback)
    box(tint, x, rooftop - setback / 2, z, w * 0.81, setback, d * 0.81, glass);
  for (const side of [-1, 1]) {
    box(
      trim,
      x + side * (w * 0.5 - 0.55),
      (rooftop + 6 - setback) / 2,
      z,
      0.76,
      rooftop - 6 - setback,
      d + 0.39,
    );
    box(
      black,
      x,
      (rooftop + 6 - setback) / 2,
      z + side * d * 0.502,
      0.42,
      rooftop - 6 - setback,
      0.52,
    );
  }
  for (let y = 9.72; y < rooftop - setback; y += 3.24) {
    if (key === 0 || key === 3) {
      for (let s of [-1, 1]) {
        const bx = x + s * (w * 0.5 - 2.8),
          bz = z + d * 0.5 + 0.7;
        box(edge, bx, y, bz, 6.55, 0.225, 1.73);
        box(0x41545d, bx, y + 0.62, bz + 0.77, 6.4, 1.02, 0.095);
        box(trim, bx, y + 1.15, bz + 0.77, 6.55, 0.065, 0.14);
      }
    } else if (key === 4 || Math.round(y / 3.24) % 4 === 0)
      box(
        key === 4 ? edge : black,
        x,
        y,
        z,
        w + 0.56,
        key === 4 ? 0.29 : 0.44,
        d + 0.56,
      );
  }
  const w2 = setback ? w * 0.82 : w,
    d2 = setback ? d * 0.82 : d;
  box(edge, x, rooftop, z, w2 + 0.45, 0.38, d2 + 0.45);
  box(black, x, rooftop + 1.3, z, w * 0.59, 2.8, d * 0.46);
  box(trim, x - w * 0.14, rooftop + 3, z + 2, w * 0.21, 2.61, d * 0.19);
  if (key === 1 || key === 4) {
    for (let q of [-0.36, 0.36]) {
      box(trim, x + q * w, rooftop + 2.3, z, 0.51, 5.1, d * 0.63);
      beam(
        black,
        [x + q * w, rooftop + 4, z],
        [x + q * w, rooftop + 10, z],
        0.21,
      );
      sphere(0xff3226, x + q * w, rooftop + 10, z, 0.43, 0.41, 0.43, lit);
    }
  }
  if (key === 2 || key === 5) {
    for (let i = -2; i <= 2; i++)
      box(
        edge,
        x + i * w * 0.19,
        rooftop * 0.5 + 3,
        z + 0.5 * d,
        0.33,
        rooftop - 6,
        0.57,
      );
    box(0xffdaa5, x, rooftop - 0.45, z + d2 * 0.5, w2, 0.23, 0.31, lit);
  }
}
export function profile() {
  // Stepped office crowns behind downtown, and the opposite shore visible
  // down Water Street. Both stay beyond the playable blocks.
  for (let i = -14; i <= 14; i++) {
    const h = 96 + 48 * Math.cos(i * 1.71) + 45 * Math.cos(i * 0.54);
    highRise(i * 41 + 13, -755 - (i % 4) * 14, 28 + (i % 5), h, 32);
  }
  for (let j = 0; j < 14; j++) {
    highRise(
      553 + (j % 3) * 40,
      -366 + j * 37,
      32,
      17 + Math.sin(j * 1.31) * 9 + (j % 3) * 4,
      26,
    );
  }
  box(0x34414b, 590, 2, -114, 175, 8, 607);
  // A construction site with a luffing crane just behind the harbour.
  for (const [x, z, h] of [
    [-253, -235, 147],
    [155, -332, 163],
  ]) {
    const c = 0x996c46;
    for (const dx of [-0.83, 0.83])
      beam(c, [x + dx, 0, z], [x + dx, h, z], 0.44);
    for (let j = 0; j < h - 2; j += 3)
      beam(c, [x - 0.84, j, z], [x + 0.84, j + 2.96, z], 0.22);
    box(c, x + 18, h, z, 82, 1.19, 1.42);
    box(black, x - 18, h - 1.25, z, 7, 2.62, 2.07);
    for (const dx of [-18, 23, 57])
      beam(black, [x, h + 9, z], [x + dx, h, z], 0.21);
    beam(c, [x, h, z], [x, h + 9, z], 0.56);
    beam(black, [x + 37, h, z], [x + 37, h - 32, z], 0.13);
    box(c, x + 37, h - 32, z, 1.3, 1.6, 0.88);
    sphere(0xff4420, x + 58, h + 1, z, 0.68, 0.68, 0.68, lit);
  }
}

// Residential slabs, rooftop fins and rounded glass bays break up the grid.
export function waterfrontTowers() {
  const silver = 0x9caab4;
  for (const [x, z, w, d, h] of [
    [132, -233, 32, 27, 130],
    [267, -267, 27, 26, 103],
    [-322, -165, 29, 28, 118],
    [-236, -270, 31, 24, 149],
    [333, -142, 30, 26, 81],
    [232, -158, 29, 24, 72],
  ]) {
    const count = Math.floor(h / 3.25);
    for (let j = 0; j < count; j++) {
      const y = 6 + 3.25 * j,
        blend = j / count;
      const width = w * (0.62 + 0.38 * blend),
        off = (w - width) * 0.48;
      box(0x355a71, x - off, y + 1.6, z, width, 3.24, d, glass);
      box(silver, x - off, y, z, width + 1, 0.215, d + 1.1);
      box(
        0x4e6770,
        x - off + width * 0.5 - 3.4,
        y + 0.61,
        z + d * 0.5 + 0.91,
        8.1,
        0.97,
        0.13,
      );
      box(
        silver,
        x - off + width * 0.5 - 3.4,
        y,
        z + d * 0.5 + 0.51,
        8.25,
        0.29,
        1.33,
      );
    }
    const roof = count * 3.25 + 6;
    box(silver, x, roof, z, w + 1.2, 0.63, d + 0.78);
    box(black, x, roof + 1, z, 14, 2.33, d * 0.58);
    box(0xffdaa2, x, roof - 0.4, z + d * 0.51, w, 0.32, 0.3, lit);
    for (let j = 0; j < 6; j++)
      box(
        silver,
        x - w / 2 + j * 0.91,
        roof / 2 + 6,
        z + d / 2,
        0.23,
        roof,
        0.94,
      );
  }
  // Strata behind the shore. A dim apron keeps the night skyline grounded.
  for (let i = 0; i < 21; i++) {
    const x = 454 + (i % 3) * 5,
      z = -280 + 17 * i;
    box(0x253138, x, 4, z, 42, 8.15, 18.5);
    for (let j = 0; j < 5; j++) {
      const sz = 0.41 + 0.32 * Math.cos(i * 59 + j);
      box(
        j % 3 ? 0xffba71 : 0xcbe9ff,
        x - 21.3,
        5 + (i % 2),
        z + 3 * j - 6,
        1,
        sz,
        sz * 2,
        lit,
      );
    }
  }
  for (let k = 0; k < 3; k++) {
    const x = 475 + 13 * k,
      z = -118 + 37 * k,
      c = 0x8a432f,
      h = 21 + 4 * k;
    for (let d of [-1, 1]) {
      beam(c, [x, 3, z + 9 * d], [x, h, z + 4 * d], 1.99);
      beam(c, [x, h + 14, z - 3], [x, h, z + 22 * d], 0.38);
    }
    beam(c, [x, h, z - 4], [x, h + 15, z - 3], 1.29);
    box(c, x, h, z + 4, 2.76, 1.47, 55);
    box(0xd1bfb1, x, h + 2, z - 3, 3.3, 2.79, 6.17);
    sphere(0xff3311, x, h + 15, z - 3, 0.81, 0.81, 0.81, lit);
  }
}
