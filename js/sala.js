// Salas para jugar en red: los navegadores se encuentran con un código de 4 letras (pedidos a /sala, ver salas.js) y después se
// conectan directo entre ellos con WebRTC. Lo que se mandan lo arma y lo entiende red.js; acá están la conexión y las pantallas.
const RED_VERSION=4,MAX_JUGADORES=4;
const ESPERA={respuesta:25e3,abrir:15e3,silencio:15e3}; // ms

/* ---------- mensajes ---------- */
function armarCanal(dc,pc){
  const c={ns:[],cuantos:0,ok:0,jugando:false,visto:performance.now(),
    enviar(m){if(dc.readyState==='open')try{dc.send(typeof m==='string'?m:JSON.stringify(m))}catch(e){}},
    pendiente:()=>dc.bufferedAmount,
    cerrar(){c.recibir=null;setTimeout(()=>{dc.close();pc.close()},150)}}; // un instante, para que salga el último mensaje
  const fin=()=>{if(c.cerrado)return;c.cerrado=true;c.alCerrar?.()};
  dc.onmessage=e=>{c.visto=performance.now();let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&typeof m==='object')c.recibir?.(m)};
  dc.onclose=fin;pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'||pc.connectionState==='closed')fin()};
  return c;
}
// Una vez por segundo: que del otro lado sepan que seguimos acá, y ver si alguien dejó de contestar
setInterval(()=>{
  if(!red.rol||!red.canales.length)return;
  if(esAnfitrion()&&g.state!=='menu'&&performance.now()-(red.ultimo||0)>900)enviarEstado();
  for(const c of [...red.canales]){
    c.enviar({t:'l'});
    if(performance.now()-c.visto>ESPERA.silencio){c.cerrar();c.alCerrar?.()}
  }
},1000);
addEventListener('pagehide',()=>{for(const c of red.canales)c.enviar({t:'chau'})});
// El navegador frena las pestañas tapadas: si es la del anfitrión, se pausa para todos
document.addEventListener('visibilitychange',()=>{
  if(esInvitado()&&g&&document.hidden)soltarControles();
  if(!esAnfitrion()||!g||g.state!=='play')return;
  if(document.hidden&&!g.paused)ponerPausa(true,locales()[0]);
  enviarEstado();
});

/* ---------- pedidos a la sala ---------- */
async function pedirSala(metodo,ruta,cuerpo){
  let r,d=null;
  try{r=await fetch('sala'+ruta,{method:metodo,body:cuerpo&&JSON.stringify(cuerpo)});d=await r.json()}catch(e){}
  if(!r)throw Error('No se pudo hablar con el servidor de la sala.');
  if(!r.ok||!d)throw Object.assign(Error(d?.error||'Este servidor no tiene salas para jugar en red.'),{estado:r.status});
  return d;
}
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
// Espera a que el navegador junte sus direcciones, así va todo en un solo mensaje. Chrome a veces no avisa que terminó: si ya
// hay alguna y no aparecen más por un ratito, alcanza (con servidores de afuera, ice, se espera más: esas tardan)
function conDirecciones(pc,ice){
  return new Promise(r=>{
    let t=setTimeout(r,3000);
    pc.onicecandidate=e=>{clearTimeout(t);if(!e.candidate||pc.iceGatheringState==='complete')r();else t=setTimeout(r,ice.length?1500:300)};
  });
}

