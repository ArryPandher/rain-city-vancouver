import { wetFinish } from "./finish.js";
import { paints } from "./extras.js";
import * as T from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { texture, flare, pi, rand } from "./geometry.js";
import { dist, blocks } from "./sim.js";
const shadowMap = texture(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#000e");
  g.addColorStop(0.66, "#000a");
  g.addColorStop(1, "#0000");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function shadow(group, w, d) {
  let m = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: shadowMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.rotation.x = -pi / 2;
  m.position.y = 0.042;
  group.add(m);
}
function carModel(model) {
  let car = new T.Group(),
    wheels = [];
  model.traverse((m) => {
    if (!m.isMesh) return;
    m.castShadow = m.receiveShadow = true;
    let mat = m.material,
      name = mat.name;
    if (mat.transmission) {
      mat.transmission = 0;
      mat.transparent = true;
      mat.opacity = 0.45;
    }
    if (name.endsWith("TAILLIGHT_REFLECTOR")) {
      mat.emissive.set(0xff1507);
      mat.emissiveIntensity = 0.71;
      mat.color.set(0x9e0705);
    }
    if (name.endsWith("PAINT")) {
      mat.color.set(0xb31d11);
      mat.roughness = 0.218;
      mat.metalness = 0.31;
      wetFinish(mat);
      mat.clearcoat = 0.78;
      mat.clearcoatRoughness = 0.13;
    }
    if (name.endsWith("WINDOWS")) {
      mat.color.set(0x34404d);
      mat.opacity = 1;
      mat.roughness = 0.061;
      mat.metalness = 1;
    }
  });
  model.updateMatrixWorld();
  for (let i = 0; i < 4; i++) {
    let front = i < 2,
      pivot = new T.Group(),
      spin = new T.Group();
    pivot.position.set((i % 2 ? -1 : 1) * 0.705, 0.31, front ? 1.35 : -1.24);
    model.add(pivot);
    pivot.add(spin);
    let rolling = new T.Group(),
      fixed = new T.Group();
    spin.add(rolling);
    pivot.add(fixed);
    for (let j = 15; j < 25; j += 2) {
      let part = model.getObjectByName("Object_" + (j + i * 10));
      if (part) (j <= 19 ? rolling : fixed).attach(part);
    }
    if (front) rolling.rotation.y = fixed.rotation.y = 0.503;
    wheels.push({ front, pivot, spin });
  }
  model.rotation.y = pi;
  car.add(model);
  shadow(car, 3.55, 6.6);
  for (let x of [-0.72, 0.72])
    for (let z of [-1.35, 1.24]) {
      const tire = new T.Group();
      tire.position.set(x, 0, z);
      shadow(tire, 0.76, 1.04);
      car.add(tire);
    }
  let lights = [];
  for (let s of [-1, 1]) {
    let bar = new T.Mesh(
      new T.BoxGeometry(0.416, 0.039, 0.054),
      new T.MeshBasicMaterial({ color: 0xc2080b }),
    );
    bar.position.set(s * 0.534, 0.68, 2.146);
    car.add(bar);
    for (let x of [0.435, 0.589]) {
      let lamp = new T.Mesh(
        new T.CircleGeometry(0.058, 18),
        new T.MeshBasicMaterial({ color: 0xfff2ce }),
      );
      lamp.rotation.y = pi;
      lamp.position.set(x * s, 0.598, -2.016);
      car.add(lamp);
      flare(car, x * s, 0.6, -2.05, 0.41, 0xffdeb4);
    }
    lights.push(flare(car, s * 0.54, 0.65, 2.21, 1.47, 0xff2810));
  }
  let plate = texture(512, 128, (c) => {
    c.fillStyle = "#e7dfcc";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#273350";
    c.font = "bold 85px monospace";
    c.textAlign = "center";
    c.fillText("YYZ  416", 256, 104, 468);
    c.font = "bold 22px sans-serif";
    c.fillText("O N T A R I O", 256, 23);
    c.strokeStyle = "#343a56";
    c.lineWidth = 5;
    c.strokeRect(3, 3, 506, 122);
  });
  let mesh = new T.Mesh(
    new T.PlaneGeometry(0.47, 0.118),
    new T.MeshBasicMaterial({ map: plate }),
  );
  mesh.position.set(0, 0.615, 2.174);
  car.add(mesh);
  return {
    car,
    update(c, dt, k) {
      car.position.set(c.x, 0.03, c.z);
      car.rotation.y = -c.a;
      model.rotation.z = 0.026 * c.steer * Math.min(1, Math.abs(c.v) / 12);
      for (let w of wheels) {
        w.spin.rotation.x += (dt * c.v) / 0.31;
        if (w.front) w.pivot.rotation.y = -c.steer * 0.44;
      }
      for (let l of lights) l.scale.setScalar(k.down || k.brake ? 1.82 : 0.77);
    },
  };
}
function human(source, color) {
  let root = clone(source.scene),
    mixer = new T.AnimationMixer(root),
    state;
  root.traverse((m) => {
    if (m.isMesh) m.castShadow = m.receiveShadow = true;
    if (m.isMesh && /tshirt|hoodie|jeans/.test(m.material.name)) {
      m.material = m.material.clone();
      m.material.color.set(
        m.material.name.includes("jeans") ? 0x354356 : color,
      );
    }
  });
  let group = new T.Group();
  group.add(root);
  shadow(group, 1.5, 1.25);
  let clips = source.animations.slice(0, 3).map((c) => mixer.clipAction(c));
  return {
    group,
    update(o, dt, anim) {
      group.position.set(o.x, 0.05, o.z);
      group.rotation.y = pi - o.a;
      if (state !== anim) {
        if (state !== undefined) clips[state].fadeOut(0.16);
        clips[anim].reset().fadeIn(0.16).play();
        state = anim;
      }
      mixer.update(dt);
    },
  };
}
function trafficMesh(color) {
  let parts = [];
  function part(c, x, y, z, w, h, d, r = 0.05, round = false) {
    let g = round
      ? new T.CylinderGeometry(h / 2, h / 2, w, 16)
          .rotateZ(pi / 2)
          .toNonIndexed()
      : new RoundedBoxGeometry(w, h, d, 1, r);
    g.translate(x, y, z);
    let colors = new Float32Array(g.attributes.position.count * 3),
      rgb = new T.Color(c);
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    parts.push(g);
  }
  part(color, 0, 0.62, 0, 1.84, 0.82, 4.38, 0.21);
  part(0x253345, 0, 1.1, 0.12, 1.67, 0.79, 2.7, 0.36);
  part(color, 0, 1.47, 0.18, 1.46, 0.09, 2);
  part(0x161821, 0, 0.4, -2.16, 1.47, 0.24, 0.11);
  part(0xe8e2d4, 0, 0.633, 2.2, 0.52, 0.147, 0.041);
  part(0x14202c, 0, 0.87, 2.17, 1.52, 0.038, 0.043);
  part(0x19181a, 0, 0.32, 2.146, 1.53, 0.17, 0.11);
  for (let s of [-1, 1]) {
    part(color, 0.794 * s, 1.122, 0.07, 0.054, 0.63, 0.091);
    part(color, 0.929 * s, 1.05, -0.93, 0.221, 0.133, 0.184);
    part(0x19181c, 0.923 * s, 0.473, 0, 0.032, 0.041, 2.146);
    part(0xff2020, s * 0.59, 0.79, 2.17, 0.5, 0.155, 0.09);
    part(0xfff7d7, s * 0.59, 0.79, -2.17, 0.5, 0.155, 0.09);
    for (let z of [-1.42, 1.42]) {
      part(0x14151a, s * 0.85, 0.35, z, 0.25, 0.69, 0.69, 0.12, true);
      part(0x93939a, s * 0.971, 0.35, z, 0.034, 0.4, 0.4, 0.04, true);
    }
  }
  return new T.Mesh(
    mergeGeometries(parts),
    new T.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.33,
      roughness: 0.34,
    }),
  );
}
function pavement(x, z) {
  if (z > 9.45) return 0.13;
  const gap = (a) => Math.abs(a - 100 * Math.round(a / 100));
  return z < 0 && gap(x) > 9.5 && gap(z) > 9.5 ? 0.13 : 0;
}
export function actors(scene, s, model, male, female) {
  const main = carModel(model.scene),
    hero = human(male, 0x282636);
  scene.add(main.car, hero.group);
  const types = [
    0xb72c19, 0x233349, 0xaaaaa4, 0xf7a833, 0x262630, 0x396e68,
  ].map(trafficMesh);
  const patrol = trafficMesh(0x161e28);
  scene.add(patrol);
  const flash = [-1, 1].map((side) => {
    let light = new T.Mesh(
      new T.BoxGeometry(0.53, 0.115, 0.29),
      new T.MeshBasicMaterial({ color: side > 0 ? 0x458eff : 0xff3030 }),
    );
    light.position.set(0.28 * side, 1.56, 0);
    patrol.add(light);
    return flare(patrol, 0.28 * side, 1.66, 0, 4, light.material.color);
  });
  const cars = s.traffic.map((t, i) => {
    let m = types[i % 6].clone();
    m.castShadow = m.receiveShadow = true;
    shadow(m, 3.5, 6.61);
    if (t.axis && (t.lane === -300 || t.lane === 0)) {
      for (let side of [-1, 1]) {
        flare(m, side * 0.56, 0.76, -2.254, 0.94, 0xffedbd);
        flare(m, side * 0.56, 0.76, 2.223, 0.88, 0xff1f08);
      }
    }
    scene.add(m);
    return m;
  });
  const crowd = Array.from({ length: 16 }, (_, i) => {
    let npc = human(
      i % 2 ? male : female,
      [0xc27d58, 0x244866, 0xa95761, 0x859990, 0xe1c294][i % 5],
    );
    scene.add(npc.group);
    return npc;
  });
  let walkers = blocks.flatMap(({ x, z }) =>
    [-1, 1].flatMap((side) =>
      [0, 1].map((i) => ({
        x,
        z: z + side * 37.5,
        origin: x,
        a: (side * pi) / 2,
        offset: rand() * 66 + i * 13,
        v: 1.1 + rand() * 0.52,
      })),
    ),
  );
  for (let x = -550; x <= 550; x += 100) {
    for (let i = 0; i < 3; i++)
      walkers.push({
        x,
        z: 12.7 + i * 0.51,
        origin: x,
        offset: i * 45 + rand() * 9,
        v: 1.17 + i * 0.2,
      });
  }
  for (let x of [-350, -250])
    for (let z of [-311.1, -286.96, -289.45])
      walkers.push({ x, z, origin: x, offset: Math.abs(z * 4) % 40, v: 1.24 });
  for (let z of [-50, -150])
    for (let x of [388.9, 411.4]) {
      for (let i = 0; i < 3; i++)
        walkers.push({
          x,
          z,
          vertical: true,
          origin: z,
          offset: i * 48 + rand() * 11,
          v: 1.13 + i * 0.21,
        });
    }
  return (dt, k) => {
    main.update(s.car, dt, k);
    model.scene
      .getObjectByName("Object_4")
      .material.color.set(paints[s.paint][1]);
    patrol.visible = !!s.patrol;
    if (s.patrol) {
      patrol.position.set(s.patrol.x, 0, s.patrol.z);
      patrol.rotation.y = -s.patrol.a;
      flash.forEach(
        (f, i) => (f.visible = Math.floor(s.elapsed * 8) % 2 === i),
      );
    }
    hero.group.visible = s.foot;
    if (s.foot)
      hero.update(s.person, dt, s.person.moving ? (s.person.run ? 2 : 1) : 0);
    if (s.foot)
      hero.group.position.y = 0.035 + pavement(s.person.x, s.person.z);
    main.car.position.y = 0.003 + pavement(s.car.x, s.car.z);
    let o = s.foot ? s.person : s.car;
    cars.forEach((m, i) => {
      let t = s.traffic[i];
      m.visible = dist(o, t) < 245;
      m.position.set(t.x, 0, t.z);
      m.rotation.y = -t.a;
    });
    for (let w of walkers) {
      let d = (s.elapsed * w.v + w.offset) % 136;
      w[w.vertical ? "z" : "x"] = w.origin + 34 - Math.abs(d - 68);
      w.a = w.vertical ? (d < 68 ? pi : 0) : d < 68 ? pi / 2 : -pi / 2;
      w.distance = dist(w, o);
    }
    walkers.sort((a, b) => a.distance - b.distance);
    const nearby = walkers
      .slice(0, crowd.length)
      .filter((w) => w.distance < 78);
    for (let npc of crowd)
      if (!nearby.includes(npc.walker)) {
        npc.group.visible = false;
        npc.walker = null;
      }
    for (let w of nearby) {
      const npc =
        crowd.find((n) => n.walker === w) || crowd.find((n) => !n.walker);
      npc.walker = w;
      npc.group.visible = true;
      npc.update(w, dt, 1);
      npc.group.position.y = 0.15;
    }
  };
}
