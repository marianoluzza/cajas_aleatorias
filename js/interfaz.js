// Interfaz: menú, pausa, ayuda, fin de partida, barra rápida, teclado/mouse y el bucle principal.

/* ---------- pantallas ---------- */
const volverDeAca=()=>g.state==='play'?renderPause:g.state==='over'?renderFin:showMenu; // la pantalla que está abierta ahora
const botonSugerir=()=>enNube()?' <button id="sugerir" class="sec">Sugerencias</button>':'';
// pantalla: cuál es, para los diseños de js/menus.js
function showOv(html,pantalla){
  $('ovc').innerHTML=html;$('ov').hidden=false;ponerPantalla(pantalla);
  const b=$('go');if(b){b.onclick=()=>start(mapaId);b.focus()}
  const m=$('menu');if(m)m.onclick=()=>{if(esInvitado())salirDeRed();else showMenu()};
  const h=$('ayuda');if(h)h.onclick=()=>showHelp(volverDeAca());
  const s=$('sugerir');if(s)s.onclick=()=>showSugerencias(volverDeAca());
  avisarDisenio(pantalla);
}
function showMenu(foco){
  terminoPartida('salida');
  if(g)g.state='menu';
  if(red.rol){showSala();return} // en red se vuelve a la sala
  ayudaAbierta=false;arreglarControles();
  const dos=cuantosJuegan>1,falta=faltaControl();
  if(typeof foco!=='string')foco=document.activeElement?.closest('#jugadores')&&document.activeElement.id; // si se rearma solo, seguís en el mismo botón
  const D=datosMenu(document.documentElement.dataset.pantalla==='menu'&&!$('ov').hidden);
  showOv(disenio?disenio.html(D):`<h2>Cajas Aleatorias</h2>
    ${dos?'<p class="nota"><b>Teclado:</b> <kbd>WASD</kbd> moverse, mouse apuntar, clic usar, <kbd>F</kbd> lanzar / soltar, <kbd>E</kbd> abrir caja, <kbd>1</kbd>…<kbd>0</kbd> elegir espacio, <kbd>P</kbd> pausa</p>':`<p>Los zombies invadieron todo. Agarrá las cajas sorpresa y sobreviví con lo que te toque. ¡Ojo, no podés saltar!</p>
    <div class="keys">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> moverse</span>
      <span><kbd>Mouse</kbd> apuntar</span>
      <span><kbd>Clic</kbd> golpear / usar</span>
      <span><kbd>E</kbd> recoger caja</span>
      <span><kbd>F</kbd> lanzar / soltar</span>
      <span><kbd>P</kbd> pausa</span>
      <span><kbd>H</kbd> ayuda</span>
      <span><kbd>1</kbd>…<kbd>0</kbd> elegir espacio</span>
    </div>`}
    ${dos||mandos().length?'<p class="nota"><b>Joystick:</b> palanca izquierda moverse, derecha apuntar, <kbd>RT</kbd> usar, <kbd>LT</kbd> lanzar / soltar, <kbd>A</kbd> abrir caja, <kbd>LB</kbd> <kbd>RB</kbd> elegir espacio, <kbd>Start</kbd> pausa</p>':''}
    <div id="jugadores">
      <div class="tabs"><button id="j1" class="tab${dos?'':' on'}">1 jugador</button><button id="j2" class="tab${dos?' on':''}">2 en esta PC</button><button id="enred" class="tab"${falta?' disabled':''}>Jugar en red…</button></div>
      ${dos?`<div class="tabs">${controles.map((c,n)=>`<button id="control${n}" class="control" style="--col:${COLOR_J[n]}"${c===undefined?' disabled':''}>Jugador ${n+1}: ${c===undefined?'falta el joystick':nombreControl(c)}</button>`).join('')}</div>
      <p class="nota">${falta?'Conectá un joystick y apretale cualquier botón para que aparezca.':'Tocá un control para cambiarlo. Si uno cae, lo levanta un crucifijo o vuelve en la próxima oleada.'}</p>`:''}
    </div>
    <p><b>Elegí el mapa:</b></p>
    <div class="maps">${Object.entries(MAPAS).map(([id,m])=>`<button data-map="${id}"${falta?' disabled':''}><span>${m.nombre}</span><small>${m.desc}</small><small>Récord${dos?' de a '+cuantosJuegan:''}: ${bestOf(claveRecord(id))}</small></button>`).join('')}</div>
    <button id="ayuda" class="sec">Ayuda: armas, powerups y enemigos</button>${enNube()?' <button id="puntajes" class="sec">Mejores puntajes</button>':''}${botonSugerir()}`,'menu');
  if($('puntajes'))$('puntajes').onclick=()=>showPuntajes(showMenu,mapaId,cuantosJuegan);
  const btns=document.querySelectorAll('[data-map]');
  btns.forEach(b=>b.onclick=()=>start(b.dataset.map));
  $('j1').onclick=()=>{cuantosJuegan=1;showMenu('j1')};
  $('j2').onclick=()=>{cuantosJuegan=2;showMenu('j2')};
  $('enred').onclick=()=>showRed();
  if(dos)controles.forEach((_,n)=>$('control'+n).onclick=()=>{cambiarControl(n);showMenu('control'+n)});
  disenio?.alMontar?.($('ovc'),D);
  ((foco&&$(foco))||(falta?$('j2'):document.querySelector(`[data-map="${mapaId}"]`)||btns[0]))?.focus();
}
function gameOver(){
  g.state='over';for(const j of g.jugadores)j.tk=j.beam=null;
  const clave=claveRecord(mapaId);g.record=g.score>bestOf(clave);if(g.record)saveBest(clave,g.score);
  sonar('fin',200,.6,'sawtooth',.06,.25);
  renderFin();terminoPartida('muerte');
}
function renderFin(){
  const varios=g.jugadores.length>1,inv=esInvitado();
  showOv(`<h2>${varios?'¡Los atraparon!':'¡Te atraparon!'}</h2><p>${MAPAS[mapaId].nombre}: ${varios?'llegaron':'llegaste'} a la oleada <b>${g.wave}</b> con <b>${g.score}</b> puntos.</p>
    <p>${g.record?'¡Nuevo récord!':'Récord: <b>'+bestOf(claveRecord(mapaId))+'</b>'}</p>
    <div id="top"></div>
    ${inv?'<p>Esperando a que el anfitrión empiece otra…</p>':'<button id="go">Jugar de nuevo</button>'} <button id="menu" class="sec">${inv?'Salir de la sala':red.rol?'Volver a la sala':'Elegir mapa'}</button>${botonSugerir()}`,'fin');
  pedirNombre();
  if(!red.rol&&g.jugadores.some(j=>j.sinMando)&&!DEBUG)$('go').onclick=showMenu; // falta un joystick: que lo vea en el menú
}
function start(id){
  despertarSonido();
  if(id!==mapaId||!mapa)usarMapa(id);
  ayudaAbierta=false;
  if(esAnfitrion())redAntesDeEmpezar();
  newGame();$('ov').hidden=true;cv.focus();empezoPartida();
  if(esAnfitrion())redEmpezo();
}
function renderPause(){
  ayudaAbierta=false;
  const tapada=esInvitado()&&g.tapada;
  showOv('<h2>Pausa</h2>'+(tapada?'<p>El anfitrión tapó o minimizó la ventana del juego. Sigue cuando vuelva.</p>':g.pauso&&g.jugadores.length>1?`<p>Pausó el jugador ${g.pauso.n+1}.</p>`:'')+`${tapada?'':'<p>Apretá <kbd>P</kbd> para seguir jugando.</p>'}<button id="go"${tapada?' disabled':''}>Seguir</button> <button id="ayuda" class="sec">Ayuda</button> <button id="menu" class="sec">${esInvitado()?'Salir de la sala':red.rol?'Volver a la sala':'Salir al menú'}</button>${botonSugerir()}`,'pausa');
  $('go').onclick=()=>togglePause(red.rol?locales()[0]:null);
}
function ponerPausa(si,quien=null){
  g.paused=si;g.pauso=quien;for(const j of g.jugadores)j.down=false;
  if(!si){ayudaAbierta=false;$('ov').hidden=true}else if(!ayudaAbierta)renderPause();
}
function togglePause(quien=null){
  if(g.state!=='play')return;
  if(esInvitado())red.canales[0]?.enviar({t:'pausa',si:!g.paused,n:quien?.n}); // la partida la frena el anfitrión
  else ponerPausa(!g.paused,quien);
}

