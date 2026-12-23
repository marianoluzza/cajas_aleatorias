// Huella: partidas simuladas de un jugador resumidas en un número. Si un cambio que no debía cambiar el juego mueve un número, algo cambió.
// Cuando el cambio es a propósito (un objeto nuevo, otro balance), se corre 'npm run probar -- --solo=huella', y los números nuevos que muestra se copian en ESPERADO.
// Solo se comparan con la semilla 1. Sin sonido: sonar() gasta azar y mira la hora real, y así ninguna partida daría dos veces lo mismo.
sonar=()=>{};snd=()=>{};
var ESPERADO={mapa_barrio:2897313128,mapa_fabrica:1756618188,mapa_trinchera:1829868426,mapa_bosque:1027453171,mapa_shopping:1174851027,jefe_carnicero:1837531879,jefe_reina:672339509,jefe_brujo:730633613,jefe_helicoptero:3793046371,jefe_super:838228183,jefe_gusano:3029421684,jefe_platillo:530376045,robados_0:2374166253,robados_1:3500962830,robados_2:2806758666,robados_3:1906941638,bestias:3653800259};
function partida(segundos,armar){
  let h=2166136261;const mez=v=>{h=Math.imul(h^Math.round((v||0)*1000),16777619)>>>0};
  const its=Object.keys(ITEMS).filter(k=>ITEMS[k].w>0);let n=0;
  armar?.();
  pasar(segundos,i=>{
    mez(g.p.hp);g.p.hp=100;
    if(i%240===0){its.forEach((k,j)=>{if(j%9===(i/240)%9){const s=g.bar.indexOf(null);if(s>=0){g.bar[s]=k;g.uses[s]=ITEMS[k].usos||1}}});g.sel=n++%10}
    if(i%900===60)applyPowerup('clon');
    if(i%700===300)applyPowerup(Object.keys(POWERUPS)[(i/700|0)%Object.keys(POWERUPS).length]);
    const e=g.zs[0];if(e){g.mx=e.x;g.my=e.y}
    g.down=i%50<35;if(g.down&&i%50===0)use();
    if(i%170===0)throwIt();if(i%60===0)pickUp();
    keys.KeyD=i%400<200;keys.KeyA=!keys.KeyD;keys.KeyS=i%300<150;keys.KeyW=!keys.KeyS;
    for(const v of [g.p.x,g.p.y,g.score,g.wave,g.sel,g.spin,...g.uses])mez(v);
    for(const z of g.zs){mez(z.x);mez(z.y);mez(z.hp)}
    for(const c of g.clones){mez(c.x);mez(c.hp);mez(c.sel)}
    for(const l of [g.proj,g.eproj,g.fx,g.boxes,g.charcos,g.decals])mez(l.length);
  });
  return h;
}
function huella(k,h,datos={}){return{ok:SEMILLA!==1||h===ESPERADO[k],huella:h,...datos}}
function enMapa(m){mapa.obs=ORIG.obs;usarMapa(m);newGame();g.paused=true;$('ov').hidden=true}
// un zombie evolucionado con cada objeto robado, de a tandas alrededor tuyo
function conObjeto(ks){g.between=Infinity;ks.forEach((it,i)=>{const a=i/ks.length*6.283;zombi('evolucionado',1200+Math.cos(a)*300,800+Math.sin(a)*300,{item:it,usos:usosZombie(it),hp:900,max:900})})}
var CASOS={
  ...Object.fromEntries(Object.keys(MAPAS).map(m=>['mapa_'+m,()=>{enMapa(m);const h=partida(90);return huella('mapa_'+m,h,{oleada:g.wave,puntos:g.score})}])),
  ...Object.fromEntries(JEFES.map((j,i)=>['jefe_'+j.id,()=>{enMapa('barrio');g.wave=(i+1)*AJUSTES.jefeCada;g.between=null;spawnBoss();const h=partida(40);return huella('jefe_'+j.id,h,{puntos:g.score})}])),
  ...Object.fromEntries([0,1,2,3].map(n=>['robados_'+n,()=>huella('robados_'+n,partida(25,()=>conObjeto(Object.keys(ARMAS_ZOMBIE).filter((k,i)=>i%4===n))))])),
  bestias(){return huella('bestias',partida(40,()=>{g.between=Infinity;Object.keys(ZT).forEach((t,i)=>{for(const l of [-1,1])zombi(t,1200+l*400,300+i*70,{hp:ZT[t].hp*4,max:ZT[t].hp*4,...(t==='huevo'?{incuba:3}:{})})})}))}
};
var FOTOS={};
