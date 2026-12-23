import { create } from "./sim.js";
import { visit } from "./locations.js";
export const duration = 8;
// Keep the original nested objects intact while the camera is away, including
// the active contract's trail and traffic. Each replay uses its own cast.
export function startTake(s, index) {
  const original = { ...s };
  const cast = create();
  visit(cast, index);
  Object.assign(s, cast, {
    hidden: true,
    filming: true,
    paint: s.paint,
    cash: s.cash,
    found: s.found,
    boosting: false,
  });
  const traffic = s.traffic.map((v) => ({ ...v }));
  return {
    index,
    elapsed: 0,
    traffic,
    restore() {
      for (const key of Object.keys(s)) if (!(key in original)) delete s[key];
      Object.assign(s, original);
    },
  };
}
export function frameTake(take, s, camera, t) {
  const p = Math.min(1, Math.max(0, t / duration)),
    u = p * p * (3 - 2 * p);
  s.elapsed = t;
  for (const [i, v] of s.traffic.entries()) {
    const initial = take.traffic[i];
    v[v.axis ? "x" : "z"] = initial.along + (v.axis ? 1 : -1) * v.dir * v.v * t;
  }
  let lens, focus;
  if (take.index === 0) {
    // Rolling pursuit. The camera drifts across the passenger quarter into the lane.
    s.car.v = 14;
    const z = (s.car.z = 502 - s.car.v * t);
    camera.position.set(6.4 - 4.22 * u, 1.02 + 1.16 * u, z + 5.25 + 2.53 * u);
    camera.lookAt(2.03 + 0.4 * u, 1.31 + 0.34 * u, z - 1.9);
    lens = 43;
    focus =
      camera.position.distanceTo({ x: 2.45, y: 0.79, z: z + 1 }) *
      (1 + 0.88 * u);
  } else if (take.index === 1) {
    // Track along the water. The near launch slips across the skyline.
    camera.position.set(-208 + 12 * u, 1.18 + 0.85 * u, 21.3);
    camera.lookAt(-154, 11.8, 89);
    lens = 40;
    focus = 33;
  } else {
    // Rise from the street toward the dial, keeping steam clear of the top trim.
    camera.position.set(211.72 + 2.92 * u, 1.42 + 2.12 * u, -91.66 + 1.36 * u);
    camera.lookAt(219, 2.77 + 1.42 * u, -89.44 + 0.54 * u);
    lens = 46 - 10 * u;
    focus = camera.position.distanceTo({ x: 218.6, y: 3.46, z: -88.3 });
  }
  camera.fov = Math.max(
    lens,
    (Math.atan((Math.tan((lens * Math.PI) / 360) * 1.4) / camera.aspect) *
      360) /
      Math.PI,
  );
  camera.userData.focus = focus;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
