import { caches } from "./sim.js";
import { path } from "./route.js";
import * as T from "three";
import "./style.css";
import { jobs, target, roads, blocks, dist, clamp, tell } from "./sim.js";
import { sound } from "./audio.js";
const $ = (id) => document.getElementById(id);
function map(canvas, s, o, yaw, g, large = false) {
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    scale = large ? w / 1380 : s.foot ? 2.6 : 1.27;
  ctx.fillStyle = "#184554";
  ctx.fillRect(0, 0, w, w);
  ctx.save();
  ctx.translate(w / 2, w / 2);
  ctx.scale(scale, scale);
  if (large) ctx.translate(0, 300);
  else {
    ctx.rotate(-yaw);
    ctx.translate(-o.x, -o.z);
  }
  ctx.fillStyle = "#202c38";
  ctx.fillRect(-614, -614, 1228, 632);
  ctx.fillStyle = "#32564d";

  for (let b of blocks) if (b.park) ctx.fillRect(b.x - 40, b.z - 40, 80, 80);
  ctx.lineCap = "round";
  for (let [x, z, X, Z] of roads) {
    ctx.beginPath();
    ctx.moveTo(x, z);
    ctx.lineTo(X, Z);
    ctx.strokeStyle = "#859098";
    ctx.lineWidth = large ? 11 : 8;
    ctx.stroke();
  }
  let roam = s.phase === "roam";
  let route =
    s.foot && !(s.job === 1 && s.stage === 0)
      ? [[s.car.x, s.car.z]]
      : jobs[s.job].route.slice(s.stage);
  ctx.strokeStyle = "#ffdb65";
  ctx.lineWidth = large ? 7 : 4;
  ctx.beginPath();
  ctx.moveTo(o.x, o.z);
  let start = o;
  for (let [X, Z] of large ? route : route.slice(0, 2)) {
    for (let v of path(start, { x: X, z: Z })) ctx.lineTo(...v);
    start = { x: X, z: Z };
  }
  if (!roam) ctx.stroke();
  function dot(p, c, r) {
    ctx.beginPath();
    ctx.arc(p.x, p.z, r, 0, 7);
    ctx.fillStyle = c;
    ctx.fill();
  }
  if (large) {
    ctx.textAlign = "center";
    ctx.font = "bold 23px Barlow";
    ctx.fillStyle = "#acd3d6";
    ctx.fillText("P E R S O N A L    B E S T S", 0, -883);
    ctx.font = "bold 34px Barlow";
    jobs.forEach((job, i) => {
      const x = (i - 1) * 392;
      ctx.fillStyle = i === s.job ? "#ffdc65" : "#e2ebec";
      ctx.fillText(job.name.toUpperCase(), x, -787);
      ctx.fillText(
        s.records[i] ? s.records[i].toFixed(2) + " s" : "—",
        x,
        -734,
      );
    });
    ctx.font = "bold 28px Barlow";
    ctx.fillStyle = "#fff";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#162536";
    for (let [name, x, z] of [
      ["FINANCIAL DISTRICT", -30, -453],
      ["2    KING ST", -369, -347],
      ["3    DISTILLERY", 495, -149],
      ["1    QUEENS QUAY", -424, 65],
      ["CN TOWER", -152, -55],
      ["L A K E   O N T A R I O", 110, 178],
    ]) {
      ctx.strokeText(name, x, z);
      ctx.fillText(name, x, z);
    }
  } else for (let t of s.traffic) dot(t, "#fff", 2);
  for (const t of s.trams) dot(t, "#ff443e", large ? 7 : 4);
  if (s.patrol)
    dot(
      s.patrol,
      Math.floor(s.elapsed * 6) % 2 ? "#ff4a46" : "#4488ff",
      large ? 17 : 8,
    );
  caches.forEach((c, i) => {
    if (!(s.found & (1 << i))) dot(c, "#69ffdf", large ? 14 : 5);
  });
  if (!roam) dot(g, "#ffdc65", large ? 19 : 8);
  if (s.foot) dot(s.car, "#87ffe6", large ? 11 : 3);
  ctx.translate(o.x, o.z);
  ctx.rotate(large ? o.a : yaw);
  let r = large ? 26 : 16 / scale;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(0.76 * r, r);
  ctx.lineTo(0, 0.62 * r);
  ctx.lineTo(-0.76 * r, r);
  ctx.closePath();
  ctx.strokeStyle = "#142733";
  ctx.lineWidth = 5 / scale;
  ctx.stroke();
  ctx.fillStyle = "#fcffff";
  ctx.fill();
  ctx.restore();
}
export function ui(s, scene) {
  $("hud").innerHTML =
    `<div id="task"><div id="emblem"></div><div><small id="title"></small><b id="objective"></b></div></div>
 <div id="cash"><b id="balance"></b><small id="clock"></small></div>
 <div id="pin"><b id="distance"></b><i></i></div>
 <div id="nav"><canvas id="map" width="400" height="400"></canvas><div id="area"><b id="zone"></b><small>Toronto • ON</small></div></div>
 <div id="dash"><b id="speed"></b><b id="unit"><span id="gear"></span>KM/H</b><div id="meter"><i id="fill"></i></div><small id="boost"></small></div>
 <div id="guide"></div><div id="notify"></div>
 <div id="pause" hidden><canvas id="big" width="1000" height="1000"></canvas><div><small>Toronto • ON　 /　 Paused</small><h1>TORONTO DRIVE</h1>
 <div id="jumps"><small>Restart at</small><p><kbd>1</kbd>Queens Quay　<kbd>2</kbd>King Street　<kbd>3</kbd>Distillery</p><p><kbd>4</kbd><kbd>5</kbd><kbd>6</kbd>Roadside views · W to drive</p></div>
 <p><kbd>W A S D</kbd>Drive or walk</p><p><kbd>Shift</kbd>Boost or sprint</p><p><kbd>Space</kbd>Handbrake</p><p><kbd>F</kbd>Enter or leave coupe</p><p><kbd>Drag</kbd>Look around</p><p><kbd>C</kbd>Camera 　<kbd>Q</kbd>Rear view</p><p><kbd>R</kbd>Recover</p><p><kbd>G</kbd>Free roam / contract</p><p><kbd>P</kbd>Respray ($500)</p><p><kbd>H</kbd>HUD　<kbd>N</kbd>Sound</p>
 <strong>Esc　 Resume</strong></div></div>`;
  let audio = sound();
  let ring = new T.Mesh(
    new T.TorusGeometry(1, 0.035, 8, 64),
    new T.MeshBasicMaterial({ color: 0xffd856 }),
  );
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
  let beacon = new T.Mesh(
    new T.CylinderGeometry(1, 1, 2, 48, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffc03a,
      transparent: true,
      opacity: 0.19,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  scene.add(beacon);
  let point = new T.Vector3();
  function set(id, v) {
    if ($(id).textContent !== v) $(id).textContent = v;
  }
  return {
    audio: audio.audio,
    mute() {
      tell(s, audio.mute() ? "Sound off" : "Sound on");
    },
    draw(camera, yaw) {
      audio.update(s);
      let o = s.foot ? s.person : s.car,
        j = jobs[s.job],
        g = target(s),
        speed = Math.round(Math.abs(s.car.v) * 3.6),
        done = s.phase === "won",
        failed = s.phase === "failed",
        active = s.phase === "running",
        pickup = s.job === 1 && !s.stage;
      let roam = s.phase === "roam",
        back = s.foot && !pickup;
      if (back) g = s.car;
      let d = dist(o, g);
      $("hud").hidden = !!s.hidden && !s.paused;
      $("pause").hidden = !s.paused;
      if (s.paused) map($("big"), s, o, yaw, g, true);
      map($("map"), s, o, yaw, g);
      set(
        "title",
        roam
          ? "Free roam"
          : done
            ? "Contract complete"
            : failed
              ? "Contract failed"
              : "0" + (s.job + 1) + "   /   " + j.name,
      );
      set(
        "objective",
        roam
          ? "Teal drops   " +
              caches.filter((c, i) => s.found & (1 << i)).length +
              " / 6"
          : done
            ? "+ $" + s.reward.toLocaleString()
            : failed
              ? s.busted
                ? "Caught by patrol"
                : s.damage >= 100
                  ? "Coupe wrecked"
                  : "Out of time"
              : back
                ? "Return to your coupe"
                : pickup && s.foot
                  ? "Walk into the gold ring"
                  : active
                    ? (s.job === 2 ? "Speed gate " : "Checkpoint ") +
                      (s.stage + 1) +
                      " of " +
                      j.route.length
                    : j.tip,
      );
      set("balance", "$" + s.cash.toLocaleString());
      set(
        "clock",
        active
          ? Math.floor(s.clock / 60) +
              ":" +
              String(Math.floor(s.clock % 60)).padStart(2, "0") +
              "  LEFT"
          : roam
            ? "Exploring"
            : "1   Quay    /    2   King    /    3   Mills",
      );
      set(
        "zone",
        o.x > 300 && o.x < 500 && o.z > -200 && o.z < -9
          ? "Distillery District"
          : Math.abs(o.z + 300) < 23
            ? "King Street"
            : o.z > -12
              ? "Queens Quay"
              : o.z > -106 && o.x < 0
                ? "South Core"
                : o.x > 199
                  ? "Old Town"
                  : o.x < -199
                    ? "Entertainment District"
                    : "Financial District",
      );
      $("dash").hidden = s.foot;
      set("speed", String(speed).padStart(3, "0"));
      set(
        "gear",
        s.car.v < -0.2
          ? "R"
          : speed < 1
            ? "N"
            : Math.min(6, 1 + Math.floor(speed / 40)),
      );
      $("fill").style.transform = "scaleX(" + s.boost + ")";
      set(
        "boost",
        (s.job === 2 && active ? "Streak ×" + s.streak : "Boost") +
          "　 /　 Body " +
          Math.round(100 - s.damage) +
          "%",
      );
      set(
        "notify",
        s.patrol?.caught > 0.1
          ? "Caught in " + Math.ceil(6 - s.patrol.caught) + " s"
          : s.duration > 0
            ? s.notice
            : s.patrol
              ? "Patrol   /   " + Math.round(dist(o, s.patrol)) + " m"
              : "",
      );
      let message =
        roam && speed < 3
          ? "<kbd>F</kbd> " +
            (s.foot ? "Enter" : "Exit") +
            "　<kbd>G</kbd> Contract　<kbd>M</kbd> Map"
          : done
            ? "<kbd>Enter</kbd> Next contract"
            : failed
              ? "<kbd>Enter</kbd> Retry"
              : s.foot
                ? "<kbd>Shift</kbd> Sprint　<kbd>F</kbd> Enter　<kbd>M</kbd> Map"
                : speed < 3
                  ? "<kbd>WASD</kbd> Drive　<kbd>F</kbd> Exit　<kbd>M</kbd> Map"
                  : speed < 60
                    ? "<kbd>Shift</kbd> Boost　<kbd>Space</kbd> Drift"
                    : "";
      if ($("guide").innerHTML !== message) $("guide").innerHTML = message;
      ring.visible = beacon.visible =
        !roam && !done && !failed && !back && !s.hidden && (d < 110 || active);
      let size = pickup ? 1.3 : 8.2;
      ring.material.color.set(
        s.job === 2 && speed >= 100 ? 0x6bffdf : 0xffd856,
      );
      ring.position.set(g.x, 0.28, g.z);
      ring.scale.setScalar(size);
      beacon.position.set(g.x, 1, g.z);
      beacon.scale.set(size, 0.74 + 0.16 * Math.sin(s.elapsed * 3), size);
      point.set(g.x, pickup ? 1.7 : 3.8, g.z).project(camera);
      $("pin").style.display =
        roam ||
        done ||
        failed ||
        d < 4 ||
        (!s.foot && !active && d > 110 && speed < 3)
          ? "none"
          : "flex";
      let behind = point.z > 1;
      $("pin").lastElementChild.style.transform =
        "rotate(" +
        (behind ? 45 : point.x > 1 ? -45 : point.x < -1 ? 135 : 45) +
        "deg)";
      $("pin").style.left =
        clamp(50 + point.x * (behind ? -50 : 50), 6, 94) + "%";
      $("pin").style.top = clamp(behind ? 68 : 50 - point.y * 50, 26, 68) + "%";
      set("distance", Math.round(d) + " M");
    },
  };
}
