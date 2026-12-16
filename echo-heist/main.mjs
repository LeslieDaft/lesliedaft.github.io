import {Scene,OrthographicCamera,WebGLRenderer,PCFSoftShadowMap,Color,FogExp2,Group,SphereGeometry,BoxGeometry,CylinderGeometry,Mesh,MeshStandardMaterial,HemisphereLight,DirectionalLight,MeshBasicMaterial,OctahedronGeometry,Vector3,RingGeometry,PointLight,Quaternion,DoubleSide,TorusGeometry,CanvasTexture,SRGBColorSpace,PlaneGeometry,InstancedMesh,BufferGeometry,Float32BufferAttribute,AdditiveBlending,Line,LineDashedMaterial} from "../after-bell/vendor/three.module.js";
const $=id=>document.getElementById(id),S=new Scene(),C=new OrthographicCamera(-10,10,7,-7,.1,80),R=new WebGLRenderer({antialias:true}),pi=Math.PI,{sin,cos,max,min}=Math
$('stage').append(R.domElement);R.setPixelRatio(min(devicePixelRatio,1.6));R.shadowMap.enabled=true;R.shadowMap.type=PCFSoftShadowMap
S.background=new Color(0x304845);S.fog=new FogExp2(0x624448,.035)
let gold=0xe8a447,ink=0x292634,boot=0x392d32,amber=0xffaf09,aqua=0x57ffff
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,...v){return put(p,new Group(),...v)}
let sphere=new SphereGeometry(1,16,11),cube=new BoxGeometry(),drum=new CylinderGeometry(1,1,1,28)
function shape(p,g,c,x,y,z,w,h,d){let m=put(p,new Mesh(g,new MeshStandardMaterial({color:c,roughness:c==gold?.26:.78,metalness:c==gold?.46:0})),x,y,z);m.scale.set(w,h,d);m.castShadow=m.receiveShadow=true;if(c==aqua||c==amber)m.material.emissive.set(c).multiplyScalar(.38);return m}
const ball=(p,...v)=>shape(p,sphere,...v),box=(p,...v)=>shape(p,cube,...v),disc=(p,c,x,y,z,r,h)=>shape(p,drum,c,x,y,z,r,h,r)
S.add(new HemisphereLight(0xffeee6,0xe5a999,1.55))
let key=put(S,new DirectionalLight(0xffe2bb,2.3),4,7,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004
put(S,new DirectionalLight(0xffcc84,3),-3,4,-4)
let root=group(S),body=group(root),head=group(body,0,.91,0)
ball(body,ink,0,.33,0,.355,.47,.31)
ball(head,ink,-.045,.08,0,.593,.556,.59)
ball(head,ink,-.31,.24,0,.39,.31,.49)
ball(head,0x55465b,.26,.055,0,.36,.47,.53)
ball(head,0x100f18,.315,.04,0,.344,.417,.49)
let legs=[],arms=[],eyes=[]
for(let s of [-1,1]){
let e=ball(head,0xffecad,.615,.046,s*.204,.063,.137,.083);e.rotation.x=s*.26;e.material.emissive.set(0xffd689);eyes.push(e)
let l=group(root,0,0,s*.155),k=group(l,0,-.31,0),f=group(k,0,-.3,0)
ball(l,ink,0,-.13,0,.147,.24,.139);ball(k,ink,0,-.12,0,.125,.21,.12)
ball(f,boot,.053,0,0,.198,.139,.15);ball(f,0x211e26,.053,-.066,0,.2,.082,.153);disc(k,boot,0,-.196,0,.139,.09)
legs.push({l,k,f})
let a=group(body,0,.485,s*.31),b=group(a,0,-.295,0),hand=group(b,0,-.268,0)
ball(a,ink,0,-.12,0,.131,.228,.134);ball(b,boot,0,-.126,0,.123,.18,.122);ball(hand,ink,0,0,0,.134,.15,.131);ball(hand,ink,.097,.046,0,.068,.083,.07)
arms.push({a,b,hand})}
disc(body,boot,0,.16,0,.343,.123);box(body,gold,.337,.16,0,.041,.105,.143)
box(body,0x865433,-.105,.16,.338,.24,.198,.104);box(body,gold,-.105,.17,.401,.055,.052,.018)
for(let j=0;j<2;j++)ball(body,amber,0,.626+j*.085,0,.439,.139,.435).rotation.x=j?.15:-.13
let tails=[]
for(let s of [-1,1]){let p=group(body,-.29,.665,s*.13),arr=[];for(let i=0;i<10;i++){p=group(p,i?-.1:0,0,0);ball(p,i===8?0xffe594:amber,-.05,0,0,.101,.043,.121-i*.004);arr.push(p)}tails.push(arr)}
for(let side of [-1,1])ball(body,ink,0,.48,side*.304,.191,.198,.205)
ball(body,boot,-.255,.32,0,.164,.248,.224)
// Tactile seams, scarf knot, contrasting cuff and boot details.
ball(body,amber,-.38,.64,0,.147,.121,.18)
for(let j=0;j<2;j++){
 disc(arms[j].b,0xb77536,0,-.173,0,.122,.041)
 disc(legs[j].k,0x895636,0,-.167,0,.139,.033)
}
head.scale.setScalar(.72);let ghost=root.clone(),src=[],dst=[];S.add(ghost);root.traverse(o=>src.push(o));ghost.traverse(o=>{dst.push(o);if(o.isMesh){
 let base=o.material.color.getHex(),mask=base===0x100f18,eye=base===0xffecad,clothing=base===amber||base===0xffe594
 let c=mask?0x042439:eye?0xe3ffff:clothing?0x79fff7:base===ink?0x16c8dc:0x0383a1
 o.material=new MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:eye?1.3:mask?.12:.43,roughness:.62,transparent:true,opacity:mask||eye?.96:clothing?.89:.67})
 o.castShadow=false;o.receiveShadow=false
}})
let gem=shape(S,new OctahedronGeometry(),0xf90042,0,0,0,.29,.32,.29);gem.material.emissive.set(0x79001a)
let pad=disc(S,aqua,0,.025,0,.58,.05),plinth=group(S,1.12,0,0)
disc(plinth,0x254644,0,.48,0,.35,.96);disc(plinth,gold,0,.97,0,.39,.07)
let lever=group(plinth,0,1,0);disc(lever,gold,0,.19,0,.035,.38);ball(lever,0xd82142,0,.38,0,.1,.1,.1)
let crate=box(S,0x456d62,1,.5,0,1,1,1);for(let y of [-.44,.44])box(crate,gold,0,y,0,1.02,.05,1.02)
let spark=Array.from({length:24},()=>ball(S,aqua,0,0,0,.03,.03,.03))
const V=Vector3,world=o=>o.getWorldPosition(new V()),mix=(a,b,v)=>a+(b-a)*v
const knob=lever.children[1],solids=src.filter(o=>o.isMesh&&!tails.some(arr=>arr.includes(o.parent)))
function bottom(parts=solids){
 root.updateMatrixWorld(true)
 let low=Infinity
 for(let m of parts){
 let e=m.matrixWorld.elements,a=e[1],b=e[5],c=e[9]
 let r=m.geometry===sphere?Math.hypot(a,b,c):m.geometry===drum?Math.hypot(a,c)+Math.abs(b)/2:(Math.abs(a)+Math.abs(b)+Math.abs(c))/2
 low=Math.min(low,e[13]-r)}
 return low
}
function solve(first,second,dx,dy,L,M,sign){
 let d=Math.hypot(dx,dy),ang=sign*Math.acos(Math.max(-1,Math.min(1,(d*d-L*L-M*M)/(2*L*M))))
 first.rotation.set(0,0,Math.atan2(dx,-dy)-Math.atan2(M*sin(ang),L+M*cos(ang)))
 second.rotation.set(0,0,ang)
}
function plant(j,X,Y){
 let {l,k,f}=legs[j]
 solve(l,k,X-root.position.x,Y+.148-root.position.y,.31,.3,-1)
 f.rotation.z=-l.rotation.z-k.rotation.z
}
function reach(j,X,Y,w=1){
 let {a,b,hand}=arms[j]
 let rx=a.rotation.x; a.rotation.x=0
 let p=world(a),g=world(hand)
 solve(a,b,mix(g.x,X,w)-p.x,mix(g.y,Y,w)-p.y,.295,.268,1)
 a.rotation.z-=body.rotation.z; a.rotation.x=rx*(1-w)
}
let variant=1
if($('size'))$('size').onclick=()=>{variant=(variant+1)%3;$('size').textContent=['Low','Medium','High'][variant]}
function adapt(i,t,jump){
 let ramp=(a,b)=>{let z=Math.min(1,Math.max(0,(t-a)/(b-a)));return z*z*(3-2*z)+.31*z*z*(1-z)*(1-z)*(6*z-3)},hold=(a,b,c,d)=>ramp(a,b)-ramp(c,d),arc=(a,b)=>Math.sin(pi*ramp(a,b)),p=root.position
 crate.scale.x=1;lever.position.z=.31;plinth.position.x=1.12

 head.position.set(0,.97,0)
 if(i===7||(i===6&&t>=.64)){
 let solo=i===7,hit=solo?.34:.8,peak=hit+(solo?.115:.066),blend=solo?1:ramp(.64,hit)
 let v=min(1,max(0,(t-hit)/(peak-hit)))
 let sink=(1-(1-v)**2)*(1-ramp(peak,solo?.83:1))
 let air=solo?1.3*max(0,1-(t/hit)**2):1.25*jump
 let base=.731-.265*sink+.013*arc(peak,solo?.83:1)
 p.x=solo?0:mix(p.x,1.75,blend)
 p.y=mix(p.y,base+air,blend)
 body.rotation.z=mix(body.rotation.z,-.075-.49*sink+.075*ramp(peak,solo?.83:1),blend)
 head.rotation.z=mix(head.rotation.z,.28*sink,blend)
 for(let j=0;j<2;j++){
 let {l,k,f}=legs[j],{a,b}=arms[j]
 let prev=[l.rotation.z,k.rotation.z,f.rotation.z]
 plant(j,p.x+(j?.062:-.062),air)
 ;[l,k,f].forEach((o,n)=>o.rotation.z=mix(prev[n],o.rotation.z,blend))
 a.rotation.z=mix(a.rotation.z,.05+.88*sink+.72*(1-ramp(hit-.18,hit)),blend)
 b.rotation.z=mix(b.rotation.z,.38+.34*sink,blend)
 }
 }
 if(i===6&&t<.32){
 let load=hold(0,.122,.122,.2),release=ramp(.2,.32)
 body.rotation.z-=.39*load
 head.rotation.z+=.22*load
 for(let {a} of arms)a.rotation.z-=.49*load
 for(let {l,k,f} of legs){
 l.rotation.z+=.66*load;k.rotation.z-=1.32*load;f.rotation.z+=.66*load
 let offset=Math.atan2(.01*Math.sin(l.rotation.z),.61*Math.cos(l.rotation.z))*(1-release);l.rotation.z-=offset;f.rotation.z+=offset
 }
 p.x=mix(-1.75,p.x,release)
 p.y-=(bottom()-1.25*jump)*(1-release)
 }
 let shoulderCap=body.children.find(o=>o.position.z===.304);shoulderCap.position.y=.48
 if(i===8){
 let curl=hold(.01,.255,.71,.995),spin=ramp(.075,.925),side=hold(.12,.265,.51,.71)
 shoulderCap.position.y+=.11*side
 root.rotation.set(.67*side,0,-2*pi*spin)
 body.rotation.z=-1.03*curl
 head.position.set(.15*curl,.97-.34*curl,-.34*side)
 head.rotation.set(-.28*side,-.26*side,-.8*curl)
 for(let j=0;j<2;j++){
 let {a,b}=arms[j],{l,k,f}=legs[j],fold=hold(.035+j*.045,.32+j*.05,.65+j*.045,.965)
 a.rotation.set(j?-.46*side:.12*side,0,(j?.92:1.36)*curl+.38*arc(.04,.31))
 b.rotation.z=.42+(j?1.58:1.22)*curl
 l.rotation.z=.33+(j?1.47:1.77)*fold;k.rotation.z=-.66-1.85*fold;f.rotation.z=.33+.4*fold
 }
 p.x=-1.55+3.1*(.62*spin+.38*ramp(0,1))
 p.z=-.045*side
 }
 if(i===9){
 let low=hold(.005,.177,.858,1),travel=.72*(1-(1-t)**2)+.28*ramp(0,.86)
 let side=hold(.004,.174,.86,.995)
 root.rotation.set(-.91*side,.15*side,0)
 p.z=.29*side-.17*ramp(.18,.88)
 p.x=-1.68+2.94*travel;body.rotation.z=1.07*low;head.rotation.z=-.71*low;head.position.y-=.085*low
 head.rotation.x=.57*side;head.rotation.y=-.23*side
 for(let j=0;j<2;j++){
 let {l,k,f}=legs[j],{a,b}=arms[j]
 l.rotation.z=mix(.31,j?2.32:1.68,low);k.rotation.z=mix(-.62,j?-1.54:-.22,low);f.rotation.z=.31-low*(j?.35:.5)
 a.rotation.z=(j?.68:-2.56)*low;b.rotation.z=.38+.29*low}
 }
 if(i===25){
 let dip=hold(.06,.39,.48,.91),step=ramp(.105,.425),catchup=ramp(.405,.865)
 p.x=-.56+.32*step+.19*catchup+.34*ramp(.04,.92)+.09*dip
 p.y=.72-.36*dip-.075*arc(.405,.865)
 body.rotation.z=-1.12*dip+.12*arc(.72,1);head.rotation.z=.46*dip
 plant(0,-.65+.87*catchup,.19*arc(.405,.865));plant(1,-.46+.91*step,.23*arc(.105,.425))
 arms.forEach(({a,b},j)=>{a.rotation.z=(j?2.2:-.66)*dip;b.rotation.z=.45+.46*arc(.2,.63)})
 }
 if(i===16){
 p.y-=bottom();crate.position.x=p.x+1.3;for(let j=0;j<2;j++)reach(j,crate.position.x-.62,.86);return
 }
 if(i===15){
 let dist=[.84,1.02,1.21][variant],grip=hold(.01,.3,.73,.999),pull=ramp(.306,.725)
 plinth.position.x=dist
 let step=ramp(0,.26)
 p.set(.14+(dist-.784)*step,.704-.066*pull,0)
 body.rotation.z=-.43+.31*pull;head.rotation.z=.09
 plant(0,p.x-.18,0);plant(1,.285+(dist-.784)*ramp(0,.21),.09*arc(0,.21))
 p.y-=bottom()
 lever.rotation.z=.96*pull
 let g=world(knob)
 reach(1,g.x,g.y,grip)
 if(grip===1&&world(arms[1].hand).distanceTo(g)>.002){lever.rotation.z=0;reach(1,dist,1.38)}
 return
 }
 if(i===10||i===11){
 let climb=i===11,H=(climb?.89:.52)+variant*.14,W=climb?1.42:.54,E=climb?-.12:-W/2
 crate.scale.set(W,H,1);crate.position.set(E+W/2,H/2,0)
 let load=hold(.025,.16,.16,.35),up=ramp(.16,.52),cross=ramp(.32,.82),land=ramp(.57,.84),settle=arc(.78,.99)
 p.x=E-.79+.33*up+(climb?1.11:1.85)*cross
 p.y=.718-.207*load+(H-.718+(climb?.42:.49))*up+(climb?.298:.718-H-.49)*land-.134*settle
 body.rotation.z=-(climb?.79:1.02)*hold(.01,.22,.54,.87)
 head.rotation.z=-body.rotation.z*.5
 for(let j=0;j<2;j++){
 let {l,k,f}=legs[j],{a,b}=arms[j],fold=hold(.17,.41,.56+j*.055,.84)
 l.rotation.z=.34+fold*(j?1.28:.92)+.53*(load+settle)
 k.rotation.z=-.68-1.74*fold-1.06*(load+settle)
 f.rotation.z=-l.rotation.z-k.rotation.z
 a.rotation.z=.28+.73*arc(.06,.82);b.rotation.z=.4
 let stance=1-fold
 if(!climb){
 let lag=j?0:.077
 let trail=hold(.105,.26,.31+lag,.455+lag),tuck=hold(.19,.385+lag,.45+lag,.615+lag)
 let drive=hold(.31+lag,.514+lag,.55+lag,.801+lag)
 let recoil=arc(.74,.975)
 l.rotation.z=.34+.47*load-.82*trail+1.07*tuck+1.05*drive+.51*recoil
 k.rotation.z=-.68-.94*load-.5*trail-1.44*tuck-.25*arc(.325,.485)-(j?0:.21*arc(.393,.538))+.23*drive-.99*recoil
 f.rotation.z=-l.rotation.z-k.rotation.z-.62*trail+.29*drive
 a.rotation.z-=.72*arc(.52,.91)
 }
 l.rotation.z+=(j?.21:-.21)*stance;f.rotation.z=-l.rotation.z-k.rotation.z
 }
 if(t<.25)p.y-=bottom()*(1-ramp(.16,.25))
 if(t>.78)p.y+=((climb?H:0)-bottom())*ramp(.78,.84)
 if(climb){
 let contact=ramp(.42,.54)
 if(contact>0){
 let f=world(legs[1].f)
 plant(1,mix(f.x,.23,contact),mix(f.y-.148,H,contact))
 let stride=ramp(.56,.81),back=world(legs[0].f)
 plant(0,mix(back.x,.66,stride),mix(back.y-.148,H,stride)+.14*arc(.56,.81))
 }
 }
 let w=hold(.015,.255,.45,climb?.54:.62)
 if(w>0){
 let target=E+(climb?.15:.06),sy=H+.135,shoulder=world(arms[1].a)
 let dx=target-shoulder.x,dy=sy-shoulder.y,len=Math.hypot(dx,dy)
 if(len>.50){let k=(len<.56?(len-.50)**2/.12:len-.53)*w/len;p.x+=dx*k;p.y+=dy*k}
 p.y-=Math.min(0,bottom())
 for(let j=0;j<2;j++)reach(j,target,sy,w)
 }
 // landing
 if(!climb){
 let rise=ramp(.45,.56),fall=ramp(.59,.795)
 let swing=hold(.45,.565,.58,.775),turn=hold(.45,.565,.59,.775)
 root.rotation.set(-.52*swing,-.82*turn,0)
 p.z=.24*swing
 body.rotation.z+=.68*swing
 head.rotation.z-=.4*swing;head.rotation.y=.45*turn
 p.y+=.26*(rise-fall)+.025*swing
 if(t<.775&&t>.45){
 for(let j=0;j<2;j++){
 let {a,b}=arms[j]
 a.rotation.z-=.63*swing
 a.rotation.x+=.45*swing
 }
 }
 if(t>.66){
 let absorb=arc(.775,.988)
 p.x+=.21*ramp(.73,.99)
 p.y=mix(p.y,.697-.15*absorb,ramp(.665,.795))
 for(let j=0;j<2;j++){
 let foot=root.worldToLocal(world(legs[j].f)).add(p),w=j?ramp(.67,.795):ramp(.77,.929)
 plant(j,mix(foot.x,j?1.26:1.46,w),mix(foot.y-.148,0,w)+(j?0:.14*arc(.713,.929)))
 }
 p.y-=Math.min(0,bottom())
 }
 }
 if(climb&&t>=.43){p.y+=(H-bottom())*ramp(.45,.54);if(t>=.54)plant(1,.23,H);if(t>.81)plant(0,.66,H)}
 else if(!climb&&t>.84)p.y-=bottom()
 return
 }
 let floor=i===17?.05*pad.scale.y:0
 if(![6,7,24,27].includes(i))p.y+=floor-bottom()
 else p.y-=Math.min(0,bottom())
}