/* ---------- anfitrión ---------- */
async function crearSala(){
  despertarSonido();
  const d=await pedirSala('POST','');
  Object.assign(red,{rol:'anfitrion',canales:[],mios:[...controles],sala:d});
  const ice=(await pedirSala('GET','/'+d.codigo)).ice;
  showSala();mirarPedidos(d,ice);
}
async function mirarPedidos(sala,ice){
  let fallas=0;
  while(red.sala===sala){
    try{
      const {pedidos}=await pedirSala('GET',`/${sala.codigo}/pedidos?clave=${sala.clave}`);fallas=0;
      if(sala.perdida){sala.perdida=false;if(red.sala===sala&&g.state==='menu')showSala()} // era un corte y volvió
      for(const p of pedidos)await atenderPedido(sala,ice,p).catch(()=>pedirSala('POST',`/${sala.codigo}/responder?clave=${sala.clave}`,{id:p.id,rechazado:true})); // que no vuelva a aparecer
    }catch(e){if(red.sala===sala&&(e.estado===404||++fallas===5)){sala.perdida=true;if(g.state==='menu')showSala();if(e.estado===404)return}}
    await dormir(g.state==='play'?3000:1000);
  }
}
async function atenderPedido(sala,ice,{id,oferta}){
  const pc=new RTCPeerConnection({iceServers:ice});
  pc.ondatachannel=e=>{
    const c=armarCanal(e.channel,pc);c.recibir=m=>recibirDeInvitado(c,m);c.alCerrar=()=>seFueInvitado(c);
  };
  setTimeout(()=>{if(pc.connectionState!=='connected')pc.close()},ESPERA.respuesta+ESPERA.abrir);
  try{
    await pc.setRemoteDescription({type:'offer',sdp:oferta});
    const juntas=conDirecciones(pc,ice);await pc.setLocalDescription(await pc.createAnswer());await juntas;
    await pedirSala('POST',`/${sala.codigo}/responder?clave=${sala.clave}`,{id,respuesta:pc.localDescription.sdp});
  }catch(e){pc.close();throw e}
}
function recibirDeInvitado(c,m){
  if(!esAnfitrion())return;
  if(m.t==='hola'){
    if(red.canales.includes(c))return;
    const total=red.mios.length+red.canales.reduce((n,o)=>n+o.cuantos,0),cuantos=m.cuantos===2?2:1;
    const no=m.v!==RED_VERSION?'El anfitrión tiene otra versión del juego. Recarguen la página los dos.':total+cuantos>MAX_JUGADORES?`La sala está llena: entran hasta ${MAX_JUGADORES}.`:null;
    if(no){c.enviar({t:'no',motivo:no});c.cerrar();return}
    c.cuantos=cuantos;red.canales.push(c);avisarSala();return;
  }
  if(!red.canales.includes(c))return;
  if(m.t==='c'&&c.jugando)recibirControles(c,m);
  else if(m.t==='pausa'&&c.jugando){
    if(g.state!=='play'||g.paused===!!m.si||(document.hidden&&!m.si))return;
    ponerPausa(!!m.si,g.jugadores[c.ns.includes(m.n)?m.n:c.ns[0]]);enviarEstado();
  }else if(m.t==='chau'){c.cerrar();c.alCerrar()}
}
// Les cuenta a todos quiénes están. En la sala también acomoda los lugares; en medio de una partida cada uno sigue con el suyo
function contarSala(){
  const jugando=g.state!=='menu',total=jugando?red.mios.length+red.canales.reduce((n,c)=>n+c.cuantos,0):repartirLugares();
  for(const c of red.canales)c.enviar({t:'sala',total,ns:c.ns,jugando:jugando&&!c.jugando});
  return total;
}
function avisarSala(){
  if(!esAnfitrion())return;
  if(g.state==='menu'){showSala();return}
  contarSala();if(red.canales.some(c=>!c.jugando))say('Alguien entró a la sala: juega en la próxima partida');
}

/* ---------- invitado ---------- */
async function entrarSala(codigo){
  despertarSonido();
  const {ice}=await pedirSala('GET','/'+codigo),pc=new RTCPeerConnection({iceServers:ice}),dc=pc.createDataChannel('juego');
  try{
    const abierto=new Promise((si,no)=>{dc.onopen=si;setTimeout(()=>no(Error('Se encontraron, pero no se pudieron conectar. '+(ice.length?'La conexión a internet de alguno de los dos no deja ir directo. Prueben con otra red, por ejemplo la del celular.':'Fijate que las dos PCs estén en la misma red y que el firewall deje pasar al navegador.'))),ESPERA.respuesta+ESPERA.abrir)});
    abierto.catch(()=>{});
    const juntas=conDirecciones(pc,ice);await pc.setLocalDescription(await pc.createOffer());await juntas;
    const {id}=await pedirSala('POST',`/${codigo}/entrar`,{oferta:pc.localDescription.sdp});
    let respuesta=null;for(const t=performance.now();!respuesta&&performance.now()-t<ESPERA.respuesta;){await dormir(400);({respuesta}=await pedirSala('GET',`/${codigo}/respuesta?id=${id}`))}
    if(!respuesta)throw Error('El anfitrión no contesta. ¿Tiene la sala abierta en pantalla?');
    await pc.setRemoteDescription({type:'answer',sdp:respuesta});await abierto;
  }catch(e){pc.close();throw e}
  const c=armarCanal(dc,pc);c.recibir=recibirDeAnfitrion;c.alCerrar=()=>salirDeRed('Se cortó la conexión con el anfitrión.');
  Object.assign(red,{rol:'invitado',canales:[c],mios:[...controles],sala:{codigo}});
  c.enviar({t:'hola',v:RED_VERSION,cuantos:red.mios.length});showSala();
}
function recibirDeAnfitrion(m){
  if(!esInvitado())return;
  if(m.t==='e')aplicarEstado(m);
  else if(m.t==='partida')empezarInvitado(m);
  else if(m.t==='sala'){Object.assign(red.sala,{total:num(m.total,1,MAX_JUGADORES),ns:Array.isArray(m.ns)?m.ns:[],jugando:!!m.jugando});if(g.state==='menu'&&!ayudaAbierta)showSala()}
  else if(m.t==='no')salirDeRed(m.motivo);
  else if(m.t==='chau')salirDeRed('El anfitrión cerró la sala.');
}
// Vuelve al menú de siempre, con los controles que tenía esta PC
function salirDeRed(motivo=''){
  if(!red.rol)return;
  if(esAnfitrion())pedirSala('POST',`/${red.sala.codigo}/cerrar?clave=${red.sala.clave}`).catch(()=>{});
  for(const c of red.canales){c.alCerrar=null;c.enviar({t:'chau'});c.cerrar()}
  cuantosJuegan=red.mios.length;controles=[...red.mios];
  Object.assign(red,{rol:null,canales:[],sala:null,antes:new Map(),ent:new Map(),generales:null,ev:[]});
  usarMapa(mapaId);newGame();g.state='menu';
  if(motivo)showRed('',motivo);else showMenu();
}

