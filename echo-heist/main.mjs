import {Scene,OrthographicCamera,WebGLRenderer,PCFSoftShadowMap,Color,FogExp2,Group,SphereGeometry,BoxGeometry,CylinderGeometry,Mesh,MeshStandardMaterial,HemisphereLight,DirectionalLight,MeshBasicMaterial,OctahedronGeometry,Vector3,RingGeometry,PointLight,Quaternion,DoubleSide,TorusGeometry} from "../after-bell/vendor/three.module.js";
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
ball(head,0x443c47,.26,.055,0,.36,.47,.53)
ball(head,0x100f18,.315,.04,0,.344,.417,.49)
let legs=[],arms=[],eyes=[]
for(let s of [-1,1]){
let e=ball(head,0xffe1a5,.609,.02,s*.206,.054,.126,.071);e.rotation.x=s*.26;e.material.emissive.set(0xffd689);eyes.push(e)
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
for(let s of [-1,1]){let p=group(body,-.29,.665,s*.13),arr=[];for(let i=0;i<10;i++){p=group(p,i?-.1:0,0,0);ball(p,amber,-.05,0,0,.093,.048,.114-i*.004);arr.push(p)}tails.push(arr)}
for(let side of [-1,1])ball(body,ink,0,.48,side*.304,.191,.198,.205)
ball(body,boot,-.255,.32,0,.164,.248,.224)
head.scale.setScalar(.72);let ghost=root.clone(),src=[],dst=[];S.add(ghost);root.traverse(o=>src.push(o));ghost.traverse(o=>{dst.push(o);if(o.isMesh){o.material=new MeshBasicMaterial({color:o.material.color.getHex()==0x100f18?0x065361:0x49ffee,transparent:true,opacity:.47});o.castShadow=false}})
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
$('size').onclick=()=>{variant=(variant+1)%3;$('size').textContent=['Low','Medium','High'][variant]}
function adapt(i,t,jump){
 let ramp=(a,b)=>{let z=Math.min(1,Math.max(0,(t-a)/(b-a)));return z*z*(3-2*z)+.31*z*z*(1-z)*(1-z)*(6*z-3)},hold=(a,b,c,d)=>ramp(a,b)-ramp(c,d),arc=(a,b)=>Math.sin(pi*ramp(a,b)),p=root.position
 crate.scale.x=1;lever.position.z=.31;plinth.position.x=1.12
 $('size').hidden=![10,11,15].includes(i)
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
 let low=hold(.03,.29,.68,.99),travel=.72*(1-(1-t)**2)+.28*ramp(0,.86)
 let side=hold(.035,.31,.655,.985)
 root.rotation.set(-.91*side,.15*side,0)
 p.z=.29*side-.17*ramp(.18,.88)
 p.x=-1.68+2.94*travel;body.rotation.z=.69*low;head.rotation.z=-.42*low
 head.rotation.x=.57*side;head.rotation.y=-.23*side
 for(let j=0;j<2;j++){
 let {l,k,f}=legs[j],{a,b}=arms[j]
 l.rotation.z=mix(.31,j?2.32:1.68,low);k.rotation.z=mix(-.62,j?-1.54:-.22,low);f.rotation.z=.31-low*(j?.35:.5)
 a.rotation.z=(j?1.13:-2.17)*low;b.rotation.z=.38+.29*low}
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
let i=id,T=t*pi*2,u=sin(pi*t)**2,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),pulse=(a,b)=>ease((t-a)*7)*(1-ease((t-b)*7)),q=pulse(.07,.78),run=[1,2,3,13,16,20,22,23].includes(i),fast=[2,20,22,23].includes(i),phase=T*(fast?4:2)*(i==22?-1:1)
if(i==23)phase=8*pi*(t<.3?t:t<.7?.3:t-.4)
let x=0,y=.724+.016*sin(T),lean=0,turn=0,roll=0,arm=.04,bend=.38,knee=.56,stride=0,spread=0,tilt=0
if(run){stride=fast?.99:i==3?.48:.55;lean=fast?-.42:i==3?-.55:-.13;bend=fast?1.35:.68;knee=i==3?1.55:.65;y=(i==3?.567:.71)+(fast?.135:.036)*sin(phase)**2;arm=-bend*.49}
crate.visible=[10,11,16].includes(i);crate.position.set(0,.5,0);crate.scale.y=1
plinth.visible=[12,14,15].includes(i);lever.visible=i==15;gem.visible=[12,13,14].includes(i)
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
function tone(n,d=.14,vol=.045,delay=0){if(!sound||!ac)return
let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+delay;o.type='sine';o.frequency.value=n;g.gain.setValueAtTime(vol,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(ac.destination);o.start(s);o.stop(s+d)}
function chord(...ns){ns.forEach((n,i)=>tone(n,.52,.068,i*.085))}
let rubyTime=Infinity,coinTime=Infinity,stage=group(S),hero=group(S),sceneObjects,plates,blocks,lasers,watch,bonus,exit,shield,room,level=0,job,tracks=[],tape=[],player,elapsed,mode='title',keys=new Set(),ruby=false,extra=false,started=false,action,trackNum=0,historyTime=0
hero.add(root);S.fog=null;S.background=new Color(0x111522);let glow=put(S,new PointLight(0xff3b55,5,3.6),6,1.85,-3)
for(let o of [ghost,pad,plinth,crate,...spark])S.remove(o)
Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12});key.shadow.camera.updateProjectionMatrix();key.position.set(4,12,6)
const pool=Array.from({length:5},()=>{let w=group(S),m=ghost.clone(),parts=[];m.traverse(o=>parts.push(o));w.add(m);w.visible=false;return {w,parts}})
function hoop(p,c,x,y,z,r,width=.05){let h=shape(p,new TorusGeometry(r,width,7,48),c,x,y,z,1,1,1);h.rotation.x=pi/2;return h}
function build(){
 if(room){stage.remove(room);room.traverse(o=>{if(o.isMesh&&o!==gem){o.material.dispose();if(o.geometry.type==='TorusGeometry')o.geometry.dispose()}})}
 room=group(stage);let wall=job[7],cream=0xffe2a0,wood=0xb77859
 box(room,wall,0,-.39,0,16.6,.74,10.6)
 box(room,gold,0,-.14,0,16.66,.08,10.66)
 box(room,level%2?0x99604e:0xb37d69,0,-.03,0,16,.06,10)
 for(let x=-7;x<=7;x+=2)box(room,0xde9972,x,.002,0,.016,.005,10)
 for(let z=-4;z<=4;z+=2)box(room,0xde9972,0,.002,z,16,.005,.016)
 box(room,wall,0,1.53,-5.22,16.6,3.12,.4)
 for(let y of [.11,.3,2.83,3.08])box(room,gold,0,y,-4.99,16.6,.065,.08)
 for(let x of [-7.6,-4,-1.9,1.9,4,7.6]){
 box(room,gold,x,1.52,-4.94,.085,3,.09)
 let l=disc(room,cream,x,1.83,-4.83,.116,.92);l.material.emissive.set(0xffa549)
 for(let y of [1.34,2.33])disc(room,gold,x,y,-4.83,.15,.09)}
 for(let x of [-5.8,5.8]){
 box(room,0x202440,x,1.57,-4.93,3,2.37,.1)
 for(let j=-4;j<=4;j++){let h=.25+(.5+.5*sin(j*33+level))*1.2
 box(room,0x414066,x+j*.31,.4+h/2,-4.86,.28,h,.05)
 box(room,cream,x+j*.31,.22+h,-4.81,.086,.085,.04)}
 for(let j of [-1.5,0,1.5])box(room,gold,x+j,1.55,-4.8,.053,2.5,.06)}
 for(let x of [-8.05,8.05]){box(room,wall,x,.31,0,.26,.62,10);box(room,gold,x,.64,0,.28,.05,10)}
 let vault=group(room,0,1.5,-4.94);vault.rotation.x=pi/2
 disc(vault,0x343341,0,.1,0,1.32,.18);hoop(vault,gold,0,.22,0,1.24,.096);hoop(vault,gold,0,.26,0,.53)
 for(let j=0;j<4;j++)box(vault,gold,0,.28,0,1.62,.075,.07).rotation.y=j*pi/4
 disc(vault,gold,0,.34,0,.25,.12)
 // Architectural details outside the walkable area
 for(let s of [-1,1]){
 let x=s*8.36
 for(let z of [-4.45,4.35]){
 disc(room,wall,x,.42,z,.44,.89);disc(room,gold,x,.83,z,.47,.11)
 for(let j=0;j<7;j++){
 let stem=group(room,x,.83,z);stem.rotation.y=j*2.4
 let leaf=ball(stem,j%2?0x43774c:0x68a072,.28,.41+(j%3)*.16,0,.16,.65,.096)
 leaf.rotation.z=-.62-j*.035}}
 }
 if(level===4||level===6){
 for(let x of [-8.9,8.9])for(let j=0;j<8;j++)disc(room,gold,x,.34,j*1.35-4.75,.052,.67)
 for(let x of [-8.9,8.9])box(room,gold,x,.68,0,.055,.055,10)
 if(level===4)S.background.set(0x221a23);if(level===6){S.background.set(0x0c344d);for(let i=0;i<34;i++)box(room,0x27627a,12*sin(i*34),-.8,9*cos(i*13),.84,.04,.08)}
 }else S.background.set(0x111522)
 if(level===5||level===9||level===2){
 for(let r of [2.31,2.44,3.91])hoop(room,gold,0,.012,0,r,.022)
 for(let k=0;k<12;k++){let a=group(room);a.rotation.y=k*pi/6;box(a,gold,0,.01,3.13,.12,.014,.72)}
 }
 if(level===1||level===3||level===7||level===8){
 for(let i=0;i<6;i++){let x=i*2.8-7;box(room,level===8?0x458f92:0xe8ac78,x,.012,0,.055,.01,10)}
 }
 for(let x of [-2.97,2.97]){let fr=group(room,x,1.5,-4.87);box(fr,gold,0,0,0,1.39,1.94,.04);box(fr,ink,0,0,.04,1.29,1.84,.04)
 for(let j=1;j<=3;j++)box(fr,j===2?wall:gold,0,0,.06+j*.025,1.05-j*.195,1.05-j*.195,.026).rotation.z=.785}
 blocks=job[2]
 for(let [x,z,w,d] of blocks){box(room,wall,x,.37,z,w,.74,d);for(let y of [.1,.71])box(room,gold,x,y,z,w+.02,.055,d+.02)
 box(room,0x72283d,x,.76,z,w-.1,.05,d-.1)
 for(let j=-1;j<=1;j++)shape(room,new OctahedronGeometry(),cream,x+j*(w-.45)/3,.91,z+j*(d-.45)/3,.13,.16,.13)
 let glass=box(room,0xffeeee,x,.98,z,w,.45,d);glass.material.transparent=true;glass.material.opacity=.19;glass.castShadow=false}
 plates=job[1].map(([x,z])=>{disc(room,ink,x,.03,z,.8,.065);hoop(room,aqua,x,.085,z,.69);return {x,z,lit:disc(room,0x16888f,x,.076,z,.57,.045),on:false}})
 exit=hoop(room,gold,-6,.045,3,.91,.085);for(let j of [-1,1])box(room,cream,-6+j*.17,.04,3,.46,.04,.084).rotation.y=j*.67
 room.add(gem);gem.position.set(6,1.25,-3);gem.scale.set(.48,.56,.48)
 disc(room,0x763246,6,.21,-3,.66,.42);disc(room,gold,6,.46,-3,.69,.08)
 shield=group(room,6,0,-3)
 for(let y of [.59,1.88])hoop(shield,0xff3152,0,y,0,.79)
 for(let k=0;k<8;k++)disc(shield,0xff3650,.78*cos(k*pi/4),1.22,.78*sin(k*pi/4),.022,1.3)
 bonus=group(room,job[5][0],.67,job[5][1]);disc(bonus,gold,0,0,0,.36,.11).rotation.x=pi/2;box(bonus,cream,0,0,.07,.26,.26,.06).rotation.z=.785
 lasers=job[3].map(([x,z,len,high])=>{let y=high?1.29:.32
 for(let s of [-1,1]){disc(room,ink,x,y/2,z+s*len/2,.13,y);ball(room,high?0xab70ff:0xff4026,x,y,z+s*len/2,.145,.145,.145)}
 let m=box(room,high?0x9832ff:0xff260e,x,y,z,.078,.078,len);m.material.emissive.copy(m.material.color)
 box(room,high?0x65258d:0xa53a28,x,.013,z,.16,.02,len)
 return {x,z,len,high}})
 watch=job[4].map(([x,z,span,rate])=>{let w=group(room);ball(w,ink,0,1.2,0,.44,.36,.44);ball(w,0xff304d,0,1.2,.34,.2,.16,.17);hoop(w,0xff4256,0,.05,0,1.06)
 let m=disc(w,0xff3238,0,.03,0,1.05,.025);m.material.transparent=true;m.material.opacity=.33;return {w,x,z,span,rate}})
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),home={x:-6,z:3},goal={x:6,z:-3}
let flash=0
const ripple=hoop(S,aqua,-6,.08,3,1,.025)
ripple.material.transparent=true
function rewind(){rubyTime=coinTime=Infinity;flash=1;keys.clear();elapsed=0;started=false;action=null;ruby=extra=false;player={...home,dir:0,id:0,t:0};tape=[{...player,at:0}];mode='run';$('veil').hidden=true;$('hud').hidden=false
 $('mission').textContent=String(level+1).padStart(2,'0')+' / '+job[0]
 $('tracks').replaceChildren();tracks.forEach((rec,j)=>{let b=document.createElement('button');b.textContent='↺ '+rec.num+'  ×';b.title='Erase Echo '+rec.num+' and restart this loop';b.onclick=()=>{tracks.splice(j,1);rewind();tone(215)};$('tracks').append(b)})
 update(0)}
