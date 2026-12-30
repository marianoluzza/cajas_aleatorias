// Motor del juego: estado, mapa actual, colisiones, sonido, marcas en el piso y el bucle de actualización.
const cv=document.getElementById('cv');
const $=id=>document.getElementById(id);
const CELL=40,GW=W/CELL,GH=H/CELL;
const R=(a,b)=>a+Math.random()*(b-a);

/* ---------- mapa actual ---------- */
let mapa=null,obs=[],mapaId='barrio';
const cacheMapas={};
const blocked=new Uint8Array(GW*GH),Q=new Int32Array(GW*GH);
const hitsObs=(x,y,r=0)=>choca(obs,x,y,r);
function usarMapa(id){
  mapaId=id;
  mapa=cacheMapas[id]||(cacheMapas[id]=crearMapa(id));
  obs=mapa.obs;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)blocked[y*GW+x]=hitsObs((x+.5)*CELL,(y+.5)*CELL,14)?1:0;
  $('mp').textContent=MAPAS[id].nombre;
}
const enCinta=(x,y)=>mapa.belts.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);
// Agua de El Bosque: la corriente del río en (x,y) (null si no hay, o si es un puente) y si es laguna
function corrienteEn(x,y){
  for(const r of mapa.rios){
    const s=segCercano(r.pts,x,y);if(s.d>=r.w/2)continue;
    if(r.puentes.some(b=>Math.hypot(b.x-x,b.y-y)<b.r))return null;
    return{vx:s.ux*AJUSTES.rioVelocidad,vy:s.uy*AJUSTES.rioVelocidad};
  }
  return null;
}
const enLaguna=(x,y)=>mapa.lagunas.some(l=>((x-l.x)/l.rx)**2+((y-l.y)/l.ry)**2<1);

/* ---------- campo de persecución (los zombies esquivan obstáculos) ---------- */
const cellOf=(x,y)=>Math.min(GH-1,Math.max(0,(y/CELL)|0))*GW+Math.min(GW-1,Math.max(0,(x/CELL)|0));
// Distancia en celdas a (ox,oy) esquivando paredes: al jugador, o a un cebo (con su propio campo D)
function flow(ox=g.p.x,oy=g.p.y,D=g.p.campo){
  D.fill(-1);const s=cellOf(ox,oy);let h=0,t=0;Q[t++]=s;D[s]=0;
  while(h<t){const c=Q[h++],x=c%GW,y=(c/GW)|0;
    if(x>0)visit(c-1,c);if(x<GW-1)visit(c+1,c);if(y>0)visit(c-GW,c);if(y<GH-1)visit(c+GW,c);}
  function visit(n,c){if(!blocked[n]&&D[n]<0){D[n]=D[c]+1;Q[t++]=n}}
}

function pushOut(o,r){
  for(const b of obs){
    const nx=Math.max(b.x,Math.min(o.x,b.x+b.w)),ny=Math.max(b.y,Math.min(o.y,b.y+b.h));
    const dx=o.x-nx,dy=o.y-ny,d2=dx*dx+dy*dy;
    if(d2>=r*r)continue;
    if(d2===0){const l=o.x-b.x,rr=b.x+b.w-o.x,t=o.y-b.y,bt=b.y+b.h-o.y,mn=Math.min(l,rr,t,bt);
      if(mn===l)o.x=b.x-r;else if(mn===rr)o.x=b.x+b.w+r;else if(mn===t)o.y=b.y-r;else o.y=b.y+b.h+r;}
    else{const d=Math.sqrt(d2);o.x=nx+dx/d*r;o.y=ny+dy/d*r}
  }
  o.x=Math.max(r,Math.min(W-r,o.x));o.y=Math.max(r,Math.min(H-r,o.y));
}
function freeSpot(minD,maxD,r){
  for(let i=0;i<120;i++){
    const x=R(r,W-r),y=R(r,H-r),d=lejosDe(x,y);
    if(d>=minD&&d<=maxD&&!hitsObs(x,y,r))return{x,y};
  }
  for(let i=0;i<300;i++){const x=R(r,W-r),y=R(r,H-r);if(!hitsObs(x,y,r)&&lejosDe(x,y)>minD*.6)return{x,y}}
  return{...mapa.spawn};
}
function spotNear(x,y,rad,minD=0){
  for(let i=0;i<60;i++){
    const a=Math.random()*7,d=minD+Math.random()*(rad-minD),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(px>30&&py>30&&px<W-30&&py<H-30&&!hitsObs(px,py,22))return{x:px,y:py};
  }
  return null;
}
// ¿Hay línea libre (sin paredes) entre dos puntos?
function lineFree(x0,y0,x1,y1){
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/16);
  for(let i=1;i<n;i++){const t=i/n;if(hitsObs(x0+(x1-x0)*t,y0+(y1-y0)*t,0))return false}
  return true;
}

