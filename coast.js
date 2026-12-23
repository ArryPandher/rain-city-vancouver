import { tile } from "./materials.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export const beams = { value: new T.Vector4() };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.84;
  scene.fog = new T.FogExp2(0xe7ac99, 0.00117);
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
      fragmentShader: `uniform sampler2D tDiffuse,stone,grain,cobble,relief,rough;uniform float tick; uniform vec4 beams;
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
 vec2 tileUV=p/2.13;
 vec3 albedo=texture2D(cobble,tileUV).rgb;
 vec3 normal=texture2D(relief,tileUV).xyz*2.-1.;
 float r=texture2D(rough,tileUV).g;
 vec2 ripple=normal.xy*vec2(.019,.072)*(.16+r*.85);
 vec3 water=texture2D(tDiffuse,q+ripple).rgb;
 float lamps=exp(-.28*length(vec2(abs(p.x-400.)-9.,mod(p.y+7.,9.)-4.5)));
 c=albedo*vec3(.32,.26,.27)*(.62+.5*normal.z+.24*normal.x)
    +water*(.095+.49*f)*(.98-r*.58)+vec3(.105,.038,.009)*lamps;
 }
 vec2 offset=p-beams.xy;
 float reach=dot(offset,beams.zw);
 float across=abs(dot(offset,vec2(-beams.w,beams.z)));
 float cone=smoothstep(2.,4.8,reach)*(1.-smoothstep(4.8,16.,reach));
 float width=max(.33,.084*reach+.38);
 float headlight=exp(-pow(abs(across-.62)/width,2.))*cone;
 c+=vec3(.39,.32,.185)*(a.r+.17)*headlight;
 c+=vec3(.26,.002,.001)*exp(-abs(across-.64)*4.)*smoothstep(2.,2.45,-reach)*(1.-smoothstep(2.45,3.86,-reach));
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
    cobble: { value: tile("cobblestone_floor_05-color.jpg", true) },
    relief: { value: tile("cobblestone_floor_05-normal.jpg") },
    rough: { value: tile("cobblestone_floor_05-roughness.jpg") },
    tick: time,
    beams,
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  return sea;
}