/* ---------- ayuda (se arma con los datos de config.js) ---------- */
let ayudaAbierta=false,ayudaTab='armas',ayudaVolver=showMenu;
function showHelp(volver){ayudaVolver=volver;ayudaAbierta=true;renderHelp()}
// Los objetos que pueden tocar ahora, por grupo: [clave, título del grupo]
function objetosPorGrupo(){
  const hay=objetosDeAhora().filter(k=>!ITEMS[k].oculto),conGrupo=GRUPOS_AYUDA.flatMap(([,ks])=>ks);
  return[...GRUPOS_AYUDA,['Otros',hay.filter(k=>!conGrupo.includes(k))]].flatMap(([t,ks])=>ks.filter(k=>hay.includes(k)).map(k=>[k,t]));
}
function renderHelp(){
  const tabs=[['armas','Armas y objetos'],['powerups','Powerups'],['enemigos','Enemigos'],['jefes','Jefes']];
  let cards=[];
  if(ayudaTab==='armas')cards=objetosPorGrupo().map(([k,grupo])=>[k,ITEMS[k],grupo]).map(([k,v,grupo])=>({grupo,icon:k,name:v.name,desc:v.desc,extra:v.usos>1?`Dura: ${v.usos} ${v.unidad||'usos'}`:'Se usa una vez'}));
  if(ayudaTab==='powerups')cards=Object.entries(POWERUPS).map(([k,v])=>({icon:k,name:v.name,desc:v.desc,
    extra:{radar:AJUSTES.radarSegundos+' s de batería',chaleco:'Aguanta '+AJUSTES.chalecoPuntos+' de daño',campo:'Aguanta '+AJUSTES.campoPuntos+' de daño y rebota disparos',clarividencia:AJUSTES.clarividenciaSegundos+' s',velocidad:AJUSTES.velocidadSegundos+' s',jetpack:AJUSTES.jetpackSegundos+' s',clon:AJUSTES.clonSegundos+' s, menos si lo atacan',tormenta:AJUSTES.tormentaSegundos+' s',meteoritos:AJUSTES.meteoritosSegundos+' s',pildora:'Un efecto al azar, unos 20 s'}[k]||''}));
  if(ayudaTab==='enemigos')cards=Object.entries(ZT).filter(([k,v])=>!v.oculto).map(([k,v])=>({z:{t:k,d:v,r:v.r},name:v.name,desc:v.desc,extra:(v.de?'Los trae '+v.de:`Desde la oleada ${v.desde}`+(v.aparece?', '+v.aparece:''))+` · Vida ${v.hp}`}));
  if(ayudaTab==='jefes')cards=JEFES.map((v,i)=>({z:{t:'jefe',boss:true,d:v,r:v.r},name:v.name,desc:v.desc,extra:`Oleada ${(i+1)*AJUSTES.jefeCada}, ${(i+1+JEFES.length)*AJUSTES.jefeCada}… · Vida ${v.hp}`}));
  $('ovc').innerHTML=`<h2>Ayuda</h2>
    <div class="tabs">${tabs.map(([k,n])=>`<button class="tab${k===ayudaTab?' on':''}" data-tab="${k}">${n}</button>`).join('')}</div>
    ${ayudaTab==='powerups'?'<p class="nota">Aparecen brillando en el mapa. Se agarran pasando por encima y no ocupan lugar en la barra.</p>':''}
    ${ayudaTab==='jefes'?`<p class="nota">Cada ${AJUSTES.jefeCada} oleadas aparece un jefe. Al derrotarlo suelta 3 cajas y un powerup.</p>`:''}
    <div class="cards">${cards.map((c,i)=>`${c.grupo&&c.grupo!==cards[i-1]?.grupo?`<h3>${c.grupo}</h3>`:''}<div class="card"><canvas width="144" height="144" data-i="${i}"></canvas><div><b>${c.name}</b><p>${c.desc}</p><small>${c.extra}</small></div></div>`).join('')}</div>
    <button id="volver">Volver</button>`;
  $('ov').hidden=false;ponerPantalla('ayuda');
  document.querySelectorAll('.card canvas').forEach(cvs=>{
    const c=cvs.getContext('2d'),it=cards[+cvs.dataset.i];
    c.scale(2,2);c.translate(36,36);
    if(it.icon)pintarTextura(c,'it_'+it.icon,58);
    else pintarTextura(c,it.z.boss?'jefe_'+it.z.d.id:'z_'+it.z.t,it.z.boss?130:115,-Math.PI/2);
  });
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ayudaTab=b.dataset.tab;renderHelp();document.querySelector(`[data-tab="${ayudaTab}"]`)?.focus()});
  $('volver').onclick=()=>{ayudaAbierta=false;ayudaVolver()};
  $('ov').scrollTop=0; // el botón Volver está abajo de todo: que el foco no lleve la pantalla hasta ahí
  avisarDisenio('ayuda');
  $('volver').focus({preventScroll:true});
}
function toggleHelp(){if(!g)return;
  if(ayudaAbierta){ayudaAbierta=false;ayudaVolver();return}
  if(g.state==='play'){if(!g.paused)togglePause(red.rol?locales()[0]:null);showHelp(()=>g.paused?renderPause():$('ov').hidden=true)}
  else if(g.state==='menu')showHelp(showMenu);
}
$('helpBtn').onclick=()=>{toggleHelp();$('helpBtn').blur()};

