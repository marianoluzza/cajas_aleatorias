// Juego en red. Un navegador es el anfitrión: corre la partida como siempre y manda el estado unas 20 veces por segundo.
// Los invitados no corren zombies ni daño: arman su g con lo que llega y lo dibujan con el mismo render(). A su propio jugador
// lo mueven en el momento con movePlayer() y después lo corrigen con lo que dice el anfitrión, así no se siente la demora.
// Acá no importa cómo viajan los mensajes: eso y la pantalla de la sala están en sala.js.
const red={rol:null,canales:[],mios:[null],antes:new Map(),ent:new Map(),ev:[],acciones:[],hist:{},s:0,hora:0,ult:0,previa:0,corrido:0};
const esAnfitrion=()=>red.rol==='anfitrion',esInvitado=()=>red.rol==='invitado';
const locales=()=>g.jugadores.filter(j=>j.control!=='red'); // los que juegan en esta PC
const RED_CADA=48,RED_TRABADO=300e3;                         // ms entre estados; bytes sin salir para dejar de mandarle a uno
const RED_MUDO=300;                                          // ms sin controles de un invitado para soltarle las teclas
const RED_ATRAS=.07;                                         // el invitado ve a los demás estos segundos atrás: así siempre tiene de dónde a dónde moverlos

/* ---------- qué se manda ---------- */
const LISTAS=['zs','boxes','proj','eproj','cars','nades','mines','cascaras','cebos','trapezos','tumbas','charcos','strikes','planes','pus','cargas','caidas','clones'];
// Lo que solo le sirve al que corre la partida. Ante la duda se manda: que sobre algo solo pesa, que falte se ve mal.
const NO_VA=new Set(['campo','control','usa','camina','miraA','miraD','sinMando','mx','my','down','dirty','det','deCaja','destino','campoT','cd','cd2','hit','hits','hitP','pierce','kx','ky','cebo',
  'perdido','giveUp','go','dmg','sp','ph','walk','mgT','arranque','snd','blupT','avisoT','chispaT','cruzT','oleoX','oleoY','eraInvisible','orb','radio','sentido','pego','pelota','regaloT','regalos','comen','prop','lado','sono','next','dropX','dropped','frioT','pisoT','acel','curva','vuelve','slot','lleva','carga','f','hambre','hpAntes','cx','cy','guarda','sinCuerpo','sueroDe','choqueT','sopladoT','sierraT','sierraAviso','cortando']);
// Relojes que corren solos: el invitado los hace avanzar y el anfitrión los manda únicamente si se apartan de lo esperado
const RELOJ={boxes:{t:1},pus:{t:1},charcos:{t:-1,fuego:-1},cascaras:{t:-1},trapezos:{t:-1},tumbas:{t:-1},nades:{fuse:-1,fly:-1},mines:{arm:-1},cargas:{t:1,vuela:-1,mecha:-1},caidas:{t:-1},strikes:{t:-1},planes:{t:-1},cars:{t:-1},
  zs:{aliado:-1,hielo:-1,lento:-1,aturde:-1,red:-1,burn:-1,flash:-1,giro:-1,apunta:-1},jugadores:{suit:-1,radar:-1,clari:-1,speed:-1,jet:-1,inv:-1,hurt:-1,swing:-1,lento:-1,enganchado:-1,borracho:-1,suero:-1,alivio:-1}};
const avanzar=(v,ritmo,s)=>ritmo>0?v+s:v-s>1e-6?v-s:0;
const ids=new WeakMap();let proximoId=10; // 1 a 4 son los jugadores
const idDe=o=>{let i=ids.get(o);if(!i)ids.set(o,i=proximoId++);return i};
// Un valor listo para mandar: números redondeados y, en lugar de cada cosa que está en una lista, su número ({$:id})
function plano(v,hondo=0){
  if(typeof v==='number')return Number.isFinite(v)?Math.round(v*100)/100:null;
  if(v===null||typeof v!=='object')return typeof v==='function'?undefined:v;
  const id=ids.get(v);if(id)return{$:id};
  if(hondo>3||v instanceof Set||v instanceof Map||ArrayBuffer.isView(v))return undefined;
  if(Array.isArray(v))return v.map(x=>plano(x,hondo+1)??null);
  const o={};for(const k in v){if(NO_VA.has(k))continue;const x=plano(v[k],hondo+1);if(x!==undefined)o[k]=x}
  return o;
}
const enListas=()=>[...LISTAS.map(l=>[l,g[l]]),['heli',g.heli?[g.heli]:[]],['jugadores',g.jugadores]];
const generales=()=>({state:g.state,paused:g.paused,pauso:g.pauso?.n??null,tapada:document.hidden,wave:g.wave,toSpawn:g.toSpawn,score:g.score,shake:g.shake,relampago:g.relampago,chorro:g.chorro?.k||null,
  boss:g.boss?ids.get(g.boss)||null:null,tormenta:Math.round(g.clima.tormenta*5)/5,meteoritos:Math.round(g.clima.meteoritos*5)/5});

