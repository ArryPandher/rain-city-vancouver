import { tell } from "./sim.js";
export const locations = [
  { name: "Lions Gate Bridge", car: [2.45, 487, 0], pitch: 0 },
  {
    name: "Canada Place",
    car: [-198, 7, Math.PI / 2],
    walk: [-198, 10.5, 2.54],
    pitch: -0.175,
  },
  {
    name: "Gastown",
    car: [209.7, -92.3, Math.PI / 2],
    walk: [212.33, -91.2, 1.865],
    pitch: -0.166,
  },
];
export function visit(s, index) {
  const spot = locations[index];
  if (!spot) return false;
  if (s.phase === "running") {
    tell(s, "Press G to leave the run before travelling");
    return false;
  }
  if (s.phase === "won") s.job = (s.job + 1) % 3;
  s.phase = "roam";
  s.stage = 0;
  s.foot = !!spot.walk;
  s.firstPerson = s.foot;
  s.impact = s.damage = s.duration = 0;
  s.boost = 1;
  s.patrol = null;
  s.busted = s.escaped = false;
  const [x, z, a] = spot.car;
  Object.assign(s.car, { x, z, a, v: 0, steer: 0, slip: 0 });
  if (spot.walk) {
    const [x, z, a] = spot.walk;
    Object.assign(s.person, { x, z, a, moving: false });
  }
  s.paused = false;
  return true;
}
