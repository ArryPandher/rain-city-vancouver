import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.84;
  scene.fog = new T.FogExp2(0xe4a69a, 0.00117);
  const sun = new T.DirectionalLight(0xffce97, 3.1);
  sun.position.set(-300, 180, -550);
  scene.add(sun, new T.HemisphereLight(0xd7dffc, 0x807094, 1.03));
  const sky = new T.Mesh(
    new T.SphereGeometry(3200, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { env: { value: env } },
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;uniform sampler2D env;
 void main(){
 vec3 v=normalize(d);float h=max(0.,v.y);
 vec3 cloud=texture2D(env,vec2(atan(v.z,v.x)/6.28318+.5,.51+asin(h)*.3183)).rgb;
 float s=distance(v,normalize(vec3(-.36,.145,-1.)));
 vec3 c=mix(vec3(1.4,.48,.24),vec3(.145,.225,.43),smoothstep(.0,.54,h));
 c*=.55+clamp(cloud.g*1.7,0.,1.2);
 c+=vec3(1.,.54,.16)*(.048/(.025+s*s*5.)+10.*(1.-smoothstep(.024,.026,s)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -100;
  scene.add(sky);
  for (let layer = 0; layer < 2; layer++) {
    const geo = new T.PlaneGeometry(6283, 650, 880, 66),
      p = geo.attributes.position,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      let a = p.getX(i) / 1000,
        h = p.getY(i) + 325,
        r = 930 + layer * 350 + h * 0.48;
      let n = 0;
      for (let f = 1; f < 100; f *= 2)
        n +=
          Math.sin(
            a * 9 * f +
              layer * 5 +
              Math.sin((h / 100) * f) +
              Math.cos(a * 7 * f - h * 0.004 * f),
          ) * Math.pow(f, -0.83);
      let y = (0.34 + 0.115 * n + layer * 0.15) * h - 50;
      p.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
      let c = new T.Color(0x665776).lerp(
        new T.Color(0xac8091),
        layer * 0.5 + h * 0.00035,
      );
      if (y > 300 + 40 * Math.sin(a * 35) + 13 * Math.sin(a * 170))
        c.set(0xffcfcb);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    let m = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        fog: false,
      }),
    );
    scene.add(m);
  }
  const load = (name) => {
    const t = new T.TextureLoader().load("/asphalt_02-" + name + ".jpg");
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const base = Reflector.ReflectorShader;
  const sea = new Reflector(new T.PlaneGeometry(3900, 3900), {
    textureWidth: 720,
    textureHeight: 420,
    multisample: 0,
    shader: {
      ...base,
      vertexShader: base.vertexShader
        .replace("void main()", "varying vec3 pos;void main()")
        .replace("vUv =", "pos=(modelMatrix*vec4(position,1.)).xyz; vUv ="),
      fragmentShader: `uniform sampler2D tDiffuse,stone,grain;uniform float tick;
 varying vec3 pos; varying vec4 vUv;
 void main(){
 vec2 p=pos.xz;
 bool land=abs(p.x)<414.&&((p.y>=-614.&&p.y<=14.)||(p.y>=586.&&p.y<=814.)||(p.y>0.&&p.y<600.&&min(abs(p.x),abs(p.x-400.))<10.));
 vec2 uv=p/5.;
 vec2 n=texture2D(grain,uv).xy-.5;
 float puddle=smoothstep(.37,.64,texture2D(stone,p/38.).r);
 vec2 q=vUv.xy/vUv.w;
 float f=pow(1.-max(0.,normalize(cameraPosition-pos).y),3.);
 vec3 c;
 if(land){
 vec3 a=texture2D(stone,uv).rgb;
 q+=n*vec2(.019,.09)*(.9-puddle*.55);
 vec3 refl=texture2D(tDiffuse,q).rgb;
 refl+=texture2D(tDiffuse,q+vec2(.0,.012)).rgb;
 c=a*a*vec3(.22,.22,.29)+refl*(.026+.11*f+.13*puddle);
 }else{
 vec2 wave=texture2D(grain,p/vec2(68.,13.)+tick*.013).xy-.5;
 q+=vec2(.026,.25)*(wave+n*.2);
 c=vec3(.016,.068,.094)+texture2D(tDiffuse,q).rgb*vec3(.45,.52,.6);
 }
 c=mix(c,vec3(.7,.4,.36),smoothstep(280.,1200.,length(cameraPosition-pos)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    },
  });
  Object.assign(sea.material.uniforms, {
    stone: { value: load("color") },
    grain: { value: load("normal") },
    tick: time,
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
}
