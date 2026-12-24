import { directions } from "./directions.js";
import { data } from "./network.js";
import { caches } from "./extras.js";
import { path } from "./route.js";
import * as T from "three";
import "./style.css";
import { jobs, target, roads, blocks, dist, clamp, tell } from "./sim.js";
import { sound } from "./audio.js";
const $ = (id) => document.getElementById(id);
function map(canvas, s, o, yaw, g, large = false) {
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    scale = large ? w / (s.network ? 6350 : 1580) : s.foot ? 2.6 : 1.27;
  ctx.fillStyle = "#184554";
  ctx.fillRect(0, 0, w, w);
  function dot(p, c, r) {
    ctx.beginPath();
    ctx.arc(p.x, p.z, r, 0, 7);
    ctx.fillStyle = c;
    ctx.fill();
  }
  ctx.save();
  ctx.translate(w / 2, w / 2);
  ctx.scale(scale, scale);
  if (large) ctx.translate(...(s.network ? [490, 1520] : [0, -100]));
  else {
    ctx.rotate(-yaw);
    ctx.translate(-o.x, -o.z);
  }
  if (s.network) {
    ctx.fillStyle = "#273740";
    ctx.fillRect(-5000, -5500, 10000, 11000);
    for (const [kind, points] of data.areas) {
      if (
        !large &&
        (Math.abs(points[0] - o.x) > 380 || Math.abs(points[1] - o.z) > 380) &&
        points.length < 150
      )
        continue;
      ctx.beginPath();
      for (let i = 0; i < points.length; i += 2)
        ctx.lineTo(points[i], points[i + 1]);
      ctx.fillStyle =
        kind === "water" ? "#184554" : kind === "beach" ? "#86795f" : "#355848";
      ctx.fill();
    }
    ctx.fillStyle = "#184554";
    ctx.fillRect(-5000, -4510, 10000, 1173);
    ctx.beginPath();
    for (let i = 0; i < data.water.length; i += 2)
      ctx.lineTo(data.water[i], data.water[i + 1]);
    ctx.fill();
    ctx.lineCap = "round";
    ctx.strokeStyle = "#92a1a4";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (const l of s.network.segments) {
      if (
        !large &&
        (Math.abs(l.x - o.x) > l.len + 260 || Math.abs(l.z - o.z) > l.len + 260)
      )
        continue;
      ctx.moveTo(l.x, l.z);
      ctx.lineTo(l.x + l.u * l.len, l.z + l.v * l.len);
    }
    ctx.lineWidth = large ? 13 : 7;
    ctx.stroke();
    if (!large) {
      ctx.fillStyle = "#d4e0e3";
      for (const l of s.network.segments) {
        if (
          !l.oneway ||
          l.len < 35 ||
          Math.abs(l.x - o.x) > 260 ||
          Math.abs(l.z - o.z) > 260
        )
          continue;
        ctx.save();
        ctx.translate(l.x + l.u * l.len * 0.5, l.z + l.v * l.len * 0.5);
        ctx.rotate(l.a);
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4, 4);
        ctx.lineTo(-4, 4);
        ctx.fill();
        ctx.restore();
      }
    }
    if (s.route) {
      ctx.beginPath();
      for (const point of s.route.points) ctx.lineTo(...point);
      ctx.lineWidth = large ? 33 : 5;
      ctx.strokeStyle = "#ffda62";
      ctx.stroke();
      dot(s.route.goal, "#ffda62", large ? 54 : 8);
    }
    if (large) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 93px Barlow";
      ctx.textAlign = "center";
      ctx.lineWidth = 24;
      ctx.strokeStyle = "#152630";
      for (const [name, x, z] of [
        ["1  LIONS GATE", -495, -3920],
        ["STANLEY PARK", -2140, -2130],
        ["2  CANADA PLACE", 654, -815],
        ["3  GASTOWN", 1250, -248],
        ["WEST GEORGIA", -640, -657],
        ["WEST END", -1230, -340],
        ["BC PLACE", 650, 817],
        ["FALSE CREEK", 100, 1200],
        ["N ↑", 2180, -4280],
      ]) {
        ctx.strokeText(name, x, z);
        ctx.fillText(name, x, z);
      }
    } else for (const t of s.traffic) if (dist(o, t) < 250) dot(t, "#fff", 2);
  } else {
    ctx.fillStyle = "#202c38";
    ctx.fillRect(-414, -614, 828, 628);
    ctx.fillStyle = "#32564d";
    ctx.fillRect(-414, 586, 828, 228);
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
    let route = jobs[s.job].route.slice(s.stage);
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
    if (large) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 29px Barlow";
      ctx.textAlign = "center";
      for (let [name, x, z] of [
        ["DOWNTOWN", -94, -355],
        ["STANLEY PARK", 0, 762],
        ["BURRARD INLET", 200, 295],
        ["GASTOWN", 245, -66],
        ["COAL HARBOUR", -251, 57],
      ])
        ctx.fillText(name, x, z);
    } else for (let t of s.traffic) dot(t, "#fff", 2);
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
  }
  if (s.foot) dot(s.car, "#87ffe6", large ? 11 : 3);
  ctx.translate(o.x, o.z);
  ctx.rotate(large ? o.a : yaw);
  let r = large ? (s.network ? 83 : 26) : 16 / scale;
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
 <div id="nav"><canvas id="map" width="400" height="400"></canvas><div id="area"><b id="zone"></b><small>Vancouver • BC</small></div></div>
 <div id="dash"><b id="speed"></b><b id="unit"><span id="gear"></span>KM/H</b><div id="meter"><i id="fill"></i></div><small id="boost"></small></div>
 <div id="guide"></div><div id="notify"></div>
 <div id="pause" hidden><canvas id="big" width="1000" height="1000"></canvas><div><small>Vancouver  /  Paused</small><h1>INLET</h1>
 <p><kbd>1</kbd>Lions Gate <kbd>2</kbd>Canada Place <kbd>3</kbd>Gastown</p><p><kbd>4 5 6</kbd>Film shots　 Esc exits</p><p><kbd>W A S D</kbd>Drive or walk</p><p><kbd>Shift</kbd>Boost or sprint</p><p><kbd>Space</kbd>Handbrake</p><p><kbd>F</kbd>Enter or leave coupe</p><p><kbd>Drag</kbd>Look around</p><p><kbd>C</kbd>Camera 　<kbd>Q</kbd>Rear view</p><p><kbd>R</kbd>Recover</p><p><kbd>G</kbd>Free roam / contract</p><p><kbd>P</kbd>Respray ($500)</p><p><kbd>H</kbd>HUD　<kbd>N</kbd>Sound</p>
 <strong>Esc　 Resume</strong></div></div>`;
  $("hud").insertAdjacentHTML(
    "beforeend",
    `<nav id="travel" aria-label="Travel">
 <button data-index="0">1　Lions Gate</button><button data-index="1">2　Canada Place</button><button data-index="2">3　Gastown</button><button id="resumeRun" hidden>Resume run</button>
 <a href="${s.network ? "?film" : "?streets"}">${s.network ? "Film scenes" : "Street map"}</a></nav>`,
  );
  if (s.network) {
    const rows = $("pause").querySelectorAll("p");
    const nav = directions(s.network);
    const destinations = [
      ...s.network.starts,
      data.landmarks["bc-place"],
      data.landmarks["fairmont-hotel-vancouver"],
    ];
    rows[1].innerHTML = "Click the map or choose a destination to drive to.";
    rows[0].innerHTML = [
      "Lions Gate",
      "Canada Place",
      "Gastown",
      "BC Place",
      "Fairmont",
      "Clear",
    ]
      .map((label, i) => `<button data-route="${i}">${label}</button>`)
      .join("");
    rows[0].id = "destinations";
    function navigate(point) {
      const o = s.foot ? s.person : s.car;
      s.destination = point ? nav.to(...point) : null;
      s.route = s.destination?.from(o.x, o.z);
      s.paused = false;
      tell(
        s,
        point
          ? s.route
            ? "Route to " + s.route.goal.l.name
            : "No connected road"
          : "Route cleared",
      );
    }
    rows[0].onpointerdown = (e) => e.stopPropagation();
    rows[0].onclick = (e) => {
      if (e.target.matches("button"))
        navigate(destinations[+e.target.dataset.route]);
    };
    $("big").classList.add("interactive");
    $("big").onpointerdown = (e) => e.stopPropagation();
    $("big").onclick = (e) => {
      const r = $("big").getBoundingClientRect();
      navigate([
        ((e.clientX - r.left) / r.width - 0.5) * 6350 - 490,
        ((e.clientY - r.top) / r.height - 0.5) * 6350 - 1520,
      ]);
    };
    $("task").insertAdjacentHTML("afterend", '<div id="turn"></div>');

    rows[9].remove();
    $("pause").insertAdjacentHTML(
      "beforeend",
      '<small id="osm">© OpenStreetMap contributors · ODbL 1.0 · openstreetmap.org/copyright</small>',
    );
  }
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
      if (s.network) {
        if (s.destination && (!s.route || s.elapsed >= (s.repath ?? 0))) {
          s.route = s.destination.from(o.x, o.z);
          s.repath = s.elapsed + 0.24;
          if (s.route?.distance < 12) {
            s.route = s.destination = null;
            tell(s, "Arrived");
          }
        }
        const turn = s.route?.turn;
        set(
          "turn",
          turn
            ? turn.arrow + "   " + turn.name + "  ·  " + turn.meters + " m"
            : s.route
              ? "Destination  ·  " + Math.round(s.route.distance) + " m"
              : "",
        );
      }
      $("hud").hidden = !!s.hidden && !s.paused;
      $("pause").hidden = !s.paused;
      if (s.paused) map($("big"), s, o, yaw, g, true);
      map($("map"), s, o, yaw, g);
      $("resumeRun").hidden = !s.away;
      const street = s.network?.nearest(o.x, o.z)?.name;
      set(
        "title",
        street
          ? "Vancouver   /   Street map"
          : roam
            ? "Free roam"
            : done
              ? "Contract complete"
              : failed
                ? "Contract failed"
                : "0" + (s.job + 1) + "   /   " + j.name,
      );
      set(
        "objective",
        street ??
          (roam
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
                  : active
                    ? "Checkpoint " + (s.stage + 1) + " of " + j.route.length
                    : j.tip),
      );
      set(
        "balance",
        s.network
          ? s.route
            ? (s.route.distance / 1000).toFixed(2) + " km"
            : ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
                ((Math.round((yaw * 4) / Math.PI) % 8) + 8) % 8
              ]
          : "$" + s.cash.toLocaleString(),
      );
      set(
        "clock",
        active
          ? Math.floor(s.clock / 60) +
              ":" +
              String(Math.floor(s.clock % 60)).padStart(2, "0") +
              "  LEFT"
          : roam
            ? s.network
              ? s.route
                ? "To destination"
                : "M  /  Route"
              : "Exploring"
            : "Free roam",
      );
      set(
        "zone",
        street
          ? street === "Water Street"
            ? "Gastown"
            : street
          : o.x < -22 && o.x > -303 && o.z > 4 && o.z < 19
            ? "Canada Place"
            : o.z > 585
              ? "Stanley Park"
              : o.z > 14
                ? o.x > 200
                  ? "Second Narrows"
                  : "Lions Gate Bridge"
                : o.z < -450
                  ? "False Creek"
                  : o.x > 100
                    ? "Gastown"
                    : o.z > -150
                      ? "Coal Harbour"
                      : "Downtown",
      );
      for (const [i, b] of $("travel")
        .querySelectorAll("[data-index]")
        .entries()) {
        const current =
          $("zone").textContent ===
          ["Lions Gate Bridge", "Canada Place", "Gastown"][i];
        if (current !== b.hasAttribute("aria-current"))
          current
            ? b.setAttribute("aria-current", "true")
            : b.removeAttribute("aria-current");
      }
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
      set("boost", "Boost　 /　 Body " + Math.round(100 - s.damage) + "%");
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
            (s.network
              ? "　<kbd>WASD</kbd> Move　<kbd>M</kbd> Map"
              : "　<kbd>G</kbd> " +
                (s.away ? "Resume run" : "Contract") +
                "　<kbd>M</kbd> Map")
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
        !roam && !done && !failed && !back && !s.hidden;
      let size = pickup ? 2.7 : 8.2;
      ring.position.set(g.x, 0.28, g.z);
      ring.scale.setScalar(size);
      beacon.position.set(g.x, 1, g.z);
      beacon.scale.set(size, 0.74 + 0.16 * Math.sin(s.elapsed * 3), size);
      point.set(g.x, 3.8, g.z).project(camera);
      $("pin").style.display =
        roam || done || failed || d < 4 ? "none" : "flex";
      let behind = point.z > 1;
      $("pin").lastElementChild.style.transform =
        "rotate(" +
        (behind ? 225 : point.x > 1 ? -45 : point.x < -1 ? 135 : 45) +
        "deg)";
      $("pin").style.left =
        clamp(50 + point.x * (behind ? -50 : 50), 6, 94) + "%";
      $("pin").style.top = clamp(behind ? 35 : 50 - point.y * 50, 26, 68) + "%";
      set("distance", Math.round(d) + " M");
    },
  };
}
