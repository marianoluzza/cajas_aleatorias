// Pruebas automáticas: abre el juego en Chrome sin ventana y corre los casos de pruebas/casos/.
//   npm run probar                       todo (medio minuto)
//   npm run probar -- fuego              solo los casos con "fuego" en el nombre
//   npm run probar -- --solo=danio       solo un archivo de pruebas/casos/
//   npm run probar -- --solo=nube        como va a quedar en Cloudflare (aparte: pide npm install en nube/, e internet)
//   npm run probar -- --solo=publicado   una partida entre dos Chrome en la dirección de verdad
//   npm run probar -- --solo=menus --menu=3 [--fotos]   mira un diseño del menú (js/menus.js): que entre todo sin bajar, y qué hace cada botón
//   npm run probar -- --menu=3           todo lo de siempre, pero con ese diseño puesto
//   npm run probar -- --semilla=7        las mismas pruebas con otro azar
//   npm run probar -- --fotos            además guarda capturas en pruebas/fotos/
// Si Chrome está en otro lado: poné la ruta en la variable de entorno CHROME.
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const probarNube=require('./nube.js'),probarServidor=require('./servidor.js'),dosChrome=require('./dos_chrome.js'),probarMenus=require('./menus.js');
const args=process.argv.slice(2),FOTOS=args.includes('--fotos'),SEMILLA=+(args.find(a=>a.startsWith('--semilla='))||'').split('=')[1]||1,FILTRO=args.find(a=>!a.startsWith('--'))||'',SOLO=(args.find(a=>a.startsWith('--solo='))||'').split('=')[1],MENU=(args.find(a=>a.startsWith('--menu='))||'').split('=')[1];
const conMenu=(url,n=MENU)=>n===undefined?url:url+(url.includes('?')?'&':'?')+'menu='+n;
// Un Chrome por grupo, a la vez. 'huella' va solo: apaga el sonido. En 'enemigos' no va ?sinzombies porque prueba qué sale en las oleadas.
const GRUPOS=[{casos:['armas','danio'],url:'?mapa=barrio&sinzombies'},{casos:['poderes','herramientas','curas'],url:'?mapa=barrio&sinzombies'},{casos:['enemigos'],url:'?mapa=barrio'},{casos:['huella'],url:'?mapa=barrio'},{casos:['cooperativo'],url:'?mapa=barrio'},{casos:['controles','pantalla'],url:'?mapa=barrio&sinzombies'},{antes:['controles'],casos:['red'],url:'?mapa=barrio'},{casos:['libro'],url:'?fbclid=x',cuando:"typeof g!=='undefined'&&!!g&&!!$('jugadores')"}].filter(G=>!SOLO||G.casos.includes(SOLO));
const PUBLICADO='https://cajas-aleatorias.pages.dev/';
const AHORA={}; // qué caso está corriendo en cada grupo, para decir cuál se trabó
const PUERTO=20000+process.pid%20000,CARPETA_FOTOS=path.join(__dirname,'fotos');
const CHROME=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',path.join(os.homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(r=>r&&fs.existsSync(r));
if(!CHROME){console.log('No encontré Chrome. Poné la ruta en la variable de entorno CHROME.');process.exit(2)}
const dormir=ms=>new Promise(r=>setTimeout(r,ms)),leer=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const servidor=spawn(process.execPath,['servidor.js'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:PUERTO,NO_ABRIR:'1'},stdio:'ignore'});
const abiertos=[];
async function terminar(codigo){
  servidor.kill();
  for(const c of abiertos)c.proceso.kill();
  await dormir(400);
  for(const c of abiertos)try{fs.rmSync(c.perfil,{recursive:true,force:true,maxRetries:5,retryDelay:200})}catch(e){} // si Chrome todavía lo tiene tomado, queda en la carpeta temporal
  process.exit(codigo);
}
setTimeout(()=>{console.log('TIEMPO AGOTADO: el juego no arrancó o un caso quedó trabado.',JSON.stringify(AHORA));terminar(2)},SOLO==='menus'?300000:SOLO==='nube'?150000:MENU?120000:60000); // nube espera a que una sala se duerma varias veces

