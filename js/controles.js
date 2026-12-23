// Controles: teclado y mouse, o joystick. Cada jugador tiene p.control: 'teclado', el número de un joystick,
// o null (jugando solo: sirven los dos, manda el último que tocaste). p.usa dice con qué está jugando ahora.
const keys={};
let controles=[null]; // el de cada jugador de la próxima partida
const MANDO={A:0,B:1,LB:4,RB:5,LT:6,RT:7,SELECT:8,START:9,ARRIBA:12,ABAJO:13,IZQ:14,DER:15};
const MANDO_ALCANCE=450,MANDO_MUERTA=.22; // hasta dónde apunta la palanca a fondo, y cuánto se ignora en el centro
const mandos=()=>{try{return[...navigator.getGamepads()].filter(m=>m&&m.connected)}catch(e){return[]}};
const conMando=p=>p.usa==='mando';
const nombreControl=c=>c==='teclado'?'Teclado y mouse':'Joystick '+(c+1);

// Para dónde quiere caminar: de -1 a 1 en cada eje
function haciaDonde(p){
  if(conMando(p)||p.control==='red')return p.camina||[0,0];
  if(p.control!==null&&p.control!=='teclado')return[0,0];
  return[(keys.KeyD?1:0)-(keys.KeyA?1:0),(keys.KeyS?1:0)-(keys.KeyW?1:0)];
}
// Quién juega con el teclado, y hacer algo en su nombre
const delTeclado=()=>g.jugadores.find(j=>j.control===null||j.control==='teclado');
function conTeclado(fn){
  const j=delTeclado();if(!j||j.caido)return;
  if(conMando(j)){j.usa='teclado';j.down=false}
  con(j,fn);
}

function palanca(m,i){const x=m.axes[i]||0,y=m.axes[i+1]||0,l=Math.hypot(x,y);if(l<MANDO_MUERTA)return[0,0,0];const k=Math.min(1,(l-MANDO_MUERTA)/(1-MANDO_MUERTA));return[x/l*k,y/l*k,k]}
const antesMando={}; // qué botones estaban apretados en el cuadro anterior
function botones(m){
  const antes=antesMando[m.index]||[],ahora=m.buttons.map(b=>b.pressed||b.value>.4);
  antesMando[m.index]=ahora;return{ahora,toca:b=>!!ahora[b]&&!antes[b]};
}
// Se llama en cada cuadro, antes de update()
function leerMandos(){
  if(!g)return;
  for(const m of mandos()){
    const B=botones(m),p=g.jugadores.find(j=>j.control===m.index)||g.jugadores.find(j=>j.control===null);
    if(g.state!=='play'||g.paused||!$('ov').hidden){menuConMando(m,B);continue}
    if(!p)continue;
    if(B.toca(MANDO.START)){togglePause(p);continue}
    if(B.toca(MANDO.SELECT)){toggleHelp();continue}
    const [cx,cy,cam]=palanca(m,0),[ax,ay,apunta]=palanca(m,2);
    if(!conMando(p)){if(!cam&&!apunta&&!B.ahora.some(Boolean))continue;p.usa='mando'}
    if(p.caido){p.camina=[0,0];continue}
    con(p,()=>jugarConMando(p,B,cx,cy,cam,ax,ay,apunta));
  }
}
function jugarConMando(p,B,cx,cy,cam,ax,ay,apunta){
  p.camina=[cx,cy];
  // apuntar: la palanca derecha da el ángulo y la distancia; suelta, mirás hacia donde caminás
  if(apunta){p.miraA=Math.atan2(ay,ax);p.miraD=Math.max(40,apunta*MANDO_ALCANCE)}
  else if(cam&&!p.tk){p.miraA=Math.atan2(cy,cx);p.miraD=200}
  p.miraA??=p.ang;p.miraD??=200;
  p.mx=p.x+Math.cos(p.miraA)*p.miraD;p.my=p.y+Math.sin(p.miraA)*p.miraD;p.ang=p.miraA;
  const sel=(B.toca(MANDO.RB)||B.toca(MANDO.DER)?1:0)-(B.toca(MANDO.LB)||B.toca(MANDO.IZQ)?1:0);
  if(sel)elegirLugar((p.sel+sel+10)%10);
  p.down=B.ahora[MANDO.RT];
  if(B.toca(MANDO.RT))hacer('usar');
  if(B.toca(MANDO.LT))hacer('lanzar');
  if(B.toca(MANDO.A))hacer('agarrar');
}

