import "./assets.js";
import { grade, slope } from "./grades.js";
import { network, data } from "./network.js";
import { streetscape } from "./streetscape.js";
import { startTake, frameTake, duration } from "./takes.js";
import { optics } from "./optics.js";
import { locations, visit } from "./locations.js";
import { landmarks } from "./landmarks.js";

import { extras, respray, toggle } from "./extras.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import {
  create,
  tell,
  step,
  angle,
  interact,
  restart,
  recover,
  obstacles,
  clamp,
} from "./sim.js";
import { coast, time } from "./coast.js";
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
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1920 / innerWidth, 1.55));
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
onresize = resize;
const s = create(),
  k = {},
  loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const mapped = location.pathname.endsWith("/Vancouver.html")
  ? location.search !== "?film"
  : location.search === "?streets";
let pending, travel;
addEventListener(
  "keydown",
  (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
    const digit = e.code?.match(/^(Digit|Numpad)([123])$/)?.[2] ?? e.key;
    if (!/^[123]$/.test(digit)) return;
    e.preventDefault();
    if (travel) travel(+digit - 1);
    else pending = +digit - 1;
  },
  true,
);
async function boot() {
  let [env, ...models] = await Promise.all([
    new HDRLoader().loadAsync("/sunset.hdr"),
    ...["e30-coupe", "rain-city-protagonist", "rain-city-pedestrian"].map((f) =>
      loader.loadAsync("/" + f + ".glb"),
    ),
  ]);
  scene.userData.mapped = mapped;
  coast(scene, env);
  if (mapped) {
    s.network = network();
    s.walkers = s.network.populate(s);
    streetscape(scene, s.network);
  } else city(scene);
  const steam = await landmarks(scene, loader, mapped ? data : null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const effects = extras(scene, s),
    update = actors(scene, s, ...models),
    hud = ui(s, scene);
  scene.traverse((m) => {
    if (!m.isMesh || m.isReflector || m.material?.isShaderMaterial) return;
    m.receiveShadow = true;
    m.castShadow =
      !m.userData.pavement &&
      !m.material.transparent &&
      !m.material.isMeshBasicMaterial;
  });
  const renderFrame = optics(renderer, scene, camera);
  let wasPaused = false,
    yaw = 0,
    pitch = 0,
    offset = 0,
    drag = false,
    last = performance.now(),
    view = 0,
    aerial = false;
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
  let take = null;
  function stopTake() {
    if (!take) return;
    take.restore();
    camera.position.copy(take.position);
    camera.quaternion.copy(take.rotation);
    camera.fov = take.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    camera.userData.focus = 0;
    take = null;
    wasPaused = false;
    document.body.style.cursor = "";
    last = performance.now();
  }
  function roll(index) {
    stopTake();
    drag = false;
    for (const key in k) k[key] = false;
    take = startTake(s, index);
    take.fov = camera.fov;
    take.position = camera.position.clone();
    take.rotation = camera.quaternion.clone();
    take.fresh = true;
    document.body.style.cursor = "none";
  }
  let saved;
  const nav = document.getElementById("travel");
  renderer.domElement.tabIndex = 0;
  nav.onpointerdown = (e) => e.stopPropagation();
  nav.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    renderer.domElement.focus({ preventScroll: true });
    if (b.id === "resumeRun") resume();
    else go(+b.dataset.index);
  };
  function resetCamera() {
    aerial = false;
    wasPaused = drag = false;
    yaw = s.foot ? s.person.a : s.car.a;
    pitch = offset = view = 0;
    for (const key in k) k[key] = false;
  }
  function resume() {
    if (!saved) return;
    const { cash, found, paint } = s;
    Object.assign(s, saved, { cash, found, paint, paused: false, away: false });
    saved = null;
    resetCamera();
    tell(s, "Run resumed");
  }
  function go(i) {
    if (!locations[i]) return;
    stopTake();
    if (s.phase === "running") {
      saved = structuredClone(s);
      s.phase = "roam";
      s.away = true;
    }
    if (!visit(s, i)) return;
    if (mapped) {
      s.destination = s.route = null;
      const [x, z, a] = s.network.starts[i];
      Object.assign(s.car, { x, z, a });
      s.firstPerson = s.foot = false;
      for (const t of s.traffic)
        if (Math.hypot(t.x - x, t.z - z) < 12) {
          t.along = t.line.len * 0.23;
          s.network.advance(t, 0, s.car);
        }
    }
    resetCamera();
    if (!mapped) pitch = locations[i].pitch;
    tell(s, locations[i].name, 1.25);
  }
  travel = go;
  if (pending != null) go(pending);
  else if (/^#[123]$/.test(location.hash)) go(+location.hash[1] - 1);
  else if (mapped) go(2);
  onhashchange = () => go(Number(location.hash.slice(1)) - 1);
  onkeydown = (e) => {
    if (e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey)
      return;
    if (/^Digit[456]$/.test(e.code)) {
      if (mapped) {
        tell(s, "Open Film scenes to use 4–6");
        return;
      }
      roll(Number(e.code.slice(-1)) - 4);
      return;
    }
    if (take) {
      if (e.code === "Escape") {
        stopTake();
        return;
      }
      if (e.code === "Space") {
        take.hold = !take.hold;
        return;
      }
      if (e.code === "KeyN") return;
      return;
    }
    hud.audio();
    if (e.code === "Escape" || e.code === "KeyM") {
      s.paused = !s.paused;
      return;
    }

    if (s.paused) return;
    if (e.code === "KeyF") {
      interact(s);
      offset = 0;
      pitch = 0;
    }
    if (e.code === "KeyR") recover(s);
    if (e.code === "KeyG" && !mapped) saved ? resume() : toggle(s);
    if (e.code === "KeyP") respray(s);
    if (mapped && e.code === "KeyV") aerial = !aerial;
    if (e.code === "KeyC") {
      aerial = false;
      if (s.foot) s.firstPerson = !s.firstPerson;
      else view = (view + 1) % 3;
      pitch = offset = 0;
    }
    if (e.code === "KeyH") s.hidden = !s.hidden;
    if (e.code === "KeyN") hud.mute();
    if (e.code === "Enter") {
      if (s.phase === "won") {
        s.job = (s.job + 1) % 3;
        restart(s);
        yaw = offset = 0;
      } else if (s.phase === "failed") {
        restart(s);
        yaw = offset = 0;
      }
    }
    if (bindings[e.code]) k[bindings[e.code]] = true;
  };
  onkeyup = (e) => (k[bindings[e.code]] = false);
  onblur = () => {
    if (take) {
      take.hold = true;
      return;
    }
    for (let key in k) k[key] = false;
    drag = false;
    s.paused = true;
  };
  onpointerdown = () => {
    if (take) return;
    drag = true;
    hud.audio();
  };
  onpointerup = () => (drag = false);
  onpointermove = (e) => {
    if (drag && !s.paused) {
      if (s.foot) yaw += e.movementX * 0.005;
      else offset += e.movementX * 0.005;
      pitch = clamp(pitch + e.movementY * 0.004, -0.67, 0.87);
    }
  };
  function frame(now) {
    let dt = clamp((now - last) / 1000, 0, 0.09);
    last = now;
    if (take) {
      if (!take.fresh && (take.hold || take.elapsed >= duration)) {
        requestAnimationFrame(frame);
        return;
      }
      dt = take.fresh ? 0 : Math.min(dt, duration - take.elapsed);
      take.fresh = false;
      take.elapsed += dt;
      frameTake(take, s, camera, take.elapsed);
      time.value = s.elapsed;
      effects(dt, true);
      const o = s.foot ? s.person : s.car;
      steam(s.elapsed, o);
      scene.userData.trackSun(take.index === 0 ? { x: 0, z: 444 } : o);
      update(dt, k);
    } else if (!s.paused) {
      if (s.foot && !drag && k.up)
        yaw += ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * dt * 1.68;
      let steps = Math.ceil(dt * 120);
      for (let j = 0; j < steps; j++) step(s, k, dt / steps, yaw);
      time.value = s.elapsed;
      effects(dt);
      steam(s.elapsed, s.foot ? s.person : s.car);
      scene.userData.trackSun(s.foot ? s.person : s.car);
      s.network?.setLights(s.elapsed);
      scene.userData.cullStreetDetail?.(s.foot ? s.person : s.car);
      update(dt, k);
      let o = s.foot ? s.person : s.car,
        speed = s.foot ? 0 : Math.abs(o.v);
      if (!s.foot) {
        yaw += angle(o.a - yaw) * Math.min(dt * 6.6, 1);
        if (!drag) {
          offset *= Math.exp(-dt * 4);
          pitch *= Math.exp(-dt * 4);
        }
      }
      let a = yaw + offset + (k.look ? Math.PI : 0),
        d = s.foot ? (s.firstPerson ? 0 : 3.5) : [6.35, 9.5, -0.97][view],
        h = s.foot ? (s.firstPerson ? 1.71 : 1.28) : view === 2 ? 1.43 : 0.84;
      let elev =
        (s.foot ? (s.firstPerson ? 0.087 : 0.18) : [0.195, 0.32, 0.12][view]) +
        pitch;
      let dx = -Math.sin(a) * Math.cos(elev),
        dz = Math.cos(a) * Math.cos(elev);
      for (let r = 0.35; r < d; r += 0.25)
        if (
          mapped
            ? !s.network.clear(o.x + dx * r, o.z + dz * r, 0.12)
            : obstacles.some(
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
      camera.rotation.x =
        -elev + (s.foot ? 0.087 : view === 2 ? 0 : view === 0 ? 0.121 : 0.134);
      if (mapped) {
        const rise = slope(o.x, o.z, a);
        camera.position.y +=
          grade(o.x, o.z) - d * Math.cos(elev) * Math.tan(rise);
        camera.rotation.x += rise;
      }
      camera.rotation.z = s.foot ? 0 : -o.steer * speed * 0.001;
      camera.fov +=
        ((s.foot
          ? 57
          : view === 2
            ? 74
            : 56 + speed * 0.32 + (s.boosting ? 7 : 0)) -
          camera.fov) *
        Math.min(1, dt * 5);
      if (aerial) {
        const bridge = o.z < -2800;
        const bearing = (bridge ? 1.32 : Math.PI + yaw) + offset;
        const radius = bridge ? 108 : 31;
        camera.position.set(
          o.x + radius * Math.sin(bearing),
          grade(o.x, o.z) + (bridge ? 57 : 19) + pitch * 12,
          o.z - radius * Math.cos(bearing),
        );
        const lead = bridge ? 0 : 12;
        camera.lookAt(
          o.x - lead * Math.sin(bearing),
          grade(o.x, o.z) + (bridge ? 11 : 3),
          o.z + lead * Math.cos(bearing),
        );
        camera.fov = 49;
      }
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }
    if (wasPaused && s.paused) {
      requestAnimationFrame(frame);
      return;
    }
    wasPaused = s.paused;
    hud.draw(camera, yaw, dt);
    renderFrame();
    document.getElementById("load")?.remove();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot().catch((e) => {
  document.querySelector("#load").textContent = e.message;
  console.error(e);
});