/* ---------- sonido ---------- */
let ac=null;
// El navegador no deja sonar nada hasta el primer clic o tecla
function despertarSonido(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}}
function snd(f,d=.08,type='square',v=.05,slide=0){
  if(esAnfitrion())redEvento('t',f,d,type,v,slide);
  if(!ac)return;try{
  const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}
}

// sonar('clave', ...pitido): toca un archivo de assets/manifest.js si está cargado; si no, el pitido generado
const ultimoSonido={};
function sonar(clave,...pitido){
  const s=ASSETS.sonidos[clave];
  if(s&&typeof escena!=='undefined'&&escena&&escena.cache.audio.exists(clave+'_0')){
    const t=performance.now()/1000;if(s.cada&&t-(ultimoSonido[clave]||0)<s.cada)return;ultimoSonido[clave]=t;
    if(esAnfitrion())redEvento('s',clave);
    try{
      const n=s.orden?(s.turno=((s.turno??-1)+1)%s.archivos.length):Math.floor(Math.random()*s.archivos.length); // orden = los toca uno atrás del otro, sin desafinar
      const so=escena.sound.add(clave+'_'+n);
      so.once('complete',()=>so.destroy());so.play({volume:s.vol??.5,detune:s.orden?0:R(-120,120)});
      if(s.max)setTimeout(()=>{if(so.isPlaying){so.stop();so.destroy()}},s.max*1000);
    }catch(e){}
    return;
  }
  if(pitido.length)snd(...pitido);
}

/* ---------- récords (uno por mapa) ---------- */
const bests={};
const claveRecord=id=>cuantosJuegan>1?id+'_'+cuantosJuegan+'j':id; // los del cooperativo van aparte, según cuántos juegan
function bestOf(id){
  if(bests[id]==null){let v=0;try{v=+localStorage.getItem('cajas_best_'+id)||0;if(id==='barrio')v=Math.max(v,+localStorage.getItem('cajas_best')||0)}catch(e){}bests[id]=v}
  return bests[id];
}
function saveBest(id,v){bests[id]=v;try{localStorage.setItem('cajas_best_'+id,v)}catch(e){}}

