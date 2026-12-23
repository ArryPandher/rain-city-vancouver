import * as T from "three";

// A gull's wings beat in short bursts between glides. The whole flock circles over the slips without crossing the road.
export function gulls(scene) {
  const wing = new T.BufferGeometry();
  wing.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        -0.13, 0, 0, 0.12, 0, 0, 0.155, 0.085, 0.386, -0.13, 0, 0, 0.155, 0.085,
        0.386, -0.098, 0.057, 0.41, -0.098, 0.057, 0.41, 0.155, 0.085, 0.386,
        -0.188, -0.09, 0.856, -0.098, 0.057, 0.41, -0.188, -0.09, 0.856, -0.12,
        -0.045, 0.75,
      ],
      3,
    ),
  );
  wing.computeVertexNormals();
  const feather = new T.MeshLambertMaterial({
    color: 0xd1cac1,
    side: T.DoubleSide,
  });
  const body = new T.SphereGeometry(1, 8, 5);
  const birds = Array.from({ length: 13 }, (_, i) => {
    const root = new T.Group(),
      chest = new T.Mesh(body, feather);
    chest.scale.set(0.31, 0.086, 0.077);
    root.add(chest);
    for (let k of [-1, 1]) {
      const arm = new T.Mesh(wing, feather);
      arm.scale.z = k;
      root.add(arm);
    }
    root.scale.setScalar(0.85 + 0.16 * Math.sin(i));
    scene.add(root);
    return root;
  });
  return (t) => {
    for (let [i, b] of birds.entries()) {
      const a = t * 0.111 + i * 0.061;
      b.position.set(
        -490 + 60 * Math.sin(a) + 4 * Math.sin(i * 12.4),
        18 + 5 * Math.sin(0.26 * t + 3.7 * i) + i * 0.54,
        69 - 47 * Math.cos(a) + 9 * Math.sin(2.31 * i),
      );
      b.rotation.y = -Math.atan2(47 * Math.sin(a), 60 * Math.cos(a));
      const beat =
        0.44 *
        Math.sin(12 * t + i * 4.2) *
        Math.pow(Math.max(0, Math.cos(1.42 * t + 3 * i)), 2);
      b.rotation.x = -0.17 + 0.19 * Math.cos(0.41 * t + i);
      b.children[1].rotation.x = 0.12 + beat;
      b.children[2].rotation.x = -0.12 - beat;
    }
  };
}
