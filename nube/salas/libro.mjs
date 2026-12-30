// Lo que el juego publicado anota en la base (D1): cada partida, los mejores puntajes y las sugerencias. Se lee con nube/ver.js.
//   POST /libro/partidas     {mapa, jugadores, enRed, fin, oleada, puntos, segundos, vez, vezHoy} → {id, clave, puesto}. puesto: si entró entre los mejores
//   POST /libro/nombre       {id, clave, nombre}   el que entró pone su nombre, una sola vez → {id}
//   GET  /libro/puntajes?mapa=&jugadores=          → {mejores: [{id, nombre, puntos, oleada}]}
//   POST /libro/sugerencias  {texto, mapa, oleada} → {}
// Los puntos los dice el navegador: el que sepa puede inventarlos. Acá solo se descarta lo que no tiene sentido.
export const MEJORES=10;
const MAX_TEXTO=1000,MAX_NOMBRE=20,FINES=['muerte','salida','cierre'];
const ok=datos=>({estado:200,datos}),no=(estado,error)=>({estado,datos:{error}});
const entero=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const esMapa=m=>typeof m==='string'&&/^[a-z_]{1,20}$/.test(m);
// Sin caracteres invisibles: podrían dar vuelta el texto o mandarle órdenes a la ventana donde se lee
const limpio=t=>typeof t==='string'?t.replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(/[^\P{C}\n\u200d]/gu,'').trim():'';

export async function atenderLibro({metodo,ruta,q,cuerpo:c},db){
  const que=metodo+' '+ruta.slice('/libro/'.length);
  if(que==='POST partidas'){
    if(!esMapa(c.mapa)||!FINES.includes(c.fin)||!entero(c.jugadores,1,4)||!entero(c.oleada,0,9999)||!entero(c.puntos,0,1e8)||!entero(c.segundos,0,1e6)||!entero(c.vez,0,1e9)||!entero(c.vezHoy,0,1e9))return no(400,'Partida inválida');
    const clave=crypto.randomUUID(),{id}=await db.prepare('INSERT INTO partidas(mapa,jugadores,en_red,fin,oleada,puntos,segundos,vez,vez_hoy,clave) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING id')
      .bind(c.mapa,c.jugadores,c.enRed?1:0,c.fin,c.oleada,c.puntos,c.segundos,c.vez,c.vezHoy,clave).first();
    if(c.fin!=='muerte'||!c.puntos)return ok({id,clave,puesto:null});
    const {n}=await db.prepare(`SELECT count(*) n FROM (SELECT 1 FROM partidas WHERE nombre IS NOT NULL AND mapa=? AND jugadores=? AND puntos>=? LIMIT ${MEJORES})`).bind(c.mapa,c.jugadores,c.puntos).first();
    return ok({id,clave,puesto:n<MEJORES?n+1:null});
  }
  if(que==='POST nombre'){
    const nombre=[...limpio(c.nombre).replace(/\s+/g,' ')].slice(0,MAX_NOMBRE).join('').trim();
    if(!/[^\s\u200d\p{M}]/u.test(nombre))return no(400,'Falta el nombre');
    if(!entero(c.id,1,Number.MAX_SAFE_INTEGER)||typeof c.clave!=='string')return no(400,'Pedido inválido');
    const r=await db.prepare("UPDATE partidas SET nombre=?,clave=NULL WHERE id=? AND clave=? AND nombre IS NULL AND fin='muerte' AND puntos>0 AND hora>datetime('now','-1 hour')").bind(nombre,c.id,c.clave).run();
    return r.meta.changes?ok({id:c.id}):no(404,'Ese puntaje ya no se puede anotar');
  }
  if(que==='GET puntajes'){
    const mapa=q.get('mapa'),jugadores=+q.get('jugadores');if(!esMapa(mapa)||!entero(jugadores,1,4))return no(400,'Pedido inválido');
    return ok({mejores:(await db.prepare(`SELECT id,nombre,puntos,oleada FROM partidas WHERE nombre IS NOT NULL AND mapa=? AND jugadores=? ORDER BY puntos DESC,id LIMIT ${MEJORES}`).bind(mapa,jugadores).all()).results});
  }
  if(que==='POST sugerencias'){
    const texto=[...limpio(c.texto)].slice(0,MAX_TEXTO).join('');if(!texto)return no(400,'Escribí algo antes de mandar');
    await db.prepare('INSERT INTO sugerencias(texto,mapa,oleada) VALUES(?,?,?)').bind(texto,esMapa(c.mapa)?c.mapa:null,entero(c.oleada,0,9999)?c.oleada:null).run();
    return ok({});
  }
  return no(404,'No encontrado');
}