/* ---------- anfitrión ---------- */
const redVistos=new WeakSet();
function redEvento(...e){if(g?.state==='play'&&red.ev.length<1500)red.ev.push(e)}
function juntarEfectos(){ // efectos y marcas nuevas: el invitado los hace durar solo
  for(const f of g.fx)if(!redVistos.has(f)){redVistos.add(f);red.ev.push(['f',plano(f)])}
  for(const d of g.decals)if(!redVistos.has(d)){redVistos.add(d);red.ev.push(['d',plano(d)])}
}
// Lo que cambió desde la foto anterior: n = nuevos [id, lista, datos], c = cambios [id, datos], x = los que ya no están
function fotografiar(){
  const m={t:'e',r:Math.round(g.reloj*1000)/1000,n:[],c:[],x:[],g:{},ev:[]},A=red.antes,vivos=new Set(),L=enListas();
  for(const j of g.jugadores)ids.set(j,j.n+1);
  for(const [,os] of L)for(const o of os)idDe(o);
  for(const [l,os] of L)for(const o of os){
    const id=ids.get(o),c={},relojes=RELOJ[l];let p=A.get(id),algo=false;const nuevo=!p;
    vivos.add(id);if(nuevo)A.set(id,p={l,v:{},s:{},r:{}});
    for(const k in o){
      if(NO_VA.has(k))continue;
      const v=k==='d'&&l==='zs'?(o.boss?o.d.id:0):plano(o[k]);if(v===undefined)continue;
      const ritmo=relojes?.[k];
      if(ritmo&&typeof v==='number'&&typeof p.v[k]==='number'){
        const e=avanzar(p.v[k],ritmo,g.reloj-p.r[k]);if((e>0)===(v>0)&&(v<=0||Math.abs(e-v)<.15))continue;
      }else{
        const s=v&&typeof v==='object'?JSON.stringify(v):v;if(p.s[k]===s&&k in p.v)continue;
        p.s[k]=s;
      }
      p.v[k]=v;p.r[k]=g.reloj;c[k]=v;algo=true;
    }
    for(const k in p.v)if(o[k]===undefined){delete p.v[k];delete p.s[k];(c['-']??=[]).push(k);algo=true}
    if(nuevo)m.n.push([id,l,c]);else if(algo)m.c.push([id,c]);
  }
  for(const id of A.keys())if(!vivos.has(id)){A.delete(id);m.x.push(id)}
  const G=generales(),B=red.generales||{};for(const k in G){const v=plano(G[k]);if(B[k]!==v)m.g[k]=B[k]=v}red.generales=B;
  m.ev=red.ev;red.ev=[];
  for(const k of ['n','c','x','ev'])if(!m[k].length)delete m[k];
  return m;
}
// Todo de una, para el que recién entra o quedó atrasado
function fotoEntera(){
  const n=[];for(const [id,p] of red.antes){const v={...p.v};for(const k in RELOJ[p.l]||{})if(typeof v[k]==='number')v[k]=plano(avanzar(v[k],RELOJ[p.l][k],g.reloj-p.r[k]));n.push([id,p.l,v])}
  return{t:'e',r:g.reloj,todo:1,n,g:{...red.generales},ev:g.decals.map(d=>['d',plano(d)])};
}
function enviarEstado(){
  if(!g||g.state==='menu'&&red.generales?.state==='menu')return;
  juntarEfectos();const m=fotografiar(),texto=JSON.stringify(m);red.ultimo=performance.now();red.bytes=(red.bytes||0)+texto.length;
  for(const c of [...red.canales]){
    if(!c.jugando)continue;
    if(c.pendiente()>RED_TRABADO){c.atrasado=true;if(g.state!=='menu')continue} // que se volvió a la sala se avisa siempre: es lo último que le llega
    const suyo={ok:c.ok||0,sel:c.ns.map(n=>g.jugadores[n].sel)}; // hasta qué control suyo ya contamos, y qué espacio tiene elegido
    if(c.atrasado){c.atrasado=false;c.enviar(JSON.stringify({...fotoEntera(),...suyo}));continue}
    c.enviar(JSON.stringify(suyo).slice(0,-1)+','+texto.slice(1));
  }
}
// En cada cuadro, después de update()
function redAnfitrion(){
  if(g.state==='menu')return;
  juntarEfectos();
  for(const c of red.canales)if(c.jugando&&performance.now()-(c.mando||0)>RED_MUDO)for(const n of c.ns){const j=g.jugadores[n];if(j?.control==='red'){j.camina=[0,0];j.down=false}} // tapó la pestaña o se le cortó: que no siga solo
  const hace=performance.now()-(red.ultimo||0),B=red.generales;
  if((hace>=RED_CADA&&(!g.paused||hace>400))||B?.paused!==g.paused||B?.state!==g.state)enviarEstado();
}
// Le da a cada uno su número: primero los de esta PC y después los invitados, en orden de llegada
function repartirLugares(){
  let n=red.mios.length;for(const c of red.canales)c.ns=Array.from({length:c.cuantos},()=>n++);
  return n;
}
function redAntesDeEmpezar(){
  cuantosJuegan=repartirLugares();controles=Array.from({length:cuantosJuegan},(_,n)=>n<red.mios.length?red.mios[n]:'red');
}
function redEmpezo(){
  red.antes=new Map();red.generales=null;red.ev=[];red.ultimo=0;
  for(const c of red.canales){c.jugando=true;c.ok=0;c.atrasado=false;c.enviar({t:'partida',mapa:mapaId,de:cuantosJuegan,ns:c.ns})}
  enviarEstado();
}
const num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)?Math.max(a,Math.min(b,v)):0;
const ACCION={usar:()=>use(),lanzar:()=>throwIt(),agarrar:()=>pickUp()};
// Lo que manda un invitado: para dónde camina, a dónde apunta, si mantiene el clic y qué hizo
function recibirControles(c,m){
  if(g.state!=='play'||!Array.isArray(m.j))return;
  c.mando=performance.now();
  const suyo=n=>c.ns.includes(n)&&g.jugadores[n]?.control==='red'?g.jugadores[n]:null;
  for(const [n,cx,cy,mx,my,down] of m.j){
    const j=suyo(n);if(!j)continue;
    const x=num(cx,-1,1),y=num(cy,-1,1);j.camina=[x,y];j.mx=num(mx,-3*W,4*W);j.my=num(my,-3*H,4*H);j.down=!!down&&!j.caido;
    if(!j.caido)j.ang=Math.atan2(j.my-j.y,j.mx-j.x);
  }
  c.ok=num(m.s,0,1e12);
  if(!g.paused)for(const [n,que,v] of Array.isArray(m.a)?m.a.slice(0,20):[]){
    const j=suyo(n);if(!j)continue;
    if(que==='sel'){j.sel=num(v,0,9)|0;j.dirty=true}
    else if(!j.caido&&Object.hasOwn(ACCION,que))con(j,ACCION[que]);
  }
}
// Se le cortó o se fue: su jugador queda afuera y la partida sigue
function seFueInvitado(c){
  if(!red.canales.includes(c))return;
  red.canales.splice(red.canales.indexOf(c),1);
  if(c.jugando&&g.state!=='menu')for(const n of c.ns){
    const j=g.jugadores[n];if(!j||j.control!=='red')continue;
    soltarTodo(j);j.caido=j.ausente=true;j.hp=0;j.camina=[0,0];
    g.fx.push({k:'poof',x:j.x,y:j.y,t:.4,c:'#cfd6dd'});say(`Se fue el jugador ${n+1}`);
  }
  avisarSala();
}