function record(){if(mode!=='run'||elapsed<.05||action)return
 if(tracks.length===5){menu('Full crew','Remove an Echo with its × button before saving another route.',[['Resume',resume]]);return}
 tracks.push({num:++trackNum,frames:tape});chord(880,660,440);rewind()}
function at(rec,time){
 let a=rec.frames,l=0,r=a.length-1
 while(l<r){let m=(l+r+1)>>1;if(a[m].at<=time)l=m;else r=m-1}
 let v=a[l],n=a[l+1]
 if(!n)return {...v,id:0,t:time%1}
 let k=(time-v.at)/(n.at-v.at||1)
 return {...v,x:mix(v.x,n.x,k),z:mix(v.z,n.z,k)}}
const down=(k,a)=>Number(keys.has(k)||keys.has(a))
function moveKey(){let x=down('d','arrowright')-down('a','arrowleft'),z=down('s','arrowdown')-down('w','arrowup'),h=Math.hypot(x,z)||1;return [x/h,z/h]}
function blocked(x,z){return blocks.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.27&&Math.abs(z-b)<d/2+.27)}
function startMove(id){
 if(action||mode!=='run')return
 let [x,z]=moveKey();if(!x&&!z){x=cos(player.dir);z=-sin(player.dir)}
 if(id===10){
 if(!blocked(player.x+x*.93,player.z+z*.93)||blocked(player.x+x*2.57,player.z+z*2.57)||Math.abs(player.x+x*2.57)>7.55||Math.abs(player.z+z*2.57)>4.55){tone(145);return}}
 started=true;player.dir=Math.atan2(-z,x)
 action={id,x,z,age:0,dur:({6:.84,8:.57,9:.79,10:.83})[id],len:({6:3.35,8:2.55,9:3.35,10:2.57})[id]}
 tone(id===6?522:277)}
