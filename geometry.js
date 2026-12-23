import * as T from "three";
export const V = T.Vector3,
  pi = Math.PI;
let seed = 1821;
export const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
const unit = new T.BoxGeometry(),
  rod = new T.CylinderGeometry(0.5, 0.5, 1, 8),
  ball = new T.SphereGeometry(0.5, 10, 8);
const groups = new Map(),
  o = new T.Object3D(),
  up = new V(0, 1, 0);
export const matte = new T.MeshLambertMaterial(),
  lit = new T.MeshBasicMaterial();
export function add(g, m, c, x, y, z, w, h, d, q) {
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(0, 0, 0);
  if (q?.isQuaternion) o.quaternion.copy(q);
  else if (q) o.rotation.set(...q);
  o.updateMatrix();
  let id =
    g.id + "-" + m.id + "-" + Math.floor(x / 160) + "-" + Math.floor(z / 160);
  if (!groups.has(id)) groups.set(id, { g, m, items: [] });
  groups.get(id).items.push([o.matrix.clone(), new T.Color(c)]);
}
export const box = (c, x, y, z, w, h, d, m = matte, q) =>
  add(unit, m, c, x, y, z, w, h, d, q);
export const sphere = (c, x, y, z, w, h, d, m = matte) =>
  add(ball, m, c, x, y, z, w, h, d);
export function beam(c, a, b, w, m = matte, g = rod) {
  let v = new V(...b).sub(new V(...a)),
    mid = v
      .clone()
      .multiplyScalar(0.5)
      .add(new V(...a));
  add(
    g,
    m,
    c,
    ...mid,
    w,
    v.length(),
    w,
    new T.Quaternion().setFromUnitVectors(up, v.normalize()),
  );
}
export function flush(scene) {
  for (let { g, m, items } of groups.values()) {
    const mesh = new T.InstancedMesh(g, m, items.length);
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    scene.add(mesh);
  }
  groups.clear();
}
export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function sign(
  text,
  x,
  y,
  z,
  w,
  h,
  bg = "#16514c",
  color = "#fff",
  a = 0,
) {
  const map = texture(512, 128, (ctx, W, H) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.font = "bold 67px sans-serif";
    ctx.fillText(text, W / 2, 87, W - 35);
  });
  add(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map }),
    0xffffff,
    x,
    y,
    z,
    w,
    h,
    1,
    [0, a, 0],
  );
}
const glow = texture(128, 128, (ctx, w, h) => {
  let g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [p, a] of [
    [0, 1],
    [0.07, 0.63],
    [0.28, 0.19],
    [1, 0],
  ])
    g.addColorStop(p, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
});
export function flare(parent, x, y, z, size, c) {
  let sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color: c,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sprite.position.set(x, y, z);
  sprite.scale.setScalar(size);
  parent.add(sprite);
  return sprite;
}

// Soft contact occlusion at the base of street furniture.
const footprint = new T.PlaneGeometry(),
  occlusion = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (c) => {
      const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, "#100a11bf");
      gradient.addColorStop(0.4, "#100a1166");
      gradient.addColorStop(1, "#100a1100");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 128);
    }),
  });
export function contact(x, y, z, w, d) {
  add(footprint, occlusion, 0xffffff, x, y, z, w, d, 1, [-pi / 2, 0, 0]);
}