/* ---------- estado ---------- */
let g;
const mouse={sx:undefined,sy:undefined};
// Los objetos que existen en esta partida (jugando solo, los del cooperativo no)
const objetosDeAhora=()=>Object.keys(ITEMS).filter(k=>!ITEMS[k].soloCoop||cuantosJuegan>1);
// Qué trae una caja: sale según el w de cada objeto, salvo que los que curan (SALUD) juntos siempre son AJUSTES.saludEnCajas del total
function randItem(){
  const ks=objetosDeAhora(),suma=L=>L.reduce((n,k)=>n+ITEMS[k].w,0),salud=suma(ks.filter(k=>SALUD.includes(k))),resto=suma(ks)-salud;
  const parte=AJUSTES.saludEnCajas,f=salud&&resto?parte/(1-parte)*resto/salud:1; // por cuánto se multiplica el w de los que curan
  let r=Math.random()*(resto+salud*f);
  for(const k of ks){r-=ITEMS[k].w*(SALUD.includes(k)?f:1);if(r<=0)return k}
  return ks[0];
}
// cada caja ya sabe qué tiene adentro (la clarividencia lo muestra)
function newBox(pos,extra){return{x:pos.x,y:pos.y,t:Math.random()*6,vx:0,vy:0,fall:0,item:randItem(),...extra}}
// Cada jugador tiene lo suyo: cuerpo, barra, mira y lo que está usando. g.p es el jugador del que se está hablando
// (con() lo cambia un instante), y g.bar, g.sel, g.mx... son atajos a los de g.p: así cada arma se escribe una sola vez.
const PROPIO=['bar','uses','sel','det','mx','my','down','beam','hielo','gancho','spin','mgT','tk','dirty'];
function nuevoJugador(s,n=0){
  const control=controles[n]??null;
  return{n,control,usa:typeof control==='number'?'mando':'teclado',x:s.x,y:s.y,r:14,hp:100,ang:0,inv:0,cd:0,hurt:0,swing:0,walk:0,suit:0,armor:0,armorMax:0,armorTipo:null,radar:0,clari:0,speed:0,jet:0,efectos:{},talla:1,volando:false,aterriza:null,
    bar:Array(10).fill(null),uses:Array(10).fill(0),sel:0,det:[],mx:s.x+100,my:s.y,down:false,beam:null,hielo:null,gancho:null,spin:0,mgT:0,tk:null,dirty:true,
    campo:new Int32Array(GW*GH)}; // campo: por dónde lo persiguen los zombies (ver flow)
}
// g.quien: a quién le toca el aviso de say(); null = a todos.
function con(j,fn){const antes=g.p,q=g.quien;g.p=g.quien=j;try{return fn(j)}finally{g.p=antes;g.quien=q}}
let cuantosJuegan=1; // jugadores de la próxima partida
const activos=()=>g.jugadores.filter(j=>!j.caido);            // los que están en pie
function cadaUno(fn){for(const j of activos())con(j,fn)}
function alguno(){const L=activos();return L.length>1?L[Math.floor(Math.random()*L.length)]:L[0]||g.p}
const lejosDe=(x,y)=>Math.min(...activos().map(j=>Math.hypot(x-j.x,y-j.y))); // distancia al jugador más cercano
const masGente=k=>1+k*(g.jugadores.filter(j=>!j.ausente).length-1); // cuánto crece algo por cada jugador de más
function newGame(){
  const s=mapa.spawn,jugadores=Array.from({length:cuantosJuegan},(_,n)=>nuevoJugador(n?lugarLibreCerca(s.x+n*44,s.y,14):s,n));
  g={p:jugadores[0],quien:null,jugadores,zs:[],boxes:[],proj:[],eproj:[],cars:[],fx:[],decals:[],nades:[],mines:[],cascaras:[],cebos:[],trapezos:[],tumbas:[],charcos:[],chorro:null,orbita:0,strikes:[],planes:[],pus:[],cargas:[],fuegos:[],
     puT:R(...AJUSTES.powerupCada)*.6,wave:0,toSpawn:0,spawnT:0,boxT:3,between:null,score:0,boss:null,bossPending:false,
     state:'play',paused:false,flowT:0,heli:null,heliT:R(8,14),shake:0,clones:[],clima:{tormenta:0,meteoritos:0},climaT:{},caidas:[],relampago:0,reloj:0};
  for(const k of PROPIO)Object.defineProperty(g,k,{get(){return this.p[k]},set(v){this.p[k]=v}});
  g.p=locales()[0]||g.p; // en red, el de esta PC
  for(let i=0;i<2*g.jugadores.length;i++)g.boxes.push(newBox(freeSpot(120,320,22)));
  cadaUno(()=>flow());
}

// Aviso corto. De a dos, lo que le pasa a uno solo (lo que se dice adentro de con()) sale de su lado de la pantalla; en red, solo en su PC.
function say(t){
  if(g?.callado)return;
  const de=g?.quien;if(esAnfitrion())redEvento('m',t,de?.n??-1);
  if(de?.control==='red')return;
  const m=(de&&locales().length>1&&$('msg'+locales().indexOf(de)))||$('msg');
  m.textContent=t;m.style.opacity=1;clearTimeout(m.reloj);m.reloj=setTimeout(()=>m.style.opacity=0,2200);
}
function banner(t){if(esAnfitrion())redEvento('b',t);const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,2000)}
function splat(x,y,c,n=8){for(let i=0;i<n;i++){const a=Math.random()*7,s=R(40,180);g.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5,c})}}

// Marcas que quedan en el piso y se van borrando: cráteres, quemaduras, manchas, hollín y ácido
function decal(k,x,y,r,max){
  g.decals.push({k,x,y,r,t:max,max,a:Math.random()*7,s:Array.from({length:6},()=>Math.random())});
  if(g.decals.length>260)g.decals.shift();
}

