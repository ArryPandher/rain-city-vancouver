import "./assets.js";
import { sunlight } from "./sunlight.js";
import { ready } from "./materials.js";
import { lens, reflections, postcard } from "./lens.js";
import { extras, respray, toggle } from "./extras.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import {
  create,
  jump,
  step,
  angle,
  interact,
  restart,
  recover,
  obstacles,
  clamp,
} from "./sim.js";
import { coast, time, beams, streetcarPositions } from "./coast.js";
import { city } from "./city.js";
import { actors } from "./actors.js";
import { ui } from "./ui.js";
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(59, 1, 0.08, 4700),
  renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
document.querySelector("#world").append(renderer.domElement);
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1850 / innerWidth, 1.55));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
onresize = resize;
const s = create(),
  k = {},
  loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function boot() {
  let [env, ...models] = await Promise.all([
    new HDRLoader().loadAsync("/sunset.hdr"),
    ...[
      "e30-coupe",
      "rain-city-protagonist",
      "rain-city-pedestrian",
      "shrub",
    ].map((f) => loader.loadAsync("/" + f + ".glb")),
  ]);
  const { sea, sun } = coast(scene, env);
  await ready();
  const animateCity = city(scene, s, models[3].scene.children[0]);
  jump(s, ["#king", "#mills"].indexOf(location.hash) + 1);
  animateCity();
  const probe = reflections(scene, renderer, models[0].scene, sea);
  const focusSun = sunlight(scene, renderer, sun);
  const render = lens(renderer, scene, camera);
  let showcase = false;
  const effects = extras(scene, s),
    update = actors(scene, s, ...models),
    hud = ui(s, scene);
  let wasPaused = false,
    yaw = s.car.a,
    pitch = 0,
    offset = 0,
    drag = false,
    last = performance.now(),
    view = 0;
  const bindings = {
    KeyW: "up",
    KeyS: "down",
    KeyA: "left",
    KeyD: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    Space: "brake",
    ShiftLeft: "shift",
    ShiftRight: "shift",
    KeyQ: "look",
  };
  onkeydown = (e) => {
    if (e.repeat) return;
    hud.audio();
    if (/^Digit[1-6]$/.test(e.code)) {
      const n = Number(e.code.slice(-1)) - 1;
      jump(s, n % 3);
      s.hidden = showcase = n >= 3;
      if (n === 5) Object.assign(s.car, { x: 396, z: -53, a: 0.04 });
      if (n === 4) {
        Object.assign(s.trams[0], { x: -343, dwell: 6 });
        const leadCar = s.traffic.find(
          (t) => t.axis && t.lane === -300 && t.dir === 1,
        );
        Object.assign(leadCar, { x: -310, along: -310 });
      }
      for (let key in k) k[key] = false;
      yaw = s.car.a;
      view = pitch = offset = 0;
      drag = false;
      return;
    }
    if (e.code === "Escape" || e.code === "KeyM") {
      s.paused = !s.paused;
      return;
    }
    if (s.paused) return;
    if (showcase && e.code !== "KeyN") {
      showcase = s.hidden = false;
      if (e.code === "KeyH") return;
    }
    if (e.code === "KeyF") {
      interact(s);
      offset = 0;
      pitch = 0;
    }
    if (e.code === "KeyR") recover(s);
    if (e.code === "KeyG") toggle(s);
    if (e.code === "KeyP") respray(s);
    if (e.code === "KeyC") {
      view = (view + 1) % 3;
      pitch = offset = 0;
    }
    if (e.code === "KeyH") s.hidden = !s.hidden;
    if (e.code === "KeyN") hud.mute();
    if (e.code === "Enter") {
      if (s.phase === "won") {
        s.job = (s.job + 1) % 3;
        restart(s);
        yaw = s.car.a;
        offset = pitch = 0;
      } else if (s.phase === "failed") {
        restart(s);
        yaw = s.car.a;
        offset = pitch = 0;
      }
    }
    if (bindings[e.code]) k[bindings[e.code]] = true;
  };
  onkeyup = (e) => (k[bindings[e.code]] = false);
  onblur = () => {
    for (let key in k) k[key] = false;
    drag = false;
    s.paused = true;
  };
  onpointerdown = () => {
    if (showcase) showcase = s.hidden = false;
    drag = true;
    hud.audio();
  };
  onpointerup = () => (drag = false);
  onpointermove = (e) => {
    if (drag && !s.paused) {
      if (s.foot) yaw += e.movementX * 0.005;
      else offset += e.movementX * 0.005;
      pitch = clamp(pitch + e.movementY * 0.004, -1.33, 0.72);
    }
  };
  function frame(now) {
    let dt = clamp((now - last) / 1000, 0, 0.09);
    last = now;
    if (!s.paused) {
      if (s.foot && !drag && k.up)
        yaw += ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * dt * 1.68;
      let steps = Math.ceil(dt * 120);
      for (let j = 0; j < steps; j++) step(s, k, dt / steps, yaw);
      time.value = s.elapsed;
      animateCity();
      effects(dt);
      update(dt, k);
      probe(s.car);
      s.trams.forEach((t, i) => streetcarPositions.value.setComponent(i, t.x));
      beams.value.set(s.car.x, s.car.z, Math.sin(s.car.a), -Math.cos(s.car.a));
      let o = s.foot ? s.person : s.car,
        speed = s.foot ? 0 : Math.abs(o.v);
      focusSun(o);
      if (!s.foot) {
        yaw += angle(o.a - yaw) * Math.min(dt * 6.6, 1);
        if (!drag) {
          offset *= Math.exp(-dt * 4);
          pitch *= Math.exp(-dt * 4);
        }
      }
      let a = yaw + offset + (k.look ? Math.PI : 0),
        d = s.foot ? 4.18 : [7.18, 10.5, -0.97][view],
        h = s.foot ? 1.28 : view === 2 ? 1.43 : 0.84;
      let elev = (s.foot ? 0.18 : [0.172, 0.3, 0.12][view]) + pitch;
      let dx = -Math.sin(a) * Math.cos(elev),
        dz = Math.cos(a) * Math.cos(elev);
      for (let r = 0.35; r < d; r += 0.25)
        if (
          obstacles.some(
            ([x, z, w, h]) =>
              Math.abs(o.x + dx * r - x) < w + 0.12 &&
              Math.abs(o.z + dz * r - z) < h + 0.12,
          )
        ) {
          d = r;
          break;
        }
      if (!s.foot && view === 2) {
        if (k.look) d = 2.6;
        dx = -Math.sin(o.a);
        dz = Math.cos(o.a);
        a = o.a + offset + (k.look ? Math.PI : 0);
        elev = 0.12 + pitch * 0.38;
      }
      camera.position.set(
        o.x + dx * d,
        Math.max(0.4, h + d * Math.sin(elev)),
        o.z + dz * d,
      );
      camera.position.y += s.impact * Math.sin(now * 0.163) * 0.27;
      camera.rotation.order = "YXZ";
      camera.rotation.y = -a;
      camera.rotation.x = -elev + (s.foot ? 0.087 : view === 2 ? 0 : 0.143);
      camera.rotation.z = s.foot ? 0 : -o.steer * speed * 0.001;
      camera.fov +=
        ((s.foot
          ? 57
          : view === 2
            ? 74
            : 59 + speed * 0.32 + (s.boosting ? 7 : 0)) -
          camera.fov) *
        Math.min(1, dt * 5);
      if (showcase) postcard(camera, s.job);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }
    if (wasPaused && s.paused) {
      requestAnimationFrame(frame);
      return;
    }
    wasPaused = s.paused;
    hud.draw(camera, yaw, dt);
    render(showcase);
    document.getElementById("load")?.remove();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot().catch((e) => {
  document.querySelector("#load").textContent = e.message;
  console.error(e);
});
