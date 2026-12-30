// Muestra lo que se anotó en la web: cuánto se juega, los nombres de los puntajes y las sugerencias.
//   npm run ver                          (pide tener abierta la sesión de Cloudflare en wrangler)
//   npm run borrar -- sugerencia 12      borra esa sugerencia
//   npm run borrar -- puntaje 34         saca ese nombre de los mejores (la partida se sigue contando)
// Con --local al final: lo de "npm run local", en esta PC.
const {execFileSync}=require('child_process'),path=require('path');
const args=process.argv.slice(2).filter(a=>a!=='--local'),local=process.argv.includes('--local');
function sql(...consultas){
  const t=execFileSync(process.execPath,[path.join(__dirname,'node_modules/wrangler/bin/wrangler.js'),'d1','execute','cajas-aleatorias',...local?['--local','--persist-to','.wrangler/state']:['--remote'],'--json','-c','salas/wrangler.jsonc','--command',consultas.join(';')],{cwd:__dirname,encoding:'utf8',stdio:['ignore','pipe','inherit']});
  return JSON.parse(t);
}
function borrar(que,id){
  const consulta={sugerencia:'DELETE FROM sugerencias WHERE id=',puntaje:'UPDATE partidas SET nombre=NULL WHERE nombre IS NOT NULL AND id='}[que];
  if(!consulta||!/^\d+$/.test(id||'')){console.log('Así: npm run borrar -- sugerencia 12   o   npm run borrar -- puntaje 34');process.exit(1)}
  const [r]=sql(consulta+id+' RETURNING id');console.log(r.results.length?'Listo.':`No hay ninguna ${que==='puntaje'?'partida con nombre':'sugerencia'} con el número ${id}.`);
}
const HORA="datetime(hora,'-3 hours')"; // se guarda en UTC
function ver(){
  const [dias,mapas,grupos,nombres,sugerencias]=sql(
    `SELECT date(${HORA}) dia,count(*) partidas,sum(vez_hoy=1) jugadores,sum(vez=1) nuevos,round(sum(segundos)/3600.0,1) horas FROM partidas GROUP BY 1 ORDER BY 1 DESC LIMIT 14`,
    "SELECT mapa,count(*) partidas,round(avg(oleada),1) oleada_media,max(oleada) oleada_max,round(avg(segundos)/60,1) minutos,round(100.0*sum(fin<>'muerte')/count(*)) || '%' las_dejan FROM partidas GROUP BY 1 ORDER BY 2 DESC",
    "SELECT CASE en_red WHEN 1 THEN 'en red' ELSE 'en una PC' END donde,jugadores cuantos,count(*) partidas,round(avg(segundos)/60,1) minutos FROM partidas GROUP BY 1,2 ORDER BY 3 DESC",
    `SELECT mapa,jugadores,puesto,nombre,puntos,oleada,segundos,${HORA} hora,id FROM (SELECT *,row_number() OVER (PARTITION BY mapa,jugadores ORDER BY puntos DESC,id) puesto FROM partidas WHERE nombre IS NOT NULL) WHERE puesto<=10 ORDER BY mapa,jugadores,puesto`,
    `SELECT id,${HORA} hora,mapa,oleada,texto FROM sugerencias ORDER BY id DESC LIMIT 50`).map(r=>r.results);
  const tabla=(titulo,filas)=>{console.log('\n'+titulo);if(filas.length)console.table(filas);else console.log('  (nada todavía)')};
  tabla('POR DÍA (los últimos 14 con partidas; jugadores: navegadores distintos)',dias);tabla('POR MAPA',mapas);tabla('CUÁNTOS JUEGAN',grupos);tabla('MEJORES PUNTAJES (lo que se ve en el juego)',nombres);
  console.log('\nSUGERENCIAS (las últimas 50)');
  for(const s of sugerencias)console.log(`\n#${s.id}  ${s.hora}${s.mapa?`  ${s.mapa}, oleada ${s.oleada}`:''}\n  ${s.texto.replaceAll('\n','\n  ')}`);
  if(!sugerencias.length)console.log('  (nada todavía)');
}
try{if(args[0]==='borrar')borrar(args[1],args[2]);else ver()}catch(e){console.log('\nNo se pudo leer la base. '+(e.stdout||e.message));process.exit(1)}
