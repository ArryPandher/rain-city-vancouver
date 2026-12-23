import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {add,box,beam,sphere,flare,lit,matte,pi,flush,sign} from "./geometry.js";
const metal=0x323337, red=0xe51429, cream=0xf5efe7, night=0x0c1321;
const glass=new T.MeshStandardMaterial({color:0x405367,metalness:.66,roughness:.16});
export function tracks(){
 for(let side of [-1,1]){
   const z=-300+side*2.1;
   for(let r of [-.745,.745]){
    box(0x131a22,0,.023,z+r,1224,.018,.21);
    box(0x9d9fa1,0,.035,z+r,1224,.012,.078);
   }
   beam(metal,[-612,5.82,z],[612,5.82,z],.033);
   for(let x=-587;x<=600;x+=25){
    const Z=-300+side*10.15;
    beam(metal,[x,0,Z],[x,7.48,Z],.15);
    beam(metal,[x,7.21,Z],[x,7.21,Z-side*3],.083);
    beam(metal,[x,6.17,Z],[x,7.21,Z-side*2.4],.07);
    box(0xffd59b,x,7.13,Z-side*3,.46,.12,1.22,lit);
    beam(metal,[x,6.65,Z],[x,5.84,z],.029);
    if(side===1)beam(metal,[x,5.84,-302.1],[x,5.84,-297.9],.029);
    beam(metal,[x,6.28,Z],[x+25,6.28,Z],.056);
   }
 }
}
export function kingLights(x,z){
 const s=z< -300?-1:1,X=x+39*s,Z=-300+10*s;
 const a=s>0?-pi/2:pi/2;
 beam(metal,[X,0,Z],[X,6.8,Z],.2);
 beam(metal,[X,6.58,Z],[X,6.58,Z-s*7.8],.145);
 beam(metal,[X,5.34,Z],[X,6.58,Z-s*4.4],.1);
 for(let d of [1.6,7.5]){
  box(0xffb010,X,5.86,Z-s*d,.44,1.46,.62);
  box(night,X-.24*s,5.86,Z-s*d,.09,1.29,.46);
  for(let j=-1;j<=1;j++){
   sphere(j===-1?0x4fffc7:0x333037,X-.31*s,5.86+j*.41,Z-s*d,.11,.326,.326,j===-1?lit:matte);
  }
 }
 sign(["Bathurst St","Spadina Ave","John St","University Ave","York St","Bay St","Yonge St","Church St","Jarvis St","Sherbourne St","Parliament St","Cherry St"][(x+550)/100],X-.21*s,6.1,Z-4.5*s,3.6,.71,"#124881","#ffffff",a);
 sign("King St W",X,4.45,Z+.2*s,3.1,.68,"#104679","#fff",s<0?pi:0);
 // Transit stops and illuminated shelter panels
 const q=x+3*s;
 box(metal,q,2.72,Z+s*1.2,6.4,.19,1.85);
 for(let k of [-3,0,3])box(metal,q+k,1.38,Z+2*s,.09,2.74,.09);
 box(0x597078,q,1.41,Z+2*s,6,2.56,.06,glass);
 box(red,q,2.5,Z+s*.32,6.3,.22,.14);
 box(0x69514b,q,.51,Z+s*1.5,4,.16,.7);
 sign("504    KING",q,2.23,Z+s*.245,3.1,.51,"#b61425","#fff",s<0?0:pi);
}
function tram(){
 const group=new T.Group();
 const curved=(c,x,y,z,w,h,d,r,m=matte,q)=>add(new RoundedBoxGeometry(w,h,d,3,r),m,c,x,y,z,1,1,1,q);
 for(let i=-2;i<=2;i++){
  const x=i*5.22;
  curved(cream,x,1.88,0,5,2.96,2.46,.21);
  curved(red,x,.82,0,5.04,.95,2.52,.18);
  curved(night,x,2.14,0,5.05,1.68,2.53,.13);
  curved(red,x,3.27,0,5.08,.49,2.54,.13);
  box(0x576470,x,3.64,0,3.7,.27,1.96);
  if(i<2){
   box(metal,x+2.61,1.87,0,.48,2.83,2.25);
   for(let k=0;k<4;k++)box(night,x+2.47+.09*k,1.87,0,.05,2.91,2.33);
  }
  for(let s of [-1,1]){
   for(let p=-2;p<=2;p++){
    const door=p===0 || p===1;
    box(door?0x26343c:0x536978,x+p*.94,door?1.59:2.17,s*1.279,.885,door?2.35:1.25,.04,glass);
    box(0xffdea5,x+p*.94,2.73,s*1.306,.76,.048,.02,lit);
    if(door){
     box(night,x+p*.94,.83,s*1.31,.91,.78,.04);
     box(0xffae37,x+p*.94,.44,s*1.31,.94,.06,.05);
    }
   }
   for(let a of [-1.46,1.46])beam(night,[x+a,.36,s*.76],[x+a,.36,s*1.11],.71);
   box(0xd6c8b5,x,.24,s*1.18,4.7,.14,.09);
  }
 }
 for(let s of [-1,1]){
  curved(red,s*12.86,.98,0,.95,1.24,2.53,.32);
  curved(night,s*12.87,2.22,0,.74,1.84,2.42,.29,matte,[0,0,.15*s]);
  curved(0x344759,s*13.19,2.02,0,.23,1.22,2.12,.1,glass,[0,0,.15*s]);
  sign(s===1?"504   KING":"504   DOWNTOWN",s*13.223,2.89,0,1.95,.335,"#100f13","#ffb73c",s*pi/2);
  for(let t of [-1,1]){
    sphere(s===1?0xfff7d3:0xff251a,13.34*s,1,t*.895,.14,.22,.32,lit);
    flare(group,s*13.42,1,.88*t,s>0?1.7:.75,s>0?0xffd392:0xff1911);
   }
 }
 for(let s of [-1,1]){
  beam(metal,[0,3.65,s*.76],[-1.42,4.61,s*.63],.079);
  beam(metal,[-1.42,4.61,s*.63],[.5,5.79,s*.59],.085);
 }
 box(night,.5,5.77,0,.19,.1,1.85);
 flush(group);
 return group;
}
export function streetcars(scene,s){
 const base=tram();
 const cars=s.trams.map(()=>{const m=base.clone();scene.add(m);return m});
 return ()=>cars.forEach((m,i)=>{
  const t=s.trams[i];
  m.position.set(t.x,0,t.z);
  m.rotation.y=t.dir===1?0:pi;
 });
}
