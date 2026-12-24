import * as T from "three";
import { beam, texture, box, add, matte, sphere } from "./geometry.js";
export function streetSigns(net) {
  const lights = [0, 1].map(() =>
    [0, 1, 2].map(() => new T.MeshBasicMaterial()),
  );
  net.setLights = (time) =>
    lights.forEach((group, i) => {
      const phase = (time + 18 * i) % 36,
        active = phase < 15 ? 0 : phase < 18 ? 1 : 2;
      group.forEach((m, j) =>
        m.color.set(
          j === active ? [0x48ff98, 0xffbd28, 0xff2420][j] : 0x151d20,
        ),
      );
    });
  const labels = new Map(),
    back = new T.MeshBasicMaterial({ color: 0x30413e });
  function label(name) {
    if (labels.has(name)) return labels.get(name);
    const text = name
      .replace(/^West /, "W ")
      .replace(/^East /, "E ")
      .replace(" Street", " St")
      .replace(" Avenue", " Ave")
      .replace(" Boulevard", " Blvd");
    const map = texture(384, 64, (c, w, h) => {
      c.fillStyle = "#0c503e";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#dcece2";
      c.lineWidth = 2;
      c.strokeRect(3, 3, w - 6, h - 6);
      c.fillStyle = "#ffffff";
      c.font = "bold 44px Arial";
      c.textBaseline = "middle";
      c.textAlign = "center";
      c.fillText(text, w / 2, 34, w - 18);
    });
    const material = new T.MeshBasicMaterial({ map });
    labels.set(name, material);
    return material;
  }
  const blade = new T.PlaneGeometry();
  for (const { x, z, choices } of net.intersections) {
    if (z < -1250) continue;
    for (const { line: l, dir } of choices) {
      if (l.oneway && dir === 1) continue;
      const cross = dir === 1 ? l.startCross : l.endCross;
      if (l.len < 2) continue;
      const dx = l.u * dir,
        dz = l.v * dir;
      const X = x + dx * (cross.w + 2.4) + dz * (l.w + 0.52),
        Z = z + dz * (cross.w + 2.4) - dx * (l.w + 0.52);
      const a = Math.atan2(dx, dz);
      box(0x565e5f, X, 1.84, Z, 0.084, 3.68, 0.084);
      box(0x454848, X, 3.47, Z, 2.54, 0.43, 0.07, back, [0, a, 0]);
      add(
        blade,
        label(cross.name),
        0xffffff,
        X + dx * 0.045,
        3.47,
        Z + dz * 0.045,
        2.52,
        0.42,
        1,
        [0, a, 0],
      );
      if (cross.phase !== null) {
        if (l.name === "Canada Place" || cross.name === "Canada Place") {
          const reach = l.w + 0.54;
          const hx = X - dz * reach,
            hz = Z + dx * reach;
          beam(0x343c42, [X, 0, Z], [X, 6.84, Z], 0.176);
          beam(0x343c42, [X, 6.75, Z], [hx, 6.75, hz], 0.12);
          beam(
            0x343c42,
            [X, 5.75, Z],
            [X - dz * 2.2, 6.75, Z + dx * 2.2],
            0.093,
          );
          box(0xe8ae40, hx, 6, hz, 0.57, 1.43, 0.25, matte, [0, a, 0]);
          box(
            0x212429,
            hx + dx * 0.14,
            6,
            hz + dz * 0.14,
            0.5,
            1.35,
            0.09,
            matte,
            [0, a, 0],
          );
          for (let i = -1; i <= 1; i++)
            sphere(
              0xffffff,
              hx + dx * 0.21,
              6 + i * 0.422,
              hz + dz * 0.21,
              0.337,
              0.337,
              0.337,
              lights[cross.phase][i + 1],
            );
        }
        box(0x475256, X, 3.03, Z, 0.15, 0.12, 0.15, matte);
        box(0xe4a632, X, 2.54, Z, 0.33, 0.82, 0.25, matte, [0, a, 0]);
        for (let i = -1; i <= 1; i++)
          sphere(
            0xffffff,
            X + dx * 0.14,
            2.54 + i * 0.25,
            Z + dz * 0.14,
            0.205,
            0.205,
            0.205,
            lights[cross.phase][i + 1],
          );
      }
    }
  }
}
