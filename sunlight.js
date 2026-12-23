import * as T from "three";

// Focus the shadow map around the driver. Buildings have baked facade shading,
// so only nearby vehicles, people and street furniture enter this pass.
export function sunlight(scene, renderer, sun) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    bottom: -14,
    top: 14,
    near: 1,
    far: 150,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00013;
  sun.shadow.radius = 2.5;
  sun.shadow.intensity = 0.84;
  scene.add(sun.target);
  const film = new T.ShadowMaterial({
    color: 0x080b18,
    opacity: 0.54,
    depthWrite: false,
  });
  film.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <tonemapping_fragment>",
      `
      gl_FragColor.a*=1.-smoothstep(.27,.49,length(vFogUV));
      #include <tonemapping_fragment>`,
    );
    s.fragmentShader = "varying vec2 vFogUV;\n" + s.fragmentShader;
    s.vertexShader =
      "varying vec2 vFogUV;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvFogUV=uv-.5;",
      );
  };
  const receiver = new T.Mesh(new T.PlaneGeometry(60, 60), film);
  receiver.rotation.x = -Math.PI / 2;
  receiver.receiveShadow = true;
  receiver.renderOrder = -1;
  scene.add(receiver);
  return (focus) => {
    // Snap the target to the map grid to stabilize fine shadow edges in motion.
    const x = Math.round(focus.x * 32) / 32,
      z = Math.round(focus.z * 32) / 32;
    sun.target.position.set(x, 0, z);
    sun.position.set(x + 67, 14, z + 26);
    receiver.position.set(x, 0.006, z);
  };
}
