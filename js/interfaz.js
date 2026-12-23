// Interfaz: menú, pausa, ayuda, fin de partida, barra rápida, teclado/mouse y el bucle principal.

/* ---------- pantallas ---------- */
function showOv(html){
  $('ovc').innerHTML=html;$('ov').hidden=false;
  const b=$('go');if(b){b.onclick=()=>start(mapaId);b.focus()}
  const m=$('menu');if(m)m.onclick=showMenu;
  const h=$('ayuda');if(h)h.onclick=()=>showHelp(g.state==='play'?renderPause:showMenu);
}
function showMenu(){
  if(g)g.state='menu';
  ayudaAbierta=false;
  showOv(`<h2>Cajas Aleatorias</h2>
    <p>Los zombies invadieron todo. Agarrá las cajas sorpresa y sobreviví con lo que te toque. ¡Ojo, no podés saltar!</p>
    <div class="keys">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> moverse</span>
      <span><kbd>Mouse</kbd> apuntar</span>
      <span><kbd>Clic</kbd> golpear / usar</span>
      <span><kbd>E</kbd> recoger caja</span>
      <span><kbd>F</kbd> lanzar / soltar</span>
      <span><kbd>P</kbd> pausa</span>
      <span><kbd>H</kbd> ayuda</span>
      <span><kbd>1</kbd>…<kbd>0</kbd> elegir espacio</span>
    </div>
    <p><b>Elegí el mapa:</b></p>
    <div class="maps">${Object.entries(MAPAS).map(([id,m])=>`<button data-map="${id}"><span>${m.nombre}</span><small>${m.desc}</small><small>Récord: ${bestOf(id)}</small></button>`).join('')}</div>
    <button id="ayuda" class="sec">Ayuda: armas, powerups y enemigos</button>`);
  const btns=document.querySelectorAll('[data-map]');
  btns.forEach(b=>b.onclick=()=>start(b.dataset.map));
  (document.querySelector(`[data-map="${mapaId}"]`)||btns[0])?.focus();
}
function gameOver(){
  g.state='over';for(const j of g.jugadores)j.tk=j.beam=null;
  const clave=claveRecord(mapaId),nuevo=g.score>bestOf(clave);if(nuevo)saveBest(clave,g.score);
  sonar('fin',200,.6,'sawtooth',.06,.25);
  showOv(`<h2>¡Te atraparon!</h2><p>${MAPAS[mapaId].nombre}: llegaste a la oleada <b>${g.wave}</b> con <b>${g.score}</b> puntos.</p>
    <p>${nuevo?'¡Nuevo récord!':'Récord: <b>'+bestOf(clave)+'</b>'}</p>
    <button id="go">Jugar de nuevo</button> <button id="menu" class="sec">Elegir mapa</button>`);
}
function start(id){
  try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  if(id!==mapaId||!mapa)usarMapa(id);
  ayudaAbierta=false;
  newGame();$('ov').hidden=true;cv.focus();
}
function renderPause(){
  ayudaAbierta=false;
  showOv('<h2>Pausa</h2><p>Apretá <kbd>P</kbd> para seguir jugando.</p><button id="go">Seguir</button> <button id="ayuda" class="sec">Ayuda</button> <button id="menu" class="sec">Salir al menú</button>');
  $('go').onclick=togglePause;
}
function togglePause(){
  if(g.state!=='play')return;g.paused=!g.paused;for(const j of g.jugadores)j.down=false;
  if(g.paused)renderPause();
  else{ayudaAbierta=false;$('ov').hidden=true}
}

