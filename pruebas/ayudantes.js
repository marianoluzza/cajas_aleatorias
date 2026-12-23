// Ayudantes para las pruebas. Corre dentro de la página del juego: el juego queda frenado y cada caso avanza el tiempo a mano con pasar(segundos).
// El azar sale de una semilla distinta por caso, así una prueba da siempre lo mismo (correr.js --semilla=N la cambia).
var SEMILLA=SEMILLA||1,azar=Math.random;
function azarFijo(texto){
  let s=SEMILLA*2654435761>>>0;for(const c of texto)s=Math.imul(s^c.charCodeAt(0),16777619)>>>0;
  return()=>{s=s+0x6D2B79F5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
var ORIG=ORIG||null;
function campoLibre(){ // mapa sin obstáculos, para medir limpio
  if(!ORIG)ORIG={obs:mapa.obs};
  newGame();$('ov').hidden=true;g.paused=true;g.boxes=[];g.puT=1e9;g.boxT=1e9;g.between=Infinity;
  mapa.obs=obs=[];blocked.fill(0);
  Object.assign(g.p,{x:1200,y:800});apuntar(1500,800);flow();
}
function apuntar(x,y){g.mx=x;g.my=y;mouse.sx=undefined;g.p.ang=Math.atan2(y-g.p.y,x-g.p.x)}
function pared(x,y,w,h){obs.push({x,y,w,h,k:'pared'});for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)blocked[j*GW+i]=hitsObs((i+.5)*CELL,(j+.5)*CELL,14)?1:0;flow()}
function dar(k){g.bar[0]=k;g.uses[0]=ITEMS[k].usos||1;g.sel=0}
function zombi(t,x,y,o={}){const z=makeZombie(t,{x,y},o);g.zs.push(z);return z}
function jefe(id,x,y){const d=JEFES.find(j=>j.id===id),z={x,y,t:'jefe',d,boss:true,hp:d.hp,max:d.hp,r:d.r,sp:d.sp,kx:0,ky:0,ang:0,flash:0,ph:0,fly:0,held:false,burn:0,cd:9,cd2:9,state:'',st:0};g.zs.push(z);g.boss=z;return z}
function pasar(s,cada){for(let i=0;i<Math.round(s*60);i++){cada?.(i);update(1/60);if(g.state!=='play')break}}
var D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
var bicho=zombi;
function correr(k){azar=azarFijo(k);Math.random=azar;cuantosJuegan=1;controles=[null];campoLibre();try{return CASOS[k]()}finally{Math.random=azar;g.down=false;for(const t in keys)keys[t]=false}}

/* ---------- capturas (correr.js --fotos) ---------- */
function escenario(){mapa.obs=ORIG.obs;usarMapa('barrio');newGame();g.paused=true;g.boxes=[];$('ov').hidden=true}
function mirar(dx,dy){apuntar(g.p.x+dx,g.p.y+dy);$('banner').style.opacity=0}
function foto(k){FOTOS[k]()}