/* ---------- actualizar ---------- */
function update(dt){
  g.reloj+=dt;g.shake=Math.max(0,g.shake-dt);
  cadaUno(p=>{
    p.cd=Math.max(0,p.cd-dt);p.inv=Math.max(0,p.inv-dt);p.hurt=Math.max(0,p.hurt-dt);p.swing=Math.max(0,p.swing-dt);p.lento=Math.max(0,(p.lento||0)-dt);p.enganchado=Math.max(0,(p.enganchado||0)-dt);
    for(const [k,msg] of [['suit','Se terminó el Traje de superhéroe'],['radar','Al radar se le acabó la batería'],['clari','Se terminó la clarividencia'],['speed','Se terminó la velocidad extra'],['jet','Se acabó el combustible del jetpack']])
      if(p[k]>0){p[k]-=dt;if(p[k]<=0){p[k]=0;say(msg)}}
    movePlayer(dt);
  });
  g.flowT-=dt;if(g.flowT<=0){cadaUno(()=>flow());g.flowT=.25}
  updateArmas(dt);
  updatePowerups(dt);
  updatePoderes(dt); // poderes.js: clon, clima y píldora
  cadaUno(()=>updateCuras(dt)); // curas.js: whisky, suero y analgésicos
  updateOleadas(dt);
  updateCajas(dt);
  updateHeli(dt);
  updateEnemigos(dt);
  for(const j of activos())if(j.hp<=0)con(j,caer);
  if(!activos().length){gameOver();return}
  updateFx(dt);
}

/* ---------- caídos (cooperativo) ---------- */
// El que se queda sin vida queda en el piso, sin hacer nada y sin que lo ataquen, hasta que alguien lo levante o empiece otra oleada.
function soltarTodo(p){
  p.down=false;p.hurt=0;p.mov=false;p.beam=p.hielo=null;p.spin=0;cortarCuras(p);
  if(p.tk)con(p,tkRelease);
  if(p.gancho){if(p.gancho.o)p.gancho.o.held=false;p.gancho=null}
}
function caer(p){
  p.hp=0;soltarTodo(p);
  const cruz=p.bar.indexOf('crucifijo');
  if(cruz>=0){consume(cruz);revivir(p,AJUSTES.crucifijoVida);say('¡El crucifijo te levantó!');sonar('revivir',520,.5,'sine',.07,2);return}
  p.caido=true;
  if(g.jugadores.length<2||!activos().length)return;
  if(hitsObs(p.x,p.y,p.r)){const s=lugarLibreCerca(p.x,p.y,p.r);p.x=s.x;p.y=s.y} // que se pueda llegar hasta él
  p.volando=false;p.aterriza=null;
  splat(p.x,p.y,'#e63946',14);g.fx.push({k:'txt',x:p.x,y:p.y-24,t:1.2,s:'¡cayó!',c:'#ff7070'});sonar('barra_llena',150,.4,'sawtooth',.06,.4);
  say('¡Caíste! Te levanta un crucifijo, o volvés en la próxima oleada');
}
function revivir(p,vida){
  p.caido=false;p.hp=vida;p.inv=2;p.cd=.3;pushOut(p,p.r);con(p,()=>flow());
  g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#fff3b0'},{k:'txt',x:p.x,y:p.y-24,t:1.2,s:'¡de pie!',c:'#fff3b0'});splat(p.x,p.y,'#fff3b0',16);
}
// Empieza otra oleada: los caídos vuelven al lado de alguno que esté en pie
function vuelvenLosCaidos(){
  for(const j of g.jugadores.filter(j=>j.caido&&!j.ausente)){
    const de=alguno(),s=spotNear(de.x,de.y,90,40)||de;j.x=s.x;j.y=s.y;revivir(j,AJUSTES.coopVuelve);
  }
}