function pose(id,t){
 body.rotation.set(0,0,0)
let i=id,T=t*pi*2,u=sin(pi*t)**2,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),pulse=(a,b)=>ease((t-a)*7)*(1-ease((t-b)*7)),q=pulse(.07,.78),run=[1,2,3,13,16,20,22,23].includes(i),fast=[2,20,22,23].includes(i),phase=T*(fast?4:2)*(i==22?-1:1)
if(i==23)phase=8*pi*(t<.3?t:t<.7?.3:t-.4)
let x=0,y=.724+.016*sin(T),lean=0,turn=0,roll=0,arm=.04,bend=.38,knee=.56,stride=0,spread=0,tilt=0
if(run){stride=fast?.99:i==3?.48:.55;lean=fast?-.42:i==3?-.55:-.13;bend=fast?1.35:.68;knee=i==3?1.55:.65;y=(i==3?.567:.71)+(fast?.135:.036)*sin(phase)**2;arm=-bend*.49}
crate.visible=[10,11,16].includes(i);crate.position.set(0,.5,0);crate.scale.y=1
plinth.visible=[12,14,15].includes(i);lever.visible=i==15;
pad.visible=[17,18,19,21,23].includes(i);pad.position.x=i==19||i==21?1.04:0
let jump=4*cl((t-.2)/.6)*(1-cl((t-.2)/.6))
switch(i){
case 4:case 5:y-=.31*q;knee+=1.54*q;lean=-.48*q;turn=i==5?1.26*sin(T):0;arm=.6*q;break
case 6:case 10:case 11:x=(ease((t-.14)/.72)-.5)*(i==11?1.8:3.5);y+=1.25*jump-.18*(pulse(.01,.13)+pulse(.72,.84));knee+=1.17*jump;arm=2.1*jump-.7*q;lean=-.34*jump;spread=.43*jump;if(i==11){crate.position.x=.97;y+=ease((t-.5)/.3);x-=.23;arm=1.36*q}break
case 7:y+=1.3*(1-ease(t*3))-.29*pulse(.21,.44);knee+=1.6*pulse(.21,.44);lean=-.7*q;arm=1.4*(1-t);break
case 8:roll=-2*pi*ease((t-.13)/.74);x=2.9*(ease(t)-.5);knee+=1.9*q;lean=-.98*q;arm=1.1*q;y+=.5*q;break
case 9:x=3*(ease(t)-.5);lean=.85*q;y-=.49*q;knee-=.45*q;spread=1.48*q;arm=-1*q;break
case 12:case 14:lean=-.35*q;arm=1.04*q;bend=.38+.42*q;break
case 13:arm=1.05;bend=.92;lean=.09;break
case 15:lever.rotation.z=.93*ease((t-.32)*3);arm=1.48*q;bend=.34+1.2*pulse(.38,.7);lean=-.43*q+.56*pulse(.38,.7);break
case 16:x=-1.32+1.08*ease(t);crate.position.x=x+1.23;lean=-.47;arm=1.76;bend=.19;break
case 17:y-=.13*q;knee+=.86*q;arm=.46*q;pad.scale.y=1-.85*q;break
case 18:arm=.5*q;bend=2*q;tilt=-.34*q;break
case 19:case 21:x=-.85;arm=1.35*q;bend=.43*q;break
case 20:x=-.78;break
case 22:x=1.5-3*t;break
case 24:lean=.32*q;arm=2*q;y+=.39*u;turn=.67*sin(T);break
case 25:lean=-1.18*u;arm=1.6*u;y-=.31*u;knee+=1.32*u;spread=.93*u;break
case 26:arm=2.88*q;tilt=-.34*q;bend=.13;break
case 27:y+=.59*sin(T)**2;arm=2.75*sin(T)**2;spread=.58*u;turn=.42*sin(T);break}
root.position.set(x,y,0);root.rotation.set(0,0,roll);body.rotation.z=lean;head.rotation.set(0,turn,tilt-lean*.48+.04*sin(T))
eyes.forEach(e=>e.scale.y=.125*(1-.94*pulse(.37,.39)**4))
for(let j=0;j<2;j++){
let s=j*2-1,v=s*sin(phase),lift=run?max(0,s*cos(phase)):0,{l,k,f}=legs[j],{a,b}=arms[j]
k.rotation.z=-knee-lift*(fast?1.42:.74);l.rotation.z=-k.rotation.z*.5+stride*v+(i==9?spread:spread*s);f.rotation.z=-k.rotation.z-l.rotation.z-.61*lift
a.rotation.z=arm-lean*.36-([13,16].includes(i)?0:stride*v*.96);b.rotation.z=bend;a.rotation.x=-s*(.12+(i==27?.55*u:0));if([12,13,14,16].includes(i))a.rotation.x=s*.16
tails[j].forEach((o,n)=>{o.rotation.z=n?.055*sin(phase+n*.62+s):((fast?.07:.64)-lean+.17*sin(T+s));o.rotation.y=.055*sin(T+n*.5+s)})
}
adapt(i,t,jump);

}
const jobs=[
// title, plates, cabinets, ribbons (x,z,length,high), sentries (x,z,span,speed), bonus, par, wall
['The Jewel Box',[[-4,-2]],[[0,0,3,1],[3,2,1,2]],[],[],[6,3],17,0x40665d],
['The Glass House',[[-5,-3],[3,3]],[[-2,1,1,4],[2,-2,1,3]],[],[],[0,-3],18,0x465781],
['Midnight Museum',[[0,-3]],[[-4,0,3,1],[3,0,3,1]],[[-2,0,10,0]],[],[5,3],18,0x733747],
['The Reserve',[[-5,0],[1,3]],[[0,-2,2,1],[5,1,2,1]],[[3,0,10,1]],[],[-6,-3],19,0x295658],
['Night Express',[[-6,-3],[2,-3]],[[-3,0,1,6],[1,0,1,6],[5,0,1,5]],[],[[3,0,3,1.3]],[3,4],21,0x634438],
['Velvet Casino',[[-5,-3],[0,0],[5,3]],[[-3,-1,1,3],[3,1,1,3]],[[0,-3,3,0]],[[0,2.8,1.2,1.7]],[-1,-4],19,0x672553],
['The Mariner',[[-2,3],[1,-3]],[[0,0,3,1],[4,2,1,2]],[[-4,0,10,1],[3,0,10,0]],[[1,0,3,1.5]],[6,3],20,0x284e76],
['Cloudline',[[-5,-3],[0,3],[5,1]],[[-3,0,1,5],[2,0,1,5]],[[-1,0,10,0]],[[4,-1,2,1.6],[-5,0,2,1.4]],[0,-4],22,0x453e70],
['Zero Lab',[[-6,-3],[-1,2],[5,3]],[[-3,-2,1,3],[0,0,2,1],[3,2,1,3]],[[-2,0,10,1],[2,0,10,0]],[[4,-1,2,1.55]],[0,-3],22,0x215357],
['The Time Vault',[[-6,-3],[-1,3],[1,-3],[6,3]],[[-4,0,1,4],[0,0,1,5],[4,0,1,4]],[[-2,0,10,0],[2,0,10,1]],[[5,0,2,1.55],[-5,0,2,1.75]],[0,-4],24,0x633045]]
let records={},sound=true,ac,muted=false
try{records=JSON.parse(localStorage.echoArcadeV1||'{}')}catch{}
// Original 12-bar score. At 96 BPM a heist lasts exactly one chorus.
let audioRig, musicBus, beatZero=0, nextStep=0, musicAt=-1, lastFoot=-1, footSide=1
const sixteenth=60/96/4, pitch=n=>440*2**((n-69)/12)
function getAudio(){
 if(!sound||!ac||!ac.createGain||ac.state==='closed')return null
 if(audioRig?.context===ac)return audioRig
 const output=ac.createGain(), clicks=ac.createGain()
 output.gain.value=.85;output.connect(ac.destination);clicks.connect(output)
 const dust=ac.createBuffer(1,Math.ceil(ac.sampleRate*.68),ac.sampleRate)
 let samples=dust.getChannelData(0),seed=736
 for(let i=0;i<samples.length;i++){seed=(seed*16807)%2147483647;samples[i]=seed/1073741824-1}
 audioRig={context:ac,output,clicks,dust}
 return audioRig
}
function audioStop(){
 const rig=audioRig
 if(!rig)return
 if(musicBus){
  const bus=musicBus
  bus.gain.setTargetAtTime(.00001,ac.currentTime,.019)
  musicBus=null
 }
 if(!sound){
  rig.output.gain.setTargetAtTime(.00001,ac.currentTime,.009)
  audioRig=null
 }
 musicAt=-1;lastFoot=-1
}
// Each voice owns its envelope and schedules its own release on the audio clock.
function roomVoice(bus,at,hz,life,peak,kind='sine',finish=hz,rise=.006,pan=0){
 if(!bus||peak<=0)return
 let start=Math.max(at,ac.currentTime),end=start+life
 const src=kind==='dust'?ac.createBufferSource():ac.createOscillator(),amp=ac.createGain()
 let freq
 if(kind==='dust'){
  src.buffer=audioRig.dust
  const bp=ac.createBiquadFilter();bp.type='bandpass';bp.Q.value=.82;freq=bp.frequency
  src.connect(bp);bp.connect(amp)
 }else{
  src.type=kind;freq=src.frequency;src.connect(amp)
 }
 freq.setValueAtTime(hz,start)
 if(finish!==hz)freq.exponentialRampToValueAtTime(finish,end)
 amp.gain.setValueAtTime(0,start)
 amp.gain.linearRampToValueAtTime(peak,start+Math.min(life*.45,rise))
 amp.gain.exponentialRampToValueAtTime(.00001,end)
 if(pan&&ac.createStereoPanner){
  let p=ac.createStereoPanner();p.pan.value=pan;amp.connect(p);p.connect(bus)
 }else amp.connect(bus)
 src.start(start);src.stop(end+.008)
}
function tone(n,d=.14,vol=.045,delay=0){
 const r=getAudio();if(r)roomVoice(r.clicks,ac.currentTime+delay,n,d,vol)
}
function chord(...ns){ns.forEach((n,i)=>tone(n,.61,.055,i*.085))}
function fx(name){
 const r=getAudio();if(!r)return
 let now=ac.currentTime
 const soundAt=(f,to,d,v,type='sine',lag=0,rise=.006,pan=0)=>roomVoice(r.clicks,now+lag,f,d,v,type,to,rise,pan)
 const rustle=(f,to,d,v,lag=0,rise=.01)=>soundAt(f,to,d,v,'dust',lag,rise)
 const chime=(notes,spacing=.065,vol=.054)=>notes.forEach((n,i)=>{
  let f=pitch(n);tone(f,.83,vol,spacing*i);tone(f*2.008,.27,vol*.23,spacing*i);tone(f,.37,vol*.18,spacing*i+.155)
 })
 switch(name){
 case 'step':
  if(now-lastFoot<.127)return
  lastFoot=now;footSide*=-1
  soundAt(154+footSide*16,77,.098,.033,'sine',0,.002,.14*footSide)
  rustle(1700+footSide*440,800,.079,.026);break
 case 'jump':rustle(700,4100,.25,.046);soundAt(213,539,.224,.034);break
 case 'land':soundAt(176,48,.23,.075);rustle(850,270,.18,.062);rustle(2200,770,.085,.027,.04);break
 case 'slide':rustle(3100,450,.59,.099,0,.063);rustle(530,127,.44,.07,.049);break
 case 'roll':rustle(1600,260,.23,.082);rustle(820,3000,.32,.058,.18);soundAt(133,74,.16,.04,'sine',.23);break
 case 'vault':rustle(470,2300,.35,.083);soundAt(327,135,.1,.067,'triangle',.13);rustle(1700,800,.08,.066,.132);break
 case 'pad':soundAt(274,185,.092,.06,'triangle');chime([74,81],.053,.044);break
 case 'unlock':rustle(1850,570,.25,.075);chime([66,73,78],.074);break
 case 'echo':case 'reset':
  soundAt(770,104,.44,.048,'sine',0,.08);rustle(4800,530,.51,.085,0,.11)
  if(name==='echo')chime([86,81,77,74],.055,.042)
  break
 case 'erase':soundAt(570,128,.32,.061,'triangle');rustle(1750,210,.25,.054);break
 case 'coin':chime([84,91],.076);break
 case 'ruby':chime([74,77,81,88]);soundAt(147,294,.43,.044,'triangle');break
 case 'fail':soundAt(293,87,.6,.079,'triangle');soundAt(220,73,.56,.064,'sine',.08);rustle(550,210,.38,.073);break
 case 'win':chime([62,69,74,78,81,86],.09,.069);tone(146.83,1.4,.08,.45);tone(293.66,1.6,.04,.45);break
 case 'start':case 'resume':chime([62,69,76],.066,.045);break
 case 'pause':chime([76,69],.045,.03);break
 case 'tick':tone(880,.075,.035);break
 case 'click':rustle(2600,1100,.04,.046);tone(880,.055,.024);break
 }
}
const roomChords=[
 [38,53,57,60,64],[34,53,57,62,65],[31,50,53,58,62],[33,52,55,58,61],
 [38,53,57,60,64],[36,52,55,62,65],[34,53,57,62,65],[33,52,55,61,64],
 [31,50,53,58,62],[34,53,57,62,65],[33,52,55,58,61],[33,52,55,61,64]
]
function scoreStep(index,time){
 let bar=Math.floor(index/16)%12,k=index%16,notes=roomChords[bar],rootNote=notes[0]
 let haste=index>=160,crew=tracks.length,accent=ruby||haste
 let shift=[0,3,0,-2,2,5,0,3,2,0][level]||0
 const play=(n,d,v,wave='sine',pan=0,lag=0,rise=.006)=>{
  let hz=pitch(n+shift)
  roomVoice(musicBus,time+lag,hz,d,v,wave,hz,rise,pan)
 }
 // Soft upright bass with a muted plucked overtone.
 if(k===0||k===6||k===10||(accent&&k===14)){
  let n=rootNote+(k===6?7:k===10?12:k===14?7:0)
  play(n,.58,.068);play(n+12,.24,.023,'triangle')
 }
 if(k===2||k===11){
  for(let j=1;j<4;j++)play(notes[j],k===2?1.2:.62,.014,'sine',.23,.013*j,.043)
 }
 if(k===4||k===12)roomVoice(musicBus,time,1800,.165,.032,'dust',660,.003,-.3)
 if((crew||accent)&&k%4===2)roomVoice(musicBus,time,6800,.109,.016,'dust',4200,.004,.38)
 if(crew>1||accent){
  if(k%8===0)roomVoice(musicBus,time,119,.24,.061,'sine',43)
  if(k===7||k===13)play(notes[3],.32,.021,'triangle',-.26)
 }
 let keyIndex=(bar%2?[1,7,10]:[3,6,9,14]).indexOf(k)
 if(keyIndex>=0&&(bar%4!==3||accent)){
  let n=notes[1+((keyIndex+bar*3+level)%4)]+12
  play(n,.56,.028,'sine',-.25);play(n+12,.14,.007,'sine',-.25)
  play(n,.42,.008,'sine',.34,.234375)
 }
 if(haste&&k%4===0)play(81,.11,.038,'sine')
}
function musicTick(elapsed,dt){
 if(!sound||!ac||ac.state==='suspended')return
 if(elapsed<=0){if(musicBus)audioStop();return}
 if(dt<=0)return
 const r=getAudio();if(!r)return
 let now=ac.currentTime
 if(musicBus&&elapsed<musicAt)audioStop()
 if(!musicBus){
  musicBus=ac.createGain();musicBus.connect(r.output)
  beatZero=now-elapsed+.023;nextStep=Math.max(0,Math.floor(elapsed/sixteenth))
 }
 if(Math.abs(beatZero+elapsed-now)>.14){
  beatZero=now-elapsed+.023
  nextStep=Math.max(nextStep,Math.floor(elapsed/sixteenth))
 }
 musicAt=elapsed
 while(nextStep<192&&beatZero+nextStep*sixteenth<now+.092){
  scoreStep(nextStep,beatZero+nextStep*sixteenth);nextStep++
 }
}

