// Ander's FPS Chess · Original procedural sound design. All timing uses the audio clock.
let ctx, fxBus, musicBus, distant, noise, strings, scoreBus;
let mix = [.8, .28], where = 'home', tick = 0, next = 0, lastHover = -1;
const shots = new Map();
const clamp = (n, d) => Number.isFinite(+n) ? Math.min(1,Math.max(0,+n)) : d;
const pitch = n => 440 * 2 ** ((n-69)/12);
const gain = (n, out) => { const g = ctx.createGain(); g.gain.value=n; g.connect(out); return g; };
function filter(type,hz,q,out) {
  const f=ctx.createBiquadFilter();
  f.type=type; f.frequency.value=hz; f.Q.value=q; f.connect(out); return f;
}
function resume() {
  if(ctx && ctx.state!=='running' && ctx.state!=='closed' && !document.hidden)
    ctx.resume().catch(()=>{});
}

export function unlock() {
  if (ctx) { resume(); return; }
  if (typeof window==='undefined') return;
  const AC=window.AudioContext || window.webkitAudioContext;
  if(!AC) return;
  try {
    ctx=new AC({latencyHint:'interactive'});
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-9; limiter.knee.value=9; limiter.ratio.value=5;
    limiter.attack.value=.003; limiter.release.value=.13;
    limiter.connect(ctx.destination);
    fxBus=gain(mix[0],limiter);
    musicBus=gain(mix[1],limiter);
    distant=filter('lowpass',2350,.55,fxBus);

    // A short, diffuse stone chamber with defined early reflections.
    const room=ctx.createConvolver(), sr=ctx.sampleRate;
    const ir=ctx.createBuffer(2,Math.ceil(sr*1.7),sr);
    for(let c=0;c<2;c++){
      const data=ir.getChannelData(c);
      let v=0;
      for(let i=Math.floor(.022*sr); i<data.length; i++){
        v=.76*v+.24*(Math.random()*2-1);
        data[i]=v*(1-i/data.length)**4;
      }
      for(const s of [.035,.064,.119,.175]) data[Math.floor((s+c*.006)*sr)]+=5-19*s;
    }
    room.buffer=ir;
    room.connect(limiter); // Wet sends share the same post-volume room.
    fxBus.connect(gain(.14,room)); musicBus.connect(gain(.58,room));

    noise=ctx.createBuffer(1,sr,sr);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    strings=ctx.createPeriodicWave(new Float32Array(11),
      Float32Array.from([0,1,.41,.26,.08,.11,.09,.035,.022,.014,.008]));
    resume();
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) ctx.suspend().catch(()=>{}); else resume();
    });
    resetScore();
    setInterval(schedule,75);
  } catch { if(ctx) ctx.close().catch(()=>{}); ctx=null; }
}
export function volume(fx,music) {
  const musicWasOff=!mix[1];
  mix=[clamp(fx,mix[0]),clamp(music,mix[1])];
  if(!ctx) return;
  fxBus.gain.setTargetAtTime(mix[0],ctx.currentTime,.018);
  musicBus.gain.setTargetAtTime(mix[1],ctx.currentTime,.04);
  if(musicWasOff && mix[1]) resetScore();
}
export function scene(name) {
  if(!['home','board','arena'].includes(name) || name===where) return;
  where=name;
  if(ctx) resetScore();
}
function play(src,out,t,d,a,attack=0.003,pan=0) {
  let dest=out;
  if(pan && ctx.createStereoPanner){
    dest=ctx.createStereoPanner(); dest.pan.value=pan; dest.connect(out);
  }
  const env=gain(0,dest);
  env.gain.setValueAtTime(0,t);
  env.gain.linearRampToValueAtTime(a,t+attack);
  env.gain.exponentialRampToValueAtTime(a*.002,t+d);
  src.connect(env); src.start(t); src.stop(t+d+.004);
}
function tone(t,f,end,a,d,type='sine',attack=.003,out=fxBus,pan=0) {
  const src=ctx.createOscillator();
  if(typeof type==='string') src.type=type; else src.setPeriodicWave(type);
  src.frequency.setValueAtTime(f,t);
  if(f!==end) src.frequency.exponentialRampToValueAtTime(end,t+d*.68);
  play(src,out,t,d,a,attack,pan);
}
function gust(t,hz,end,a,d,q=.75,attack=.002,out=fxBus) {
  const src=ctx.createBufferSource(); src.buffer=noise; src.loop=true;
  src.playbackRate.value=.88+.25*Math.random();
  const f=filter('bandpass',hz,q,out);
  f.frequency.setValueAtTime(hz,t); f.frequency.exponentialRampToValueAtTime(end,t+d);
  play(src,f,t,d,a,attack);
}

