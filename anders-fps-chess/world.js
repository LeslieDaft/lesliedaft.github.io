// The arena uses perspective projection and near-plane clipping. The simulation
// and renderer share the same world-space colliders, including the central pylons.
import {imgs,loaded,clamp} from './data.js';
export const cover=[
 [-4,4,1.14,2.92],[4,-4,1.14,2.92],[-4,-4,1.14,2.92],[4,4,1.14,2.92],
 [-6.9,0,.93,2.5],[6.9,0,.93,2.5]
];
export const edge=10;
export const heights={P:260,N:353,B:380,R:308,Q:402,K:438};
const tau=Math.PI*2;
export function obstructed(a,b,r=0){
 const dx=b.x-a.x,dz=b.z-a.z;
 for(let [x,z,s] of cover){
  s+=r;
  const x0=(x-s-a.x)/(dx||.00001),x1=(x+s-a.x)/(dx||.00001),z0=(z-s-a.z)/(dz||.00001),z1=(z+s-a.z)/(dz||.00001);
  if(Math.max(0,Math.min(x0,x1),Math.min(z0,z1))<Math.min(1,Math.max(x0,x1),Math.max(z0,z1)))return true
 }
 return false
}
export function move(p,x,z,r,other){
 function can(X,Z){
  return (X-other.x)**2+(Z-other.z)**2>3.65&&!cover.some(([a,b,s])=>Math.abs(a-X)<s+r&&Math.abs(b-Z)<s+r)
 }
 let X=clamp(p.x+x,-edge+r,edge-r),Z=clamp(p.z+z,-edge+r,edge-r);
 if(can(X,p.z))p.x=X;if(can(p.x,Z))p.z=Z
}
export function camera(s,w,h){
 const p=s.p,cos=Math.cos(p.yaw),sin=Math.sin(p.yaw),f=Math.min(w*1.12,Math.max(h*.91,w*.565))*s.zoom;
 const cx=w/2,cy=h/2+f*(p.look+s.kick*.013),eye=1.22+p.y+Math.sin(p.bob*2)*.036*p.walk;
 function view(x,y,z){const X=x-p.x,Z=z-p.z;return [X*cos-Z*sin,eye-y,Z*cos+X*sin]}
 function screen(a){return [cx+f*a[0]/a[2],cy+f*a[1]/a[2],a[2]]}
 const project=(x,y,z)=>screen(view(x,y,z));
 return {w,h,p,cos,sin,f,cx,cy,eye,view,screen,project}
}
export function halo(g,x,y,r,color,center='#fff6ca'){
 const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,center);q.addColorStop(.23,color);q.addColorStop(1,'#ff7b0000');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)
}
export function drawWorld(g,s,c){
 const {w,h,p,f,cx,cy,view,screen,project}=c,near=.2,foe=s.e;
 const sky=imgs.sky;
 g.fillStyle='#23384b';g.fillRect(0,0,w,h);
 if(loaded(sky)){
  const sw=Math.max(f*3,h*2.35),sh=sw*sky.height/sky.width;
  const start=cx-((p.yaw/Math.PI+.5)%2)*sw;
  for(let j=-4;j<=4;j++){
   const x=start+j*sw;if(x>w||x+sw<0)continue;
   g.save();g.translate(x,Math.min(cy-f*.03,sh*.445));if(j%2){g.translate(sw,0);g.scale(-1,1)}g.drawImage(sky,0,-sh*.446,sw+1,sh);g.restore()
  }
 }
 function poly(points,color,outline,lw=1){
  const world=points.map(t=>view(...t));let a=world[world.length-1],D=[],min=Infinity,max=-Infinity,top=Infinity,bottom=-Infinity;
  for(const b of world){
   if((a[2]<near)!==(b[2]<near)){
    let t=(near-a[2])/(b[2]-a[2]);D.push(screen([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),near]))
   }
   if(b[2]>=near)D.push(screen(b));a=b
  }
  if(D.length<3)return;
  for(let [x,y] of D){min=Math.min(min,x);max=Math.max(max,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  if(min>w||max<0||top>h||bottom<0)return;
  g.beginPath();for(let [x,y] of D)g.lineTo(x,y);g.closePath();
  if(color){g.fillStyle=color;g.fill()}
  if(outline){g.strokeStyle=outline;g.lineWidth=lw;g.stroke()}
 }
 function ground(x,z,r,b,color,stroke,lw){poly([[x,0,z],[r,0,z],[r,0,b],[x,0,b]],color,stroke,lw)}
 ground(-10.3,-10.3,10.3,10.3,'#27313e');
 const pale=['#b5b0a7','#c2bcb1','#b3b3ab','#bab9b4','#b2b1ad'],dark=['#455465','#414e5e','#3c4a57','#4b5867','#4a5662'];
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){
  const x=i*2-10,z=j*2-10;
  const [X,_,Z]=view(x+1,0,z+1);if(Z<-1.5||Math.abs(X)-1.5>(Z+1.5)*cx/f)continue;
  let t=(i+j)%2===0;
  ground(x+.014,z+.014,x+1.986,z+1.986,(t?pale:dark)[(i*7+j*13+i*j)%5],'#111a2566');
  ground(x+.05,z+.05,x+1.95,z+1.95,null,t?'#fff7e460':'#b4c9dc55')
 }
 function circle(x,z,r,col,stroke,n=32,y=0,lw=1){
  const pts=[];for(let i=0;i<n;i++)pts.push([x+r*Math.cos(tau*i/n),y,z+r*Math.sin(tau*i/n)]);poly(pts,col,stroke,lw)
 }
 for(let r of [1.76,2.03,2.12])circle(0,0,r,'#131c2707','#c9a769',56,0,1.6);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,x=Math.cos(a)*1.9,z=Math.sin(a)*1.9;
  poly([[x-.09,0,z],[x,0,z-.09],[x+.09,0,z],[x,0,z+.09]],'#f5ca7a')
 }
 for(let i of [-1,1]){
  ground(i*9.52,-10,i*9.65,10,'#b89762');ground(-10,i*9.52,10,i*9.65,'#b89762')
 }
 for(let [x,z,r] of cover){
  ground(x-r-.12,z-r-.12,x+r+.12,z+r+.12,'#101d29a3');
  poly([[x-r,0,z+r],[x-1.75-r,0,z+r-.9],[x-1.75-r,0,z-r-1.1],[x+r-1.75,0,z-r-1.1],[x+r,0,z-r],[x+r,0,z+r]],'#10192653')
 }
 const fade=g.createLinearGradient(0,cy,0,cy+f*.67);fade.addColorStop(0,'#e1ebef66');fade.addColorStop(.3,'#3142571f');fade.addColorStop(1,'#08142772');ground(-10.2,-10.2,10.2,10.2,fade);
 const queue=[];
 function item(x,z,fn,bias=0){
  const [v,,d]=view(x,0,z);if(d<-2||Math.abs(v)-2>(d+2)*cx/f)return;
  queue.push([Math.hypot(x-p.x,z-p.z)+bias,fn])
 }
 const stone=['#354253','#526172','#2a3544','#424f61','#778490'],iron=['#202835','#354454','#151d29','#2f3e52','#657481'],gold=['#966334','#d2944b','#a2713a','#83603d','#ffcf88'],glow=['#ff9c31','#ffb53c','#e37922','#ed852d','#ffcb70'];
 function box(x,z,r,a,y,Y,pal,outline='#0c1724ae'){
  const sides=[[x-r,z+a,x+r,z+a,p.z>z+a],[x+r,z-a,x-r,z-a,p.z<z-a],[x-r,z-a,x-r,z+a,p.x<x-r],[x+r,z+a,x+r,z-a,p.x>x+r]];
  for(let k=0;k<4;k++){let [X,Z,X2,Z2,vis]=sides[k];if(!vis)continue;
   let ink=pal[k];
   const D=view((X+X2)/2,0,(Z+Z2)/2)[2];
   if(D>.1&&Y-y>.14){
    const grad=g.createLinearGradient(0,cy+f*(c.eye-Y)/D,0,cy+f*(c.eye-y)/D);
    grad.addColorStop(0,pal===iron?'#161f2c':pal[4]);grad.addColorStop(.08,pal[k]);
    grad.addColorStop(.72,pal[k]);grad.addColorStop(1,pal===iron?'#0a111b':'#192231');
    ink=grad
   }
   poly([[X,y,Z],[X2,y,Z2],[X2,Y,Z2],[X,Y,Z]],ink,outline,.85)}
  if(c.eye>Y)poly([[x-r,Y,z-a],[x+r,Y,z-a],[x+r,Y,z+a],[x-r,Y,z+a]],pal[4],outline)
 }
 function torch(x,z,y){
  let [X,Y,d]=project(x,y,z);if(d<.2||X<-100||X>w+100)return;let k=f/d;
  const t=s.t*11+x*15+z;
  g.save();g.globalCompositeOperation='lighter';halo(g,X,Y,.75*k,'#fc6a145e','#ffac49ce');
  for(let i=0;i<4;i++){
   let a=X+Math.cos(t+i*2)*k*.085,u=.12*k;
   g.fillStyle=['#ff641a9c','#ffb229a1','#ffe8a4ce','#fffacd'][i];g.beginPath();g.moveTo(a-u,Y+.11*k);g.quadraticCurveTo(a-u,Y-.15*k,a+Math.sin(t*2+i)*k*.13,Y-(.57-.105*i+.14*Math.cos(t+i))*k);g.lineTo(a+u,Y+.09*k);g.fill()
  }
  g.restore()
 }
 for(let i of [-1,1])for(let j=-9;j<=9;j+=2){
  function wall(x,z,r,a){
   item(x,z,()=>{box(x,z,r,a,0,.47,stone);box(x,z,r+.04,a+.04,.47,.58,iron);
    if((j+1)%4===0){box(x,z,r*.57,a*.57,.58,1.14,stone);box(x,z,r*.65,a*.65,1.14,1.22,iron)}
    if(Math.abs(j)===5){box(x,z,.32,.32,.57,1.64,iron);box(x,z,.37,.37,1.5,1.59,gold);box(x,z,.4,.4,1.64,1.79,stone);torch(x,z,1.92)}
   },1)
  }
  wall(i*10.31,j,.32,1);wall(j,i*10.31,1,.32)
 }
 for(let [x,z,r,H] of cover)item(x,z,()=>{
  box(x,z,r,r,0,.24,iron);box(x,z,r*.975,r*.975,.24,.32,gold);
  box(x,z,r*.935,r*.935,.32,.63,stone);box(x,z,r*.9,r*.9,.63,H-.61,iron);
  box(x,z,r*.94,r*.94,H-.61,H-.42,stone);box(x,z,r*.96,r*.96,H-.42,H-.36,glow);box(x,z,r,r,H-.36,H-.08,iron);
  box(x,z,r*.91,r*.91,H-.08,H,stone);
  for(let i of [-1,1])for(let j of [-1,1]){
   let a=x+i*r*.86,b=z+j*r*.86;
   if((p.x-a)*i>0||(p.z-b)*j>0)box(a,b,.094,.094,.62,H-.61,stone)
  }
  for(let [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if((p.x-x)*i+(p.z-z)*j<r*.9)continue;
   const q=(d,y)=>[x+r*(.905*i+d*j),y,z+r*(.905*j+d*i)];
   const y=H*.49;
   for(const sign of [-1,1]){
    const lo=sign*.62,hi=sign*.65;
    poly([q(lo,.65),q(hi,.65),q(hi,H-.62),q(lo,H-.62)],'#121c27aa');
    for(const b of [.81,H-.82])poly([q(lo-.038,b),q(lo,b+.055),q(lo+.038,b),q(lo,b-.055)],'#ae9267')
   }
   poly([q(0,y+.67),q(.48,y),q(0,y-.67),q(-.48,y)],'#0a132044','#e5e4c426',1.2);
   poly([q(0,y+.57),q(.4,y),q(0,y-.57),q(-.4,y)],'#1c2736','#997047',2);
   poly([q(-.23,y+.16),q(-.11,y+.02),q(0,y+.23),q(.11,y+.02),q(.23,y+.16),q(.155,y-.1),q(-.155,y-.1)],'#e7a954');
   poly([q(-.15,y-.15),q(.15,y-.15),q(.14,y-.19),q(-.14,y-.19)],'#e7a954')
  }
 });
 const visible=!obstructed(p,foe);
 item(foe.x,foe.z,()=>{
  const [x,y,d]=project(foe.x,foe.y,foe.z);if(d<.12)return;
  const sc=f/d,sz=foe.height*384/heights[foe.type]*sc;
  circle(foe.x,foe.z,.94,'#08101a66',null);circle(foe.x,foe.z,.76,'#11101bbb','#ff7333',24,0,2);
  const img=imgs['f'+foe.type];g.save();
  if(loaded(img)){
   if(s.hit>.105)g.globalAlpha=.76;
   g.drawImage(img,x-sz/2,y-sz*450/384,sz,sz*1.5);
  }
  g.restore();
  const Y=y-sc*foe.height*.56;
  if(s.charge>0||s.enemyFlash>0){
   g.save();g.globalCompositeOperation='lighter';halo(g,x,Y,sc*(s.enemyFlash>0?1.2:.5*s.charge+.01),'#ff48158c');g.restore()
  }
  if(visible&&!s.end){
   const py=y-sc*foe.height-h*.035,bw=clamp(sc*1.25,45,h*.16);
   g.fillStyle='#121621';g.fillRect(x-bw/2-2,py-2,bw+4,9);g.fillStyle='#ff5937';g.fillRect(x-bw/2,py,bw*foe.hp/foe.max,5);
   g.beginPath();g.moveTo(x-5,py+9);g.lineTo(x+5,py+9);g.lineTo(x,py+14);g.fill()
  }
 });
 for(let b of s.bullets)item(b.x,b.z,()=>{
  const [x,y,d]=project(b.x,b.y,b.z);if(d<.19)return;
  let [tx,ty]=project(b.x-b.vx*.04,b.y-b.vy*.04,b.z-b.vz*.04);
  g.save();g.globalCompositeOperation='lighter';g.strokeStyle='#ff632b';g.lineWidth=clamp(.065*f/d,1,12);
  g.beginPath();g.moveTo(x,y);g.lineTo(tx,ty);g.stroke();halo(g,x,y,clamp(.27*f/d,4,105),'#ff5a19cc');g.restore()
 });
 for(let b of s.sparks)item(b.x,b.z,()=>{
  const [x,y,d]=project(b.x,b.y,b.z);if(d<.2)return;
  g.fillStyle=b.life>.15?'#fff0b0':'#ff8835';g.fillRect(x,y,.04*f/d,.075*f/d)
 });
 queue.sort((a,b)=>b[0]-a[0]);for(let t of queue)t[1]();
}
