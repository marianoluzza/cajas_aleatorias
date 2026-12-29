// Cuánto daño hace cada cosa: armas clásicas, SWAT, viscosidad, gusano, jefes y aliados.
// Miden con el arma de verdad (no llamando a la función de daño), así sirven aunque se reordene el código.
// Cada caso devuelve {ok, ...datos para entender qué pasó}. Las funciones que usa están en ../ayudantes.js
var MUCHA=90000,cerca=(a,b,m=.02)=>Math.abs(a-b)<=m*Math.max(1,Math.abs(b));
var quietito=(t,x=1290,o={})=>zombi(t,x,800,{hp:MUCHA,max:MUCHA,sp:0,cd:99,...o});
// Las formas de pegarle a lo que esté en (1290,800). El azar queda fijo en .5: todo sale derecho
var GOLPES={
  pina(){g.p.x=1250;use();pasar(.1)},
  superheroe(){g.p.x=1250;g.p.suit=9;use();pasar(.1)},
  katana(){arma('katana',.2)},
  guitarra(){arma('guitarra',.2)},
  hacha(){arma('hacha',.2)},
  bate(){arma('bate',.2)},
  motosierra(){arma('motosierra',.95)},
  gancho(){dar('gancho');use();pasar(.15)},
  pistola(){arma('pistola',.25)},
  escopeta(){arma('escopeta',.5)},
  minigun(){arma('minigun',1)},
  laser(){arma('laser',.25)},
  visor(){arma('laserrojo',1)},
  lanzallamas(){arma('lanzallamas',1)},
  congelador(){arma('congelador',.2)},
  espuma(){arma('matafuegos',1)},
  matafuegos_F(){dar('matafuegos');throwIt();pasar(.4)},
  nafta(){derramar(1290,800,20);prenderCerca(1290,800,5);pasar(1)},
  rayo(){caeRayo({x:1290,y:800,r:85})},
  electro(){g.p.efectos.electrostatica=.2;pasar(.15)},
  granada(){dar('granada');apuntar(1290,800);throwIt();pasar(1.7)},
  mina(){g.mines.push({x:1290,y:800,arm:0,boom:0});pasar(.1)},
  c4(){dar('c4');g.p.x=1290;use();g.p.x=1000;g.p.cd=0;use();pasar(.1)},
  cohete(){dar('lanzacohetes');use();pasar(.4)},
  bombardeo(){dar('ataque');apuntar(1290,800);use();pasar(2.4)},
  meteorito(){caeMeteorito({x:1290,y:800,r:110})},
  tazer(){arma('tazer',.2)},
  fragmentacion(){dar('fragmentacion');apuntar(1290,800);throwIt();pasar(1.9)},
  hacha_F(){dar('hacha');throwIt();pasar(.3)},
  bate_F(){dar('bate');throwIt();pasar(.3)},
  katana_F(){dar('katana');throwIt();pasar(.3)},
  zanahoria_F(){dar('zanahoria');throwIt();pasar(.3)},
  bidon_F(){dar('bidon');throwIt();pasar(.3)},
  boomerang(){g.proj.push({k:'boomerang',fase:'sefue',t:.3,x:1230,y:800,vx:660,vy:0,go:0,max:1e9,rot:0,hit:new Set(),dueno:g.p});pasar(.2)},
  shuriken(){dar('shuriken');use();pasar(.2)},
  auto(){dar('auto');throwIt();pasar(.4)},
  trineo(){dar('trineo');throwIt();pasar(.4)},
  cascara(){ponerCascara(1290,800);pasar(1/60)},
  caja(){g.boxes.push(newBox({x:1240,y:800}));g.boxes[0].vx=700;pasar(.1)},
  revoleado(){const o=zombi('comun',1240,800,{hp:MUCHA,max:MUCHA,sp:0,kx:900,fly:.8,hits:new Set()});pasar(.05);g.zs.splice(g.zs.indexOf(o),1)},
  bala_rebotada(){rebote('bala',8)},
  rayito_rebotado(){rebote('rayito',9)}
};
var CUERPO=['pina','superheroe','katana','guitarra','gancho','hacha','bate','motosierra'];
function arma(k,s){dar(k);g.down=true;pasar(s,()=>{g.p.x=CUERPO.includes(k)?1230:1200;apuntar(1500,800)});g.down=false}
function rebote(k,dmg){g.eproj.push({k,x:1240,y:800,vx:700,vy:0,dmg,go:0,max:600,c:'#ffffff',r:4,rebotado:true});pasar(.1)}
function pega(golpe,t,o,x,fijo){ // fijo: el golpe no lo corre de lugar, para comparar enemigos que se empujan distinto
  campoLibre();Math.random=()=>.5;const z=t.boss?t.haz():quietito(t,x,o);z.hp=z.max=MUCHA;if(fijo)for(const k of ['kx','ky'])Object.defineProperty(z,k,{get:()=>0,set(){}});GOLPES[golpe]();return{d:MUCHA-z.hp,z}}
