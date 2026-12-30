// Powerups con vida propia: ADN clon, tormenta, meteoritos y píldora extraña.
// Se enganchan con motor.js (applyPowerup, update) y con enemigos.js. Lo que dura y pega cada uno está en config.js.

/* ---------- clima: tormenta y meteoritos ---------- */
// Los dos funcionan igual: marcan un lugar cerca tuyo, y al ratito cae algo ahí.
const CLIMAS={
  tormenta:{cada:()=>AJUSTES.rayoCada,aviso:()=>AJUSTES.rayoAviso,r:()=>AJUSTES.rayoRadio,cae:caeRayo},
  meteoritos:{cada:()=>AJUSTES.meteoritoCada,aviso:()=>AJUSTES.meteoritoAviso,r:()=>AJUSTES.meteoritoRadio,cae:caeMeteorito}
};
function empezarClima(k,segundos){g.clima[k]=segundos;g.climaT[k]=.8}
function updateClima(dt){
  g.relampago=Math.max(0,g.relampago-dt);
  for(const k in CLIMAS){
    if(!(g.clima[k]>0))continue;
    const C=CLIMAS[k];g.clima[k]-=dt;g.climaT[k]-=dt;
    if(g.clima[k]<=0){g.clima[k]=0;say(k==='tormenta'?'Paró la tormenta':'Terminó la lluvia de meteoritos');continue}
    if(g.climaT[k]<=0){
      g.climaT[k]=R(...C.cada());
      const p=alguno(),pos=spotNear(p.x,p.y,AJUSTES.climaLejos,AJUSTES.climaCerca); // nunca justo encima tuyo
      if(pos){const T=C.aviso();g.caidas.push({k,x:pos.x,y:pos.y,t:T,T,r:C.r(),rot:R(0,6),sono:false})}
    }
  }
  for(const c of [...g.caidas]){
    c.t-=dt;
    if(c.k==='meteoritos'&&!c.sono&&c.t<.75){c.sono=true;sonar('meteorito',500,.7,'sawtooth',.04,.2)}
    if(c.t<=0){g.caidas.splice(g.caidas.indexOf(c),1);CLIMAS[c.k].cae(c)}
  }
}
function caeRayo(c){
  // zigzag desde el cielo hasta el piso
  const pts=[];for(let i=0;i<=9;i++)pts.push([c.x+(i<9?R(-34,34)+(9-i)*7:0),c.y-(9-i)*75]);
  g.fx.push({k:'rayo',x:c.x,y:c.y,r:c.r,pts,t:.3},{k:'poof',x:c.x,y:c.y,t:.4,c:'#cfe8ff'});
  g.relampago=.16;g.shake=Math.max(g.shake,.3);sonar('trueno',60,.7,'sawtooth',.12,.4);
  splat(c.x,c.y,'#e8f6ff',12);decal('hollin',c.x,c.y,c.r*.5,14);
  for(const z of blancos({x:c.x,y:c.y,r:c.r,bajo:true,agarrados:true})){
    const dx=z.x-c.x,dy=z.y-c.y,d=Math.hypot(dx,dy);
    herir(z,AJUSTES.rayoDanio,{tag:'electrico',kx:dx/(d||1)*160,ky:dy/(d||1)*160});
    if(g.zs.includes(z)&&!z.boss&&!z.parte&&!z.bajo){cortarAtaque(z);z.aturde=.7} // quedan tarados un ratito
  }
  cadaUno(p=>{if(Math.hypot(p.x-c.x,p.y-c.y)<c.r+p.r*.5)damagePlayer(AJUSTES.rayoTeDuele)});
  tocarPiso('electrico',c.x,c.y,c.r*.6);
}
function caeMeteorito(c){
  explode(c.x,c.y,c.r,AJUSTES.meteoritoDanio,{player:AJUSTES.meteoritoTeDuele,sonido:'bomba'});
  g.fuegos.push({x:c.x,y:c.y,r:c.r*.55,t:2.5});
  splat(c.x,c.y,'#6b4a3a',14);g.shake=Math.max(g.shake,.45);
}

