// El juego como va a quedar en Cloudflare, pero corriendo en esta PC con wrangler: la página, las salas y una partida entre dos Chrome.
// Pide internet, porque usa el STUN de Cloudflare. No publica nada. La corre correr.js con --solo=nube.
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const armar=require('../nube/armar.js'),NUBE=path.join(__dirname,'../nube'),WRANGLER=path.join(NUBE,'node_modules/wrangler/bin/wrangler.js');
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
// Diez puntajes ya puestos: de a uno por el servidor, se comerían el tope de pedidos por minuto
const SIEMBRA="INSERT INTO partidas(mapa,jugadores,en_red,fin,oleada,puntos,segundos,vez,vez_hoy,nombre) VALUES"+Array.from({length:10},(_,i)=>`('barrio',1,0,'muerte',3,${(i+1)*100},60,1,1,'J${i+1}')`).join();
const CASOS={
  async entrega_el_juego({pedir}){const r=[];for(const f of ['/','/?sala=ABCD','/js/motor.js','/css/estilos.css','/assets/manifest.js','/phaser.min.js'])r.push((await pedir(f)).estado);return{ok:r.every(e=>e===200)&&!fs.existsSync(path.join(NUBE,'pagina/node_modules')),r}},
  async no_entrega_lo_demas({pedir}){const mal=[];for(const f of ['/.git/config','/package.json','/servidor.js','/salas.js','/worker.mjs','/salas/worker.mjs','/functions/sala/[[ruta]].js','/wrangler.jsonc','/README.md','/pruebas/correr.js','/assets/LEEME.md','/%2e%2e/worker.mjs','/no_existe'])if((await pedir(f)).estado!==404)mal.push(f);return{ok:!mal.length,mal}},
  async se_encuentran({pedir}){
    const s=(await pedir('/sala','POST')).json,q=p=>`/sala/${s.codigo}/${p}`,ice=(await pedir('/sala/'+s.codigo.toLowerCase())).json.ice;
    const e=(await pedir(q('entrar'),'POST',{oferta:'hola'})).json,p=(await pedir(q('pedidos?clave='+s.clave))).json.pedidos,sin=(await pedir(q('pedidos?clave=no'))).estado;
    const antes=(await pedir(q('respuesta?id='+e.id))).json;await pedir(q('responder?clave='+s.clave),'POST',{id:e.id,respuesta:'chau'});const r=(await pedir(q('respuesta?id='+e.id))).json;
    await pedir(q('cerrar?clave='+s.clave),'POST');const fin=(await pedir('/sala/'+s.codigo)).estado;
    return{ok:/^[A-Z]{4}$/.test(s.codigo)&&ice[0].urls.startsWith('stun:')&&p.length===1&&p[0].oferta==='hola'&&sin===404&&antes.respuesta===null&&r.respuesta==='chau'&&fin===404,s,p,sin,r,fin};
  },
  async no_se_cae({pedir}){const r=[];for(const [f,m,c] of [['/sala/%E0%A4%A'],['/sala/ZZZZ'],['/sala/ABCD/entrar','POST','{roto'],['/sala','POST','"'+'x'.repeat(70000)+'"'],['/sala','GET'],['/sala/ABCD','DELETE'],['/sala/ABCD/entrar','POST','5']])r.push((await pedir(f,m,c)).estado);return{ok:r.every(e=>e>=400&&e<500),r}},
  // Sin pedidos por un rato, Cloudflare saca la sala de la memoria: tiene que seguir estando
  async sigue_despues_de_dormir({pedir}){const s=(await pedir('/sala','POST')).json;const e=(await pedir(`/sala/${s.codigo}/entrar`,'POST',{oferta:'x'})).json;await dormir(14000);const p=await pedir(`/sala/${s.codigo}/pedidos?clave=${s.clave}`);return{ok:p.estado===200&&p.json.pedidos[0]?.id===e.id,p}},
  // Con la pestaña tapada mucho rato, Chrome deja pasar un pedido cada tanto: se duerme y se despierta varias veces, y tiene que durar más que los 75 s
  async dura_con_pedidos_espaciados({pedir}){const s=(await pedir('/sala','POST')).json,r=[];for(let i=0;i<5;i++){await dormir(17000);r.push((await pedir(`/sala/${s.codigo}/pedidos?clave=${s.clave}`)).estado)}return{ok:r.every(e=>e===200),r}},
  async cerrada_no_reaparece({pedir}){const s=(await pedir('/sala','POST')).json;await dormir(14000);const c=(await pedir(`/sala/${s.codigo}/cerrar?clave=${s.clave}`,'POST')).estado;await dormir(14000);const f=(await pedir(`/sala/${s.codigo}/pedidos?clave=${s.clave}`)).estado;return{ok:c===200&&f===404,c,f}},
  // Buscar salas ajenas probando códigos: por donde no hay tope, una sala que existe contesta igual que una que no
  async no_dice_si_una_sala_existe({pedir}){const s=(await pedir('/sala','POST')).json,mal=[];for(const [q,m] of [['pedidos','GET'],['pedidos?clave=x','GET'],['respuesta?id=x','GET'],['respuesta','POST'],['responder?clave=x','POST'],['cerrar?clave=x','POST'],['cerrar','GET'],['nada','GET']]){const [a,b]=await Promise.all([s.codigo,'QQQQ'].map(c=>pedir(`/sala/${c}/${q}`,m)));if(a.estado!==b.estado||JSON.stringify(a.json)!==JSON.stringify(b.json))mal.push([q,a,b])}return{ok:!mal.length,mal}},
  // Lo que se anota (nube/salas/libro.mjs)
  async puntajes({pedir}){
    const P={mapa:'barrio',jugadores:1,enRed:false,fin:'muerte',oleada:3,puntos:100,segundos:60,vez:1,vezHoy:1},anota=o=>pedir('/libro/partidas','POST',{...P,...o}),top=async(j=1)=>(await pedir('/libro/puntajes?mapa=barrio&jugadores='+j)).json.mejores,r={};
    
    const t=await top();/* los diez que puso SIEMBRA: de 100 a 1000 puntos */r.ordenados=t.length===10&&t[0].nombre==='J10'&&t[9].puntos===100;
    r.puestos=[(await anota({puntos:1e4})).json.puesto,(await anota({puntos:550})).json.puesto,(await anota({puntos:100})).json.puesto,(await anota({puntos:0,jugadores:2})).json.puesto,(await anota({puntos:5000,fin:'salida'})).json.puesto,(await anota({jugadores:3})).json.puesto].join()==='1,6,,,,1';
    const d=(await anota({puntos:101})).json,pone=o=>pedir('/libro/nombre','POST',{id:d.id,clave:d.clave,nombre:'Z',...o}).then(r=>r.estado);
    r.nombre=[await pone({clave:'x'}),await pone({clave:null}),await pone({nombre:' \u200d '}),await pone({nombre:' x\u202e'.repeat(500)}),await pone({})].join()==='404,400,400,200,404';
    const u=(await top()).at(-1);r.entra=u.puntos===101&&u.nombre==='x x x x x x x x x x';r.aparte=!(await top(2)).length;r.sinClave=!JSON.stringify(await top()).includes('clave');
    return{ok:Object.values(r).every(Boolean),r,u};
  },
  async libro_rechaza_lo_que_no_va({pedir}){const P={mapa:'barrio',jugadores:1,enRed:false,fin:'muerte',oleada:3,puntos:100,segundos:60,vez:1,vezHoy:1},r=[];for(const o of [{mapa:"x' OR 1"},{puntos:-1},{puntos:'9'},{jugadores:5},{fin:'gol'},{oleada:1.5}])r.push((await pedir('/libro/partidas','POST',{...P,...o})).estado);for(const c of ['{roto','null','[]'])r.push((await pedir('/libro/partidas','POST',c)).estado);r.push((await pedir('/libro/puntajes?mapa=barrio&jugadores=9')).estado,(await pedir('/libro/sugerencias')).estado,(await pedir('/libro/nada')).estado);return{ok:r.join()==='400,400,400,400,400,400,400,400,400,400,404,404',r}},
  async sugerencias_y_su_tope({pedir,leer}){const r=[];for(const texto of ['  Más\u001b[31m perros\n¡ya!  ','   ','y'.repeat(3000),"'); DROP TABLE sugerencias;--"])r.push((await pedir('/libro/sugerencias','POST',{texto,mapa:'bosque',oleada:4})).estado);for(let i=0;i<12;i++)r.push((await pedir('/libro/sugerencias','POST',{texto:'z'})).estado);
    const f=leer('SELECT * FROM sugerencias ORDER BY id');return{ok:r.slice(0,4).join()==='200,400,200,200'&&r.at(-1)===429&&f[0].texto==='Más[31m perros\n¡ya!'&&f[0].mapa==='bosque'&&f[0].oleada===4&&f[1].texto.length===1000&&f[2].texto.startsWith("');"),r,f:f.length}},
  // Los tres que siguen van solos, al final. Este, porque abre otro Chrome y con los dos de la partida es mucho junto
  // El modo prueba (js/debug.js) y los otros menús (js/menus.js) son para esta PC: publicado no están los botones, y los parámetros en la dirección no hacen nada
  async sin_modo_prueba({abrir,url}){const h=await abrir(url+'/?mapa=fabrica&oleada=12&armas=minigun&dios&infinito&menu=6',"typeof g!=='undefined'&&!!g&&(g.state==='play'||!!$('jugadores'))");const r=await h.ev("(()=>{const boton=!!$('dbgBtn'),menu=!!$('jugadores');start('barrio');const hp=g.p.hp;g.p.inv=0;damagePlayer(10);return{boton,menu,titular:MENU==='1'&&!!disenio&&!$('menuSel'),oleada:g.wave,arma:g.bar.includes('minigun'),lastima:g.p.hp<hp}})()");return{ok:!r.boton&&r.menu&&r.titular&&r.oleada<2&&!r.arma&&r.lastima,r}},
  // El tope vuelve a cero cuando cambia el minuto del reloj: si falta poco, espera al que viene, así no cuenta dos minutos juntos
  async tope_para_probar_codigos({pedir}){const falta=60000-Date.now()%60000;if(falta<15000)await dormir(falta+500);let n=0;for(let i=0;i<60;i++)if((await pedir('/sala/QQQ'+'ABCDEFGHJK'[i%10])).estado!==429)n++;return{ok:n<=20,n}},
  // Último: deja a esta dirección sin poder abrir más por un minuto
  async tope_por_direccion({pedir}){let n=0,r;for(let i=0;i<30;i++){r=await pedir('/sala','POST');if(r.estado===200)n++}return{ok:n>=3&&n<=20&&r.estado===429&&!!r.json.error,n,r}}
};
module.exports=async function probarNube(puerto,partida,abrir){
  if(!fs.existsSync(WRANGLER))return[['wrangler',{ok:false,error:'Falta wrangler: corré npm install en la carpeta nube'}]];
  armar();
  const datos=fs.mkdtempSync(path.join(os.tmpdir(),'cajas-nube-')),base=(...a)=>execFileSync(process.execPath,[WRANGLER,'d1',...a,'--local','-c','salas/wrangler.jsonc','--persist-to',datos],{cwd:NUBE,encoding:'utf8',env:{...process.env,CI:'1'},stdio:['ignore','pipe','pipe']}),leer=q=>JSON.parse(base('execute','cajas-aleatorias','--json','--command',q))[0].results,url='http://localhost:'+puerto,rs=[];let dice='';
  base('migrations','apply','cajas-aleatorias');base('execute','cajas-aleatorias','--command',SIEMBRA);
  const h=spawn(process.execPath,[WRANGLER,'pages','dev','-c','wrangler.jsonc','-c','salas/wrangler.jsonc','--ip','127.0.0.1','--port',puerto,'--persist-to',datos,'--show-interactive-dev-session=false'],{cwd:NUBE,env:{...process.env,WRANGLER_SEND_METRICS:'false',CI:'1'},stdio:['ignore','pipe','pipe']});
  h.stdout.on('data',d=>dice+=d);h.stderr.on('data',d=>dice+=d);
  const pedir=async(ruta,method='GET',cuerpo)=>{const r=await fetch(url+ruta,{method,signal:AbortSignal.timeout(8000),body:cuerpo===undefined?undefined:typeof cuerpo==='string'?cuerpo:JSON.stringify(cuerpo)}),t=await r.text();let json=null;try{json=JSON.parse(t)}catch(e){}return{estado:r.status,json}};
  try{
    let anda=false;for(let i=0;i<100&&!anda;i++){await dormir(200);anda=await pedir('/').then(r=>r.estado===200,()=>false)}
    if(!anda)throw Error('wrangler no arrancó: '+dice.slice(-600));
    const caso=async k=>{let r;try{r=await CASOS[k]({pedir,leer,abrir,url})}catch(e){r={ok:false,error:e.message}}rs.push([k,r])},L=Object.keys(CASOS),ultimos=L.splice(-3);
    const [,p]=await Promise.all([Promise.all(L.map(caso)),partida(url+'/')]);rs.push(...p.map(([k,r])=>['partida_'+k,r]));
    for(const k of ultimos)await caso(k);
    const errores=dice.split('\n').filter(l=>/error|exception/i.test(l)&&!l.includes('wrangler:info]'));if(errores.length)rs.push(['errores_de_wrangler',{ok:false,errores}]);
  }catch(e){rs.push(['wrangler',{ok:false,error:e.message}])}
  finally{
    if(process.platform==='win32')try{execFileSync('taskkill',['/pid',h.pid,'/T','/F'],{stdio:'ignore'})}catch(e){}else h.kill(); // wrangler abre otro programa: que se cierren los dos
    await dormir(300);try{fs.rmSync(datos,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch(e){}
  }
  return rs;
};