function movePlayer(dt){
  const p=g.p;
  p.ang=Math.atan2(g.my-p.y,g.mx-p.x);
  // jetpack: al acabarse, si quedaste arriba de algo, te lleva volando al lugar libre más cercano
  if(p.volando&&!(p.jet>0)&&!p.aterriza){
    p.volando=false;
    if(hitsObs(p.x,p.y,p.r)){p.aterriza=lugarLibreCerca(p.x,p.y,p.r);say('¡Aterrizaje de emergencia!')}
  }
  if(p.jet>0)p.volando=true;
  if(p.aterriza){
    const a=p.aterriza,dx=a.x-p.x,dy=a.y-p.y,d=Math.hypot(dx,dy),st=AJUSTES.jetpackAterriza*dt;p.mov=true;
    if(d<=st){p.x=a.x;p.y=a.y;p.aterriza=null;pushOut(p,p.r)}else{p.x+=dx/d*st;p.y+=dy/d*st}
    return;
  }
  if(g.gancho?.estado==='sube')return; // el gancho de escalada te está llevando
  const vuela=p.jet>0;
  const [mx,my]=haciaDonde(p);
  const vel=210*(p.suit>0?1.2:1)*(p.speed>0?AJUSTES.velocidadExtra:1)*(vuela?AJUSTES.jetpackVelocidad:1)*(g.spin>0&&g.bar[g.sel]==='minigun'?.55:1)*(p.lento>0?.5:1)*(p.enganchado>0?AJUSTES.motosierraFrena:1)*(p.suero>0?AJUSTES.sueroFrena:1)*(!vuela&&enLaguna(p.x,p.y)?AJUSTES.lagunaLento:1); // con la minigun girando, con la motosierra enganchada, con el suero puesto o en una laguna caminás más lento
  p.mov=!!(mx||my);
  if(mx||my){
    const l=Math.max(1,Math.hypot(mx,my));p.x+=mx/l*vel*dt;p.y+=my/l*vel*dt;p.walk+=dt*12; // con la palanca a medias camina más despacio
    if(p.speed>0){g.haloT=(g.haloT||0)-dt;if(g.haloT<=0){g.haloT=.03;g.fx.push({k:'halo',x:p.x,y:p.y,t:.45})}}
  }
  if(vuela){p.x=Math.max(p.r,Math.min(W-p.r,p.x));p.y=Math.max(p.r,Math.min(H-p.r,p.y));return} // volando: ni paredes, ni agua, ni cintas
  const bp=enCinta(p.x,p.y);if(bp)p.x+=bp.dir*AJUSTES.cintaVelocidad*dt;
  const cr=corrienteEn(p.x,p.y);if(cr){p.x+=cr.vx*dt;p.y+=cr.vy*dt} // el río te lleva
  pushOut(p,p.r);
}
// El lugar libre (sin obstáculos) más cerca de (x,y), buscando en anillos cada vez más grandes
function lugarLibreCerca(x,y,r){
  for(let d=10;d<1500;d+=10){
    let best=null,bd=1e9;
    const n=Math.max(12,Math.ceil(d*6.283/12));
    for(let i=0;i<n;i++){const a=i/n*6.283,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
      if(px<r||py<r||px>W-r||py>H-r||hitsObs(px,py,r+2))continue;
      const q=Math.hypot(px-x,py-y);if(q<bd){bd=q;best={x:px,y:py}}}
    if(best)return best;
  }
  return{...mapa.spawn};
}

function updatePowerups(dt){
  g.puT-=dt;
  if(g.puT<=0){g.puT=R(...AJUSTES.powerupCada)/masGente(AJUSTES.coopCajas);if(g.pus.length<2+g.jugadores.length)spawnPowerup(freeSpot(200,800,20))}
  for(const u of [...g.pus]){
    u.t+=dt;const de=activos().find(p=>Math.hypot(u.x-p.x,u.y-p.y)<=p.r+20);if(!de)continue;
    g.pus.splice(g.pus.indexOf(u),1);g.fx.push({k:'poof',x:u.x,y:u.y,t:.4,c:'#5ce1e6'});
    if(ASSETS.sonidos.powerup&&escena?.cache.audio.exists('powerup_0'))sonar('powerup');else{snd(880,.1,'square',.05,1.5);setTimeout(()=>snd(1320,.15,'square',.05),90)}
    con(de,()=>applyPowerup(u.k));
  }
}
function spawnPowerup(pos,k){const ks=Object.keys(POWERUPS);g.pus.push({...pos,k:k||ks[Math.floor(Math.random()*ks.length)],t:0})}
function applyPowerup(k,efecto){ // efecto: para elegir qué hace la píldora (modo prueba)
  const p=g.p;
  if(k==='radar')p.radar=AJUSTES.radarSegundos;
  else if(k==='chaleco'||k==='campo'){ // las armaduras se reemplazan unas a otras
    const antes=p.armor>0&&p.armorTipo;
    p.armorTipo=k;p.armor=p.armorMax=k==='campo'?AJUSTES.campoPuntos:AJUSTES.chalecoPuntos;
    if(antes&&antes!==k){say('¡'+POWERUPS[k].name+'! Reemplazó al '+POWERUPS[antes].name.toLowerCase()+'.');return}
  }
  else if(k==='clarividencia')p.clari=AJUSTES.clarividenciaSegundos;
  else if(k==='velocidad')p.speed=AJUSTES.velocidadSegundos;
  else if(k==='jetpack'){p.jet=AJUSTES.jetpackSegundos;p.aterriza=null}
  else if(k==='clon'){const c=nuevoClon(),it=c.bar[c.sel];say('¡Un clon tuyo! '+(it?'Arranca con: '+ITEMS[it].name:'Va a buscar una caja'));return}
  else if(k==='tormenta')empezarClima(k,AJUSTES.tormentaSegundos);
  else if(k==='meteoritos')empezarClima(k,AJUSTES.meteoritosSegundos);
  else if(k==='pildora'){tomarPildora(efecto);return}
  say('¡'+POWERUPS[k].name+'! '+POWERUPS[k].corto);
}

