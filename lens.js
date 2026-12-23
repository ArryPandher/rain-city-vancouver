import * as T from "three";
import { scenes } from "./sim.js";

// Capture each district before the coupe is placed. Only paint, glass and
// brightwork use these probes, so there's no recursive reflection render.
export function reflections(scene, renderer, model, sea) {
  const probes = [];
  const mats = new Set();
  model.traverse((o) => {
    if (o.isMesh && /PAINT|WINDOWS|CHROME/.test(o.material.name))
      mats.add(o.material);
  });
  sea.visible = false;
  const floor = new T.Mesh(
    new T.PlaneGeometry(2800, 2800),
    new T.MeshBasicMaterial({ color: 0x282d3c }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const pm = new T.PMREMGenerator(renderer);
  for (let { x, z } of scenes) {
    const rt = new T.WebGLCubeRenderTarget(256);
    const probe = new T.CubeCamera(0.3, 4100, rt);
    probe.position.set(x, 1.2, x === 402 ? -53 : z);
    probe.update(renderer, scene);
    probes.push(pm.fromCubemap(rt.texture).texture);
    rt.dispose();
  }
  scene.remove(floor);
  floor.material.dispose();
  floor.geometry.dispose();
  sea.visible = true;
  // PMREMGenerator shares shader resources with the renderer.
  let index = -1;
  return (c) => {
    let i = c.z < -190 ? 1 : c.x > 285 ? 2 : 0;
    if (i === index) return;
    index = i;
    for (const mat of mats) {
      mat.envMap = probes[i];
      mat.envMapIntensity = 1.06;
      mat.needsUpdate = true;
    }
  };
}

export function lens(renderer, scene, camera) {
  if (!renderer.extensions.has("EXT_color_buffer_float"))
    return () => renderer.render(scene, camera);
  const buffer = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(4, renderer.capabilities.maxSamples),
    type: T.HalfFloatType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  });
  const screen = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const size = new T.Vector2(),
    scale = new T.Vector2();
  const shader = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms: {
      frame: { value: buffer.texture },
      depthMap: { value: buffer.depthTexture },
      size: { value: size },
      scale: { value: scale },
      limits: { value: new T.Vector2(camera.near, camera.far) },
    },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  varying vec2 st;
  uniform sampler2D frame,depthMap;
  uniform vec2 size,scale,limits;
  vec3 pos(vec2 uv){
    float depth=texture2D(depthMap,uv).x;
    float z=limits.x*limits.y/mix(limits.y,limits.x,depth);
    return vec3((uv-.5)*scale*z,-z);
  }
  vec3 tangentAt(vec2 off,vec3 p){
    vec3 a=pos(st+off)-p,b=p-pos(st-off);
    return abs(a.z)<abs(b.z)?a:b;
  }
  float noise(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
  float occlusion(float seed){
    vec3 p=pos(st);
    if(p.z< -115.)return 1.;
    vec3 normal=normalize(cross(tangentAt(vec2(1.,0.)/size,p),tangentAt(vec2(0.,1.)/size,p)));
    float radius=clamp(1.28*size.y/(-p.z*scale.y),4.,68.);
    vec2 d=vec2(cos(seed*6.283),sin(seed*6.283));
    float ao=0.;
    for(int i=0;i<12;i++){
      float r=(float(i)+.5)/12.;
      vec3 delta=pos(st+round(d*(2.+r*r*radius))/size)-p;
      float l=length(delta);
      ao+=max(0.,dot(delta,normal)/max(.001,l)-.065)*(1.-smoothstep(.12,1.55,l));
      d=mat2(-.7374,.6755,-.6755,-.7374)*d;
    }
    return clamp(1.-ao*.215,.28,1.);
  }
  void main(){
    float grain=noise(gl_FragCoord.xy);
    vec3 c=textureLod(frame,st,0.).rgb;
    c*=occlusion(grain);
    vec3 haze=textureLod(frame,st,3.).rgb*.47+textureLod(frame,st,5.).rgb*.33+textureLod(frame,st,6.).rgb*.20;
    c+=max(haze-.31,0.)*.18;
    c*=1.-dot(st-.5,st-.5)*.52;
    float y=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(y),c,1.06);
    c=max(c,0.);
    // Gentle highlight rolloff leaves specular detail on glass and wet pavement.
    c=c*(1.17+c*.42)/(1.+c*(.73+.41*c));
    c+=vec3(.0026,.0044,.007)*(1.-smoothstep(0.,.14,y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(grain-.5)*.016;
  }`,
  });
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), shader));
  return () => {
    renderer.getDrawingBufferSize(size);
    buffer.setSize(size.x, size.y);
    const e = camera.projectionMatrix.elements;
    scale.set(2 / e[0], 2 / e[5]);
    renderer.setRenderTarget(buffer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(screen, ortho);
  };
}

// Live roadside compositions. Drive or step out to take control.
export function postcard(camera, i) {
  const [x, y, z, X, Y, Z, fov] = [
    [-571.8, 0.94, 8.25, -559, 2.55, 3.95, 51],
    [-369.7, 1.03, -298.2, -357, 2.05, -294.3, 48],
    [401.5, 1.01, -58.6, 394.3, 2.13, -53.7, 47],
  ][i];
  camera.position.set(x, y, z);
  camera.lookAt(X, Y, Z);
  camera.fov = fov;
}
