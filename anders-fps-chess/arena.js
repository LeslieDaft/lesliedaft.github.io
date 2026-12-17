import {$,weapons,imgs,loaded,clamp,lerp} from './data.js';
import {sound} from './audio.js';
import {camera,drawWorld,move,obstructed,cover,halo,heights} from './world.js';
const cv=$('#fps'),g=cv.getContext('2d',{alpha:false,willReadFrequently:true});
const touch=()=>matchMedia('(pointer:coarse)').matches;
const PI=Math.PI,range=(n=1)=>(Math.random()-.5)*2*n,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),nonneg=n=>Math.max(0,n);
const muzzles={P:[.577,.643],N:[.556,.625],B:[.561,.644],R:[.553,.578],Q:[.568,.637],K:[.574,.626]};
const boxW={P:182,N:245,B:202,R:218,Q:219,K:222};
let w=1,h=1,s=null,last=0,frameId=0,keys={},stick=[0,0],locked=false;
const now=()=>s&&!s.paused&&!s.end;
export function resizeArena(){
 w=innerWidth;h=innerHeight;
 const d=Math.min(devicePixelRatio,Math.sqrt((s?.budget||1850000)/(w*h)),1.8);
 cv.width=w*d;cv.height=h*d;g.setTransform(d,0,0,d,0,0);
 if(s)paint()
}
function actor(type,z){
 const def=weapons[type],height={P:2.16,N:2.55,B:2.66,R:2.34,Q:2.71,K:2.84}[type];
 return {type,z,def,x:0,y:0,vy:0,height,hp:def.hp,max:def.hp,ammo:def.clip,bob:0,walk:0,yaw:0,look:0,cd:0,reload:0}
}
export function begin(type,enemy,options,finished,pauseMenu){
 stop();
 s={p:actor(type,-6.75),e:actor(enemy,6.75),options,finished,pauseMenu,t:-2.35,count:3,zoom:1,fire:false,ads:false,kick:0,hit:0,hurt:0,flash:0,enemyFlash:0,charge:0,damage:0,dash:0,dashCD:0,strafe:Math.random()>.5?-1:1,phase:1.38,burst:0,delay:1.28,bullets:[],sparks:[],mx:0,my:0,tracking:false,dead:0,paused:false};
 // Vary the opening position so the first volley requires a fresh aim.
 s.e.x=range(1.5);
 if(Math.abs(s.e.x)<.68)s.e.x=s.strafe*.68;
 s.e.z+=range(1.3);s.strafe=-Math.sign(s.e.x);
 s.phase=1.05+Math.random()*.78;
 s.delay=[1.48,1.12,.81][options.difficulty];
 s.budget=1850000;
 resizeArena();resume()
}
function release(){
 if(document.pointerLockElement===cv)document.exitPointerLock?.();
 locked=false;keys={};stick=[0,0];$('#stick i').style.transform='';
 if(s)s.fire=s.ads=false
}
export function hold(){
 if(!now())return;
 s.paused=true;cancelAnimationFrame(frameId);release();s.pauseMenu()
}
export function resume(){
 if(!s)return;
 s.paused=false;s.elapsed=s.frames=0;cv.focus({preventScroll:true});s.mx=s.my=0;s.tracking=false;
 if(!touch()&&cv.requestPointerLock)try{cv.requestPointerLock()?.catch(()=>{})}catch{}
 last=performance.now();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(tick)
}
export function stop(){cancelAnimationFrame(frameId);s=null;release()}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===cv){
  if(!now()){release();return}
  locked=true;s.mx=s.my=0;s.tracking=false
 }else if(locked){locked=false;if(now())hold()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&now())hold()});