/* ---------- ayuda (se arma con los datos de config.js) ---------- */
let ayudaAbierta=false,ayudaTab='armas',ayudaVolver=showMenu;
function showHelp(volver){ayudaVolver=volver;ayudaAbierta=true;renderHelp()}
function renderHelp(){
  const tabs=[['armas','Armas y objetos'],['powerups','Powerups'],['enemigos','Enemigos'],['jefes','Jefes']];
  let cards=[];
  if(ayudaTab==='armas')cards=objetosDeAhora().map(k=>[k,ITEMS[k]]).filter(([k,v])=>!v.oculto).map(([k,v])=>({icon:k,name:v.name,desc:v.desc,extra:v.usos>1?`Dura: ${v.usos} ${v.unidad||'usos'}`:'Se usa una vez'}));
  if(ayudaTab==='powerups')cards=Object.entries(POWERUPS).map(([k,v])=>({icon:k,name:v.name,desc:v.desc,
    extra:{radar:AJUSTES.radarSegundos+' s de batería',chaleco:'Aguanta '+AJUSTES.chalecoPuntos+' de daño',campo:'Aguanta '+AJUSTES.campoPuntos+' de daño y rebota disparos',clarividencia:AJUSTES.clarividenciaSegundos+' s',velocidad:AJUSTES.velocidadSegundos+' s',jetpack:AJUSTES.jetpackSegundos+' s',clon:AJUSTES.clonSegundos+' s, menos si lo atacan',tormenta:AJUSTES.tormentaSegundos+' s',meteoritos:AJUSTES.meteoritosSegundos+' s',pildora:'Un efecto al azar, unos 20 s'}[k]||''}));
  if(ayudaTab==='enemigos')cards=Object.entries(ZT).filter(([k,v])=>!v.oculto).map(([k,v])=>({z:{t:k,d:v,r:v.r},name:v.name,desc:v.desc,extra:(v.refuerzo?'Los trae '+v.de:`Desde la oleada ${v.desde}`)+` · Vida ${v.hp}`}));
  if(ayudaTab==='jefes')cards=JEFES.map((v,i)=>({z:{t:'jefe',boss:true,d:v,r:v.r},name:v.name,desc:v.desc,extra:`Oleada ${(i+1)*AJUSTES.jefeCada}, ${(i+1+JEFES.length)*AJUSTES.jefeCada}… · Vida ${v.hp}`}));
  $('ovc').innerHTML=`<h2>Ayuda</h2>
    <div class="tabs">${tabs.map(([k,n])=>`<button class="tab${k===ayudaTab?' on':''}" data-tab="${k}">${n}</button>`).join('')}</div>
    ${ayudaTab==='powerups'?'<p class="nota">Aparecen brillando en el mapa. Se agarran pasando por encima y no ocupan lugar en la barra.</p>':''}
    ${ayudaTab==='jefes'?`<p class="nota">Cada ${AJUSTES.jefeCada} oleadas aparece un jefe. Al derrotarlo suelta 3 cajas y un powerup.</p>`:''}
    <div class="cards">${cards.map((c,i)=>`<div class="card"><canvas width="144" height="144" data-i="${i}"></canvas><div><b>${c.name}</b><p>${c.desc}</p><small>${c.extra}</small></div></div>`).join('')}</div>
    <button id="volver">Volver</button>`;
  $('ov').hidden=false;
  document.querySelectorAll('.card canvas').forEach(cvs=>{
    const c=cvs.getContext('2d'),it=cards[+cvs.dataset.i];
    c.scale(2,2);c.translate(36,36);
    if(it.icon)pintarTextura(c,'it_'+it.icon,58);
    else pintarTextura(c,it.z.boss?'jefe_'+it.z.d.id:'z_'+it.z.t,it.z.boss?130:115,-Math.PI/2);
  });
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ayudaTab=b.dataset.tab;renderHelp();document.querySelector(`[data-tab="${ayudaTab}"]`)?.focus()});
  $('volver').onclick=()=>{ayudaAbierta=false;ayudaVolver()};
  $('volver').focus();
}
function toggleHelp(){if(!g)return;
  if(ayudaAbierta){ayudaAbierta=false;ayudaVolver();return}
  if(g.state==='play'){if(!g.paused){g.paused=true;for(const j of g.jugadores)j.down=false}showHelp(renderPause)}
  else if(g.state==='menu')showHelp(showMenu);
}
$('helpBtn').onclick=()=>{toggleHelp();$('helpBtn').blur()};

