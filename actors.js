import { gestures, outerwear } from "./streetlife.js";
import { grade, slope } from "./grades.js";
import { wardrobe, promenade } from "./promenade.js";
import { vehicle } from "./fleet.js";
import { paints } from "./extras.js";
import * as T from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";

import { texture, flare, pi, rand } from "./geometry.js";
import { dist, blocks, obstacles } from "./sim.js";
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
  m.position.y = 0.024;
  group.add(m);
}
function carModel(model) {
  let car = new T.Group(),
    wheels = [];
  model.traverse((m) => {
    if (!m.isMesh) return;
    let mat = m.material,
      name = mat.name;
    if (mat.name.endsWith("PAINT")) mat.envMapIntensity = 0.38;
    if (name.endsWith("TAILLIGHT_REFLECTOR")) {
      mat.emissiveIntensity = 0.85;
      mat.emissive.set(0xff240e);
    }
    if (mat.transmission) {
      mat.transmission = 0;
      mat.transparent = true;
      mat.opacity = 0.45;
    }
    if (name.endsWith("PAINT")) {
      mat.color.set(0xdc3012);
      mat.roughness = 0.24;
      mat.metalness = 0.47;
      mat.clearcoat = 0.82;
      mat.clearcoatRoughness = 0.18;
      // Intersect the reflected view ray with the suspension planes. Only the
      // coupe near the span needs these moving reflections over the sky map.
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        vec3 world=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;
        if(abs(world.x)<9. && world.z>16. && world.z<584.){
          vec3 ray=transpose(mat3(viewMatrix))*reflect(-normalize(vViewPosition),normal);
          float d=(sign(ray.x)*9.-world.x)/(abs(ray.x)<.01?.01:ray.x);
          vec3 hit=world+ray*d;
          float steel=1.-smoothstep(.05,.26,abs(mod(hit.z+2.5,5.)-2.5));
          float tower=1.-smoothstep(1.,1.9,min(abs(hit.z-155.),abs(hit.z-445.)));
          float rail=1.-smoothstep(1.3,1.65,hit.y);
          float mask=max(steel,max(rail,tower))*(1.-smoothstep(18.,55.,d));
          outgoingLight*=1.-.41*mask;
          outgoingLight+=vec3(1.,.56,.29)*.29*exp(-length(vec2(hit.y-8.55,mod(hit.z-12.5,35.)-17.5))*1.4);
        }
        #include <opaque_fragment>`,
        );
      };
    }
    if (name.endsWith("WINDOWS")) {
      mat.color.set(0x273432);
      mat.opacity = 1;
      mat.roughness = 0.098;
      mat.metalness = 0.8;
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
  // Low, wind-swept tyre mist. Spread increases with distance from the tyre.
  const mist = new T.BufferGeometry();
  const pos = new T.BufferAttribute(new Float32Array(3 * 230), 3);
  mist.setAttribute("position", pos);
  const vapour = texture(64, 64, (c) => {
    let g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fff");
    g.addColorStop(1, "#fff0");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const spray = new T.Points(
    mist,
    new T.PointsMaterial({
      map: vapour,
      transparent: true,
      depthWrite: false,
      opacity: 0.047,
      size: 0.43,
      color: 0xcfc2b9,
    }),
  );
  spray.frustumCulled = false;
  spray.visible = false;
  car.add(spray);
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
      flare(car, x * s, 0.6, -2.05, 0.83, 0xffdeb4);
    }
    lights.push(flare(car, s * 0.54, 0.65, 2.21, 1.47, 0xff2810));
  }
  let plate = texture(512, 128, (c) => {
    c.fillStyle = "#e7dfcc";
    c.fillRect(0, 0, 512, 128);
    c.fillStyle = "#273350";
    c.font = "bold 76px monospace";
    c.textAlign = "center";
    c.fillText("INL  604", 256, 99, 420);
    c.font = "bold 23px Georgia";
    c.fillStyle = "#3f668d";
    c.fillText("Beautiful British Columbia", 256, 23);
    c.fillStyle = "#e8a427";
    c.beginPath();
    c.arc(256, 68, 18, 0, 2 * pi);
    c.fill();
  });
  let mesh = new T.Mesh(
    new T.PlaneGeometry(0.398, 0.148),
    new T.MeshBasicMaterial({ map: plate }),
  );
  mesh.position.set(0, 0.615, 2.174);
  car.add(mesh);
  return {
    car,
    update(c, dt, k, time) {
      spray.visible = c.v > 9;
      if (spray.visible) {
        spray.material.opacity = Math.min(0.054, (c.v - 9) * 0.006);
        for (let i = 0; i < pos.count; i++) {
          const t = (time * 1.87 + i * 0.61803) % 1,
            side = i % 2 ? -1 : 1;
          pos.setXYZ(
            i,
            side * (0.735 + t * (0.36 + 0.44 * Math.sin(i * 657))),
            0.07 + t * (1 - t) * (0.88 + 0.69 * Math.cos(i * 347)),
            1.44 + 3.93 * t,
          );
        }
        pos.needsUpdate = true;
      }
      model.getObjectByName("Object_10").material.emissiveIntensity =
        k.down || k.brake ? 4.1 : 0.85;
      car.position.set(c.x, 0.03, c.z);
      car.rotation.y = -c.a;
      model.rotation.z = 0.026 * c.steer * Math.min(1, Math.abs(c.v) / 12);
      for (let w of wheels) {
        w.spin.rotation.x += (dt * c.v) / 0.31;
        if (w.front) w.pivot.rotation.y = -c.steer * 0.44;
      }
      for (let l of lights) l.scale.setScalar(k.down || k.brake ? 1.68 : 0.54);
    },
  };
}
function human(source, color, index, mapped = false) {
  let root = clone(source.scene),
    mixer = new T.AnimationMixer(root),
    state;
  root.traverse((m) => {
    if (m.isMesh && /tshirt|hoodie|jeans/.test(m.material.name)) {
      m.material = m.material.clone();
      m.material.color.set(
        m.material.name.includes("jeans")
          ? [0x354356, 0x252d34, 0x675f50, 0x24252c, 0x58667c][(index ?? 0) % 5]
          : color,
      );
    }
  });
  const faceParts = [],
    opaque = [];
  if (index !== undefined) {
    wardrobe(root, index);
    if (mapped) outerwear(root, index);
    root.traverse((m) => {
      if (!m.isMesh) return;
      if (
        /^(Teeth|Tongue|Iris|Eye|Eyebrow|Eyelash|Cornea)$/.test(m.material.name)
      )
        faceParts.push(m);
      if (!m.material.transparent && !m.material.isMeshBasicMaterial)
        opaque.push(m);
    });
  }
  let group = new T.Group();
  group.add(root);
  shadow(group, 1.07, 0.83);
  group.children.at(-1).material.opacity = 0.48;
  let clips = source.animations.slice(0, 6).map((c) => mixer.clipAction(c));
  let lastWalker;
  const pose = mapped ? gestures(root, index) : null;
  return {
    group,
    update(o, dt, anim, filming = false) {
      // Keep faces and cast shadows for close-ups. Contact shadows stay on
      // the pavement at every range, including across the harbour.
      for (const m of faceParts) m.visible = filming || o.distance < 27;
      for (const m of opaque) m.castShadow = filming || o.distance < 34;
      let sidewalk =
        Math.abs(o.x - Math.round(o.x / 100) * 100) > 9.5 &&
        Math.abs(o.z - Math.round(o.z / 100) * 100) > 9.5 &&
        o.z < 0;
      group.position.set(
        o.x,
        sidewalk ? 0.15 : o.x < -21 && o.z > 9 && o.z < 19 ? 0.115 : 0.018,
        o.z,
      );
      if (o.ground !== undefined) group.position.y = o.ground;
      group.rotation.y = pi - o.a;
      if (index !== undefined && (o !== lastWalker || dt === 0)) {
        mixer.stopAllAction();
        clips[anim].reset().setEffectiveWeight(1).play();
        clips[anim].time =
          (o.phase ?? o.offset * 0.127) % clips[anim].getClip().duration;
        state = anim;
        lastWalker = o;
      }
      if (state !== anim) {
        if (state !== undefined) clips[state].fadeOut(0.16);
        clips[anim].reset().setEffectiveWeight(1).fadeIn(0.16).play();
        if (o.phase)
          clips[anim].time = o.phase % clips[anim].getClip().duration;
        state = anim;
      }
      clips[anim].timeScale = o.rate || 1;
      mixer.update(dt);
      pose?.(o, mixer.time);
    },
  };
}
export function actors(scene, s, model, male, female) {
  const main = carModel(model.scene),
    hero = human(male, 0x282636);
  scene.add(main.car, hero.group);
  const fleet = [
    [0x34434e, "sedan"],
    [0xd4d7d3, "suv"],
    [0x939590, "van"],
    [0xffb21c, "taxi"],
    [0x162431, "suv"],
    [0x782e25, "sedan"],
  ];
  const types = fleet.map(([color, kind]) => {
    const m = vehicle(color, kind);
    shadow(m, 3.52, 6.6);
    return m;
  });
  const patrol = vehicle(0x161e28);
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
  // Reuse the detailed coupe for close traffic and curbside parking.
  function coupe(color) {
    const car = main.car.clone();
    for (const id of [4, 10]) {
      const mesh = car.getObjectByName("Object_" + id);
      mesh.material = mesh.material.clone();
      if (id === 4) mesh.material.color.set(color);
      else mesh.material.emissiveIntensity = 0.32;
    }
    return car;
  }
  if (!s.network)
    for (const [x, z, c] of [
      [234, -91.62, 0x516375],
      [261, -91.62, 0x283138],
      [243, -108.46, 0xebd4bf],
      [277, -108.46, 0x3a2624],
    ]) {
      const car =
        x === 234 ? coupe(c) : vehicle(c, x === 261 ? "van" : "suv", true);
      if (x !== 234) shadow(car, 3.5, 6.2);
      car.position.set(x, 0.018, z);
      car.rotation.y = z > -100 ? -pi / 2 : pi / 2;
      obstacles.push([x, z, 2.14, 0.91]);
      scene.add(car);
    }
  const cars = s.traffic.slice(0, s.network ? 90 : undefined).map((t, i) => {
    let m =
      i === 22 || i === 4
        ? coupe(i === 22 ? 0x526373 : 0xcfc4bf)
        : types[t.style ?? i % 6].clone();
    if (i === 22 || i === 4)
      for (const side of [-1, 1])
        flare(m, 0.54 * side, 0.6, -2.25, 1.32, 0xffddae);
    m.userData.axles = m.children.filter((node) => node.name === "rolling");
    scene.add(m);
    return m;
  });
  const paths = s.network ? s.walkers : promenade(scene);
  const crowd = Array.from({ length: 24 }, (_, i) => {
    let npc = human(
      i % 2 ? male : female,
      [
        0xbb5833, 0x1f3446, 0xd7cba9, 0x483745, 0x35584c, 0x857974, 0xb38542,
        0x853441, 0x394252, 0x7397a4, 0x20282f,
      ][i % 11],
      i,
      !!s.network,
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
  for (let i = 0; i < 12; i++)
    walkers.push({
      x: 0,
      z: 13.2 + (i % 3) * 1.28,
      origin: -263 + 68 * (i % 4),
      a: pi / 2,
      offset: i * 33.2 + 18,
      v: 1.17 + (i % 4) * 0.11,
    });
  walkers = walkers.filter(
    (w) => !(w.origin === 250 && Math.abs(w.z + 100) < 14),
  );
  if (s.network) walkers = [];
  walkers.push(...paths);
  return (dt, k) => {
    main.update(s.car, dt, k, s.elapsed);
    if (s.network) {
      const c = s.car;
      main.car.position.y += grade(c.x, c.z);
      main.car.rotation.set(
        slope(c.x, c.z, c.a),
        -c.a,
        slope(c.x, c.z, c.a + Math.PI / 2),
        "YXZ",
      );
    }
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
    hero.group.visible = s.foot && !s.firstPerson;
    if (s.network) s.person.ground = grade(s.person.x, s.person.z) + 0.015;
    if (s.foot)
      hero.update(s.person, dt, s.person.moving ? (s.person.run ? 2 : 1) : 0);
    let o = s.foot ? s.person : s.car;
    let visible = s.traffic;
    if (s.network) {
      const nearby = new Set(
        s.traffic
          .filter((t) => dist(o, t) < 245)
          .sort((a, b) => dist(o, a) - dist(o, b))
          .slice(0, cars.length),
      );
      visible = cars.map((m) =>
        nearby.delete(m.userData.driver) ? m.userData.driver : null,
      );
      const incoming = nearby.values();
      cars.forEach((m, i) => {
        m.userData.driver = visible[i] ??= incoming.next().value;
      });
    }
    cars.forEach((m, i) => {
      let t = visible[i];
      if (!t) {
        m.visible = false;
        return;
      }
      m.visible = dist(o, t) < 245;
      if (!m.visible) return;
      for (const axle of m.userData.axles)
        axle.rotation.x = ((t.axis ? t.x : -t.z) * t.dir) / -0.35;
      m.position.set(t.x, 0, t.z);
      m.rotation.y = -t.a;
      if (s.network) {
        m.position.y = grade(t.x, t.z);
        m.rotation.set(
          slope(t.x, t.z, t.a),
          -t.a,
          slope(t.x, t.z, t.a + Math.PI / 2),
          "YXZ",
        );
      }
    });
    if (s.filming && dt === 0) {
      for (const npc of crowd) {
        npc.walker = null;
        npc.group.visible = false;
      }
    }
    const localWalkers = s.network
      ? walkers.filter(
          (w) =>
            o.x > w.minX - 80 &&
            o.x < w.maxX + 80 &&
            o.z > w.minZ - 80 &&
            o.z < w.maxZ + 80,
        )
      : walkers;
    for (let w of localWalkers) {
      if (w.y !== undefined) {
        w.locate?.(s.elapsed);
        w.distance = dist(w, o) + (w.priority || 0);
        continue;
      }
      w.rate = w.v / 1.34;
      let d = (s.elapsed * w.v + w.offset) % 136;
      w.x = w.origin + 34 - Math.abs(d - 68);
      w.a = d < 68 ? pi / 2 : -pi / 2;
      w.distance = dist(w, o) + (s.filming ? 56 : 0);
    }
    localWalkers.sort(
      (a, b) =>
        a.distance - b.distance ||
        (a.phase ?? a.offset) - (b.phase ?? b.offset),
    );
    const nearby = localWalkers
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
      npc.update(w, dt, w.anim ?? 1, s.filming);
      npc.group.position.y = s.network
        ? grade(w.x, w.z) + w.y
        : (w.y ?? (w.z > 0 ? 0.106 : 0.15));
    }
  };
}
