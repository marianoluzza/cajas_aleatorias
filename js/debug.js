// Modo prueba: parámetros en la URL para probar jefes, armas y cosas así sin jugar toda la partida.
// Solo en esta PC: en la versión publicada no hay botón y los parámetros no hacen nada, así nadie hace trampa con un link.
// Sin parámetros no hace nada. Ejemplos (con el juego abierto en http://localhost:8080/):
//   ?jefe=helicoptero                      arranca directo con ese jefe
//   ?mapa=trinchera&jefe=reina&dios        en La Trinchera, con la Reina, sin que te lastimen
//   ?armas=minigun,c4,lanzacohetes&infinito  esas armas en la barra y nunca se gastan
//   ?oleada=12&powerups=todos              empieza en la oleada 12 con todos los powerups
//   ?zombies=evolucionado:4,swat:2         aparecen esos zombies al empezar
//   ?powerups=pildora&pildora=gigantismo   la píldora extraña hace siempre ese efecto
//   ?cajas=telequinesis                    todas las cajas traen eso
//   ?sinzombies                            no vienen oleadas (para probar armas tranquilo)
//   ?jugadores=2                           dos en esta PC: teclado y el primer joystick (sin joystick, el segundo se queda quieto)
// La lista de nombres (jefes, armas, zombies, powerups, mapas) sale en la consola del navegador (F12).
const DEBUG=(()=>{
  if(enNube())return null;
  const q=new URLSearchParams(location.search),CLAVES=['mapa','jugadores','jefe','oleada','armas','cajas','powerups','pildora','zombies','dios','infinito','sinzombies'];
  if(!CLAVES.some(k=>q.has(k)))return null; // hay otros que no son de acá: ?sala (sala.js), o los que agregan las redes al compartir el link
  const lista=(k,todos)=>{const v=q.get(k);if(!v)return[];return v==='todos'||v==='todas'?todos:v.split(',').map(s=>s.trim()).filter(Boolean)};
  const d={
    mapa:q.get('mapa'),
    jugadores:+q.get('jugadores')===2?2:1,
    jefe:q.get('jefe'),
    oleada:+q.get('oleada')||0,
    armas:lista('armas',Object.keys(ITEMS).filter(k=>!ITEMS[k].oculto)),
    cajas:lista('cajas',[]),
    powerups:lista('powerups',Object.keys(POWERUPS)),
    pildora:q.get('pildora'),
    zombies:lista('zombies',[]).map(s=>{const [t,n]=s.split(':');return[t,+n||1]}),
    dios:q.has('dios'),
    infinito:q.has('infinito'),
    sinzombies:q.has('sinzombies')
  };
  // avisa en la consola si algún nombre está mal escrito
  const errores=[];
  const mal=(tipo,v,ok)=>{if(v&&!ok.includes(v)){errores.push(`${tipo} "${v}"`);console.warn(`[prueba] ${tipo} "${v}" no existe. Opciones: ${ok.join(', ')}`)}};
  mal('mapa',d.mapa,Object.keys(MAPAS));mal('jefe',d.jefe,JEFES.map(j=>j.id));mal('efecto de la píldora',d.pildora,Object.keys(PILDORA));
  for(const a of [...d.armas,...d.cajas])mal('arma',a,Object.keys(ITEMS));
  for(const p of d.powerups)mal('powerup',p,Object.keys(POWERUPS));
  for(const [t] of d.zombies)mal('zombie',t,Object.keys(ZT));
  console.log('[prueba] activo:',d,'\nJefes:',JEFES.map(j=>j.id).join(', '),'\nArmas:',Object.keys(ITEMS).join(', '),
    '\nZombies:',Object.keys(ZT).join(', '),'\nPowerups:',Object.keys(POWERUPS).join(', '),'\nMapas:',Object.keys(MAPAS).join(', '));
  d.errores=errores;
  return d;
})();

