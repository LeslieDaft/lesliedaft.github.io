import {$,clamp,icon,levels,preload,sprite,weapons} from './data.js';
import {scene,sound,unlock,volume} from './audio.js';
import {initial,moves,outcome,choose,play,threatened,coord} from './rules.js';
import * as board from './board.js';
import * as arena from './arena.js';
const dlg=$('#dialog'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=()=>matchMedia('(pointer:coarse)').matches;
const prefKey='ander-settings-v1',saveKey='ander-match-v1';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,o){try{if(o==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(o));return true}catch{return false}}
const settings={difficulty:1,music:.21,fx:.73,sensitivity:1,muted:false,...read(prefKey)};
let match=read(saveKey),view='home',dismiss=null,busy=false,noticeTimer=0,timer=0,quick=false,enemyType,playerType;
if(!match?.state?.board||match.state.board.length!==64)match=null;
function escapeLog(t){return String(t).replace(/[^0-9a-hKQRBNO×=✕ -]/g,'')}
document.querySelectorAll('[data-i]').forEach(b=>b.innerHTML=icon(b.dataset.i));
function paintPrefs(){
 const {muted,fx,music,difficulty}=settings;
 $('#level b').textContent=levels[difficulty];
 if(view==='board'&&$('#enemy small'))$('#enemy small').textContent='CPU · '+levels[difficulty];
 $('#sound').innerHTML=icon(muted?'mute':'sound');
 $('#sound').title=muted?'Unmute':'Mute';$('#sound').setAttribute('aria-label',$('#sound').title);
 volume(muted?0:fx,muted?0:music);
 $('#play b').textContent=match?'Resume match':'Play match'
}
function saveSettings(){write(prefKey,settings);paintPrefs()}
function notify(t,ms=1700){
 clearTimeout(noticeTimer);$('#notice').textContent=t;$('#notice').hidden=false;noticeTimer=setTimeout(()=>$('#notice').hidden=true,ms)
}
function show(screen){
 view=screen;document.body.dataset.view=view;scene(screen);
 for(let name of ['home','board','arena'])$('#'+name).hidden=name!==screen;
 $('#pause').hidden=screen==='home';$('#notice').hidden=true;
 if(view==='board')board.resizeBoard();paintPrefs()
}
function close(){dlg.close();dismiss=null}
function modal(title,sub,body,actions=[],cancel=null,wide=false){
 dismiss=cancel;dlg.className=wide?'wide':'';
 dlg.innerHTML=(cancel?'<button class="icon" aria-label="Close">'+icon('close')+'</button>':'')+
 '<small>'+sub+'</small><h2 id="dialog-title">'+title+'</h2>'+body+(actions.length?'<div class="dialog-actions"></div>':'');
 if(cancel)dlg.querySelector('.icon').onclick=cancel;
 for(let [name,fn,cls] of actions){
  let b=document.createElement('button');b.textContent=name;b.className=cls||'option';b.onclick=fn;dlg.querySelector('.dialog-actions').append(b)
 }
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 const f=dlg.querySelector('.solid,.on,.load');if(f)f.focus({preventScroll:true})
}
dlg.oncancel=e=>{e.preventDefault();dismiss?.()};
dlg.onclick=e=>{let b=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dismiss?.()};
window.addEventListener('pointerdown',unlock,{passive:true});window.addEventListener('keydown',unlock);
document.addEventListener('click',e=>{if(e.target.closest('button'))sound('tap')},true);
document.addEventListener('pointerover',e=>{if(e.target.closest('button')&&!e.target.closest('button').contains(e.relatedTarget))sound('tick')});
function difficultyRow(){
 return '<div class="row">'+levels.map((n,i)=>'<button class="option '+(settings.difficulty===i?'on':'')+'" aria-pressed="'+(settings.difficulty===i)+'" data-level="'+i+'">'+n+'</button>').join('')+'</div>'
}
function wireDifficulty(cb){
 dlg.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{settings.difficulty=+b.dataset.level;saveSettings();cb()})
}
function chooseDifficulty(){
 modal('CPU difficulty','Match & quick duel',difficultyRow()+'<p>'+['A forgiving opponent with slower shots and more time between attacks.','An aggressive chess opponent with balanced aim and movement speed.','A deeper chess search, faster movement and more accurate fire.'][settings.difficulty]+'</p>',[['Done',close,'solid']],close);
 wireDifficulty(chooseDifficulty)
}
function config(back=close){
 const slider=(title,k,min,max)=>'<label>'+title+'<input type="range" min="'+min+'" max="'+max+'" step="0.01" data-key="'+k+'" value="'+settings[k]+'"></label>';
 modal('Settings',"Ander's FPS Chess",'<h3>CPU difficulty</h3>'+difficultyRow()+slider('Aim sensitivity','sensitivity',.25,2.5)+slider('Sound effects','fx',0,1)+slider('Music','music',0,1)+'<button class="option" id="muted">'+(settings.muted?'Unmute audio':'Mute audio')+'</button>',[['Done',back,'solid']],back);
 wireDifficulty(()=>config(back));dlg.querySelectorAll('input').forEach(i=>i.oninput=()=>{settings[i.dataset.key]=+i.value;if(i.dataset.key!=='sensitivity'){settings.muted=false;$('#muted').textContent='Mute audio'}saveSettings()});
 $('#muted').onclick=()=>{settings.muted=!settings.muted;saveSettings();config(back)}
}
function help(back=close){
 const controls=coarse()?[['Move','Left stick'],['Aim','Drag screen'],['Fire & aim','Drag fire button'],['Zoom','Scope button'],['Reload','Circular icon'],['Jump / dash','Up / double chevron']]:[['Move','W A S D'],['Aim','Mouse / arrows'],['Fire','Left click / F'],['Zoom','Right click / Z'],['Jump','Space'],['Dash','Shift'],['Reload','R'],['Pause','Esc / P']];
 modal('How to play','Capture the king','<div class="split"><div><h3>On the board</h3><p>You play White. Select a piece, then a marked square. Red squares start a duel. If you defend successfully, the attacker falls and you stay put.</p><p>Win by defeating the black king. Kings can move into danger. Castling and en passant are available. Pawns promote to queens automatically.</p></div><div><h3>In the arena</h3>'+controls.map(([a,b])=>'<div class="kbd">'+a+'<b>'+b+'</b></div>').join('')+'</div></div><p>Aim high for extra damage. Dodge incoming fire or use the pillars for cover. After 35 seconds, the higher health percentage wins. The defender wins a tie.</p>',[['Got it',back,'solid']],back,true)
}
function pause(){
 if(view==='home'||busy&&view==='board'||dlg.open)return;
 if(view==='arena'){arena.hold();return}pauseMenu()
}
function pauseMenu(){
 const fighting=view==='arena',resume=()=>{close();if(fighting)arena.resume()};
 const actions=[['Resume',resume,'solid'],['How to play',()=>help(pauseMenu)],['Settings',()=>config(pauseMenu)]];
 if(fighting&&!quick)actions.push(['Concede duel',()=>{arena.stop();close();resolveDuel({won:false})},'textlink']);
 else if(fighting)actions.push(['Choose piece',()=>{arena.stop();show('home');quickMenu()}],['Main menu',home,'textlink']);
 else actions.push(['Main menu',home],['Restart match',()=>restart(pauseMenu),'textlink']);
 const stats=fighting?'':'<p>Move '+(1+Math.floor(match.state.ply/2))+' &nbsp; · &nbsp; Duels won '+match.taken.w.length+' &nbsp; · &nbsp; Lost '+match.taken.b.length+'</p>';
 modal('Paused',fighting?'First-person duel':'Chess match',stats,actions,resume)
}
function home(){clearTimeout(timer);arena.stop();close();show('home');busy=false}
function restart(back){
 modal('New match?','Start over','<p>This will replace your current match and return all pieces to their starting squares.</p>',[['Start new match',newGame,'solid'],['Keep playing',back]],back)
}
function newGame(){
 match={state:initial(),log:[],taken:{w:[],b:[]},last:null,pending:null};
 write(saveKey,match);enterMatch()
}
function enterMatch(){
 close();busy=false;quick=false;show('board');boardState();$('#grid').focus({preventScroll:true});
 if(match.pending)previewDuel();else next()
}
function boardState(){
 const {state,taken,log,last}=match;
 board.boardState(state,last,onPick);
 $('#round').textContent='Move '+String(Math.floor(state.ply/2)+1).padStart(2,'0');
 $('#turn').textContent=state.turn==='w'?'Your move':'Black to move';
 for(let side of ['b','w']){
  const el=$(side==='b'?'#enemy':'#you'),white=side==='w';
  el.classList.toggle('active',state.turn===side);
  el.innerHTML='<h3>'+icon('crown')+(white?'White':'Black')+'</h3><small>'+(white?'You':'CPU · '+levels[settings.difficulty])+'</small><div class="taken">'+taken[side].filter(p=>/^[pnbrqk]$/i.test(p)).map(p=>'<img src="pieces/'+sprite(p)+'.webp" alt="Captured '+weapons[p.toUpperCase()].name+'">').join('')+'</div>'
 }
 let hist='',n=Math.ceil(log.length/2);
 for(let i=Math.max(0,n-(innerHeight<550?5:8));i<n;i++)hist+='<section><span>'+(i+1)+'</span><span>'+escapeLog(log[2*i])+'</span><span>'+escapeLog(log[2*i+1]||'')+'</span></section>';
 $('#log div').innerHTML=hist||'<p>Moves appear here as you play.</p>';hint()
}
function hint(){
 const s=match.state,i=board.getSelected();
 let msg='Select a white piece to move';
 if(s.turn==='b')msg='Black is thinking…';
 else if(i>=0){
  const def=weapons[s.board[i]];
  msg='<b>'+def.name+' · '+def.gun+'</b> &nbsp; '+(!moves(s,i).length?'No moves available':moves(s,i).some(m=>m.capture!==null)?'Red squares start a duel':'Choose a marked square')
 }else if(threatened(s,'w'))msg='<b>King under attack</b> &nbsp; Move away or defend in a duel';
 $('#hint').innerHTML=msg
}
function onPick(i){
 if(!match||match.state.turn!=='w'||busy||dlg.open||view!=='board')return;
 const s=match.state,selected=board.getSelected(),m=selected<0?null:moves(s,selected).find(m=>m.to===i);
 if(m){attempt(m);return}
 if(i>=0&&i!==selected&&/[A-Z]/.test(s.board[i])){sound('select');board.select(i)}
 else board.select(-1);
 hint()
}
function next(){
 clearTimeout(timer);
 if(!match||view!=='board')return;
 if(outcome(match.state)){endMatch();return}
 if(match.state.turn==='b'){
  const pending=match.state;
  function cpu(){
   if(view!=='board'||pending!==match?.state||busy)return;
   if(dlg.open||document.hidden){timer=setTimeout(cpu,340);return}
   const m=choose(pending,settings.difficulty);
   if(m)attempt(m);else endMatch()
  }
  timer=setTimeout(cpu,850)
 }
}
function attempt(m){
 busy=true;const s=match.state;
 if(m.capture!==null){
  sound('capture');match.pending=m;write(saveKey,match);previewDuel()
 }else settle(m,true)
}
function previewDuel(){
 const {state:s,pending:m}=match;
 busy=true;quick=false;
 const attack=s.turn==='w';
 playerType=s.board[attack?m.from:m.capture].toUpperCase();enemyType=s.board[attack?m.capture:m.from].toUpperCase();
 const fighter=(color,t)=>'<div><img alt="" src="pieces/'+color+t+'.webp">'+weapons[t].name+'<span>'+weapons[t].gun+'</span></div>';
 const cancel=attack?()=>{match.pending=null;busy=false;write(saveKey,match);close();boardState()}:null;
 modal(attack?'Attack '+coord(m.to):'Defend '+coord(m.capture),'Capture duel · '+levels[settings.difficulty],'<div class="vs">'+fighter('w',playerType)+'<b>VS</b>'+fighter('b',enemyType)+'</div><p class="controls">'+brief()+'</p>',[['Enter duel',launch,'solid'],attack?['Cancel move',cancel,'textlink']:['Main menu',home,'textlink']],cancel)
}
function logMove(s,m,won){
 let p=s.board[m.from].toUpperCase(),a=p==='P'?'':p;
 if(p==='K'&&Math.abs(m.to-m.from)===2)return m.to>m.from?'O-O':'O-O-O';
 if(m.capture!==null)a+=(p==='P'?coord(m.from)[0]:'')+'×';
 return a+coord(m.to)+(won&&p==='P'&&(m.to<8||m.to>55)?'=Q':'')+(won?'':' ✕')
}
function settle(m,won){
 const {state:s}=match;
 if(m.capture!==null)match.taken[won?s.turn:(s.turn==='w'?'b':'w')].push(s.board[won?m.capture:m.from]);
 match.log.push(logMove(s,m,won));match.last={from:m.from,to:m.to};match.state=play(s,m,won);match.pending=null;
 write(saveKey,match);
 board.animate(m,won,reduced?1:340,()=>{
  sound('move');busy=false;boardState();next()
 })
}
function endMatch(){
 let s=match.state,end=outcome(s);
 if(!end)return;
 const draw=end.winner==='draw',win=end.winner==='w';
 sound(draw?'draw':win?'win':'lose');
 const count=match.taken.w.length;match=null;write(saveKey,null);
 modal(draw?'Draw':win?'Victory':'Defeat',end.reason,'<p>'+(draw?'The match is a draw.':win?'You defeated the black king.':'Your king fell in battle.')+' You won '+count+' duel'+(count===1?'':'s')+' in '+Math.ceil(s.ply/2)+' moves.</p>',[['Play again',newGame,'solid'],['Main menu',home]])
}
function brief(){
 return coarse()?'Left stick to move · Drag right to aim<br>Hold the crosshair button to fire':'WASD move &nbsp; · &nbsp; Mouse aim &nbsp; · &nbsp; Hold left click to fire<br>Right click zoom &nbsp; · &nbsp; R reload &nbsp; · &nbsp; Shift dash &nbsp; · &nbsp; Space jump'
}
function quickMenu(){
 quick=true;
 modal('Choose your piece','Quick duel · '+levels[settings.difficulty],'<div class="loadouts">'+Object.entries(weapons).map(([t,d])=>'<button class="load" data-piece="'+t+'"><img alt="" src="pieces/w'+t+'.webp"><strong>'+d.name+'</strong><span>'+d.gun+'</span></button>').join('')+'</div><p class="controls">Fight the same piece on the black side.<br>'+brief()+'</p>',[],close,true);
 dlg.querySelectorAll('[data-piece]').forEach(el=>el.onclick=()=>{playerType=enemyType=el.dataset.piece;launch()})
}
function launch(){
 close();show('arena');sound('start');arena.begin(playerType,enemyType,{get sensitivity(){return settings.sensitivity},get difficulty(){return settings.difficulty},defending:!quick&&match.state.turn==='b'},resolveDuel,pauseMenu)
}
function resolveDuel({won,timeout,hp,time}){
 sound(won?'win':'lose');
 if(quick){
  modal(won?'Duel won':'Duel lost',weapons[playerType].name+' · '+levels[settings.difficulty],'<p>'+(timeout?'Time expired. ':'')+Math.ceil(Math.min(35,time))+' second'+(time<=1?'':'s')+' &nbsp; · &nbsp; '+hp+' HP remaining</p>',[['Rematch',launch,'solid'],['Choose piece',()=>{show('home');quickMenu()}],['Main menu',home,'textlink']])
 }else{
  show('board');const {state:s,pending:m}=match;
  boardState();$('#grid').focus({preventScroll:true});notify((won?'Duel won':'Duel lost')+' · '+weapons[won?enemyType:playerType].name+' removed');
  settle(m,won===(s.turn==='w'))
 }
}
$('#play').onclick=()=>{sound('start');match?enterMatch():newGame()};
$('#quick').onclick=quickMenu;$('#level').onclick=chooseDifficulty;$('#help').onclick=()=>help();$('#settings').onclick=()=>config();
$('#sound').onclick=()=>{settings.muted=!settings.muted;saveSettings()};
$('#brand').onclick=$('#pause').onclick=pause;
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify('Use your browser’s full screen shortcut')}
};
if(!document.fullscreenEnabled)$('#full').hidden=true;
document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=icon(document.fullscreenElement?'restore':'full');$('#full').title=document.fullscreenElement?'Exit full screen':'Full screen';$('#full').setAttribute('aria-label',$('#full').title)});
window.addEventListener('keydown',e=>{
 if(dlg.open)return;
 if(e.code==='KeyM')$('#sound').click();
 if((e.key==='Escape'||e.code==='KeyP')&&view!=='home'){
  e.preventDefault();
  if(view==='board'&&!busy&&board.getSelected()>=0){board.select(-1);hint()}
  else pause()
 }
 if(view==='home'&&e.key==='Enter'&&e.target===document.body)$('#play').click()
});
function makeGrit(){
 let c=document.createElement('canvas');c.width=1312;c.height=316;let g=c.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-out';
 for(let j=0;j<6400;j++){
  let x=Math.random()*1312,y=Math.random()*316,r=Math.random()**6*2;
  g.globalAlpha=Math.random()*.8;g.fillRect(x,y,r*1.2+.5,r+.4);
  if(j%13===0){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*14,y-Math.random()*8);g.stroke()}
 }
 $('.title').style.maskImage='url('+c.toDataURL()+')';$('.title').style.maskSize='100% 100%'
}
const emb=$('#embers'),ink=emb.getContext('2d');
let motes=Array.from({length:78},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]),prev=0;
function particles(t){
 if(!reduced)requestAnimationFrame(particles);
 if(view==='arena'||t-prev<32)return;
 let dt=Math.min(48,t-prev);prev=t;ink.clearRect(0,0,emb.width,emb.height);
 for(let p of motes){
  p[0]=(p[0]+1+dt*(.000014+Math.sin(t*.00081+p[3])*.000018))%1;p[1]=(p[1]+1-dt*(.000024+.000036*p[2]))%1;
  let x=p[0]*emb.width,y=p[1]*emb.height,k=.4+p[2]*1.5;
  ink.globalAlpha=(.45+.32*Math.cos(t*.0016+p[3]))*(p[0]<.45?.53:1);
  ink.fillStyle='#ffac41';ink.shadowColor='#ff5a0a';ink.shadowBlur=5;ink.beginPath();ink.ellipse(x,y,k*.65,k*1.66,.62,0,7);ink.fill()
 }
}
function resize(){
 emb.width=innerWidth;emb.height=innerHeight;
 if(view==='board')board.resizeBoard();if(view==='arena')arena.resizeArena()
}
window.addEventListener('resize',resize);
preload(board.draw);resize();makeGrit();paintPrefs();requestAnimationFrame(particles);document.fonts.ready.then(()=>{if(view==='board')board.resizeBoard()})
