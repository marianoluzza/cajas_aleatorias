// Whisky, suero y analgésicos, y cuánto curan las cajas.
// Cada caso devuelve {ok, ...datos para entender qué pasó}. Las funciones que usa están en ../ayudantes.js
var NUEVAS_CURAS=['whisky','suero','analgesicos'];
var sorteo=n=>{cuantosJuegan=n;const v={};for(let i=0;i<20000;i++){const k=randItem();v[k]=(v[k]||0)+1}return v},parteSalud=v=>SALUD.reduce((n,k)=>n+(v[k]||0),0)/20000;
var borrosas=()=>{for(let i=0;i<3;i++)render(escena,1/60);return escena.cameras.cameras.map(c=>c.filters.external.list.length)};
var deADos=(ax,bx)=>{cuantosJuegan=2;controles=['teclado',0];campoLibre();const [a,b]=g.jugadores;b.sinMando=false;Object.assign(a,{x:ax,y:800});Object.assign(b,{x:bx,y:800});return[a,b]};
var CASOS={
  // ---------- whisky: cura más que la comida, te nubla la vista un rato y te queda la botella
  whisky_cura_mas_que_la_comida_y_deja_la_botella(){const m=k=>{campoLibre();g.p.hp=20;dar(k);use();return g.p.hp-20};const z=m('zanahoria'),b=m('banana'),w=m('whisky');return{ok:w>z&&w>b&&w<AJUSTES.botiquinVida&&g.bar[0]==='botella'&&g.p.borracho>0,z,b,w}},
  whisky_nubla_un_rato_y_se_pasa(){const antes=borrosas();g.p.hp=50;dar('whisky');use();pasar(1);const durante=borrosas();let s=1;while(g.p.borracho>0&&s<60){pasar(.1);s+=.1}const despues=borrosas();return{ok:antes.join()==='0'&&durante.join()==='1'&&despues.join()==='0'&&s>=4&&s<=8,antes,durante,despues,s}},
  whisky_nubla_solo_al_que_tomo(){const [a,b]=deADos(300,2100);b.hp=50;con(b,()=>{dar('whisky');use()});pasar(1);borrosas();const n=j=>pantalla.vistas[ladoDe(j)].cam.filters.external.list.length;const r=[pantalla.dividida,n(a),n(b),escena.camUI.filters.external.list.length];pasar(8);r.push(borrosas().join());return{ok:r.join()==='true,0,1,0,0,0,0',r}},
  whisky_partida_nueva_sin_marea(){g.p.hp=50;dar('whisky');use();pasar(1);const antes=borrosas();newGame();return{ok:antes[0]===1&&borrosas()[0]===0&&!g.p.borracho}},
  botella_se_tira_con_clic_y_con_F(){const r={};for(const [k,f] of [['clic',use],['F',throwIt]]){campoLibre();dar('botella');const z=zombi('grandote',1400,800,{sp:0,hp:900});f();pasar(.6);r[k]=[900-z.hp,g.bar[0],g.proj.length]}return{ok:Object.values(r).every(([d,b,n])=>d===AJUSTES.botellaDanio&&b===null&&!n),r}},
  whisky_F_tira_la_botella_llena(){g.p.hp=50;dar('whisky');const z=zombi('grandote',1400,800,{sp:0,hp:900});throwIt();pasar(.6);return{ok:g.p.hp===50&&!g.p.borracho&&g.bar[0]===null&&900-z.hp===AJUSTES.botellaDanio}},
  banana_sigue_igual(){g.p.hp=50;dar('banana');use();return{ok:g.p.hp===75&&g.bar[0]==='cascara'&&g.uses[0]===1&&!g.p.borracho}},
  // ---------- suero: cura mucho, pero tarda, y mientras tanto vas lento
  suero_cura_al_terminar(){g.p.hp=10;dar('suero');use();pasar(AJUSTES.sueroSegundos-.1);const antes=[g.p.hp,g.bar[0]];pasar(.2);return{ok:antes[0]===10&&antes[1]==='suero'&&g.p.hp===10+AJUSTES.sueroVida&&g.bar[0]===null&&AJUSTES.sueroVida>AJUSTES.botiquinVida&&AJUSTES.sueroSegundos>=1.5,antes,hp:g.p.hp}},
  suero_te_frena_y_ocupa_las_manos(){const anda=s=>{campoLibre();g.p.hp=10;g.bar[1]='pistola';g.uses[1]=15;dar('suero');if(s)use();const x=g.p.x;keys.KeyD=true;pasar(1);keys.KeyD=false;return g.p.x-x};const libre=anda(false),con=anda(true);use();throwIt();return{ok:con<libre*.7&&con>libre*.2&&g.bar[0]==='suero'&&g.p.suero>0,libre,con}},
  suero_se_corta_al_cambiar_de_mano(){g.p.hp=10;g.bar[1]='pistola';g.uses[1]=15;dar('suero');use();pasar(1);g.sel=1;pasar(.3);use();const tiro=g.uses[1]===14;pasar(4);g.sel=0;const queda=g.bar[0]==='suero'&&g.p.hp===10&&!(g.p.suero>0);use();pasar(AJUSTES.sueroSegundos+.1);return{ok:tiro&&queda&&g.p.hp===10+AJUSTES.sueroVida,tiro,queda}},
  suero_y_analgesicos_no_se_gastan_en_vano(){const r={};for(const k of ['suero','analgesicos']){campoLibre();dar(k);use();pasar(6);r[k]=g.bar[0]===k}return{ok:Object.values(r).every(Boolean),r}},
  // ---------- analgésicos: de a poco, en 5 segundos
  analgesicos_curan_de_a_poco(){g.p.hp=20;dar('analgesicos');use();const v=[g.p.hp];for(let i=0;i<7;i++){pasar(1);v.push(Math.round(g.p.hp*10)/10)}const paso=AJUSTES.analgesicosVida/5;return{ok:g.bar[0]===null&&v[0]===20&&[1,2,3,4].every(i=>Math.abs(v[i]-20-paso*i)<.6)&&Math.abs(v[7]-20-AJUSTES.analgesicosVida)<.2&&AJUSTES.analgesicosVida>ITEMS.zanahoria.comida,v}},
  analgesicos_dos_se_suman(){g.p.hp=10;for(let i=0;i<2;i++){dar('analgesicos');g.p.cd=0;use()}pasar(11);return{ok:Math.abs(g.p.hp-10-2*AJUSTES.analgesicosVida)<.3,hp:g.p.hp}},
  nada_pasa_de_100(){const r={};for(const k of NUEVAS_CURAS){campoLibre();g.p.hp=95;dar(k);use();pasar(7);r[k]=g.p.hp}return{ok:Object.values(r).every(v=>v===100),r}},
  caer_corta_todo(){const [a]=deADos(1000,1200);con(a,()=>{a.hp=30;dar('analgesicos');use();a.cd=0;dar('suero');use();a.borracho=5});pasar(.2);a.hp=0;pasar(6);return{ok:a.caido&&a.hp===0&&!(a.suero>0)&&!(a.alivio>0)&&!(a.borracho>0)&&a.bar[0]==='suero',hp:a.hp}},
  // ---------- los zombies que las roban y el clon
  zombie_se_cura_con_lo_que_roba(){const r={};for(const k of NUEVAS_CURAS){campoLibre();const z=zombi('evolucionado',1500,800,{item:k,usos:usosZombie(k),cd:0});z.hp=10;pasar(.2);r[k]=[z.hp===z.max,z.item]}return{ok:Object.values(r).every(v=>v[0])&&r.whisky[1]==='botella'&&!r.suero[1]&&!r.analgesicos[1],r}},
  zombie_te_tira_la_botella(){const z=zombi('evolucionado',1450,800,{item:'whisky',usos:1,cd:0});let hp=100;pasar(3,()=>{hp=Math.min(hp,g.p.hp)});return{ok:hp<95&&z.item!=='botella',hp,item:z.item}},
  clon_te_guarda_el_suero_y_los_analgesicos(){const r={};for(const k of ['suero','analgesicos']){campoLibre();g.p.hp=50;applyPowerup('clon');const c=g.clones[0];g.boxes=[newBox({x:1500,y:800},{item:k})];pasar(5);const lo=c.bar.includes(k);g.boxes.push(newBox({x:1500,y:900},{item:'pistola'}));pasar(4);const arma=c.bar.includes('pistola')&&c.bar[c.sel]==='pistola';c.hp=.1;pasar(.2);r[k]=[lo,arma,g.boxes.some(b=>b.item===k)]}return{ok:Object.values(r).flat().every(Boolean),r}},
  clon_toma_whisky_y_tira_la_botella(){applyPowerup('clon');const c=g.clones[0];c.bar.fill(null);darleAlClon(c,'whisky');c.hp=40;const z=zombi('grandote',1450,800,{hp:4000,max:4000,sp:0});let hp=0,botella=false;pasar(4,()=>{hp=Math.max(hp,c.hp);botella=botella||c.bar.includes('botella')});return{ok:hp>60&&botella&&!c.bar[0]&&z.hp<4000&&!g.p.borracho,hp,botella,z:z.hp}},
  // ---------- las cajas: la salud tiene su parte fija, haya las armas que haya
  cajas_con_salud(){const r={};for(const n of [1,2]){const v=sorteo(n);r[n]=parteSalud(v);for(const k of SALUD)if(!v[k])r.falta=k;if(v.botella||v.cascara)r.sobra=true}return{ok:Math.abs(r[1]-AJUSTES.saludEnCajas)<.012&&Math.abs(r[2]-AJUSTES.saludEnCajas)<.012&&!r.falta&&!r.sobra,r}},
  sumar_objetos_no_cambia_la_parte_de_salud(){ // un arma nueva muy común no la diluye, y una cura nueva se reparte con las otras curas
    const r={},antes=sorteo(1);ITEMS.arma_nueva={name:'x',w:150};const a=sorteo(1);ITEMS.cura_nueva={name:'y',w:30};SALUD.push('cura_nueva');const c=sorteo(1);SALUD.pop();delete ITEMS.arma_nueva;delete ITEMS.cura_nueva;
    r.partes=[antes,a].map(parteSalud);r.conCura=(SALUD.reduce((n,k)=>n+(c[k]||0),0)+c.cura_nueva)/20000;r.nueva=c.cura_nueva/20000;
    return{ok:[...r.partes,r.conCura].every(p=>Math.abs(p-AJUSTES.saludEnCajas)<.012)&&r.nueva>.03&&a.arma_nueva>4000,r}}
};
var FOTOS={
  c_iconos(){cuantosJuegan=1;controles=[null];escenario();const p=g.p;[...NUEVAS_CURAS,'botella','botiquin','zanahoria','banana'].forEach((k,i)=>{g.bar[i]=k;g.uses[i]=1;g.boxes.push(newBox({x:p.x-390+i*130,y:p.y-130},{item:k}))});p.clari=30;p.hp=40;p.alivio=3;g.sel=1;con(p,use);pasar(1.2);p.clari=30;g.dirty=true;mirar(150,0)},
  c_borroso(){cuantosJuegan=1;controles=[null];escenario();const p=g.p;for(const [t,x,y] of [['comun',160,-60],['corredor',220,40],['swat',-190,80],['grandote',260,-120]])zombi(t,p.x+x,p.y+y,{sp:0});g.boxes.push(newBox({x:p.x-120,y:p.y-90}));p.hp=40;dar('whisky');use();pasar(1.5);mirar(150,0)},
  c_borroso_de_a_dos(){cuantosJuegan=2;controles=['teclado',0];escenario();const [a,b]=g.jugadores;b.sinMando=false;Object.assign(a,{x:500,y:500});Object.assign(b,{x:1900,y:1200});for(const j of [a,b]){pushOut(j,14);zombi('comun',j.x+120,j.y-40,{sp:0});con(j,()=>mirar(140,-60))}con(b,()=>{b.hp=40;dar('whisky');use()});b.dirty=true;pasar(1.5)}
};