function update(dt){
 if(mode!=='run')return
 let [x,z]=moveKey(),p=player,prev=elapsed
 if(x||z)started=true
 if(started)elapsed+=dt
 let travel=dt*4.35
 if(action){let a=action;a.age+=dt;p.id=a.id;p.t=min(1,a.age/a.dur);x=a.x;z=a.z
 let k=a.id===6?.2:a.id===9?.1:.05
 travel=a.len*(max(0,min(1,(p.t-k)/(1-2*k)))-max(0,min(1,((a.age-dt)/a.dur-k)/(1-2*k))))
 }else{p.id=x||z?(ruby?13:2):0;p.t=(elapsed*.56)%1
 if(x||z)p.dir=Math.atan2(-z,x)}
 for(let j=0;j<3;j++){
 let nx=max(-7.55,min(7.55,p.x+x*travel/3)),nz=max(-4.55,min(4.55,p.z+z*travel/3))
 if(p.id===10||!blocked(nx,p.z))p.x=nx
 if(p.id===10||!blocked(p.x,nz))p.z=nz}
 if(action&&p.t>=1)action=null
 if(elapsed>prev)tape.push({...p,at:elapsed})
 let echoes=tracks.map(r=>at(r,elapsed))
 let count=0,standing=false
 for(let a of plates){
 let hit=dist(a,p)<.82&&!action;standing||=hit
 let lit=hit||echoes.some(q=>dist(a,q)<.82&&![6,10].includes(q.id))
 if(lit&&!a.on)tone(660);a.on=lit;if(lit)count++;a.lit.material.color.set(lit?0xbaff91:0x157687);a.lit.material.emissive.set(lit?0x55bc37:0x02383d)}
 for(let a of lasers)if(Math.abs(p.x-a.x)<.14&&Math.abs(p.z-a.z)<a.len/2+.04&&!(a.high?p.id===9&&p.t>.17&&p.t<.86:p.id===6&&p.t>.23&&p.t<.77))return fail(a.high?'Slide under violet beams with C. Start about two steps back.':'Jump over red beams with Space. Start about two steps back.')
 for(let a of watch){a.w.position.set(a.x,0,a.z+a.span*sin(elapsed*a.rate));if(dist(p,a.w.position)<1.07)return fail('Wait for the red patrol circle to pass. Echoes can cross it safely.')}
 shield.visible=count<plates.length&&!ruby
 if(!shield.visible&&!ruby&&dist(p,goal)<.9){rubyTime=elapsed;ruby=true;chord(659,830,988)}
 if(!extra&&dist(p,bonus.position)<.7){coinTime=elapsed;extra=true;tone(1100)}
 gem.visible=!ruby;bonus.visible=!extra;exit.material.emissive.set(ruby?0xff9400:0x492a08)
 if(ruby&&dist(p,home)<.94)return finish()
 if(elapsed>=30){action=null;return fail('The 30-second loop expired. Save this route or retry.',true)}
 if(Math.floor(prev*2)<Math.floor(elapsed*2)){let beat=Math.floor(elapsed*2);tone([110,165,220,165,130.81,196,246.94,196][beat%8],.32,.016);if(elapsed>25)tone(880,.08)}
 $('time').textContent=(30-elapsed).toFixed(1)+'s'
 $('meter').style.width=(100-elapsed*100/30)+'%'
 $('task').textContent=(ruby?'Return to the gold ring':!shield.visible?'Take the ruby':standing?'Press R or Save Echo now':!started&&!tracks.length?'Move to a cyan pad':count+' / '+plates.length+' pads • Hold each with an Echo')+(extra?'  ◆':'')
}
function menu(title,msg,opts){keys.clear();mode='menu';$('hud').hidden=true;$('veil').hidden=false;$('card').className='';$('card').innerHTML='<small>Echo Heist &nbsp; / &nbsp; '+(level+1)+' of 10</small><h2>'+title+'</h2><p>'+msg+'</p><div class=row></div>'
 let row=$('card').lastChild;opts.forEach(([txt,fn],j)=>{let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{if(!ac)try{ac=new AudioContext()}catch{}ac?.resume();fn()};if(!j)b.className='primary';row.append(b)})}
