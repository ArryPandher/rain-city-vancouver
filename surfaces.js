import * as T from "three";
export function surface(file, srgb = true) {
  const tex = new T.TextureLoader().load("/" + file + ".webp");
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  if (srgb) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
export function tiled(file, scale, params = {}) {
  const m = new T.MeshStandardMaterial({ map: surface(file), ...params });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
 vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vMapUv=uv*vec2(abs(normal.x)>.5?sz.z:sz.x,abs(normal.y)>.5?sz.z:sz.y)/${Number(scale).toFixed(3)};
 `,
    );
  };
  m.customProgramCacheKey = () => file + scale;
  return m;
}
export const stone = tiled("granite", 2.4),
  patina = tiled("patina-color", 2.1, { roughness: 0.56, metalness: 0.31 }),
  brick = tiled("brick-color", 3.8),
  mineral = tiled("mineral-color", 1.1);
export const curtain = new T.MeshStandardMaterial({
  map: surface("curtain"),
  roughness: 0.21,
  metalness: 0.65,
  emissive: 0xffbc77,
  emissiveMap: surface("windows"),
  emissiveIntensity: 0.82,
});
curtain.onBeforeCompile = (s) => {
  s.vertexShader = s.vertexShader.replace(
    "#include <uv_vertex>",
    `#include <uv_vertex>
 vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 vMapUv=uv*vec2(abs(normal.x)>.5?sz.z:sz.x,sz.y)/vec2(22.4,25.6);
 vEmissiveMapUv=vMapUv;`,
  );
};
