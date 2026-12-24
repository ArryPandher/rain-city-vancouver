import * as T from "three";
import { texture } from "./geometry.js";

// All ten cloth panels share one geometry and a clock. The hoist edge stays fixed.
export function flagMaterial() {
  const time = { value: 0 };
  const maple = texture(512, 256, (c) => {
    c.fillStyle = "#f9f8ed";
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = "#d01724";
    c.fillRect(0, 0, 128, 256);
    c.fillRect(384, 0, 128, 256);
    c.translate(256, 128);
    for (let s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.beginPath();
      c.moveTo(0, -106);
      for (let p of [
        [19, -68],
        [38, -80],
        [29, -13],
        [58, -47],
        [64, -29],
        [101, -36],
        [91, -4],
        [106, 3],
        [55, 47],
        [60, 65],
        [4, 58],
        [4, 104],
        [0, 104],
      ])
        c.lineTo(...p);
      c.closePath();
      c.fill();
      c.restore();
    }
  });
  const cloth = new T.PlaneGeometry(2.21, 1.105, 22, 5);
  const material = new T.MeshStandardMaterial({
    map: maple,
    side: T.DoubleSide,
    roughness: 0.92,
    emissive: 0x341919,
    emissiveMap: maple,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.clockTime = time;
    shader.vertexShader =
      "uniform float clockTime;\n" +
      shader.vertexShader
        .replace(
          "#include <beginnormal_vertex>",
          `
 float d=position.x+1.105;
 float phase=5.1*d-clockTime*4.4+position.y*.57+modelMatrix[3].x;
 vec3 objectNormal=normalize(vec3(-.34*d*cos(phase),-.045*d*cos(phase),1.));
 `,
        )
        .replace(
          "#include <begin_vertex>",
          `
 vec3 transformed=position;
 transformed.z+=d*(.079*sin(phase)+.14*sin(clockTime*1.8+modelMatrix[3].z));
 transformed.y+=d*(.04*sin(phase*.48)-.064);
 `,
        );
  };
  return { time, cloth, material };
}
export function breeze(scene, deck) {
  const { time, cloth, material } = flagMaterial();
  for (let x = -12; x > -121; x -= 12) {
    const flag = new T.Mesh(cloth, material);
    flag.position.set(x - 1.105, 14.34, -3.2);
    flag.rotation.y = Math.PI;
    deck.add(flag);
  }
  const wing = new T.BufferGeometry();
  wing.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [
        0, 0, 0, 0.32, 0.094, -0.11, 0.77, 0.03, 0.13, 0.42, 0.06, 0.1, 0, 0,
        0.16,
      ],
      3,
    ),
  );
  wing.setIndex([0, 1, 3, 1, 2, 3, 0, 3, 4]);
  wing.computeVertexNormals();
  const feathers = new T.MeshLambertMaterial({
    side: T.DoubleSide,
    color: 0xc7c0ad,
  });
  const gulls = Array.from({ length: 5 }, () => {
    const bird = new T.Group();
    for (let s of [-1, 1]) {
      const vane = new T.Mesh(wing, feathers);
      vane.scale.x = s;
      bird.add(vane);
    }
    const body = new T.Mesh(new T.SphereGeometry(0.082, 10, 6), feathers);
    body.scale.set(0.77, 0.73, 2.92);
    bird.add(body);
    bird.rotation.y = -1.76;
    scene.add(bird);
    return bird;
  });
  return (t) => {
    time.value = t;
    gulls.forEach((bird, i) => {
      const offset = (t * 7.9 - i * 3.98 + 190) % 190;
      bird.position.set(
        -223 + offset,
        16 + i * 1.33 + 1.27 * Math.sin(t * 0.72 + i),
        61 - i * 1.74 + 0.095 * offset,
      );
      const beat =
        0.135 +
        0.48 *
          Math.sin(t * 11.6 + i) *
          Math.max(0, Math.cos(t * 1.2 + 0.92 * i));
      bird.children[0].rotation.z = -beat;
      bird.children[1].rotation.z = beat;
    });
  };
}