// ¿Esta caja nueva es falsa? (ver el cofre en bestias.js) Hay una sola a la vez.
const tocaTrampa=()=>AJUSTES.cofreChance>0&&g.wave>=ZT.cofre.desde&&!g.boxes.some(b=>b.trampa)&&!g.zs.some(z=>z.t==='cofre')&&Math.random()<AJUSTES.cofreChance;
function cajaNueva(pos){const b=newBox(pos);if(tocaTrampa())b.trampa=true;g.boxes.push(b)}
// cajas (en La Fábrica salen de las máquinas por las cintas)
function updateCajas(dt){
  const cinta=AJUSTES.cintaVelocidad;
  g.boxT-=dt;
  if(g.boxT<=0){
    g.boxT=R(4,7)/masGente(AJUSTES.coopCajas);
    if(g.boxes.filter(b=>!b.trampa).length<5+2*g.jugadores.length){
      const maq=mapa.belts.filter(b=>!b.rodante); // las cintas rodantes del shopping no largan cajas
      if(maq.length&&Math.random()<.65){
        const b=maq[Math.floor(Math.random()*maq.length)];
        cajaNueva({x:b.sx,y:b.y+b.h/2});g.fx.push({k:'poof',x:b.sx,y:b.y+b.h/2,t:.35,c:'#f2c94c'});
      }else cajaNueva(freeSpot(150,750,22));
    }
  }
  for(const b of [...g.boxes]){
    b.t+=dt;if(b.fall>0)b.fall=Math.max(0,b.fall-dt);
    if(b.held)continue;
    const bt=enCinta(b.x,b.y);
    if(bt){const nx=b.x+bt.dir*cinta*dt;if(nx>bt.x+14&&nx<bt.x+bt.w-14)b.x=nx}
    if(!b.fall){const cr=corrienteEn(b.x,b.y);if(cr){b.x+=cr.vx*.8*dt;b.y+=cr.vy*.8*dt;pushOut(b,18)}} // las cajas flotan río abajo
    if(b.vx||b.vy){
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      const z=Math.hypot(b.vx,b.vy)>250&&blancos({x:b.x,y:b.y,r:18,...TODOS})[0];
      if(z&&b.trampa){despertarCofre(b);continue} // tirado con la telequinesis: se despierta justo ahí
      if(z){herir(z,30,{kx:b.vx*.5,ky:b.vy*.5});b.vx*=-.3;b.vy*=-.3}
      const ox=b.x,oy=b.y;pushOut(b,18);if(ox!==b.x||oy!==b.y){b.vx*=-.3;b.vy*=-.3}
      b.vx*=Math.pow(.05,dt);b.vy*=Math.pow(.05,dt);if(Math.hypot(b.vx,b.vy)<10)b.vx=b.vy=0;
    }
  }
}