function resume(){mode='run';$('veil').hidden=true;$('hud').hidden=false}
function fail(reason,timeout=false){chord(220,155,110);menu(timeout?'Time slipped':'Caught',reason+' Your saved Echoes are safe.',[['Retry loop',rewind],...(timeout&&tracks.length<5?[['Save Echo',()=>{resume();record()}]]:[]),['Missions',list]])}
function finish(){let score=1+(extra?1:0)+(elapsed<=job[6]&&tracks.length<=plates.length?1:0),old=records[level]||{}
 records[level]={score:max(score,old.score||0),time:min(old.time||31,elapsed)}
 try{localStorage.echoArcadeV1=JSON.stringify(records)}catch{}
 chord(440,554,659,880,1108)
 menu(level===9?'The vault is yours':'Clean getaway','<strong>'+'★'.repeat(score)+'☆'.repeat(3-score)+'</strong> &nbsp; '+elapsed.toFixed(2)+'s · '+tracks.length+' Echoes<br>'+ (extra?'◆ Gold token collected':'◇ Find the gold token on your final run')+'<br>Speed star · '+job[6]+'s or less with at most '+plates.length+' Echoes.',[level<9?['Next heist',()=>brief(level+1)]:['Credits',credits],['Watch replay',review],['Play again',()=>brief(level)],['Missions',list]])}
