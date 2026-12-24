import test from "node:test";
import assert from "node:assert/strict";
import { network } from "../network.js";
import { bridgeWalkers } from "../walkways.js";
import { gestures } from "../streetlife.js";
import { readFileSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
test("A full bridge traversal keeps walkers and runners within the barriers", () => {
  const l = network().segments.find((l) => l.name === "Lions Gate Bridge");
  const people = bridgeWalkers(l);
  assert.equal(new Set(people.map((w) => w.anim)).size, 2);
  for (const w of people) {
    for (let i = 0; i <= 1200; i++) {
      const { x, z } = w;
      w.locate(i);
      if (i) assert(Math.hypot(x - w.x, z - w.z) < 3);
      const d = Math.abs((w.x - l.x) * l.v - (w.z - l.z) * l.u);
      assert(d > 6.4 && d < 7.6);
    }
  }
});
// Only the skeleton and animation data are needed for this test.
globalThis.self = globalThis;
globalThis.createImageBitmap = async () => ({ width: 1, height: 1 });
for (const name of ["pedestrian", "protagonist"])
  test(
    name + " keeps both hands at the phone during the camera pose",
    async () => {
      const file = readFileSync(
        new URL("../public/rain-city-" + name + ".glb", import.meta.url),
      );
      const { scene, animations } = await new GLTFLoader()
        .setMeshoptDecoder(MeshoptDecoder)
        .parseAsync(
          file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
          "",
        );
      const mixer = new T.AnimationMixer(scene);
      const pose = gestures(scene, 2);
      const phone = scene.children.at(-2);
      scene.position.set(802, 7, -156);
      scene.rotation.y = 1.74;
      mixer.clipAction(animations[4]).play();
      for (let i = 0; i < 75; i++) {
        mixer.update(0.05);
        pose({ photo: true }, i * 0.05);
        for (const side of ["l", "r"]) {
          const joint = scene.getObjectByName("middle_01_" + side);
          const d = joint
            .getWorldPosition(new T.Vector3())
            .distanceTo(phone.getWorldPosition(new T.Vector3()));
          assert(d < 0.105, "knuckle distance " + d);
        }
      }
    },
  );