// helicóptero (La Trinchera)
function updateHeli(dt){
  if(!mapa.heli)return;
  g.heliT-=dt;
  if(!g.heli&&g.heliT<=0){
    const p=alguno(),dir=Math.random()<.5?1:-1,y=Math.max(150,Math.min(H-150,p.y+R(-250,250)));
    g.heli={x:dir>0?-300:W+300,y,vx:dir*280,vy:R(-30,30),dropX:p.x+R(-250,250),dropped:false,rot:0,snd:0};
  }
  const h=g.heli;if(!h)return;
  h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=dt*30;h.snd-=dt;
  if(h.snd<=0&&!heliConArchivo()){h.snd=.13;const d=lejosDe(h.x,h.y);if(d<1000)snd(55,.06,'square',.05*(1-d/1000))}
  if(!h.dropped&&Math.abs(h.x-h.dropX)<20){
    h.dropped=true;const pos=spotNear(h.x,h.y,260);
    if(pos){g.boxes.push(newBox(pos,{fall:.7}));say('¡El helicóptero tiró una caja!')}
  }
  if(h.x<-400||h.x>W+400){g.heli=null;g.heliT=R(12,20)}
}

// Sonidos en bucle (helicóptero, siseo del ácido): suenan mientras pasa algo y se callan solos.
// sonidosBucle se llama en cada cuadro (también en pausa o al terminar la partida, para callarlos).
const bucles={};
function conArchivo(clave){return !!(ASSETS.sonidos[clave]&&typeof escena!=='undefined'&&escena&&escena.cache.audio.exists(clave+'_0'))}
function heliConArchivo(){return conArchivo('helicoptero')}
// nivel de 0 a 1 (por el vol del manifest); sube y baja de a poco para que no haga clic
function bucle(clave,nivel,dt){
  let b=bucles[clave];
  if(!conArchivo(clave)){if(b){b.so.stop();b.so.destroy();delete bucles[clave]}return}
  if(!b){if(nivel<=0)return;b=bucles[clave]={v:0};try{b.so=escena.sound.add(clave+'_0',{loop:true,volume:0});b.so.play()}catch(e){delete bucles[clave];return}}
  b.v+=(nivel-b.v)*Math.min(1,dt*12);
  if(nivel<=0&&b.v<.01){b.so.stop();b.so.destroy();delete bucles[clave];return}
  b.so.setVolume(b.v*(ASSETS.sonidos[clave].vol??.5));
}
function sonidosBucle(dt){
  const jugando=g&&g.state==='play'&&!g.paused,vivos=jugando?activos():[];
  const alc=ASSETS.sonidos.helicoptero?.alcance||1400,cerca=h=>h?Math.max(0,1-lejosDe(h.x,h.y)/alc)**1.5:0;
  // suena el que esté más cerca: el de La Trinchera o el jefe Helicóptero SWAT
  bucle('helicoptero',jugando?Math.max(cerca(g.heli),cerca(g.boss&&g.boss.d.id==='helicoptero'&&g.boss)):0,jugando?dt:1);
  bucle('jetpack',Math.max(0,...vivos.map(p=>p.jet>0||p.aterriza?(p.mov?1:.35):0)),jugando?dt:1);
  for(const k in CHORROS)bucle(k,jugando&&g.chorro?.k===k?1:0,jugando?dt:1);
  bucle('lluvia',jugando&&g.clima.tormenta>0?1:0,jugando?dt/4:1);
  bucle('electro',vivos.some(p=>p.efectos.electrostatica>0)?1:0,jugando?dt:1);
  bucle('acido_siseo',jugando&&g.decals.some(d=>d.k==='acido'&&lejosDe(d.x,d.y)<d.r)?1:0,jugando?dt:1);
}

function updateFx(dt){
  for(let i=g.fx.length-1;i>=0;i--){
    const f=g.fx[i];f.t-=dt;
    if(f.k==='fire'||f.k==='espuma'||f.k==='aire'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.93;f.vy*=.93;if(hitsObs(f.x,f.y,0)){f.vx=f.vy=0}}
    else if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.9;f.vy*=.9}
    else if(f.k==='cabeza'){f.x+=f.vx*dt;f.y+=f.vy*dt}
    else if(f.k==='txt')f.y-=30*dt;
    else if(f.k==='smoke'){f.y-=18*dt;f.r+=10*dt}
    if(f.t<=0)g.fx.splice(i,1);
  }
  for(let i=g.decals.length-1;i>=0;i--){const d=g.decals[i];d.t-=dt;if(d.t<=0)g.decals.splice(i,1)}
}
