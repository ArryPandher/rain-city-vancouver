import * as T from "three";

const loader = new T.TextureLoader();
const pending = [];
export async function ready() {
  await Promise.all(pending);
}
export function tile(file, color = false) {
  let map;
  pending.push(
    new Promise((resolve, reject) => {
      map = loader.load("/" + file, resolve, undefined, reject);
    }),
  );
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  if (color) map.colorSpace = T.SRGBColorSpace;
  return map;
}
export const concrete = new T.MeshStandardMaterial({
  map: tile("concrete_pavement-color.jpg", true),
  normalMap: tile("concrete_pavement-normal.jpg"),
  normalScale: new T.Vector2(0.66, 0.66),
  roughness: 0.79,
  envMapIntensity: 0.19,
});
concrete.onBeforeCompile = (s) =>
  (s.vertexShader = s.vertexShader.replace(
    "#include <uv_vertex>",
    `#include <uv_vertex>
 vMapUv=(instanceMatrix*vec4(position,1.)).xz/4.6;
 vNormalMapUv=vMapUv;`,
  ));
export const brick = new T.MeshStandardMaterial({
  map: tile("brick_wall_001-color.jpg", true),
  normalMap: tile("brick_wall_001-normal.jpg"),
  normalScale: new T.Vector2(0.86, 0.86),
  roughness: 0.83,
  color: 0xf4b8a5,
  envMapIntensity: 0.21,
});
brick.onBeforeCompile = (s) => {
  s.vertexShader =
    "varying vec3 surface;\n" +
    s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
 surface=(instanceMatrix*vec4(position,1.)).xyz;
 vMapUv=vec2(dot(surface.xz,vec2(normal.z,-normal.x)),surface.y)/1.63;
 vNormalMapUv=vMapUv;`,
    );
  s.fragmentShader =
    "varying vec3 surface;\n" +
    s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
  float band=mod(surface.z+61.5+step(100.,-surface.z)*100.,23.)-11.5;
  float fall=length(vec2(abs(band)-7.,(surface.y-3.25)*.76));
  float bay=mod(band+2.19,4.38)-2.19;
  float tier=mod(surface.y,4.);
  float below=1.-smoothstep(0.,.68,.69-tier);
  float stain=texture2D(map,vec2(surface.z*.24,surface.y*.042)).g;
  float soot=1.-.43*(1.-smoothstep(0.,.37,abs(abs(bay)-.91)))*step(tier,.69);
  float pier=smoothstep(.0,.33,abs(abs(bay)-1.94));
  float ledge=1.-.6*below*step(tier,.69)*(1.-smoothstep(.9,1.32,abs(bay)));
  float lower=1.-.51*exp(-abs(tier-3.96)*6.);
  outgoingLight*=(.32+.145*smoothstep(.1,8.,surface.y))*(.84+stain*1.3)*soot*ledge*(.63+.37*pier)*lower;
  outgoingLight+=diffuseColor.rgb*vec3(8.6,3.36,.74)*exp(-fall*1.11)*(.17+.83*smoothstep(-.12,.47,3.5-surface.y));
  outgoingLight*=.43+.57*smoothstep(.0,1.18,surface.y);
  #include <opaque_fragment>`,
    );
};
const cladding = (name) =>
  tile("curtain-wall-" + name + ".webp", name === "color");
export const curtain = new T.MeshStandardMaterial({
  map: cladding("color"),
  metalnessMap: cladding("metalness"),
  metalness: 0.54,
  roughnessMap: cladding("roughness"),
  roughness: 0.84,
  normalMap: cladding("normalgl"),
  emissiveMap: cladding("emission"),
  emissive: 0xffcf8b,
  emissiveIntensity: 0.48,
  envMapIntensity: 0.25,
});
curtain.onBeforeCompile = (s) =>
  (s.vertexShader = s.vertexShader.replace(
    "#include <uv_vertex>",
    `#include <uv_vertex>
 vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vMapUv=uv*max(vec2(1.),floor(vec2(dot(abs(normal.zx),span.xz)/22.4,span.y/25.6)+.5));
 vRoughnessMapUv=vMapUv;vMetalnessMapUv=vMapUv;vNormalMapUv=vMapUv;vEmissiveMapUv=vMapUv;`,
  ));

// Project a room behind each window. The viewing ray hits the virtual floor,
// ceiling, side or back wall before sampling the photographed interior.
export const rooms = ["comfy_cafe", "decor_shop"].map((name, i) => {
  const m = new T.MeshBasicMaterial({
    map: tile("interiors-" + name + ".webp", true),
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 eyeRay;varying vec3 size;\n" +
      s.vertexShader.replace(
        "#include <uv_vertex>",
        `#include <uv_vertex>
 mat4 panel=modelMatrix*instanceMatrix;
 size=vec3(length(panel[0].xyz),length(panel[1].xyz),3.65);
 vec3 ray=(panel*vec4(position,1.)).xyz-cameraPosition;
 eyeRay=vec3(dot(ray,normalize(panel[0].xyz)),ray.y,dot(ray,normalize(panel[2].xyz)));`,
      );
    s.fragmentShader =
      "varying vec3 eyeRay;varying vec3 size;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        `
 vec2 uvw=vMapUv;
 vec3 origin=vec3((uvw-.5)*size.xy,size.z*.5);
 vec3 d=normalize(eyeRay);
 vec3 distances=(sign(d)*size*.5-origin)/(d+vec3(.000001));
 vec3 hit=origin+d*min(distances.x,min(distances.y,distances.z));
 vec3 n=normalize(hit);
 vec2 look=vec2(atan(n.x,-n.z)/6.2831853+.5+vColor.g*.42,asin(n.y)/3.141593+.5);
 vec3 room=texture2D(map,look).rgb;
 float fresnel=pow(1.-clamp(-d.z,0.,1.),3.);
 float trim=min(min(uvw.x,1.-uvw.x)*size.x,min(uvw.y,1.-uvw.y)*size.y);
 diffuseColor.rgb=(room*vec3(1.05,.79,.58)*(.92-.55*fresnel)+vec3(.036,.053,.071)*(.47+fresnel))*(.38+.62*smoothstep(.0,.095,trim));`,
      );
  };
  return m;
});
