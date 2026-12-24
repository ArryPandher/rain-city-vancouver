import * as T from "three";
import { dist, tell } from "./sim.js";
import { flare } from "./geometry.js";
export const caches = [
  { x: -148, z: 10, name: "Canada Place" },
  { x: 266, z: -609, name: "Science World" },
  { x: 98, z: -610, name: "Stadium" },
  { x: 212, z: -88, name: "Gastown" },
  { x: -310, z: 731, name: "Stanley Park" },
  { x: -8, z: 303, name: "Lions Gate" },
];
export const paints = [
  ["Vermilion", 0xdc3012],
  ["Glacier", 0x96e8ff],
  ["Black pearl", 0x141822],
  ["Pacific", 0x117873],
  ["Marigold", 0xffa322],
  ["Orchid", 0x7326ad],
];
export function respray(s) {
  if (Math.abs(s.car.v) > 1 || s.foot)
    return tell(s, "Park the coupe to change paint");
  if (s.cash < 500) return tell(s, "Respray costs $500");
  s.paint = (s.paint + 1) % paints.length;
  s.cash -= 500;
  tell(s, paints[s.paint][0] + "   /   −$500");
}
export function toggle(s) {
  if (s.phase === "roam") {
    s.phase = "ready";
    tell(s, "Contract available");
    return;
  }
  if (s.phase === "won") {
    s.job = (s.job + 1) % 3;
  }
  s.phase = "roam";
  s.stage = 0;
  s.patrol = null;
  s.busted = s.escaped = false;
  s.damage = 0;
  tell(s, "Free roam   /   Find the six teal drops on foot", 3);
}
export function extras(scene, s) {
  let saved = "";
  try {
    const v = JSON.parse(localStorage.getItem("inlet.v1"));
    if (
      v &&
      Number.isSafeInteger(v.cash) &&
      v.cash >= 0 &&
      paints[v.paint] &&
      Number.isInteger(v.found)
    ) {
      s.cash = v.cash;
      s.paint = v.paint;
      s.found = v.found;
    }
  } catch {}
  const items = (s.network ? [] : caches).map((c) => {
    let group = new T.Group();
    scene.add(group);
    let m = new T.Mesh(
      new T.OctahedronGeometry(0.37),
      new T.MeshStandardMaterial({
        color: 0x75fff0,
        emissive: 0x159c85,
        flatShading: true,
      }),
    );
    group.add(m);
    flare(group, 0, 0, 0, 2.8, 0x38ffcc);
    return group;
  });
  const spray = new T.BufferGeometry(),
    count = 320,
    buf = new Float32Array(count * 3);
  spray.setAttribute("position", new T.BufferAttribute(buf, 3));
  const points = new T.Points(
    spray,
    new T.PointsMaterial({
      color: 0xdfeef7,
      transparent: true,
      opacity: 0.29,
      size: 0.046,
      depthWrite: false,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  let next = 0;
  return (dt, filming = false) => {
    for (let i = 0; i < items.length; i++) {
      let item = items[i],
        c = caches[i],
        bit = 1 << i;
      item.visible = !s.hidden && !(s.found & bit);
      if (s.found & bit) continue;
      item.position.set(c.x, 1.18 + Math.sin(s.elapsed * 2) * 0.21, c.z);
      item.rotation.y = s.elapsed * 2;
      if (!filming && s.foot && dist(s.person, c) < 2.25) {
        s.found |= bit;
        s.cash += 500;
        tell(s, c.name + "   /   +$500");
      }
    }
    const data = JSON.stringify({
      cash: s.cash,
      paint: s.paint,
      found: s.found,
    });
    if (!filming && saved !== data) {
      saved = data;
      try {
        localStorage.setItem("inlet.v1", data);
      } catch {}
    }
    points.visible = !filming && !s.network;
    if (filming) return;
    let c = s.car;
    for (let i = 1; i < buf.length; i += 3)
      buf[i] = Math.max(-1, buf[i] - dt * 1.85);
    if (c.v > 12)
      for (let i = 0; i < dt * c.v * 9; i++) {
        let j = (next++ % count) * 3,
          side = (Math.random() * 0.4 + 0.68) * (next % 2 ? 1 : -1);
        buf[j] = c.x - 1.52 * Math.sin(c.a) + side * Math.cos(c.a);
        buf[j + 1] = 0.09 + Math.random() * (0.17 + Math.abs(c.slip) * 0.018);
        buf[j + 2] = c.z + 1.52 * Math.cos(c.a) + side * Math.sin(c.a);
      }
    spray.attributes.position.needsUpdate = true;
  };
}