/* ---------- barra rápida ---------- */
function crearBarra(bar,alTocar){
  bar.innerHTML=Array.from({length:10},(_,i)=>`<div class="slot" data-i="${i}"><b>${(i+1)%10}</b><canvas width="64" height="64"></canvas><i></i><u><s></s></u></div>`).join('');
  [...bar.children].forEach((s,i)=>s.onclick=()=>alTocar(i));
  return[...bar.children];
}
const slots=crearBarra($('bar'),i=>{if(g)elegirLugar(i)});
// durabilidad: número (balas, golpes) y barrita de lo que queda
function renderBar(p=g.p,lugares=slots){
  lugares.forEach((s,i)=>{
    const it=p.bar[i],def=it&&ITEMS[it];
    s.classList.toggle('on',i===p.sel);
    const c=s.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,64);
    if(it){c.translate(32,32);pintarTextura(c,'it_'+it,58)}
    s.querySelector('i').textContent=def&&def.usos>1&&!def.barra?Math.ceil(p.uses[i]):'';
    const u=s.querySelector('u'),f=def&&def.usos>1?p.uses[i]/def.usos:-1;
    u.hidden=f<0;if(f>=0){u.firstChild.style.width=Math.max(0,f*100)+'%';u.firstChild.style.background=f<.25?'#e63946':f<.5?'#f2c94c':'#3ddc84'}
    s.title=it?def.name:'Vacío';
  });
  p.dirty=false;
}
const ponerTexto=(el,t)=>{if(el.textContent!==t)el.textContent=t};
function textoMano(p){
  const it=p.bar[p.sel],u=p.uses[p.sel],def=it&&ITEMS[it];
  let n=it?def.name+(def.barra?` (${Math.round(u/def.usos*100)}%)`:def.usos?` (quedan ${Math.ceil(u)})`:''):p.suit>0?'Mano vacía: ¡piña de superhéroe!':'Mano vacía (piña)';
  if(p.suit>0)n+=` · Traje de superhéroe: ${Math.ceil(p.suit)} s`;
  return n;
}
const TEXTO_CAIDO='Caído: te levanta un crucifijo, o volvés en la próxima oleada';
// De a dos en la misma PC: un panel para cada uno con su vida, su armadura y su barra, del lado que le toca en la pantalla
const paneles={de:null,lista:[]};
function armarPaneles(){
  const L=locales(),varios=L.length>1;paneles.de=g.jugadores;document.querySelector('main').classList.toggle('varios',varios);
  $('paneles').innerHTML=!varios?'':L.map(j=>`<section class="panel" style="--col:${COLOR_J[j.n]}">
    <div class="datos"><b>Jugador ${j.n+1}</b><span class="hp"><i></i></span><span class="arm" hidden><span></span> <span class="hp ar"><i></i></span></span></div>
    <div class="bar"></div><div class="mano"></div></section>`).join('');
  paneles.lista=!varios?[]:L.map((j,i)=>{
    const el=$('paneles').children[i],q=s=>el.querySelector(s);
    return{j,el,vida:q('.datos>.hp i'),arm:q('.arm'),mano:q('.mano'),slots:crearBarra(q('.bar'),k=>{if(delTeclado()===j)con(j,()=>elegirLugar(k))})}; // con el mouse, solo la tuya
  });
}
function pintarArmadura(p,caja,texto,barra){
  caja.hidden=!(p.armor>0);barra.style.width=p.armor/(p.armorMax||1)*100+'%';
  ponerTexto(texto,p.armorTipo==='campo'?'Campo':'Chaleco');barra.style.background=p.armorTipo==='campo'?'#5ce1e6':'';
}
function panelesTick(){
  if(paneles.de!==g.jugadores)armarPaneles();
  for(const [i,P] of paneles.lista.entries()){
    const j=P.j,lado=ladoDe(j),m=$('msg'+i);
    if(j.dirty)renderBar(j,P.slots);
    P.el.style.order=lado;P.el.classList.toggle('caido',!!j.caido);P.vida.style.width=j.hp+'%';
    pintarArmadura(j,P.arm,P.arm.children[0],P.arm.children[1].firstChild);
    ponerTexto(P.mano,j.caido?TEXTO_CAIDO:j.sinMando?'Falta el joystick: conectalo y apretá un botón':textoMano(j));
    if(m){m.style.left=lado?'75%':'25%';m.style.borderColor=COLOR_J[j.n]}
  }
}