let rubyTime=Infinity,coinTime=Infinity,stage=group(S),hero=group(S),sceneObjects,plates,blocks,lasers,watch,bonus,exit,shield,room,level=0,job,tracks=[],tape=[],player,elapsed,mode='title',keys=new Set(),ruby=false,extra=false,started=false,action,trackNum=0,historyTime=0
hero.add(root);S.fog=null;S.background=new Color(0x111522);let glow=put(S,new PointLight(0xff3b55,5,3.6),6,1.85,-3)
for(let o of [ghost,pad,plinth,crate,...spark])S.remove(o)
Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12});key.shadow.camera.updateProjectionMatrix();key.position.set(4,12,6)
const pool=Array.from({length:5},()=>{let w=group(S),m=ghost.clone(),parts=[];m.traverse(o=>parts.push(o));w.add(m);w.visible=false;return {w,parts}})
function hoop(p,c,x,y,z,r,width=.05){let h=shape(p,new TorusGeometry(r,width,7,48),c,x,y,z,1,1,1);h.rotation.x=pi/2;return h}
// Miniature interiors. Draw surface details once in room coordinates, then instance the metalwork.
let animateRoom=()=>{}
function build(){
 if(room){
  stage.remove(room)
  room.traverse(o=>{
   if(!o.isMesh||o===gem)return
   o.material.map?.dispose();o.material.dispose()
   if(![sphere,cube,drum,gem.geometry].includes(o.geometry))o.geometry.dispose()
   if(o.isInstancedMesh)o.dispose()
  })
 }
 room=group(stage)
 const fixed=group(room), brass=0xeab76c, cream=0xffe7ac,coal=0x171a2e,
 [floorColor,shade,sky,skyBase]=[
 ['#bd8a75','#784736','#1e2545','#99668e'],['#8fb3ad','#396773','#2e314e','#e9928c'],
 ['#784459','#351c38','#121734','#75477d'],['#557774','#1b3338','#262f4d','#386077'],
 ['#93573a','#512b2a','#100e25','#60597e'],['#874057','#511431','#1a1232','#d75c93'],
 ['#c69461','#815238','#434073','#ffb076'],['#867b9c','#382955','#3c206b','#ed747a'],
 ['#54818c','#263f58','#071629','#257290'],['#55455e','#20192b','#141431','#ab704c']
 ][level],wall=job[7],wood=level===4||level===6,tech=level===8,sea=level===6,train=level===4
 let seed=632+level
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 S.background.set(sea?0x0b3145:train?0x191826:0x111420)
 for(let o of S.children){
  if(o.isHemisphereLight){o.color.set(0xfff0e7);o.groundColor.set(0x8184ac);o.intensity=1.48}
  if(o.isDirectionalLight&&o!==key){o.intensity=1.72;o.color.set(tech?0x98dcff:0xffc885)}
 }
 key.position.set(-4,11,5);key.color.set(0xffeed5);key.intensity=1.86
 key.shadow.normalBias=.025;key.shadow.bias=-.0003
 function paint(w,h,draw){
  if(typeof HTMLCanvasElement==='undefined')return null
  let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  let ctx=canvas.getContext('2d');if(!ctx)return null
  draw(ctx,w,h)
  let map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=4;return map
 }
 function bloom(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h)
  let grad=c.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
 }
 function framed(c,x,y,w,h,rad,fill,stroke,lw=1){
  c.beginPath();c.roundRect(x,y,w,h,rad)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 function streak(c,x,y,a,b,col,lw=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=lw;c.strokeStyle=col;c.stroke()}
 function dial(c,x,y,r,fill,stroke,lw=1){
  c.beginPath();c.arc(x,y,r,0,2*pi)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
 }
 function surface(map,w,h,x,y,z,isFloor=false,flat=false){
  let mat=flat?new MeshBasicMaterial({map}):new MeshStandardMaterial({map,roughness:.63,metalness:.035})
  let m=put(room,new Mesh(new PlaneGeometry(w,h),mat),x,y,z)
  if(isFloor)m.rotation.x=-pi/2
  m.receiveShadow=!flat;return m
 }
 let flooring=paint(1536,960,(c,w,h)=>{
  c.scale(96,96);c.fillStyle=floorColor;c.fillRect(0,0,16,10)
  let sy=wood?.34:tech?1:2, sx=wood?3.9:tech?1:2
  for(let y=0;y<10;y+=sy)for(let x=wood?-rand()*sx:0;x<16;x+=sx){
   c.fillStyle=rand()>.5?'#ffedcb0c':'#10071b0d';c.fillRect(x,y,sx,sy)
   framed(c,x,y,sx,sy,tech?.07:0,null,'#0a052224',.014)
   if(tech)framed(c,x+.04,y+.04,sx-.08,sy-.08,.055,null,'#dafffc2e',.013)
   streak(c,x,y+.013,x+sx,y+.013,'#fffad739',.012)
  }
  if(!wood&&!tech)for(let k=0;k<64;k++){
   let x=rand()*18,y=rand()*10;c.beginPath();c.moveTo(x,y)
   for(let j=0;j<60;j++)c.lineTo(x-=rand()*.06,y+=.03+sin(j/7)*.018+(rand()-.5)*.08)
   c.strokeStyle='#ffe3dc14';c.lineWidth=.008;c.stroke()
  }
  if([0,2,3,4,5,9].includes(level)){
   let clr=['#904345','#7e4046','#572340','#295956','#68303a','#672044','#785334','#382629','#294753','#33213b'][level]
   let left=level===4?2.1:.38,top=level===4?.25:6.98,wid=level===4?1.8:15.24,hei=level===4?9.5:2.08
   for(let offset of (train?[0,4,8]:[0])){
    for(let d of [0,.073,.157])framed(c,left+offset+d,top+d,wid-2*d,hei-2*d,.06,d?null:clr,'#e6bb77bd',d===0?.04:.014)
   }
  }
  if([2,5,7,9].includes(level)){
   c.save();c.translate(8,5)
   let r=level===7?2.75:3.68
   for(let radius of [r,r-.07,r-.45,r-.52,1.55,1.38])dial(c,0,0,radius,null,'#ffde8596',.025)
   for(let j=0;j<60;j++){c.rotate(pi/30)
    streak(c,0,r-.13,0,r-(j%5?.23:.4),'#fbd584a0',j%5?.02:.068)
    if(j%5===0){streak(c,0,r-.6,-.34,1.56,'#fbd58480',.022);streak(c,0,r-.6,.34,1.56,'#fbd58480',.022)}
   }
   c.restore()
  }
  if(!wood)for(let d of [.15,.25,.48])framed(c,d,d,16-2*d,10-2*d,.14,null,'#f6c985a1',d===.25?.045:.014)
  for(let i=0;i<38000;i++){c.fillStyle=i%2?'#15042215':'#ffffff13';c.fillRect(rand()*16,rand()*10,wood?.14:.017,.011)}
  for(let i=0;i<4;i++){
   let t=c.createLinearGradient(0,0,0,1.36)
   t.addColorStop(0,'#120b22aa');t.addColorStop(.25,'#190b2332');t.addColorStop(1,'#190b2300')
   c.fillStyle=t;c.fillRect(0,0,i%2?10:16,1.36);c.translate(i%2?10:16,0);c.rotate(pi/2)
  }
  for(let x of [.43,4.28,6.18,9.82,11.72,15.57]){
   bloom(c,x,.12,1.72,3.4,'#ffab5380');bloom(c,x,.12,.23,2.05,'#fff3b97e')
  }
  for(let [x,z,sw,sd] of job[2]){
   c.save();c.translate(x+8,z+5);c.shadowColor='#180419d9';c.shadowBlur=26
   framed(c,-sw/2,-sd/2,sw,sd,.14,'#211523');c.restore()
  }
  for(let [x,z] of job[1])bloom(c,x+8,z+5,1.62,1.62,'#50faffc4')
  for(let [x,z,l,high] of job[3])bloom(c,x+8,z+5,.81,l*.8,high?'#b357ff91':'#ff212597')
  bloom(c,2,8,1.73,1.73,'#ffb857c2');bloom(c,14,2,2.14,2.14,'#e32656ca')
 })
 box(fixed,wall,0,-.39,0,16.6,.74,10.6);box(fixed,gold,0,-.16,0,16.64,.08,10.64)
 if(flooring)surface(flooring,16,10,0,0,0,true)
 else box(fixed,0x9d7563,0,-.03,0,16,.06,10)
 const moving=[]
 for(let side of [-1,1]){
  let x=5.71*side,w=3.54,h=2.64
  let pane=paint(1024,384,(c,w,h)=>{
   let skyG=c.createLinearGradient(0,0,0,h)
   skyG.addColorStop(0,sky);skyG.addColorStop(.79,skyBase);skyG.addColorStop(1,shade)
   c.fillStyle=skyG;c.fillRect(0,0,w,h)
   for(let i=0;i<154;i++)dial(c,w*rand(),h*rand()*.57,1.75*rand(),'#fff6ebba')
   if(side<0){bloom(c,w*.34,98,135,135,'#ffffe487');dial(c,w*.34,98,40,'#fff4c7')}
   if(sea||train){
    for(let j=0;j<2;j++){c.fillStyle=j?'#232345':'#483655';c.beginPath();c.moveTo(0,h)
     for(let n=0;n<=32;n++)c.lineTo(n*32,190+j*52+rand()*58);c.lineTo(w,h);c.fill()}
    c.fillStyle=sea?'#15405e':'#10131f';c.fillRect(0,285,w,100)
    for(let j=0;j<240;j++){c.fillStyle=sea?'#a7f2ff54':'#9782c342';c.fillRect(rand()*w,285+rand()*100,rand()*26,2)}
   }else{
    for(let layer=0;layer<3;layer++){
     for(let x=0;x<w;){
      let wd=30+rand()*64,y=72+layer*75+rand()*156
      c.fillStyle=['#4b4d78','#2e3159','#141d36'][layer];c.fillRect(x,y,wd,h-y)
      if(rand()<.33)c.fillRect(x+wd*.43,y-38,5,38)
      for(let u=x+6;u<x+wd-8;u+=13)for(let v=y+10;v<h;v+=19)if(rand()>.53){
       c.fillStyle=rand()>.55?'#ffcb8a':'#96d9e0';c.fillRect(u,v,5,8)}
      x+=wd+3*rand()
     }
    }
   }
  })
  if(pane){pane.repeat.x=.53;surface(pane,w,h,x,1.6,-4.94,false,true);if(train)moving.push(pane)}
  for(let s of [-1,1]){
   box(fixed,brass,x+w*s/2,1.62,-4.87,.08,h+.12,.08)
   box(fixed,brass,x,1.61+h*s/2,-4.87,w+.13,.08,.1)}
  for(let u of [-.81,.81])box(fixed,brass,x+u,1.6,-4.83,.043,h,.09)
  box(fixed,brass,x,2.24,-4.83,w,.054,.07)
 }
 box(fixed,wall,0,1.53,-5.22,16.6,3.12,.4)
 for(let y of [.11,.26,3.08])box(fixed,brass,0,y,-4.97,16.6,.065,.08)
 const haze=paint(96,96,c=>bloom(c,48,48,48,48,'#fff1c5fb'))
 function halo(p,x,y,z,size,col){
  if(!haze)return
  let mat=new MeshBasicMaterial({color:col,map:haze,transparent:true,opacity:.46,blending:AdditiveBlending,depthWrite:false})
  let m=put(p,new Mesh(new PlaneGeometry(size,size),mat),x,y,z);m.rotation.x=-.9
  return m
 }
 for(let x of [-7.65,-3.72,-1.82,1.82,3.72,7.65]){
  box(fixed,coal,x,1.55,-4.94,.36,2.82,.15)
  for(let y of [.47,2.72])box(fixed,brass,x,y,-4.85,.51,.14,.16)
  let l=disc(fixed,cream,x,1.63,-4.72,.125,1.08);l.material.emissive.set(0xffba46)
  for(let y of [1.07,2.2])disc(fixed,brass,x,y,-4.72,.18,.13)
  halo(room,x,1.67,-4.58,1.84,tech?0x5adaff:0xffae52)
 }
 for(let x of [-2.76,2.76]){
  box(fixed,coal,x,1.59,-4.93,1.27,2.41,.12)
  for(let n=-3;n<=3;n++){
   let stem=box(fixed,brass,x+n*.087,1.52,-4.84,.048,1.98-Math.abs(n)*.17,.04)
   stem.rotation.z=-n*.126
  }
  box(fixed,brass,x,1.24,-4.79,.66,.66,.04).rotation.z=.785
  box(fixed,wall,x,1.24,-4.76,.48,.48,.04).rotation.z=.785
 }
 let vault=group(fixed,0,1.51,-4.94);vault.rotation.x=pi/2
 for(let [y,r,c] of [[.08,1.41,brass],[.14,1.32,coal],[.24,1.08,wall],[.29,.72,coal],[.33,.57,brass],[.38,.45,wall],[.48,.2,brass]])disc(vault,c,0,y,0,r,.12)
 for(let i=0;i<24;i++){
  let anchor=group(vault);anchor.rotation.y=i*pi/12
  box(anchor,brass,0,.245,1.19,.044,.06,i%3?.102:.21)
  if(i%3===0)box(anchor,brass,0,.37,.8,.09,.17,.36)
 }
 let wheel=group(room,0,1.51,-4.37)
 for(let j=0;j<(level===9?2:4);j++)box(wheel,brass,0,0,0,.09,1.32,.09).rotation.z=j*.785
 disc(wheel,brass,0,0,.09,.153,.12).rotation.x=pi/2
 for(let s of [-1,1]){
  let x=s*8.06
  box(fixed,wall,x,.25,0,.21,.5,10);box(fixed,brass,x,.5,0,.22,.05,10)
  for(let z of [-4.5,4.35]){
   let pot=group(fixed,8.31*s,0,z)
   disc(pot,wall,0,.44,0,.49,.91)
   for(let y of [.08,.86])disc(pot,brass,0,y,0,.514,.105)
   if(tech||train||sea){
    disc(pot,coal,0,1.35,0,.19,1.01);let tip=ball(pot,cream,0,1.96,0,.26,.33,.26);tip.material.emissive.set(tech?0x2fcaff:0xffc85f)
   }else{
    for(let j=0;j<12;j++){
     let stem=group(pot,0,.8,0);stem.rotation.y=j*2.399
     let leaf=ball(stem,[0x206250,0x3d825d,0x488a79][j%3],.32,.52+(j%4)*.24,0,.095,.82,.21)
     leaf.rotation.z=-1.05+(j%4)*.23
     leaf.rotation.x=.25*sin(j)
    }
   }
  }
 }
 if(wood){
  for(let x of [-8.35,8.35]){
   for(let j=0;j<8;j++)disc(fixed,brass,x,.36,j*1.31-4.6,.046,.72)
   for(let y of [.32,.72])box(fixed,brass,x,y,0,.069,.054,9.5)}
 }
 let water=[]
 if(sea||train){
  for(let i=0;i<54;i++){
   let m=box(room,sea?0x24697d:0x3b303f,rand()*30-15,-.86,rand()*19-9.5,rand()*1.4+.2,.014,rand()*.085+.025)
   m.castShadow=false;water.push(m)}
 }
 // Build a gemstone with two cuts, a crown and a tapered pavilion.
 if(!gem.userData.cut){
  let pts=[],cols=[]
  function facet(a,b,d,c){
   pts.push(...a,...b,...d);let tint=new Color(c);for(let j=0;j<3;j++)cols.push(tint.r,tint.g,tint.b)
  }
  let ring=(j,r,y)=>[r*cos(j*pi/5),y,r*sin(j*pi/5)]
  for(let i=0;i<10;i++){
   let a=ring(i,1,.2),b=ring(i+1,1,.2),d=ring(i+.5,.6,.71),e=ring(i+1.5,.6,.71)
   facet(a,b,[0,-1,0],i%2?0xab0a35:0xf60736)
   facet(b,a,d,i%2?0xff245a:0xff94b6)
   facet(e,b,d,i%3?0xf90046:0xffdbdf)
   facet(d,[0,.71,0],e,i%2?0xff3e6d:0xff5580)
  }
  gem.geometry.dispose();gem.material.dispose()
  gem.geometry=new BufferGeometry()
  gem.geometry.setAttribute('position',new Float32BufferAttribute(pts,3))
  gem.geometry.setAttribute('color',new Float32BufferAttribute(cols,3))
  gem.geometry.computeVertexNormals()
  gem.material=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.18,metalness:.17,emissive:0x500017})
  gem.userData.cut=true
 }
 blocks=job[2]
 for(let [x,z,w,d] of blocks){
  let stand=group(fixed,x,0,z),len=max(w,d)
  if(d>w)stand.rotation.y=pi/2
  box(stand,coal,0,.37,0,len,.74,1)
  for(let s of [-1,1]){
   box(stand,brass,0,1.182,.483*s,len+.015,.046,.044)
   box(stand,brass,(len-.026)*.5*s,1.182,0,.044,.046,.938)
  }
  for(let y of [.09,.19,.71])box(stand,brass,0,y,0,len+.015,.046,1.01)
  box(stand,0x842943,0,.759,0,len-.09,.055,.94)
  for(let s of [-1,1])for(let r of [-1,1])box(stand,brass,(len-.05)*s/2,.69,.471*r,.048,.98,.046)
  for(let j=0;j<Math.floor(len);j++){
   let u=-len/2+j+.5
   box(stand,wall,u,.445,.51,.876,.418,.025)
   box(stand,brass,u,.445,.525,.208,.208,.024).rotation.z=.785
   disc(stand,0x502335,u,.82,0,.313,.063)
   shape(stand,gem.geometry,[0x38bee9,0xfde9a4,0x9a74ed][j%3],u,.988,0,.23,.168,.23)
  }
  for(let j=0;j<Math.floor(len);j++){
   let u=-len/2+j+.5
   for(let k=0;k<5;k++){
    let a=k*pi/5+.47
    ball(stand,0xffefcf,u+.26*cos(a),.869,.25*sin(a),.034,.038,.034)
   }
  }
  let pane=group(room,x,0,z)
  if(d>w)pane.rotation.y=pi/2
  for(let j of [0,1]){
   let stripe=box(pane,0xfff9e9,len/2-.33-j*.13,1.205,0,j?.024:.076,.002,.82)
   stripe.rotation.y=.43;stripe.material.transparent=true;stripe.material.opacity=.48;stripe.castShadow=false
  }
  let glass=box(room,0xe2feff,x,.984,z,w,.435,d);glass.material.transparent=true;glass.material.opacity=.125;glass.material.depthWrite=false;glass.castShadow=false;glass.material.roughness=.15
 }
 // Repeated architectural parts share a single draw per geometry and surface.
 fixed.updateMatrixWorld(true)
 const piles=new Map()
 fixed.traverse(o=>{
  if(!o.isMesh)return
  const id=o.geometry.uuid+(o.material.color.getHex()===brass?'metal':o.material.emissive.getHex()?'light':'matte')
  if(!piles.has(id))piles.set(id,[])
  piles.get(id).push(o)
 })
 for(let pile of piles.values()){
  let m=pile[0],mat=m.material.clone()
  if(mat.color.getHex()===brass){mat.roughness=.29;mat.metalness=.32}
  mat.color.set(0xffffff)
  let batch=new InstancedMesh(m.geometry,mat,pile.length)
  pile.forEach((o,j)=>{batch.setMatrixAt(j,o.matrixWorld);batch.setColorAt(j,o.material.color);o.material.dispose()})
  batch.castShadow=batch.receiveShadow=true
  room.add(batch)
 }
 room.remove(fixed)
 plates=job[1].map(([x,z])=>{
  disc(room,coal,x,.03,z,.81,.071)
  let rim=hoop(room,aqua,x,.082,z,.708,.061)
  let lit=disc(room,0x16888f,x,.076,z,.592,.052)
  for(let j=0;j<2;j++)box(room,aqua,x,.115,z,.41-.16*j,.019,.41-.16*j).rotation.y=pi/4
  box(room,coal,x,.13,z,.24,.012,.24).rotation.y=pi/4
  return {x,z,lit,rim,on:false}
 })
 exit=hoop(room,gold,-6,.045,3,.91,.063)
 hoop(room,cream,-6,.039,3,.72,.015)
 for(let j of [-1,1])box(room,cream,-6+j*.17,.04,3,.46,.04,.084).rotation.y=j*.67
 room.add(gem);gem.position.set(6,1.25,-3);gem.scale.set(.48,.56,.48)
 for(let [y,c,r,h] of [[.056,brass,.86,.105],[.19,coal,.73,.21],[.34,gold,.68,.07],[.42,0x762247,.63,.12],[.51,brass,.69,.062]])disc(room,c,6,y,-3,r,h)
 shield=group(room,6,0,-3)
 for(let y of [.61,1.84])hoop(shield,0xff3751,0,y,0,.767,.026)
 for(let k=0;k<5;k++)disc(shield,0xff4560,.764*cos(k*2*pi/5),1.22,.764*sin(k*2*pi/5),.014,1.21)
 bonus=group(room,job[5][0],.67,job[5][1])
 disc(bonus,gold,0,0,0,.4,.122).rotation.x=pi/2
 for(let s of [-1,1]){
  disc(bonus,0xffc842,0,0,.065*s,.329,.018).rotation.x=pi/2
  box(bonus,cream,0,0,.087*s,.241,.241,.032).rotation.z=pi/4
 }
 halo(bonus,0,0,0,1.5,0xffce32)
 lasers=job[3].map(([x,z,len,high])=>{
  let y=high?1.29:.32,col=high?0xba4fff:0xff301c
  for(let s of [-1,1]){
   disc(room,ink,x,y/2,z+s*len/2,.13,y)
   ball(room,col,x,y,z+s*len/2,.145,.145,.145)
  }
  let beam=box(room,col,x,y,z,.083,.083,len);beam.material.emissive.copy(beam.material.color)
  box(room,high?0x65258d:0xa53a28,x,.013,z,.16,.02,len)
  return {x,z,len,high}
 })
 watch=job[4].map(([x,z,span,rate])=>{
  let w=group(room),bot=group(w)
  ball(bot,ink,0,1.2,0,.44,.36,.44);ball(bot,0xff304d,0,1.28,.34,.2,.16,.17).material.emissive.set(0xff001e)
  for(let s of [-1,1])disc(bot,brass,s*.42,1.21,0,.166,.102)
  hoop(w,0xff4256,0,.05,0,1.06)
  let m=disc(w,0xff3238,0,.03,0,1.05,.025);m.material.transparent=true;m.material.opacity=.33
  return {w,x,z,span,rate,bot}
 })
 animateRoom=time=>{
  wheel.rotation.z=level===9?-time*.56:shield.visible?0:.785
  for(let a of plates)a.rim.material.emissive.set(a.on?0x56ff48:0x38e5ff).multiplyScalar(.68+.26*sin(time*4))
  for(let b of watch){b.bot.position.y=.094*sin(time*5+b.x);b.bot.rotation.z=.093*sin(time*3+b.x)}
  for(let m of moving)m.offset.x=.235-.235*cos(time*.95)
  water.forEach((o,j)=>o.position.x=((j*23.3+time*(sea?.8:8))%30)-15)
  bonus.position.y=.67+.071*sin(time*3)
 }
}

