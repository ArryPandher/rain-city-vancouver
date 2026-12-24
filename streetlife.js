import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const caseShape = new RoundedBoxGeometry(0.083, 0.162, 0.014, 2, 0.006);
const screen = new T.BoxGeometry(0.073, 0.147, 0.003);
const lens = new T.CylinderGeometry(0.008, 0.008, 0.005, 10);
const charcoal = new T.MeshStandardMaterial({
  color: 0x21272e,
  roughness: 0.35,
});
const display = new T.MeshBasicMaterial({ color: 0x91bad1 });
const tote = new RoundedBoxGeometry(0.108, 0.3, 0.32, 2, 0.022);
const loop = new T.TorusGeometry(0.105, 0.008, 6, 16, Math.PI);
const cloth = [0xc8b58d, 0x823d32, 0x252631].map(
  (color) => new T.MeshStandardMaterial({ color }),
);
function mount(parent, shape, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(shape, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
// Point the actual upper arm and forearm bones at a two-link IK solution.
// Work in world space so the grip follows different heights and body sway.
const V = T.Vector3;
function aim(bone, child, target) {
  const base = bone.getWorldPosition(new V());
  const from = child.getWorldPosition(new V()).sub(base).normalize();
  const delta = new T.Quaternion().setFromUnitVectors(
    from,
    target.clone().sub(base).normalize(),
  );
  const desired = bone
    .getWorldQuaternion(new T.Quaternion())
    .premultiply(delta);
  bone.quaternion.copy(
    bone.parent
      .getWorldQuaternion(new T.Quaternion())
      .invert()
      .multiply(desired),
  );
}
function reach(arm, target, pole) {
  const [a, b, c, f] = arm;
  const start = a.getWorldPosition(new V()),
    mid = b.getWorldPosition(new V()),
    end = c.getWorldPosition(new V());
  const l = mid.distanceTo(start),
    m = end.distanceTo(mid);
  const dir = target.clone().sub(start),
    d = Math.min(l + m - 0.0001, dir.length());
  dir.normalize();
  const x = (l * l - m * m + d * d) / (2 * d);
  pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  const elbow = start
    .clone()
    .addScaledVector(dir, x)
    .addScaledVector(pole, Math.sqrt(Math.max(0, l * l - x * x)));
  aim(a, b, elbow);
  aim(b, c, target);
  aim(c, f, target.clone().addScaledVector(pole, -0.11));
}
export function gestures(root, index) {
  const bone = (n) => root.getObjectByName(n);
  const arms = ["l", "r"].map((side) =>
    ["upperarm", "lowerarm", "hand", "middle_01"].map((n) =>
      bone(n + "_" + side),
    ),
  );
  const phone = mount(root, caseShape, charcoal);
  mount(phone, screen, display, 0, 0, -0.008);
  mount(phone, lens, charcoal, -0.024, 0.056, 0.009).rotation.x = Math.PI / 2;
  const bag = mount(root, tote, cloth[index % 3]);
  mount(bag, loop, cloth[index % 3], 0, 0.149, 0).rotation.y = Math.PI / 2;
  const head = bone("head");
  return (w, t) => {
    bag.visible = w.anim === 1 && index % 4 === 1;
    phone.visible = !!w.photo;
    if (w.talking && !phone.visible) {
      const beat = t * 0.88 + w.phase;
      const active = T.MathUtils.smoothstep(Math.sin(beat), 0.25, 0.82);
      head.rotateY(0.105 * Math.sin(beat * 1.3));
      head.rotateX(0.07 * Math.sin(beat * 4.7) * active);
      if (active > 0.001) {
        const arm = arms[w.offset % 2],
          sign = w.offset % 2 ? -1 : 1;
        const initial = arm.slice(0, 3).map((b) => b.quaternion.clone());
        const target = root
          .worldToLocal(arm[0].getWorldPosition(new V()))
          .add(
            new V(
              0.042 * sign,
              -0.19 + 0.035 * Math.cos(t * 5),
              0.29 + 0.033 * Math.sin(t * 4),
            ),
          );
        reach(
          arm,
          root.localToWorld(target),
          new V(sign * 0.44, -1, 0).transformDirection(root.matrixWorld),
        );
        for (let j = 0; j < 3; j++)
          arm[j].quaternion.slerp(initial[j], 1 - active);
      }
    }
    if (!bag.visible && !phone.visible) return;
    const local = (b) => root.worldToLocal(b.getWorldPosition(new V()));
    if (bag.visible) {
      bag.position.copy(local(arms[1][2])).add(new V(-0.078, -0.32, 0.042));
      bag.rotation.x = 0.09 * Math.sin(t * 5 + index);
      return;
    }
    phone.position
      .copy(local(head))
      .add(new V(0, 0.008 + 0.026 * Math.sin(t * 1.15), 0.314));
    phone.rotation.x = -0.23;
    for (let i = 0; i < 2; i++) {
      const side = i ? -1 : 1;
      const target = root.localToWorld(
        phone.position.clone().add(new V(0.077 * side, -0.079, -0.038)),
      );
      reach(
        arms[i],
        target,
        new V(0.68 * side, -1, 0).transformDirection(root.matrixWorld),
      );
    }
  };
}

// Pattern in the original garment coordinates so stripes and seams move
// with the skinned cloth, including while crossing the camera.
export function outerwear(root, index) {
  const cut = index % 5;
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const material = mesh.material;
    if (material.name === "Cloth_boots") {
      mesh.material = material.clone();
      mesh.material.color.set(
        [0x4f3931, 0x1a2025, 0x8e7659, 0x333642][index % 4],
      );
    }
    if (!/hoodie|tshirt/.test(material.name) || cut === 0) return;
    const chest = material.name.includes("hoodie") ? 1.18 : 1.385;
    material.customProgramCacheKey = () =>
      "street-pattern-" + cut + "-" + chest;
    material.onBeforeCompile = (s) => {
      s.vertexShader =
        "varying vec3 fabricCoord;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nfabricCoord=position;",
        );
      const styles = [
        "",
        "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.63,.52),.83*step(.72,fract(y*10.)));",
        "diffuseColor.rgb*=mix(.21,1.,smoothstep(-.07,-.065,y));",
        "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.031,.04,.061),smoothstep(.108,.116,abs(fabricCoord.x)));",
        "diffuseColor.rgb*=.72+.28*step(.4,fract(fabricCoord.x*22.))+.23*step(.5,fract(y*18.));",
      ];
      s.fragmentShader =
        "varying vec3 fabricCoord;\n" +
        s.fragmentShader.replace(
          "#include <map_fragment>",
          "#include <map_fragment>\n{float y=fabricCoord.y-" +
            chest +
            ";" +
            styles[cut] +
            "}",
        );
    };
  });
  if (index % 6 === 2 || index % 8 === 7) {
    const wool = cloth[(index + 1) % 3];
    const head = root.getObjectByName("head");
    mount(
      head,
      new T.SphereGeometry(0.116, 16, 10, 0, Math.PI * 2, 0, 1.66),
      wool,
      0,
      0.087,
      -0.016,
    ).scale.set(1, 1.38, 1.21);
    mount(
      head,
      new T.CylinderGeometry(0.117, 0.12, 0.052, 16),
      wool,
      0,
      0.097,
      -0.016,
    ).scale.z = 1.2;
  }
}