/* ---------- píldora extraña ---------- */
function tomarPildora(cual){
  const p=g.p,ks=Object.keys(PILDORA),libres=ks.filter(k=>!(p.efectos[k]>0)),L=libres.length?libres:ks;
  const k=PILDORA[cual]?cual:L[Math.floor(Math.random()*L.length)],e=PILDORA[k]; // si ya tenés un efecto, te toca otro
  p.efectos[k]=e.segundos;
  banner('¡'+e.name+'!');say('Píldora extraña: '+e.desc);
  sonar('comer',520,.12,'triangle',.06,1.6);g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:e.color});
}
const conEfecto=k=>g.p.efectos?.[k]>0;
// Transparencia intermitente: un segundo sí, un rato no
function invisible(){
  if(!conEfecto('transparencia'))return false;
  const va=PILDORA.transparencia.segundos-g.p.efectos.transparencia;
  return va%AJUSTES.transparenciaCada<AJUSTES.transparenciaSegundos;
}
// ¿Este zombie te perdió de vista? (a los jefes no los engañás)
function noTeVe(z){return invisible()&&!z.boss&&!z.parte&&!(z.aliado>0)&&!z.d.inerte}
// Anda despacio para cualquier lado, buscándote
function deambular(z){z.perdido??=z.ang+R(-1.4,1.4);return{vx:Math.cos(z.perdido)*z.sp*.35,vy:Math.sin(z.perdido)*z.sp*.35}}
function updatePildora(dt){
  const p=g.p,ef=p.efectos;
  for(const k in ef)if(ef[k]>0){ef[k]-=dt;if(ef[k]<=0){ef[k]=0;say('Se terminó: '+PILDORA[k].name.toLowerCase())}}
  p.talla=(p.talla||1)+((ef.gigantismo>0?AJUSTES.gigantismoTalla:1)-(p.talla||1))*Math.min(1,dt*6); // crece y se achica de a poco
  if(ef.regeneracion>0){
    if(p.hp>0)p.hp=Math.min(100,p.hp+AJUSTES.regeneracionVida*dt);
    masVerdes(p,dt);
  }
  if(ef.electrostatica>0){
    p.chispaT=(p.chispaT||0)-dt;
    if(p.chispaT<=0){
      p.chispaT=.3;
      const cerca=blancos({x:p.x,y:p.y,r:AJUSTES.electroRadio})
        .sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,5);
      for(const z of cerca){g.fx.push({k:'chispa',x0:p.x,y0:p.y,x1:z.x,y1:z.y,t:.16});herir(z,AJUSTES.electroDanio*.3,{tag:'electrico'})}
    }
  }
  if(ef.oleo>0&&p.mov){
    p.oleoX??=p.x;p.oleoY??=p.y;
    if(Math.hypot(p.x-p.oleoX,p.y-p.oleoY)>15){p.oleoX=p.x;p.oleoY=p.y;derramar(p.x,p.y,R(14,18))}
  }
  const inv=invisible();
  const mios=g.zs.filter(z=>!z.blanco||z.blanco===p); // los que te persiguen a vos
  if(inv&&!p.eraInvisible){sonar('desaparecer',900,.2,'sine',.04,.4);for(const z of mios)if(noTeVe(z))cortarAtaque(z)}
  if(!inv)for(const z of mios)z.perdido=undefined;
  p.eraInvisible=inv;
}