if(DEBUG){
  // cada partida nueva (también "Jugar de nuevo") arranca con lo pedido
  const newGameNormal=newGame;
  newGame=function(){newGameNormal();aplicarDebug()};
  // arranca directo, sin pasar por el menú
  const arrancarNormal=arrancarJuego;
  if(DEBUG.jugadores>1){cuantosJuegan=2;controles=['teclado',mandos()[0]?.index??0]}
  arrancarJuego=function(){const C=controles;arrancarNormal();controles=C;start(MAPAS[DEBUG.mapa]?DEBUG.mapa:mapaId)}; // el menú saca los joysticks que no están
  // el navegador no deja sonar nada hasta el primer clic o tecla
  addEventListener('pointerdown',despertarSonido);addEventListener('keydown',despertarSonido);

  if(PILDORA[DEBUG.pildora]){const tomar=tomarPildora;tomarPildora=()=>tomar(DEBUG.pildora)}
  if(DEBUG.dios){damagePlayer=function(){}}
  if(DEBUG.infinito){spendUse=function(){}}
  if(DEBUG.cajas.length){const ok=DEBUG.cajas.filter(k=>ITEMS[k]);if(ok.length)randItem=()=>ok[Math.floor(Math.random()*ok.length)]}
  if(DEBUG.sinzombies){spawnZombie=function(){};nextWave=function(){g.between=Infinity}}
}

function aplicarDebug(){
  // armas en la barra y powerups, para todos
  cadaUno(p=>{
    DEBUG.armas.filter(k=>ITEMS[k]).slice(0,10).forEach((k,i)=>{g.bar[i]=k;g.uses[i]=ITEMS[k].usos||1});
    g.sel=0;g.dirty=true;
    for(const k of DEBUG.powerups)if(POWERUPS[k])applyPowerup(k);
    p.sinMando=typeof p.control==='number'&&!mandos().some(m=>m.index===p.control); // cuando aparezca un joystick, es suyo
  });
  // las cajas del principio también traen lo pedido
  if(DEBUG.cajas.length)for(const b of g.boxes)b.item=randItem();
  // oleada o jefe
  const ij=JEFES.findIndex(j=>j.id===DEBUG.jefe);
  if(ij>=0){
    g.wave=(ij+1)*AJUSTES.jefeCada;g.toSpawn=0;g.between=null;spawnBoss();
  }else if(DEBUG.oleada>1){g.wave=DEBUG.oleada-1;nextWave()}
  for(const [t,n] of DEBUG.zombies)if(ZT[t])for(let i=0;i<n;i++)if(t==='cofre')g.boxes.push(newBox(freeSpot(120,400,22),{trampa:true}));else g.zs.push(makeZombie(t,freeSpot(300,700,ZT[t].r+4)));
  // cartelito para acordarse de que está en modo prueba
  const partes=[DEBUG.jefe&&'jefe '+DEBUG.jefe,DEBUG.oleada&&'oleada '+DEBUG.oleada,DEBUG.dios&&'invencible',DEBUG.infinito&&'armas infinitas',DEBUG.sinzombies&&'sin oleadas'].filter(Boolean);
  setTimeout(()=>say(DEBUG.errores.length?'Modo prueba: no existe '+DEBUG.errores.join(', ')+' (mirá la consola, F12)':'Modo prueba'+(partes.length?': '+partes.join(', '):'')),300);
}

/* ---------- panel del modo prueba ---------- */
// Botoncito "prueba" abajo a la derecha (solo cuando hay una pantalla abierta: menú, pausa, fin, ayuda).
// Arma la dirección con los parámetros y recarga el juego.
if(!enNube()){
  const ov=$('ov'),btn=document.createElement('button');
  btn.id='dbgBtn';btn.type='button';btn.textContent=DEBUG?'prueba ●':'prueba';btn.title='Modo prueba';
  if(DEBUG)btn.classList.add('on');
  ov.appendChild(btn);
  btn.onclick=abrirPanelPrueba;
}

