export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const roads = [],blocks=[], obstacles=[]
for(let z of [-600,-500,-400,-300,-200,-100,0,600,700,800]) roads.push([-400,z,400,z])
for(let x=-400;x<=400;x+=100){
 roads.push([x,-600,x,0],[x,600,x,800])
 if(x<400)for(let z=-600;z<0;z+=100) {
 const park=(x===-400&&z===-100)||(x===200&&z===-600)||(x===-200&&z===-300)
 blocks.push({x:x+50,z:z+50,park})
 if(!park)obstacles.push([x+50,z+50,35,35])
 }
}
for(let x of [0,400])roads.push([x,0,x,600])
export function land(x,z,r=0){
 return Math.abs(x)<=414-r&&((z>=-614+r&&z<=14-r)||(z>=586+r&&z<=814-r)||(z>=0&&z<=600&&Math.min(Math.abs(x),Math.abs(x-400))<=10-r))
}
export function clear(x,z,r){
 if(!land(x,z,r))return false
 return !obstacles.some(([a,b,w,h])=>Math.abs(a-x)<w+r&&Math.abs(b-z)<h+r)
}
export const jobs=[
 {name:'Last ferry',tip:'Reach the waterfront',limit:90,route:[[3,20],[200,0],[400,-100],[400,-400],[300,-500],[0,-500],[-200,-400],[-300,-200],[-300,0]]},
 {name:'Cold storage',tip:'Collect the case on foot',limit:105,route:[[-313,-35],[-300,-200],[-100,-300],[200,-300],[400,-200],[400,100],[400,600],[200,700],[0,700]]},
 {name:'Northbound',tip:'Beat the clock back to the park',limit:120,route:[[0,580],[0,0],[-200,-100],[-400,-200],[-400,-500],[-200,-600],[100,-600],[300,-400],[400,0],[400,600],[0,700]]}
]
export function create(){
 return {car:{x:2.45,z:487,a:0,v:0,steer:0,slip:0},person:{x:0,z:0,a:0},foot:false,job:0,stage:0,clock:0,phase:'ready',boost:1,damage:0,cash:0,notice:'',duration:0,impact:0,elapsed:0,
 traffic:Array.from({length:40},(_,i)=>{
 const axis=i%2,dir=i%4<2?1:-1,lane=(axis?i%7-6:i%9-4)*100,along=(i*137)%570-585
 return {axis,dir,lane,along,v:8+i%8,x:axis?along:lane+dir*2.5,z:axis?lane+dir*2.5:along,a:axis?dir*Math.PI/2:dir<0?Math.PI:0}
 })}
}
export const target=s=>{const [x,z]=jobs[s.job].route[s.stage];return {x,z}}
export function tell(s,m,t=2){s.notice=m;s.duration=t}
export function interact(s){
 const c=s.car,p=s.person
 if(s.foot){
 if(dist(p,c)>3.8)return tell(s,'Move closer to the coupe')
 s.foot=false
 }else{
 if(Math.abs(c.v)>3)return tell(s,'Stop to step out')
 for(const d of [-1.7,1.7,-2.8,2.8]){
 let x=c.x+d*Math.cos(c.a),z=c.z+d*Math.sin(c.a)
 if(clear(x,z,.38)){Object.assign(p,{x,z,a:c.a});s.foot=true;c.v=c.slip=0;return}}
 tell(s,'Door blocked')
 }
}
export function recover(s){
 let c=s.car
 let best=Infinity,next
 for(const [x,z,X,Z] of roads){
 let point={x:clamp(c.x,x,X),z:clamp(c.z,z,Z)}
 if(dist(c,point)<best){best=dist(c,point);next={...point,a:X===x?(Math.cos(c.a)>=0?0:Math.PI):(Math.sin(c.a)>=0?Math.PI/2:-Math.PI/2)}}}
 Object.assign(c,next,{v:0,steer:0,slip:0});s.foot=false
 if(s.phase==='running')s.clock-=4
 tell(s,s.phase==='running'?'Recovered   −4 s':'Back on the road')
}
export function restart(s){
 const {cash,job}=s
 Object.assign(s,create(),{cash,job})
 if(job===1)Object.assign(s.car,{x:-303,z:-28})
 if(job===2)Object.assign(s.car,{x:2.5,z:699})
}
function move(o,dx,dz,r){
 let hit=false
 if(clear(o.x+dx,o.z,r))o.x+=dx;else hit=true
 if(clear(o.x,o.z+dz,r))o.z+=dz;else hit=true
 return hit
}
function crash(s,speed){
 if(s.impact>0)return
 s.car.v*=-.24;s.car.slip=0;s.impact=.38
 s.damage=Math.min(100,s.damage+Math.max(0,speed-5)*.59)
}
export function step(s,k,dt,yaw){
 let c=s.car,p=s.person
 s.elapsed+=dt;s.duration-=dt;s.impact=Math.max(0,s.impact-dt)
 const turn=+!!k.right-+!!k.left,gas=+!!k.up-+!!k.down
 s.boosting=!s.foot&&k.shift&&gas>0&&s.boost>.005
 if(s.foot){
 p.run=k.shift;p.moving=!!(turn||gas)
 if(p.moving){
 let a=yaw+Math.atan2(turn,gas),v=(k.shift?7:2.2)*dt
 p.a+=angle(a-p.a)*Math.min(1,dt*13)
 move(p,v*Math.sin(a),-v*Math.cos(a),.36)
 }
 }else{
 const speed=Math.abs(c.v)
 c.steer+=(turn-c.steer)*dt*7.8
 c.v+=dt*(gas*(gas*c.v<0?24:gas<0?8:13)+(s.boosting?16:0)-c.v*(.05+.005*speed))
 c.v=Math.sign(c.v)*Math.max(0,Math.abs(c.v)-dt*(k.brake?15:gas?.3:2.9))
 c.v=clamp(c.v,-12,65)
 s.boost=clamp(s.boost+dt*(s.boosting?-.32:k.shift?0:.085),0,1)
 let spin=c.steer*Math.sign(c.v)*Math.min(speed*.21,2.3/(1+speed*.033))*(k.brake?1.85:1)
 c.a+=spin*dt
 c.slip+=(-spin*c.v-c.slip*(k.brake?2.8:9))*dt
 const dx=(Math.sin(c.a)*c.v+Math.cos(c.a)*c.slip)*dt,dz=(-Math.cos(c.a)*c.v+Math.sin(c.a)*c.slip)*dt
 if(move(c,dx,dz,1.32))crash(s,speed)
 }
 for(const t of s.traffic){
 let before=t.along
 t.along+=(t.axis?1:-1)*t.v*t.dir*dt
 let lo=t.axis?-405:-605,hi=t.axis?405:[0,400].includes(t.lane)?805:5
 if(t.along>hi)t.along=lo
 if(t.along<lo)t.along=hi
 if(t.axis)t.x=t.along;else t.z=t.along
 if(dist(c,t)<3.4){
 t.along=before
 if(!s.foot&&Math.abs(c.v)>2&&((t.x-c.x)*Math.sin(c.a)-(t.z-c.z)*Math.cos(c.a))*c.v>0)crash(s,Math.abs(c.v)+5)
 }
 }
 if(s.phase==='failed'||s.phase==='won')return
 const job=jobs[s.job],g=target(s),pickup=s.job===1&&!s.stage
 if(s.phase==='running'){
 s.clock-=dt
 if(s.clock<=0||s.damage>=100){s.phase='failed';s.clock=Math.max(s.clock,0);return}
 }
 if(pickup?(!s.foot||dist(p,g)>3.5):(s.foot||dist(c,g)>12))return
 if(!s.stage){s.phase='running';s.clock=job.limit;s.damage=0}
 if(s.stage===job.route.length-1){
 s.phase='won';s.reward=Math.round((1250+25*s.clock)*(1-.005*s.damage));s.cash+=s.reward
 }else{
 s.stage++
 tell(s,pickup?'Case secured  /  Return to the coupe':s.stage===1?'On the clock':'+  Checkpoint',1.15)
 }
}