/* ---------- invitado ---------- */
const ANGULOS=['ang','a','rot','aa'],SUAVES=new Set(['x','y',...ANGULOS]);
const LIBRES=new Set(['proj','eproj','cars','planes','heli']); // siguen de largo con su velocidad: se adelantan en vez de mostrarse atrás
const esMio=E=>E.l==='jugadores'&&E.o.control!=='red';
// Los que el anfitrión mueve sin que el jugador camine: ahí no se adelanta nada
const loLlevan=p=>!!p.caido||p.gancho?.estado==='sube';
function resolver(v){
  if(v===null||typeof v!=='object')return v;
  if(v.$)return red.ent.get(v.$)?.o||null;
  if(Array.isArray(v))return v.map(resolver);
  const o={};for(const k in v)o[k]=resolver(v[k]);return o;
}
const definicion=(t,v)=>v?JEFES.find(d=>d.id===v):t==='brazo'?BRAZO_GUSANO:ZT[t];
function empezarInvitado(m){
  if(!Object.hasOwn(MAPAS,m.mapa)||!(m.de>=2&&m.de<=4)||m.ns?.length!==red.mios.length)return;
  if(m.mapa!==mapaId||!mapa)usarMapa(m.mapa);
  cuantosJuegan=m.de;controles=Array(m.de).fill('red');m.ns.forEach((n,i)=>controles[n]=red.mios[i]);
  newGame();vaciarMundo();red.acciones=[];red.hist={};red.hora=red.ult=red.previa=red.corrido=0;
  ayudaAbierta=false;$('ov').hidden=true;cv.focus();
}
// Hace avanzar los relojes que corren solos
function correrRelojes(s){
  for(const E of red.ent.values()){const L=RELOJ[E.l];if(L)for(const k in L)if(typeof E.o[k]==='number'&&(L[k]>0||E.o[k]>0))E.o[k]=avanzar(E.o[k],L[k],s)}
}
function vaciarMundo(){red.ent=new Map();for(const l of [...LISTAS,'fuegos','fx','decals'])g[l]=[];g.heli=g.boss=null}
function aplicarEstado(m){
  if(!g||g.state==='menu'&&!m.g?.state)return;
  if(m.todo)vaciarMundo();
  const falta=m.r-RED_ATRAS-red.hora;red.hora+=!red.ult||Math.abs(falta)>.25?falta:falta*.1; // el reloj propio se acomoda de a poco al del anfitrión
  if(m.todo||!red.ult)red.corrido=0;
  else{red.corrido-=m.r-red.ult;if(Math.abs(red.corrido)>.1){correrRelojes(-red.corrido);red.corrido=0}} // la pestaña estuvo tapada o la PC anda lenta: los pone en hora
  red.previa=red.ult;red.ult=m.r;
  for(const [id,l] of m.n||[]){
    let o;if(l==='jugadores')o=g.jugadores[id-1];else{o=l==='zs'?{ph:Math.random()*6}:{};if(l==='heli')g.heli=o;else g[l].push(o)}
    if(o)red.ent.set(id,{l,o,m:[]});
  }
  for(const [id,,v] of m.n||[])poner(red.ent.get(id),v,true);
  for(const [id,v] of m.c||[])poner(red.ent.get(id),v,false);
  for(const id of m.x||[]){
    const E=red.ent.get(id);if(!E)continue;red.ent.delete(id);
    if(E.l==='heli')g.heli=null;else{const i=g[E.l].indexOf(E.o);if(i>=0)g[E.l].splice(i,1)}
  }
  const ok=m.ok||0;
  locales().forEach((p,i)=>{
    const E=red.ent.get(p.n+1);if(E?.srv)corregir(E,ok);
    const s=m.sel?.[i];if(typeof s==='number'&&ok>=(p.selEspera||0)&&p.sel!==s){p.sel=s;p.dirty=true}
  });
  for(const e of m.ev||[])aplicarEvento(e);
  aplicarGenerales(m.g||{});
}
function poner(E,v,nuevo){
  if(!E)return;const o=E.o,mio=esMio(E);let suave=null;
  for(const k in v){
    if(k==='-'){for(const q of v[k])delete o[q];continue}
    if(NO_VA.has(k)||(k==='n'&&E.l==='jugadores'))continue; // el número y el control de cada uno se saben desde que empezó
    if(k==='d'&&E.l==='zs'){o.d=definicion(v.t??o.t,v.d);continue}
    if(mio){
      if(k==='ang'||k==='sel')continue;
      if(k==='x'||k==='y')(E.srv??={x:o.x,y:o.y})[k]=v[k];
    }
    if(SUAVES.has(k)&&typeof v[k]==='number'){(suave??={})[k]=v[k];if(nuevo||typeof o[k]!=='number')o[k]=v[k];continue}
    o[k]=resolver(v[k]);if(E.l==='jugadores'&&(k==='bar'||k==='uses'))o.dirty=true;
  }
  if(suave)muestra(E,suave,nuevo);
}
// Anota dónde estaba algo en este momento del anfitrión. Los que vuelan derecho no esperan: se corrigen sobre la marcha
function muestra(E,v,nuevo){
  const o=E.o,L=E.m;
  if(LIBRES.has(E.l)){
    if(nuevo)return;
    const salto=Math.hypot((v.x??o.x)-o.x,(v.y??o.y)-o.y)>120;
    for(const k in v)if(k==='x'||k==='y')o[k]+=(v[k]-o[k])*(salto?1:.6);else if(k!=='rot')o[k]=v[k];
    return;
  }
  const u=L[L.length-1];
  if(u&&u.t<red.previa)L.push({...u,t:red.previa}); // estuvo quieto hasta el estado anterior
  L.push({...(u||{}),...v,t:red.ult});if(L.length>12)L.shift();
}
// En cada cuadro: pone cada cosa donde estaba hace RED_ATRAS segundos, entre las dos muestras que correspondan
function moverSuave(dt){
  red.hora=Math.min(red.ult,red.hora+dt);const h=red.hora;
  for(const E of red.ent.values()){
    const o=E.o,L=E.m;
    if(LIBRES.has(E.l)){
      if(g.paused||g.state!=='play')continue;
      const x=o.x+(o.vx||0)*dt,y=o.y+(o.vy||0)*dt;
      if(!(E.l==='proj'||E.l==='eproj')||o.alto||E.o.gira||!hitsObs(x,y,6)){o.x=x;o.y=y} // el tiro no se mete en la pared mientras llega el aviso de que pegó
      if(E.l==='heli')o.rot+=dt*30;else if(E.l==='proj'&&o.spin!==0)o.rot+=dt*14;
      continue;
    }
    if(!L.length)continue;
    while(L.length>1&&L[1].t<=h)L.shift();
    if(esMio(E)&&!loLlevan(o))continue;
    const [a,b]=L,k=b&&b.t>a.t&&Math.abs(b.x-a.x)+Math.abs(b.y-a.y)<300?clamp((h-a.t)/(b.t-a.t),0,1):0; // un teletransporte no se desliza
    for(const q in a){if(q==='t')continue;const d=k?(b[q]-a[q]):0;o[q]=a[q]+(ANGULOS.includes(q)?Math.atan2(Math.sin(d),Math.cos(d)):d)*k}
  }
}
// Mi jugador: compara dónde estaba cuando mandé el control número ok con dónde dice el anfitrión, y se acomoda de a poco
function corregir(E,ok){
  const p=E.o,h=red.hist[p.n]||(red.hist[p.n]=[]);
  if(loLlevan(p)){h.length=0;return}
  while(h.length>1&&h[1].s<=ok)h.shift();
  if(h.length&&h[0].s>ok)return;
  const de=h[0]||p,ex=E.srv.x-de.x,ey=E.srv.y-de.y,e=Math.hypot(ex,ey);if(e<1)return;
  const k=e>150?1:e>40?.5:.25;
  p.x+=ex*k;p.y+=ey*k;for(const q of h){q.x+=ex*k;q.y+=ey*k}
}
function aplicarEvento([k,a,b,...r]){
  if(k==='f'){if(!document.hidden&&(a.k!=='halo'||!locales().some(j=>Math.hypot(j.x-a.x,j.y-a.y)<60)))g.fx.push(a)} // tapado no se gastan: se juntarían todos. El rastro de velocidad propio ya lo hizo movePlayer
  else if(k==='d'){g.decals.push(a);if(g.decals.length>260)g.decals.shift()}
  else if(k==='s')sonar(a);
  else if(k==='t')snd(a,b,...r);
  else if(k==='b')banner(a);
  else if(k==='m'){if(b<0)say(a);else{const j=locales().find(j=>j.n===b);if(j)con(j,()=>say(a))}}
}
const GENERALES=['wave','toSpawn','score','shake','relampago']; // lo que llega se muestra en la página: solo números, y nada que no esté acá
function aplicarGenerales(G){
  const estaba=g.state,pausado=g.paused;
  for(const k in G){
    const v=G[k];
    if(k==='pauso')g.pauso=Number.isInteger(v)&&g.jugadores[v]||null;
    else if(k==='chorro')g.chorro=v?{k:v}:null;
    else if(k==='boss')g.boss=v&&red.ent.get(v)?.o||null;
    else if(k==='tormenta'||k==='meteoritos')g.clima[k]=num(v,0,1e6);
    else if(k==='tapada')g.tapada=!!v;
    else if(GENERALES.includes(k))g[k]=num(v,0,1e9);
  }
  if(G.state&&G.state!==estaba){
    if(G.state==='over')gameOver();
    else if(G.state==='menu'){g.state='menu';showSala()}
  }
  if(g.state==='play'&&((G.paused!==undefined&&G.paused!==pausado)||(g.paused&&G.tapada!==undefined)))ponerPausa(G.paused??pausado,g.pauso);
}
// Al tapar la pestaña no hay más cuadros: suelta todo ahora
function soltarControles(){
  for(const k in keys)keys[k]=false;for(const j of locales())j.down=false;
  if(g.state==='play')red.canales[0]?.enviar({t:'c',s:++red.s,j:locales().map(j=>[j.n,0,0,Math.round(j.mx),Math.round(j.my),0]),a:red.acciones.splice(0)});
}
function mandarControles(ahora){
  if(ahora-(red.mando||0)<14&&!red.acciones.length)return;red.mando=ahora;
  const s=++red.s,r=v=>Math.round(v*100)/100,L=locales();
  red.canales[0]?.enviar({t:'c',s,j:L.map(j=>{const [x,y]=haciaDonde(j);return[j.n,r(x),r(y),Math.round(j.mx),Math.round(j.my),j.down?1:0]}),a:red.acciones.splice(0)});
  for(const j of L){const h=red.hist[j.n]||(red.hist[j.n]=[]);h.push({s,x:j.x,y:j.y});if(h.length>300)h.shift()}
}
// En cada cuadro, en lugar de update()
function redInvitado(dt){
  const ahora=performance.now();
  if(g.state==='play'&&!g.paused){
    g.reloj+=dt;g.orbita=(g.orbita||0)+dt*3.2;g.shake=Math.max(0,g.shake-dt);g.relampago=Math.max(0,g.relampago-dt);
    correrRelojes(dt);red.corrido+=dt;
    for(const p of locales()){
      if(!loLlevan(p)){const antes=g.callado;g.callado=true;try{con(p,()=>movePlayer(dt))}finally{g.callado=antes}}
      if(p.beam){p.beam.x0=p.x+Math.cos(p.ang)*8;p.beam.y0=p.y+Math.sin(p.ang)*8} // el rayo sale de donde me veo
      if(p.hielo){p.hielo.x0=p.x+Math.cos(p.ang)*24;p.hielo.y0=p.y+Math.sin(p.ang)*24}
    }
    mandarControles(ahora);updateFx(dt);
  }
  moverSuave(dt);
  for(const z of g.zs)if(z.rayoFrio)z.rayoFrio.f=frame;
}

/* ---------- lo que hace cada jugador de esta PC ---------- */
// Usar, lanzar o agarrar: acá, o pedírselo al anfitrión
function hacer(que){if(esInvitado())red.acciones.push([g.p.n,que]);else ACCION[que]()}
function elegirLugar(i){
  g.sel=i;g.dirty=true;if(esInvitado()){red.acciones.push([g.p.n,'sel',i]);g.p.selEspera=red.s+1}
}