// Muzzle transient, falling pressure wave, hot air, reflected report and cycling action.
// Pre-render once per weapon so automatic fire is a single inexpensive voice per round.
const guns={
  P:[123,.155,.34,1,.09], N:[80,.31,.23,1.3,.34], B:[110,.46,.64,1.18,.41],
  R:[82,.187,.18,1,.07], Q:[157,.12,.45,.85,.058], K:[97,.29,.53,1.12,.22]
};
function shotBuffer(key){
  if(shots.has(key)) return shots.get(key);
  const [body,len,edge,power,action]=guns[key], rate=32000;
  const buf=ctx.createBuffer(1,Math.ceil((len*2.3+.22)*rate),rate), data=buf.getChannelData(0);
  let mid=0,bass=0,prev=0,phase=0;
  for(let i=0;i<data.length;i++){
    const s=i/rate, n=Math.random()*2-1;
    mid+=(n-mid)*edge; bass+=(mid-bass)*.052;
    phase+=Math.PI*2*body/rate*(.55+2.7*Math.exp(-s*75));
    const crack=(n-prev)*1.6*Math.exp(-s*143)*edge;
    const air=(mid*1.13+bass*2.1)*Math.exp(-s*3.8/len);
    const wave=(.45*Math.sin(phase)+.23*Math.sin(phase*1.73))*Math.exp(-s*5/len);
    let v=crack+air+wave;
    if(s>action) v+=(n-mid)*Math.exp((action-s)*105)*.31;
    if(s>action+.049) v+=mid*Math.exp((action+.049-s)*84)*.38;
    if(key==='N') for(const dt of [.009,.019,.033]) if(s>=dt) v+=.48*n*Math.exp((dt-s)*62);
    if(key==='B' && s>.045) v+=.06*Math.sin(6600*s-3600*s*s)*Math.exp((.045-s)*12);
    if(i>=2128) v+=.19*data[i-2128];
    if(i>=4353) v+=.115*data[i-4353];
    data[i]=.84*Math.tanh(v*1.42*power)*Math.min(1,i/10); prev=n;
  }
  shots.set(key,buf); return buf;
}
function clack(t,power) {
  gust(t,2470,940,.34*power,.07,1.2);
  tone(t,912,410,.135*power,.064,'triangle');
  tone(t,287,186,.24*power,.103);
  tone(t,172,89,.29*power,.16);
}
export function sound(name,piece='P') {
  if(!ctx || !mix[0] || ctx.state==='closed' || document.hidden) return;
  const t=ctx.currentTime;
  switch(name) {
    case 'tick':
      if(t-lastHover<.066) return;
      lastHover=t; tone(t,810,670,.073,.047); gust(t,3600,2300,.084,.033); break;
    case 'tap':
      clack(t,.42); tone(t,740,760,.09,.11); break;
    case 'select':
      clack(t,.56); tone(t,554,587,.11,.17); tone(t+.044,880,880,.058,.21); break;
    case 'move':
      gust(t,810,1410,.12,.11,1,.018);
      clack(t+.04,.94); tone(t+.076,416,415,.043,.36); break;
    case 'capture': case 'start': {
      const a=name==='start';
      gust(t,350,2770,.29,.41,.88,.075);
      tone(t,82,46,.41,.98,'sine',.013);
      tone(t+.089,a?220:147,a?220:145,.176,.88,strings,.028);
      tone(t+.089,a?330:155,a?330:146,.135,.72,strings,.034);
      clack(t+.089,1); break;
    }
    case 'count': case 'go': {
      const f=name==='go'?880:440;
      tone(t,f,f,.18,.315,'triangle'); tone(t,f*2,f*2,.062,.123);
      if(f>440) tone(t,175,58,.31,.46); break;
    }
    case 'shot': case 'enemy': {
      const key=String(piece).toUpperCase(), src=ctx.createBufferSource(), far=name==='enemy';
      src.buffer=shotBuffer(Object.hasOwn(guns,key)?key:'P');
      src.playbackRate.value=(far ? .84 : .96)+Math.random()*.09;
      src.connect(gain(far ? .56 : .91,far?distant:fxBus)); src.start(); break;
    }
    case 'hit':
      tone(t,1720,1410,.15,.087); tone(t+.026,2470,2320,.095,.086);
      gust(t,5600,2900,.23,.071); break;
    case 'hurt':
      gust(t,960,110,.57,.33); tone(t,180,48,.42,.41,strings); break;
    case 'kill':
      gust(t,5600,430,.46,.38); tone(t,158,44,.46,.74);
      for(let i=0;i<4;i++) tone(t+i*.042,660+i*220,660+i*220,.115,.38,'triangle');
      break;
    case 'reload':
      gust(t,2340,510,.29,.19); clack(t+.083,.72); gust(t+.21,530,1840,.195,.22); break;
    case 'ready':
      clack(t,.57); gust(t+.042,4900,2640,.29,.093); tone(t+.05,1370,820,.07,.129); break;
    case 'dash':
      gust(t,1700,150,.38,.55,.86,.044); tone(t,175,48,.2,.4); break;
    case 'jump':
      gust(t,240,1080,.31,.36,1,.028); tone(t,93,174,.093,.22); break;
    case 'win': case 'lose': case 'draw': {
      const melody={win:[50,57,62,66,69,74], lose:[50,53,52,49,45,38], draw:[50,57,62,57]}[name];
      tone(t,115,38,.32,.93); gust(t,2600,520,.18,1.35);
      melody.forEach((n,i)=>{
        const last=i===melody.length-1, h=pitch(n), s=t+i*.133;
        tone(s,h,h,.18,last?2.8:1.1,strings,.034);
        tone(s,h/2,h/2,.11,last?2.9:.99,'triangle',.042);
      }); break;
    }
  }
}

