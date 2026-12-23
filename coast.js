import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.72;
  scene.fog = new T.FogExp2(0xc89181, 0.00103);
  const sun = new T.DirectionalLight(0xffd4a0, 2.6);
  sun.position.set(-46, 37, -88);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    near: 1,
    far: 260,
    left: -64,
    right: 64,
    bottom: -64,
    top: 64,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.045;
  scene.add(sun.target);
  scene.userData.trackSun = (o) => {
    const x = Math.round(o.x / 12) * 12,
      z = Math.round(o.z / 12) * 12;
    sun.position.set(x - 46, 37, z - 88);
    sun.target.position.set(x, 0, z);
  };
  scene.add(sun, new T.HemisphereLight(0xd7dffc, 0x807094, 0.91));
  const sky = new T.Mesh(
    new T.SphereGeometry(3200, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        env: { value: env },
        ridge: { value: new T.TextureLoader().load("/north-shore-ridge.webp") },
      },
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;uniform sampler2D env,ridge;
 void main(){
 vec3 v=normalize(d);float h=max(0.,v.y);
 float az=atan(v.z,v.x)/6.28318+.5;
 vec3 cloud=texture2D(env,vec2(az,.508+asin(h)*.34)).rgb;
 float s=distance(v,normalize(vec3(-.368,.274,-1.)));
 vec3 clouds2=texture2D(env,vec2(fract(az+.47),.511+asin(h)*.36)).rgb;
 float streak=clamp(clouds2.g*.58,.0,1.);
 vec3 c=mix(vec3(1.15,.44,.215),vec3(.085,.18,.34),smoothstep(.04,.48,h));
 c*=.29+clamp(pow(max(cloud.g,0.)*2.05,.83),0.,1.8);
 c*=.66+.62*streak;
 c+=vec3(1.,.49,.145)*(.058/(.012+s*s*4.)+14.*(1.-smoothstep(.016,.018,s)));
 float a=abs(fract(az+.08)*2.-1.);
 vec4 land=texture2D(ridge,vec2(.022+.946*a,clamp(v.y*2.36+.264,.0,.998)));
 vec3 haze=mix(vec3(.06,.083,.125),vec3(.155,.125,.155),(1.-smoothstep(.0,.14,h)));
 vec3 mountain=pow(land.rgb,vec3(2.2))*vec3(.83,.63,.61)+haze*.67;
 mountain+=vec3(.6,.22,.078)*(.043/(.055+s*s*3.));
 c=mix(c,mountain,land.a*smoothstep(-.02,.0,v.y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -100;
  scene.add(sky);
  const load = (name, file = "asphalt_02") => {
    const t = new T.TextureLoader().load("/" + file + "-" + name + ".jpg");
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const base = Reflector.ReflectorShader;
  const sea = new Reflector(new T.PlaneGeometry(3900, 3900), {
    textureWidth: 1024,
    textureHeight: 576,
    multisample: 0,
    shader: {
      ...base,
      vertexShader: base.vertexShader
        .replace("void main()", "varying vec3 pos;void main()")
        .replace("vUv =", "pos=(modelMatrix*vec4(position,1.)).xyz; vUv ="),
      fragmentShader: `uniform sampler2D tDiffuse,stone,grain,cobble,cobbleN;uniform float tick;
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
 bool old=p.x>99.&&p.x<391.&&abs(p.y+100.)<10.;
 if(old){
  a=texture2D(cobble,p/2.65).rgb*vec3(1.38,1.03,.92);
  n=texture2D(cobbleN,p/2.65).xy-.5;
  puddle*=.62;
 }

 q+=n*vec2(.036,.165)*(.94-puddle*.54);
 vec3 refl=texture2D(tDiffuse,q).rgb;
 refl+=texture2D(tDiffuse,q+vec2(.0,.009)).rgb;
 refl+=texture2D(tDiffuse,q-vec2(.001,.012)).rgb;
 c=a*a*vec3(.225,.231,.29)+refl*(.014+.055*f+.078*puddle);
 if(old)c+=a*a*max(.016,.53*n.y)*vec3(.91,.62,.46);
 if(abs(p.x)<9.&&p.y>15.&&p.y<585.){
  float lane=abs(mod(p.x+2.43,4.86)-2.43);
  c*=.74+.26*smoothstep(.08,.53,abs(lane-1.57));
  c*=.44+.56*smoothstep(.0,1.5,9.-abs(p.x));
 }

 }else{
 float d=length(cameraPosition-pos);
 vec2 wave=texture2D(grain,p/vec2(80.,32.)+tick*.013).xy-.5;
 wave+=.5*(texture2D(grain,p.yx/vec2(20.,98.)-tick*.008).yx-.5);
 wave+=.08*sin(p*.91+sin(p.yx*.76+tick*.79)+tick*.54);
 wave+=.075*sin(p.yx*.29+sin(p*.13-tick*.4)-tick*.36);
 q+=vec2(.014,.047)*(wave+n*.17);
 c=vec3(.004,.019,.036)+texture2D(tDiffuse,q).rgb*vec3(.32,.48,.53)*(.73+wave.y);
 c+=vec3(1.,.69,.43)*pow(max(0.,dot(normalize(reflect(normalize(pos-cameraPosition),normalize(vec3(wave.x*.42,1.,wave.y*.59)))),normalize(vec3(-.368,.274,-1.)))),280.)*1.3;
 }
 c=mix(c,vec3(.7,.4,.36),smoothstep(280.,1200.,length(cameraPosition-pos)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    },
  });
  Object.assign(sea.material.uniforms, {
    cobble: { value: load("color", "cobblestone_floor_05") },
    cobbleN: { value: load("normal", "cobblestone_floor_05") },
    stone: { value: load("color") },
    grain: { value: load("normal") },
    tick: time,
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
}
