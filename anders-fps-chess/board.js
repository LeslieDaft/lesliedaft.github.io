import {$,clamp,lerp,imgs,sprite,loaded} from './data.js';
import {moves,coord} from './rules.js';
const el=$('#grid'),ctx=el.getContext('2d'),under=document.createElement('canvas');
let w,h,u,dpr,pick,scene,prev,hover=-1,cursor=-1,selected=-1,options=[],anim=null;
const project=(x,y)=>[w/2+(x-4)*u*(1+.018*(y-4)),h/2+u*(.815*(y-4)+.0073*(y-4)**2-.09)];
const point=i=>project(i%8+.5,(i>>3)+.5);
function path(g,x,y,a,b,add=0){
 g.beginPath();for(let [m,n] of [[x,y],[a,y],[a,b],[x,b]]){let [X,Y]=project(m,n);g.lineTo(X,Y+add)}g.closePath();
}
function wash(g,a,b,c,d,...colors){
 const f=g.createLinearGradient(a,b,c,d);colors.forEach((k,i)=>f.addColorStop(i/(colors.length-1),k));return f;
}
function plate(){
 const g=under.getContext('2d');
 g.setTransform(dpr,0,0,dpr,0,0);
 function frame(m,c,s,line,extra=0){
  path(g,-m,-m,8+m,8+m,extra);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=line;g.stroke()}
 }
 g.shadowColor='#000c';g.shadowOffsetY=15;g.shadowBlur=40;
 frame(.325,'#090e18',null,0,u*.13);
 g.shadowBlur=g.shadowOffsetY=0;
 const brass=wash(g,0,h,w,0,'#654328','#b28a52','#ffdb94','#7d542c','#d9ac66','#ffdf9b','#754723');
 frame(.318,'#111721',brass,u*.014,u*.108);
 frame(.318,'#2f3945','#060b13',u*.023,u*.064);
 frame(.318,wash(g,0,h*.25,w,h*.7,'#1b202c','#49505b','#161f2d','#28323f','#191e28'),brass,u*.034);
 frame(.273,null,'#f7cd8f69',u*.011);
 frame(.052,'#1f170e',brass,u*.028);
 for(let i=0;i<64;i++){
  const x=i%8,y=i>>3,[X,Y]=point(i),ivory=(x+y)%2===0;
  path(g,x,y,x+1,y+1);
  g.fillStyle=ivory?wash(g,X-u/2,Y-u/2,X+u/2,Y+u/2,'#e5e3d9','#c8c8be','#b3b3ae'):wash(g,X-u/2,Y-u/2,X+u/2,Y+u/2,'#566472','#3b4959','#303e4f');g.fill();g.lineWidth=u*.011;g.strokeStyle='#0c1520c0';g.stroke();
  path(g,x+.018,y+.018,x+.982,y+.982);g.strokeStyle=ivory?'#fff8':'#b6ccd34a';g.lineWidth=.7;g.stroke()
 }
 // Fine stone grain is baked once per resize.
 let image=g.getImageData(0,0,under.width,under.height),a=image.data;
 for(let i=0;i<a.length;i+=4)if(a[i+3]){
  let r=(i>>2),x=r%under.width,y=r/under.width|0;
  let vein=Math.sin(x*.013+Math.sin(y*.021)+Math.sin(x*.053+y*.035)*.25+Math.cos(y*.08)*.11+y*.025);
  const grain=(Math.random()-.5)*14+vein*3+(Math.abs(vein)>.998?6:0);
  for(let n=0;n<3;n++)a[i+n]+=grain;
 }
 g.putImageData(image,0,0);
 frame(.01,wash(g,w*.42,0,w*.56,h,'#fff3c824','#fffefe05','#01081520'));
 g.textAlign='center';g.textBaseline='middle';g.font=Math.max(10,u*.165)+'px Barlow';g.fillStyle='#ffdc99';
 for(let i=0;i<8;i++){
  g.fillText('ABCDEFGH'[i],...project(i+.5,8.17));g.fillText(8-i,...project(-.166,i+.5));
  g.fillText('ABCDEFGH'[i],...project(i+.5,-.16));g.fillText(8-i,...project(8.166,i+.5))
 }
 for(const x of [-.16,8.16])for(const y of [-.16,8.16]){
  g.save();g.translate(...project(x,y));g.rotate(Math.PI/4);g.fillStyle=brass;g.fillRect(-u*.05,-u*.05,u*.10,u*.10);g.restore();
 }
}
export function resizeBoard(){
 if(!scene)return;
 let ratio=innerWidth/innerHeight;
 w=Math.min(innerWidth*(ratio>1.47?.611:.994),innerHeight*(innerHeight<=540?1.03:1.056));
 h=w*.806;u=w/9.51;dpr=Math.min(2,devicePixelRatio||1);
 el.style.width=w+'px';el.style.height=h+'px';under.width=el.width=Math.round(w*dpr);under.height=el.height=Math.round(h*dpr);plate();draw();
}
export function boardState(state,last,choose){
 scene=state;prev=last;pick=choose;selected=hover=cursor=-1;options=[];anim=null;
 if(!w||w<10)resizeBoard();draw()
}
export function getSelected(){return selected}
export function select(i){
 selected=i;options=i<0?[]:moves(scene,i);draw();return options
}
export function animate(m,won,duration,cb){
 const start=performance.now(),a={m,won,v:0};anim=a;selected=hover=cursor=-1;options=[];
 function step(t){
  if(anim!==a)return;
  a.v=clamp((t-start)/duration,0,1);draw();if(a.v<1)requestAnimationFrame(step);else{anim=null;cb()}
 }
 requestAnimationFrame(step)
}
export function draw(){
 if(!scene||!w||$('#board').hidden)return;
 const g=ctx;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.drawImage(under,0,0,w,h);
 const mark=(i,c,s,l=.037,inset=.024)=>{
  let x=i%8,y=i>>3;
  path(g,x+inset,y+inset,x+1-inset,y+1-inset);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=u*l;g.stroke()}
 };
 if(prev){mark(prev.from,'#ffb43369');mark(prev.to,'#ffb633a1','#ffca67',.022)}
 if(hover>=0&&scene.turn==='w')mark(hover,'#fff7ce27','#fff8cda6',.025);
 if(cursor>=0)mark(cursor,null,'#fff',.04);
 if(selected>=0)mark(selected,'#ffb22d99','#ffb01b',.051);
 for(const {to:i,capture} of options){
  let [x,y]=point(i);
  if(capture!==null)mark(i,'#f84c2e8c','#ff5434',.057);
  else{mark(i,hover===i?'#ffba44a8':'#ffba442b','#fdc55c',.031);g.beginPath();g.arc(x,y,u*.114,0,7);g.fillStyle='#ffac28';g.fill();g.lineWidth=Math.max(1,u*.026);g.strokeStyle='#412d18';g.stroke()}
 }
 const order=[];
 for(let i=0;i<64;i++){
  let p=scene.board[i];if(!p)continue;
  let [x,y]=point(i),lift=0,opacity=1;
  if(anim){
   const {m,v,won}=anim,smooth=v*v*(3-2*v);
   if(i===m.from&&won){const [a,b]=point(m.to);x=lerp(x,a,smooth);y=lerp(y,b,smooth);lift=u*Math.sin(Math.PI*v)*(p.toLowerCase()==='n'?.51:.23)}
   if((i===m.capture&&won)||(i===m.from&&!won)){opacity=1-v;lift=u*v*.4}
  }
  if(selected===i)lift=u*.092;
  let size=u*1.18*(.928+.018*(i>>3));
  order.push({x,y,p,size,lift,opacity,i});
  g.save();g.translate(x+size*.035,y+size*.04);g.scale(1,.68);
  let shadow=g.createRadialGradient(0,0,0,0,0,size*.44);shadow.addColorStop(0,'#000c');shadow.addColorStop(.58,'#0007');shadow.addColorStop(1,'#0000');g.fillStyle=shadow;g.fillRect(-size*.46,-size*.46,size*.92,size*.92);g.restore()
 }
 order.sort((a,b)=>(a.y-a.lift*.25)-(b.y-b.lift*.25));
 for(let {x,y,p,size,lift,opacity,i} of order){
  let img=imgs[sprite(p)];if(!loaded(img))continue;
  g.save();g.globalAlpha=opacity;g.translate(x,y-lift);if(p.toLowerCase()==='n'&&i%8<4)g.scale(-1,1);
  if(i===selected){g.shadowColor='#ffb22d';g.shadowBlur=u*.17}
  g.drawImage(img,-size/2,-size*450/384,size,size*1.5);g.restore()
 }
}
// Let a player grab a tall piece by its crown even when the head
// projects past the tile. A marked destination always has priority.
const masks=new Map();
function opaque(name,x,y){
 if(!masks.has(name)){
  const im=imgs[name];if(!loaded(im))return false;
  const m=document.createElement('canvas');m.width=96;m.height=144;
  const ctx=m.getContext('2d');ctx.drawImage(im,0,0,96,144);
  masks.set(name,ctx.getImageData(0,0,96,144).data);
 }
 return masks.get(name)[4*((y|0)*96+(x|0))+3]>90
}
function square(e){
 const b=el.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;
 let tile=-1;
 for(let i=0;i<64;i++){
  let x=i%8,y=i>>3;path(ctx,x,y,x+1,y+1);
  if(ctx.isPointInPath(px*dpr,py*dpr)){tile=i;break}
 }
 if(options.some(m=>m.to===tile))return tile;
 for(let i=63;i>=0;i--){
  let p=scene.board[i];if(!p)continue;
  const [x,y]=point(i),sz=u*1.18*(.928+.018*(i>>3));
  let X=(px-x)*96/sz,Y=(py-y+(selected===i?u*.092:0))*96/sz+112.5;
  if(p.toLowerCase()==='n'&&i%8<4)X*=-1;
  if(Math.abs(X)<48&&Y>=0&&Y<144&&opaque(sprite(p),48+X,Y))return i;
 }
 return tile
}
el.onpointermove=e=>{
 if(!scene||anim||e.pointerType==='touch')return;
 let i=square(e);if(i===hover)return;hover=i;cursor=-1;
 el.style.cursor=(scene.turn==='w'&&i>=0&&(/[A-Z]/.test(scene.board[i])||options.some(m=>m.to===i)))?'pointer':'default';draw()
};
el.onpointerleave=()=>{hover=-1;draw()};
el.onclick=e=>{if(!anim&&scene)pick(square(e))};
el.onkeydown=e=>{
 if(!scene||anim)return;
 if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(cursor>=0?cursor:52);return}
 if(e.key.startsWith('Arrow')){
  e.preventDefault();if(cursor<0)cursor=52;
  else cursor=clamp((cursor>>3)+(e.key==='ArrowDown')-(e.key==='ArrowUp'),0,7)*8+clamp((cursor%8)+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),0,7);draw()
 }
};
