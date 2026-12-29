// Armas especiales: cebo, bidón, congelador, boomerang, guitarra, gancho, shurikens, matafuegos, Trapezoedro y Necronomicón.
// Cada caso devuelve {ok, ...datos para entender qué pasó}. Las funciones que usa están en ../ayudantes.js
var CASOS={
  cebo_atrae(){dar('cebo');g.p.x=1000;apuntar(1300,800);const z=zombi('comun',1300,1000),b=jefe('carnicero',1700,1200);use();const c=g.cebos[0];g.p.x=400;flow();const jd=D(b,g.p);pasar(6);return{ok:!!c&&D(z,c)<z.r+20&&D(b,g.p)<jd-60&&g.bar[0]===null,dist:D(z,c)|0}},
  cebo_rodea_pared(){dar('cebo');pared(1250,600,40,400);use();const c=g.cebos[0],z=zombi('comun',1340,800);g.p.x=2300;flow();pasar(11);return{ok:D(z,c)<z.r+20,dist:D(z,c)|0}},
  cebo_dura_menos_si_lo_muerden(){const dura=n=>{campoLibre();dar('cebo');use();for(let i=0;i<n;i++)zombi('comun',1200+Math.cos(i)*22,800+Math.sin(i)*22,{hp:1e6});g.p.x=100;let t=0;while(g.cebos.length&&t<20){pasar(.1);t+=.1}return t};const a=dura(0),b=dura(4);return{ok:Math.abs(a-14)<.3&&b<a-2,solo:a,con4:b}},
  cebo_F(){dar('cebo');throwIt();pasar(1);return{ok:g.cebos.length===1&&Math.abs(g.cebos[0].x-1500)<40}},
  nafta_no_arde_sola(){dar('bidon');g.down=true;pasar(2,()=>{g.p.x+=3;apuntar(g.p.x+100,800)});g.down=false;const n=g.charcos.length;zombi('comun',1300,800,{sp:0});pasar(2);return{ok:n>10&&g.charcos.every(c=>!c.fuego)&&g.zs.length===1,n,quedan:g.uses[0]}},
  nafta_corre_el_fuego(){for(let x=1000;x<1500;x+=16)derramar(x,800,18);const z=zombi('grandote',1480,800,{sp:0}),h=z.hp;g.p.y=1400;prenderCerca(1000,800,5);pasar(3);const hp=g.p.hp;return{ok:g.charcos.filter(c=>c.fuego>0).length>25&&z.hp<h-10&&hp===100,prendidos:g.charcos.filter(c=>c.fuego>0).length,vida:z.hp|0}},
  prende_lanzallamas(){derramar(1300,800,20);dar('lanzallamas');g.down=true;pasar(.4);return{ok:g.charcos.some(c=>c.fuego>0)}},
  prende_visor(){derramar(1400,800,20);dar('laserrojo');g.down=true;pasar(.4);return{ok:g.charcos.some(c=>c.fuego>0)}},
  prende_granada(){derramar(1400,800,20);explode(1420,800,100,10);pasar(.3);return{ok:g.charcos.some(c=>c.fuego>0)}},
  prende_cohete(){derramar(1450,800,20);dar('lanzacohetes');apuntar(1450,800);use();pasar(1.2);return{ok:g.charcos.some(c=>c.fuego>0)}},
  prende_zombie_ardiendo(){derramar(1400,800,20);zombi('grandote',1400,800,{burn:3,sp:0});pasar(.4);return{ok:g.charcos.some(c=>c.fuego>0)}},
  no_prende_pistola(){derramar(1400,800,20);dar('pistola');g.down=true;pasar(1);return{ok:g.charcos.length===1&&!g.charcos.some(c=>c.fuego>0)}},
  bidon_F(){dar('bidon');throwIt();pasar(1);const n=g.charcos.length;campoLibre();dar('bidon');g.uses[0]=.5;throwIt();pasar(1);return{ok:n>g.charcos.length&&g.charcos.length>2&&g.bar[0]===null,lleno:n,casiVacio:g.charcos.length}},
  congela_comun(){dar('congelador');const z=zombi('comun',1400,800);g.down=true;let t=0;while(!(z.hielo>0)&&t<4){pasar(.05);t+=.05}g.down=false;const x=z.x;pasar(1);const quieto=Math.abs(z.x-x)<1;pasar(4.5);return{ok:t<2&&quieto&&!(z.hielo>0)&&z.x<x-10,t}},
  congelado_no_pega(){const z=zombi('grandote',1220,800,{hielo:3});pasar(1);return{ok:g.p.hp===100}},
  congelado_mas_fragil(){const a=zombi('grandote',1300,800,{hielo:3}),b=zombi('grandote',1300,1000);const h=a.hp;herir(a,20);herir(b,20);return{ok:h-a.hp>h-b.hp}},
  fuego_descongela(){const z=zombi('grandote',1500,800,{hielo:3,frio:1,burn:2});pasar(.1);return{ok:!(z.hielo>0)}},
  jefe_solo_lento(){dar('congelador');const b=jefe('carnicero',1500,800);g.down=true;pasar(3);return{ok:!(b.hielo>0)&&lentitud(b)>=.5&&lentitud(b)<.7,lento:lentitud(b)}},
  boomerang_vuelve(){Math.random=()=>.5;dar('boomerang');const z=zombi('grandote',1450,790,{sp:0}),h=z.hp;use();const vacia=g.bar[0]===null;let t=0;while(g.bar[0]!=='boomerang'&&t<5){pasar(.05);t+=.05}return{ok:vacia&&t<4&&z.hp<h,t,danio:h-z.hp}},
  boomerang_no_vuelve(){Math.random=()=>.05;dar('boomerang');use();pasar(5);return{ok:g.bar[0]===null&&g.proj.length===0}},
  boomerang_porcentaje(){let n=0;for(let i=0;i<4000;i++){g.p.cd=0;dar('boomerang');use();if(!g.proj.pop().vuelve)n++}return{ok:n/4000>.09&&n/4000<.15,pierde:n/4000}},
  boomerang_pared(){Math.random=()=>.5;dar('boomerang');pared(1300,700,60,200);use();let t=0;while(g.bar[0]!=='boomerang'&&t<5){pasar(.05);t+=.05}return{ok:t<4,t}},
  boomerang_moviendose(){Math.random=()=>.5;let peor=0;for(let k=0;k<8;k++){campoLibre();dar('boomerang');use();const a=k*Math.PI/4;let t=0;while(g.bar[0]!=='boomerang'&&t<5){pasar(.05,()=>{g.p.x+=Math.cos(a)*3.5;g.p.y+=Math.sin(a)*3.5});t+=.05}peor=Math.max(peor,t)}return{ok:peor<4,peor}},
  boomerang_barra_llena(){Math.random=()=>.5;dar('boomerang');use();g.bar.fill('zanahoria');pasar(4);return{ok:g.boxes.some(b=>b.item==='boomerang')}},
  guitarra(){dar('guitarra');const z=zombi('grandote',1260,800,{sp:0}),h=z.hp;let suena=0;const s=sonar;sonar=(k,...a)=>{if(k==='guitarra')suena++;s(k,...a)};use();pasar(.6);use();sonar=s;return{ok:suena===2&&z.hp<h&&z.x>1300&&g.uses[0]===18,suena,x:z.x|0}},
  gancho_mata_comun(){dar('gancho');const a=zombi('comun',1320,800,{hp:500}),b=zombi('comun',1420,800,{hp:500});use();pasar(1.2);return{ok:g.zs.length===0&&!g.gancho&&g.uses[0]===7}},
  gancho_trae_zombie(){dar('gancho');const z=zombi('grandote',1500,800),h=z.hp;use();let t=0;while((!g.gancho||g.gancho.estado!=='trae')&&t<1){pasar(1/60);t+=1/60}while(g.gancho&&t<4){pasar(1/60);t+=1/60}return{ok:z.hp<h&&D(z,g.p)<60&&!z.held&&z.aturde>0,dist:D(z,g.p)|0,t}},
  gancho_trae_caja(){dar('gancho');g.boxes.push(newBox({x:1550,y:800}));use();pasar(1.5);return{ok:D(g.boxes[0],g.p)<60&&!g.gancho,dist:D(g.boxes[0],g.p)|0}},
  gancho_te_lleva(){dar('gancho');pared(1500,700,80,200);use();pasar(1.5);return{ok:g.p.x>1470&&g.p.x<1500&&!g.gancho,x:g.p.x|0}},
  gancho_jefe(){dar('gancho');const b=jefe('carnicero',1500,800);b.sp=0;use();pasar(1.2);return{ok:b.hp<b.max&&D(b,g.p)>200&&!b.held&&!g.gancho}},
  gancho_vacio(){dar('gancho');use();pasar(1.5);return{ok:!g.gancho&&g.p.x===1200}},
  shuriken_no_lastima_cerca(){dar('shuriken');const z=zombi('grandote',1238,800,{sp:0}),h=z.hp;pasar(2);return{ok:totalShurikens()===3&&z.hp===h}},
  shuriken_uno(){dar('shuriken');const z=zombi('grandote',1500,810,{sp:0}),h=z.hp;use();pasar(1);return{ok:totalShurikens()===2&&z.hp<h}},
  shuriken_F_todos(){dar('shuriken');throwIt();const n=g.proj.length;pasar(2);return{ok:n===3&&g.bar[0]===null&&!g.proj.length}},
  matafuegos_apaga(){for(let x=1240;x<1360;x+=16)derramar(x,800,18);prenderCerca(1240,800,5);g.fuegos.push({x:1330,y:800,r:75,t:60});pasar(.8);const antes=g.charcos.length;dar('matafuegos');g.down=true;pasar(1.5);return{ok:antes>5&&!g.charcos.some(c=>c.fuego>0)&&!g.fuegos.length,antes}},
  matafuegos_frena(){dar('matafuegos');const z=zombi('grandote',1330,800,{burn:5}),h=z.hp;g.down=true;pasar(1);return{ok:z.hp<h&&z.lento>0&&!(z.burn>0)}},
  matafuegos_F(){dar('matafuegos');const a=zombi('grandote',1400,800,{sp:0}),b=zombi('grandote',1440,880,{sp:0}),h=a.hp;derramar(1420,840,20);prender(g.charcos[0]);pasar(.2);throwIt();pasar(.8);return{ok:h-a.hp>=90&&b.hp<h&&b.lento>0&&!g.charcos.some(c=>c.fuego>0),golpe:h-a.hp}},
  trapezoedro_se_traga_a_los_de_cerca(){dar('trapezoedro');use();const c=g.trapezos[0];g.p.x=400;for(const [t,x,y] of [['comun',1330,800],['corredor',1200,930],['grandote',1080,760],['swat',1200,680]])zombi(t,x,y,{sp:0});const lejos=zombi('comun',1700,800,{sp:0});pasar(7);return{ok:!!c&&g.bar[0]===null&&g.zs.length===1&&g.zs[0]===lejos&&!lejos.held&&g.p.hp===100&&g.score>0,quedan:g.zs.map(z=>z.t)}},
  trapezoedro_da_tiempo_a_irse(){dar('trapezoedro');use();const z=zombi('comun',1260,900,{sp:0});pasar(AJUSTES.trapezoAbre-.05);return{ok:AJUSTES.trapezoAbre*210>AJUSTES.trapezoAlcance&&g.p.hp===100&&g.p.x===1200&&!z.held&&!g.trapezos[0].brazos.length}},
  trapezoedro_te_agarra(){ponerTrapezo(1050,800);pasar(AJUSTES.trapezoAbre+3);return{ok:g.p.x<1110&&g.p.hp<100&&g.p.hp>0,x:g.p.x|0,vida:g.p.hp|0}},
  trapezoedro_te_agarra_aunque_haya_zombies(){ponerTrapezo(1050,800);const z=zombi('grandote',900,800,{sp:0,hp:1e6});pasar(AJUSTES.trapezoAbre+1);const b=g.trapezos[0].brazos.map(b=>b.o);return{ok:b.length===2&&b.includes(z)&&b.includes(g.p)&&z.held&&g.p.x<1190}},
  trapezoedro_primero_los_zombies(){ponerTrapezo(1050,800);for(let i=0;i<AJUSTES.trapezoBrazos+2;i++)zombi('grandote',900,640+i*50,{sp:0,hp:1e6});pasar(AJUSTES.trapezoAbre+3);const b=g.trapezos[0].brazos;return{ok:b.length===AJUSTES.trapezoBrazos&&g.p.x===1200&&g.p.hp===100,n:b.length}},
  trapezoedro_se_puede_escapar(){ponerTrapezo(1150,800);pasar(AJUSTES.trapezoAbre+1);const agarrado=g.trapezos[0].brazos.length===1;keys.KeyD=true;pasar(3);return{ok:agarrado&&!g.trapezos[0].brazos.length&&D(g.p,g.trapezos[0])>AJUSTES.trapezoAlcance&&g.p.hp>50,vida:g.p.hp|0,x:g.p.x|0}},
  trapezoedro_no_agarra_al_que_vuela(){ponerTrapezo(1150,800);g.p.jet=20;const c=zombi('cuervo',1100,800);pasar(AJUSTES.trapezoAbre+1,()=>{c.x=1100;c.y=800});return{ok:!g.trapezos[0].brazos.length&&g.p.x===1200}},
  trapezoedro_jefe(){const b=jefe('carnicero',1330,800);b.sp=0;g.p.x=400;ponerTrapezo(1200,800);pasar(AJUSTES.trapezoAbre+AJUSTES.trapezoSegundos+.1);return{ok:b.hp<b.max-100&&b.hp>b.max*.7&&b.x>1320&&!b.held&&!g.trapezos.length,danio:b.max-b.hp|0,x:b.x|0}},
  trapezoedro_no_atraviesa_paredes(){g.p.x=400;pared(1260,600,30,400);const z=zombi('comun',1330,800,{sp:0});ponerTrapezo(1200,800);pasar(AJUSTES.trapezoAbre+2);return{ok:g.zs.includes(z)&&!z.held}},
  trapezoedro_suelta_al_cerrarse(){g.p.x=400;const z=zombi('grandote',1330,800,{sp:0,hp:1e6});ponerTrapezo(1200,800);pasar(AJUSTES.trapezoAbre+1);const antes=z.held;pasar(AJUSTES.trapezoSegundos);return{ok:antes&&!g.trapezos.length&&!z.held&&z.x<1300}},
  trapezoedro_F(){dar('trapezoedro');throwIt();pasar(1);return{ok:g.trapezos.length===1&&Math.abs(g.trapezos[0].x-1500)<40&&g.bar[0]===null}},
  trapezoedro_la_luz_lo_cierra(){const r={};for(const [k,luz] of [['fuego',()=>{dar('lanzallamas');g.down=true}],['rayo',()=>caeRayo({x:1300,y:800,r:85})],['bala',()=>{dar('pistola');g.down=true}]]){campoLibre();g.down=false;ponerTrapezo(1300,800);const z=zombi('grandote',1430,800,{sp:0,hp:1e6});g.p.jet=20;pasar(AJUSTES.trapezoAbre+1);const h=z.held;luz();pasar(.3);r[k]=h&&!g.trapezos.length&&!z.held}g.down=false;return{ok:r.fuego&&r.rayo&&!r.bala,...r}},
  trapezoedro_y_otros_agarres(){g.p.jet=20;ponerTrapezo(1300,800);const z=zombi('grandote',1430,800,{sp:0,hp:1e6});pasar(AJUSTES.trapezoAbre+1);dar('telequinesis');apuntar(z.x,z.y);g.down=true;use();const tk=!!g.tk;g.down=false;dar('hipnosis');g.p.cd=0;apuntar(z.x,z.y);use();pasar(.1);return{ok:!tk&&z.aliado>0&&!z.held&&!g.trapezos[0].brazos.length,tk,held:z.held}},
  trapezoedro_de_un_zombie_te_busca_a_vos(){const z=zombi('evolucionado',1420,800,{item:'trapezoedro',usos:1,cd:0,sp:0}),o=zombi('comun',1300,900,{sp:0});pasar(AJUSTES.trapezoAbre+2.5);return{ok:g.trapezos[0]?.enemy&&g.p.hp<100&&g.p.x!==1200&&g.zs.includes(o)&&!o.held&&!z.item,vida:g.p.hp|0}},
  necronomicon_levanta_a_los_que_eliminaste(){dar('necronomicon');for(const [t,x,y] of [['comun',1400,700],['grandote',1450,900],['swat',1000,800]])killZ(zombi(t,x,y));const puntos=g.score;use();const L=g.zs.map(z=>[z.t,z.x,z.y,z.aliado>0]);const vacia=g.bar[0]===null;const e=zombi('grandote',1400,800,{sp:0}),h=e.hp;pasar(4);
    return{ok:vacia&&L.length===3&&L.every(z=>z[3])&&L.some(z=>z[0]==='grandote'&&z[1]===1450&&z[2]===900)&&e.hp<h&&g.p.hp===100&&puntos===80,L,e:e.hp|0}},
  necronomicon_sin_nadie_no_se_gasta(){dar('necronomicon');use();const a=g.bar[0];killZ(zombi('comun',2100,800));g.p.cd=0;use();const lejos=g.bar[0];campoLibre();dar('necronomicon');killZ(zombi('comun',1300,800));pasar(AJUSTES.necroRecuerda+.5);use();return{ok:a==='necronomicon'&&lejos==='necronomicon'&&g.bar[0]==='necronomicon'&&!g.zs.length}},
  necronomicon_los_mas_cercanos(){dar('necronomicon');const n=AJUSTES.necroCuantos;for(let i=0;i<n+3;i++)killZ(zombi('comun',1250+i*50,800));use();const x=g.zs.map(z=>z.x);return{ok:x.length===n&&Math.max(...x)===1250+(n-1)*50&&g.tumbas.length===3,x}},
  necronomicon_no_a_cualquiera(){dar('necronomicon');const b=jefe('carnicero',1400,800);killZ(b);killZ(zombi('huevo',1300,800));g.boxes=[];const jefes=g.tumbas.length;killZ(zombi('comun',1300,800));ponerTrapezo(1200,700);zombi('comun',1200,640,{sp:0});g.p.y=1100;pasar(AJUSTES.trapezoAbre+2);return{ok:jefes===0&&!g.zs.length&&g.tumbas.length===1,jefes,tumbas:g.tumbas.length}},
  necronomicon_se_desarman(){dar('necronomicon');killZ(zombi('comun',1500,800));use();const p0=g.score;pasar(AJUSTES.necroSegundos-1);const antes=g.zs.length;pasar(2);const despues=g.zs.length;
    killZ(zombi('comun',1500,800));const p1=g.score;g.p.cd=0;dar('necronomicon');use();const z=g.zs[0];z.aliado=0;killZ(z);return{ok:antes===1&&!despues&&g.p.hp===100&&p1===p0+10&&g.score===p1&&!g.tumbas.length,antes,despues}},
  necronomicon_F_tambien_lo_lee(){dar('necronomicon');killZ(zombi('comun',1400,800));throwIt();return{ok:g.zs.length===1&&g.zs[0].aliado>0&&!g.proj.length&&g.bar[0]===null}},
  necronomicon_no_frena_la_oleada(){dar('necronomicon');g.wave=1;g.between=null;killZ(zombi('comun',1400,800));use();pasar(.2);return{ok:g.between!==null}},
  necronomicon_de_un_zombie(){for(let i=0;i<5;i++)killZ(zombi('comun',1500+i*30,700));const z=zombi('evolucionado',1500,800,{item:'necronomicon',usos:1,cd:0,sp:0});pasar(.1);const L=g.zs.filter(o=>o!==z);const quieto=g.p.hp===100;return{ok:L.length===3&&L.every(o=>!(o.aliado>0))&&!z.item&&quieto,n:L.length}},
  necronomicon_del_clon(){applyPowerup('clon');const c=g.clones[0];c.bar.fill(null);darleAlClon(c,'necronomicon');killZ(zombi('comun',1300,700));zombi('grandote',1500,800,{sp:0});pasar(2);return{ok:g.zs.some(z=>z.t==='comun'&&z.aliado>0)&&!c.bar.includes('necronomicon')}},
  // zombies evolucionados con cada arma nueva, y cajas que las traen
  ...Object.fromEntries(['cebo','bidon','congelador','boomerang','guitarra','gancho','shuriken','matafuegos','trapezoedro'].map(k=>['zombie_con_'+k,()=>{
    const z=zombi('evolucionado',k==='guitarra'?1260:1420,800,{item:k,usos:usosZombie(k),cd:0,hp:30,max:60});let lento=0,usos=0;
    pasar(9,()=>{lento=Math.max(lento,g.p.lento||0);if(z.item)usos=z.usos;if(g.p.hp<40)g.p.hp=100});
    const pego=g.p.hp<100;return{ok:(z.item!==k||z.usos<usosZombie(k))&&(!["congelador","matafuegos"].includes(k)||lento>1),lento,vida:g.p.hp|0,item:z.item}}])),
  zombie_con_minigun_no_se_traba(){const z=zombi('evolucionado',1500,800,{item:'minigun',usos:usosZombie('minigun'),cd:0});let max=0,t0=null;g.p.hp=1e4; // tira en ráfagas, descansa caminando y gasta todas las balas
    pasar(20,i=>{max=Math.max(max,g.eproj.length);if(!z.item&&t0===null)t0=i/60;g.p.x=1200;g.p.y=800});return{ok:max>3&&g.p.hp<1e4&&t0!==null&&z.x<1500,balas:max,usos:z.usos,gastada:t0,x:z.x|0}},
  zombie_con_minigun_se_resbala(){const z=zombi('evolucionado',1500,800,{item:'minigun',usos:usosZombie('minigun'),cd:0});ponerCascara(1500,800);let giro=0;g.p.hp=1e4; // el resbalón y la minigun no se pisan
    pasar(12,()=>{giro=Math.max(giro,z.giro||0);g.p.x=1200;g.p.y=800});return{ok:giro>.5&&giro<=.8&&!(z.giro>0)&&z.usos<usosZombie('minigun'),giro,queda:z.giro,usos:z.usos}},
  todos_los_objetos_en_zombies(){const f=Object.keys(ITEMS).filter(k=>ITEMS[k].w>0&&!ITEMS[k].soloCoop&&!ARMAS_ZOMBIE[k]);return{ok:!f.length,f}},
  sonidos_cargados(){const f=Object.entries(ASSETS.sonidos).filter(([k,s])=>!s.archivos.every((_,i)=>escena.cache.audio.exists(k+'_'+i))).map(e=>e[0]);return{ok:!f.length,f}},
  partida_larga(){ // 90 s de juego con todo mezclado: que no se rompa nada
    mapa.obs=obs=ORIG.obs;usarMapa('barrio');newGame();g.paused=true;g.wave=8;const ks=Object.keys(CHORROS).concat('cebo','boomerang','guitarra','gancho','shuriken','trapezoedro','necronomicon');damagePlayer0=damagePlayer;damagePlayer=()=>{};
    let nan=0;pasar(90,i=>{if(i%45===0){const k=ks[i/45%ks.length|0];dar(k);const z=g.zs[Math.random()*g.zs.length|0];if(z)apuntar(z.x,z.y);g.down=true;use();if(Math.random()<.35)throwIt()}
      if(i%200===0){const ts=Object.keys(ZT);for(const t of ts)g.zs.push(makeZombie(t,freeSpot(200,500,25),t==='evolucionado'?{item:ks[i/200%ks.length|0],usos:3}:{}))}
      if(g.zs.length>40)g.zs.splice(0,15);if(!isFinite(g.p.x+g.p.y)||g.zs.some(z=>!isFinite(z.x+z.y+z.hp)))nan++});
    damagePlayer=damagePlayer0;return{ok:!nan&&g.state==='play',nan,puntos:g.score}}
};
var FOTOS={
  iconos(){escenario();const ks=['cebo','bidon','congelador','boomerang','guitarra','gancho','shuriken','matafuegos'];ks.forEach((k,i)=>{g.bar[i]=k;g.uses[i]=ITEMS[k].usos||1});g.bar[8]='katana';g.sel=6;g.dirty=true;apuntar(g.p.x+150,g.p.y);
    ks.forEach((k,i)=>g.boxes.push(newBox({x:g.p.x-420+i*120,y:g.p.y-130},{item:k})));g.p.clari=30;mirar(150,0)},
  fuego(){escenario();const p=g.p;for(let i=0;i<26;i++)derramar(p.x-60+i*16,p.y+130+Math.sin(i/3)*18,19);for(let i=0;i<14;i++)derramar(p.x-60+i*16,p.y-120,19);prenderCerca(p.x-60,p.y+130,30);
    dar('bidon');zombi('comun',p.x+120,p.y+130);zombi('grandote',p.x+240,p.y+140);g.cebos.push({x:p.x+230,y:p.y-40,t:12,comen:0,campo:g.p.campo});zombi('comun',p.x+262,p.y-40,{ang:3});zombi('corredor',p.x+205,p.y-20);pasar(1.1);mirar(150,0)},
  trapezoedro(){escenario();const p=g.p;dar('trapezoedro');g.boxes.push(newBox({x:p.x-150,y:p.y+90},{item:'trapezoedro'}));p.clari=30;ponerTrapezo(p.x+170,p.y);for(const [t,x,y] of [['comun',300,-60],['grandote',290,70],['corredor',150,-130],['swat',170,150]])zombi(t,p.x+x,p.y+y,{hp:1e6,sp:0});pasar(AJUSTES.trapezoAbre+.4);zombi('evolucionado',p.x-200,p.y-110,{sp:0});ponerTrapezo(p.x-130,p.y-80,{enemy:true});mirar(170,0)},
  necronomicon(){escenario();const p=g.p;dar('necronomicon');g.boxes.push(newBox({x:p.x-150,y:p.y+90},{item:'necronomicon'}));p.clari=30;for(const [t,x,y] of [['comun',150,-90],['grandote',230,30],['corredor',120,110]])killZ(zombi(t,p.x+x,p.y+y));use();pasar(.9);dar('necronomicon');for(const [x,y] of [[-120,-90],[-60,130],[320,-60]])killZ(zombi('comun',p.x+x,p.y+y));g.fx=[];mirar(170,0)},
  hielo(){escenario();const p=g.p;dar('congelador');zombi('comun',p.x+200,p.y,{hielo:3,frio:1});zombi('grandote',p.x+290,p.y+70,{hielo:3,frio:1});zombi('swat',p.x+120,p.y-90,{frio:.6,frioT:9});zombi('comun',p.x+80,p.y+110,{lento:9});apuntar(p.x+300,p.y);chorroHielo(1/60);g.hielo.t=99;mirar(300,0)},
  espuma_guitarra(){escenario();const p=g.p;dar('matafuegos');apuntar(p.x+200,p.y);g.down=true;zombi('comun',p.x+140,p.y);pasar(.5);g.down=false;dar('guitarra');g.p.cd=0;g.fx=g.fx.filter(f=>f.k==='espuma');guitarrazo();mirar(200,0)},
  gancho_shuriken(){escenario();const p=g.p;dar('gancho');g.bar[1]='shuriken';g.uses[1]=3;apuntar(p.x+250,p.y-20);const z=zombi('swat',p.x+190,p.y-14,{held:true});g.gancho={x:z.x,y:z.y,estado:'trae',o:z,t:1};
    g.proj.push({k:'boomerang',x:p.x+60,y:p.y+110,vx:1,vy:0,rot:1},{k:'shuriken',x:p.x+170,y:p.y+110,vx:1,vy:0,rot:.3},{k:'bidon',x:p.x-120,y:p.y+90,vx:1,vy:0,rot:.4},{k:'matafuegos',x:p.x-60,y:p.y-110,vx:1,vy:0,rot:.4});zombi('evolucionado',p.x-190,p.y,{item:'gancho',gancho:.5,ang:0});mirar(250,-20)}
};