var tabla=(quien,lista,esperado,m=.02)=>{const r={},mal=[];for(const k of lista){const a=pega(k,quien,{},1290,true).d,b=pega(k,'grandote',{},1290,true).d;r[k]=+(a/b).toFixed(3);if(!(b>0)||!cerca(a/b,esperado,m))mal.push(k)}return{ok:!mal.length,mal,r}};
var NO_GOLPE=Object.keys(GOLPES).filter(k=>!CUERPO.includes(k));
var CASOS={
  clasicas(){const E={hacha:85,bate:24,motosierra:200,tazer:12,hacha_F:95,bate_F:50,pina:9,superheroe:999,katana:38,guitarra:30,gancho:25,pistola:16,escopeta:70,laser:30,visor:60,lanzallamas:55,katana_F:60,zanahoria_F:22,bidon_F:20,boomerang:34,shuriken:50,auto:90,trineo:90,cascara:30,caja:30,revoleado:30,mina:110,c4:220,rayo:85,meteorito:130,electro:12,bala_rebotada:16,rayito_rebotado:18,matafuegos_F:95};
    const r={},mal=[];for(const k in E){r[k]=+pega(k,'grandote').d.toFixed(1);if(!cerca(r[k],E[k],.04))mal.push(k)}return{ok:!mal.length,mal,r}},
  clasicas_varias(){const r=Object.fromEntries(['minigun','granada','cohete','bombardeo','nafta','espuma'].map(k=>[k,+pega(k,'grandote').d.toFixed(1)]));
    return{ok:r.minigun>=36&&cerca(r.minigun%9,0)&&r.granada>45&&r.granada<=90&&r.cohete>35&&r.cohete<=120&&r.bombardeo>75&&r.nafta>15&&r.nafta<40&&cerca(r.espuma,14,.05),r}},
  swat_mitad_salvo_cuerpo_a_cuerpo(){const a=tabla('swat',NO_GOLPE.filter(k=>k!=='fragmentacion'),.5,.03),b=tabla('swat',CUERPO,1);return{ok:a.ok&&b.ok,mal:a.mal.concat(b.mal),...a.r,...b.r}},
  swat_mitad_con_esquirlas(){const m=t=>pega('fragmentacion',t,{r:20},1290,true).d,r=m('swat')/m('grandote');return{ok:cerca(r,.5,.03),r}}, // aparte y del mismo tamaño: a uno más ancho le pegan más esquirlas
  swat_empuje(){const m=(t,f)=>{campoLibre();const z=quietito(t);f(z);return z.kx};const boom=t=>m(t,()=>explode(1250,800,100,10)),pina=t=>m(t,()=>{g.p.x=1250;use()});const r={explosion:boom('swat')/boom('grandote'),pina:pina('swat')/pina('grandote')};return{ok:cerca(r.explosion,.3,.001)&&cerca(r.pina,1,.001),r}},
  swat_se_congela_como_siempre(){const r=['swat','grandote','viscosidad'].map(t=>pega('congelador',t).z.frio/Math.min(1.3,15/ZT[t].r));return{ok:cerca(r[0],r[1],.001)&&cerca(r[2]/r[1],1.8,.001),r}},
  viscosidad_por_arma(){const debil=['tazer','laser','visor','lanzallamas','nafta','congelador','rayo','electro','espuma'],bala=['pistola','escopeta','minigun','bala_rebotada'],varia=['cohete','meteorito','fragmentacion'];
    const a=tabla('viscosidad',debil,1.8,.03),b=tabla('viscosidad',bala,.35),c=tabla('viscosidad',Object.keys(GOLPES).filter(k=>![...debil,...bala,...varia].includes(k)),1);return{ok:a.ok&&b.ok&&c.ok,mal:[...a.mal,...b.mal,...c.mal],...a.r,...b.r,...c.r}},
  blup_solo_viscosidad(){const m=(t,k)=>{pega(k,t);return g.fx.some(f=>f.s==='¡blup!')};const r=[m('viscosidad','pistola'),m('swat','pistola'),m('viscosidad','laser')];return{ok:r.join()==='true,false,false',r}},
  congelado_fragil_solo_en_golpes(){const m=(k,h)=>pega(k,'grandote',{hielo:h}).d;const r={katana:m('katana',9)/m('katana',0),pistola:m('pistola',9)/m('pistola',0),visor:m('visor',9)/m('visor',0)};return{ok:cerca(r.katana,1.6)&&cerca(r.pistola,1.6)&&cerca(r.visor,1),r}},
  jefe_tope_y_empuje(){const B={boss:true,haz(){const b=jefe('carnicero',1290,800);b.sp=0;b.cd=b.cd2=99;return b}};const r={superheroe:pega('superheroe',B).d,c4:pega('c4',B).d,katana:pega('katana',B).d,visor:pega('visor',B).d};
    campoLibre();const b=B.haz(),z=quietito('grandote');explode(1250,800,100,10);return{ok:r.superheroe===150&&r.c4===150&&r.katana===38&&cerca(r.visor,60,.03)&&cerca(b.kx/z.kx,.15,.001),r,empuje:b.kx/z.kx}},
  gusano_bajo_tierra(){const B={boss:true,haz(){const b=jefe('gusano',1290,800);b.sp=0;Object.assign(b,{estado:'bajo',bajo:true,st:99,sale:0,cdBrazos:99,cdAsoma:99,cdHuevos:99,avisos:[],rastro:0});return b}};const r={};for(const k in GOLPES)r[k]=pega(k,B).d;return{ok:Object.values(r).every(d=>d===0),r}},
  brazo_pasa_el_daño(){const m=(k)=>{campoLibre();Math.random=()=>.5;const b=jefe('gusano',1900,1300);b.sp=0;Object.assign(b,{estado:'bajo',bajo:true,st:99,sale:0,cdBrazos:99,cdAsoma:99,cdHuevos:99,avisos:[],rastro:0,hp:MUCHA,max:MUCHA});
      g.zs.push({x:1290,y:800,t:'brazo',d:BRAZO_GUSANO,parte:b,hp:1,max:1,r:BRAZO_GUSANO.r,sp:0,kx:0,ky:0,ang:0,flash:0,ph:0,fly:0,held:false,burn:0,cd:9,cd2:0,vida:99,sale:0,aa:Math.PI,ext:0});GOLPES[k]();return MUCHA-b.hp};
    const r=Object.fromEntries(['pistola','katana','laser','superheroe','visor','lanzallamas','congelador','espuma','nafta'].map(k=>[k,m(k)]));return{ok:cerca(r.pistola,11.2)&&cerca(r.katana,26.6)&&cerca(r.laser,21)&&r.superheroe===150&&['visor','lanzallamas','congelador','espuma','nafta'].every(k=>r[k]===0),r}},
  aliado_no_recibe_daño(){const r={};for(const k in GOLPES)if(k!=='revoleado')r[k]=pega(k,'grandote',{aliado:99}).d;return{ok:Object.values(r).every(d=>d===0),r}},
  fuego_no_prende_aliados_ni_al_gusano_enterrado(){const r={};for(const k of ['lanzallamas','cohete','meteorito','visor'])for(const [n,o] of [['aliado',{aliado:99}],['bajo',{bajo:true}],['comun',{}]]){campoLibre();Math.random=()=>.5;const z=quietito('grandote',1290,o);let q=0;const f=update;update=dt=>{f(dt);q=Math.max(q,z.burn)};GOLPES[k]();pasar(.1);update=f;r[k+'_'+n]=[q>0,Math.abs(z.x-1290)>1]}
    const toca=v=>v[0]||v[1];return{ok:Object.entries(r).every(([k,v])=>toca(v)===k.endsWith('comun')),r}},
  lanzallamas_no_acorta_la_quemadura(){const z=quietito('grandote',1290,{burn:3});arma('lanzallamas',.1);return{ok:z.burn>2.8,burn:z.burn}},
  fuego_de_quien(){const m=enemy=>{campoLibre();derramar(1200,800,20);explode(1290,800,100,0,enemy?{zombies:false}:{});pasar(1);return g.charcos.some(c=>c.fuego>0)?100-g.p.hp:-1};const r={zombie:m(true),tuyo:m(false)};return{ok:r.zombie>5&&r.tuyo===0,r}},
  golpes_no_cruzan_paredes(){const m=(k,o={},f)=>{campoLibre();Math.random=()=>.5;f?.();const z=quietito(o.t||'grandote',o.x||1262,{hielo:o.t?9:0});if(k==='superheroe')g.p.suit=9;else if(k!=='pina')dar(k);if(o.giga)g.p.efectos.gigantismo=9;use();return MUCHA-z.hp};
    const muro=()=>pared(1216,730,20,140),esquina=()=>pared(1216,803,20,140),r={};
    for(const k of ['pina','superheroe','katana','guitarra','hacha','bate']){const x=k==='pina'?1252:1262;r[k]=[m(k,{x}),m(k,{x},muro),m(k,{x},esquina)]}
    const giga=m('katana',{giga:true},muro),vuela=m('katana',{t:'cuervo',x:1250},muro);
    return{ok:Object.values(r).every(([libre,tapado,asoma])=>libre>0&&tapado===0&&asoma===libre)&&giga===0&&vuela>0,r,giga,vuela}},
  minas_y_cascaras_no_a_los_que_vuelan(){const m=k=>{const r=pega(k,'cuervo');return r.d};const r=[m('mina'),m('cascara'),m('nafta')];return{ok:r.every(d=>d===0),r}}
};
var FOTOS={};
