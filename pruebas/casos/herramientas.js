// Sopladora, red, hacha, tazer, granada de fragmentación, bate y motosierra.
// Cada caso devuelve {ok, ...datos para entender qué pasó}. Las funciones que usa están en ../ayudantes.js
var NUEVAS=['sopladora','red','hacha','tazer','fragmentacion','bate','motosierra'];
var firme=(t,x,y=800,o={})=>zombi(t,x,y,{hp:9000,max:9000,sp:0,cd:99,...o}); // no camina y aguanta todo
var usarla=(k,s,cada)=>{dar(k);g.p.cd=0;g.down=true;pasar(s,cada);g.down=false};
var CASOS={
  // ---------- sopladora: no hace daño, pero hace chocar
  sopladora_no_lastima(){const z=firme('comun',1290);usarla('sopladora',1.5);return{ok:z.hp===9000&&z.x>1450,x:z.x|0,hp:z.hp}},
  sopladora_estrella_contra_la_pared(){pared(1390,600,40,400);const z=firme('comun',1290);usarla('sopladora',1);const uno=9000-z.hp;usarla('sopladora',3);const total=9000-z.hp;return{ok:uno>=35&&uno<=70&&total>uno&&total<=35*5,uno,total}}, // apretado contra la pared no recibe un golpe por cuadro
  sopladora_los_hace_chocar_entre_ellos(){const a=firme('comun',1280),b=firme('comun',1480);usarla('sopladora',1);return{ok:a.hp<9000&&b.hp<9000&&9000-a.hp<=70&&9000-b.hp<=70,a:9000-a.hp,b:9000-b.hp}},
  sopladora_los_que_van_juntos_no_chocan(){const a=firme('comun',1290,786),b=firme('comun',1290,814);usarla('sopladora',1);return{ok:a.hp===9000&&b.hp===9000&&a.x>1400,a:a.hp,b:b.hp}},
  sopladora_no_atraviesa_paredes_ni_mueve_jefes(){const b=jefe('carnicero',1330,800);b.sp=0;b.cd=b.cd2=99;usarla('sopladora',1);const x=b.x,hp=b.hp;campoLibre();pared(1240,700,20,200);const z=firme('comun',1300);usarla('sopladora',1);return{ok:x-1330<60&&hp===b.max&&Math.abs(z.x-1300)<1,x,z:z.x}},
  sopladora_se_gasta(){usarla('sopladora',ITEMS.sopladora.usos+.2);return{ok:g.bar[0]===null}},
  // ---------- red: atrapa sin lastimar, y se liberan después de un rato
  red_atrapa_y_se_liberan(){dar('red');apuntar(1450,800);const a=zombi('comun',1450,800),b=zombi('corredor',1480,840),c=zombi('grandote',1430,760),lejos=zombi('comun',1450,1300);const hp=[a,b,c].map(z=>z.hp);use();pasar(.8);const L=[a,b,c],x=L.map(z=>z.x),presos=L.every(z=>z.red>0);pasar(AJUSTES.redSegundos*.6);
    const quietos=L.every((z,i)=>Math.abs(z.x-x[i])<1),sanos=L.every((z,i)=>z.hp===hp[i]);pasar(AJUSTES.redSegundos*.6);return{ok:presos&&quietos&&sanos&&L.every((z,i)=>!(z.red>0)&&z.x<x[i]-10)&&!(lejos.red>0)&&g.uses[0]===ITEMS.red.usos-1,presos,quietos,sanos}},
  red_atrapado_no_te_pega_y_se_lo_puede_lastimar(){const z=firme('grandote',1225,800,{red:5});pasar(1);const sano=g.p.hp===100;dar('katana');use();return{ok:sano&&9000-z.hp===38,hp:g.p.hp}},
  red_jefes_y_paredes(){const b=jefe('carnicero',1450,800);b.sp=0;dar('red');apuntar(1450,800);use();pasar(.8);const jefeLibre=!(b.red>0)&&b.lento>0;campoLibre();pared(1440,600,20,400);const z=firme('comun',1490);dar('red');use();pasar(.8);return{ok:jefeLibre&&!(z.red>0),jefeLibre}},
  red_agarra_al_cuervo(){dar('red');const z=firme('cuervo',1400);apuntar(1400,800);use();pasar(.6);return{ok:z.red>0}},
  red_F_tambien_la_tira(){dar('red');throwIt();pasar(1);return{ok:g.uses[0]===ITEMS.red.usos-1&&!g.proj.length}},
  // ---------- hacha: más lenta que la katana, pega más y cada tanto decapita
  hacha_mas_lenta_y_mas_fuerte(){const m=k=>{campoLibre();Math.random=()=>.5;const z=firme('grandote',1262);let n=0,h=z.hp,g0=0;usarla(k,3,()=>{z.x=1262;z.kx=0;if(z.hp<h){n++;g0=h-z.hp;h=z.hp}});return[n,g0]};const [nk,dk]=m('katana'),[nh,dh]=m('hacha');return{ok:nh<nk*.6&&dh>dk*1.8,katana:[nk,dk],hacha:[nh,dh]}},
  hacha_cada_tanto_decapita(){let n=0;for(let i=0;i<600;i++){g.zs=[];g.fx=[];g.decals=[];firme('grandote',1262);dar('hacha');g.p.cd=0;use();if(!g.zs.length)n++}return{ok:Math.abs(n/600-AJUSTES.hachaDecapita)<.05&&n>0,decapita:n/600}},
  hacha_no_decapita_a_cualquiera(){Math.random=()=>0;const r={};for(const t of ['viscosidad','cofre','huevo']){campoLibre();const z=firme(t,1258,800,{incuba:99,espera:9});dar('hacha');use();r[t]=g.zs.includes(z)}campoLibre();const b=jefe('carnicero',1275,800);dar('hacha');use();r.jefe=b.max-b.hp===AJUSTES.hachaDanio;return{ok:Object.values(r).every(Boolean),...r}},
  hacha_F_la_tira(){dar('hacha');const z=firme('grandote',1400);throwIt();pasar(.5);return{ok:9000-z.hp>60&&g.bar[0]===null,d:9000-z.hp}},
  // ---------- tazer: aturde y daña un poquito
  tazer_aturde_y_lastima_poco(){dar('tazer');const z=zombi('grandote',1380,800),h=z.hp,atras=firme('comun',1430);use();pasar(.3);const x=z.x,d=h-z.hp,a=z.aturde;pasar(1);const quieto=Math.abs(z.x-x)<1;pasar(3);return{ok:d>0&&d<=16&&a>1&&quieto&&z.x<x-10&&atras.hp===9000,d,a}},
  tazer_aturdido_no_pega(){const z=zombi('grandote',1236,800);dar('tazer');use();pasar(.1);g.p.hp=100;pasar(1);return{ok:z.aturde>0&&g.p.hp===100}},
  tazer_alcance_corto_y_jefes(){dar('tazer');const z=firme('comun',1200+AJUSTES.tazerAlcance+90);use();pasar(1);const lejos=z.hp===9000;campoLibre();const b=jefe('carnicero',1350,800);dar('tazer');use();pasar(.3);return{ok:lejos&&b.hp<b.max&&!(b.aturde>0),lejos}},
  tazer_prende_combustible(){derramar(1400,800,20);firme('comun',1400);dar('tazer');use();pasar(.5);return{ok:g.charcos.some(c=>c.fuego>0)}},
  // ---------- granada de fragmentación: lastiman los fragmentos, no la explosión
  fragmentacion_lastiman_los_fragmentos(){const m=(k,x,muro)=>{campoLibre();Math.random=()=>.5;if(muro)pared(1500,600,20,400);g.p.x=1100;const L=[0,1.6,3.1,4.7].map(a=>firme('grandote',1450+Math.cos(a)*x,800+Math.sin(a)*x));dar(k);apuntar(1450,800);use();pasar(2.4);return L.map(z=>+(9000-z.hp).toFixed(0))};
    const lejos=m('fragmentacion',190),comun=m('granada',190),[tapado]=m('fragmentacion',90,true),[comunTapado]=m('granada',90,true),pegado=m('fragmentacion',45);
    return{ok:lejos.every(d=>d>0)&&comun.every(d=>d===0)&&tapado===0&&comunTapado>0&&pegado.every((d,i)=>d>lejos[i]*2),lejos,comun,tapado,comunTapado,pegado}},
  fragmentacion_la_explosion_es_floja(){Math.random=()=>.5;const z=firme('grandote',1510);g.nades.push({x:1450,y:800,vx:0,vy:0,fly:0,T:.7,fuse:.001,frag:true});pasar(1/60);const antes=9000-z.hp,n=g.proj.length;return{ok:antes>0&&antes<AJUSTES.granadaDanio*.4&&n===AJUSTES.fragmentos,antes,n}},
  fragmentacion_no_te_lastima(){dar('fragmentacion');apuntar(1230,800);use();pasar(2.5);return{ok:g.p.hp===100&&!g.nades.length&&!g.proj.length&&g.bar[0]===null}},
  // ---------- bate: como la katana, menos fuerte pero empuja más
  bate_menos_danio_y_mas_empuje(){const m=k=>{campoLibre();const z=firme('grandote',1255);dar(k);use();pasar(.8);return[9000-z.hp,z.x-1255]};const [dk,ek]=m('katana'),[db,eb]=m('bate');return{ok:db<dk&&db>dk*.4&&eb>ek*2,katana:[dk,ek|0],bate:[db,eb|0]}},
  // ---------- motosierra: potente, con combustible limitado, y te engancha
  motosierra_potente(){const m=k=>{campoLibre();const z=firme('grandote',1245);usarla(k,2,()=>{z.x=1245;z.kx=0;g.p.x=1200});return 9000-z.hp};const k=m('katana'),s=m('motosierra');return{ok:s>k*1.4,katana:k,motosierra:s}},
  motosierra_combustible(){firme('grandote',1245);usarla('motosierra',ITEMS.motosierra.usos+.2);return{ok:g.bar[0]===null}},
  motosierra_te_engancha(){const m=(con,suelta)=>{campoLibre();if(con)firme('grandote',1245);dar('motosierra');g.down=true;pasar(.3);const x=g.p.x;keys.KeyA=true;if(suelta)g.down=false;pasar(.7);keys.KeyA=false;g.down=false;return x-g.p.x};const libre=m(false),enganchado=m(true),suelto=m(true,true);return{ok:libre>130&&enganchado<30&&suelto>90,libre,enganchado,suelto}},
  motosierra_mientras_lo_cortas_no_te_pega(){const z=zombi('grandote',1240,800,{hp:9000,max:9000});g.p.inv=.2;usarla('motosierra',2);return{ok:g.p.hp>90&&z.hp<9000,vida:g.p.hp}},
  motosierra_no_cruza_paredes(){pared(1216,730,20,140);const z=firme('grandote',1262);usarla('motosierra',1);return{ok:z.hp===9000}},
  // ---------- los que las roban y el clon
  ...Object.fromEntries(NUEVAS.map(k=>['zombie_con_'+k,()=>{const z=zombi('evolucionado',['hacha','bate','motosierra'].includes(k)?1260:1380,800,{item:k,usos:usosZombie(k),cd:0,hp:900,max:900});let lento=0,x=1200;
    pasar(['hacha','bate'].includes(k)?22:9,()=>{lento=Math.max(lento,g.p.lento||0,g.p.enganchado||0);x=Math.min(x,g.p.x);if(g.p.hp<40)g.p.hp=100});return{ok:z.item!==k&&(['sopladora','red'].includes(k)||g.p.hp<100)&&(!['red','tazer','motosierra'].includes(k)||lento>0)&&(!['sopladora','bate'].includes(k)||x<1150),lento,x:x|0,vida:g.p.hp|0,item:z.item,usos:z.usos}}])),
  ...Object.fromEntries(NUEVAS.map(k=>['clon_con_'+k,()=>{applyPowerup('clon');const c=g.clones[0];c.bar.fill(null);darleAlClon(c,k);const z=firme('grandote',1400);const u=c.uses[c.sel];g.p.x=1100;let efecto=false;pasar(6,()=>{c.hp=100;efecto=efecto||z.hp<9000||z.red>0||Math.abs(z.x-1400)>20});return{ok:efecto&&(c.uses[0]<u||!c.bar[0])&&g.p.hp===100,d:9000-z.hp,usos:c.uses[0]}}])),
  mano_pesada_se_suelta_con_F(){const r={};for(const k of ['sopladora','motosierra','tazer']){campoLibre();dar(k);throwIt();r[k]=g.bar[0]===null&&!g.proj.length}return{ok:Object.values(r).every(Boolean),...r}},
  suenan_con_su_sonido(){const oido=(k,f)=>{campoLibre();const L=[],s0=sonar;sonar=c=>{L.push(c)};try{dar(k);f()}finally{sonar=s0}return L},r={};
    for(const k of ['hacha','bate']){r[k]=oido(k,()=>{firme('grandote',1255);use()}).includes(k);r[k+'_al_aire']=oido(k,use).join()==='lanzar'}
    for(const k of ['tazer','decapita','fragmentacion','red','sopladora','motosierra'])r[k]=ASSETS.sonidos[k].archivos[0].includes(k==='fragmentacion'?'esquirlas':k);
    r.tazer_uno_solo=oido('tazer',()=>{firme('grandote',1300);use();pasar(.3)}).filter(c=>c.startsWith('tazer')).join()==='tazer';
    return{ok:Object.values(r).every(Boolean),...r}},
  partida_larga(){ // 60 s con todo mezclado: que no se rompa nada
    mapa.obs=obs=ORIG.obs;usarMapa('barrio');newGame();g.paused=true;g.wave=8;const d0=damagePlayer;damagePlayer=()=>{};let nan=0;
    try{pasar(60,i=>{if(i%45===0){dar(NUEVAS[i/45%NUEVAS.length]);const z=g.zs[Math.random()*g.zs.length|0];if(z)apuntar(z.x,z.y);g.down=true;use();if(Math.random()<.3)throwIt()}
      if(i%200===0)for(const t of Object.keys(ZT))g.zs.push(makeZombie(t,freeSpot(200,500,25),t==='evolucionado'?{item:NUEVAS[i/200%NUEVAS.length],usos:3}:{}));
      if(g.zs.length>40)g.zs.splice(0,15);if(!isFinite(g.p.x+g.p.y)||g.zs.some(z=>!isFinite(z.x+z.y+z.hp)))nan++})}finally{damagePlayer=d0}
    return{ok:!nan&&g.state==='play',nan,puntos:g.score}}
};
var FOTOS={
  h_iconos(){escenario();const p=g.p;NUEVAS.forEach((k,i)=>{g.bar[i]=k;g.uses[i]=ITEMS[k].usos||1;g.boxes.push(newBox({x:p.x-390+i*130,y:p.y-130},{item:k}))});g.sel=2;g.dirty=true;p.clari=30;mirar(150,0)},
  h_manos(){escenario();const p=g.p;['hacha','bate','motosierra','sopladora','tazer'].forEach((k,i)=>{applyPowerup('clon');const c=g.clones.at(-1);g.clones.splice(g.clones.indexOf(c),1);c.bar.fill(null);c.bar[0]=k;c.uses[0]=9;c.sel=0;c.x=p.x-260+i*130;c.y=p.y+110;c.ang=0;c.hp=100;(g.quedan??=[]).push(c)});g.clones=g.quedan;g.bar[0]='hacha';g.sel=0;g.fx=[];mirar(150,0)},
  h_sopladora(){escenario();const p=g.p;for(const [t,x,y] of [['comun',110,-20],['corredor',150,30],['grandote',190,0]])zombi(t,p.x+x,p.y+y,{hp:900});apuntar(p.x+300,p.y);usarla('sopladora',.35);mirar(300,0)},
  h_red(){escenario();const p=g.p;dar('red');for(const [t,x,y] of [['comun',200,-20],['corredor',240,30],['grandote',170,40],['cuervo',220,-60]])firme(t,p.x+x,p.y+y);mirar(205,0);use();pasar(.55);p.cd=0;mirar(-250,60);use();pasar(.2);mirar(-250,60)},
  h_hacha(){escenario();const p=g.p;dar('hacha');zombi('comun',p.x+60,p.y-20);zombi('swat',p.x+62,p.y+24);mirar(200,0);const r=Math.random;Math.random=()=>.01;use();Math.random=r;pasar(.12);mirar(200,0)},
  h_tazer(){escenario();const p=g.p;dar('tazer');firme('grandote',p.x+190,p.y);mirar(300,0);use();pasar(.2);mirar(300,0)},
  h_fragmentos(){escenario();const p=g.p;g.nades.push({x:p.x+200,y:p.y,vx:0,vy:0,fly:0,T:.7,fuse:.001,frag:true},{x:p.x-160,y:p.y+40,vx:0,vy:0,fly:.35,T:.7,fuse:1,frag:true});for(const [t,x,y] of [['comun',320,30],['corredor',200,-150]])firme(t,p.x+x,p.y+y);pasar(.09);mirar(200,0)},
  h_motosierra(){escenario();const p=g.p;firme('grandote',p.x+45,p.y);firme('comun',p.x+40,p.y-32);mirar(200,0);usarla('motosierra',.5);g.down=true;mirar(200,0)}
};