/* ---------- menús con el joystick ---------- */
function menuConMando(m,B){
  if(B.toca(MANDO.START)&&g.state==='play'&&g.paused){togglePause();return}
  if(B.toca(MANDO.A)){const b=document.activeElement;if(b?.matches('#ov button'))b.click();else moverFoco(0,1);return}
  if(B.toca(MANDO.B)){($('volver')||$('dbgVolver')||(g.state==='play'?$('go'):$('menu')))?.click();return}
  const [x,y,l]=palanca(m,0),antes=m.index+'p',dir=l>.6?(Math.abs(x)>Math.abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]):[0,0];
  const quieto=!antesMando[antes];antesMando[antes]=!!(dir[0]||dir[1]);
  if(quieto&&antesMando[antes])moverFoco(...dir);
  if(B.toca(MANDO.ARRIBA))moverFoco(0,-1);if(B.toca(MANDO.ABAJO))moverFoco(0,1);
  if(B.toca(MANDO.IZQ))moverFoco(-1,0);if(B.toca(MANDO.DER))moverFoco(1,0);
}
// Pasa el foco al botón más cercano en esa dirección
function moverFoco(dx,dy){
  const L=[...document.querySelectorAll('#ov button')].filter(b=>b.offsetParent&&!b.disabled),a=document.activeElement;
  if(!L.includes(a)){L[0]?.focus();return}
  const c=b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=c(a);
  let m=null,md=Infinity;
  for(const b of L){if(b===a)continue;const [bx,by]=c(b),va=(bx-x)*dx+(by-y)*dy,lado=Math.abs((bx-x)*dy)+Math.abs((by-y)*dx);if(va<4)continue;const d=va+lado*2;if(d<md){md=d;m=b}}
  if(m){m.focus();m.scrollIntoView({block:'nearest'})}
}

/* ---------- conectar y desconectar ---------- */
addEventListener('gamepaddisconnected',e=>seFueMando(e.gamepad.index));
addEventListener('gamepadconnected',e=>llegoMando(e.gamepad.index));
function seFueMando(i){
  delete antesMando[i];if(!g)return;
  if(menuAbierto()){showMenu();return}
  const p=g.jugadores.find(j=>j.control===i||(j.control===null&&conMando(j)));if(!p)return;
  p.camina=[0,0];p.down=false;if(p.control===null)p.usa='teclado';else p.sinMando=true;
  if(g.state==='play'&&!g.paused)togglePause();
  if(g.state==='play')say('Se desconectó el joystick'+(g.jugadores.length>1?' del jugador '+(p.n+1):''));
}
function llegoMando(i){ // si a alguien se le había desconectado, sigue con este
  if(!g)return;
  const p=g.jugadores.find(j=>j.sinMando);
  if(p&&!g.jugadores.some(j=>j!==p&&j.control===i)){p.control=controles[p.n]=i;p.sinMando=false;if(red.rol)red.mios[locales().indexOf(p)]=i}
  if(menuAbierto())showMenu();
}
const menuAbierto=()=>g.state==='menu'&&!ayudaAbierta&&!!$('jugadores');

/* ---------- quién juega con qué (se elige en el menú) ---------- */
const controlesPosibles=()=>['teclado',...mandos().map(m=>m.index)];
// Deja a cada uno con un control que exista y que no tenga otro. undefined = falta conectar un joystick
function arreglarControles(){
  if(cuantosJuegan<2){controles=[null];return}
  const libres=controlesPosibles(),de=n=>{const i=libres.indexOf(controles[n]);if(i<0)return;libres.splice(i,1);return controles[n]};
  const L=Array.from({length:cuantosJuegan},(_,n)=>de(n));
  controles=L.map(c=>c===undefined?libres.shift():c);
}
const faltaControl=()=>controles.includes(undefined);
// Pasa al control siguiente; si lo tenía otro jugador, se lo cambia por el suyo
function cambiarControl(n){
  const P=controlesPosibles(),nuevo=P[(P.indexOf(controles[n])+1)%P.length],otro=controles.indexOf(nuevo);
  if(otro>=0)controles[otro]=controles[n];
  controles[n]=nuevo;
}