const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),home={x:-6,z:3},goal={x:6,z:-3}
let flash=0
const ripple=hoop(S,aqua,-6,.08,3,1,.025)
ripple.material.transparent=true
let master=false,crewDraft=[],selectedTrack=0,clockPreview=0,tipTimer=0,lastState='',saveOK=true
let stick={x:0,z:0},stickFinger=null
const touchMode=()=>typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse), (max-width:750px)').matches
const jobNum=n=>String(n+1).padStart(2,'0'),nameKey=()=>master?'mid'+level:level
const story=[
 'The first ruby is on display until midnight. Leave your double to hold the switch while you make the grab.',
 'Two rooms share a single lock. An Echo can hold each pad for you.',
 'The museum lit up its floor beams. Jump across the red line on the way in and on the way out.',
 'The new violet beams are at shoulder height. Slide beneath them to reach the collection.',
 'A sentry rides the night train. Watch its patrol, or vault across a narrow display to shorten your route.',
 'The house keeps three locks on the prize. Check your crew’s routes before making your last run.',
 'The yacht has two kinds of beams. Jump the red one and slide beneath the violet one.',
 'Two sentries, three pads, and one clean way out. Study their timing in the planner.',
 'Thread the gap between the two beams. A gold token is waiting beyond the central displays.',
 'Four Echoes must hold the clock still. Bring back the last ruby to return the city’s missing minute.']
