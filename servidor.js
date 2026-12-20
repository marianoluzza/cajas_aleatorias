// Servidor local mínimo para jugar: Phaser necesita que los archivos se sirvan por http (no con doble clic)
// para poder cargar imágenes y sonidos. Uso: node servidor.js  (o doble clic en Jugar.bat)
const http=require('http'),fs=require('fs'),path=require('path'),{exec}=require('child_process');
const PUERTO=process.env.PORT||8080,RAIZ=__dirname;
const TIPOS={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav'};
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';
  const f=path.join(RAIZ,path.normalize(p));
  if(!f.startsWith(RAIZ)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,d)=>{
    if(e){res.writeHead(404);return res.end('No encontrado')}
    res.writeHead(200,{'Content-Type':TIPOS[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});res.end(d);
  });
}).listen(PUERTO,'127.0.0.1',()=>{
  const url='http://localhost:'+PUERTO;
  console.log('Cajas Aleatorias en '+url+'  (cerrá esta ventana para apagar el juego)');
  if(!process.env.NO_ABRIR)exec((process.platform==='win32'?'start "" ':process.platform==='darwin'?'open ':'xdg-open ')+url);
});