// Eight bars in D minor. The same motif recurs in all three arrangements.
const chords=[
  [38,45,53,60,62],[34,41,50,57,62],[33,41,48,53,60],[36,43,52,55,62],
  [38,45,53,57,64],[31,43,50,58,62],[34,41,50,57,65],[33,40,49,55,64]
];
function resetScore() {
  const old=scoreBus;
  if(old) {
    old.gain.setTargetAtTime(0,ctx.currentTime,.14);
    setTimeout(()=>old.disconnect(),940);
  }
  scoreBus=gain(0,musicBus);
  scoreBus.gain.setTargetAtTime(1,ctx.currentTime,.24);
  tick=0; next=ctx.currentTime+.037; schedule();
}
function schedule() {
  if(!ctx || ctx.state!=='running' || document.hidden) return;
  const battle=where==='arena', board=where==='board', step=30/(battle?126:board?66:82);
  if(next<ctx.currentTime-.04) next=ctx.currentTime+.01;
  while(next<ctx.currentTime+.24) {
    const i=tick%8, bar=(tick>>3)%8, c=chords[bar], t=next;
    tick++; next+=step;
    if(!mix[1]) continue;
    const note=(n,amp,dur,atk,pan,wave=strings)=>{
      const hz=pitch(n);
      tone(t,hz,hz,amp,dur*step,wave,atk,scoreBus,pan);
    };
    if(i===0) {
      note(c[0],.235,14,.24,-.08);
      note(c[1],.13,16,.54,.45);
      note(c[2],.107,17,.66,-.52);
      note(c[3]+.064,.095,17,.76,.51);
      if(!board || !(bar%2)) {
        tone(t,127,40,.34,.76,'sine',.01,scoreBus);
        gust(t,420,84,.23,.61,.71,.012,scoreBus);
      }
    }
    if(battle) {
      note(c[i===6?2:i%2?1:0]+12,i%2 ? .091 : .148,1.68,.019,i%2 ? .28 : -.24);
      if(i===3 || i===6) {
        tone(t,145,49,.24,.38,'sine',.007,scoreBus);
        gust(t,1460,140,.19,.33,.8,.009,scoreBus);
      }
      if(i===4) note(c[4],.096,8,.2,.21);
    } else if(i===3 || (i===6 && !board)) {
      const n=c[i===3?4:3]+(bar%2?0:12);
      note(n,board ? .065 : .116,6,.012,.3,'triangle');
      note(n+19,.025,2,.005,-.3,'sine');
    }
  }
}
