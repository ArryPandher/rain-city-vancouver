import * as T from "three";
import { box, beam, texture, lit, pi } from "./geometry.js";

// One sheet of glazing for the more detailed condos. Each suite gets its own
// blinds, lights, shadow line, and interior. Mullions catch a narrow highlight.
let seed = 2293;
const sample = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
const map = texture(1536, 1536, (c, w, h) => {
  for (let y = 0; y < h; y += 96)
    for (let x = 0; x < w; x += 96) {
      c.save();
      c.translate(x, y);
      let on = sample() > 0.79,
        warm = sample() > 0.35;
      c.fillStyle = on
        ? warm
          ? "#ffe0a5"
          : "#b1d4e4"
        : sample() > 0.3
          ? "#486173"
          : "#233440";
      c.fillRect(0, 0, 96, 96);
      let g = c.createLinearGradient(0, 0, 0, 83);
      g.addColorStop(0, "#0b111bdc");
      g.addColorStop(0.26, "#09141b11");
      g.addColorStop(1, "#050b15bb");
      c.fillStyle = g;
      c.fillRect(0, 0, 96, 96);
      if (on) {
        c.fillStyle = warm ? "#ffffdc" : "#ecffff";
        c.fillRect(6 + sample() * 23, 17 + sample() * 6, 31 + sample() * 28, 3);
      }
      c.fillStyle = "#0b0f1877";
      for (let k = 0; k < 12; k++)
        c.fillRect(sample() * 90, 53 + sample() * 18, 2 + sample() * 14, 22);
      for (let k = 0; k < 2; k++) {
        const drop = sample() ** 2 * 65;
        c.fillStyle = on ? "#72584c88" : "#9da4a455";
        c.fillRect(48 * k, 0, 48, drop);
        c.fillStyle = "#0b141940";
        for (let i = 3; i < drop; i += 3) c.fillRect(48 * k, i, 48, 1);
      }
      c.fillStyle = "#1a232c";
      c.fillRect(0, 73, 96, 23);
      c.fillStyle = "#435363";
      c.fillRect(0, 75, 96, 16);
      for (let i = 0; i < 96; i += 48) {
        c.fillStyle = "#14212c";
        c.fillRect(i, 0, 3, 96);
        c.fillStyle = "#adad9b";
        c.fillRect(i, 0, 1, 96);
      }
      c.fillStyle = "#939391";
      c.fillRect(0, 92, 96, 2);
      c.restore();
    }
});
map.wrapT = map.wrapS = T.RepeatWrapping;
const curtain = new T.MeshBasicMaterial({ map });
const reflection = { value: null };
export function glaze(cube) {
  reflection.value = cube;
}
curtain.onBeforeCompile = (s) => {
  s.uniforms.street = reflection;
  s.vertexShader =
    "varying vec3 pos,axis;\n" +
    s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
  pos=(instanceMatrix*vec4(position,1.)).xyz;
  axis=normalize(mat3(instanceMatrix)*normal);
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vMapUv=uv*floor(vec2(dot(size.xz,abs(normal.zx))/3.25,size.y/3.23)+.5)/16.+floor(abs(instanceMatrix[3].xz))*.0625;`,
    );
  s.fragmentShader =
    "uniform samplerCube street; varying vec3 pos,axis;\n" +
    s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
  vec3 ray=normalize(pos-cameraPosition);
  vec3 ref=reflect(ray,axis);
  float fres=pow(1.-abs(dot(ray,axis)),3.);
  vec2 bay=fract(vMapUv*16.);
  vec2 tile=floor(vMapUv*vec2(32.,16.));
  float warp=fract(sin(dot(tile,vec2(3.413,9.560)))*4351.);
  ref.y+=.21+.0022*pos.y+.009*warp+.0015*sin(12.56*bay.x);
  ref.x+=.009*warp;
  vec3 glass=textureCube(street,ref).rgb;
  float mask=step(.043,fract(bay.x*2.))*step(.23,bay.y);
  float light=smoothstep(.23,.62,outgoingLight.r);
  vec3 reflected=mix(vec3(.025,.054,.081),glass, .48+.42*fres);
  outgoingLight=outgoingLight*(.52+1.12*light)+reflected*mask*(.48+.4*warp)*(1.-.72*light);
  outgoingLight*=.6+.47*smoothstep(4.,51.,pos.y);
  #include <opaque_fragment>`,
    );
};
export function condo(x, z, w, h, d) {
  // Alternate projecting balconies and recessed curtain wall bays.
  const levels = Math.max(4, Math.round(h / 3.23)),
    height = levels * 3.23;
  const pale = (x + z) % 3 === 0,
    frame = pale ? 0xa19486 : 0x334555;
  const glass = [0xd3edff, 0xffead1, 0xf7faff, 0xb0ccde][Math.abs(x + z) % 4];
  box(glass, x, height * 0.5 + 6, z, w, height, d, curtain);
  const size = 6 + height;
  for (let i = 0; i < levels; i++) {
    const y = 6 + 3.23 * i,
      step = Math.floor(i / 5) % 2;
    if (pale || i % 3 === 0) box(frame, x, y, z, w + 0.32, 0.16, d + 0.32);
    if ((x - z) % 5 === 0) continue;
    for (const side of [-1, 1]) {
      const wrap = side > 0 ? step : 1 - step,
        bw = w * (wrap ? 0.62 : 0.31),
        cx = x + side * (w - bw) * 0.5;
      const front = z + side * (d * 0.5 + 0.83);
      box(0x928e88, cx, y, front, bw, 0.22, 1.78);
      box(0x435867, cx, y + 0.56, front + 0.78 * side, bw, 0.94, 0.08);
      box(0xc4bbad, cx, y + 1.05, front + 0.78 * side, bw, 0.058, 0.085);
      box(frame, cx + bw * 0.48 * side, y + 0.58, front, 0.11, 0.97, 1.69);
    }
  }
  for (const side of [-1, 1]) {
    box(
      frame,
      x + side * (w * 0.5 - 0.72),
      size / 2 + 3,
      z,
      0.85,
      height,
      d + 0.8,
    );
    box(frame, x, size / 2 + 3, z + side * d * 0.36, w + 0.25, height, 0.51);
  }
  box(frame, x, size, z, w + 0.34, 0.46, d + 0.34);
  box(0x364451, x, size + 1.49, z, w * 0.65, 3, d * 0.72);
  box(0x63686a, x + 2, size + 3.65, z + 1, w * 0.31, 1.84, d * 0.64);
  if ((x + z) % 3 === 0) {
    box(glass, x, size + 4.62, z, w * 0.83, 9.24, d * 0.86, curtain);
    box(frame, x, size + 9.4, z, w * 0.88, 0.43, d * 0.89);
    box(0xffdb9a, x, size + 8.85, z, w * 0.865, 0.22, d * 0.88, lit);
  }
  if (height > 49)
    for (const i of [0, 1]) {
      const top = size + (i ? 13 : 17);
      beam(frame, [x + 2 * i, size, z], [x + 2 * i, top, z], 0.22);
      box(0xff3626, x + 2 * i, top, z, 0.32, 0.46, 0.32, lit);
    }
}
