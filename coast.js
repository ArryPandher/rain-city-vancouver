import { tile } from "./materials.js";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
export const time = { value: 0 };
export const streetcarPositions = { value: new T.Vector4() };
export const beams = { value: new T.Vector4() };
export function coast(scene, env) {
  scene.environment = env;
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environmentIntensity = 0.84;
  scene.fog = new T.FogExp2(0xedb6a5, 0.00102);
  const sun = new T.DirectionalLight(0xffca99, 2.35);
  sun.position.set(480, 140, 216);
  scene.add(sun, new T.HemisphereLight(0xc5ddff, 0x826e75, 1.04));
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
 float s=distance(v,normalize(vec3(1.,.134,.39)));
 vec3 c=mix(vec3(1.2,.49,.234),vec3(.065,.21,.43),smoothstep(.015,.48,h));
 c=mix(c,vec3(.042,.113,.246),smoothstep(.37,1.,h));
 float l=clamp(.82*log(1.+cloud.g*2.),.06,1.5);
 c*=.13+l;
 c+=vec3(.6,.21,.076)*pow(1.-h,6.)*l*max(0.,1.-s);
 c+=vec3(1.,.59,.31)*.07*exp(-abs(v.y-.14)*13.);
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
      fragmentShader: `uniform sampler2D tDiffuse,stone,grain,porosity,cobble,relief,rough;uniform float tick; uniform vec4 beams, streetcarPositions;
 varying vec3 pos; varying vec4 vUv;
 void main(){
 vec2 p=pos.xz;
 bool land= p.y<=18.;
 vec2 uv=p/5.;
 vec2 n=texture2D(grain,uv).xy-.5;
 float damp=texture2D(porosity,uv).r;
 float basin=texture2D(stone,p/26.).r*.65+texture2D(stone,p.yx/11.).g*.35;
 float puddle=smoothstep(.33,.53,basin-.13*(damp-.4));
 vec2 q=vUv.xy/vUv.w;
 float f=pow(1.-max(0.,normalize(cameraPosition-pos).y),3.);
 vec3 c;
 if(land){
 vec3 a=texture2D(stone,uv).rgb;
 q+=n*vec2(.022,.123)*(1.12-puddle*.84);
 vec3 refl=texture2D(tDiffuse,q).rgb;
 refl+=texture2D(tDiffuse,q+vec2(.0,.014)*(1.-puddle)).rgb;
 float track=abs(mod(p.x+50.,100.)-50.);
 float side=abs(mod(p.y+50.,100.)-50.);
 float edge=smoothstep(5.,10.,min(track,side));
 float rubber=1.-.26*(1.-smoothstep(.05,.5,abs(mod(min(track,side),3.8)-1.7)));
 float road=min(track,side);
 float seam=smoothstep(.003,.028,abs(road-4.85+.031*(a.r-.5)));
 float wear=smoothstep(.0,.38,abs(mod(road+.9,2.1)-1.05));
 c=a*a*vec3(.24,.265,.32)*rubber*(.67+.33*seam)*(.76+.24*wear)
   +refl*(.015+.07*f+.185*puddle)*(.68+.58*(1.-damp));
 // Grouted rail bed, tar seals and grease against the inside of each running rail.
 float line=abs(p.y+300.);
 if(line<3.84){
   float rail=abs(abs(line-2.1)-.745);
   float tar=min(abs(line-3.72),min(abs(line-.48),abs(mod(p.x,4.6)-2.3)));
   vec3 slab=vec3(.162,.159,.157)*(.32+a.r+.35*basin)
      +refl*(.053+.069*f+.098*puddle);
   slab*=.39+.61*smoothstep(.009,.04,tar+.013*n.x);
   slab*=.48+.52*smoothstep(.06,.32,rail);
   c=mix(slab,c,smoothstep(3.71,3.76,line));
   for(int i=0;i<4;i++){
      float heading=i%2==0?-1.:1.;
      float dx=(p.x-streetcarPositions[i])*heading;
      float dz=abs(p.y+300.-heading*2.1);
      float contact=max(abs(dx)-12.88,dz-1.08);
      c*=.14+.86*smoothstep(-.16,.68,contact);
      float fade=exp(-abs(dz-.84)*3.7)*smoothstep(13.,13.8,dx)*exp(-abs(dx-13.6)*.41);
      c+=vec3(.48,.38,.22)*fade*(a.r+.19);
   }
 }
 c*=1.-.55*smoothstep(8.66,9.43,road);
 if(p.x>390. && p.x<410. && p.y< -9. && p.y> -191.){
 vec2 tileUV=p/2.13;
 vec3 albedo=texture2D(cobble,tileUV).rgb;
 vec3 normal=texture2D(relief,tileUV).xyz*2.-1.;
 float r=texture2D(rough,tileUV).g;
 vec2 ripple=normal.xy*vec2(.019,.072)*(.16+r*.85);
 vec3 water=texture2D(tDiffuse,q+ripple).rgb;
 float lamps=exp(-.28*length(vec2(abs(p.x-400.)-9.,mod(p.y+7.,9.)-4.5)));
 c=albedo*vec3(.25,.19,.17)*(.42+.63*normal.z+.4*normal.x)
    +water*(.085+.49*f+.21*puddle)*(.96-r*.69)+vec3(.092,.034,.009)*lamps;
 }
 vec2 offset=p-beams.xy;
 float reach=dot(offset,beams.zw);
 float across=abs(dot(offset,vec2(-beams.w,beams.z)));
 float cone=smoothstep(2.,4.8,reach)*(1.-smoothstep(4.8,16.,reach));
 float width=max(.33,.084*reach+.38);
 float headlight=exp(-pow(abs(across-.62)/width,2.))*cone;
 c+=vec3(.39,.32,.185)*(a.r+.17)*headlight;
 c+=vec3(.26,.002,.001)*exp(-abs(across-.64)*4.)*smoothstep(2.,2.45,-reach)*(1.-smoothstep(2.45,3.86,-reach));
 float footprint=max(across-.71,abs(reach)-1.73);
 c*=.17+.83*smoothstep(-.28,.54,footprint);
 c*=1.-.28*edge;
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
    porosity: { value: tile("asphalt_02-roughness.jpg") },
    cobble: { value: tile("cobblestone_floor_05-color.jpg", true) },
    relief: { value: tile("cobblestone_floor_05-normal.jpg") },
    rough: { value: tile("cobblestone_floor_05-roughness.jpg") },
    tick: time,
    streetcarPositions,
    beams,
  });
  sea.rotation.x = -Math.PI / 2;
  scene.add(sea);
  return { sea, sun };
}