/* ---------- entrada ---------- */
addEventListener('keydown',e=>{if(!g)return;
  if(e.code==='KeyH'){toggleHelp();return}
  if(e.code==='KeyP'){togglePause(delTeclado()||null);return}
  if(e.code==='Escape'&&ayudaAbierta){toggleHelp();return}
  if(g.state==='menu'&&e.code==='Enter'&&!document.activeElement?.matches('button')){if(!red.rol&&document.querySelector('[data-map]:not(:disabled)'))start(mapaId);return} // solo en el menú, no en la sala ni mientras se conecta
  if(g.state!=='play'||g.paused)return;
  keys[e.code]=true;
  const m=e.code.match(/^Digit(\d)$/);
  conTeclado(()=>{
    if(m)elegirLugar((+m[1]+9)%10);
    if(e.code==='KeyE'&&!e.repeat)hacer('agarrar');
    if(e.code==='KeyF'&&!e.repeat)hacer('lanzar');
  });
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{ // en red, cambiar de ventana no frena a los demás: solo suelta tus teclas
  if(!g)return;for(const k in keys)keys[k]=false;
  if(red.rol){for(const j of locales())j.down=false}else if(g.state==='play'&&!g.paused)togglePause();
});
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.sx=e.clientX-r.left;mouse.sy=e.clientY-r.top});
cv.addEventListener('mousedown',e=>{if(!g||e.button!==0||g.state!=='play'||g.paused)return;conTeclado(()=>{g.down=true;hacer('usar')})});
addEventListener('mouseup',()=>{const j=g&&delTeclado();if(j&&!conMando(j))j.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(!g||g.state!=='play'||g.paused||!cv.matches(':hover'))return;e.preventDefault();conTeclado(()=>elegirLugar((g.sel+(e.deltaY>0?1:9))%10))},{passive:false});

/* ---------- arranque ---------- */
// La escena de Phaser llama a hudTick() en cada cuadro para actualizar la parte HTML
function hudTick(){
  panelesTick();
  if(!dosAca()){
    if(g.dirty)renderBar();
    ponerTexto($('name'),g.p.caido&&deACuantos()?TEXTO_CAIDO:textoMano(g.p));
    $('hpb').style.width=g.p.hp+'%';pintarArmadura(g.p,$('arw'),$('arn'),$('arb'));
  }
  $('wv').textContent=g.wave;$('zc').textContent=g.zs.filter(deLaOleada).length+g.toSpawn;$('sc').textContent=g.score;
}
let mapaInicial='barrio';
function arrancarJuego(){usarMapa(mapaInicial);newGame();showMenu();g.dirty=true;const s=new URLSearchParams(location.search).get('sala');if(s!==null)showRed(s)} // ?sala=ABCD: con el código ya puesto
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