window.addEventListener('blur',()=>{if(now())hold()});
function look(dx,dy,m=1){
 const k=.00212*m*s.options.sensitivity/s.zoom;
 s.p.yaw+=dx*k;s.p.look=clamp(s.p.look-dy*k,-.66,.56)
}
function trigger(){
 s.fire=true;
 if(s.t>=0)s.queued=.115
}
function pointer(e){
 if(!now()||e.pointerType==='touch'||locked)return;
 s.tracking=true;s.mx=e.clientX-w*.5;s.my=e.clientY-h*.5
}
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{
 if(!now()||e.pointerType==='touch')return;
 pointer(e);if(e.button===0)trigger();if(e.button===2)s.ads=true
};
window.addEventListener('pointerup',e=>{if(s&&e.pointerType!=='touch'){if(e.button===0)s.fire=false;if(e.button===2)s.ads=false}});
document.addEventListener('mousemove',e=>{
 if(!now()||touch())return;
 if(locked){if(Math.abs(e.movementX)<500&&Math.abs(e.movementY)<500)look(e.movementX,e.movementY)}
 else if(e.target===cv)pointer(e)
});
window.addEventListener('keydown',e=>{
 if(!now())return;
 const key=e.code;
 if(!['KeyW','KeyA','KeyS','KeyD','KeyR','KeyF','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyZ'].includes(key))return;
 e.preventDefault();keys[key]=true;
 if(key.startsWith('Arrow')){s.tracking=false;s.mx=s.my=0}
 if(!e.repeat){
  if(key==='KeyF'&&s.t>=0)s.queued=.115;
  if(key==='KeyR')reload();
  if(key==='Space')jump();
  if(key.startsWith('Shift'))dash()
 }
});
window.addEventListener('keyup',e=>{keys[e.code]=false});
function controls(el,start,drag,up){
 let id=null,lastX,lastY;
 el.addEventListener('pointerdown',e=>{
  if(!now()||id!==null||e.pointerType!=='touch')return;
  e.preventDefault();el.setPointerCapture(e.pointerId);id=e.pointerId;lastX=e.clientX;lastY=e.clientY;start?.(e)
 });
 el.addEventListener('pointermove',e=>{
  if(now()&&id===e.pointerId){drag?.(e,e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}
 });
 el.addEventListener('lostpointercapture',e=>{if(id===e.pointerId){id=null;if(s)up?.()}})
}
function joystick(e){
 let b=$('#stick').getBoundingClientRect(),r=b.width*.37;
 let x=e.clientX-b.x-b.width*.5,y=e.clientY-b.y-b.height*.5,k=Math.max(r,Math.hypot(x,y));
 stick=[x/k,-y/k];$('#stick i').style.transform='translate('+x/k*r+'px,'+y/k*r+'px)'
}
const swipe=(e,x,y)=>look(x,y,2.4);
controls(cv,null,swipe);controls($('#stick'),joystick,joystick,()=>{stick=[0,0];$('#stick i').style.transform=''});
controls($('#fire'),trigger,swipe,()=>s.fire=false);controls($('#aim'),()=>s.ads=!s.ads);
controls($('#reload'),reload);controls($('#jump'),jump);controls($('#dash'),dash);
function jump(){if(s.t>=0&&s.p.y===0){s.p.vy=6.95;sound('jump')}}
function dash(){if(s.t>=0&&s.dashCD<=0){s.dash=.145;s.dashCD=2.4;sound('dash')}}
function reload(){
 let p=s.p;if(p.reload||p.ammo===p.def.clip||s.t<0)return;
 p.reload=p.def.reload;sound('reload',p.type)
}
function sparks(x,y,z,n=6){
 for(let j=0;j<n;j++)s.sparks.push({x,y,z,vx:range(3.5),vy:1+range(3.25),vz:range(3.5),life:.18+Math.random()*.23})
}
function shoot(){
 const {p,e}=s,a=p.def,c=camera(s,w,h);
 if(p.cd||p.reload||!p.ammo)return;
 s.queued=0;p.ammo--;p.cd=a.rate;s.flash=.069;s.kick=Math.min(1.35,s.kick+Math.min(1,a.dmg/32+(p.type==='N'?.78:.24)));
 sound('shot',p.type);
 const [x,y,d]=c.project(e.x,e.y,e.z);
 const scale=c.f/d,top=y-e.height*scale,width=e.height*boxW[e.type]/heights[e.type]*scale;
 let total=0,critical=false;
 if(d>.1&&!obstructed(p,e)){
  for(let shot=0;shot<(p.type==='N'?10:1);shot++){
   const spread=(a.spread+(p.walk*.003))*(s.ads?.68:1);
   const X=w*.5+s.mx+c.f*range(spread),Y=h*.5+s.my+c.f*range(spread);
   const part=(Y-top)/(scale*e.height);
   const assist=touch()?1.25:1;
   if(Math.abs(X-x)<width*(part>.36&&part<.74?.43:.51)*assist+3&&part>-.04&&part<1.03){
    const crit=part<.32;critical=critical||crit;total+=Math.round(a.dmg*(crit?1.58:1))
   }
  }
 }
 if(total){
  e.hp=nonneg(e.hp-total);s.hit=.17;s.damage=total;s.critical=critical;
  sparks(e.x,e.height*.6,e.z,9);
  sound(e.hp?'hit':'kill')
 }else{
  let x=p.x,z=p.z;
  for(let i=0;i<105;i++){
   x+=.25*(c.sin+s.mx/c.f*c.cos);z+=.25*(c.cos-s.mx/c.f*c.sin);
   let y=c.eye+.25*i*(p.look-s.my/c.f);
   if(Math.abs(x)>10||Math.abs(z)>10||y<0||cover.some(([a,b,r,H])=>Math.abs(a-x)<r&&Math.abs(b-z)<r&&y<H)){if(y<2.8)sparks(x,y,z,4);break}
  }
 }
 if(!p.ammo)reload()
}
function enemyShot(){
 const {p,e,options:{difficulty:k}}=s;
 const d=dist(p,e),speed=[11,15,19][k]*(e.type==='B'?1.45:1),duration=d/speed;
 const err=[1.24,.74,.41][k]*clamp(d/11,.59,1.3);
 let mult={P:.89,N:.39,B:.63,R:.84,Q:.87,K:.63}[e.type];
 const n=e.type==='N'?6:1;
 s.enemyFlash=.086;sound('enemy',e.type);
 for(let i=0;i<n;i++){
  let y=e.height*.56,spread=err+(n===1?0:d*.11);
  s.bullets.push({x:e.x,y,z:e.z,vx:(p.x+range(spread)-e.x)/duration,vy:(1.12+p.y*.61+range(spread*.84)-y)/duration,vz:(p.z+range(spread)-e.z)/duration,dmg:Math.round(e.def.dmg*mult*[.72,.98,1.18][k])})
 }
}
function bot(dt){
 const {e,p,options:{difficulty:k}}=s;
 const d=dist(e,p),dx=(p.x-e.x)/d,dz=(p.z-e.z)/d;
 s.phase-=dt;
 if(s.phase<=0){s.strafe*=-1;s.phase=.9+Math.random()*1.5}
 let clear=!obstructed(e,p,.06);
 let target={P:8.25,N:3.25,B:12,R:9,Q:6.5,K:7.75}[e.type];
 let fwd=clamp((d-target)*.37,-.72,.84),right=s.strafe*Math.sin(Math.min(1,Math.max(0,s.t-.3))*1.57)*.69;
 let a=dx*fwd+dz*right,b=dz*fwd-dx*right;
 if(!clear){
  // Choose a visible tangent corner, biasing toward a clear shot from the next position.
  let best=1e5;
  for(let [x,z,r] of cover)for(let i of [-1,1])for(let j of [-1,1]){
   let goal={x:x+i*(r+.86),z:z+j*(r+.86)},distance=dist(e,goal);
   if(distance<.28||obstructed(e,goal,.61))continue;
   let score=distance+dist(goal,p)+(obstructed(goal,p,.2)?6:0);
   if(score<best){best=score;a=(goal.x-e.x)/distance;b=(goal.z-e.z)/distance}
  }
 }
 let speed=dt*[1.9,2.76,3.55][k]*(e.def.speed/5.2)*(touch()?.83:1);
 const x=e.x,z=e.z;move(e,a*speed,b*speed,.62,p);
 if(Math.hypot(x-e.x,z-e.z)<.1*speed&&s.phase>.4)s.phase=.18;
 if(e.type==='N'&&s.t>1&&Math.sin(s.t*1.78)>.93&&!e.y)e.vy=4;
 e.y=nonneg(e.y+dt*e.vy);e.vy=e.y?e.vy-14*dt:0;
 if(!clear){s.delay=Math.max(s.delay,.25);s.charge=0;return}
 s.delay-=dt;s.charge=s.burst===0?clamp(1-s.delay/.55,0,1):0;
 if(s.delay<=0){
  if(!s.burst)s.burst={P:3,N:1,B:1,R:5,Q:5,K:1}[e.type];
  enemyShot();s.burst--;
  s.delay=s.burst?e.def.rate*1.26:([1.34,.99,.69][k]+e.def.rate*.86)
 }
}
function update(dt){
 const {p,e}=s;
 s.t+=dt;
 for(const key of ['kick','flash','hit','hurt','enemyFlash','dash','dashCD'])s[key]=nonneg(s[key]-dt*(key==='kick'?5.7:1));
 const key=k=>keys[k]?1:0;
 s.zoom=lerp(s.zoom,(s.ads||key('KeyZ'))&&!p.reload?p.def.zoom:1,Math.min(1,dt*14));
 if(s.t<0){if(Math.ceil(-s.t)!==s.count){s.count=Math.ceil(-s.t);sound('count')}return}
 if(s.count){s.count=0;sound('go')}
 const dx=key('ArrowRight')-key('ArrowLeft'),dy=key('ArrowUp')-key('ArrowDown');
 const edgeTurn=(n,size)=>Math.sign(n)*nonneg(Math.abs(n)/size-.34)*13.5;
 p.yaw+=dt*(dx*1.57+(s.tracking?edgeTurn(s.mx,w)*s.options.sensitivity:0))/s.zoom;
 p.look=clamp(p.look+dt*(dy*.84-(s.tracking?edgeTurn(s.my,h)*.42:0))/s.zoom,-.65,.56);
 let a=key('KeyD')-key('KeyA')+stick[0],b=key('KeyW')-key('KeyS')+stick[1];
 if(!a&&!b&&s.dash)b=1;
 let k=Math.hypot(a,b),v=(p.def.speed+(s.dash?13:0))*(s.zoom>1.1?.71:1)*dt/Math.max(1,k);
 move(p,(a*Math.cos(p.yaw)+b*Math.sin(p.yaw))*v,(b*Math.cos(p.yaw)-a*Math.sin(p.yaw))*v,.43,e);
 p.walk=lerp(p.walk,k?1:0,Math.min(dt*9,1));p.bob+=dt*10*p.walk;
 p.y=nonneg(p.y+p.vy*dt);p.vy=p.y?p.vy-dt*17:0;
 p.cd=nonneg(p.cd-dt);if(p.reload){p.reload=nonneg(p.reload-dt);if(!p.reload){p.ammo=p.def.clip;sound('ready')}}
 if(s.fire||s.queued>0||key('KeyF'))shoot();
 s.queued=nonneg((s.queued||0)-dt);
 if(e.hp)bot(dt);
 s.bullets=s.bullets.filter(o=>{
  const before={x:o.x,z:o.z};o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;
  if(obstructed(before,o)||o.y<0||Math.max(Math.abs(o.x),Math.abs(o.z))>10){sparks(o.x,o.y,o.z,3);return false}
  if(e.hp&&dist(o,p)<.52&&o.y>p.y&&o.y<p.y+1.92&&!s.dash){p.hp=nonneg(p.hp-o.dmg);s.hurt=.33;sound('hurt');return false}
  return true
 });
 s.sparks=s.sparks.filter(b=>{b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=dt*8;b.life-=dt;return b.life>0&&b.y>0});
 if(!e.hp||!p.hp||s.t>=35){
  const won=p.hp/p.max>e.hp/e.max||(p.hp/p.max===e.hp/e.max&&s.options.defending);
  s.end={won,time:s.t,timeout:s.t>=35,hp:p.hp};s.ads=false;release()
 }
}
function paint(){
 const {p,e}=s,c=camera(s,w,h),X=w/2+s.mx,Y=h/2+s.my;
 drawWorld(g,s,c);
 const shadow=g.createRadialGradient(w/2,h/2,h*.24,w/2,h/2,Math.hypot(w,h)*.53);
 shadow.addColorStop(0,'#07101a00');shadow.addColorStop(1,s.hurt?'rgba(200,22,9,'+(.39+s.hurt)+')':'#030b1775');g.fillStyle=shadow;g.fillRect(0,0,w,h);
 const scoped=p.type==='B'&&s.zoom>1.65;
 if(!scoped){
  const gun=imgs['g'+p.type],gw=Math.max(w,Math.min(1.778*h,1.85*w))*1.06,gh=Math.min(gw/1.778,h*1.08);
  let dip=p.reload?Math.sin(p.reload/p.def.reload*PI):0;
  let x=(w-gw)/2+gh*(Math.sin(p.bob)*.012*p.walk-.06*(s.zoom-1)+dip*.05);
  let y=h-gh+gh*(.057+Math.sin(p.bob*2)*.008*p.walk-.022*s.kick+.29*dip+.03*(s.zoom-1));
  if(s.flash){
   const a=x+muzzles[p.type][0]*gw,b=y+muzzles[p.type][1]*gh;
   g.save();g.globalCompositeOperation='lighter';halo(g,a,b,gh*.192,'#ff9d28bb');
   g.strokeStyle='#ffa333';g.lineWidth=1.3;g.beginPath();g.moveTo(a,b);g.lineTo(X+range(2),Y+range(2));g.stroke();
   for(let i=0;i<7;i++){
    let t=i*6.28/7;g.lineWidth=range(2)+3;g.beginPath();g.moveTo(a,b);g.lineTo(a+Math.cos(t)*range(gh*.14),b+Math.sin(t)*range(gh*.12));g.stroke()
   }g.restore()
  }
  if(loaded(gun)){
   g.save();g.translate(x+.73*gw,y+.86*gh);g.rotate(s.kick*.036-dip*.26);
   g.drawImage(gun,-.73*gw,-.86*gh,gw,gh);g.restore()
  }
 }else{
  let r=Math.min(w,h)*.39;
  g.fillStyle='#02040ad9';g.beginPath();g.rect(0,0,w,h);g.arc(X,Y,r,0,PI*2,true);g.fill('evenodd');
  g.strokeStyle='#030609';g.lineWidth=2;g.beginPath();g.moveTo(X-r,Y);g.lineTo(X+r,Y);g.moveTo(X,Y-r);g.lineTo(X,Y+r);g.stroke();
  g.lineWidth=8;g.beginPath();g.arc(X,Y,r,0,7);g.stroke()
 }
 const ui=clamp(Math.min(w/1220,h/695),.72,1.66),size=n=>Math.max(13,n*ui);
 function text(t,x,y,n,color='#fff',align='center'){
  g.textAlign=align;g.font=size(n)+'px Barlow';g.textBaseline='middle';g.fillStyle=color;g.shadowColor='#000c';g.shadowBlur=2;g.fillText(t,x,y);g.shadowBlur=0
 }
 let [ex,ey,d]=c.project(e.x,e.height*.52,e.z);
 if(d<0||ex<0||ex>w||ey<0||ey>h){
  let t=Math.atan2((ey-h/2)*Math.sign(d),(ex-w/2)*Math.sign(d)),r=Math.min(w,h)*.26;
  g.save();g.translate(w/2,h/2);g.rotate(t);g.fillStyle='#ff7647';g.strokeStyle='#381813';g.beginPath();g.moveTo(r+12,0);g.lineTo(r-7,-10);g.lineTo(r-3,0);g.lineTo(r-7,10);g.closePath();g.fill();g.stroke();g.restore()
 }
 g.save();g.translate(X,Y);g.shadowColor='black';g.shadowBlur=3;
 let spread=5+s.kick*6+(p.type==='N'?13:0);
 if(!scoped)for(let i=0;i<4;i++){g.rotate(PI*.5);g.fillStyle='#fff';g.fillRect(spread,-1,9*ui,2)}
 g.fillStyle=scoped?'#ff592b':'white';g.fillRect(-1.6,-1.6,3.2,3.2);
 if(s.hit){
  g.rotate(PI*.25);for(let i=0;i<4;i++){g.rotate(PI*.5);g.fillStyle=s.critical?'#ffb83f':'#fff';g.fillRect(7,-1,12,2)}
 }
 g.restore();if(s.hit)text((s.critical?'CRIT  ':'')+s.damage,X+37,Y-30,22,s.critical?'#ffd064':'#fff');
 let a=clamp(h*.038,14,55),b=h-a,bw=Math.min(w*.33,250*ui),top=clamp(h*.054,20,67);
 const shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#040b18c4');shade.addColorStop(.18,'#07101b00');shade.addColorStop(.77,'#07101b00');shade.addColorStop(1,'#030812da');g.fillStyle=shade;g.fillRect(0,0,w,h);
 g.fillStyle='#101826cf';g.fillRect(a,b-9*ui,bw,10*ui);g.fillStyle=p.hp/p.max<.32?'#ff5f45':'#ffb03d';g.fillRect(a,b-9*ui,bw*p.hp/p.max,10*ui);
 text(p.hp+' HP',a,b-33*ui,35,'#fff','left');text(p.def.name.toUpperCase(),a,b-63*ui,20,'#ffc05a','left');
 text(p.ammo+' / '+p.def.clip,w-a,b-21*ui,39,'#fff','right');text(p.def.gun.toUpperCase(),w-a,b-54*ui,20,'#ffbe59','right');
 if(w>550)text('DASH  '+(s.dashCD?s.dashCD.toFixed(1)+'s':'READY'),w*.5,b-14*ui,18,s.dashCD?'#dae1ec':'#ffce80');
 if(p.reload){text('RELOADING',w*.5,h*.64,21);g.fillStyle='#121b2d';g.fillRect(w/2-55,h*.64+16,110,4);g.fillStyle='#ffaf38';g.fillRect(w/2-55,h*.64+16,110*(1-p.reload/p.def.reload),4)}
 text('BLACK '+e.def.name.toUpperCase(),a,top,22,'#fff','left');
 g.fillStyle='#070f19';g.fillRect(a,top+17*ui,bw,7*ui);g.fillStyle='#ff6845';g.fillRect(a,top+17*ui,bw*e.hp/e.max,7*ui);
 text('0:'+String(Math.ceil(nonneg(35-Math.max(0,s.t)))).padStart(2,'0'),w/2,top+5,32,s.t>25?'#ff7144':'white');
 if(s.t<.4&&!s.end){
  text(s.t<0?Math.ceil(-s.t):'FIGHT',w/2,h*.307,61,'#ffb943');
  if(s.t<0&&!touch())text(locked?'MOVE MOUSE TO AIM':'AIM WITH CURSOR   /   MOVE TO EDGE TO TURN',w/2,h*.741,19);
 }
 if(s.end){g.fillStyle='#050c1555';g.fillRect(0,0,w,h);text(s.end.won?'DUEL WON':'DUEL LOST',w/2,h*.4,64,s.end.won?'#ffbd4e':'#ff7144')}
}
function tick(t){
 if(!s||s.paused)return;
 let dt=clamp((t-last)/1000,.001,.18);last=t;
 s.elapsed+=dt;s.frames++;
 if(s.elapsed>1.25){
  if(s.frames/s.elapsed<32&&cv.width*cv.height>640000){
   s.budget=Math.max(590000,cv.width*cv.height*.65);
   resizeArena()
  }
  s.frames=0;s.elapsed=0
 }
 if(!s.end){
  while(dt>0&&!s.end){let d=Math.min(.014,dt);update(d);dt-=d}
 }else if((s.dead+=dt)>.78){const fn=s.finished,result=s.end;stop();fn(result);return}
 paint();frameId=requestAnimationFrame(tick)
}