/* ---------- pantallas ---------- */
const escapar=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
// Crear una sala o entrar a una
function showRed(codigo='',error=''){
  g.state='menu';ayudaAbierta=false;arreglarControles();
  const dos=cuantosJuegan>1;codigo=codigo.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
  showOv(`<h2>Jugar en red</h2>
    <p>Hasta 4 jugadores. Uno crea la sala y los demás entran con el código.${dos?' En esta PC juegan 2.':''}</p>
    ${error?`<p class="error">${escapar(error)}</p>`:''}
    <button id="crear">Crear una sala</button>
    <form id="entrar" class="entrar"><label>Código <input id="codigo" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${codigo}"></label> <button type="submit">Entrar</button></form>
    <button id="volver" class="sec">Volver</button>`,'red');
  const hacerlo=(texto,fn)=>{
    $('ovc').innerHTML=`<h2>Jugar en red</h2><p>${texto}</p>`;
    fn().catch(e=>{if(!red.rol||red.rol==='anfitrion'){Object.assign(red,{rol:null,sala:null});showRed(codigo,e.message)}});
  };
  $('crear').onclick=()=>hacerlo('Creando la sala…',crearSala);
  $('entrar').onsubmit=e=>{e.preventDefault();const c=$('codigo').value.trim().toUpperCase();if(c.length!==4){$('codigo').focus();return}codigo=c;hacerlo('Entrando a la sala '+escapar(c)+'…',()=>entrarSala(c))};
  $('volver').onclick=()=>showMenu();
  if(codigo.length===4)document.querySelector('#entrar button').focus();else $('crear').focus();
}
// La sala: quiénes están y, para el anfitrión, el mapa
function showSala(){
  const anfi=esAnfitrion(),S=red.sala,foco=document.activeElement?.dataset?.map;g.state='menu';ayudaAbierta=false;
  if(anfi){enviarEstado();for(const c of red.canales)c.jugando=false}
  const total=anfi?contarSala():S.total||0,mios=anfi?red.mios.map((_,n)=>n):S.ns||[],dir=S.direcciones?.[0];
  const quien=n=>mios.includes(n)?'vos':n===0?'anfitrión':'';
  showOv(`<h2>Sala ${S.codigo}</h2>
    ${!anfi?'':S.perdida?'<p class="error">Se perdió la sala: los que están siguen, pero no puede entrar nadie más.</p>'
      :dir?`<p>En la otra PC, abrí <b class="dir">${dir.replace('http://','')}</b> en el navegador, entrá a <b>Jugar en red</b> y poné <b>${S.codigo}</b>.</p>${S.direcciones.length>1?`<p class="nota">Si no abre, probá con ${S.direcciones.slice(1).map(d=>d.replace('http://','')).join(' o ')}.</p>`:''}`
      :location.hostname==='localhost'||location.hostname==='127.0.0.1'?'<p>Así solo entran desde esta misma PC. Para que entren otras de la red, cerrá la ventana negra y abrí el juego con <b>Jugar en red.bat</b>.</p>'
      :`<p>Los demás entran en esta misma dirección, a <b>Jugar en red</b>, con el código <b>${S.codigo}</b>.</p><p class="nota">Si dejás esta pestaña tapada varios minutos, puede que no puedan entrar.</p>`}
    <div class="lugares">${Array.from({length:MAX_JUGADORES},(_,n)=>n<total?`<span style="--col:${COLOR_J[n]}">Jugador ${n+1}${quien(n)?' ('+quien(n)+')':''}</span>`:'<span class="libre">Lugar libre</span>').join('')}</div>
    ${anfi?`<p><b>${total>red.mios.length?'Elegí el mapa para empezar:':'Esperando a que entre alguien…'}</b></p>
      <div class="maps">${Object.entries(MAPAS).map(([id,m])=>`<button data-map="${id}"${total>red.mios.length?'':' disabled'}><span>${m.nombre}</span><small>${m.desc}</small></button>`).join('')}</div>`
      :S.jugando?'<p>Están jugando. Entrás en la próxima partida.</p>':'<p>Esperando a que el anfitrión elija el mapa…</p>'}
    <button id="volver" class="sec">${anfi?'Cerrar la sala':'Salir de la sala'}</button>`,'sala');
  document.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>start(b.dataset.map));
  $('volver').onclick=()=>salirDeRed();
  (document.querySelector(`[data-map="${foco||mapaId}"]:not(:disabled)`)||$('volver')).focus();
}
