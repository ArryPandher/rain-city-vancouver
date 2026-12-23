import * as T from "three";
import {add,box,beam,sphere,lit,matte,flare,sign,rand,pi} from "./geometry.js";
const bone=0xe1dcd0,iron=0x26343c,blue=0x233a50,red=0xff343c;
function drum(x,z,y,h,r,b,c,m=matte){
 add(new T.CylinderGeometry(r,b,h,48),m,c,x,y+h/2,z,1,1,1);
}
function needle(scene){
 const x=-150,z=-58;
 const band=(...args)=>drum(x,z,...args);
 const concrete=0xbbb5ad;
 band(0,123,2.1,5.3,concrete);
 // Three tapering buttresses with recessed elevator channels.
 for(let i=0;i<3;i++){
   const a=2*pi*i/3+.24;
   const at=(r,h,t=0)=>[x+r*Math.sin(a)+t*Math.cos(a),h,z+r*Math.cos(a)-t*Math.sin(a)];
   for(let k of [-1,1]){
    beam(bone,at(9,0,k*2.55),at(2.8,122,k*.66),1.78,matte,new T.BoxGeometry());
   }
   beam(blue,at(9,0),at(2.55,122),1.56);
   beam(red,at(9.9,0),at(3.46,122),.31,lit);
 }
 band(0,5,14,16,blue);
 band(5,1,14.7,14.7,bone);
 for(let [y,h,t,b,c,m] of [
  [120,3,6,3,concrete],[123,4,9,6,blue],[127,1,9,9,red,lit],
  [128,1.2,8.8,8.8,iron],[129.2,.55,10,8.8,bone],[129.75,1.6,10,10,blue],
  [131.35,.62,10.3,10.3,0xffe7bd,lit],[131.97,1.6,10,10,blue],[133.57,.5,10.2,10.2,red,lit],
  [134.07,1.8,8.3,10,concrete],[135.87,1,7.6,8.3,iron],[136.87,1.1,4.3,7.6,bone],
  [137,28,1.75,2.42,concrete],[165,2,3.4,2,bone],[167,1.6,3.45,3.45,blue],[168.6,.9,2,3.45,bone],
  [169.5,9,1.5,1.8,concrete]
 ])band(y,h,t,b,c,m);
 for(let i=0;i<40;i++){
  let a=i*pi/20;
  beam(bone,[x+10*Math.cos(a),129,z+10*Math.sin(a)],[x+10*Math.cos(a),134,z+10*Math.sin(a)],.115);
 }
 for(let i=0;i<13;i++){
   const r=1.27-i*.085;
   band(178.5+2.4*i,2.4,r,r,i%2?bone:0xbe2735);
 }
 for(let y of [169,191,210]){
  sphere(red,x,y,z,.56,.56,.56,lit);
  flare(scene,x,y,z,4.2,red);
 }
 sign("CN   TOWER",x,3.1,z+16.1,10,1.3,"#182536","#ffdfc6");
}
function dome(){
 const x=-250,z=-53;
 drum(x,z,0,14,35,35,0x757779);
 drum(x,z,6,4.7,35.6,35.6,blue);
 drum(x,z,13,1.5,36,36,bone);
 for(let i=0;i<48;i++){
  let a=i*pi/24;
  box(0xada9a4,x+35.4*Math.sin(a),7,z+35.4*Math.cos(a),1,14,1.6,matte,[0,a,0]);
 }
 sphere(0xe6e5e2,x,14,z,72,34,69);
 for(let i=-2;i<=2;i++){
  let u=i*.32,r=Math.sqrt(1-u*u);
  for(let j=0;j<18;j++){
   const point=k=>[x+36*u,14+17.33*r*Math.sin(k*pi/18),z+34.9*r*Math.cos(k*pi/18)];
   beam(0x9ca7af,point(j),point(j+1),.44);
  }
 }
 sign("TORONTO   •   SKYDOME",x,8.6,z+36.4,23,2.4,"#122740","#fff7df");
}
function marina(){
 for(let x=-572;x<585;x+=99){
  box(0x695044,x,.34,40,2.7,.6,44);
  for(let z=23;z<62;z+=9){
   beam(iron,[x,0,z],[x,1.5,z],.25);
   for(let s of [-1,1]){
    if(rand()<.26)continue;
    let X=x+s*5,h=9+rand()*9;
    sphere(bone,X,.26,z,3.66,2.22,8.7);
    box(blue,X,1,z,2.76,.69,4.3);
    box(0xede4cd,X,1.45,z,2.92,.17,4.5);
    beam(bone,[X,1,z],[X,h,z],.105);
    beam(iron,[X,h,z],[X,1,z+4],.037);
    beam(iron,[X,h,z],[X,1,z-4],.037);
    beam(s>0?blue:0xb32b30,[X,2,z],[X,2,z+3.5],.31);
   }
  }
 }
 for(let i=0;i<125;i++){
  const x=rand()*2300-1150,z=410+rand()*170;
  sphere(0x37483c,x,0,z,98,9+rand()*24,62);
 }
 for(let i=0;i<5;i++){
  let x=-510+i*249,z=114+rand()*139;
  sphere(bone,x,.6,z,37,4,10);
  box(bone,x,3,z,29,5.5,8);
  for(let h of [2.7,4.8]){
   box(blue,x,h,z,29.4,1,8.1);
   for(let k=-14;k<=14;k+=2)box(bone,x+k,h,z,.12,1,8.18);
  }
  box(0xc33533,x-8,6,z,3,4,3);
  box(iron,x-8,8,z,3.2,.7,3.2);
 }
}
export function waterfront(scene,tree,faces){
 needle(scene);dome();marina();
 for(let x=-550;x<=-350;x+=100){
  for(let z of [-29,-68])for(let i=-30;i<=30;i+=15)tree(x+i,z,6+rand()*5);
  for(let s of [-1,1])box(0x8c8882,x+s*25,.22,-50,3,.14,68);
 }
 // The north and west horizons are continuous city silhouettes.
 for(let i=0;i<138;i++){
  const x=i<86?rand()*1860-930:(i%2?1:-1)*(650+rand()*220),
    z=i<86?-680-rand()*245:-rand()*685,
    h=15+rand()**2*126;
  box(0x647981,x,h/2,z,23+rand()*34,h,26+rand()*28,faces[0]);
 }
 for(let x=-610;x<612;x+=4){
  box(iron,x,.62,17.65,.105,1.26,.105);
  for(let y of [.4,.73,1.16])box(y>1?0x976449:iron,x+2,y,17.65,4,.082,.09);
  box(0x8c8173,x+2,.065,13.7,3.98,.13,8.5);
  box(0xb1a18a,x+2,.08,9.45,3.98,.17,.34);
 }
 for(let x=-588;x<600;x+=32){
  const z=11;
  beam(iron,[x,0,z],[x,7,z],.136);
  beam(iron,[x,5.8,z],[x,6.99,z-2.25],.082);
  beam(iron,[x,7,z],[x,7,z-3.25],.12);
  box(0xffdfab,x,6.91,z-3,.45,.1,1.25,lit);
  flare(scene,x,6.82,z-3,3.4,0xffb059);
  box(0x613f33,x+6,.55,15,3,.18,.61);
  box(0x613f33,x+6,.91,15.3,3,.52,.1);
  for(let s of [-1,1])box(iron,x+6+s,.3,15,.11,.6,.55);
 }
 for(let x=-500;x<=500;x+=200){
  beam(iron,[x-10,0,-10],[x-10,6,-10],.15);
  sign("Queens Quay W",x-10,5.43,-8.85,3.4,.68,"#114878","white",-pi/2);
  beam(iron,[x-10,5.43,-10],[x-10,5.43,-7.2],.13);
 }
}
