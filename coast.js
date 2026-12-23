import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.84;
  scene.fog = new T.FogExp2(0xe7ac99, 0.00135);
  const sun = new T.DirectionalLight(0xffc796, 2.6);
  sun.position.set(480, 140, 216);
  scene.add(sun, new T.HemisphereLight(0xc5ddff, 0x917589, 1.32));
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
 vec3 cloud=texture2D(env,vec2(atan(v.z,v.x)/6.28318+.5,.506+asin(h)*.3183)).rgb;
 float s=distance(v,normalize(vec3(1.,.121,.39)));
 vec3 c=mix(vec3(1.2,.49,.234),vec3(.065,.21,.43),smoothstep(.015,.48,h));
 c=mix(c,vec3(.042,.113,.246),smoothstep(.37,1.,h));
 c*=.29+clamp(.64*log(1.+cloud.g*2.),0.,1.32);
 c+=vec3(1.,.51,.145)*(.028/(.022+s*s*5.)+15.*(1.-smoothstep(.019,.021,s)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -100;
  scene.add(sky);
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
 bool land= p.y<=18.;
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
 float track=abs(mod(p.x+50.,100.)-50.);
 float side=abs(mod(p.y+50.,100.)-50.);
 float edge=smoothstep(5.,10.,min(track,side));
 float rubber=1.-.26*(1.-smoothstep(.05,.5,abs(mod(min(track,side),3.8)-1.7)));
 c=a*a*vec3(.26,.28,.36)*rubber+refl*(.017+.09*f+.14*puddle);
 if(p.x>390. && p.x<410. && p.y< -9. && p.y> -191.){
 vec2 brick=p*vec2(4.,7.);
 brick.x+=.5*mod(floor(brick.y),2.);
 float shade=fract(sin(dot(floor(brick),vec2(17.12,53.93)))*434.1);
 vec2 joint=smoothstep(vec2(.0),fwidth(brick)+.065,abs(fract(brick)-.5));
 float seam=1.-smoothstep(.40,.495,max(abs(fract(brick.x)-.5),abs(fract(brick.y)-.5)));
 c=mix(c*.76,c*.59+a*vec3(.43,.19,.105)*(.56+shade*.47),mix(seam,.88,smoothstep(.2,.9,length(fwidth(brick)))));
 }
 c*=1.-.4*edge;
 }else{
 vec2 wave=texture2D(grain,p/vec2(68.,13.)+tick*.013).xy-.5;
 q+=vec2(.067,.55)*(wave+n*.43);
 c=vec3(.008,.049,.074)+vec3(.32,.35,.37)*abs(wave.x+wave.y)+texture2D(tDiffuse,q).rgb*vec3(.45,.52,.6);
 }
 c=mix(c,vec3(.82,.41,.30),smoothstep(280.,1200.,length(cameraPosition-pos)));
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
