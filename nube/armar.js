// Junta en nube/pagina/ los archivos del juego que se publican: los mismos que entrega servidor.js, y ninguno más.
const fs=require('fs'),path=require('path'),{ENTREGA}=require('../entrega.js');
const RAIZ=path.join(__dirname,'..'),PAGINA=path.join(__dirname,'pagina'),PHASER='node_modules/phaser/dist/phaser.min.js';
function armar(){
  if(!fs.existsSync(path.join(RAIZ,PHASER)))throw Error('Falta Phaser: corré npm install en la carpeta del juego.');
  fs.rmSync(PAGINA,{recursive:true,force:true});fs.mkdirSync(PAGINA);
  const van=['css','js','assets'].flatMap(c=>fs.readdirSync(path.join(RAIZ,c),{recursive:true}).map(f=>c+'/'+f.replaceAll('\\','/'))).filter(f=>ENTREGA.test('/'+f));
  for(const f of van){const a=path.join(PAGINA,f);fs.mkdirSync(path.dirname(a),{recursive:true});fs.copyFileSync(path.join(RAIZ,f),a)}
  // Pages no sube nada que esté en una carpeta node_modules: Phaser va suelto
  const html=fs.readFileSync(path.join(RAIZ,'index.html'),'utf8');if(html.split(PHASER).length!==2)throw Error('index.html ya no carga Phaser como antes: revisá armar.js.');
  const HTML='<html lang="es">';if(!html.includes(HTML))throw Error('index.html ya no empieza como antes: revisá armar.js.'); // data-nube: acá sí hay dónde anotar (js/libro.js)
  fs.copyFileSync(path.join(RAIZ,PHASER),path.join(PAGINA,'phaser.min.js'));fs.writeFileSync(path.join(PAGINA,'index.html'),html.replace(PHASER,'phaser.min.js').replace(HTML,HTML.slice(0,-1)+' data-nube>'));
  // Sin esta página, Pages contesta con el juego a cualquier dirección que no exista
  fs.writeFileSync(path.join(PAGINA,'404.html'),'<!doctype html><meta charset="utf-8"><title>No encontrado</title><p>Acá no hay nada. <a href="/">Ir al juego</a></p>\n');
  return[...van,'phaser.min.js','index.html','404.html'];
}
module.exports=armar;
if(require.main===module)console.log(armar().length+' archivos listos en nube/pagina/');
