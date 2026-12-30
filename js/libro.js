// Lo que va a la web cuando el juego está publicado: cada partida (para saber cuánto se juega), los mejores puntajes y las sugerencias.
// Con Jugar.bat no hay dónde anotar: no se manda nada y los botones no aparecen. Del otro lado está nube/salas/libro.mjs.
const enNube=()=>'nube' in document.documentElement.dataset; // lo pone nube/armar.js
async function pedirLibro(ruta,cuerpo){
  let r,d=null;
  try{r=await fetch('libro/'+ruta,{method:cuerpo?'POST':'GET',keepalive:!!cuerpo,body:cuerpo&&JSON.stringify(cuerpo)});d=await r.json()}catch(e){} // keepalive: sale aunque se esté cerrando la página
  if(!r?.ok||!d)throw Error(d?.error||'No se pudo hablar con el servidor. Probá en un rato.');
  return d;
}

/* ---------- partidas ---------- */
// La anota el que la corre: en red, el anfitrión. No va nada que diga quién juega: para saber si alguien es
// nuevo o vuelve, el navegador lleva la cuenta de sus partidas y manda solo ese número.
let enCurso=null;
function empezoPartida(){enCurso=enNube()?{g,mapa:mapaId,jugadores:g.jugadores.length,enRed:!!red.rol}:null}
function contarVez(){
  try{
    const f=new Date(),hoy=[f.getFullYear(),f.getMonth()+1,f.getDate()].join('-'),[dia,n]=(localStorage.getItem('cajas_hoy')||'').split(' ');
    const vez=(+localStorage.getItem('cajas_partidas')||0)+1,vezHoy=dia===hoy?(+n||0)+1:1;
    localStorage.setItem('cajas_partidas',vez);localStorage.setItem('cajas_hoy',hoy+' '+vezHoy);return{vez,vezHoy};
  }catch(e){return{vez:0,vezHoy:0}}
}
function terminoPartida(fin){
  if(!enCurso)return;
  const {g:de,...P}=enCurso;enCurso=null;
  pedirLibro('partidas',{...P,fin,oleada:de.wave,puntos:Math.round(de.score),segundos:Math.round(de.reloj),...contarVez()}).then(d=>{
    if(!d.puesto)return;
    de.entro={...d,mapa:P.mapa,jugadores:P.jugadores};if(g===de)pedirNombre(true);
  }).catch(()=>{}); // si no se pudo anotar, el juego sigue igual
}
addEventListener('pagehide',()=>terminoPartida('cierre'));

/* ---------- puntajes ---------- */
// En la pantalla de fin, si entró entre los mejores. llego: recién contesta el servidor, y todavía puede estar apretando las teclas del juego
function pedirNombre(llego){
  const E=g.entro,caja=$('top');if(!E||!caja||g.state!=='over')return;
  let nombre='';try{nombre=localStorage.getItem('cajas_nombre')||''}catch(e){}
  caja.innerHTML=`<form class="anotarse"><p><b>¡Entraste en el puesto ${+E.puesto} de los mejores puntajes!</b></p>
    <label>${E.jugadores>1?'Sus nombres':'Tu nombre'} <input id="nombreTop" maxlength="20" autocomplete="off" spellcheck="false" value="${escapar(nombre)}"></label> <button type="submit">Anotar</button>
    <p class="nota">Lo ve cualquiera que entre al juego.</p><p class="error" hidden></p></form>`;
  const f=caja.firstChild,inp=$('nombreTop'),b=f.querySelector('button'),de=g;
  f.onsubmit=async e=>{
    e.preventDefault();const n=inp.value.trim();if(!n){inp.focus();return}
    b.disabled=true;
    try{
      await pedirLibro('nombre',{id:E.id,clave:E.clave,nombre:n});de.entro=null;
      try{localStorage.setItem('cajas_nombre',n)}catch(x){}
      if(f.isConnected)showPuntajes(renderFin,E.mapa,E.jugadores,E.id);
    }catch(x){b.disabled=false;const p=f.querySelector('.error');p.hidden=false;p.textContent=x.message}
  };
  if(!conMando(g.p))setTimeout(()=>{if(inp.isConnected){inp.focus();inp.setSelectionRange(99,99)}},llego?500:0);
}
// La tecla de caminar que quedó apretada al morir no escribe "wwwww" en el nombre
addEventListener('keydown',e=>{if(e.repeat&&e.key.length===1&&e.target.id==='nombreTop')e.preventDefault()},true);

