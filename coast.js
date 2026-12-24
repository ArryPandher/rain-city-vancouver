import { grade } from "./grades.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.72;
  scene.fog = new T.FogExp2(0xc89181, 0.00103);
  const sun = new T.DirectionalLight(0xffd4a0, 2.6);
  sun.position.set(-36.8, 27.4, -100);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    near: 1,
    far: 365,
    left: -124,
    right: 124,
    bottom: -124,
    top: 124,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.00022;
  sun.shadow.normalBias = 0.045;
  scene.add(sun.target);
  const blue = { value: 0 },
    fill = new T.HemisphereLight(0xd7e5ff, 0x857272, 0.78);
  const sunset = new T.Color(0xb4968b),
    evening = new T.Color(0x485772);
  scene.userData.trackSun = (o) => {
    const x = Math.round(o.x / 12) * 12,
      z = Math.round(o.z / 12) * 12;
    const dusk =
      1 -
      T.MathUtils.smoothstep(
        scene.userData.mapped ? 500 : Math.hypot(o.x - 249, o.z + 100),
        60,
        215,
      );
    blue.value = dusk;
    sun.intensity = 2.24 - 2.14 * dusk;
    fill.intensity = 0.75 - 0.37 * dusk;
    scene.environmentIntensity = 0.57 - 0.41 * dusk;
    scene.fog.color.copy(sunset).lerp(evening, dusk);
    scene.fog.density = 0.00106 + dusk * 0.00104;
    const y = scene.userData.mapped ? grade(o.x, o.z) : 0;
    sun.position.set(x - 55.2, y + 41.1, z - 150);
    sun.target.position.set(x, y, z);
  };
  scene.add(sun, fill);
  const sky = new T.Mesh(
    new T.SphereGeometry(3200, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        blue,
        env: { value: env },
        ridge: { value: new T.TextureLoader().load("/north-shore-ridge.webp") },
      },
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 d;uniform sampler2D env,ridge;uniform float blue;
 void main(){
 vec3 v=normalize(d);float h=max(0.,v.y);
 float az=atan(v.z,v.x)/6.28318+.5;
 vec3 cloud=texture2D(env,vec2(az,.508+asin(h)*.34)).rgb;
 float s=distance(v,normalize(vec3(-.368,.274,-1.)));
 vec3 clouds2=texture2D(env,vec2(fract(az+.47),.511+asin(h)*.36)).rgb;
 float streak=clamp(clouds2.g*.58,.0,1.);
 vec3 c=mix(vec3(1.15,.44,.215),vec3(.085,.18,.34),smoothstep(.04,.48,h));
 c*=.29+clamp(pow(max(cloud.g,0.)*2.05,.83),0.,1.8);
 c*=.48+.86*streak; c*=.84+clamp(clouds2.r*.22,0.,.6);
 c+=vec3(1.,.49,.145)*(.058/(.012+s*s*4.)+14.*(1.-smoothstep(.016,.018,s)));
 float a=abs(fract(az+.08)*2.-1.);
 vec4 land=texture2D(ridge,vec2(.022+.946*a,clamp(v.y*2.36+.264,.0,.998)));
 vec3 haze=mix(vec3(.06,.083,.125),vec3(.155,.125,.155),(1.-smoothstep(.0,.14,h)));
 vec3 mountain=pow(land.rgb,vec3(2.2))*vec3(.83,.63,.61)+haze*.67;
 mountain+=vec3(.6,.22,.078)*(.043/(.055+s*s*3.));
 c=mix(c,mountain,land.a*smoothstep(-.02,.0,v.y));
 c=mix(c,c*vec3(.097,.15,.23)+vec3(.008,.017,.037),blue); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -100;
  scene.add(sky);
  if (scene.userData.mapped) {
    const track = scene.userData.trackSun;
    scene.userData.trackSun = (o) => {
      sky.position.set(o.x, 0, o.z);
      track(o);
    };
    return;
  }
  const load = (name, file = "asphalt_02") => {
    const t = new T.TextureLoader().load("/" + file + "-" + name + ".jpg");
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const aggregate = new T.TextureLoader().load("/aggregate.webp");
  aggregate.wrapS = aggregate.wrapT = T.RepeatWrapping;
  aggregate.anisotropy = 8;
  const base = Reflector.ReflectorShader;
  const sea = new Reflector(new T.PlaneGeometry(3900, 3900), {
    textureWidth: 1536,
    textureHeight: 864,
    multisample: 0,
    shader: {
      ...base,
      vertexShader: base.vertexShader
        .replace("void main()", "varying vec3 pos;void main()")
        .replace("vUv =", "pos=(modelMatrix*vec4(position,1.)).xyz; vUv ="),
      fragmentShader: `uniform sampler2D aggregate,tDiffuse,stone,grain,cobble,cobbleN;uniform float tick;
 varying vec3 pos; varying vec4 vUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(71.29,151.71)))*3347.27);}
 float noiseAt(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
 }
 void main(){
 vec2 p=pos.xz;
 bool land=abs(p.x)<414.&&((p.y>=-614.&&p.y<=14.)||(p.y>=586.&&p.y<=814.)||(p.y>0.&&p.y<600.&&min(abs(p.x),abs(p.x-400.))<10.));
 vec2 uv=p/5.;
 vec2 n=texture2D(grain,uv).xy-.5;
 float rough=texture2D(aggregate,p*.026).r*.65+texture2D(aggregate,p.yx*.16).r*.35;
 float wet=noiseAt(p*vec2(.82,.26))*.62+noiseAt(p*1.9)*.22+rough*.16;
 float puddle=smoothstep(.605,.78,wet);
 vec2 q=vUv.xy/vUv.w;
 float f=pow(1.-max(0.,normalize(cameraPosition-pos).y),3.);
 vec3 c;
 if(land){
 vec3 a=mix(min(texture2D(stone,uv).rgb,vec3(.46)),texture2D(aggregate,p*.85).rgb,.75);
 n+=.39*(texture2D(grain,p.yx*.43).yx-.5);
 bool old=p.x>99.&&p.x<391.&&abs(p.y+100.)<10.;
 if(old){
  a=texture2D(cobble,p/2.65).rgb*vec3(1.38,1.03,.92);
  n=texture2D(cobbleN,p/2.65).xy-.5;
  puddle*=.62;
 }

 q+=n*vec2(.113,.43)*(1.05-puddle*.85);
 vec3 refl=texture2D(tDiffuse,q).rgb;
 refl+=texture2D(tDiffuse,q+vec2(.0,.009)).rgb;
 refl+=texture2D(tDiffuse,q-vec2(.001,.012)).rgb;
 c=a*a*vec3(.18,.185,.20)*(1.16-.45*puddle)+refl*(.005+.017*f+.07*puddle);
 if(old)c+=refl*.042;
 if(old)c+=a*a*max(.016,.53*n.y)*vec3(.91,.62,.46);
 if(abs(p.x)<9.&&p.y>15.&&p.y<585.){
  float lane=abs(mod(p.x,4.86)-2.43);
  float line=abs(p.x);
  float aa=clamp(fwidth(line),.002,.13);
  float paint=1.-smoothstep(.057-aa,.057+aa,abs(line-.16));
  float white=1.-smoothstep(.09-aa,.09+aa,abs(line-8.22));
  if(mod(p.y,8.)<3.7)white+=1.-smoothstep(.065-aa,.065+aa,abs(line-4.86));
  c+=(vec3(.56,.31,.04)*paint+vec3(.43,.44,.47)*white)*clamp(a.g*2.12-.29,.12,1.);
  c*=.74+.26*smoothstep(.08,.53,abs(lane-.76));
  c*=.44+.56*smoothstep(.0,1.5,9.-abs(p.x));
 }

 }else{
 float d=length(cameraPosition-pos);
 vec2 wave=texture2D(grain,p/vec2(80.,32.)+tick*.013).xy-.5;
 wave+=.5*(texture2D(grain,p.yx/vec2(20.,98.)-tick*.008).yx-.5);
 wave+=.08*sin(p*.91+sin(p.yx*.76+tick*.79)+tick*.54);
 wave+=.075*sin(p.yx*.29+sin(p*.13-tick*.4)-tick*.36);
 wave+=.1*sin(vec2(p.y*6.4,p.x*2.6)+p.yx*1.5+tick*1.7+wave.x*6.);
 q+=vec2(.019,.099)*(wave+n*.15);
 float shore=smoothstep(0.,2.8,abs(p.y-38.4));
 c=vec3(.006,.027,.042)+texture2D(tDiffuse,q).rgb*vec3(.49,.58,.62)*(.88+wave.y)*(.28+.72*shore);
 float sheen=pow(clamp(.61+wave.y*.87+wave.x*.53,0.,1.),14.);
 c+=vec3(.12,.16,.19)*sheen*smoothstep(0.,5.,d);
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
    aggregate: { value: aggregate },
    stone: { value: load("color") },
    grain: { value: load("normal") },
    tick: time,
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  const shade = new T.Mesh(
    new T.PlaneGeometry(830, 1450),
    new T.ShadowMaterial({ opacity: 0.42, depthWrite: false }),
  );
  shade.position.set(0, 0.004, 100);
  shade.rotation.x = -Math.PI / 2;
  scene.add(shade);
}