/* ---------- ADN clon ---------- */
// El clon es otro "jugador" con su propia barra. Para usar un arma, como() lo pone un instante en el lugar
// del jugador (ver con() en motor.js): así sirven todas las armas del juego sin escribirlas de nuevo.
function como(c,fn){
  const antes=g.callado;g.callado=true; // callado: los carteles del clon no tapan los tuyos
  try{return con(c,fn)}finally{g.callado=antes}
}
function nuevoClon(){
  const p=g.p,s=spotNear(p.x,p.y,60,30)||{x:p.x,y:p.y};
  const c={x:s.x,y:s.y,r:14,hp:100,ang:p.ang,inv:.8,cd:.6,hurt:0,swing:0,walk:0,suit:0,armor:0,jet:0,lento:0,aterriza:null,efectos:{},esClon:true,dueno:p,
    t:AJUSTES.clonSegundos,bar:Array(10).fill(null),uses:Array(10).fill(0),sel:0,det:[],mx:s.x+50,my:s.y,beam:null,hielo:null,gancho:null,spin:0,mgT:0,tk:null,
    campo:new Int32Array(GW*GH),campoT:0,lado:Math.random()<.5?1:-1};
  // arranca con una copia de una de tus armas (la tuya no la perdés)
  const mias=g.bar.filter(k=>k&&ARMAS_CLON[k]&&!ARMAS_CLON[k].noInicial);
  if(mias.length)darleAlClon(c,mias[Math.floor(Math.random()*mias.length)]);
  g.clones.push(c);
  const mios=g.clones.filter(o=>o.dueno===p);if(mios.length>AJUSTES.clonMaximo)chauClon(mios[0],false);
  g.fx.push({k:'poof',x:c.x,y:c.y,t:.4,c:'#7dffb0'});splat(c.x,c.y,'#7dffb0',14);sonar('clon',300,.4,'sine',.06,2.5);
  return c;
}
function darleAlClon(c,it){const i=c.bar.indexOf(null);c.bar[i]=it;c.uses[i]=ITEMS[it].usos||1;if(!c.bar[c.sel])c.sel=i}
function chauClon(c,murio){
  g.clones.splice(g.clones.indexOf(c),1);
  if(c.gancho?.o)c.gancho.o.held=false;
  for(const x of c.det)if(x&&g.cargas.includes(x)){g.cargas.splice(g.cargas.indexOf(x),1);explode(x.x,x.y,AJUSTES.c4Radio,AJUSTES.c4Danio,{sonido:'bomba'})} // el C4 que dejó explota
  c.bar.forEach((it,i)=>{ // las cajas que juntó y no llegó a usar quedan para vos
    if(!it||!c.deCaja?.has(it)||it==='detonador'||it==='cascara')return;
    const pos=spotNear(c.x,c.y,60);if(pos)g.boxes.push(newBox(pos,{item:it}));
  });
  g.fx.push({k:'poof',x:c.x,y:c.y,t:.4,c:'#7dffb0'});splat(c.x,c.y,'#7dffb0',16);
  say(murio?'¡Los zombies acabaron con tu clon!':'Tu clon se deshizo');sonar('gastado',180,.2,'square',.05,.5);
}
// Cómo usa cada arma: d = desde qué distancia, modo = clic (si no dice nada), 'F' (la tira) o 'chorro' (mantiene el clic).
// quieto = a qué distancia prefiere quedarse. noInicial = no arranca con eso.
const ARMAS_CLON={
  katana:{d:70},guitarra:{d:66},pistola:{d:480,quieto:220},laser:{d:560,quieto:240},escopeta:{d:260,quieto:130},
  laserrojo:{d:520,quieto:240,chorro:thermal},lanzallamas:{d:165,quieto:110,chorro:flames},minigun:{d:460,quieto:240,chorro:minigun},congelador:{d:380,quieto:200,chorro:chorroHielo},
  granada:{d:400,quieto:250},lanzacohetes:{d:480,quieto:260},ataque:{d:520,quieto:280},boomerang:{d:360,quieto:170},shuriken:{d:480,quieto:200},gancho:{d:420,quieto:180},
  minas:{d:170,quieto:200},auto:{d:480,quieto:220},trineo:{d:480,quieto:220},cebo:{d:380,quieto:240,F:true},bidon:{d:380,quieto:240,F:true},trapezoedro:{d:380,quieto:260,F:true},necronomicon:{d:480,quieto:240},matafuegos:{d:420,quieto:200,F:true},
  hipnosis:{d:420,quieto:220,sinJefes:true},telequinesis:{d:420,quieto:220,sinJefes:true},superheroe:{d:320},c4:{d:300,quieto:260,F:true},detonador:{d:9999,quieto:260,noInicial:true},
  botiquin:{d:0,quieto:220,noInicial:true},cascara:{d:240,quieto:160,noInicial:true},zanahoria:{d:480,quieto:200,F:true,noInicial:true},banana:{d:480,quieto:200,F:true,noInicial:true},piedra:{d:9999,noInicial:true},doble:{d:9999,noInicial:true}
};
const GUARDA=new Set(['botiquin','suero','analgesicos']); // con esto no pelea: cuenta como estar sin arma
const DE_CERCA=['katana','guitarra','hacha','bate','motosierra']; // para estas se arrima más
function atacarClon(c,dt,e,d,ve){
  const it=c.bar[c.sel],A=ARMAS_CLON[it];
  if(it==='detonador'){ // su C4 no te lastima, igual que sus otras armas
    const x=c.det[c.sel];if(x&&g.cargas.includes(x)&&(x.vuela>0||x.t<1.1))return;
    c.bar[c.sel]=null;c.det[c.sel]=null;
    if(x&&g.cargas.includes(x)){g.cargas.splice(g.cargas.indexOf(x),1);explode(x.x,x.y,AJUSTES.c4Radio,AJUSTES.c4Danio,{sonido:'bomba'})}
    return;
  }
  if(ITEMS[it]?.comida&&c.hp<=75){como(c,use);return}
  const cura=c.bar.indexOf('botiquin'); // el botiquín es primero para vos y después para él
  if(cura>=0&&c.cd<=0){
    const vos=g.p.hp<=60&&!g.p.caido&&Math.hypot(g.p.x-c.x,g.p.y-c.y)<AJUSTES.ayudarAlcance;
    if(vos||c.hp<=60){c.sel=cura;como(c,vos?throwIt:use);return}
  }
  if(GUARDA.has(it))return;
  if(!e)return;
  if(!A){if(d<c.r+e.r+24)como(c,use);return} // a las piñas (con el traje eliminan de un golpe)
  if(it==='superheroe'){if(d<A.d)como(c,use);return}
  if(it==='piedra'||it==='doble'){ // salta hacia el zombie, o se escapa si ya lo tiene encima
    if(d<420&&c.cd<=0&&!(d>90&&d<200)){if(d<=90){c.mx=c.x*2-e.x+(c.x-e.x)*4;c.my=c.y*2-e.y+(c.y-e.y)*4}como(c,blink);c.cd=1}
    return;
  }
  if(d>A.d+e.r||!ve)return;
  if(A.sinJefes&&(e.boss||e.parte||e.d.inerte)){c.bar[c.sel]=null;return} // con un jefe no le sirve: la descarta y va por otra
  if(A.chorro){como(c,()=>A.chorro(dt));return}
  if(c.cd>0)return;
  if(it==='telequinesis'){ // lo revolea contra lo que haya
    const a=c.ang+R(-.5,.5);e.kx=Math.cos(a)*850;e.ky=Math.sin(a)*850;e.fly=.8;e.hits=new Set();c.cd=1.4;
    g.fx.push({k:'chispa',x0:c.x,y0:c.y,x1:e.x,y1:e.y,t:.2,c:0xb98cff});sonar('tk_soltar',250,.15,'triangle',.05,.5);como(c,()=>spendUse(g.sel));return;
  }
  if(it==='minas')c.cd=1.2;
  como(c,()=>{if(it==='minas'){g.p.cd=0;throwIt();g.p.cd=1.2}else if(A.F)throwIt();else use()});
  if(!ITEMS[it].auto)c.cd=Math.max(c.cd,.7);
}
// Camina hacia (x,y): derecho si no hay nada en el medio, si no por el camino que esquiva las paredes
function caminarClon(c,dt,x,y,vel){
  const dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy);let tx=x,ty=y,libre=d<520;
  for(let s=12;libre&&s<d;s+=14)if(hitsObs(c.x+dx/d*s,c.y+dy/d*s,11))libre=false;
  if(!libre){
    const k=cellOf(x,y);
    if(c.campoT<=0||c.destino===undefined||(c.destino!==k&&c.campoT<.25)){flow(x,y,c.campo);c.destino=k;c.campoT=.4}
    [tx,ty]=pasoHacia(c.campo,c.x,c.y,x,y);
  }
  const l=Math.hypot(tx-c.x,ty-c.y);if(l<1)return;
  const st=Math.min(l,vel*dt);c.x+=(tx-c.x)/l*st;c.y+=(ty-c.y)/l*st;c.mov=true;
}
function updateClones(dt){for(const c of [...g.clones])con(c.dueno,()=>updateClon(c,dt))}
function updateClon(c,dt){
  const p=g.p;
  for(const k of ['cd','inv','hurt','swing','suit','campoT','lento'])c[k]=Math.max(0,(c[k]||0)-dt);
  for(const k of ['beam','hielo'])if(c[k]){c[k].t-=dt;if(c[k].t<=0)c[k]=null}
  c.hp-=100/AJUSTES.clonSegundos*dt;c.t=c.hp/100*AJUSTES.clonSegundos; // su vida es su tiempo: baja sola, y cada golpe le saca más
  if(c.hp<=0){chauClon(c,false);return}
  if(c.gancho)como(c,()=>updateGancho(dt));
  c.mov=false;
  // a quién le pega: el más cercano, mejor si lo ve
  let e=null,m=1e9,ve=false;
  for(const z of blancos()){
    if(Math.hypot(z.x-p.x,z.y-p.y)>760)continue;
    const d=Math.hypot(z.x-c.x,z.y-c.y);if(d>700||d>m)continue;
    const v=lineFree(c.x,c.y,z.x,z.y),n=v?d:d+350;if(n<m){m=n;e=z;ve=v}
  }
  const d=e?Math.hypot(e.x-c.x,e.y-c.y):1e9;
  // si lo que tiene en la mano no le sirve ahora, cambia por lo otro que tenga
  const it0=c.bar[c.sel],otros=c.bar.map((k,i)=>i).filter(i=>c.bar[i]&&i!==c.sel),otro=otros.find(i=>!GUARDA.has(c.bar[i]))??otros[0]??-1;
  if(otro>=0&&it0!=='detonador'&&(!it0||GUARDA.has(it0)||it0==='piedra'||it0==='doble'||(it0==='necronomicon'&&!tumbasCerca(c).length)||(e&&ARMAS_CLON[it0]?.sinJefes&&(e.boss||e.parte||e.d.inerte))))c.sel=otro;
  const it=c.bar[c.sel],A=ARMAS_CLON[it],tiene=c.bar.filter(k=>k&&k!=='piedra'&&k!=='doble'&&!GUARDA.has(k)).length;
  // cajas: si está sin arma va a buscar una; si está tranquilo, junta otra de repuesto. No te saca las que tenés al lado
  let caja=null,bd=tiene?420:900;
  if(tiene<2&&!(c.suit>0)&&!(tiene&&d<300))for(const b of g.boxes){
    if(!agarrable(b)||Math.hypot(b.x-p.x,b.y-p.y)<AJUSTES.clonTeDeja)continue;
    const n=Math.hypot(b.x-c.x,b.y-c.y);if(n<bd){bd=n;caja=b}
  }
  if(e){c.mx=e.x;c.my=e.y}else if(caja){c.mx=caja.x;c.my=caja.y}else{c.mx=c.x+Math.cos(p.ang)*100;c.my=c.y+Math.sin(p.ang)*100}
  c.ang=Math.atan2(c.my-c.y,c.mx-c.x);
  const vel=AJUSTES.clonVelocidad*(c.suit>0?1.2:1),lejos=Math.hypot(p.x-c.x,p.y-c.y);
  if(c.gancho?.estado!=='sube'){
    if(caja){
      caminarClon(c,dt,caja.x,caja.y,vel);
      if(Math.hypot(caja.x-c.x,caja.y-c.y)<34&&caja.trampa)despertarCofre(caja);
      else if(Math.hypot(caja.x-c.x,caja.y-c.y)<34){
        g.boxes.splice(g.boxes.indexOf(caja),1);darleAlClon(c,caja.item);(c.deCaja??=new Set()).add(caja.item);
        g.fx.push({k:'poof',x:caja.x,y:caja.y,t:.35,c:'#7dffb0'},{k:'txt',x:c.x,y:c.y-30,t:1,s:ITEMS[caja.item].name,c:'#7dffb0'});sonar('caja',660,.08,'square',.05);
      }
    }else if(lejos>700||!e){if(lejos>95)caminarClon(c,dt,p.x,p.y,vel)}
    else{
      const quiere=c.suit>0||!A?0:A.quieto||0;
      if(!ve||d>Math.max(quiere,e.r+c.r+(DE_CERCA.includes(it)?34:10)))caminarClon(c,dt,e.x,e.y,vel);
      else if(quiere&&d<quiere*.7){ // muy cerca: se aleja, un poco de costado
        const a=Math.atan2(c.y-e.y,c.x-e.x)+c.lado*.6,x=c.x,y=c.y;c.x+=Math.cos(a)*vel*.8*dt;c.y+=Math.sin(a)*vel*.8*dt;c.mov=true;
        pushOut(c,c.r);if(Math.hypot(c.x-x,c.y-y)<vel*dt*.3)c.lado*=-1; // contra una pared: prueba para el otro lado
      }
    }
    pushOut(c,c.r);
  }
  atacarClon(c,dt,e,d,ve);
  if(!(A&&A.chorro===minigun&&e))c.spin=Math.max(0,c.spin-dt*1.5);
  // los zombies que lo tocan y los tiros enemigos lo lastiman
  for(const z of blancos({x:c.x,y:c.y,r:c.r+4,vuelan:false}))if(!inmovil(z))herirClon(c,z.d.dps*dt);
  for(const q of [...g.eproj])if(!q.rebotado&&q.k!=='cohete'&&Math.hypot(q.x-c.x,q.y-c.y)<c.r+q.r){g.eproj.splice(g.eproj.indexOf(q),1);splat(q.x,q.y,q.c,3);herirClon(c,q.dmg)}
  if(c.hp<=0)chauClon(c,true);
}
function herirClon(c,n){if(c.inv>0)return;c.hp-=n;c.hurt=.15}
// El clon que distrae a este zombie: lo persigue si lo tiene cerca y más a mano que a vos
function clonPara(z,d){
  if(!g.clones.length||z.boss||z.parte||z.d.vuela||z.aliado>0||z.d.inerte)return null;
  let m=null,md=Math.min(d,AJUSTES.clonDistrae);
  for(const c of g.clones){const n=Math.hypot(c.x-z.x,c.y-z.y);if(n<md&&lineFree(z.x,z.y,c.x,c.y)){md=n;m=c}}
  return m;
}

function updatePoderes(dt){cadaUno(()=>updatePildora(dt));updateClima(dt);updateClones(dt)}