async function abrir(url,cuando="typeof g!=='undefined'&&!!g&&g.state==='play'"){
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'cajas-pruebas-'));
  const proceso=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+perfil,'--no-first-run','--mute-audio','--window-size=1280,860','--use-angle=swiftshader','--enable-unsafe-swiftshader','about:blank'],{stdio:'ignore'});
  abiertos.push({proceso,perfil});
  let hoja;
  for(let i=0;i<150&&!hoja;i++){await dormir(200);try{const pt=fs.readFileSync(path.join(perfil,'DevToolsActivePort'),'utf8').split('\n')[0];hoja=(await(await fetch(`http://127.0.0.1:${pt}/json`)).json()).find(x=>x.type==='page')}catch(e){}}
  if(!hoja)throw Error('Chrome no respondió');
  const ws=new WebSocket(hoja.webSocketDebuggerUrl),esperando={},errores=new Set();let id=0;
  await new Promise(r=>ws.onopen=r);
  ws.onmessage=m=>{
    const d=JSON.parse(m.data);if(d.id)esperando[d.id]?.(d);
    if(d.method==='Runtime.exceptionThrown')errores.add(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
    if(d.method==='Runtime.consoleAPICalled'&&['error','info','warning'].includes(d.params.type))errores.add('consola: '+d.params.args.map(a=>a.value).join(' ').slice(0,200));
  };
  const cdp=(method,params={})=>new Promise(r=>{esperando[++id]=r;ws.send(JSON.stringify({id,method,params}))});
  const ev=async e=>{const r=(await cdp('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Page.navigate',{url:url.includes('menu=')?url:conMenu(url)});
  let listo=false;
  for(let i=0;i<200&&!listo;i++){await dormir(200);try{listo=await ev(cuando)}catch(e){}}
  if(!listo)throw Error('El juego no arrancó. '+[...errores].join('\n'));
  return{cdp,ev,errores};
}
// Los Chrome se abren de a uno: varios cargando y dibujando a la vez se ahogan entre ellos. Ya abiertos, los casos corren a la vez.
let turno=Promise.resolve();
function abrirEnFila(G){
  return turno=turno.then(async()=>{
    const h=await abrir(`http://localhost:${PUERTO}/${G.url}`,G.cuando);
    await h.ev(`escena.game.loop.sleep();menuQuieto=true;window.SEMILLA=${SEMILLA};1`); // sin dibujar mientras prueba: mucho más rápido
    return h;
  });
}
async function grupo(G){
  const mio=G.casos.join();AHORA[mio]='abriendo';const {cdp,ev,errores}=await abrirEnFila(G);let bien=0,mal=0;delete AHORA[mio];
  await ev(leer('ayudantes.js')+';1');
  for(const archivo of G.antes||[])await ev(leer(`casos/${archivo}.js`)+';1'); // solo sus ayudantes, sin correr sus casos
  for(const archivo of G.casos){
    await ev(leer(`casos/${archivo}.js`)+';1');
    for(const k of (await ev('Object.keys(CASOS)')).filter(k=>k.includes(FILTRO))){
      AHORA[archivo]=k;let r;try{r=await ev(`correr(${JSON.stringify(k)})`)}catch(e){r={ok:false,error:e.message}}
      if(r.ok)bien++;else mal++;
      if(!r.ok||FILTRO)console.log(r.ok?'OK ':'MAL',archivo+'/'+k,JSON.stringify(r));
    }
    if(!FOTOS)continue;
    fs.mkdirSync(CARPETA_FOTOS,{recursive:true});await ev('escena.game.loop.wake();menuQuieto=false;1');
    for(const k of await ev('Object.keys(FOTOS)')){await ev(`foto(${JSON.stringify(k)})`);await dormir(350);const f=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(CARPETA_FOTOS,k+'.png'),Buffer.from(f.result.data,'base64'))}
    await ev('escena.game.loop.sleep();menuQuieto=true;1');
  }
  for(const archivo of G.casos)delete AHORA[archivo];
  for(const e of errores)console.log('ERROR en la página:',e);
  return{bien,mal:mal+errores.size};
}
// servidor.js y la partida entre dos Chrome no corren adentro de la página: cada uno devuelve [nombre, resultado]
async function aparte(archivo,casos){
  AHORA[archivo]='todo';let bien=0,mal=0;
  for(const [k,r] of await casos()){if(!k.includes(FILTRO)&&r.ok)continue;if(r.ok)bien++;else mal++;if(!r.ok||FILTRO)console.log(r.ok?'OK ':'MAL',archivo+'/'+k,JSON.stringify(r))}
  delete AHORA[archivo];return{bien,mal};
}
const ip=Object.values(os.networkInterfaces()).flat().find(d=>d.family==='IPv4'&&!d.internal&&!d.address.startsWith('169.254.'))?.address||'localhost';
const APARTE=[['servidor',()=>probarServidor(PUERTO+2)],['dos_chrome',async()=>{
  const red=spawn(process.execPath,['servidor.js','--red'],{cwd:path.join(__dirname,'..'),env:{...process.env,PORT:PUERTO+1,NO_ABRIR:'1'},stdio:'ignore'});
  try{return await dosChrome({abrir,anfitrion:`http://localhost:${PUERTO+1}/`,invitado:`http://${ip}:${PUERTO+1}/`})}finally{red.kill()}
}],['nube',()=>probarNube(PUERTO+4,url=>dosChrome({abrir,anfitrion:url,invitado:url}),abrir)],['publicado',()=>dosChrome({abrir,anfitrion:PUBLICADO,invitado:PUBLICADO})],
  ['menus',()=>probarMenus({abrir,url:`http://localhost:${PUERTO}/`,menu:MENU,fotos:FOTOS&&CARPETA_FOTOS})]].filter(([k])=>SOLO?k===SOLO:!['nube','publicado','menus'].includes(k));
Promise.all([...GRUPOS.map(grupo),...APARTE.map(a=>aparte(...a))]).then(rs=>{
  const bien=rs.reduce((n,r)=>n+r.bien,0),mal=rs.reduce((n,r)=>n+r.mal,0);
  console.log(`${bien} bien, ${mal} mal (semilla ${SEMILLA}, ${Math.round(performance.now()/1000)} s)`);
  terminar(mal||!bien?1:0);
}).catch(e=>{console.log('FALLO:',e.message);terminar(2)});
