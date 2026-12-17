export const $=s=>document.querySelector(s);
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const weapons={
 P:{name:'Pawn',gun:'Assault rifle',hp:100,dmg:17,rate:.134,clip:24,reload:1.42,spread:.007,speed:5.2,zoom:1.46},
 N:{name:'Knight',gun:'Shotgun',hp:115,dmg:11,rate:.72,clip:6,reload:1.85,spread:.099,speed:6.3,zoom:1.25},
 B:{name:'Bishop',gun:'Sniper rifle',hp:100,dmg:76,rate:.91,clip:5,reload:1.75,spread:.0006,speed:5,zoom:2.63},
 R:{name:'Rook',gun:'Rotary cannon',hp:145,dmg:12,rate:.092,clip:55,reload:2.13,spread:.021,speed:4.1,zoom:1.3},
 Q:{name:'Queen',gun:'Submachine gun',hp:110,dmg:12,rate:.078,clip:32,reload:1.24,spread:.012,speed:5.9,zoom:1.44},
 K:{name:'King',gun:'Hand cannon',hp:130,dmg:49,rate:.43,clip:7,reload:1.45,spread:.005,speed:4.9,zoom:1.58}
};
export const levels=['Rookie','Standard','Veteran'];
export const imgs={};
export function preload(redraw){
 const img=(key,path)=>{const a=imgs[key]=new Image();a.onload=redraw;a.src=path+'.webp'};
 for(let t of Object.keys(weapons))for(let p of ['w','b','f','g'])img(p+t,p==='g'?'guns/'+t:'pieces/'+p+t);
 img('sky','sky');
}
export const loaded=a=>a&&a.complete&&a.naturalWidth;
export const sprite=p=>(p===p.toUpperCase()?'w':'b')+p.toUpperCase();
const icons={
 chess:'<path fill="currentColor" stroke="none" d="M3 21v-2l1.4-1h8.3l1.3 1v2H3zm2-4 1.9-5.6A3.7 3.7 0 1 1 10 11.4l2 5.6zm9.1 0-.85-2.8 1.4-3.4-1.6-4.6h3V4.9h-1.6V3.2h1.6V1.5H18v1.7h1.7v1.7H18v1.3h3.2l-1.9 4.6 1.4 6.2zm1.2 1H21l1 1v2h-6.7z"/>',
 target:'<circle cx="12" cy="12" r="8"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
 book:'<path d="M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15"/>',
 level:'<path stroke-width="3.5" stroke-linecap="square" d="M4 19v-4m8 4V9m8 10V4"/>',
 down:'<path stroke-width="2.5" d="m5 9 7 7 7-7"/>',
 sound:'<path d="M3 8h4l5-4v16l-5-4H3zm13 0q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 8h4l5-4v16l-5-4H3zm13 1 6 6m-6 0 6-6"/>',
 settings:'<path d="m9.6 2-.5 2.6-2.2 1.3-2.6-.8-2.2 4 2 1.9v2l-2 1.9 2.2 4 2.6-.8 2.2 1.3.5 2.6h4.8l.5-2.6 2.2-1.3 2.6.8 2.2-4-2-1.9v-2l2-1.9-2.2-4-2.6.8-2.2-1.3-.5-2.6z"/><circle cx="12" cy="12" r="3.2"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 restore:'<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',
 jump:'<path d="M12 20V4M5 11l7-7 7 7"/>',
 dash:'<path d="m5 5 7 7-7 7m8-14 7 7-7 7"/>',
 reload:'<path d="M20 8A9 9 0 1 0 21 14M20 3v6h-6"/>',
 scope:'<circle cx="12" cy="12" r="9"/><path d="M12 4v4m0 8v4M4 12h4m8 0h4"/>',
 crown:'<path fill="currentColor" d="m2 6 5.5 4.3L12 4l4.5 6.3L22 6l-3 10H5z"/><path d="M5 20h14"/>'
};
export const icon=i=>'<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+icons[i]+'</svg>';
