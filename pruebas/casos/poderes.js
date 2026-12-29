// Powerups: ADN clon, tormenta, meteoritos y píldora extraña.
// Cada caso devuelve {ok, ...datos para entender qué pasó}. Las funciones que usa están en ../ayudantes.js
var CASOS={
  clon_copia_arma(){dar('katana');g.uses[0]=5;applyPowerup('clon');const c=g.clones[0];return{ok:c.bar[0]==='katana'&&c.uses[0]===30&&g.bar[0]==='katana'&&g.uses[0]===5}},
  clon_sin_armas_busca_caja(){g.boxes.push(newBox({x:1600,y:900},{item:'escopeta'}));applyPowerup('clon');const c=g.clones[0];pasar(5);return{ok:c.bar.includes('escopeta')&&!g.boxes.length&&!g.bar.some(Boolean)}},
  clon_no_te_saca_la_tuya(){g.boxes.push(newBox({x:1240,y:800},{item:'escopeta'}));applyPowerup('clon');pasar(5);return{ok:g.boxes.length===1}},
  clon_junta_repuesto(){dar('pistola');applyPowerup('clon');g.boxes.push(newBox({x:1500,y:800},{item:'granada'}),newBox({x:1500,y:900},{item:'granada'}));pasar(6);const n=g.clones[0].bar.filter(Boolean).length;return{ok:n===2&&g.boxes.length===1,n}},
  clon_te_sigue(){applyPowerup('clon');pasar(6,()=>{g.p.x+=2.5});return{ok:D(g.clones[0],g.p)<140,d:D(g.clones[0],g.p)|0}},
  clon_rodea_pared(){applyPowerup('clon');pared(1300,500,40,600);g.boxes.push(newBox({x:1420,y:800},{item:'pistola'}));pasar(8);return{ok:g.clones[0].bar.includes('pistola')}},
  clon_muere_y_suelta(){applyPowerup('clon');const c=g.clones[0];g.boxes.push(newBox({x:1500,y:800},{item:'minigun'}));pasar(3);const tenia=c.bar.includes('minigun');for(let i=0;i<6;i++)zombi('grandote',c.x+20,c.y+i,{hp:1e6});c.hp=3;pasar(1);return{ok:tenia&&!g.clones.length&&g.boxes.some(b=>b.item==='minigun')}},
  clon_se_termina(){applyPowerup('clon');pasar(29.5);const vivo=g.clones.length===1;pasar(.6);return{ok:vivo&&!g.clones.length}},
  clon_golpe_saca_tiempo(){applyPowerup('clon');const c=g.clones[0];c.inv=0;pasar(1/60);const a=c.t;herirClon(c,20);pasar(1/60);const b=c.t;let s=0;while(g.clones.length&&s<40){pasar(.1);s+=.1}return{ok:Math.abs(a-b-6)<.05&&Math.abs(s-24)<.3,menos:a-b,duro:s}},
  clon_maximo(){for(let i=0;i<4;i++)applyPowerup('clon');return{ok:g.clones.length===2}},
  clon_distrae(){applyPowerup('clon');const c=g.clones[0];c.x=1600;c.y=1000;const z=zombi('grandote',1600,800,{hp:1e6}),l=zombi('grandote',1600,400,{hp:1e6});c.campo.fill(0);const va=clonPara(z,400)===c,no=clonPara(l,560)===null;pasar(.4);const y=z.y;return{ok:va&&no&&y>810,y,x:z.x}},
  clon_recibe_tiros(){applyPowerup('clon');const c=g.clones[0];c.inv=0;g.eproj.push({k:'bala',x:c.x-5,y:c.y,vx:1,vy:0,dmg:8,go:0,max:600,c:'#ffe066',r:3});pasar(1/60);return{ok:Math.abs(c.hp-92)<.2&&!g.eproj.length,hp:c.hp}},
  clon_boomerang_no_te_lo_da(){Math.random=()=>.5;dar('boomerang');applyPowerup('clon');const c=g.clones[0];g.bar[0]=null;zombi('grandote',1480,800,{hp:1e6,sp:0});let vio=false,volvio=false;pasar(5,()=>{if(!c.bar.includes('boomerang'))vio=true;else if(vio)volvio=true});return{ok:vio&&volvio&&!g.bar.includes('boomerang')}},
  // el clon con cada arma: la usa, lastima, no te toca la barra ni te hace daño ni te mueve
  ...Object.fromEntries(Object.keys(ITEMS).filter(k=>ITEMS[k].w>0&&!ITEMS[k].soloCoop).map(k=>['clon_con_'+k,()=>{
    if(k!=='boomerang')Math.random=azar;dar('zanahoria');g.bar[1]='minas';g.uses[1]=2;applyPowerup('clon');const c=g.clones[0];c.bar.fill(null);c.uses.fill(0);c.sel=0;c.t=99;darleAlClon(c,k);if(k==='banana'||k==='botiquin')c.hp=50;
    const x0=g.p.x,z=zombi('grandote',k==='minas'?1380:1450,800,{hp:4000,max:4000}),z2=zombi('comun',1440,860,{hp:3000,max:3000});let uso=0;const u0=c.uses[0];
    if(k==='necronomicon')for(const y of [700,900])killZ(zombi('comun',1380,y)); // necesita alguien a quien levantar
    const n0=c.x;pasar(7,()=>{c.hp=Math.max(c.hp,60);if(c.bar[0]!==k||c.uses[0]!==u0)uso=1;if(g.p.hp<100&&!g.zs.some(z=>D(z,g.p)<z.r+26))uso=2;g.p.hp=100});
    const danio=8000-1000-(z.hp+z2.hp),pasivos=['botiquin','cebo','bidon','hipnosis','doble','piedra','congelador'];
    return{ok:uso===1&&g.bar[0]==='zanahoria'&&g.bar[1]==='minas'&&g.uses[1]===2&&!g.bar.slice(2).some(Boolean)&&g.p.x===x0&&(danio>15||pasivos.includes(k))&&!g.callado&&!g.beam&&!g.gancho,uso,danio:danio|0}}])),
  clon_c4_no_te_lastima(){let peor=100,exploto=0;for(let i=0;i<25;i++){campoLibre();dar('c4');applyPowerup('clon');g.bar[0]=null;const z=zombi('grandote',1330,800,{hp:4000,max:4000,sp:0});z.d={...z.d,dps:0};pasar(4);peor=Math.min(peor,g.p.hp);if(z.hp<3900&&!g.cargas.length)exploto++}return{ok:peor===100&&exploto===25,peor,exploto}},
  tormenta(){applyPowerup('tormenta');let n=0,cerca=1e9,lejos=0,aviso=9;const cae=CLIMAS.tormenta.cae;CLIMAS.tormenta.cae=c=>{n++;const d=D(c,g.p);cerca=Math.min(cerca,d);lejos=Math.max(lejos,d);cae(c)};pasar(25);CLIMAS.tormenta.cae=cae;return{ok:n>12&&cerca>=130&&lejos<=270&&g.p.hp===100&&!g.clima.tormenta&&!g.caidas.length,n,cerca:cerca|0,lejos:lejos|0}},
  rayo_a_la_horda(){for(let i=0;i<5;i++)zombi('comun',1400+i*12,800,{sp:0,hp:80});const s=zombi('grandote',1400,840,{sp:0});derramar(1400,780,20);g.caidas.push({k:'tormenta',x:1400,y:800,t:1.4,T:1.4,r:85});pasar(1.3);const antes=g.zs.length;pasar(.3);return{ok:antes===6&&g.zs.length===1&&s.hp<s.max&&s.aturde>0&&g.charcos.some(c=>c.fuego>0||c.mecha>0),antes,quedan:g.zs.length}},
  rayo_si_te_quedas(){g.caidas.push({k:'tormenta',x:1200,y:800,t:.1,T:1.4,r:85});pasar(.2);const a=g.p.hp;g.p.hp=100;g.caidas.push({k:'meteoritos',x:1200,y:800,t:.1,T:1.4,r:110});pasar(.2);return{ok:a===88&&g.p.hp<=80.5&&g.p.hp>70,rayo:a,meteoro:g.p.hp}},
  meteoritos(){applyPowerup('meteoritos');const z=zombi('grandote',1400,800,{sp:0,hp:130});g.caidas.push({k:'meteoritos',x:1400,y:800,t:1,T:1.7,r:110});let n=0;const cae=CLIMAS.meteoritos.cae;CLIMAS.meteoritos.cae=c=>{n++;cae(c)};pasar(23);CLIMAS.meteoritos.cae=cae;return{ok:!g.zs.includes(z)&&n>8&&g.p.hp===100&&g.decals.some(d=>d.k==='crater'),n}},
  los_dos_climas(){applyPowerup('tormenta');applyPowerup('meteoritos');pasar(3);return{ok:g.caidas.length>1&&g.clima.tormenta>0&&g.clima.meteoritos>0}},
  pildora_azar(){const v={};for(let i=0;i<2000;i++){g.p.efectos={};applyPowerup('pildora');v[Object.keys(g.p.efectos)[0]]=(v[Object.keys(g.p.efectos)[0]]||0)+1}return{ok:Object.keys(v).length===5&&Object.values(v).every(n=>n>320),v}},
  pildora_no_repite(){for(let i=0;i<5;i++)applyPowerup('pildora');return{ok:Object.keys(PILDORA).every(k=>g.p.efectos[k]>0)}},
  regeneracion(){g.p.hp=40;applyPowerup('pildora','regeneracion');pasar(22);return{ok:Math.abs(g.p.hp-80)<1,hp:g.p.hp}},
  gigantismo(){const mide=()=>{dar('katana');const z=zombi('grandote',1290,800,{sp:0,hp:999});g.p.cd=0;use();const d=999-z.hp;g.zs=[];return d};const a=mide();applyPowerup('pildora','gigantismo');pasar(1);const b=mide(),T=g.p.talla;zombi('grandote',1200+20+110,800,{sp:0,hp:999});g.p.cd=0;use();const lejos=g.zs[0].hp<999;g.zs=[];pasar(20);return{ok:Math.abs(b/a-2.5)<.01&&T>1.45&&lejos&&g.p.talla<1.02,a,b,T}},
  electrostatica(){applyPowerup('pildora','electrostatica');const a=zombi('grandote',1300,800,{sp:0,hp:999,max:999}),b=zombi('grandote',1500,800,{sp:0,hp:999,max:999});pasar(2);return{ok:999-a.hp>60&&999-a.hp<100&&b.hp===999,danio:999-a.hp}},
  oleo(){applyPowerup('pildora','oleo');pasar(1);const quieto=g.charcos.length;keys.KeyD=true;pasar(2);keys.KeyD=false;const n=g.charcos.length;prenderCerca(1200,800,20);pasar(3);return{ok:!quieto&&n>18&&g.charcos.some(c=>c.fuego>0)&&g.p.hp===100,n}},
  transparencia(){applyPowerup('pildora','transparencia');const z=zombi('comun',1500,800),b=jefe('carnicero',1200,1400);let inv=0,tot=0,acerca=0,antes=D(z,g.p),bd=D(b,g.p);pasar(3,()=>{const i=invisible();tot++;if(i)inv++;const n=D(z,g.p);if(i&&inv>2)acerca=Math.max(acerca,(antes-n)*60);antes=n});return{ok:Math.abs(inv/tot-1/3)<.02&&acerca<30&&D(z,g.p)<220&&D(b,g.p)<bd-60,inv:inv/60,acerca,d:D(z,g.p)|0}},
  transparencia_no_te_pegan(){applyPowerup('pildora','transparencia');zombi('grandote',1220,800);pasar(.9);const a=g.p.hp;pasar(1.5);return{ok:a===100&&g.p.hp<100,hp:g.p.hp}},
  costo_de_dibujar(){const m=()=>{render(escena,1/60);const t=performance.now();for(let i=0;i<150;i++)render(escena,1/60);return (performance.now()-t)/150};const a=m();applyPowerup('tormenta');applyPowerup('meteoritos');applyPowerup('clon');applyPowerup('pildora','electrostatica');pasar(3);const b=m();return{ok:b<4,normal_ms:a,con_todo_ms:b}},
  todos_salen(){const v=new Set();for(let i=0;i<500;i++){spawnPowerup({x:9,y:9})}for(const u of g.pus)v.add(u.k);return{ok:v.size===Object.keys(POWERUPS).length}},
  partida_nueva_limpia(){for(const k in POWERUPS)applyPowerup(k);pasar(1);newGame();return{ok:!g.clones.length&&!g.clima.tormenta&&!g.caidas.length&&!Object.keys(g.p.efectos).length}},
  sonidos_cargados(){const f=Object.entries(ASSETS.sonidos).filter(([k,s])=>!s.archivos.every((_,i)=>escena.cache.audio.exists(k+'_'+i))).map(e=>e[0]);return{ok:!f.length,f}},
  ...Object.fromEntries(['barrio','fabrica','trinchera','bosque','shopping'].map((m,j)=>['partida_'+m,()=>{ // 60 s con todo mezclado y un jefe
    mapa.obs=obs=ORIG.obs;usarMapa(m);newGame();g.paused=true;g.wave=(j+1)*3;const d0=damagePlayer;damagePlayer=()=>{};spawnBoss();let nan=0,trabado=0,ult={};
    pasar(60,i=>{if(i%400===0)for(const k in POWERUPS)applyPowerup(k);if(i%180===0)for(const t of ['comun','lobo','swat','evolucionado'])g.zs.push(makeZombie(t,freeSpot(200,500,25)));if(g.zs.length>30)g.zs.splice(20,8);
      if(g.boxes.length<4)g.boxes.push(newBox(freeSpot(150,500,22)));for(const c of g.clones)if(obs.some(o=>Math.hypot(c.x-Math.max(o.x,Math.min(c.x,o.x+o.w)),c.y-Math.max(o.y,Math.min(c.y,o.y+o.h)))<c.r-3))trabado++;
      if(!isFinite(g.p.x+g.p.y+g.p.hp)||g.zs.some(z=>!isFinite(z.x+z.y+z.hp))||g.clones.some(c=>!isFinite(c.x+c.y+c.hp)))nan++});
    damagePlayer=d0;const r={ok:!nan&&trabado<5&&g.state==='play'&&!g.callado&&!g.p.esClon,nan,trabado,puntos:g.score};usarMapa('barrio');return r}]))
};
var FOTOS={
  p_iconos(){escenario();const p=g.p;['clon','tormenta','meteoritos','pildora','radar'].forEach((k,i)=>g.pus.push({x:p.x-240+i*120,y:p.y-140,k,t:0}));for(const k in PILDORA)p.efectos[k]=PILDORA[k].segundos*.7;dar('pistola');applyPowerup('clon');g.clones[0].inv=0;p.talla=1;mirar(150,0)},
  p_clon(){escenario();const p=g.p;dar('katana');for(const [k,x,y] of [['laserrojo',90,60],['minigun',-90,60]]){applyPowerup('clon');const c=g.clones.at(-1);c.bar[0]=k;c.uses[0]=ITEMS[k].usos;c.x=p.x+x;c.y=p.y+y}zombi('grandote',p.x+260,p.y+60);zombi('comun',p.x-280,p.y+70);pasar(.9);mirar(150,0)},
  p_tormenta(){escenario();const p=g.p;for(let i=0;i<7;i++)zombi('comun',p.x+170+R(-45,45),p.y+R(-45,45),{sp:0,hp:900});applyPowerup('tormenta');pasar(2);g.caidas=[{k:'tormenta',x:p.x-180,y:p.y+90,t:.6,T:1.4,r:85}];caeRayo({x:p.x+170,y:p.y,r:85});mirar(150,0)},
  p_meteoritos(){escenario();const p=g.p;applyPowerup('meteoritos');pasar(2);g.caidas=[{k:'meteoritos',x:p.x-160,y:p.y+90,t:.25,T:1.7,r:110,rot:1,sono:true},{k:'meteoritos',x:p.x+210,y:p.y-60,t:1.1,T:1.7,r:110,rot:1,sono:true}];caeMeteorito({x:p.x+150,y:p.y+190,r:110});mirar(150,0)},
  p_electro(){escenario();const p=g.p;dar('katana');applyPowerup('pildora','electrostatica');applyPowerup('pildora','gigantismo');zombi('comun',p.x+85,p.y+20,{sp:0,hp:900});zombi('swat',p.x-70,p.y+60,{sp:0,hp:900});pasar(.92);mirar(150,0)},
  p_oleo(){escenario();const p=g.p;applyPowerup('pildora','oleo');keys.KeyD=true;pasar(1);keys.KeyD=false;applyPowerup('pildora','transparencia');mirar(150,0)}
};
