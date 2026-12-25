// Salas para jugar en red: solo sirven para que los navegadores se encuentren; la partida va directo de uno a otro (WebRTC).
// Es la misma cuenta en servidor.js y en Cloudflare: recibe un pedido ya leído y devuelve {estado, datos}.
//   POST /sala                         abre una sala → {codigo, clave}. La clave es del anfitrión
//   GET  /sala/ABCD                    ¿existe? → {ice}
//   POST /sala/ABCD/entrar  {oferta}   un invitado pide entrar → {id}
//   GET  /sala/ABCD/pedidos?clave=     el anfitrión mira quién quiere entrar (y con esto la sala sigue abierta)
//   POST /sala/ABCD/responder?clave=   {id, respuesta}, o {id, rechazado:true} si ese pedido no se pudo atender
//   GET  /sala/ABCD/respuesta?id=      el invitado espera la respuesta → {respuesta} (null: todavía no)
//   POST /sala/ABCD/cerrar?clave=
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ'; // sin I ni O, que se confunden con números
const VENCE=75e3,MAX_SALAS=100,MAX_PEDIDOS=8,MAX_TEXTO=30000;
const azar=(n,L)=>Array.from(crypto.getRandomValues(new Uint32Array(n)),v=>L[v%L.length]).join('');
const codigoNuevo=()=>azar(4,LETRAS);
const ok=datos=>({estado:200,datos}),no=(estado,error)=>({estado,datos:{error}});

// Chrome no dice la dirección de la PC: pone un nombre .local que en algunas redes no se encuentra. El servidor de la LAN
// sí la ve, así que suma una línea con la dirección de verdad.
const limpia=ip=>{const m=/(\d+\.\d+\.\d+\.\d+)$/.exec(ip||'');return m&&!m[1].startsWith('127.')?m[1]:null};
function conDireccion(sdp,ip){
  if(!ip)return sdp;
  return sdp.replace(/^(a=candidate:\S+ \d+ udp \d+ )\S+\.local( .*)$/gim,(linea,a,b)=>`${linea}\r\n${a}${ip}${b.replace(/\r$/,'')}`);
}

// unica: el código de esta sala, cuando hay un objeto por sala (Cloudflare). guardada: esa sala, si ya existía (lo que dio ver())
function crearSalas({ice=[],unica=null,guardada=null}={}){
  const salas=new Map(guardada?[[guardada.codigo,guardada]]:[]);
  function atender({metodo,ruta,cuerpo,clave,id,ahora,ip,propia}){ // ip: de dónde vino el pedido; propia: por qué dirección de esta PC entró
    for(const [k,s] of salas)if(ahora-s.visto>VENCE)salas.delete(k);
    const m=/^\/sala(?:\/([a-z]{4})(?:\/([a-z]*))?)?$/i.exec(ruta);if(!m)return no(404,'No encontrado');
    if(!m[1]){
      if(metodo!=='POST')return no(405,'Método no permitido');
      if(salas.size>=MAX_SALAS)return no(503,'Hay demasiadas salas abiertas');
      let codigo=unica;while(!codigo||(!unica&&salas.has(codigo)))codigo=codigoNuevo();
      if(salas.has(codigo))return no(409,'Esa sala ya existe');
      const s={codigo,clave:azar(20,LETRAS),visto:ahora,pedidos:new Map(),n:0,ip:limpia(ip),propia:limpia(propia)};
      salas.set(codigo,s);return ok({codigo,clave:s.clave});
    }
    const s=salas.get(m[1].toUpperCase()),q=m[2]||'',texto=t=>typeof t==='string'&&t&&t.length<=MAX_TEXTO;
    if(!s)return no(404,'No hay ninguna sala con ese código');
    for(const [k,p] of s.pedidos)if(ahora-p.t>VENCE)s.pedidos.delete(k);
    if(metodo==='GET'&&!q)return ok({ice});
    if(metodo==='POST'&&q==='entrar'){
      if(!texto(cuerpo?.oferta))return no(400,'Falta la oferta');
      const esperan=[...s.pedidos.values()].filter(p=>!p.respuesta).length; // los ya contestados quedan hasta que el invitado los retira: tienen su propio tope
      if(esperan>=MAX_PEDIDOS||s.pedidos.size>=4*MAX_PEDIDOS)return no(503,'Hay mucha gente queriendo entrar. Probá en un rato');
      const p={t:ahora,id:azar(12,LETRAS),oferta:conDireccion(cuerpo.oferta,limpia(ip)||s.propia),respuesta:null,propia:limpia(propia)};
      s.pedidos.set(p.id,p);return ok({id:p.id});
    }
    if(metodo==='GET'&&q==='respuesta'){
      const p=s.pedidos.get(id);if(!p)return no(404,'El anfitrión no te pudo recibir. Probá entrar de nuevo');
      if(p.respuesta)s.pedidos.delete(id);return ok({respuesta:p.respuesta});
    }
    if(!['pedidos','responder','cerrar'].includes(q))return no(404,'No encontrado');
    if(clave!==s.clave)return no(403,'Esa no es tu sala');
    s.visto=ahora;
    if(metodo==='GET'&&q==='pedidos')return ok({pedidos:[...s.pedidos.values()].filter(p=>!p.respuesta).map(p=>({id:p.id,oferta:p.oferta}))});
    if(metodo==='POST'&&q==='responder'){
      if(cuerpo?.rechazado){s.pedidos.delete(cuerpo.id);return ok({})}
      const p=s.pedidos.get(cuerpo?.id);if(!p||!texto(cuerpo.respuesta))return no(400,'Ese pedido ya no está');
      p.respuesta=conDireccion(cuerpo.respuesta,limpia(ip)||s.ip||p.propia);p.oferta=null;return ok({});
    }
    if(metodo==='POST'&&q==='cerrar'){salas.delete(s.codigo);return ok({})}
    return no(405,'Método no permitido');
  }
  return{atender,ver:codigo=>salas.get(codigo)};
}
module.exports={crearSalas,codigoNuevo,VENCE};
