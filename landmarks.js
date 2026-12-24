import { grade } from "./grades.js";
import { heritage } from "./heritage.js";
import { launch } from "./launch.js";
import { hems, terrace } from "./pier.js";
import * as T from "three";
import { surface } from "./surfaces.js";
import { pi, texture } from "./geometry.js";
import { obstacles } from "./sim.js";
const materials = {
  curtain: surface("curtain"),
  windows: surface("windows"),
  stone: surface("mineral-color"),
  metal: surface("patina-color"),
  granite: surface("granite"),
};
function place(scene, model, x, y, z, scale, rotation = 0) {
  const parent = new T.Group();
  parent.add(model.scene);
  parent.position.set(x, y, z);
  parent.scale.set(...scale);
  parent.rotation.y = rotation;
  parent.updateMatrixWorld(true);
  model.scene.traverse((m) => {
    if (!m.isMesh) return;
    const mat = m.material;
    if (mat.name === "glass") {
      mat.roughness = 0.16;
      mat.metalness = 0.58;
      mat.color.set(0x3b5967);
      mat.envMapIntensity = 0.55;
    }
    if (mat.name === "fabric") {
      mat.color.set(0xcfc6bf);
      mat.side = T.DoubleSide;
      mat.emissive.set(0x292329);
      hems(m);
    }
    if (mat.name === "glow") {
      mat.emissive.set(0xffc072);
      mat.emissiveIntensity = 0.82;
    }
    if (
      mat.name === "concrete" ||
      mat.name === "stone" ||
      mat.name === "granite"
    )
      mat.color.set(0x89817f);
    if (mat.name === "brick" && scale[0] === 1.08) mat.color.set(0x625958);
    if (mat.name === "brass") {
      mat.color.set(0xc78831);
      mat.metalness = 0.78;
      mat.roughness = 0.24;
    }
    if (mat.name === "bronze") {
      mat.color.set(0x352a24);
      mat.roughness = 0.39;
      mat.metalness = 0.67;
    }
    if (
      mat.name === "glass" ||
      mat.name === "concrete" ||
      mat.name === "bronze" ||
      mat.name === "granite"
    ) {
      const map =
        mat.name === "glass"
          ? materials.curtain
          : mat.name === "bronze"
            ? materials.metal
            : mat.name === "granite"
              ? materials.granite
              : materials.stone;
      if (mat.name === "glass" && scale[1] < 1) {
        mat.emissiveMap = materials.windows;
        mat.emissive.set(0xffcb88);
        mat.emissiveIntensity = 0.13;
        mat.color.set(0x495f6c);
        mat.roughness = 0.25;
      }
      if (mat.name === "granite") mat.color.set(0xa29991);
      const g = m.geometry,
        p = g.attributes.position,
        n = g.attributes.normal,
        uv = [];
      // Model vertices are quantized. Recover metres before projecting the surface.
      let meters = m.matrixWorld.getMaxScaleOnAxis(),
        tile =
          (mat.name === "glass" ? 18 : mat.name === "granite" ? 0.95 : 3.8) /
          meters;
      for (let i = 0; i < p.count; i++)
        uv.push(
          (Math.abs(n.getX(i)) > 0.6 ? p.getZ(i) : p.getX(i)) / tile,
          (Math.abs(n.getY(i)) > 0.6 ? p.getZ(i) : p.getY(i)) / tile,
        );
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      mat.map = map;
    }
  });
  scene.add(parent);
  return parent;
}
function clock(scene, model, x = 219, z = -88.1) {
  place(scene, model, x, 0.13, z, [1.08, 1.08, 1.08]);
  model.scene.getObjectByName("gastown-steam-clock-0-glow").visible = false;
  model.scene.getObjectByName("gastown-steam-clock-0-brick").visible = false;
  obstacles.push([x, z, 0.51, 0.51]);
  const face = texture(512, 512, (c) => {
    c.translate(256, 256);
    const enamel = c.createRadialGradient(-65, -75, 4, 0, 0, 250);
    enamel.addColorStop(0, "#fff7d8");
    enamel.addColorStop(0.84, "#f7dc9b");
    enamel.addColorStop(1, "#af834d");
    c.fillStyle = enamel;
    c.beginPath();
    c.arc(0, 0, 254, 0, pi * 2);
    c.fill();
    c.strokeStyle = "#3a211b";
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = "#2f1b16";
    c.font = "bold 56px Georgia";
    c.textAlign = "center";
    for (let i = 0; i < 60; i++) {
      c.fillRect(-3, -242, 6, i % 5 ? 13 : 25);
      if (i % 5 === 0)
        c.fillText(
          [
            "XII",
            "I",
            "II",
            "III",
            "IV",
            "V",
            "VI",
            "VII",
            "VIII",
            "IX",
            "X",
            "XI",
          ][i / 5],
          0,
          -158,
        );
      c.rotate(pi / 30);
    }
    for (let r of [144, 149, 219, 245]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.lineWidth = r === 149 ? 2.7 : 1.4;
      c.stroke();
    }
    c.font = "bold 18px Georgia";
    c.fillText("G A S T O W N", 0, -69);
    c.font = "13px Georgia";
    c.fillText("V A N C O U V E R", 0, 88);
    c.fillText("•  1977  •", 0, 106);
  });
  const mat = new T.MeshBasicMaterial({ map: face });
  const handMetal = new T.MeshStandardMaterial({
    color: 0x191817,
    metalness: 0.4,
    roughness: 0.35,
  });
  const hands = [0.238, 0.166].map((length) => {
    const path = new T.Shape();
    path.moveTo(0, length);
    for (const [x, y] of [
      [13, 0.8],
      [5, 0.68],
      [6, 0.4],
      [15, 0.31],
      [6, 0.23],
      [5, -0.16],
      [0, -0.21],
      [-5, -0.16],
      [-6, 0.23],
      [-15, 0.31],
      [-6, 0.4],
      [-5, 0.68],
      [-13, 0.8],
    ])
      path.lineTo(x * 0.001, y * length);
    path.closePath();
    return new T.ExtrudeGeometry(path, {
      depth: 0.003,
      bevelThickness: 0.0006,
      bevelSize: 0.0008,
      bevelSegments: 2,
    });
  });
  const dials = [];
  for (let a = 0.28; a < pi * 2; a += pi / 2) {
    let dial = new T.Mesh(new T.CircleGeometry(0.292, 80), mat);
    const hub = new T.Mesh(
      new T.SphereGeometry(0.013, 18, 12),
      new T.MeshStandardMaterial({
        color: 0xf3bb61,
        metalness: 0.65,
        roughness: 0.28,
      }),
    );
    hub.position.z = 0.012;
    dial.add(hub);
    const pair = hands.map((g, i) => {
      const hand = new T.Mesh(g, handMetal);
      hand.position.z = i ? 0.006 : 0.012;
      dial.add(hand);
      return hand;
    });
    dials.push(pair);
    dial.rotation.y = a;
    dial.position.set(x + 0.451 * Math.sin(a), 3.834, z + 0.451 * Math.cos(a));
    scene.add(dial);
  }
  // Inset the mechanism and accent the trim around the clock.
  for (let a = 0.28; a < pi * 2; a += pi / 2) {
    const panel = new T.Mesh(
      new T.BoxGeometry(0.49, 0.27, 0.042),
      new T.MeshStandardMaterial({
        color: 0x674f2a,
        metalness: 0.6,
        roughness: 0.44,
      }),
    );
    panel.rotation.y = a;
    panel.position.set(x + 0.59 * Math.sin(a), 0.83, z + 0.59 * Math.cos(a));
    scene.add(panel);
  }
  const plaque = texture(512, 256, (c) => {
    c.fillStyle = "#291f18";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#c7a770";
    c.lineWidth = 5;
    c.strokeRect(9, 9, 494, 238);
    c.fillStyle = "#eac58e";
    c.textAlign = "center";
    c.font = "bold 67px Georgia";
    c.fillText("GASTOWN", 256, 103);
    c.font = "40px Georgia";
    c.fillText("STEAM CLOCK", 256, 172);
    c.fillRect(180, 207, 152, 3);
  });
  for (let a = 0.28; a < pi * 2; a += pi / 2) {
    const label = new T.Mesh(
      new T.PlaneGeometry(0.448, 0.227),
      new T.MeshBasicMaterial({ map: plaque }),
    );
    label.rotation.y = a;
    label.position.set(x + 0.616 * Math.sin(a), 0.83, z + 0.616 * Math.cos(a));
    scene.add(label);
  }
  const fog = texture(128, 128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#ffffffab");
    g.addColorStop(0.5, "#ffffff56");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const wisps = Array.from({ length: 26 }, () => {
    const p = new T.Sprite(
      new T.SpriteMaterial({
        map: fog,
        depthWrite: false,
        transparent: true,
        color: 0xffebdc,
      }),
    );
    scene.add(p);
    return p;
  });
  return (t) => {
    for (const [minute, hour] of dials) {
      minute.rotation.z = -pi / 3 - (t * pi) / 1800;
      hour.rotation.z = (pi * 11) / 36 - (t * pi) / 21600;
    }
    wisps.forEach((p, i) => {
      let u = (t * 0.36 + i / 26) % 1;
      p.material.rotation = i * 2.4 + t * 0.26;
      p.position.set(
        x + u * u * 1.45 + (0.02 + u * 0.31) * Math.sin(i * 68 + t * 2),
        5.15 + u * 3.8,
        z + 0.36 * u * Math.sin(t + i),
      );
      p.scale.setScalar(0.16 + u * 2.04);
      p.material.opacity =
        0.67 * (1 - u) ** 1.4 * (0.7 + 0.3 * Math.sin(t * 2 - u * 7));
    });
  };
}
export async function landmarks(scene, loader, map) {
  const [pier, timer, centre, marine, maple] = await Promise.all(
    [
      "canada-place",
      "gastown-steam-clock",
      "harbour-centre",
      "marine-building",
      "maple",
    ].map((n) => loader.loadAsync("/" + n + ".glb")),
  );
  if (map) {
    const loaded = {
      "canada-place": pier,
      "harbour-centre": centre,
      "marine-building": marine,
    };
    await Promise.all(
      Object.entries(map.landmarks).map(async ([id, [x, z]]) => {
        if (id === "gastown-steam-clock") return;
        const model = loaded[id] ?? (await loader.loadAsync("/" + id + ".glb"));
        // The library already encodes each landmark's bearing in its vertices.
        place(
          scene,
          model,
          x,
          id === "canada-place" ? 11.1 : grade(x, z) - 0.2,
          z,
          [1, 1, 1],
        );
      }),
    );
    const plaza = new T.Group();
    plaza.position.y = grade(...map.clock);
    scene.add(plaza);
    return clock(plaza, timer, ...map.clock);
  }
  place(scene, pier, -164, -0.8, 106, [0.57, 0.74, 0.57], pi);
  const wind = terrace(scene, maple);
  place(scene, centre, 35, 0, -50, [0.615, 0.85, 0.61]);
  place(scene, marine, -154, 0, -51, [1, 1, 1]);
  const trees = [];
  for (const [x, z, a, size] of [
    [232, -89, 0.1, 1.93],
    [269, -111, 2, 2.1],
    [179, -111, 1.3, 1.89],
    [156, -89, 4, 2.17],
    [-211, 11, 3.4, 1.76],
    [-182, 11, 2, 1.97],
    [-149, 11, 0.77, 1.72],
  ]) {
    let tree = maple.scene.clone();
    tree.position.set(x, 0.14, z);
    tree.rotation.y = a;
    tree.scale.setScalar(size);
    tree.traverse((m) => {
      if (m.isMesh && m.material.name.endsWith("leaves")) {
        m.material = m.material.clone();
        m.material.color.set(0xeabd65);
        m.material.side = T.DoubleSide;
      }
    });
    scene.add(tree);
    trees.push(tree);
  }
  const tick = clock(scene, timer),
    turn = heritage(scene),
    bob = launch(scene);
  return (t, o) => {
    tick(t);
    turn(t);
    bob(t);
    wind(t);
    for (const tree of trees)
      tree.visible =
        Math.hypot(tree.position.x - o.x, tree.position.z - o.z) < 85;
  };
}