function credits(){menu('All ten jobs complete','One thief. A crew made of stolen seconds. You recovered the Time Vault and returned the city’s missing minute.<br><br>Daft Arcade · Built with Three.js',[['Missions',list],['Title',title]])}
function brief(n){level=n;job=jobs[n];tracks=[];trackNum=0;build();rewind()
 menu(job[0],'Leave an Echo on '+(plates.length===1?'the cyan pad':'each of the '+plates.length+' cyan pads')+'. Press <b>R</b> while standing on a pad to save your route. Your Echo repeats it and stays there. Once all pads glow green, grab the ruby and return to the gold ring.'+(lasers.length?'<br><br><strong>Red</strong> · Space to jump &nbsp; <b>Violet</b> · C to slide. Start about two steps back.':'')+(watch.length?'<br>Avoid the moving red circles.':'')+'<br><br>★ Escape &nbsp; ★ Bring the coin &nbsp; ★ Beat '+job[6]+'s using '+plates.length+(plates.length===1?' Echo':' Echoes'),[['Start heist',resume],['Controls',()=>help(()=>brief(n))],['Missions',list]])}
function list(){menu('Choose a heist','Stars and fastest escapes are saved on this device.',[['Title',title]])
 let g=document.createElement('div');g.id='grid';$('card').insertBefore(g,$('card').lastChild)
 jobs.forEach(([name],i)=>{let b=document.createElement('button'),r=records[i];b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small> '+name+'<br><strong>'+(r?'★'.repeat(r.score)+' '+r.time.toFixed(1)+'s':'—')+'</strong>';b.onclick=()=>brief(i);g.append(b)})}
function help(back){menu('One thief, many timelines','<b>WASD or arrows</b> move. The clock starts on your first move. Run onto a cyan pad and press <b>R</b>. The room resets. Watch your blue double follow your route. Repeat for every pad, then steal the ruby and return to the start.<br><br><b>Space</b> jump red beams · <b>C</b> slide under violet · <b>Shift</b> roll · <b>V</b> vault a narrow case while facing it.<br><br><b>T</b> retries without recording. Tap × on an Echo to erase its route and restart. Up to five routes per room. <b>Esc</b> pauses. On mobile, use the on-screen buttons.',[['Back',back]])}
function title(){let n=jobs.findIndex((_,i)=>!records[i]);menu('','Steal a ruby with a crew made of your past selves. Ten rooms. Thirty seconds per loop.',[[n>0?'Continue':'Play',()=>brief(max(0,n))],['Missions',list],['How to play',()=>help(title)]])
 $('card').className='title';$('card').firstChild.textContent='DAFT ARCADE   /   TIME-LOOP PUZZLE';$('card').querySelector('h2').outerHTML='<h1>ECHO<br><strong>HEIST</strong></h1>';$('card').lastChild.insertAdjacentHTML('beforeend','<a href="/">Arcade ↗</a>')}
function pause(){if(mode==='run')menu('Time suspended','The current loop is paused.',[['Resume',resume],['Retry loop',rewind],['Reset crew',()=>brief(level)],['Help',()=>help(resume)],['Missions',list]])}
function press(k){if(mode!=='run')return;keys.add(k);if(k==='r')record();if(k==='t')rewind();if(k==='escape')pause();let a={' ':6,c:9,v:10,shift:8}[k];if(a)startMove(a)}
window.onkeydown=e=>{if(mode!=='run'||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();if(!e.repeat)press(e.key.toLowerCase())}
window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=pause
for(let b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(b.dataset.k)};b.onlostpointercapture=()=>keys.delete(b.dataset.k)}
$('retry').onclick=rewind;$('bank').onclick=record;$('pause').onclick=pause;$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound':'Muted';tone(523)}
function resize(){let a=innerWidth/innerHeight,h=max(innerHeight<530?7.6:7.05,9.35/a)
 Object.assign(C,{left:-h*a,right:h*a,top:h,bottom:-h});C.position.set(0,19,15);C.lookAt(0,.42,0);C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)}
window.onresize=resize;resize()
function show(p,echo){
 pose(p.id,p.t)
 root.position.x=0;root.position.z=0
 if(echo){let {w,parts}=echo;w.visible=true;w.position.set(p.x,0,p.z);w.rotation.y=p.dir;src.forEach((o,n)=>{let d=parts[n];d.position.copy(o.position);d.quaternion.copy(o.quaternion);d.scale.copy(o.scale)})}
 else{hero.position.set(p.x,0,p.z);hero.rotation.y=p.dir}
}
let last=0
function render(now){let dt=min(.06,(now-last)/1000);last=now;let dtReal=dt
 if(mode==='run'){while(dt>0&&mode==='run'){let step=min(.016,dt);update(step);dt-=step}
 pool.forEach((e,i)=>{e.w.visible=i<tracks.length;if(e.w.visible)show(at(tracks[i],elapsed),e)})
 flash=max(0,flash-dtReal*2.2);ripple.visible=flash>0;ripple.scale.setScalar(1+(1-flash)*4);ripple.material.opacity=flash
 show(player)
 drawRuby(player,ruby,now)
 R.render(S,C)}
 requestAnimationFrame(render)}
title();requestAnimationFrame(render)
function drawRuby(player,ruby,now){gem.visible=true;glow.intensity=ruby?0:5;
 if(ruby){gem.visible=true;gem.position.set(player.x,2.26+root.position.y-.72,player.z);gem.scale.setScalar(.25)}
 else{gem.position.set(6,1.22+.075*sin(now*.003),-3);gem.scale.set(.59,.57,.59)}
 gem.rotation.y=now*.002;bonus.rotation.y=now*.003;shield.rotation.y=now*.001
}
function review(){
 let endTime=elapsed,cur=0,roll=true
 mode='review';$('veil').hidden=true;$('hud').hidden=true
 let bar=document.createElement('div');bar.className='box row';bar.style.cssText='position:fixed;bottom:2%;left:5%;width:90%;justify-content:center'
 bar.innerHTML='<small>REPLAY</small><button>Pause</button><input type=range min=0 max=1000 value=0 aria-label="Replay timeline" style="flex:1;min-width:85px;accent-color:#68efe9"><strong></strong><button>Done</button>'
 document.body.append(bar)
 let [toggle,done]=bar.querySelectorAll('button'),slider=bar.querySelector('input')
 toggle.onclick=()=>{roll=!roll;toggle.textContent=roll?'Pause':'Play'}
 slider.oninput=()=>{roll=false;toggle.textContent='Play';cur=endTime*slider.value/1000}
 done.onclick=()=>{bar.remove();finish()}
 let previous=performance.now()
 function tick(now){
 if(mode!=='review')return
 if(roll)cur=(cur+min(.07,(now-previous)/1000))%endTime
 previous=now;slider.value=1000*cur/endTime;bar.querySelector('strong').textContent=cur.toFixed(1)+'s'
 let crew=tracks.map(r=>at(r,cur)),q=at({frames:tape},cur)
 pool.forEach((e,i)=>{e.w.visible=!!crew[i];if(e.w.visible)show(crew[i],e)})
 show(q);drawRuby(q,cur>=rubyTime,now);bonus.visible=cur<coinTime
 let held=0
 for(let a of plates){let on=[q,...crew].some(h=>dist(a,h)<.82&&![6,10].includes(h.id));a.lit.material.emissive.set(on?0x55bc37:0x02383d);a.lit.material.color.set(on?0xbaff91:0x157687);if(on)held++}
 shield.visible=cur<rubyTime&&held<plates.length
 for(let a of watch)a.w.position.z=a.z+a.span*sin(cur*a.rate)
 R.render(S,C);requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