function clearInput(){keys.clear();stick={x:0,z:0};stickFinger=null;$('knob').style.transform=''}
function tip(msg){$('tip').textContent=msg;$('tip').hidden=false;tipTimer=1.5}
function rewind(){
 audioStop();clearInput();rubyTime=coinTime=Infinity;flash=1;elapsed=0;started=false;action=null;ruby=extra=false;lastState='';tipTimer=0;$('tip').hidden=true
 player={...home,dir:0,facing:0,id:0,t:0,distance:0};tape=[{...player,at:0}];mode='run';$('veil').hidden=true;$('plan').hidden=true;$('hud').hidden=false
 $('mission').textContent=jobNum(level)+' / '+job[0]
 $('team').textContent='Crew '+tracks.length+(touchMode()?'':' · Q')
 for(let a of plates)a.on=false
 update(0)
}
function record(){
 if(mode!=='run'||elapsed<.05)return
 if(action){tip('Finish the move to record');return}
 if(tracks.length===5){tip('Open Crew to remove an Echo');return}
 let held=plates.findIndex(a=>dist(a,player)<.82)
 tracks.push({num:++trackNum,frames:tape,delay:0});rewind();fx('echo')
 if(held<0)tip('Saved off the pad. Open Crew to erase.')
 else if(master)tip('Echo saved · Holds for 4 seconds')
}
function span(rec){return rec.frames[rec.frames.length-1].at}
function at(rec,time){
 let a=rec.frames,l=0,r=a.length-1
 time-=rec.delay||0
 if(time<0)return {...a[0],dormant:true,id:0,t:0}
 while(l<r){let m=(l+r+1)>>1;if(a[m].at<=time)l=m;else r=m-1}
 let v=a[l],n=a[l+1]
 if(!n)return {...v,id:0,t:time%1,dormant:master&&time-v.at>4}
 let k=(time-v.at)/(n.at-v.at||1)
 return {...v,x:mix(v.x,n.x,k),z:mix(v.z,n.z,k),distance:mix(v.distance,n.distance,k),facing:v.facing+Math.atan2(sin(n.facing-v.facing),cos(n.facing-v.facing))*k,t:v.id===n.id&&v.t<=n.t?mix(v.t,n.t,k):v.t}
}
const down=(k,a)=>Number(keys.has(k)||keys.has(a))
function moveKey(){let x=down('d','arrowright')-down('a','arrowleft')+stick.x,z=down('s','arrowdown')-down('w','arrowup')+stick.z,h=Math.hypot(x,z)||1;return [x/h,z/h]}
function blocked(x,z){return blocks.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.27&&Math.abs(z-b)<d/2+.27)}
function startMove(id){
 if(action||mode!=='run')return
 let [x,z]=moveKey();if(!x&&!z){x=cos(player.dir);z=-sin(player.dir)}
 if(id===10){
 if(!blocked(player.x+x*.93,player.z+z*.93)||blocked(player.x+x*2.57,player.z+z*2.57)||Math.abs(player.x+x*2.57)>7.55||Math.abs(player.z+z*2.57)>4.55){tip('Face a narrow case and move closer');return}}
 started=true;player.dir=Math.atan2(-z,x)
 action={id,x,z,age:0,dur:({6:.84,8:.57,9:.79,10:.83})[id],len:({6:3.35,8:2.55,9:3.35,10:2.57})[id]}
 fx(({6:'jump',8:'roll',9:'slide',10:'vault'})[id])
}
function activePad(a,q){return !q.dormant&&dist(a,q)<.82&&(![6,8,9,10].includes(q.id)||q.t>=1)}
function paintPads(list,play){
 let count=0
 for(let a of plates){
 let lit=list.some(q=>activePad(a,q))
 if(lit&&!a.on&&play)fx('pad')
 a.on=lit;if(lit)count++
 a.lit.material.color.set(lit?0xbaff91:0x157687);a.lit.material.emissive.set(lit?0x55bc37:0x02383d)}
 return count
}
function update(dt){
 if(mode!=='run')return
 let [x,z]=moveKey(),p=player,prev=elapsed
 if(x||z)started=true
 if(started)elapsed+=dt
 let travel=dt*4.35,px=p.x,pz=p.z
 if(action){let a=action;a.age+=dt;p.id=a.id;p.t=min(1,a.age/a.dur);x=a.x;z=a.z
 let k=a.id===6?.2:a.id===9?.1:.05
 travel=a.len*(max(0,min(1,(p.t-k)/(1-2*k)))-max(0,min(1,((a.age-dt)/a.dur-k)/(1-2*k))))
 if((a.id===6||a.id===10)&&p.t>=.8&&a.age-dt<.8*a.dur)fx('land')
 }else{p.id=x||z?(ruby?13:2):0;p.t=(elapsed*.56)%1
 if(x||z)p.dir=Math.atan2(-z,x)}
 p.facing+=Math.atan2(sin(p.dir-p.facing),cos(p.dir-p.facing))*(1-Math.exp(-dt*(action?34:23)))
 for(let j=0;j<3;j++){
 let nx=max(-7.55,min(7.55,p.x+x*travel/3)),nz=max(-4.55,min(4.55,p.z+z*travel/3))
 if(p.id===10||!blocked(nx,p.z))p.x=nx
 if(p.id===10||!blocked(p.x,nz))p.z=nz}
 let delta=Math.hypot(p.x-px,p.z-pz)
 if(!action&&delta<.00001)p.id=0
 if(!action&&Math.floor(p.distance/.93)<Math.floor((p.distance+delta)/.93))fx('step')
 p.distance+=delta
 if(action&&p.t>=1)action=null
 if(elapsed>prev)tape.push({...p,at:elapsed})
 let echoes=tracks.map(r=>at(r,elapsed)),count=paintPads([p,...echoes],true)
 let standing=plates.some(a=>activePad(a,p)&&!echoes.some(q=>activePad(a,q)))
 for(let a of lasers)if(Math.abs(p.x-a.x)<.14&&Math.abs(p.z-a.z)<a.len/2+.04&&!(a.high?p.id===9&&p.t>.17&&p.t<.86:p.id===6&&p.t>.23&&p.t<.77))return fail(a.high?'Slide under violet beams. Start the slide about two steps before the beam.':'Jump over red beams. Start about two steps before the beam.')
 for(let a of watch){a.w.position.set(a.x,0,a.z+a.span*sin(elapsed*a.rate));if(dist(p,a.w.position)<1.07)return fail('Wait for the red patrol circle to pass. Preview its movement in Crew.')}
 if(shield.visible&&count===plates.length&&!ruby)fx('unlock')
 shield.visible=count<plates.length&&!ruby
 if(!shield.visible&&!ruby&&dist(p,goal)<.9){rubyTime=elapsed;ruby=true;fx('ruby')}
 if(!extra&&dist(p,bonus.position)<.7){coinTime=elapsed;extra=true;fx('coin');tip('Gold token collected')}
 p.hasRuby=ruby;gem.visible=true;bonus.visible=!extra;exit.material.emissive.set(ruby?0xff9400:0x492a08)
 if(ruby&&dist(p,home)<.94)return finish()
 if(elapsed>=30){action=null;return fail('The 30 seconds ran out. Save this route or try a shorter path.',true)}
 if(started)musicTick(elapsed,dt)
 if(elapsed>25&&Math.floor(prev)!==Math.floor(elapsed))fx('tick')
 if(tipTimer>0&&(tipTimer-=dt)<=0)$('tip').hidden=true
 let line=ruby?'Return to the gold ring':standing?touchMode()?'Tap Save Echo':'Press R to save this Echo':!shield.visible?'Take the ruby':!started&&tracks.length>=plates.length?'Go for the ruby':!tracks.length?'Move to a cyan pad':master&&tracks.some((r,j)=>echoes[j].dormant&&elapsed>span(r)+r.delay+4)?'Echo faded · Adjust delays in Crew':'Cover the remaining pads'
 let state='<b>'+(master?'MIDNIGHT · ':'')+count+' / '+plates.length+(plates.length===1?' pad':' pads')+(extra?' · ◆ Gold':'')+'</b>'+line
 if(state!==lastState){lastState=state;$('task').innerHTML=state;$('task').className='box'+(ruby||standing||!shield.visible?' ready':'')}
 let label=(30-elapsed).toFixed(1)
 if($('time').textContent!==label){$('time').textContent=label;$('meter').style.width=(100-elapsed*100/30)+'%';$('clock').className=elapsed<25?'box':'box urgent'}
}
function enableAudio(){try{if(!ac)ac=new AudioContext();ac.resume()}catch{}}
function menu(title,msg,opts){
 audioStop();clearInput();mode='menu';$('hud').hidden=true;$('plan').hidden=true;$('veil').hidden=false;$('veil').className='';$('card').className=''
 $('card').innerHTML='<small>'+(master?'Midnight':'Echo Heist')+' &nbsp; / &nbsp; '+jobNum(level)+' of 10</small><h2>'+title+'</h2>'+msg+'<div class="row actions"></div>'
 let row=$('card').lastChild;opts.forEach(([txt,fn],j)=>{let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{enableAudio();fn()};if(!j)b.className='primary';row.append(b)})
 $('card').scrollTop=0
}
function resume(){mode='run';$('veil').hidden=true;$('plan').hidden=true;$('hud').hidden=false;lastState='';fx('resume')}
function fail(reason,timeout=false){
 menu(timeout?'Out of time':'Caught','<p>'+reason+'</p><p>'+tracks.length+' saved '+(tracks.length===1?'Echo':'Echoes')+' · '+elapsed.toFixed(1)+'s</p>',[['Retry loop',rewind],...(timeout&&tracks.length<5?[['Save Echo',()=>{resume();record()}]]:[]),['Plan next run',()=>planner(true)],['Missions',list]])
 fx('fail')
}
function finish(ret=false){
 let fast=elapsed<=job[6]&&tracks.length<=plates.length,score=1+Number(extra)+Number(fast),key=nameKey(),old=records[key]||{}
 if(!ret){
 records[key]={score:max(score,old.score||0),time:min(old.time||31,elapsed)}
 try{localStorage.echoArcadeV1=JSON.stringify(records)}catch{saveOK=false}}
 let allDone=jobs.every((_,j)=>records[j])
 menu(level===9&&allDone?'The vault is yours':'Clean getaway',
 '<div class="score">'+'★'.repeat(score)+'<i>'+'★'.repeat(3-score)+'</i></div>'+
 '<div class="kv"><span>Escape time</span><strong>'+elapsed.toFixed(2)+'s'+(!ret&&elapsed<(old.time||31)?' · New best':'')+'</strong></div>'+
 '<div class="kv"><span>Gold token</span><b>'+(extra?'Collected':'Missed')+'</b></div>'+
 '<div class="kv"><span>Speed star · '+job[6]+'s, '+plates.length+' '+(plates.length===1?'Echo':'Echoes')+'</span><b>'+(fast?'Earned':'Missed')+'</b></div>'+
 (saveOK?'':'<p>This browser could not save your score.</p>'),
 [level<9?['Next heist',()=>brief(level+1,false)]:allDone?['Finale',credits]:['Next unfinished',()=>brief(jobs.findIndex((_,j)=>!records[j]))],['Watch replay',review],['Play again',()=>brief(level,master)],...(!master?[['Midnight challenge',()=>brief(level,true)]]:[]),['Missions',list]])
 if(!ret)fx('win')
}
function total(mid=false){return jobs.reduce((n,_,i)=>n+(records[mid?'mid'+i:i]?.score||0),0)}
function credits(){menu('A minute returned','<p>Ten rubies turn the vault’s clock back one minute. For the first time all night, your shadow moves with you.</p><div class="strip"><strong>★ '+total()+'/30</strong> Midnight stars · '+total(true)+'/30</div><p>Daft Arcade · Built with Three.js</p>',[['Missions',list],['Title',title]])}
function brief(n,expert=false){
 level=n;master=expert;job=jobs[n];tracks=[];trackNum=0;build();rewind();display(elapsed,0)
 let padText=n===0?'Move to the cyan pad. Choose <b>Save Echo</b> or press <b>R</b>. On the next run, your double holds the pad. Take the ruby and run back to the gold ring.':story[n]
 let explain=expert?'Each Echo disappears <b>4 seconds after its route ends</b>. In Crew, delay short routes so every pad lights up as you reach the ruby.':padText
 menu(job[0],'<p>'+explain+'</p>'+(lasers.length?'<p>'+[lasers.some(l=>!l.high)?'<strong>Red</strong> · Jump':'',lasers.some(l=>l.high)?'<b>Violet</b> · Slide':''].filter(Boolean).join(' &nbsp; &nbsp; ')+'</p>':'')+
 '<div class="strip"><span>'+plates.length+' '+(plates.length===1?'pad':'pads')+'</span><span>30 seconds</span><strong>★ Escape &nbsp; ★ Coin &nbsp; ★ '+job[6]+'s</strong></div>',
 [['Start heist',resume],['Controls',()=>help(()=>brief(n,expert))],['Missions',list]])
}
function list(mid=false){
 if(typeof mid!=='boolean')mid=false
 menu(mid?'Midnight jobs':'Pick a heist','<p>'+(mid?'Clear the matching heist to unlock it. Your Echoes fade four seconds after stopping.':'Bring back the ruby, collect the coin and beat the target with one Echo per pad.')+'</p><div class="strip"><strong>★ '+total(mid)+' / 30</strong></div>',[[mid?'Campaign':'Midnight jobs',()=>list(!mid)],['Title',title]])
 $('card').className='atlas';$('card').firstChild.textContent='Mission select'
 let g=document.createElement('div');g.id='grid';$('card').insertBefore(g,$('card').lastChild)
 jobs.forEach(([name],i)=>{let b=document.createElement('button'),r=records[mid?'mid'+i:i],locked=mid&&!records[i]
 b.style.setProperty('--tint','#'+jobs[i][7].toString(16).padStart(6,'0')+'c7')
 b.innerHTML='<small>'+jobNum(i)+' &nbsp; '+(locked?'Locked':jobs[i][1].length+' '+(jobs[i][1].length===1?'pad':'pads'))+'</small><span>'+name+'</span>'+(r?'<strong>'+'★'.repeat(r.score)+'</strong> &nbsp; <em>'+r.time.toFixed(2)+'s</em>':'<em>Target '+jobs[i][6]+'s</em>')
 b.disabled=locked;b.onclick=()=>brief(i,mid);g.append(b)})
}
function help(back){
 menu('Run with your past','<p><b>1. Record</b> &nbsp; Run to a cyan pad. Press R or Save Echo. Each saved route restarts the clock.</p><p><b>2. Sync</b> &nbsp; Leave one Echo per pad. Open Crew with Q to inspect the routes, shift their starts or remove one. T retries the loop without saving.</p><p><b>3. Escape</b> &nbsp; When all pads glow green, touch the ruby and return to the gold ring. Pick up the optional coin during the escape run.</p><div class="strip">WASD or arrows · Move &nbsp; Space · Jump red beams<br>C · Slide under violet beams &nbsp; Shift · Roll<br>V · Vault a narrow case &nbsp; Esc · Pause</div><p>On touchscreens, drag the control on the left to move. Start jumps and slides about two steps before a beam.</p>',[['Back',back]])
}
function title(){
 let n=jobs.findIndex((_,i)=>!records[i]);master=false
 menu('','<p>Steal ten rubies in thirty-second loops. Every accomplice is a past version of you.</p>',[[n===0?'Play heist':n<0?'Play again':'Continue · '+jobNum(n),()=>brief(max(0,n))],['Missions',list]])
 $('veil').className='lobby';let card=$('card');card.className='title'
 card.firstChild.innerHTML='<svg class="emblem" viewBox="0 0 44 34"><path d="M2 11 12 2H32L42 11 22 32ZM2 11H42M12 2L22 32 32 2M12 11L22 2 32 11"/></svg>Daft Arcade &nbsp; / &nbsp; '+(total()?'★ '+total()+' of 30':'Time-loop puzzle')
 card.querySelector('h2').outerHTML='<h1>ECHO<span>HEIST</span></h1>'
 let more=document.createElement('div');more.className='row';more.innerHTML='<button id="how" class="subtle">How to play</button><a class="subtle" href="/">Back to arcade ↗</a>';card.append(more);$('how').onclick=()=>help(title)
}
function pause(){
 if(mode==='plan'){discard();return}
 if(mode==='run'){menu('Time suspended','<p>'+job[0]+' · '+(30-elapsed).toFixed(1)+'s remaining</p>',[['Resume',resume],['Crew',()=>planner(false)],['Retry loop',rewind],['Reset crew',()=>brief(level,master)],['Help',()=>help(resume)],['Missions',list]]);fx('pause')}
}
let routes=group(S),retryPlan=false,plannerDirty=false
const lineColors=[0x71f5ed,0xffde86,0xe8a8ff,0x91caff,0xff9696]
function clearRoutes(){for(let m of routes.children){m.geometry.dispose();m.material.dispose()}routes.clear()}
function routeLines(){
 clearRoutes()
 crewDraft.forEach((r,i)=>{
 let pts=[],last
 for(let f of r.frames)if(!last||dist(last,f)>.12){pts.push(new V(f.x,.155,f.z));last=f}
 if(pts.length<2)return
 let m=new Line(new BufferGeometry().setFromPoints(pts),new LineDashedMaterial({color:lineColors[i],dashSize:.17,gapSize:.086,depthTest:false,transparent:true,opacity:i===selectedTrack?1:.5}))
 m.computeLineDistances();m.renderOrder=6;routes.add(m)
 })
}
function editTrack(){
 $('tracks').replaceChildren()
 crewDraft.forEach((r,j)=>{
 let b=document.createElement('button');b.innerHTML='<span style="color:#'+lineColors[j].toString(16)+'">◆</span> '+r.num+' · '+(r.delay+span(r)).toFixed(1)+'s'
 b.className=j===selectedTrack?'selected':'';b.onclick=()=>{selectedTrack=j;clockPreview=min(30,span(r)+r.delay+.1);editTrack()};$('tracks').append(b)
 })
 let rec=crewDraft[selectedTrack];$('adjust').hidden=!rec
 if(rec){$('delay').max=max(0,Math.floor((30-span(rec))*10)/10);$('delay').value=rec.delay;$('delayval').textContent='+'+rec.delay.toFixed(1)+'s'}
 else $('tracks').textContent='Save a route with R to edit its timing.'
 $('seek').value=clockPreview;routeLines()
 $('leave').textContent=retryPlan||plannerDirty?'Cancel':'Resume'
}
function planner(retry=false){
 audioStop();clearInput();mode='plan';retryPlan=retry;plannerDirty=false;crewDraft=tracks.map(r=>({...r}));selectedTrack=0
 clockPreview=crewDraft.length?min(30,max(...crewDraft.map(r=>span(r)+r.delay))+.05):elapsed
 $('hud').hidden=true;$('veil').hidden=true;$('plan').hidden=false;editTrack()
}
function discard(){clearRoutes();if(retryPlan)rewind();else resume()}
$('team').onclick=()=>planner()
$('leave').onclick=discard
$('seek').oninput=e=>{clockPreview=+e.target.value}
$('delay').oninput=e=>{
 let r=crewDraft[selectedTrack];r.delay=+e.target.value;plannerDirty=true
 clockPreview=min(30,span(r)+r.delay+.02);$('seek').value=clockPreview
 $('delayval').textContent='+'+r.delay.toFixed(1)+'s'
 $('tracks').children[selectedTrack].innerHTML='<span style="color:#'+lineColors[selectedTrack].toString(16)+'">◆</span> '+r.num+' · '+(r.delay+span(r)).toFixed(1)+'s';$('leave').textContent='Cancel'
}
$('apply').onclick=()=>{tracks=crewDraft;clearRoutes();rewind();fx('reset')}
$('erase').onclick=()=>{crewDraft.splice(selectedTrack,1);selectedTrack=max(0,selectedTrack-1);plannerDirty=true;editTrack();fx('erase')}
function press(k){
 if(mode==='plan'&&(k==='escape'||k==='q')){discard();return}
 if(mode!=='run')return
 keys.add(k)
 if(k==='q')planner()
 if(k==='r')record()
 if(k==='t'){rewind();fx('reset')}
 if(k==='escape')pause()
 let a={' ':6,c:9,v:10,shift:8}[k];if(a)startMove(a)
}
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 let k=e.key.toLowerCase()
 if(mode==='menu'&&k==='enter'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('card').querySelector('.primary')?.click();return}
 if(mode!=='run'&&!(mode==='plan'&&['escape','q'].includes(k)))return
 if(!['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown',' ','c','shift','r','t','q','escape','v'].includes(k))return
 e.preventDefault();if(!e.repeat)press(k)
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>{if(mode==='run')pause()}
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k)};b.onlostpointercapture=()=>keys.delete(b.dataset.k)}
function drag(e){
 if(stickFinger!==e.pointerId)return
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,h=Math.hypot(x,z),scale=min(1,(r.width/2-20)/(h||1))
 $('knob').style.transform='translate('+x*scale+'px,'+z*scale+'px)'
 if(Math.abs(x)<.23*h)x=0;if(Math.abs(z)<.23*h)z=0
 stick=h<8?{x:0,z:0}:{x,z}
}
$('stick').onpointerdown=e=>{e.preventDefault();stickFinger=e.pointerId;$('stick').setPointerCapture(e.pointerId);drag(e)}
$('stick').onpointermove=drag
$('stick').onlostpointercapture=e=>{if(e.pointerId===stickFinger)clearInput()}
$('retry').onclick=()=>{rewind();fx('reset')};$('bank').onclick=record;$('pause').onclick=pause
try{sound=localStorage.echoMute!=='1'}catch{}
function soundLabel(){$('sound').textContent=sound?'Sound':'Muted';$('sound').title=sound?'Mute sound':'Enable sound'}
$('sound').onclick=()=>{sound=!sound;if(!sound)audioStop();else{enableAudio();fx('click')}soundLabel();try{localStorage.echoMute=sound?'0':'1'}catch{}}
soundLabel()
function resize(){
 let a=innerWidth/innerHeight,compact=touchMode()&&innerHeight<530
 let h=max(compact?7.6:innerHeight<630?7.25:6.86,(compact?max(11.2,8.55*innerWidth/max(320,innerWidth-256)):9.35)/a)
 Object.assign(C,{left:-h*a,right:h*a,top:h,bottom:-h})
 C.position.set(0,18,16);C.lookAt(0,.57,0);C.updateProjectionMatrix()
 R.setPixelRatio(min(devicePixelRatio,1.75,Math.sqrt(2550000/(innerWidth*innerHeight))));R.setSize(innerWidth,innerHeight)
}
window.onresize=resize;resize()