function abrirPanelPrueba(){
  const D=DEBUG||{armas:[],cajas:[],powerups:[],zombies:[]},volver=g&&g.state==='play'?renderPause:showMenu;
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const opc=(lista,sel,vacio)=>`<option value="">${vacio}</option>`+lista.map(([v,t])=>`<option value="${v}"${v===sel?' selected':''}>${esc(t)}</option>`).join('');
  const marcas=(nombre,lista,sel)=>lista.map(([v,t])=>`<label><input type="checkbox" name="${nombre}" value="${v}"${sel.includes(v)?' checked':''}> ${esc(t)}</label>`).join('');
  const armas=objetosDeAhora().filter(k=>!ITEMS[k].oculto).map(k=>[k,ITEMS[k].name]);
  const cant=Object.fromEntries(D.zombies);
  showOv(`<h2>Modo prueba</h2>
    <form id="dbgForm" class="dbg">
      <div class="fila">
        <label>Mapa <select name="mapa">${opc(Object.entries(MAPAS).map(([k,m])=>[k,m.nombre]),D.mapa,'(el de siempre)')}</select></label>
        <label>Jugadores <select name="jugadores">${opc([['2','2 en esta PC']],D.jugadores>1?'2':'','1')}</select></label>
        <label>Jefe <select name="jefe">${opc(JEFES.map(j=>[j.id,j.name]),D.jefe,'(ninguno)')}</select></label>
        <label>Oleada <input name="oleada" type="number" min="0" max="99" value="${D.oleada||''}" placeholder="1"></label>
        <label>Cajas traen <select name="cajas">${opc(armas,D.cajas[0],'(al azar)')}</select></label>
      </div>
      <div class="fila">
        <label><input type="checkbox" name="dios"${D.dios?' checked':''}> No me lastiman</label>
        <label><input type="checkbox" name="infinito"${D.infinito?' checked':''}> Armas infinitas</label>
        <label><input type="checkbox" name="sinzombies"${D.sinzombies?' checked':''}> Sin oleadas</label>
      </div>
      <fieldset><legend>Armas en la barra (hasta 10)</legend><div class="grilla">${marcas('armas',armas,D.armas)}</div></fieldset>
      <fieldset><legend>Powerups</legend><div class="grilla">${marcas('powerups',Object.entries(POWERUPS).map(([k,p])=>[k,p.name]),D.powerups)}</div></fieldset>
      <fieldset><legend>Zombies al empezar</legend><div class="grilla">${Object.entries(ZT).map(([k,z])=>`<label><input type="number" name="z_${k}" min="0" max="30" value="${cant[k]||''}" placeholder="0"> ${esc(z.name)}</label>`).join('')}</div></fieldset>
      <button type="submit">Probar</button> <button type="button" id="dbgSacar" class="sec">Sacar modo prueba</button> <button type="button" id="dbgVolver" class="sec">Volver</button>
    </form>`,'prueba');
  const f=$('dbgForm');
  // no más de 10 armas
  f.addEventListener('change',e=>{if(e.target.name==='armas'&&f.querySelectorAll('[name=armas]:checked').length>10){e.target.checked=false;say('La barra tiene 10 lugares')}});
  f.onsubmit=e=>{
    e.preventDefault();
    const q=new URLSearchParams(),v=n=>f.elements[n].value;
    for(const n of ['mapa','jugadores','jefe','cajas'])if(v(n))q.set(n,v(n));
    if(+v('oleada')>1&&!v('jefe'))q.set('oleada',v('oleada'));
    const sel=n=>[...f.querySelectorAll(`[name=${n}]:checked`)].map(i=>i.value);
    if(sel('armas').length)q.set('armas',sel('armas').join(','));
    if(sel('powerups').length)q.set('powerups',sel('powerups').join(','));
    const zs=Object.keys(ZT).map(k=>[k,+v('z_'+k)||0]).filter(([,n])=>n>0);
    if(zs.length)q.set('zombies',zs.map(([k,n])=>k+':'+n).join(','));
    for(const n of ['dios','infinito','sinzombies'])if(f.elements[n].checked)q.set(n,'');
    if(MENU_PEDIDO!==null)q.set('menu',MENU_PEDIDO);
    const s=q.toString().replace(/=(?=&|$)/g,'').replace(/%3A/g,':').replace(/%2C/g,','); // ?dios en vez de ?dios=
    location.href=location.pathname+(s?'?'+s:'');
  };
  $('dbgSacar').onclick=()=>{location.href=location.pathname+(MENU_PEDIDO!==null?'?menu='+encodeURIComponent(MENU_PEDIDO):'')};
  $('dbgVolver').onclick=volver;
  f.querySelector('select').focus();
}
// mientras escribís en el panel (o en cualquier casillero), las teclas no le llegan al juego (H, P, Enter...)
document.addEventListener('keydown',e=>{if(e.target.closest?.('form.dbg,#ov input,#ov textarea'))e.stopPropagation()},true);
