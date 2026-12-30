// Las salas en Cloudflare, con las mismas reglas que en servidor.js (ver salas.js). No tiene dirección propia: los pedidos a /sala
// se los pasa la página (nube/functions/), igual que los de /libro (ver libro.mjs). Cada sala es un Durable Object. La partida va directo de un navegador a otro.
import {DurableObject} from 'cloudflare:workers';
import salas from '../../salas.js';
import {atenderLibro} from './libro.mjs';
const ICE=[{urls:'stun:stun.cloudflare.com:3478'}]; // les dice a los navegadores su dirección en internet
const MAX_CUERPO=65536;

// Cloudflare duerme al objeto a los segundos de no recibir pedidos y se pierde lo que tenía en memoria: la sala se guarda.
export class Sala extends DurableObject{
  salas=null;hay=false;guardado=0; // hay: si está en el almacenamiento; guardado: cuándo se guardó por última vez desde que se despertó
  atender(codigo,pedido){
    const ahora=Date.now(),kv=this.ctx.storage.kv;
    if(!this.salas){const guardada=kv.get('sala');this.hay=!!guardada;this.salas=salas.crearSalas({ice:ICE,unica:codigo,guardada})}
    const r=this.salas.atender({...pedido,ahora}),s=this.salas.ver(codigo);
    if(!s){if(this.hay)this.borrar();return r}
    if(!this.hay){this.hay=true;this.ctx.storage.setAlarm(ahora+salas.VENCE)}
    if(pedido.metodo==='POST'||ahora-this.guardado>8e3){kv.put('sala',s);this.guardado=ahora} // mirar los pedidos solo cambia la hora: no hace falta guardarla siempre
    return r;
  }
  borrar(){this.salas=null;this.hay=false;this.guardado=0;this.ctx.storage.deleteAll();this.ctx.storage.deleteAlarm()}
  alarm(){
    const s=this.ctx.storage.kv.get('sala'),falta=s?s.visto+salas.VENCE-Date.now():0;
    if(falta>0)this.ctx.storage.setAlarm(Date.now()+falta+1e3);else this.borrar();
  }
}

const contestar=(estado,datos)=>Response.json(datos,{status:estado,headers:{'Cache-Control':'no-store'}});
// null si es demasiado grande o no es JSON
async function leerCuerpo(req){
  if(!req.body)return{};
  const partes=[];let n=0;for await(const p of req.body){n+=p.length;if(n<=MAX_CUERPO)partes.push(p)} // si se pasa igual se lee hasta el final: cortado a la mitad, Pages se queda esperando
  if(!n)return{};if(n>MAX_CUERPO)return null;
  try{return JSON.parse(await new Blob(partes).text())}catch(e){return null}
}
// En IPv6 cada casa tiene un bloque entero de direcciones: se cuentan juntas
const casa=ip=>ip.includes(':')?ip.split(':').slice(0,4).join(':'):ip;
// Lo que escribe en la base tiene un tope bajo, y las sugerencias otro más bajo
async function libro(req,env,u,ruta){
  if(req.method!=='GET'&&req.method!=='POST')return contestar(405,{error:'Método no permitido'});
  const tope=req.method==='GET'?env.TOPE_PEDIDOS:ruta==='/libro/sugerencias'?env.TOPE_SUGERENCIAS:env.TOPE_LIBRO;
  if(!(await tope.limit({key:casa(req.headers.get('CF-Connecting-IP')||'')})).success)return contestar(429,{error:'Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo.'});
  const cuerpo=await leerCuerpo(req);if(!cuerpo||typeof cuerpo!=='object')return contestar(400,{error:'Pedido inválido'});
  try{const r=await atenderLibro({metodo:req.method,ruta,q:u.searchParams,cuerpo},env.LIBRO);return contestar(r.estado,r.datos)}
  catch(e){console.error('libro',e.message);return contestar(503,{error:'No se pudo anotar. Probá en un rato.'})}
}
export default{
  async fetch(req,env){
    const u=new URL(req.url),ruta=u.pathname.replace(/\/$/,'');
    if(ruta.startsWith('/libro/'))return libro(req,env,u,ruta);
    const m=/^\/sala(?:\/([a-z]{4})(?:\/([a-z]*))?)?$/i.exec(ruta);
    if(!m)return new Response('No encontrado',{status:404});
    if(req.method!=='GET'&&req.method!=='POST')return contestar(405,{error:'Método no permitido'});
    // Buscar una sala por el código tiene su propio tope, bajo, para que nadie pruebe códigos hasta dar con una ajena
    const nueva=!m[1]&&req.method==='POST',busca=!!m[1]&&(!m[2]||m[2].toLowerCase()==='entrar'),tope=nueva?env.TOPE_SALAS:busca?env.TOPE_CODIGOS:env.TOPE_PEDIDOS;
    if(!(await tope.limit({key:casa(req.headers.get('CF-Connecting-IP')||'')})).success)return contestar(429,{error:'Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo.'});
    const cuerpo=await leerCuerpo(req);if(!cuerpo)return contestar(400,{error:'Pedido inválido'});
    const pedido={metodo:req.method,ruta,cuerpo,clave:u.searchParams.get('clave'),id:u.searchParams.get('id')};
    if(!m[1]&&!nueva)return contestar(405,{error:'Método no permitido'});
    for(let i=0;i<5;i++){
      const codigo=m[1]?.toUpperCase()||salas.codigoNuevo(),r=await env.SALAS.getByName(codigo).atender(codigo,pedido);
      if(m[1]&&!busca&&(r.estado===403||r.estado===404))return contestar(404,{error:'El anfitrión no te pudo recibir. Probá entrar de nuevo'}); // igual exista o no: si no, se podrían probar códigos por acá
      if(!nueva||r.estado!==409)return contestar(r.estado,r.datos); // 409: justo ese código está en uso, va otro
    }
    return contestar(503,{error:'Hay demasiadas salas abiertas'});
  }
};