/* ---------- barra rápida ---------- */
const bar=$('bar');
bar.innerHTML=Array.from({length:10},(_,i)=>`<div class="slot" data-i="${i}"><b>${(i+1)%10}</b><canvas width="64" height="64"></canvas><i></i><u><s></s></u></div>`).join('');
const slots=[...bar.children];
slots.forEach((s,i)=>s.onclick=()=>{if(g){g.sel=i;g.dirty=true}});
// durabilidad: número (balas, golpes) y barrita de lo que queda
function renderBar(){
  slots.forEach((s,i)=>{
    const it=g.bar[i],def=it&&ITEMS[it];
    s.classList.toggle('on',i===g.sel);
    const c=s.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,64);
    if(it){c.translate(32,32);pintarTextura(c,'it_'+it,58)}
    s.querySelector('i').textContent=def&&def.usos>1&&!def.barra?Math.ceil(g.uses[i]):'';
    const u=s.querySelector('u'),f=def&&def.usos>1?g.uses[i]/def.usos:-1;
    u.hidden=f<0;if(f>=0){u.firstChild.style.width=Math.max(0,f*100)+'%';u.firstChild.style.background=f<.25?'#e63946':f<.5?'#f2c94c':'#3ddc84'}
    s.title=it?def.name:'Vacío';
  });
  g.dirty=false;
}
let lastName='';
function updateName(){
  const it=g.bar[g.sel],u=g.uses[g.sel],def=it&&ITEMS[it];
  let n=it?def.name+(def.barra?` (${Math.round(u/def.usos*100)}%)`:def.usos?` (quedan ${Math.ceil(u)})`:''):g.p.suit>0?'Mano vacía: ¡piña de superhéroe!':'Mano vacía (piña)';
  if(g.p.suit>0)n+=` · Traje de superhéroe: ${Math.ceil(g.p.suit)} s`;
  if(n!==lastName){$('name').textContent=n;lastName=n}
}

/* ---------- entrada ---------- */
addEventListener('keydown',e=>{if(!g)return;
  if(e.code==='KeyH'){toggleHelp();return}
  if(e.code==='KeyP'){togglePause();return}
  if(e.code==='Escape'&&ayudaAbierta){toggleHelp();return}
  if(g.state==='menu'&&e.code==='Enter'&&!document.activeElement?.matches('button')){start(mapaId);return}
  if(g.state!=='play'||g.paused)return;
  keys[e.code]=true;
  const m=e.code.match(/^Digit(\d)$/);
  conTeclado(()=>{
    if(m){g.sel=(+m[1]+9)%10;g.dirty=true}
    if(e.code==='KeyE'&&!e.repeat)pickUp();
    if(e.code==='KeyF'&&!e.repeat)throwIt();
  });
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{if(!g)return;for(const k in keys)keys[k]=false;if(g.state==='play'&&!g.paused)togglePause()});
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.sx=e.clientX-r.left;mouse.sy=e.clientY-r.top});
cv.addEventListener('mousedown',e=>{if(!g||e.button!==0||g.state!=='play'||g.paused)return;conTeclado(()=>{g.down=true;use()})});
addEventListener('mouseup',()=>{const j=g&&delTeclado();if(j&&!conMando(j))j.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(!g||g.state!=='play'||g.paused||!cv.matches(':hover'))return;e.preventDefault();conTeclado(()=>{g.sel=(g.sel+(e.deltaY>0?1:9))%10;g.dirty=true})},{passive:false});

/* ---------- arranque ---------- */
// La escena de Phaser llama a hudTick() en cada cuadro para actualizar la parte HTML
function hudTick(){
  if(g.dirty)renderBar();
  updateName();
  $('hpb').style.width=g.p.hp+'%';
  const pa=g.p;$('arw').hidden=!(pa.armor>0);$('arb').style.width=pa.armor/(pa.armorMax||1)*100+'%';
  $('arn').textContent=pa.armorTipo==='campo'?'Campo':'Chaleco';$('arb').style.background=pa.armorTipo==='campo'?'#5ce1e6':'';
  $('wv').textContent=g.wave;$('zc').textContent=g.zs.filter(z=>!(z.aliado>0)).length+g.toSpawn;$('sc').textContent=g.score;
}
let mapaInicial='barrio';
function arrancarJuego(){usarMapa(mapaInicial);newGame();showMenu();g.dirty=true}
window.claude?.hot?.snapshot?.(()=>({mapa:mapaId}));
const crearJuego=d=>{
  if(d&&MAPAS[d.mapa])mapaInicial=d.mapa;
  new Phaser.Game({
    type:Phaser.WEBGL,canvas:cv,backgroundColor:'#22252b',banner:false,
    scale:{mode:Phaser.Scale.RESIZE,parent:'stage'},
    input:{keyboard:false,gamepad:false},
    scene:[Escena]
  });
};
window.claude?.hot?.ready?window.claude.hot.ready(crearJuego):crearJuego(window.claude?.hot?.data??{});