function motionEase(t,a,b){let v=min(1,max(0,(t-a)/(b-a)));return v*v*(3-2*v)}
// A full cycle spans two steps. During stance the ankle moves backwards
// by exactly the distance travelled so a planted boot stays at one point.
function stridePose(p){
 const running=p.id===2||p.id===13
 const distance=p.distance??(p.t*4.35/.56)
 const cycle=running?distance/1.86:p.t
 const angle=2*pi*cycle
 const slope=running?.285+cos(2*angle)*.027:.018+.022*sin(angle)
 body.rotation.z=-slope
 body.rotation.y=running?.146*cos(angle):.033*sin(angle)
 body.rotation.x=running?.042*sin(angle):0
 head.rotation.set(-body.rotation.x*.7,-body.rotation.y*.65,.19+slope*.61+.024*sin(2*angle))
 root.position.y=running?.666+.042*cos(2*angle-2.136):.708+.009*sin(angle)
 for(let j=0;j<2;j++){
  let phase=(cycle+j*.5+10)%1,F=legs[j].f,{a,b}=arms[j],start=.34
  if(running){
   let v=max(0,(phase-start)/(1-start)),foot=.3162-1.86*min(start,phase)+.6324*motionEase(v,.00,.94)-.046*sin(2*pi*v)
   let rise=sin(pi*v)**1.6*(.245+.088*cos(v*pi))
   plant(j,foot,rise)
   F.rotation.z+=sin(pi*v)**2*(-.61+.86*motionEase(v,.26,.9))
   a.rotation.z=-.62-.925*cos(2*pi*(phase+.08));b.rotation.z=1.23+.17*sin(2*pi*phase)
   a.rotation.x=(j?-1:1)*.16
  }else{
   plant(j,j?.075:-.075,0)
   a.rotation.z=-.125+.055*sin(angle+j);b.rotation.z=.42
  }
 }
 root.position.y-=min(0,bottom())
}
// Solve a vault in local space. Takeoff distance may vary, so anchor the
// hands to the first cabinet edge and keep them there until the push.
function cabinetPose(p){
 let t=p.t,frame=(a,b)=>motionEase(t,a,b),travel=2.57*min(1,max(0,(t-.05)/.9))
 let dx=cos(p.dir),dz=-sin(p.dir)
 let edge=1.03-travel,H=1.205
 for(let [x,z,w,d] of blocks||[]){
  let u=x-p.x,v=z-p.z
  if(Math.abs(u-dx*(.93-travel))>w/2+.271||Math.abs(v-dz*(.93-travel))>d/2+.271)continue
  let nearX=Math.abs(dx)<.001?-100:(u-Math.sign(dx)*w/2)/dx
  let nearZ=Math.abs(dz)<.001?-100:(v-Math.sign(dz)*d/2)/dz
  edge=max(nearX,nearZ)
  break
 }
 let target=edge+.15
 let contact=frame(.13,.277)-frame(.44,.555),support=frame(.068,.269)
 let lean=frame(.01,.20)-frame(.47,.80),shift=frame(.205,.49)
 let aim=target+travel-.69+.319*shift
 let aimLanding=2.57-.14*(1-frame(.653,.811))
 root.position.x=mix(aim*support,aimLanding,frame(.438,.716))-travel
 root.position.z=.185*(frame(.44,.585)-frame(.61,.805))
 let tuck=frame(.018,.099)-frame(.099,.245)
 let armLoad=frame(.095,.274),push=frame(.258,.455),rise=frame(.445,.57)
 let crush=frame(.799,.871)-frame(.871,1)
 let hip=mix(.712-.185*tuck,H-.071,armLoad)+.43*push+.435*rise
 root.position.y=mix(hip,.694-.141*crush,frame(.625,.818))
 let swing=frame(.45,.566)-frame(.595,.787)
 root.rotation.set(-.43*swing,-.72*swing,0)
 body.rotation.z=-1.035*lean-.32*crush+.4*swing
 head.rotation.set(0,.33*swing,.19-body.rotation.z*.6)
 for(let j=0;j<2;j++){
  let {l,k,f}=legs[j],{a,b}=arms[j],lag=j?0:.044
  let fold=frame(.11+lag,.365+lag)-frame(.5+lag,.698+lag)
  let kick=frame(.37+lag,.563+lag)-frame(.59+lag,.802+lag)
  let trail=frame(.1,.25)-frame(.26,.415)
  let knee=.61+2.09*fold+.6*trail
  k.rotation.z=-knee
  l.rotation.z=knee*.5-.75*trail+1.01*kick+.15*fold
  f.rotation.z=-l.rotation.z-k.rotation.z+.31*kick-.31*trail
  a.rotation.set((j?-1:1)*.105,0,.2+.77*lean-.73*swing+.45*crush)
  b.rotation.z=.45
  if(contact>0)reach(j,target,H+.126,contact)
  let grounded=1-frame(.10,.228),land=frame(j?.705:.74,j?.823:.913)
  if(grounded+land>0){
   let pre=[l.rotation.z,k.rotation.z,f.rotation.z],weight=grounded+land
   let anchor=j?.044:-.044
   plant(j,root.position.x+anchor+(land?2.57-travel-root.position.x:0),0)
   ;[l,k,f].forEach((part,n)=>part.rotation.z=mix(pre[n],part.rotation.z,weight))
  }
 }
 let lower=bottom()
 root.position.y-=min(0,lower)
 if(t<.1||t>.905)root.position.y-=max(0,lower)
}
function clothPose(p){
 let flight=p.id===6||p.id===10,run=p.id===2||p.id===13
 let roll=p.id===8,slide=p.id===9
 let pack=(roll||slide)?sin(pi*p.t)**2:0
 let drift=sin(p.dir-(p.facing??p.dir));let clock=run?2*pi*(p.distance??p.t*7.44)/1.86:2*pi*p.t
 let wind=run?.135:flight?.2:slide?.33:.82
 for(let j=0;j<tails.length;j++){
  let side=j?1:-1
  tails[j].forEach((seg,n)=>{
   let wave=clock*(run?1:2)-n*.65+j*.7
   seg.rotation.set(.06*cos(wave),n?.038*cos(wave)-.015*drift:side*.156-.25*drift,n?.077*sin(wave):wind-body.rotation.z+.12*sin(wave))
   seg.scale.setScalar(1-.155*pack)
  })
 }
}
function show(p,echo){
 // The shared rig must be in its own coordinate frame before solving.
 hero.position.set(0,0,0);hero.rotation.y=0;hero.updateMatrixWorld(true)
 pose(p.id===10?0:p.id,p.t)
 root.position.x=0;root.position.z=0
 if(p.id===0||p.id===2||p.id===13)stridePose(p)
 if(p.id===10)cabinetPose(p)
 clothPose(p)
 let yaw=p.facing??p.dir
 if(echo){
  let {w,parts}=echo;w.visible=true;w.position.set(p.x,0,p.z);w.rotation.y=yaw
  src.forEach((o,n)=>{let d=parts[n];d.position.copy(o.position);d.quaternion.copy(o.quaternion);d.scale.copy(o.scale)})
 }else{
  hero.position.set(p.x,0,p.z);hero.rotation.y=yaw
  // Don't bury the real thief underneath five translucent copies at spawn.
  for(let e of pool)if(e.w.visible&&Math.hypot(e.w.position.x-p.x,e.w.position.z-p.z)<.30)e.w.visible=false
 }
}