function showPuntajes(volver,mapa,jugadores,mio){
  ayudaVolver=volver;ayudaAbierta=true;
  const boton=(que,v,texto,si)=>`<button class="tab${si?' on':''}" data-${que}="${v}">${texto}</button>`;
  showOv(`<h2>Mejores puntajes</h2>
    <div class="tabs">${Object.entries(MAPAS).map(([id,m])=>boton('pmapa',id,m.nombre,id===mapa)).join('')}</div>
    <div class="tabs">${[1,2,3,4].map(n=>boton('pcuantos',n,n===1?'1 jugador':'De a '+n,n===jugadores)).join('')}</div>
    <div id="tabla"><p>Buscando…</p></div>
    <button id="volver">Volver</button>`,'puntajes');
  const otra=(q,m,n)=>{showPuntajes(volver,m,n,mio);document.querySelector(q)?.focus()};
  document.querySelectorAll('[data-pmapa]').forEach(b=>b.onclick=()=>otra(`[data-pmapa="${b.dataset.pmapa}"]`,b.dataset.pmapa,jugadores));
  document.querySelectorAll('[data-pcuantos]').forEach(b=>b.onclick=()=>otra(`[data-pcuantos="${b.dataset.pcuantos}"]`,mapa,+b.dataset.pcuantos));
  $('volver').onclick=()=>{ayudaAbierta=false;volver()};$('volver').focus();
  const tabla=$('tabla');
  pedirLibro(`puntajes?mapa=${mapa}&jugadores=${jugadores}`).then(({mejores:L})=>{
    tabla.innerHTML=!L.length?'<p>Todavía no hay ninguno. ¡Puede ser el tuyo!</p>':`<table class="puntajes"><tr><th></th><th>Nombre</th><th class="num">Puntos</th><th class="num">Oleada</th></tr>
      ${L.map((p,i)=>`<tr${p.id===mio?' class="yo"':''}><td>${i+1}</td><td>${escapar(p.nombre)}</td><td class="num">${+p.puntos}</td><td class="num">${+p.oleada}</td></tr>`).join('')}</table>`;
  }).catch(e=>{tabla.innerHTML=`<p class="error">${escapar(e.message)}</p>`});
}

/* ---------- sugerencias ---------- */
let borrador=''; // si la pantalla se cierra (en red, porque otro sacó la pausa), lo escrito no se pierde
function showSugerencias(volver){
  ayudaVolver=volver;ayudaAbierta=true;
  const donde=g.state==='menu'?{}:{mapa:mapaId,oleada:g.wave};
  showOv(`<h2>Sugerencias</h2>
    <p>¿Qué le cambiarías? ¿Algo anda mal? ¿Se te ocurrió un arma? Contalo acá.</p>
    <form class="sugerir"><textarea id="texto" rows="5" maxlength="1000" aria-label="Tu sugerencia"></textarea>
      <p class="nota">${donde.mapa?'Va también en qué mapa y oleada estabas. ':''}Si querés que te contesten, dejá cómo encontrarte.</p>
      <p class="error" hidden></p><button type="submit">Mandar</button> <button type="button" id="volver" class="sec">Volver</button></form>
    <p class="nota">El juego también anota cada partida (mapa, cuántos juegan, oleada, puntos, duración y cuántas van en este navegador) para saber cuánto se usa, sin nada que diga quién sos.</p>`,'sugerencias');
  const f=document.querySelector('form.sugerir'),t=$('texto'),b=f.querySelector('[type=submit]'),salir=()=>{ayudaAbierta=false;volver()};
  t.value=borrador;t.oninput=()=>borrador=t.value;$('volver').onclick=salir;
  f.onsubmit=async e=>{
    e.preventDefault();if(!t.value.trim()){t.focus();return}
    b.disabled=true;
    try{
      await pedirLibro('sugerencias',{texto:t.value,...donde});borrador='';if(!f.isConnected)return;
      showOv('<h2>¡Gracias!</h2><p>Ya quedó anotada.</p><button id="volver">Volver</button>','sugerencias');$('volver').onclick=salir;$('volver').focus();
    }catch(x){b.disabled=false;const p=f.querySelector('.error');p.hidden=false;p.textContent=x.message}
  };
  t.focus();
}
