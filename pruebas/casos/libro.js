// Partidas, puntajes y sugerencias (js/libro.js), con un servidor de mentira: ENVIOS junta lo que se manda y CONTESTA lo que vuelve.
// Lo que hace el servidor de verdad se prueba en pruebas/nube.js.
var ENVIOS=[],CONTESTA={};window.fetch=async(u,o={})=>{const r=CONTESTA[String(u).split('?')[0]]??{};ENVIOS.push({u:String(u),m:o.method||'GET',c:o.body?JSON.parse(o.body):null,sigue:!!o.keepalive});if(r==='cortado')throw Error('sin internet');return{ok:!r.error,json:async()=>r}};
const espera=(ms=20)=>new Promise(r=>setTimeout(r,ms));
function publicado(si=true){enCurso=null;ENVIOS=[];CONTESTA={};for(const k of ['cajas_partidas','cajas_hoy','cajas_nombre'])localStorage.removeItem(k);if(si)document.documentElement.dataset.nube='';else delete document.documentElement.dataset.nube;red.rol=null;borrador='';ayudaAbierta=false;showMenu();ENVIOS=[]}
const partidas=()=>ENVIOS.filter(e=>e.u==='libro/partidas').map(e=>e.c);
function morir(puntos=500,oleada=4){start('barrio');g.score=puntos;g.wave=oleada;g.reloj=61.4;g.between=1e9;for(const j of g.jugadores)j.hp=0;update(1/60)}
const escribir=(id,t)=>{$(id).value=t;$(id).dispatchEvent(new Event('input'))},mandar=s=>document.querySelector(s).requestSubmit(),ver=()=>$('ovc').textContent;
var CASOS={
  async anota_la_partida(){publicado();morir();const [p]=partidas();return{ok:partidas().length===1&&JSON.stringify(p)===JSON.stringify({mapa:'barrio',jugadores:1,enRed:false,fin:'muerte',oleada:4,puntos:500,segundos:61,vez:1,vezHoy:1}),p}},
  async salir_y_cerrar_tambien(){publicado();start('barrio');g.wave=2;showMenu();start('fabrica');dispatchEvent(new Event('pagehide'));dispatchEvent(new Event('pagehide'));showMenu();const r=partidas().map(p=>[p.mapa,p.fin,p.vez,p.vezHoy].join());usarMapa('barrio');return{ok:r.join(' ')==='barrio,salida,1,1 fabrica,cierre,2,2'&&ENVIOS.every(e=>e.sigue),r}},
  async otro_dia_empieza_de_cero(){publicado();localStorage.setItem('cajas_partidas','7');localStorage.setItem('cajas_hoy','2020-1-1 5');morir();const [p]=partidas();return{ok:p.vez===8&&p.vezHoy===1,p}},
  async sin_publicar_no_manda_nada(){publicado(false);const menu=!$('sugerir')&&!$('puntajes');morir();return{ok:menu&&!$('sugerir')&&!ENVIOS.length&&g.state==='over',ENVIOS}},
  async el_invitado_no_la_anota(){publicado();start('barrio');enCurso=null;red.rol='invitado';red.canales=[];gameOver();const ok=!partidas().length;red.rol=null;return{ok}},
  async de_a_dos_van_dos(){publicado();cuantosJuegan=2;controles=['teclado',0];morir();cuantosJuegan=1;controles=[null];return{ok:partidas()[0].jugadores===2}},
  async sin_internet_sigue_igual(){publicado();CONTESTA={'libro/partidas':'cortado'};morir();await espera();return{ok:g.state==='over'&&!!$('go')&&!$('nombreTop')}},
  // los mejores
  async pide_el_nombre_si_entro(){
    publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:3},'libro/nombre':{id:9},'libro/puntajes':{mejores:[{id:4,nombre:'<img src=x onerror=window.MALO=1>',puntos:900,oleada:9},{id:9,nombre:'Ana',puntos:500,oleada:4}]}};
    morir();const antes=!!$('nombreTop');await espera();const pide=ver().includes('puesto 3')&&!!$('go');
    $('nombreTop').value='  ';mandar('.anotarse');const vacio=!ENVIOS.some(e=>e.u==='libro/nombre');
    $('nombreTop').value=' Ana ';mandar('.anotarse');await espera();const e=ENVIOS.find(e=>e.u==='libro/nombre'),t=ENVIOS.find(e=>e.u.startsWith('libro/puntajes')),yo=document.querySelector('tr.yo')?.textContent,escapa=!document.querySelector('#tabla img')&&!window.MALO&&ver().includes('<img');
    $('volver').click();const vuelve=g.state==='over'&&!!$('go')&&!$('nombreTop');morir();await espera();const recuerda=$('nombreTop').value;
    return{ok:!antes&&pide&&vacio&&JSON.stringify(e.c)==='{"id":9,"clave":"abc","nombre":"Ana"}'&&t.u==='libro/puntajes?mapa=barrio&jugadores=1'&&yo==='2Ana5004'&&escapa&&vuelve&&recuerda==='Ana',antes,pide,vacio,e,t,yo,escapa,vuelve,recuerda}},
  // Con teclado el foco va al nombre; con joystick no, porque no puede escribir y el botón A quedaría yendo y viniendo
  async foco_segun_el_control(){const r=[];for(const usa of ['teclado','mando']){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:1}};morir();g.p.usa=usa;await espera(600);r.push(document.activeElement.id)}return{ok:r.join()==='nombreTop,go',r}},
  async no_lo_pide_si_no_entro(){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:null}};morir();await espera();return{ok:!$('nombreTop')}},
  async si_ya_empezo_otra_no_molesta(){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:1}};morir();$('go').click();await espera();return{ok:g.state==='play'&&$('ov').hidden&&!$('nombreTop')}},
  async si_falla_se_puede_reintentar(){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:1},'libro/nombre':{error:'Esperá un minuto'}};morir();await espera();$('nombreTop').value='Ana';mandar('.anotarse');await espera();const f=document.querySelector('.anotarse');return{ok:f.querySelector('.error').textContent==='Esperá un minuto'&&!f.querySelector('button').disabled&&$('nombreTop').value==='Ana'}},
  async tabla_desde_el_menu(){publicado();CONTESTA={'libro/puntajes':{mejores:[]}};$('puntajes').click();await espera();const vacia=ver().includes('Todavía no hay ninguno');document.querySelector('[data-pmapa=bosque]').click();document.querySelector('[data-pcuantos="2"]').click();await espera();const u=ENVIOS.at(-1).u;$('volver').click();return{ok:vacia&&u==='libro/puntajes?mapa=bosque&jugadores=2'&&!!$('jugadores'),u}},
  // sugerencias
  async manda_la_sugerencia(){publicado();start('barrio');g.wave=6;togglePause();$('sugerir').click();mandar('.sugerir');const vacio=!ENVIOS.length;escribir('texto','Más perros');mandar('.sugerir');await espera();const e=ENVIOS.at(-1),gracias=ver().includes('Gracias');$('volver').click();return{ok:vacio&&e.u==='libro/sugerencias'&&JSON.stringify(e.c)==='{"texto":"Más perros","mapa":"barrio","oleada":6}'&&gracias&&g.paused&&ver().includes('Pausa')&&!borrador,e}},
  async desde_el_menu_va_sin_mapa(){publicado();$('sugerir').click();escribir('texto','hola');mandar('.sugerir');await espera();return{ok:JSON.stringify(ENVIOS.at(-1).c)==='{"texto":"hola"}'}},
  async no_pierde_lo_escrito(){publicado();CONTESTA={'libro/sugerencias':'cortado'};$('sugerir').click();escribir('texto','algo largo');mandar('.sugerir');await espera();const avisa=ver().includes('No se pudo hablar')&&$('texto').value==='algo largo';$('volver').click();$('sugerir').click();return{ok:avisa&&$('texto').value==='algo largo'}},
  async escribir_no_toca_el_juego(){publicado();start('barrio');togglePause();$('sugerir').click();for(const code of ['KeyP','KeyH','Escape'])$('texto').dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));return{ok:!!$('texto')&&g.paused}},
  async tecla_apretada_no_escribe(){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:1}};morir();await espera();const t=(key,repeat)=>$('nombreTop').dispatchEvent(new KeyboardEvent('keydown',{key,repeat,bubbles:true,cancelable:true}));return{ok:!t('w',true)&&t('w',false)&&t('Backspace',true)}}
};
var FOTOS={
  libro_menu(){publicado()},
  libro_fin(){publicado();CONTESTA={'libro/partidas':{id:9,clave:'abc',puesto:3}};morir()},
  libro_puntajes(){publicado();CONTESTA={'libro/puntajes':{mejores:['Ana','Beto y Caro','Dani'].map((nombre,i)=>({id:i,nombre,puntos:5200-i*730,oleada:14-i*2}))}};showPuntajes(showMenu,'barrio',1,1)},
  libro_sugerencias(){publicado();start('barrio');g.wave=3;togglePause();$('sugerir').click()}
};
