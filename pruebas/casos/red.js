// Juego en red sin red: en la misma página hay un anfitrión y un invitado, cada uno con su g y su red, y los mensajes pasan de uno
// a otro con la demora que se pida. El reloj también es de mentira. La conexión de verdad (WebRTC) se prueba en pruebas/dos_chrome.js.
var T=1000;performance.now=()=>T;
var OTRO=null,IDA=[],VUELTA=[],DEMORA=0,BYTES=0,ESTADOS=0;
const cambiar=()=>{const o={g,red:{...red},cuantosJuegan,controles,keys:{...keys}};if(OTRO){g=OTRO.g;for(const k in red)delete red[k];Object.assign(red,OTRO.red);cuantosJuegan=OTRO.cuantosJuegan;controles=OTRO.controles;for(const k in keys)delete keys[k];Object.assign(keys,OTRO.keys)}OTRO=o};
function invitado(fn){cambiar();try{return fn(g)}finally{cambiar()}} // hace algo del lado del invitado
// Arma una partida en red: mios = controles del anfitrión, suyos = los del invitado
function enRed(suyos=[null],mios=[null],preparar){
  salirSinAvisar();IDA=[];VUELTA=[];DEMORA=0;BYTES=ESTADOS=0;MANDOS=[];
  const pasa=(L,m)=>{const s=typeof m==='string'?m:JSON.stringify(m);if(s.includes('"t":"e"')){BYTES+=s.length;ESTADOS++}L.push({t:T+DEMORA,m:s})};
  const c={ns:[],cuantos:suyos.length,ok:0,visto:T,enviar:m=>pasa(IDA,m),pendiente:()=>c.lleno||0,cerrar(){}},d={visto:T,enviar:m=>pasa(VUELTA,m),pendiente:()=>0,cerrar(){}};
  OTRO={g:null,red:{...red,rol:'invitado',canales:[d],mios:suyos,sala:{codigo:'ABCD'},ent:new Map(),antes:new Map(),ev:[],acciones:[],hist:{},s:0,hora:0,ult:0,previa:0},cuantosJuegan:1,controles:[null],keys:{}};
  OTRO.g={state:'menu',jugadores:[],fx:[],decals:[],zs:[],clones:[]};
  Object.assign(red,{rol:'anfitrion',canales:[c],mios,sala:{codigo:'ABCD',clave:'x'},antes:new Map(),ent:new Map(),ev:[],generales:null,ultimo:0});
  redAntesDeEmpezar();campoLibre();g.paused=false;g.jugadores.forEach((j,i)=>Object.assign(j,{x:1000+i*150,y:800,mx:1500,my:800}));preparar?.();redEmpezo();repartir();
  return[g.jugadores,c];
}
function repartir(){
  while(VUELTA.length&&VUELTA[0].t<=T)recibirDeInvitado(red.canales[0]||{ns:[]},JSON.parse(VUELTA.shift().m));
  if(IDA.length&&IDA[0].t<=T)invitado(()=>{while(IDA.length&&IDA[0].t<=T)recibirDeAnfitrion(JSON.parse(IDA.shift().m))});
}
// Avanza las dos PCs a la vez, a 60 cuadros por segundo
function pasarRed(s,cada,cadaInv){
  for(let i=0;i<Math.round(s*60);i++){
    T+=1000/60;repartir();cada?.(i);if(g.state==='play'&&!g.paused)update(1/60);redAnfitrion();
    invitado(()=>{cadaInv?.(i);redInvitado(1/60)});
  }
}
function ponerseAlDia(){enviarEstado();T+=DEMORA*2+1;repartir();invitado(()=>{red.hora=red.ult;moverSuave(0)})}
function salirSinAvisar(){for(const k of ['rol','sala'])red[k]=null;red.canales=[];red.ev=[];red.antes=new Map();OTRO=null}
// Compara lo que tiene cada uno. Los jugadores del invitado se mueven solos, así que su x, y, ang van aparte
function diferencias(){
  ponerseAlDia();const mal=[],de=new Map(enListas().flatMap(([l,os])=>os.map(o=>[ids.get(o),{l,o}]))),suyos=red.canales[0].ns;
  const valor=(v,l,k)=>k==='d'&&l==='zs'?0:plano(v);
  invitado(()=>{
    for(const [id,{l,o}] of de){
      const E=red.ent.get(id);if(!E){mal.push(l+' falta');continue}
      for(const k in o){
        if(NO_VA.has(k)||(l==='jugadores'&&suyos.includes(o.n)&&['x','y','ang','walk','haloT','volando','mov','beam','hielo'].includes(k)))continue;
        const a=valor(o[k],l,k),b=E.o[k];if(a===undefined)continue;
        if(k==='d'){if(b?.name!==o.d.name)mal.push(l+'.d');continue}
        const igual=(a,b)=>typeof a==='number'?RELOJ[l]?.[k]&&a<=0?!(b>0):LIBRES.has(l)&&['x','y','rot'].includes(k)?k==='rot'||Math.abs(a-b)<70:(ANGULOS.includes(k)?Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.02:Math.abs(a-(b??0))<(RELOJ[l]?.[k]?.2:.02)):a&&a.$?b===red.ent.get(a.$)?.o||(b===null&&!red.ent.has(a.$)):a&&typeof a==='object'?b&&Object.keys(a).every(q=>igual(a[q],b[q])):a===(b??null)||a===b;
        if(!igual(a,b))mal.push(`${l}.${k}: ${JSON.stringify(a)} / ${b&&typeof b==='object'?'{}':b}`);
      }
      for(const k in E.o)if(o[k]===undefined&&!['ph','selEspera'].includes(k))mal.push(l+'.'+k+' sobra');
    }
    for(const [l,os] of enListas())if(os.length!==[...de.values()].filter(q=>q.l===l).length)mal.push(l+' cantidad');
  });
  return[...new Set(mal)];
}
// Juega un rato y revisa cada tanto que las dos PCs tengan lo mismo y que el invitado lo pueda dibujar
function espejo(s,cada){
  const mal=new Set();
  pasarRed(s,i=>{cada?.(i);if(i%25===24){invitado(()=>{render(escena,1/60);hudTick()});for(const d of diferencias())mal.add(d)}});
  return[...mal].slice(0,12);
}
const tecla=(t,si)=>{keys[t]=si};
// Pasa el tiempo con la pestaña del invitado tapada: le llegan los mensajes pero no tiene cuadros
function tapado(s,cada){
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  try{for(let i=0;i<Math.round(s*60);i++){T+=1000/60;repartir();cada?.(i);if(g.state==='play'&&!g.paused)update(1/60);redAnfitrion()}repartir()}finally{delete document.hidden}
}
// Uno más en la sala, que solo anota lo que le mandan
const otroMas=(mas={})=>{const dice=[];return{dice,c:{ns:[],cuantos:0,enviar:m=>dice.push(typeof m==='string'?JSON.parse(m):m),pendiente:()=>0,cerrar(){},...mas}}};
var CASOS={
  cada_arma_se_ve_igual(){const mal={};for(const k of Object.keys(ITEMS)){const [[a,b]]=enRed();for(const [i,t] of ['comun','grandote','lobo','viscosidad'].entries())zombi(t,1300+i*70,760+i*30,{hp:400});for(const j of [a,b]){con(j,()=>dar(k));j.hp=60}
    const r=espejo(2,i=>{for(const j of [a,b])con(j,()=>{j.down=i%30<20;j.mx=1350;j.my=790;j.ang=Math.atan2(j.my-j.y,j.mx-j.x);if(i===5)use();if(i===60)throwIt()})});if(r.length)mal[k]=r}return{ok:!Object.keys(mal).length,mal}},
  cada_powerup_se_ve_igual(){const mal={};for(const k of [...Object.keys(POWERUPS),...Object.keys(PILDORA)]){const [[a,b]]=enRed();zombi('comun',1250,800,{hp:300});for(const j of [a,b])con(j,()=>PILDORA[k]?applyPowerup('pildora',k):applyPowerup(k));const r=espejo(1.6);if(r.length)mal[k]=r}return{ok:!Object.keys(mal).length,mal}},
  cada_zombie_se_ve_igual(){const mal={};for(const t of Object.keys(ZT)){enRed();for(let i=0;i<3;i++)zombi(t,1250+i*60,700+i*60);g.boxes.push(newBox({x:1300,y:820}));const r=espejo(3);if(r.length)mal[t]=r}return{ok:!Object.keys(mal).length,mal}},
  cada_arma_robada_se_ve_igual(){const mal={};for(const it of Object.keys(ARMAS_ZOMBIE)){enRed();zombi('evolucionado',1300,800,{item:it,usos:usosZombie(it),hp:900,cd:.1});const r=espejo(2.5);if(r.length)mal[it]=r}return{ok:!Object.keys(mal).length,mal}},
  el_cofre_y_el_necronomicon_se_ven_igual(){const [[a,b]]=enRed();g.boxes.push(newBox({x:b.x+40,y:b.y},{item:'katana',trampa:true}));con(a,()=>dar('necronomicon'));for(let i=0;i<4;i++)killZ(zombi('comun',900,600+i*60));const mal=espejo(.6);const tumbas=invitado(()=>g.tumbas.length);con(b,()=>pickUp());zombi('grandote',b.x+100,b.y+60,{hp:1e6});con(a,()=>use());mal.push(...espejo(4,()=>{a.hp=b.hp=100}));const v=invitado(()=>[g.zs.filter(z=>z.revivido).length,g.zs.some(z=>z.t==='cofre'&&z.presa?.o)]);return{ok:!mal.length&&tumbas===4&&v[0]===4&&v[1],mal,tumbas,v}},
  cada_jefe_se_ve_igual(){const mal={};for(const d of JEFES){const [L]=enRed();jefe(d.id,1500,700).cd=.2;const r=espejo(6,()=>{for(const j of L)j.hp=100});if(r.length)mal[d.id]=r;const q=invitado(()=>g.boss?.d.id);if(q!==d.id)mal[d.id]=[q,...r]}return{ok:!Object.keys(mal).length,mal}},
  el_que_recien_llega_ve_todo(){const [[a,b],c]=enRed();for(const t of Object.keys(ZT))zombi(t,1500,700,{hp:500});for(const j of [a,b])con(j,()=>{dar('bidon');j.down=true});pasarRed(1);c.lleno=1e9;pasarRed(1);const antes=IDA.length;c.lleno=0;c.atrasado=true;const mal=diferencias();return{ok:!mal.length&&red.canales[0].atrasado===false,mal,antes}},
  si_se_atora_no_acumula(){const [,c]=enRed();zombi('comun',1500,700);c.lleno=1e9;const n=IDA.length;pasarRed(1);const m=IDA.length-n;c.lleno=0;pasarRed(.3);const mal=diferencias();return{ok:m===0&&!mal.length,m,mal}},
  // la partida de verdad, con oleadas, cajas y todo, en cada mapa
  partida_entera(){const mal={};for(const id of Object.keys(MAPAS)){ORIG=null;usarMapa(id);const [L]=enRed([null],[null],()=>{const J=g.jugadores;newGame();$('ov').hidden=true;g.wave=4;for(const j of g.jugadores)j.hp=100});
      const r=espejo(12,i=>{for(const j of g.jugadores){j.hp=100;j.ang+=.03;j.mx=j.x+Math.cos(j.ang)*200;j.my=j.y+Math.sin(j.ang)*200;j.down=i%60<40;if(i%50===0)con(j,()=>{if(j.bar.includes(null))pickUp();j.bar[0]??=Object.keys(ITEMS)[i/50%Object.keys(ITEMS).length|0];j.uses[0]||=3;use()})}});if(r.length)mal[id]=r}
    ORIG=null;usarMapa('barrio');return{ok:!Object.keys(mal).length,mal}},

  camina_y_queda_donde_dice_el_anfitrion(){
    const r=[];for(const ms of [0,40,120]){const [[a,b]]=enRed();DEMORA=ms;let salto=0,x=null,al=null;
      invitado(()=>tecla('KeyD',true));pasarRed(1,null,i=>{const p=g.p;if(x!==null)salto=Math.max(salto,Math.abs(p.x-x-3.5));x=p.x;if(i===2)al=p.x});
      const lejos=invitado(()=>g.p.x)-b.x;invitado(()=>tecla('KeyD',false));pasarRed(1);r.push({ms,al:al-1150,salto,lejos,fin:Math.hypot(invitado(()=>g.p.x)-b.x,invitado(()=>g.p.y)-b.y),anduvo:b.x-1150,quieto:a.x})}
    return{ok:r.every(q=>q.al>5&&q.salto<4&&q.fin<1.5&&q.anduvo>190&&q.quieto===1000),r};
  },
  contra_una_pared_no_tiembla(){enRed();pared(1250,600,60,400);DEMORA=60;invitado(()=>tecla('KeyD',true));pasarRed(1.5);let mn=1e9,mx=0;pasarRed(1,null,()=>{mn=Math.min(mn,g.p.x);mx=Math.max(mx,g.p.x)});return{ok:mx-mn<1,mn,mx}},
  teletransporte_de_una(){const [[,b]]=enRed();DEMORA=40;con(b,()=>dar('doble'));pasarRed(.2);invitado(()=>{g.p.mx=1450;g.p.my=800;con(g.p,()=>hacer('usar'))});pasarRed(.4);const p=invitado(()=>g.p.x);return{ok:b.x>1300&&Math.abs(p-b.x)<2,p,b:b.x}},
  los_otros_se_ven_suaves(){const [[a]]=enRed();keys.KeyD=true;let mx=0,mn=9,x=null;pasarRed(.4);pasarRed(1,null,()=>{const q=g.jugadores[0].x;if(x!==null){mx=Math.max(mx,q-x);mn=Math.min(mn,q-x)}x=q});keys.KeyD=false;return{ok:mn>1&&mx<7,mn,mx,a:a.x}},
  dispara_y_elige(){const [[a,b]]=enRed();DEMORA=50;con(b,()=>{dar('pistola');b.bar[3]='katana';b.uses[3]=5});pasarRed(.3);invitado(()=>{g.p.mx=1500;g.p.my=800;con(g.p,()=>hacer('usar'))});pasarRed(.3);const tiro=b.uses[0]===14&&a.uses[0]===0&&invitado(()=>g.p.uses[0]===14);
    invitado(()=>con(g.p,()=>elegirLugar(3)));const ya=invitado(()=>g.p.sel);let volvio=false;pasarRed(.5,null,()=>{if(g.p.sel!==3)volvio=true});return{ok:tiro&&ya===3&&!volvio&&b.sel===3,tiro,ya,volvio,sel:b.sel}},
  abre_una_caja(){const [[,b]]=enRed();g.boxes.push(newBox({x:b.x+10,y:b.y},{item:'katana'}));pasarRed(.2);invitado(()=>{g.p.sel=5;con(g.p,()=>elegirLugar(5));con(g.p,()=>hacer('agarrar'))});pasarRed(.3);return{ok:b.bar[0]==='katana'&&b.sel===0&&invitado(()=>g.p.bar[0]==='katana'&&g.p.sel===0&&!g.boxes.length),sel:invitado(()=>g.p.sel)}},
  no_maneja_a_los_demas(){const [[a,b],c]=enRed();con(a,()=>dar('pistola'));recibirDeInvitado(c,{t:'c',s:1,j:[[0,1,0,5,5,1],[7,1,1,1,1,1]],a:[[0,'usar'],[0,'sel',4],[1,'constructor'],[1,'sel',99],[1,'sel','x']]});for(const m of [{t:'c'},{t:'c',j:5},{t:'c',j:[[1,NaN,'a',null,{},1]],a:3},{t:'pausa'},{t:'zz'}])recibirDeInvitado(c,m);pasarRed(.2);
    return{ok:a.x===1000&&a.uses[0]===15&&a.sel===0&&!a.down&&[b.x,b.y,b.mx,b.my,b.ang].every(Number.isFinite)&&b.sel>=0&&b.sel<=9,b:[b.x,b.y,b.sel]}},
  joystick_del_invitado(){const [[a,b]]=enRed();const m=mando();m.axes[0]=1;pasarRed(.5,null,()=>leerMandos());const x=b.x;return{ok:x>1230&&a.x===1000,x}},
  dos_en_la_pc_del_invitado(){const [L]=enRed(['teclado',0],[null]);mando();const r=invitado(()=>{hudTick();return{n:locales().map(j=>j.n).join(),yo:g.p.n,paneles:$('paneles').children.length,dos:dosAca()}});MANDOS[0].axes[1]=1;invitado(()=>tecla('KeyA',true));pasarRed(.5,null,()=>{leerMandos();render(escena,1/60)});hudTick();
    return{ok:r.n==='1,2'&&r.yo===1&&r.paneles===2&&r.dos&&L[1].x<1100&&L[2].y>870&&L[0].x===1000,...r,L:L.map(j=>[j.x,j.y])}},
  dos_en_la_del_anfitrion(){const [L]=enRed([null],['teclado',0]);return{ok:L.length===3&&L.map(j=>j.control).join()==='teclado,0,red'&&invitado(()=>g.p.n)===2&&locales().length===2}},

  avisos_a_quien_le_toca(){const [[a,b]]=enRed();$('msg').textContent='';con(b,()=>say('solo vos'));const aca=$('msg').textContent;pasarRed(.2);const alla=$('msg').textContent;$('msg').textContent='';con(a,()=>say('solo el anfitrión'));$('msg').textContent='';pasarRed(.2);const nada=$('msg').textContent;say('todos');$('msg').textContent='';pasarRed(.2);return{ok:aca===''&&alla==='solo vos'&&nada===''&&$('msg').textContent==='todos',aca,alla,nada}},
  sonidos_y_efectos_llegan(){const [[a]]=enRed();const S=sonar,P=snd;let n=[];pasarRed(.1);explode(1300,700,80,10);sonar('no_existe',440,.1);enviarEstado();invitado(()=>{sonar=k=>n.push(k);snd=f=>n.push(f)});try{repartir();T+=1;repartir()}finally{sonar=S;snd=P}const f=invitado(()=>g.fx.filter(f=>f.k==='boom').length+g.decals.filter(d=>d.k==='crater').length);return{ok:n.includes('explosion')&&n.includes(440)&&f===2,n,f}},
  pausa_el_invitado(){enRed();DEMORA=30;invitado(()=>togglePause(g.p));pasarRed(.2);const r=[g.paused,g.pauso?.n===1,invitado(()=>g.paused),$('ovc').textContent.includes('Pausó el jugador 2')];invitado(()=>togglePause(g.p));pasarRed(.3);r.push(!g.paused,invitado(()=>!g.paused),$('ov').hidden);return{ok:r.every(Boolean),r}},
  dos_pausan_a_la_vez(){enRed();DEMORA=30;invitado(()=>togglePause(g.p));togglePause(g.p);pasarRed(.4);return{ok:g.paused&&invitado(()=>g.paused)}},
  anfitrion_tapado(){enRed();Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));repartir();const r=[g.paused,invitado(()=>g.paused&&g.tapada),$('ovc').textContent.includes('tapó')];invitado(()=>togglePause(g.p));T+=1;repartir();r.push(g.paused);delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));repartir();r.push(!$('ovc').textContent.includes('tapó'));invitado(()=>togglePause(g.p));T+=1;repartir();r.push(!g.paused);return{ok:r.every(Boolean),r}},
  cambiar_de_ventana_no_pausa(){enRed();dispatchEvent(new Event('blur'));return{ok:!g.paused}},
  fin_y_otra(){const [[a,b]]=enRed();const v=bests.barrio_2j;a.hp=b.hp=0;pasarRed(.3);const r=[g.state==='over',invitado(()=>g.state==='over'),!$('go')||$('ovc').textContent.includes('Esperando')];start('fabrica');pasarRed(.2);r.push(invitado(()=>g.state==='play'&&mapaId==='fabrica'&&g.p.n===1&&g.p.hp===100));localStorage.removeItem('cajas_best_barrio_2j');bests.barrio_2j=v;ORIG=null;usarMapa('barrio');return{ok:r.every(Boolean),r}},
  volver_a_la_sala(){enRed();pasarRed(.1);showMenu();const anfi=$('ovc').textContent.includes('Sala ABCD')&&!!document.querySelector('[data-map]');T+=1;repartir();const inv=$('ovc').textContent.includes('Esperando a que el anfitrión')&&invitado(()=>g.state==='menu');return{ok:anfi&&inv,anfi,inv}},
  caido_mira_al_companero(){const [[a,b]]=enRed();a.x=600;b.x=1900;b.hp=0;pasarRed(.4);const x=invitado(()=>{render(escena,1/60);escena.cameras.main.preRender();return escena.cameras.main.midPoint.x});return{ok:b.caido&&Math.abs(x-Math.max(escena.scale.width/2,600))<4,x}},
  se_va_el_invitado(){const [[a,b],c]=enRed();con(b,()=>dar('telequinesis'));const z=zombi('comun',1250,800);b.mx=z.x;b.my=z.y;b.down=true;con(b,()=>use());const agarro=z.held;seFueInvitado(c);pasar(.5);g.wave=1;nextWave();render(escena,1/60);return{ok:agarro&&!z.held&&b.ausente&&b.caido&&g.state==='play'&&masGente(.6)===1&&!a.caido,held:z.held}},
  se_va_el_anfitrion(){enRed();const cs=invitado(()=>{recibirDeAnfitrion({t:'chau'});return{rol:red.rol,n:g.jugadores.length,c:controles[0],t:$('ovc').textContent}});return{ok:cs.rol===null&&cs.n===1&&cs.c===null&&cs.t.includes('cerró la sala'),...cs}},
  sala_llena(){const [,c]=enRed(['teclado',0],['teclado',1]);const dice=[];const o={ns:[],enviar:m=>dice.push(m),cerrar(){}};recibirDeInvitado(o,{t:'hola',v:RED_VERSION,cuantos:1});return{ok:red.canales.length===1&&dice[0]?.t==='no'&&dice[0].motivo.includes('llena'),dice}},
  otra_version(){enRed();const dice=[];recibirDeInvitado({ns:[],enviar:m=>dice.push(m),cerrar(){}},{t:'hola',v:99,cuantos:1});return{ok:red.canales.length===1&&dice[0].t==='no'}},
  entra_en_medio(){enRed();const dice=[],o={ns:[],cuantos:0,enviar:m=>dice.push(typeof m==='string'?JSON.parse(m):m),pendiente:()=>0,cerrar(){}};recibirDeInvitado(o,{t:'hola',v:RED_VERSION,cuantos:1});pasarRed(.3);const espera=dice.every(m=>m.t==='sala'&&m.jugando)&&g.jugadores.length===2;start('barrio');const p=dice.find(m=>m.t==='partida');return{ok:espera&&g.jugadores.length===3&&p?.ns.join()==='2',espera,p}},
  sin_red_no_junta_nada(){salirSinAvisar();jugando([null]);con(g.p,()=>dar('pistola'));use();pasar(.3);return{ok:!red.ev.length&&!red.antes.size}},

  // El invitado tapa la pestaña caminando y tirando: su jugador se queda quieto, avise (cambio de ventana) o no (corte de wifi)
  tapado_se_queda_quieto(){const r=[];for(const avisa of [true,false]){const [[,b]]=enRed();con(b,()=>dar('minigun'));invitado(()=>tecla('KeyD',true));pasarRed(.3,null,()=>{g.p.down=true});const x=b.x,u=b.uses[0];
      if(avisa)invitado(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden});tapado(3);r.push({avisa,anduvo:b.x-x,tiros:u-b.uses[0],antes:x})}
    return{ok:r.every(q=>q.antes>1180&&q.anduvo<(q.avisa?15:90)&&q.tiros<(q.avisa?3:12)),r}},
  // un bache corto de la conexión no lo frena
  un_bache_no_lo_frena(){const [[,b]]=enRed();invitado(()=>tecla('KeyD',true));pasarRed(.3);const x=b.x;tapado(.2);return{ok:b.x-x>35,anduvo:b.x-x}},
  relojes_al_volver_de_tapado(){const [[,b]]=enRed();con(b,()=>{applyPowerup('jetpack');applyPowerup('velocidad')});pasarRed(.2);const dura=Math.max(b.jet,b.speed);tapado(dura+2);pasarRed(.1);const r=[b.jet,b.speed,...invitado(()=>[g.p.jet,g.p.speed])];con(b,()=>applyPowerup('radar'));pasarRed(.2);tapado(5);pasarRed(.1);const v=[b.radar,invitado(()=>g.p.radar)];return{ok:dura>3&&r.every(x=>!(x>0))&&v[0]>1&&Math.abs(v[0]-v[1])<.2,dura,r,v}},
  relojes_en_una_pc_lenta(){const [[,b]]=enRed();con(b,()=>applyPowerup('radar'));for(let i=0;i<60*6;i++){T+=1000/60;repartir();update(1/60);redAnfitrion();if(i%6===0)invitado(()=>redInvitado(.05))}repartir();const v=[b.radar,invitado(()=>g.p.radar)];return{ok:v[0]>1&&Math.abs(v[0]-v[1])<.25,v}},
  tapado_no_junta_efectos(){const [[a]]=enRed();for(let i=0;i<10;i++)zombi('comun',1300,700+i*30,{hp:1e6});con(a,()=>dar('minigun'));a.uses[0]=1e6;a.mx=1500;tapado(10,()=>{a.down=true;for(const j of g.jugadores)j.hp=100});const n=invitado(()=>g.fx.length);return{ok:n<100&&a.uses[0]<1e6-50,n}},
  enter_en_la_sala_no_arranca(){const apretar=()=>{document.activeElement?.blur();document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));return g.state};
    enRed();showMenu();const anfi=apretar();T+=1;repartir();const inv=invitado(()=>{showSala();return apretar()});salirSinAvisar();jugando([null]);showRed();const entrar=apretar();$('ovc').innerHTML='<p>Creando la sala…</p>';const creando=apretar();showMenu();const menu=apretar();return{ok:[anfi,inv,entrar,creando].every(s=>s==='menu')&&menu==='play',anfi,inv,entrar,creando,menu}},
  al_volver_a_la_sala_todos_se_enteran(){const [,c]=enRed(),{dice,c:o}=otroMas();recibirDeInvitado(o,{t:'hola',v:RED_VERSION,cuantos:1});pasarRed(.2);const antes=dice.at(-1);seFueInvitado(c);showMenu();const s=dice.filter(m=>m.t==='sala').at(-1);return{ok:antes.jugando===true&&s.jugando===false&&s.ns.join()==='1'&&s.total===2,antes,s}},
  atorado_igual_vuelve_a_la_sala(){const [,c]=enRed();pasarRed(.2);c.lleno=1e9;pasarRed(.2);showMenu();c.lleno=0;T+=50;repartir();const s=invitado(()=>g.state);return{ok:s==='menu',s}},
  // lo que manda el anfitrión se muestra en la página: nada de eso puede ser HTML
  nada_de_html_ajeno(){const malo='<img class=malo>',r=[];for(const m of [{g:{wave:malo,score:malo,state:'over'}},{g:{pauso:0,paused:true},c:[[1,{n:malo}],[2,{n:malo,control:'red'}]]},{g:{pauso:malo,paused:true}},{g:{jugadores:malo,state:malo,mapa:malo}}]){enRed();T+=1;repartir();const sigue=invitado(()=>{try{recibirDeAnfitrion({t:'e',r:1,...m});paneles.de=null;panelesTick();return Array.isArray(g.jugadores)&&g.p.n===1&&['play','over'].includes(g.state)}catch(e){return e.message}});r.push(sigue===true&&!document.querySelector('.malo'))}
    enRed(['teclado',0]);T+=1;repartir();invitado(()=>{recibirDeAnfitrion({t:'e',r:1,c:[[2,{n:malo}]]});paneles.de=null;panelesTick()});r.push(!document.querySelector('.malo'));return{ok:r.every(Boolean),r}},
  // el que estaba atrasado recibe todo justo cuando muere el zombie que alguien llevaba en el aire
  zombie_agarrado_que_ya_no_esta(){const [[,b],c]=enRed(),z=zombi('comun',1250,800,{hp:5});con(b,()=>dar('telequinesis'));b.mx=z.x;b.my=z.y;b.down=true;con(b,()=>use());const agarro=!!b.tk;enviarEstado();g.zs.splice(g.zs.indexOf(z),1);c.atrasado=true;enviarEstado();T+=1;repartir();let e=null;try{invitado(()=>render(escena,1/60))}catch(x){e=x.message}return{ok:agarro&&!e,agarro,e}},

  // Cuánto pesa: 4 jugadores tirando y 60 zombies. Sirve para saber si entra en una conexión de casa
  peso(){enRed([null],['teclado',0]);for(let i=0;i<60;i++)zombi(['comun','corredor','swat','lobo'][i%4],300+i*31,300+(i*137)%900,{hp:1e4});for(const j of g.jugadores)con(j,()=>{dar('minigun');j.down=true;g.uses[0]=1e5});BYTES=ESTADOS=0;pasarRed(5,()=>{for(const j of g.jugadores)j.hp=100});const kb=BYTES/5/1024,t=Date.now();for(let i=0;i<100;i++){update(1/60);update(1/60);update(1/60)}const solo=Date.now()-t;for(let i=0;i<100;i++){update(1/60);update(1/60);update(1/60);enviarEstado()}const ms=(Date.now()-t-2*solo)/100;return{ok:kb<150&&ms<5,msPorEstado:ms,kbPorSegundo:Math.round(kb),porEstado:Math.round(BYTES/ESTADOS),estados:ESTADOS/5}}
};
for(const k in CASOS){const f=CASOS[k];CASOS[k]=()=>{try{return f()}finally{salirSinAvisar();for(const t in keys)keys[t]=false}}}
var FOTOS={
  red_entrar(){salirSinAvisar();jugando([null]);showRed('ABCD','No hay ninguna sala con ese código')},
  red_sala(){enRed();red.sala.direcciones=['http://192.168.0.5:8080','http://10.0.0.3:8080'];showMenu()},
  red_sala_sola(){enRed();red.canales=[];showMenu()},
  red_sala_invitado(){enRed();cambiar();red.sala.total=3;red.sala.ns=[1,2];showSala()},
  red_invitado(){const [[a,b]]=enRed();con(a,()=>dar('escopeta'));con(b,()=>{dar('katana');b.bar[1]='crucifijo';b.uses[1]=1;applyPowerup('chaleco')});a.hp=60;b.hp=80;for(const [t,x,y] of [['comun',1300,760],['grandote',1350,860],['swat',1000,900]])zombi(t,x,y);g.boxes.push(newBox({x:1170,y:830}));pasarRed(.3);cambiar();$('ov').hidden=true},
  red_invitado_lejos(){const [[a,b]]=enRed();a.x=400;a.y=300;b.hp=0;con(b,()=>say('x'));a.hp=60;for(const [t,x,y] of [['comun',600,360]])zombi(t,x,y);pasarRed(.4);b.caido=false;b.hp=100;pasarRed(.2);cambiar();$('ov').hidden=true},
  red_pausa(){enRed();ponerPausa(true,g.jugadores[1]);T+=1;repartir();cambiar();g.tapada=true;ponerPausa(true,g.jugadores[0])}
};