function display(when,now,replaying=false){
 let planning=mode==='plan',crew=(planning?crewDraft:tracks).map(r=>at(r,when))
 let q=planning?{...home,id:0,dir:0,t:0,facing:0,distance:0}:replaying?at({frames:tape},when):player
 pool.forEach((e,i)=>{e.w.visible=!!crew[i]&&!crew[i].dormant;if(e.w.visible)show(crew[i],e)})
 show(q);hero.visible=!planning
 if(planning)pool.forEach((e,i)=>{e.w.visible=!!crew[i]&&!crew[i].dormant})
 let has=!planning&&(replaying?when>=rubyTime:ruby)
 if(planning||replaying){
 let held=paintPads(planning?crew:[q,...crew],false)
 if(planning)$('preview').textContent=when.toFixed(1)+'s · '+held+'/'+plates.length+' pads'
 for(let a of watch)a.w.position.set(a.x,0,a.z+a.span*sin(when*a.rate))
 shield.visible=!has&&held<plates.length;bonus.visible=planning||when<coinTime
 exit.material.emissive.set(has?0xff9400:0x492a08)
 }
 ripple.visible=!planning&&!replaying&&flash>0;ripple.scale.setScalar(1+(1-flash)*4);ripple.material.opacity=flash
 drawRuby(q,has,now)
 animateRoom(when)
 R.render(S,C)
}
let last=0,renderBudget=0,perfSamples=0,scaled=false
function tune(now){
 if(scaled||mode!=='run'||!started||!last)return
 let ms=now-last
 if(ms<=0||ms>250)return
 renderBudget+=ms;perfSamples++
 if(perfSamples>=32){
  if(renderBudget/perfSamples>37){
   scaled=true
   R.setPixelRatio(min(1,Math.sqrt(995000/(innerWidth*innerHeight))))
   R.setSize(innerWidth,innerHeight)
  }
  perfSamples=renderBudget=0
 }
}
function render(now){
 tune(now);let dt=min(.10,(now-last)/1000);last=now
 if(mode==='run'){
 flash=max(0,flash-dt*2.2)
 while(dt>0&&mode==='run'){let step=min(.016,dt);update(step);dt-=step}
 display(elapsed,now)
 }else if(mode==='plan')display(clockPreview,clockPreview*1000)
 requestAnimationFrame(render)
}
title();requestAnimationFrame(render)
function drawRuby(player,ruby,now){gem.visible=true;glow.intensity=ruby?0:5;
 if(ruby){
   let holding=[0,1,2,13].includes(player.id)
   if(holding){
    for(let j=0;j<2;j++){
     let {a,b}=arms[j]
     a.rotation.set(j?.15:-.15,0,1.21)
     b.rotation.z=.677
    }
    let center=world(arms[0].hand).lerp(world(arms[1].hand),.5)
    gem.position.copy(center);gem.position.y+=.065;gem.scale.set(.302,.291,.302)
   }else{
    gem.position.copy(body.localToWorld(new V(.317,.35,0)));gem.scale.set(.183,.20,.183)
   }
 }
 else{gem.position.set(6,1.22+.075*sin(now*.003),-3);gem.scale.set(.59,.57,.59)}
 gem.rotation.y=now*.002;bonus.rotation.y=now*.003;shield.rotation.y=now*.001
}
function review(){
 let endTime=elapsed,cur=0,roll=true
 mode='review';$('veil').hidden=true;$('hud').hidden=true
 let bar=document.createElement('div');bar.className='box row';bar.id='replay';bar.style.cssText='position:fixed;bottom:2%;left:5%;width:90%;justify-content:center'
 bar.innerHTML='<small>REPLAY</small><button>Pause</button><input type=range min=0 max=1000 value=0 aria-label="Replay timeline" style="flex:1;min-width:85px;accent-color:#68efe9"><strong></strong><button>Done</button>'
 document.body.append(bar)
 let [toggle,done]=bar.querySelectorAll('button'),slider=bar.querySelector('input')
 toggle.onclick=()=>{roll=!roll;toggle.textContent=roll?'Pause':'Play'}
 slider.oninput=()=>{roll=false;toggle.textContent='Play';cur=endTime*slider.value/1000}
 done.onclick=()=>{bar.remove();finish(true)}
 let previous=performance.now()
 function tick(now){
 if(mode!=='review')return
 if(roll)cur=(cur+min(.07,(now-previous)/1000))%endTime
 previous=now;slider.value=1000*cur/endTime;bar.querySelector('strong').textContent=cur.toFixed(1)+'s'
 display(cur,cur*1000,true);requestAnimationFrame(tick)
 }requestAnimationFrame(tick)
}
