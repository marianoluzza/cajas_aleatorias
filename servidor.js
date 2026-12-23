// Servidor local para jugar: Phaser necesita que los archivos se sirvan por http (no con doble clic) para cargar imágenes y sonidos.
//   node servidor.js         solo para esta PC (Jugar.bat)
//   node servidor.js --red   además entran otras PCs de la misma red (Jugar en red.bat)
// Entrega solo los archivos del juego (ver ENTREGA) y las salas para jugar en red (salas.js).
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{exec}=require('child_process');
const {crearSalas}=require('./salas.js');
const PUERTO=process.env.PORT||8080,RAIZ=__dirname,RED=process.argv.includes('--red');
const TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav'};
const ENTREGA=/^\/(index\.html|node_modules\/phaser\/dist\/phaser\.min\.js|(css|js|assets)\/([\w-][\w.-]*\/)*[\w-][\w.-]*\.(js|css|json|png|jpg|webp|svg|ogg|mp3|wav))$/;
// Las direcciones de esta PC en la red (sin las de máquinas virtuales). Primero las de una red de casa
const VIRTUAL=/vEthernet|WSL|VirtualBox|VMware|Hyper-V|Docker|Loopback/i,orden=ip=>ip.startsWith('192.168.')?0:ip.startsWith('10.')?1:2;
const direcciones=()=>!RED?[]:Object.entries(os.networkInterfaces()).filter(([n])=>!VIRTUAL.test(n)).flatMap(([,L])=>L).filter(d=>d.family==='IPv4'&&!d.internal&&!d.address.startsWith('169.254.'))
  .map(d=>d.address).sort((a,b)=>orden(a)-orden(b)).map(ip=>`http://${ip}:${PUERTO}`);
const salas=crearSalas();

function leerCuerpo(req,listo){
  let t='',n=0;req.setEncoding('utf8');
  req.on('data',d=>{n+=d.length;if(n<=65536)t+=d;else t=null});
  req.on('end',()=>{if(n>65536)return listo(null);try{listo(t?JSON.parse(t):{})}catch(e){listo(null)}});
}
function atenderSala(req,res,ruta,q){
  const contestar=(estado,datos)=>{res.writeHead(estado,{'Content-Type':TIPOS['.json'],'Cache-Control':'no-store'});res.end(JSON.stringify(datos))};
  leerCuerpo(req,cuerpo=>{
    if(!cuerpo)return contestar(400,{error:'Pedido inválido'});
    const r=salas.atender({metodo:req.method,ruta,cuerpo,clave:q.get('clave'),id:q.get('id'),ahora:Date.now(),ip:req.socket.remoteAddress,propia:req.socket.localAddress});
    if(ruta==='/sala'&&r.estado===200)r.datos.direcciones=direcciones();
    contestar(r.estado,r.datos);
  });
}
http.createServer((req,res)=>{
  const no=estado=>{res.writeHead(estado);res.end('No encontrado')};
  const [cruda,consulta='']=req.url.split('?');let p;try{p=decodeURIComponent(cruda)}catch(e){return no(400)}
  if(p==='/sala'||p.startsWith('/sala/'))return atenderSala(req,res,p.replace(/\/$/,''),new URLSearchParams(consulta));
  if(p==='/')p='/index.html';
  if(!ENTREGA.test(p)||(req.method!=='GET'&&req.method!=='HEAD'))return no(404);
  fs.readFile(path.join(RAIZ,p),(e,d)=>{
    if(e)return no(404);
    res.writeHead(200,{'Content-Type':TIPOS[path.extname(p).toLowerCase()],'Cache-Control':'no-store'});res.end(d);
  });
}).on('error',e=>{
  console.log(e.code==='EADDRINUSE'?`El puerto ${PUERTO} está ocupado: ¿ya está abierto el juego en otra ventana negra? Cerrala y probá de nuevo.`:'No se pudo abrir el servidor: '+e.message);process.exit(1);
}).listen(PUERTO,RED?'0.0.0.0':'127.0.0.1',()=>{
  const url='http://localhost:'+PUERTO,L=direcciones();
  console.log('Cajas Aleatorias en '+url+'  (cerrá esta ventana para apagar el juego)');
  if(RED)console.log(L.length?'\nLas otras PCs de la red entran con:\n  '+L.join('\n  ')+'\nSi Windows pregunta por el firewall, permití las redes privadas.':'\nEsta PC no está conectada a ninguna red.');
  if(!process.env.NO_ABRIR)exec((process.platform==='win32'?'start "" ':process.platform==='darwin'?'open ':'xdg-open ')+url);
});
