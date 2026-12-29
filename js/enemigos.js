// Enemigos: oleadas, zombies especiales (lobo, SWAT, evolucionado), jefes y ataques enemigos.

/* ---------- aparición ---------- */
function makeZombie(t,pos,extra){
  const d=ZT[t],hp=d.hp+g.wave*2;
  return{...pos,t,d,hp,max:hp,r:d.r,sp:d.sp*(1+g.wave*.03),kx:0,ky:0,ang:0,flash:0,ph:Math.random()*6,fly:0,held:false,burn:0,cd:R(1,2.5),cd2:0,...extra};
}
function spawnZombie(){
  const ts=Object.keys(ZT).filter(t=>ZT[t].desde<=g.wave&&!ZT[t].refuerzo);
  let tot=0;for(const t of ts)tot+=ZT[t].peso;
  let r=Math.random()*tot,t=ts[0];for(const k of ts){r-=ZT[k].peso;if(r<=0){t=k;break}}
  g.zs.push(makeZombie(t,freeSpot(560,1400,ZT[t].r+4)));
}
function spawnBoss(){
  const n=g.wave/AJUSTES.jefeCada-1,d=JEFES[n%JEFES.length],vuelta=Math.floor(n/JEFES.length);
  const hp=Math.round(d.hp*(1+vuelta*.6)*masGente(AJUSTES.coopJefe)),pos=freeSpot(500,1100,d.r+6);
  const z={...pos,t:'jefe',d,boss:true,hp,max:hp,r:d.r,sp:d.sp,kx:0,ky:0,ang:0,flash:0,ph:0,fly:0,held:false,burn:0,cd:2.5,cd2:4,state:'',st:0};
  g.zs.push(z);g.boss=z;
  banner('¡Jefe: '+d.name+'!');say(d.desc);sonar('jefe',80,1,'sawtooth',.08,.5);g.shake=.4;
}
function nextWave(){
  g.wave++;vuelvenLosCaidos();
  const jefe=g.wave%AJUSTES.jefeCada===0;
  g.toSpawn=Math.round((jefe?2+g.wave:4+g.wave*3)*masGente(AJUSTES.coopZombies)-1e-6);g.spawnT=jefe?2.5:0;
  if(jefe)g.bossPending=true;else banner('Oleada '+g.wave);
  if(!jefe)sonar('oleada',220,.25,'sawtooth',.05,2);
}
const deLaOleada=z=>!(z.aliado>0)&&!z.d.fijo; // los que hay que eliminar para pasar a la siguiente
function updateOleadas(dt){
  if(g.bossPending){g.bossPending=false;spawnBoss()}
  if(g.toSpawn>0){g.spawnT-=dt;if(g.spawnT<=0){spawnZombie();g.toSpawn--;g.spawnT=Math.max(.25,.9-g.wave*.05)/masGente(AJUSTES.coopZombies)}}
  else if(!g.zs.some(deLaOleada)){
    if(g.between===null){g.between=g.wave?3:1.2;if(g.wave){banner('¡Oleada '+g.wave+' superada!');cadaUno(p=>{p.hp=Math.min(100,p.hp+15)})}}
    g.between-=dt;if(g.between<=0){g.between=null;nextWave()}
  }
}

/* ---------- a quién persigue ---------- */
// ¿Está en medio de un ataque? Mientras dura no cambia de jugador.
const atacando=z=>!!(z.rayo||z.fase||z.state||['tk','llama','leap','hipno','gancho','helada','soplo','sopla','tira','apunta','rafaga','derrama','huye'].some(k=>z[k]>0)||
  (z.item==='minigun'&&z.arranque>0)||['avisa','pica','carga','rayo','brazos','asoma'].includes(z.estado));
// El jugador al que persigue cada zombie: el más cercano que vea. No cambia por poca diferencia, así no duda entre dos.
function elegirBlanco(z){
  const L=activos(),b=z.blanco;
  if(L.length<2)return z.blanco=L[0]||g.p;
  if(b&&atacando(z)){if(!b.caido)return b;cortarAtaque(z)}
  let m=null,md=Infinity;
  for(const j of L){
    const d=Math.hypot(j.x-z.x,j.y-z.y)*(j===b?.7:1)+(con(j,()=>noTeVe(z))?1e4:0);
    if(d<md){md=d;m=j}
  }
  return z.blanco=m;
}

/* ---------- a quién le pega ---------- */
// Los enemigos que alcanza algo, en una de tres formas (siempre cuenta el tamaño del enemigo):
//   blancos({x,y,r})                            círculo (sin r: todos)
//   blancos({x,y,ang,abre,largo,cerca,pared})   cono: abre = radianes para cada lado, cerca = a esta distancia pega aunque esté de costado, pared:true = las paredes lo tapan
//   blancos({x0,y0,x1,y1,ancho})                línea
// No incluye a tus aliados, a los que están bajo tierra ni a los agarrados (telequinesis, gancho), salvo que lo pidas con aliados, bajo o agarrados:true.
// Con vuelan:false saltea a los que vuelan (para lo que está en el piso) y con brazos:false a los brazos del gusano.
const TODOS={aliados:true,bajo:true,agarrados:true};
function blancos({x=0,y=0,r=Infinity,ang,abre,largo,cerca=-Infinity,pared=false,x0,y0,x1,y1,ancho=0,aliados=false,bajo=false,agarrados=false,vuelan=true,brazos=true}={}){
  return g.zs.filter(z=>{
    if((!aliados&&z.aliado>0)||(!bajo&&z.bajo)||(!agarrados&&z.held)||(!vuelan&&z.d.vuela)||(!brazos&&z.parte))return false;
    if(x0!==undefined)return tocaLinea(z,{x0,y0,x1,y1},z.r+ancho);
    const dx=z.x-x,dy=z.y-y,d=Math.hypot(dx,dy);
    if(ang===undefined)return d<r+z.r;
    if(d>largo+z.r)return false;
    const da=Math.atan2(dy,dx)-ang;
    return(Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))<=abre||d<cerca+z.r)&&(!pared||chorroLlega({x,y},z.x,z.y,z.r));
  });
}
// ¿Pasa la línea a menos de r del centro de o?
function tocaLinea(o,{x0,y0,x1,y1},r){
  const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((o.x-x0)*dx+(o.y-y0)*dy)/l2)):0;
  return Math.hypot(x0+dx*t-o.x,y0+dy*t-o.y)<r;
}
// El más cercano a (x,y) de una lista, a menos de max
function masCercano(lista,x,y,max=Infinity){let m=null;for(const o of lista){const d=Math.hypot(o.x-x,o.y-y);if(d<max){max=d;m=o}}return m}

/* ---------- qué más hace cada tipo de daño ---------- */
// Al enemigo. antes = previo a lastimarlo (importa si muere: la viscosidad en llamas prende su charco); despues = solo si sigue vivo.
// El fuego además derrite el hielo: ver updateFrio (especiales.js).
const REACCIONES={
  fuego:{antes(z,o){if(o.arde)z.burn=Math.max(z.burn||0,o.arde)}},      // arde = segundos que queda prendido
  espuma:{antes(z,o){z.burn=0;if(o.frena)z.lento=o.frena}},             // frena = segundos que queda lento
  hielo:{despues(z,o){enfriar(z,o.enfria||0)}}                          // enfria = cuánto lo congela (también lo apaga)
};
// Al piso: el fuego, las explosiones y la electricidad prenden el combustible; la espuma apaga. La luz del fuego y de los rayos cierra al Trapezoedro.
// enemy = lo prendió un zombie (ese fuego te quema a vos; el tuyo no). fuerza = cuánto achica la espuma los fuegos de los cohetes.
const PISO={
  fuego:(x,y,r,o)=>{prenderCerca(x,y,r,o.enemy);encandilar(x,y,r)},
  explosion:(x,y,r,o)=>prenderCerca(x,y,r,o.enemy),
  electrico:(x,y,r,o)=>{prenderCerca(x,y,r,o.enemy);encandilar(x,y,r)},
  espuma:(x,y,r,o)=>apagar(x,y,r,o.fuerza)
};
function tocarPiso(tag,x,y,r,o={}){PISO[tag]?.(x,y,r,o)}
// Un chorro toca el piso a varias distancias (pasos), cada vez más ancho, hasta que lo tapa una pared
function chorroAlPiso(tag,de,ang,pasos,ancho,abre,o){
  for(const t of pasos){const x=de.x+Math.cos(ang)*t,y=de.y+Math.sin(ang)*t;if(!chorroLlega(de,x,y))break;tocarPiso(tag,x,y,ancho+t*abre,o)}
}

/* ---------- daño ---------- */
// Todo lo que lastima a un enemigo pasa por acá. tag = tipo de daño (ver 'dano' en ZT, config.js).
// kx, ky = empujón. continuo = daño de a poquito en cada cuadro (fuego, rayos, chorros): sin empujón, sin sonido y sin el tope de los jefes.
// porBrazo = le llega al gusano por uno de sus brazos. arde, frena y enfria: ver REACCIONES. Con daño 0 y continuo solo hace la reacción.
function herir(z,dano,o={}){
  const {tag='impacto',continuo=false,porBrazo=false}=o,reac=REACCIONES[tag];let {kx=0,ky=0}=o;
  if(!g.zs.includes(z))return;
  if(tag==='balistica'&&z.d.alBalazo&&!(z.blupT>g.reloj)){z.blupT=g.reloj+1;g.fx.push({k:'txt',x:z.x,y:z.y-z.r-8,t:.6,s:z.d.alBalazo,c:'#e8b04a'})} // las balas se le hunden
  if(z.aliado>0)return; // a tus aliados hipnotizados no los lastimás
  dano*=z.d.dano?.[tag]??1;
  if(continuo){
    if(z.bajo)return;
    reac?.antes?.(z,o);
    if(z.parte)return; // a los brazos del gusano no los lastima
    z.hp-=dano;if(z.hp<=0)killZ(z);else reac?.despues?.(z,o);
    return;
  }
  if(z.parte){z.flash=.12;splat(z.x,z.y,'#8e4a56',3);sonar('zombie_herido',140,.06,'square',.04,.5);herir(z.parte,dano*z.d.pasa,{tag,porBrazo:true});return} // brazo del gusano
  if(z.bajo&&!porBrazo){ // el gusano bajo tierra: no le hace nada
    splat(z.x,z.y,'#7a5534',2);
    if(!(z.avisoT>0)){z.avisoT=1;g.fx.push({k:'txt',x:z.x,y:z.y-30,t:.8,s:'¡está bajo tierra!',c:'#e0b97a'})}
    return;
  }
  reac?.antes?.(z,o);
  if(z.hielo>0)dano*=AJUSTES.hieloFragil; // congelado se rompe más fácil
  if(z.d.empuje!==undefined&&tag!=='golpe'){kx*=z.d.empuje;ky*=z.d.empuje}
  if(z.boss){dano=Math.min(dano,150);kx*=.15;ky*=.15}
  z.hp-=dano;z.kx+=kx;z.ky+=ky;z.flash=.12;splat(z.x,z.y,z.d.chispas||'#4e7a2c',4);
  if(z.d.mecanico)sonar('golpe_metal',600,.04,'square',.03,.6);else sonar('zombie_herido',140,.06,'square',.04,.5);
  if(z.hp<=0)killZ(z);else reac?.despues?.(z,o);
}
// Los que no se pueden arrastrar ni levantar
const pesado=o=>!!(o.boss||o.d?.fijo);
function killZ(z){
  if(z.presa)soltarPresa(z);
  if(z.hielo>0){splat(z.x,z.y,'#bfefff',22);sonar('hielo_rompe',1500,.2,'triangle',.05,.4)}
  g.zs.splice(g.zs.indexOf(z),1);
  splat(z.x,z.y,z.d.chispas||'#4e7a2c',14);
  if(!z.revivido){g.score+=z.d.pts;g.fx.push({k:'txt',x:z.x,y:z.y-20,t:.8,s:'+'+z.d.pts});recordar(z)} // al que levantaste vos ya lo habías cobrado
  if(z.d.inflamable)morirInflamable(z);
  if(z.d.mecanico){ // el helicóptero o el platillo se viene abajo: cráter y fuego
    decal('crater',z.x,z.y,z.r*1.6,AJUSTES.marcasSegundos);g.fuegos.push({x:z.x,y:z.y,r:80,t:AJUSTES.fuegoSegundos,enemy:true});
    for(let i=0;i<10;i++)g.fx.push({k:'smoke',x:z.x+R(-40,40),y:z.y+R(-40,40),r:R(14,26),t:R(.8,1.4),m:1.4});sonar('bomba',60,.6,'sawtooth',.1,.3);
  }else decal('mancha',z.x,z.y,z.r*1.3,AJUSTES.manchaSegundos);
  if(z.t==='cofre'){g.boxes.push(newBox({x:z.x,y:z.y},z.guarda?{item:z.guarda}:{}));say('¡El cofre soltó lo que tenía adentro!')}
  if(z.item){const pos=hitsObs(z.x,z.y,18)?spotNear(z.x,z.y,120):{x:z.x,y:z.y};if(pos){g.boxes.push(newBox(pos,{item:z.item}));say('¡Soltó la caja que había robado!')}}
  if(z.mochila)for(const it of z.mochila){const pos=spotNear(z.x,z.y,140,40);if(pos)g.boxes.push(newBox(pos,{item:it}))}
  if(z.boss){
    for(const o of [...g.zs])if(o.parte===z)g.zs.splice(g.zs.indexOf(o),1);
    g.boss=null;banner('¡Derrotaste a '+z.d.name+'!');g.shake=.6;
    for(let i=0;i<8;i++)g.fx.push({k:'boom',x:z.x+R(-40,40),y:z.y+R(-40,40),r:R(40,80),t:R(.3,.6)});
    sonar('jefe_derrotado',60,1,'sawtooth',.1,.2);
    for(let i=0;i<3;i++){const pos=spotNear(z.x,z.y,180);if(pos)g.boxes.push(newBox(pos))}
    const pos=spotNear(z.x,z.y,150);if(pos)spawnPowerup(pos);
  }
}
function damagePlayer(amt){
  const p=g.p;if(p.inv>0||amt<=0)return;
  amt-=gastarArmadura(amt);
  p.hp-=amt;p.hurt=.15;
}
// La armadura (chaleco o campo) se come hasta 'amt' de daño; devuelve cuánto absorbió
function gastarArmadura(amt){
  const p=g.p;if(!(p.armor>0))return 0;
  const a=Math.min(p.armor,amt);p.armor-=a;
  if(p.armor<=0){p.armor=0;con(p,()=>say(p.armorTipo==='campo'?'¡Se apagó el campo de fuerza!':'¡Se rompió el chaleco!'));sonar('chaleco_roto',200,.2,'square',.05,.4);p.armorTipo=null}
  return a;
}
function knockPlayer(fromX,fromY,dist){
  const p=g.p,a=Math.atan2(p.y-fromY,p.x-fromX);
  for(let i=0;i<8;i++){p.x+=Math.cos(a)*dist/8;p.y+=Math.sin(a)*dist/8;pushOut(p,p.r)}
}

/* ---------- ataques enemigos ---------- */
function enemyShot(z,kind,sp,dmg,color,r=4,desvio=.06,max=650){
  const p=g.p,a=Math.atan2(p.y-z.y,p.x-z.x)+R(-desvio,desvio);
  const q={k:kind,x:z.x+Math.cos(a)*(z.r+6),y:z.y+Math.sin(a)*(z.r+6),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,go:0,max,c:color,r};
  g.eproj.push(q);return q;
}

/* ---------- zombie evolucionado: usa de verdad el objeto que robó ---------- */
// Cuántos usos le da cada objeto al zombie (si no está acá, usa los mismos que el jugador, o 1)
const USOS_ZOMBIE={hipnosis:2,minigun:60,c4:1,katana:12,granada:3,ataque:1,auto:2,trineo:1,piedra:3,zanahoria:1,banana:1,superheroe:AJUSTES.superheroeSegundos};
function usosZombie(it){return USOS_ZOMBIE[it]??ITEMS[it].usos??1}
function gastarZ(z,n=1){
  z.usos-=n;
  if(z.usos<=1e-6){z.item=null;z.rayo=null;z.llama=0;z.tk=0;z.arranque=0;g.fx.push({k:'txt',x:z.x,y:z.y-24,t:.8,s:'¡se le gastó!',c:'#c9a0ff'})}
}
// Rayo desde el zombie hasta la primera pared, y si el jugador está en ese rayo
function rayoZ(z,a,max){const c=Math.cos(a),s=Math.sin(a);let L=z.r;while(L<max&&!hitsObs(z.x+c*L,z.y+s*L,2))L+=8;return L}
function jugadorEnRayo(z,a,L){const p=g.p,c=Math.cos(a),s=Math.sin(a),t=Math.max(0,Math.min(L,(p.x-z.x)*c+(p.y-z.y)*s));return Math.hypot(z.x+c*t-p.x,z.y+s*t-p.y)<p.r+5}
// Gira el ángulo a hacia b, como mucho v radianes
function girar(a,b,v){let d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+Math.max(-v,Math.min(v,d))}
function saltoZ(z,pos){g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});z.x=pos.x;z.y=pos.y;g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});sonar('teleport',700,.12,'sine',.05,.3)}

// Cada objeto: (zombie, dt, distancia al jugador, jugador, lo ve) → igual que HABILIDADES
const ARMAS_ZOMBIE={
  pistola(z,dt,d,p,ve){
    if(ve&&d<480&&z.cd<=0){enemyShot(z,'bala',720,8,'#ffe066',3);z.cd=.9;sonar('pistola',820,.06,'square',.04,.3);gastarZ(z)}
    return ve&&d<280?{stop:true}:null;
  },
  escopeta(z,dt,d,p,ve){ // se acerca y tira perdigones en abanico
    if(ve&&d<300&&z.cd<=0){for(let i=0;i<5;i++)enemyShot(z,'perdigon',R(600,720),5,'#ffb347',3,.32,360);z.cd=1.8;g.shake=Math.max(g.shake,.08);sonar('escopeta',160,.2,'sawtooth',.07,.3);gastarZ(z)}
    return ve&&d<170?{stop:true}:null;
  },
  laser(z,dt,d,p,ve){ // ráfagas de rayitos de energía
    if(ve&&d<600&&z.cd<=0){
      enemyShot(z,'rayito',850,9,'#5ce1e6',4,.04,900);sonar('laser',1400,.15,'sine',.04,.3);
      z.rafaga=(z.rafaga||0)+1;if(z.rafaga>=3){z.rafaga=0;z.cd=1.6}else z.cd=.22;
      gastarZ(z);
    }
    return ve&&d<320?{stop:true}:null;
  },
  laserrojo(z,dt,d,p,ve){ // rayo rojo de los ojos que te va siguiendo despacio y te empuja
    if(z.rayo){
      z.rayoT-=dt;z.aa=girar(z.aa,Math.atan2(p.y-z.y,p.x-z.x),1.1*dt);
      const L=rayoZ(z,z.aa,750),c=Math.cos(z.aa),s=Math.sin(z.aa);
      z.rayo={x0:z.x+c*8,y0:z.y+s*8,x1:z.x+c*L,y1:z.y+s*L};
      cadaUno(p=>{if(jugadorEnRayo(z,z.aa,L)){damagePlayer(24*dt);p.x+=c*150*dt;p.y+=s*150*dt;pushOut(p,p.r)}});
      if(Math.random()<dt*15)decal('quemadura',z.rayo.x1+R(-5,5),z.rayo.y1+R(-5,5),R(6,10),AJUSTES.quemaduraSegundos);
      z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.08;sonar('termico',R(200,240),.09,'sawtooth',.02)}
      const a=z.aa;if(z.rayoT<=0){z.rayo=null;z.cd=2}
      gastarZ(z,dt);
      return{stop:true,ang:a};
    }
    if(ve&&d<450&&z.cd<=0){z.rayoT=1.4;z.aa=Math.atan2(p.y-z.y,p.x-z.x)+R(-.5,.5);z.rayo={x0:z.x,y0:z.y,x1:z.x,y1:z.y};return{stop:true}}
    return null;
  },
  lanzallamas(z,dt,d,p,ve){ // se acerca y te tira fuego en cono
    if(z.llama>0){
      z.llama-=dt;z.aa=girar(z.aa,Math.atan2(p.y-z.y,p.x-z.x),2*dt);
      for(let n=0;n<2;n++){const a=z.aa+R(-.28,.28),s=R(320,440);g.fx.push({k:'fire',x:z.x+Math.cos(z.aa)*20,y:z.y+Math.sin(z.aa)*20,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.38})}
      cadaUno(p=>{if(enConoZ(z,p,175,.45)&&chorroLlega(z,p.x,p.y,p.r))damagePlayer(24*dt)});
      chorroAlPiso('fuego',z,z.aa,[45,100,150],12,.18,{enemy:true});
      if(Math.random()<dt*8){const t=R(60,160),a=z.aa+R(-.3,.3);decal('hollin',z.x+Math.cos(a)*t,z.y+Math.sin(a)*t,R(12,20),8)}
      z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.09;sonar('fuego',R(90,140),.1,'sawtooth',.025,.6)}
      if(z.llama<=0)z.cd=1.5;
      gastarZ(z,dt);
      return{speedMul:.4};
    }
    if(ve&&d<190&&z.cd<=0){z.llama=1.3;z.aa=Math.atan2(p.y-z.y,p.x-z.x)}
    return null;
  },
  katana(z,dt,d,p){ // corre más rápido y te corta en arco
    if(d<z.r+p.r+50&&z.cd<=0){
      const a=Math.atan2(p.y-z.y,p.x-z.x);
      g.fx.push({k:'slash',x:z.x,y:z.y,a,t:.18});sonar('katana',900,.09,'sawtooth',.03,.3);
      damagePlayer(14);z.cd=.75;gastarZ(z);
    }
    return{speedMul:1.3};
  },
  superheroe(z,dt,d,p){ // durante un rato corre mucho y da piñas que te mandan a volar
    if(d<z.r+p.r+30&&z.cd<=0){
      const a=Math.atan2(p.y-z.y,p.x-z.x);
      g.fx.push({k:'pum',x:z.x+Math.cos(a)*30,y:z.y+Math.sin(a)*30,t:.4});sonar('superheroe',70,.25,'square',.07,.4);
      damagePlayer(22);knockPlayer(z.x,z.y,130);g.shake=.3;z.cd=1.2;
    }
    gastarZ(z,dt);
    return{speedMul:1.45};
  },
  granada(z,dt,d,p,ve){
    if(d<420&&z.cd<=0&&ve){throwNade(z.x,z.y,p.x,p.y,true);z.cd=3;gastarZ(z)}
    return null;
  },
  minas(z,dt,d){ // va dejando minas en el camino
    if(d<450&&z.cd<=0){g.mines.push({x:z.x,y:z.y,arm:1,boom:0,enemy:true});sonar('mina',300,.08,'square',.04,.7);z.cd=2.5;gastarZ(z)}
    return null;
  },
  ataque(z,dt,d,p){ // pide un bombardeo donde estás vos
    if(d<650&&z.cd<=0){
      const a=Math.random()*Math.PI*2,sp=760,ux=Math.cos(a),uy=Math.sin(a);
      g.strikes.push({x:p.x,y:p.y,a,t:1.6,n:0,next:0,enemy:true});
      g.planes.push({x:p.x-ux*sp*1.85,y:p.y-uy*sp*1.85,vx:ux*sp,vy:uy*sp,a,t:3.7});
      say('¡Un zombie pidió un ataque aéreo! ¡Salí de la mira!');sonar('avion',900,1.2,'sine',.04,.3);sonar('bomba_cae');
      z.cd=5;gastarZ(z);
    }
    return null;
  },
  auto(z,dt,d,p,ve,k='auto'){ // te manda el auto (o el trineo) encima
    if(ve&&d<550&&z.cd<=0){
      const a=Math.atan2(p.y-z.y,p.x-z.x),c=Math.cos(a),s=Math.sin(a),tri=k==='trineo';
      g.cars.push({x:z.x-c*60,y:z.y-s*60,a,vx:c*800,vy:s*800,t:1.8,hit:new Set(),enemy:true,k,regalos:tri?AJUSTES.trineoCajas:0,regaloT:.35});
      if(tri){say('¡Un zombie se robó el trineo de Papá Noel! (pero igual deja regalos)');sonar('trineo',1320,.5,'triangle',.05,1.5)}
      else{say('¡Cuidado, un zombie maneja el auto!');sonar('auto',110,.6,'sawtooth',.06,3)}
      z.cd=4;gastarZ(z);
    }
    return null;
  },
  trineo(z,dt,d,p,ve){return ARMAS_ZOMBIE.auto(z,dt,d,p,ve,'trineo')},
  piedra(z,dt,d,p){
    if(z.cd<=0&&d>220){const pos=spotNear(p.x,p.y,180,90);if(pos){saltoZ(z,pos);gastarZ(z)}z.cd=4.5}
    return null;
  },
  doble(z,dt,d,p){ // dos saltos seguidos hacia vos
    if(z.cd<=0&&d>140){const pos=spotNear(p.x,p.y,Math.max(110,d*.45),70);if(pos){saltoZ(z,pos);gastarZ(z)}z.cd=z.usos>0?.6:4}
    return null;
  },
  telequinesis(z,dt,d,p,ve){ // te agarra con la mente y te arrastra hacia él
    if(z.tk>0){
      z.tk-=dt;
      if(d>z.r+p.r+6){const a=Math.atan2(z.y-p.y,z.x-p.x);p.x+=Math.cos(a)*430*dt;p.y+=Math.sin(a)*430*dt;pushOut(p,p.r)}
      if(z.tk<=0){z.cd=3.5;gastarZ(z)}
      return{stop:true};
    }
    if(ve&&d<380&&d>90&&z.cd<=0){z.tk=.6;sonar('tk_agarrar',400,.3,'sine',.05,2);return{stop:true}}
    return null;
  },
  minigun(z,dt,d,p,ve){ // arranca a girar y te tira una lluvia de balas, quieto (arranque es de los cañones; giro es del que se resbala)
    if(z.arranque>0||(ve&&d<500&&z.cd<=0)){
      if(!(z.arranque>0))z.arranque=.001;
      z.arranque+=dt;z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.1;snd(80+Math.min(1,z.arranque*2)*140,.1,'sawtooth',.015)}
      if(z.arranque>.5){z.mgT=(z.mgT||0)-dt;if(z.mgT<=0){z.mgT=.09;enemyShot(z,'bala',800,3,'#ffe066',3,.14,600);sonar('minigun',900,.03,'square',.02,.3);gastarZ(z)}}
      if(z.arranque>2.2){z.arranque=0;z.cd=1.8}
      return{stop:true};
    }
    return null;
  },
  c4(z,dt,d){ // se acerca, deja el C4 y sale corriendo
    if(d<110&&z.cd<=0){g.cargas.push({x:z.x,y:z.y,vx:0,vy:0,vuela:0,t:0,mecha:2.2});say('¡Un zombie dejó un C4! ¡Corré!');sonar('mina',300,.08,'square',.04,.7);gastarZ(z);z.huye=2.5}
    return null;
  },
  lanzacohetes(z,dt,d,p,ve){ // cohetes incendiarios hacia donde estás
    if(ve&&d<600&&d>120&&z.cd<=0){
      const a=Math.atan2(p.y-z.y,p.x-z.x);
      g.eproj.push({k:'cohete',x:z.x+Math.cos(a)*(z.r+8),y:z.y+Math.sin(a)*(z.r+8),vx:Math.cos(a)*450,vy:Math.sin(a)*450,dmg:0,go:0,max:d+20,c:'#ff9f1c',r:6});
      sonar('cohete',200,.3,'sawtooth',.05,.3);z.cd=2.2;gastarZ(z);
    }
    return ve&&d<380?{stop:true}:null;
  },
  hipnosis(z,dt,d,p,ve){ // te hipnotiza: caminás hacia él sin querer
    if(z.hipno>0){
      z.hipno-=dt;
      if(d>z.r+p.r+6){const a=Math.atan2(z.y-p.y,z.x-p.x);p.x+=Math.cos(a)*170*dt;p.y+=Math.sin(a)*170*dt;pushOut(p,p.r)}
      return{stop:true};
    }
    if(ve&&d<400&&d>80&&z.cd<=0){z.hipno=1.3;z.cd=4;con(p,()=>say('¡Un zombie te hipnotizó!'));sonar('hipnosis',300,.5,'sine',.05,2.5);gastarZ(z);return{stop:true}}
    return null;
  },
  botiquin(z){ // cura al zombie más lastimado que tenga cerca (o a él mismo)
    if(z.cd>0)return null;
    let o=null,peor=.7;for(const e of blancos({x:z.x,y:z.y,r:260})){if(!e.parte&&e.hp/e.max<peor){peor=e.hp/e.max;o=e}}
    if(!o)return null;
    o.hp=Math.min(o.max,o.hp+AJUSTES.botiquinVida*2);z.cd=1;gastarZ(z);
    g.fx.push({k:'chispa',x0:z.x,y0:z.y,x1:o.x,y1:o.y,t:.2,c:0x7dff8a},{k:'txt',x:o.x,y:o.y-24,t:.9,s:'¡curado!',c:'#c9a0ff'});sonar('curar',520,.2,'triangle',.05,1.8);return null;
  },
  zanahoria(z){
    z.hp=z.max;g.fx.push({k:'txt',x:z.x,y:z.y-24,t:.8,s:'¡ñam!',c:'#c9a0ff'});sonar('comer',520,.12,'triangle',.05,1.6);gastarZ(z);return null;
  },
  banana(z){ // se la come y tira la cáscara para atrás (¡otro zombie se puede resbalar!)
    ARMAS_ZOMBIE.zanahoria(z);ponerCascara(z.x-Math.cos(z.ang)*40,z.y-Math.sin(z.ang)*40);return null;
  }
};

// Las cajas que un zombie o tu clon pueden agarrar (el crucifijo no es para ellos, y de un cofre que ya se despertó desconfían)
const agarrable=b=>!b.held&&!b.fall&&!b.visto&&!ITEMS[b.item].soloCoop;

// Los brazos del Gusano Gigante: el daño que reciben va al gusano
// alcance = cuánto se estira para agarrarte, golpe = daño del manotazo, pasa = parte del daño que le llega al gusano
const BRAZO_GUSANO={name:'Brazo del gusano',hp:1,sp:0,r:20,dps:0,pts:0,skin:'#c97b84',shirt:'#8e4a56',alcance:130,golpe:10,pasa:.7,terronVel:380,terronDanio:8}; // terrón = lo que tira si estás lejos

// Con qué armas puede arrancar el Súper Evolucionado
const ARMAS_SUPER=['pistola','escopeta','laser','laserrojo','lanzallamas','granada','minigun','lanzacohetes','telequinesis','auto','ataque','katana'];

/* ---------- aliados hipnotizados ---------- */
// Va hacia el enemigo más cercano y se pelea con él (el enemigo le devuelve los golpes). Si no hay, te sigue.
function aliado(z,dt){
  const p=g.p;
  z.aliado-=dt;
  if(z.aliado<=0&&z.revivido){desarmar(z);return null}
  if(z.aliado<=0){z.aliado=0;g.fx.push({k:'txt',x:z.x,y:z.y-24,t:1,s:'¡se despertó!',c:'#ff7ad9'});return null}
  const e=masCercano(blancos({vuelan:false}),z.x,z.y,700);
  if(e){
    const bd=Math.hypot(e.x-z.x,e.y-z.y),a=Math.atan2(e.y-z.y,e.x-z.x);
    if(bd<z.r+e.r+6){
      z.golpeT=(z.golpeT||0)-dt;
      if(z.golpeT<=0){
        z.golpeT=.5;
        herir(e,Math.max(6,z.d.dps*.8),{tag:'golpe',kx:Math.cos(a)*120,ky:Math.sin(a)*120});
        const vuelta=(e.d.dps||0)*.45; // el enemigo le devuelve el golpe
        if(vuelta>0){z.hp-=vuelta;z.flash=.12;if(z.hp<=0){z.aliado=0;killZ(z)}}
      }
      return{stop:true,ang:a};
    }
    return{tx:e.x,ty:e.y};
  }
  return Math.hypot(p.x-z.x,p.y-z.y)>90?{tx:p.x,ty:p.y}:{stop:true};
}

/* ---------- comportamiento de cada tipo ---------- */
// Cada función puede devolver: null (perseguir al jugador), {stop:true}, {vx,vy} (moverse así) o {tx,ty} (ir directo a un punto)
const HABILIDADES={
  lobo(z,dt,d){
    z.cd-=dt;
    if(z.leap>0){z.leap-=dt;return{vx:z.lvx,vy:z.lvy}}
    if(d<170&&z.cd<=0&&lineFree(z.x,z.y,g.p.x,g.p.y)){
      const a=Math.atan2(g.p.y-z.y,g.p.x-z.x);z.leap=.35;z.lvx=Math.cos(a)*480;z.lvy=Math.sin(a)*480;z.cd=2.2;
      sonar('lobo_salto',300,.15,'sawtooth',.04,1.8);return{vx:z.lvx,vy:z.lvy};
    }
    return null;
  },
  evolucionado(z,dt,d){
    const p=g.p;
    if(z.huye>0){z.huye-=dt;const a=Math.atan2(z.y-p.y,z.x-p.x);return{vx:Math.cos(a)*z.sp*1.2,vy:Math.sin(a)*z.sp*1.2}}
    if(!z.item){
      if(z.giveUp>0){z.giveUp-=dt;return null}
      let b=null,bd=650;
      for(const c of g.boxes){if(!agarrable(c))continue;const dd=Math.hypot(c.x-z.x,c.y-z.y);if(dd<bd){bd=dd;b=c}}
      if(!b||bd>d*1.3)return null;
      if(bd<z.r+18&&b.trampa){despertarCofre(b);return{stop:true}} // ¡se quiso robar la equivocada!
      if(bd<z.r+18){
        g.boxes.splice(g.boxes.indexOf(b),1);z.item=b.item;z.usos=usosZombie(z.item);
        g.fx.push({k:'poof',x:b.x,y:b.y,t:.4,c:'#b98cff'});sonar('robo',500,.15,'square',.05,.5);
        say('¡Un zombie evolucionado se robó una caja ('+ITEMS[z.item].name+')!');return null;
      }
      return{tx:b.x,ty:b.y};
    }
    z.cd-=dt;
    const arma=ARMAS_ZOMBIE[z.item];
    if(!arma){z.item=null;return null}
    return arma(z,dt,d,p,d<650&&lineFree(z.x,z.y,p.x,p.y));
  },
  super(z,dt,d){ // usa las armas como el evolucionado, pero junta varias y se trae las cajas con la mente
    const p=g.p,ve=d<650&&lineFree(z.x,z.y,p.x,p.y);
    if(!z.mochila){
      const ks=ARMAS_SUPER.slice();z.mochila=[];
      for(let i=0;i<2;i++)z.mochila.push(ks.splice(Math.floor(Math.random()*ks.length),1)[0]);
      z.cd4=4;
    }
    if(!z.rage&&z.hp<z.max/2){z.rage=true;z.sp*=1.3;banner('¡Al Súper Evolucionado se le hinchó el cerebro!');sonar('super_cerebro',120,.6,'sawtooth',.08,2)}
    // con la mente se trae la caja más cercana (hasta tener 4 cosas)
    const b=z.atrae;
    if(b){
      if(!g.boxes.includes(b)||b.held){z.atrae=null}
      else{
        const a=Math.atan2(z.y-b.y,z.x-b.x),dd=Math.hypot(z.x-b.x,z.y-b.y);
        b.x+=Math.cos(a)*420*dt;b.y+=Math.sin(a)*420*dt;
        if(dd<z.r+20&&b.trampa){despertarCofre(b);z.atrae=null}
        else if(dd<z.r+20){
          g.boxes.splice(g.boxes.indexOf(b),1);z.mochila.push(b.item);z.atrae=null;
          g.fx.push({k:'poof',x:b.x,y:b.y,t:.4,c:'#b98cff'});sonar('robo',500,.15,'square',.05,.5);
          say('¡El Súper Evolucionado se trajo una caja ('+ITEMS[b.item].name+')!');
        }
      }
    }else{
      z.cd4-=dt*(z.rage?1.5:1);
      if(z.cd4<=0&&z.mochila.length+(z.item?1:0)<4){
        let mejor=null,md=800;
        for(const c of g.boxes){if(!agarrable(c))continue;const dd=Math.hypot(c.x-z.x,c.y-z.y);if(dd<md){md=dd;mejor=c}}
        if(mejor){z.atrae=mejor;sonar('tk_agarrar',400,.3,'sine',.05,2)}
        z.cd4=z.rage?3:5;
      }
    }
    if(z.huye>0){z.huye-=dt;const a=Math.atan2(z.y-p.y,z.x-p.x);return{vx:Math.cos(a)*z.sp*1.2,vy:Math.sin(a)*z.sp*1.2}}
    // cuando se le gasta un arma saca la siguiente
    if(!z.item&&z.mochila.length){z.item=z.mochila.shift();z.usos=usosZombie(z.item);z.cd=Math.min(z.cd,.6);g.fx.push({k:'txt',x:z.x,y:z.y-z.r-26,t:1,s:ITEMS[z.item].name+'!',c:'#c9a0ff'})}
    z.cd-=dt*(z.rage?1.4:1);
    const arma=z.item&&ARMAS_ZOMBIE[z.item];
    if(z.item&&!arma)z.item=null;
    return arma?arma(z,dt,d,p,ve):null;
  },
  gusano(z,dt,d){ // bajo tierra → brazos, asomar la cabeza (ácido) o poner huevos
    const p=g.p;
    if(z.estado===undefined){z.estado='bajo';z.st=2.5;z.sale=0;z.cdBrazos=1;z.cdAsoma=5;z.cdHuevos=10;z.avisos=[];z.rastro=0}
    if(!z.rage&&z.hp<z.max/3){z.rage=true;banner('¡El Gusano se puso furioso!');sonar('carga',90,.6,'sawtooth',.08,.4)}
    const ap=z.rage?1.4:1;
    z.cdBrazos-=dt*ap;z.cdAsoma-=dt*ap;z.cdHuevos-=dt;z.avisoT=(z.avisoT||0)-dt;
    // grietas en el piso: cuando se terminan, sale un brazo ahí
    for(const a of [...z.avisos]){
      a.t-=dt;if(a.t>0)continue;
      z.avisos.splice(z.avisos.indexOf(a),1);
      g.zs.push({x:a.x,y:a.y,t:'brazo',d:BRAZO_GUSANO,parte:z,hp:1,max:1,r:BRAZO_GUSANO.r,sp:0,kx:0,ky:0,ang:Math.atan2(p.y-a.y,p.x-a.x),flash:0,ph:0,fly:0,held:false,burn:0,cd:0,cd2:0,vida:z.rage?4.5:5,sale:0});
      decal('tierra',a.x,a.y,30,25);splat(a.x,a.y,'#7a5534',8);sonar('pisoton',45,.3,'sawtooth',.08,.4);g.shake=Math.max(g.shake,.15);
      cadaUno(p=>{if(Math.hypot(p.x-a.x,p.y-a.y)<40+p.r){damagePlayer(15);knockPlayer(a.x,a.y,60)}});
    }
    const haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    if(z.estado==='bajo'||z.estado==='brazos'){
      z.bajo=true;
      if(z.estado==='brazos'){z.st-=dt;if(z.st<=0&&!z.avisos.length&&!g.zs.some(o=>o.parte===z)){z.estado='bajo';z.st=R(1.5,2.5)}return{stop:true}}
      // va hacia vos por debajo de la tierra, removiendo el piso
      const dx=p.x-z.x,dy=p.y-z.y,l=Math.hypot(dx,dy)||1,v=l>110?z.sp*(z.rage?1.3:1):0;
      z.rastro+=v*dt;if(z.rastro>22){z.rastro=0;decal('tierra',z.x+R(-6,6),z.y+R(-6,6),R(18,26),20)}
      z.st-=dt;
      if(z.st<=0){
        const libre=!hitsObs(z.x,z.y,z.r+4),bichos=g.zs.filter(o=>o.t==='gusanito'||o.t==='huevo').length;
        // va alternando: no repite los brazos si puede asomar la cabeza
        const puedeAsomar=libre&&z.cdAsoma<=0&&d<650,puedeHuevos=libre&&z.cdHuevos<=0&&bichos<8;
        if(z.cdBrazos<=0&&d<450&&!(z.ultimo==='brazos'&&(puedeAsomar||puedeHuevos))){
          z.estado='brazos';z.ultimo='brazos';z.st=1.2;z.cdBrazos=8;
          const n=z.rage?3:2; // salen a un costado tuyo, no encima
          const a0=Math.random()*Math.PI*2;
          for(let i=0;i<n;i++){ // repartidos alrededor tuyo
            let pos=null;
            for(let k=0;k<8&&!pos;k++){const a=a0+i*Math.PI*2/n+R(-.4,.4),dd=R(80,135),x=p.x+Math.cos(a)*dd,y=p.y+Math.sin(a)*dd;if(x>30&&y>30&&x<W-30&&y<H-30&&!hitsObs(x,y,22))pos={x,y}}
            pos=pos||spotNear(p.x,p.y,140,70);if(pos)z.avisos.push({x:pos.x,y:pos.y,t:.9+i*.3});
          }
          say('¡El piso se agrieta! ¡Correte!');
          return{stop:true};
        }
        if(puedeHuevos){z.estado='sale';z.sig='huevos';z.cdHuevos=16;z.ultimo='huevos'}
        else if(puedeAsomar){z.estado='sale';z.sig='asoma';z.cdAsoma=8;z.ultimo='asoma'}
        else z.st=.4;
        if(z.estado==='sale'){sonar('pisoton',45,.5,'sawtooth',.1,.4);g.shake=Math.max(g.shake,.3);decal('tierra',z.x,z.y,z.r*1.5,25);splat(z.x,z.y,'#7a5534',14)}
      }
      return{vx:dx/l*v,vy:dy/l*v,ang:Math.atan2(dy,dx)};
    }
    // afuera: se le puede pegar
    z.bajo=false;
    if(z.estado==='sale'){z.sale=Math.min(1,z.sale+dt*2.5);if(z.sale>=1){z.estado=z.sig;z.st=z.sig==='asoma'?3.2:1.8;z.cd=.5;z.puso=false}}
    else if(z.estado==='asoma'){
      z.st-=dt;z.cd-=dt;
      if(z.cd<=0&&lineFree(z.x,z.y,p.x,p.y)){enemyShot(z,'acido',400,10,'#9fd356',8);z.cd=z.rage?.6:.9;sonar('acido',250,.2,'sine',.05,.5)}
      if(z.st<=0)z.estado='entra';
    }else if(z.estado==='huevos'){
      z.st-=dt;
      if(!z.puso&&z.st<1.1){
        z.puso=true;say('¡El Gusano puso huevos! Rompelos antes de que se abran');sonar('gusano_huevos',150,.4,'sawtooth',.05,2);
        for(let i=0;i<3;i++){const pos=spotNear(z.x,z.y,110,z.r+15);if(pos){g.zs.push(makeZombie('huevo',pos,{incuba:R(4,5.5),sp:0,hp:ZT.huevo.hp,max:ZT.huevo.hp}));g.fx.push({k:'poof',x:pos.x,y:pos.y,t:.4,c:'#efe3c2'})}}
      }
      if(z.st<=0)z.estado='entra';
    }else if(z.estado==='entra'){z.sale-=dt*2.5;if(z.sale<=0){z.sale=0;z.estado='bajo';z.bajo=true;z.st=R(2,3)}}
    return{stop:true,ang:haciaVos};
  },
  brazo(z,dt,d){ // brazo del gusano: te sigue, se echa para atrás temblando y se estira de golpe para agarrarte
    const p=g.p,B=BRAZO_GUSANO;
    z.kx=z.ky=0;z.sale=Math.min(1,z.sale+dt*6);z.vida-=dt;
    if(z.vida<=0&&!z.fase||!g.zs.includes(z.parte)){g.zs.splice(g.zs.indexOf(z),1);splat(z.x,z.y,'#7a5534',6);return{stop:true}}
    const haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    if(z.aa===undefined){z.aa=haciaVos;z.ext=0;z.cd=R(.5,.9)}
    if(!z.fase){ // te sigue con la garra
      z.aa=girar(z.aa,haciaVos,2.2*dt);z.ext+=(0-z.ext)*Math.min(1,dt*8);z.cd-=dt;
      if(z.cd<=0&&z.sale>=1){
        if(d<B.alcance+z.r+p.r+60){z.fase='carga';z.ft=z.parte.rage?.4:.55}
        else if(d<620&&lineFree(z.x,z.y,p.x,p.y)){z.fase='tira';z.ft=.5} // estás lejos: te tira un terrón
      }
    }else if(z.fase==='carga'){ // se echa para atrás y tiembla: ¡ahí viene!
      z.ft-=dt;z.ext=-10;if(z.ft>.15)z.aa=girar(z.aa,haciaVos,1.5*dt);
      if(z.ft<=0){z.fase='golpe';z.ft=.18;z.pego=false;sonar('lobo_salto',300,.15,'sawtooth',.04,1.8)}
    }else if(z.fase==='tira'){ // se echa para atrás y tira un terrón de tierra
      z.ft-=dt;z.ext=-8;if(z.ft>.15)z.aa=girar(z.aa,haciaVos,2*dt);
      if(z.ft<=0){
        const c=Math.cos(z.aa),sn=Math.sin(z.aa),L=z.r*1.6;
        g.eproj.push({k:'terron',x:z.x+c*L,y:z.y+sn*L,vx:c*B.terronVel,vy:sn*B.terronVel,dmg:B.terronDanio,go:0,max:700,c:'#7a5534',r:7,libre:z.r});
        sonar('lanzar',300,.1,'square',.04,.5);z.fase='vuelve';z.ft=.3;
      }
    }else if(z.fase==='golpe'){ // se estira de golpe
      z.ft-=dt;z.ext=B.alcance*(1-Math.max(0,z.ft)/.18);
      if(!z.pego)cadaUno(p=>{
        const c=Math.cos(z.aa),sn=Math.sin(z.aa),L=z.r*1.6+z.ext,t=Math.max(0,Math.min(L,(p.x-z.x)*c+(p.y-z.y)*sn));
        if(Math.hypot(z.x+c*t-p.x,z.y+sn*t-p.y)<p.r+12){z.pego=true;damagePlayer(B.golpe);knockPlayer(z.x,z.y,70);g.shake=Math.max(g.shake,.25);sonar('golpe_jugador',90,.08,'square',.04)}
      });
      if(z.ft<=0){z.fase='vuelve';z.ft=.45}
    }else if(z.fase==='vuelve'){ // queda estirado un ratito y vuelve (buen momento para pegarle)
      z.ft-=dt;if(z.ft<.25)z.ext+=(0-z.ext)*Math.min(1,dt*10);
      if(z.ft<=0){z.fase=null;z.cd=z.parte.rage?R(.9,1.3):R(1.4,2)}
    }
    return{stop:true,ang:z.aa};
  },
  huevo(z,dt){ // al rato se abre y salen dos gusanos mutantes
    z.kx=z.ky=0;z.incuba-=dt;
    if(z.incuba<=0){
      g.zs.splice(g.zs.indexOf(z),1);splat(z.x,z.y,'#d4ff8a',10);sonar('acido',250,.2,'sine',.05,.5);
      for(let i=0;i<2;i++){const pos=spotNear(z.x,z.y,30)||{x:z.x,y:z.y};g.zs.push(makeZombie('gusanito',pos,{hp:ZT.gusanito.hp,max:ZT.gusanito.hp}))}
    }
    return{stop:true};
  },
  platillo(z,dt,d){ // flota alrededor tuyo, junta energía, dispara un rayo que te sigue y baja grises
    const p=g.p;
    if(z.estado===undefined){z.estado='vuela';z.vx=z.vy=0;z.cd=2.5;z.cd2=7;z.orb=Math.atan2(z.y-p.y,z.x-p.x);z.sentido=1;z.aa=0}
    if(!z.rage&&z.hp<z.max/3){z.rage=true;banner('¡El platillo está sobrecargado!');sonar('platillo_sobrecarga',120,.6,'sawtooth',.08,2)}
    const ap=z.rage?1.4:1,haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.45;if(d<900)snd(140+Math.sin(performance.now()/300)*30,.45,'sine',.025*(1-d/900))} // zumbido
    let quieto=false;
    if(z.estado==='vuela'){
      z.cd-=dt*ap;z.cd2-=dt*ap;
      if(z.cd<=0&&d<700){z.estado='carga';z.st=z.rage?1.1:1.5;z.aa=haciaVos;sonar('termico',200,1.2,'sine',.03,4)}
      else if(z.cd2<=0&&g.zs.filter(o=>o.t.startsWith('gris')).length<(z.rage?8:6)){z.estado='baja';z.st=1.6;z.bajados=0;say('¡El platillo baja grises!')}
    }else if(z.estado==='carga'){ // junta energía: quieto, apuntando
      quieto=true;z.st-=dt;if(z.st>.6)z.aa=girar(z.aa,haciaVos,2*dt); // los últimos 0,6 s la mira queda trabada
      if(Math.random()<dt*30){const a=Math.random()*7,r=R(50,90);g.fx.push({k:'p',x:z.x+Math.cos(a)*r,y:z.y+Math.sin(a)*r,vx:-Math.cos(a)*r*3,vy:-Math.sin(a)*r*3,t:.3,c:'#5ce1e6'})}
      if(z.st<=0){z.estado='rayo';z.st=z.rage?1.9:1.5}
    }else if(z.estado==='rayo'){ // el rayo te va siguiendo despacio (más lento de lo que corrés)
      quieto=true;z.st-=dt;z.aa=girar(z.aa,haciaVos,(z.rage?.55:.42)*dt);
      const c=Math.cos(z.aa),s=Math.sin(z.aa);let L=z.r+40;while(L<900&&!hitsObs(z.x+c*L,z.y+s*L,2))L+=8;
      z.rayo={x0:z.x+c*z.r*.3,y0:z.y+s*z.r*.3,x1:z.x+c*L,y1:z.y+s*L};z.rayoAncho=18;
      cadaUno(p=>{
        const t=Math.max(0,Math.min(L,(p.x-z.x)*c+(p.y-z.y)*s));
        if(Math.hypot(z.x+c*t-p.x,z.y+s*t-p.y)<p.r+9){damagePlayer(18*dt);p.x+=c*120*dt;p.y+=s*120*dt;pushOut(p,p.r)}
      });
      if(Math.random()<dt*15)decal('quemadura',z.rayo.x1+R(-6,6),z.rayo.y1+R(-6,6),R(8,12),AJUSTES.quemaduraSegundos);
      z.s2=(z.s2||0)-dt;if(z.s2<=0){z.s2=.08;sonar('termico',R(200,240),.09,'sawtooth',.02)}
      if(z.st<=0){z.rayo=null;z.estado='vuela';z.cd=z.rage?3:4.5}
    }else if(z.estado==='baja'){ // haz de luz: aparecen grises abajo
      quieto=true;z.st-=dt;
      if(z.bajados<(z.rage?3:2)&&z.st<1.3-z.bajados*.4){
        const pos=spotNear(z.x,z.y,90,20);
        if(pos){const t=Math.random()<.5?'gris_psiquico':'gris_rayo';g.zs.push(makeZombie(t,pos,{hp:ZT[t].hp,max:ZT[t].hp}));g.fx.push({k:'poof',x:pos.x,y:pos.y,t:.5,c:'#9dffb0'});sonar('teleport',500,.2,'sine',.06,.3)}
        z.bajados++;
      }
      if(z.st<=0){z.estado='vuela';z.cd2=z.rage?9:13}
    }
    // da vueltas alrededor tuyo meneándose
    z.orb+=dt*.45*z.sentido;if(Math.random()<dt*.1)z.sentido*=-1;
    const tx=Math.max(60,Math.min(W-60,p.x+Math.cos(z.orb)*300)),ty=Math.max(60,Math.min(H-60,p.y+Math.sin(z.orb)*300));
    const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,v=quieto?0:Math.min(z.sp*(z.rage?1.3:1),l*2.5),k=Math.min(1,dt*2.5);
    z.vx+=(dx/l*v-z.vx)*k;z.vy+=(dy/l*v-z.vy)*k;
    return{vx:z.vx,vy:z.vy,ang:z.aa};
  },
  gris_psiquico(z,dt,d){ // te agarra con la mente y te arrastra hacia él
    const p=g.p;z.cd-=dt;
    if(z.tk>0){
      z.tk-=dt;
      if(d>z.r+p.r+6){const a=Math.atan2(z.y-p.y,z.x-p.x);p.x+=Math.cos(a)*300*dt;p.y+=Math.sin(a)*300*dt;pushOut(p,p.r)}
      if(z.tk<=0)z.cd=R(3,4.5);
      return{stop:true};
    }
    const ve=d<420&&lineFree(z.x,z.y,p.x,p.y);
    if(ve&&d>90&&z.cd<=0){z.tk=.8;sonar('tk_agarrar',400,.3,'sine',.05,2);return{stop:true}}
    return ve&&d<200?{stop:true}:null;
  },
  gris_rayo(z,dt,d){ // se queda lejos y tira ráfagas de rayitos
    const p=g.p,ve=d<600&&lineFree(z.x,z.y,p.x,p.y);z.cd-=dt;
    if(ve&&z.cd<=0){enemyShot(z,'rayito',700,4,'#5ce1e6',4,.1,800);sonar('laser',1400,.15,'sine',.04,.3);z.rafaga=(z.rafaga||0)+1;if(z.rafaga>=3){z.rafaga=0;z.cd=R(2.6,3.4)}else z.cd=.25}
    if(ve&&d<220){const a=Math.atan2(z.y-p.y,z.x-p.x);return{vx:Math.cos(a)*z.sp*.7,vy:Math.sin(a)*z.sp*.7}} // se aleja
    return ve&&d<380?{stop:true}:null;
  },
  carnicero(z,dt,d){
    const p=g.p;
    if(z.state==='carga'){z.st-=dt;z.flash=Math.floor(z.st*10)%2?.05:0;if(z.st<=0){z.state='embiste';z.st=.9;z.hitP=new Set();const a=Math.atan2(p.y-z.y,p.x-z.x);z.lvx=Math.cos(a)*560;z.lvy=Math.sin(a)*560;sonar('carga',90,.6,'sawtooth',.08,.4)}return{stop:true}}
    if(z.state==='embiste'){
      z.st-=dt;if(z.st<=0)z.state='';
      cadaUno(p=>{if(!z.hitP.has(p)&&Math.hypot(p.x-z.x,p.y-z.y)<z.r+p.r+6){z.hitP.add(p);damagePlayer(25);knockPlayer(z.x,z.y,90);g.shake=.35}});
      return{vx:z.lvx,vy:z.lvy};
    }
    if(z.state==='pisa'){
      z.st-=dt;
      if(z.st<=0){
        z.state='';g.fx.push({k:'onda',x:z.x,y:z.y,r:190,t:.5});decal('crater',z.x,z.y,55,AJUSTES.marcasSegundos);
        g.shake=.45;sonar('pisoton',45,.5,'sawtooth',.12,.4);
        cadaUno(p=>{if(Math.hypot(p.x-z.x,p.y-z.y)<190+p.r){damagePlayer(20);knockPlayer(z.x,z.y,90)}});
      }
      return{stop:true};
    }
    z.cd-=dt;z.cd2-=dt;
    if(z.cd2<=0&&d<220){z.state='pisa';z.st=.6;z.cd2=6;return{stop:true}}
    if(z.cd<=0&&d<600&&lineFree(z.x,z.y,p.x,p.y)){z.state='carga';z.st=.7;z.cd=5;return{stop:true}}
    return null;
  },
  reina(z,dt,d){
    const p=g.p,ve=lineFree(z.x,z.y,p.x,p.y);
    z.cd-=dt;z.cd2-=dt;
    if(z.cd<=0&&d<560&&ve){enemyShot(z,'acido',380,10,'#9fd356',8);z.cd=2;sonar('acido',250,.2,'sine',.05,.5)}
    if(z.cd2<=0){
      for(let i=0;i<3;i++){const pos=spotNear(z.x,z.y,140,50);if(pos){g.zs.push(makeZombie('comun',pos));g.fx.push({k:'poof',x:pos.x,y:pos.y,t:.4,c:'#9fd356'})}}
      z.cd2=8;say('¡La Reina llamó refuerzos!');sonar('refuerzos',150,.4,'sawtooth',.05,2);
    }
    return d<300&&ve?{stop:true}:null;
  },
  brujo(z,dt,d){
    const p=g.p;
    if(!z.rage&&z.hp<z.max/2){z.rage=true;z.sp*=1.5;banner('¡El Brujo se enojó!');sonar('brujo_enojado',120,.6,'sawtooth',.08,2)}
    z.cd-=dt;z.cd2-=dt;
    if(z.cd<=0){
      const pos=spotNear(p.x,p.y,380,200);
      if(pos){g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});z.x=pos.x;z.y=pos.y;g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});sonar('teleport',500,.2,'sine',.06,.3)}
      z.cd=z.rage?2.5:4;
    }
    if(z.cd2<=0&&d<520){throwNade(z.x,z.y,p.x,p.y,true);z.cd2=z.rage?1.6:2.6}
    return null;
  },
  helicoptero(z,dt,d){ // vuela en círculos alrededor tuyo: ametralladora, cohetes y SWAT por la soga
    const p=g.p;
    if(z.vx===undefined){z.vx=z.vy=0;z.mira=z.ang;z.cd3=8;z.sentido=1;z.orb=Math.atan2(z.y-p.y,z.x-p.x)}
    if(!z.rage&&z.hp<z.max/3){z.rage=true;banner('¡El helicóptero está en llamas!');sonar('explosion',90,.4,'sawtooth',.08,.4);g.shake=.3}
    if(z.rage&&Math.random()<dt*12)g.fx.push({k:'smoke',x:z.x-Math.cos(z.mira)*20+R(-8,8),y:z.y-Math.sin(z.mira)*20+R(-8,8),r:R(10,18),t:R(.6,1),m:1});
    if(!heliConArchivo()){z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.13;if(d<1000)snd(55,.06,'square',.05*(1-d/1000))}}
    const apuro=z.rage?1.5:1;
    z.cd-=dt*apuro;z.cd2-=dt*apuro;z.cd3-=dt;
    // a dónde vuela: un punto que gira alrededor tuyo (a veces cambia de sentido)
    z.orb+=dt*.35*z.sentido;if(Math.random()<dt*.08)z.sentido*=-1;
    const quieto=z.baja>0||z.apunta>0||z.rafaga>0; // para quieto mientras apunta, dispara o baja SWAT
    const tx=Math.max(60,Math.min(W-60,p.x+Math.cos(z.orb)*320)),ty=Math.max(60,Math.min(H-60,p.y+Math.sin(z.orb)*320));
    const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,v=quieto?0:Math.min(z.sp*(z.rage?1.25:1),l*2);
    const k=Math.min(1,dt*2);z.vx+=(dx/l*v-z.vx)*k;z.vy+=(dy/l*v-z.vy)*k;
    const haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    // ametralladora en 3 pasos: 1) se queda quieto y apunta con una mira láser que te sigue despacio,
    // 2) el último cuarto de segundo la mira se traba, 3) la ráfaga sale hacia donde quedó trabada (casi no gira).
    // Así te da tiempo de correrte para un costado o meterte detrás de una pared.
    if(z.apunta>0){
      z.apunta-=dt;
      if(z.apunta>.25)z.aa=girar(z.aa,haciaVos,1.4*dt);
      if(z.apunta<=0){z.rafaga=1.2;z.mgT=0}
      z.mira=z.aa;
    }else if(z.rafaga>0){
      z.rafaga-=dt;z.mgT-=dt;z.aa=girar(z.aa,haciaVos,.25*dt);z.mira=z.aa;
      if(z.mgT<=0){
        z.mgT=.1;const a=z.aa+R(-.06,.06),c=Math.cos(a),s=Math.sin(a);
        g.eproj.push({k:'bala',x:z.x+c*(z.r+6),y:z.y+s*(z.r+6),vx:c*780,vy:s*780,dmg:2,go:0,max:700,c:'#ffe066',r:3,libre:z.r+50});
        g.fx.push({k:'fogonazo',x:z.x+c*(z.r+14),y:z.y+s*(z.r+14),a,t:.05});
        sonar('minigun',900,.03,'square',.02,.3);
      }
      if(z.rafaga<=0)z.cd=4.5;
    }else{
      z.mira=girar(z.mira,haciaVos,2.5*dt);
      if(z.cd<=0&&d<620&&!(z.cohetes>0)){
        z.apunta=z.rage?1.1:1.5;z.aa=z.mira;
        if(!z.avisoMira){z.avisoMira=true;con(g.p,()=>say('¡Te está apuntando! Corré para un costado o escondete detrás de una pared'))}
        sonar('mira',1200,.08,'sine',.03,1.2);
      }
    }
    // cohetes: caen desde arriba donde estás (cada uno marca su lugar)
    if(z.cohetes>0){
      z.coT-=dt;
      if(z.coT<=0){
        z.coT=.28;z.cohetes--;
        const x=p.x+R(-110,110),y=p.y+R(-110,110),a=Math.atan2(y-z.y,x-z.x),dd=Math.max(40,Math.hypot(x-z.x,y-z.y));
        g.eproj.push({k:'cohete',x:z.x,y:z.y,vx:Math.cos(a)*420,vy:Math.sin(a)*420,dmg:0,go:0,max:dd,c:'#ff9f1c',r:6,libre:Infinity,tx:x,ty:y});
        sonar('cohete',200,.3,'sawtooth',.05,.3);
      }
    }else if(z.cd2<=0&&d<750&&!(z.rafaga>0)&&!(z.apunta>0)){z.cohetes=z.rage?5:3;z.coT=.2;z.cd2=7}
    // baja zombies SWAT con la soga (si no hay demasiados)
    if(z.baja>0){
      z.baja-=dt;
      if(z.bajados<2&&z.baja<1.2-z.bajados*.7){
        const pos=spotNear(z.x+30,z.y+40,70);
        if(pos){g.zs.push(makeZombie('swat',pos));g.fx.push({k:'poof',x:pos.x,y:pos.y,t:.4,c:'#8fb3ff'})}
        z.bajados++;
      }
    }else if(z.cd3<=0){
      z.cd3=z.rage?11:15;
      if(g.zs.filter(o=>o.t==='swat').length<6){z.baja=1.7;z.bajados=0;say('¡El helicóptero baja zombies SWAT por la soga!');sonar('helicoptero_soga',150,.4,'sawtooth',.05,2)}
    }
    return{vx:z.vx,vy:z.vy,ang:z.mira};
  }
};

// Próximo punto del camino que marca el campo D (ver flow) para ir de (px,py) a (tx,ty) esquivando paredes
function pasoHacia(D,px,py,tx,ty){
  const c=cellOf(px,py),dd=D[c];
  if(dd<=2)return[tx,ty];
  const x=c%GW,y=(c/GW)|0;let bd=dd,bc=-1;
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
    if(!ox&&!oy)continue;const nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
    if(ox&&oy&&(blocked[y*GW+nx]||blocked[ny*GW+x]))continue;
    const n=ny*GW+nx;if(D[n]>=0&&D[n]<bd){bd=D[n];bc=n}
  }
  return bc>=0?[(bc%GW+.5)*CELL,(((bc/GW)|0)+.5)*CELL]:[tx,ty];
}
function updateEnemigos(dt){
  for(const z of [...g.zs])if(z.burn>0){z.burn-=dt;herir(z,10*dt,{tag:'fuego',continuo:true})}
  for(const z of [...g.zs]){
    if(!g.zs.includes(z))continue;
    z.flash=Math.max(0,z.flash-dt);
    if(z.d.fijo){z.x=z.cx??=z.x;z.y=z.cy??=z.y;z.kx=z.ky=0}
    if(z.held)continue;
    if(updateFrio(z,dt))continue; // congelado o mareado
    con(elegirBlanco(z),()=>{g.quien=null;moverEnemigo(z,dt)}); // acá adentro, g.p es el jugador al que persigue (y los avisos son para todos)
  }
  chocarEnemigos(dt);updateTirosEnemigos(dt);
}
function moverEnemigo(z,dt){
  const p=g.p,cinta=AJUSTES.cintaVelocidad;
  const d=Math.hypot(p.x-z.x,p.y-z.y),cebo=ceboPara(z),D=cebo?cebo.campo:p.campo;
  const hab=z.aliado>0?aliado:HABILIDADES[z.boss?z.d.id:z.t];
  let r=cebo?irAlCebo(z,cebo):noTeVe(z)?deambular(z):hab?hab(z,dt,d):null; // si sos invisible, te pierde
  if(!g.zs.includes(z))return;
  if(!cebo&&(!r||(r.speedMul&&r.tx===undefined))){const c=clonPara(z,d);if(c)r={...r,tx:c.x,ty:c.y}} // tu clon lo distrae
  let vx,vy;
  if(r&&r.vx!==undefined){vx=r.vx;vy=r.vy;z.ang=r.ang??Math.atan2(vy,vx)}
  else if(r&&r.stop){vx=vy=0;z.ang=r.ang??Math.atan2(p.y-z.y,p.x-z.x)}
  else{
    let tx=cebo?cebo.x:p.x,ty=cebo?cebo.y:p.y;
    if(r&&r.tx!==undefined){tx=r.tx;ty=r.ty}
    else{
      [tx,ty]=pasoHacia(D,z.x,z.y,tx,ty);
    }
    const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,sp=z.sp*(r&&r.speedMul||1)*(z.fly>0?.2:1);
    vx=dx/l*sp;vy=dy/l*sp;z.ang=Math.atan2(dy,dx);
  }
  const len=lentitud(z);vx*=len;vy*=len; // frío y espuma
  if(!z.d.vuela&&!z.bajo&&!z.parte){ // agua de El Bosque: la laguna frena y el río arrastra
    if(enLaguna(z.x,z.y)){vx*=AJUSTES.lagunaLento;vy*=AJUSTES.lagunaLento}
    const cr=corrienteEn(z.x,z.y);if(cr){vx+=cr.vx;vy+=cr.vy}
  }
  const ox=z.x,oy=z.y;
  z.ph+=dt*Math.hypot(vx,vy)/12;
  z.x+=(vx+z.kx)*dt;z.y+=(vy+z.ky)*dt;
  const bz=!z.d.vuela&&!z.bajo&&!z.parte&&enCinta(z.x,z.y);if(bz)z.x+=bz.dir*cinta*dt;
  const decay=z.fly>0?.35:.02;
  z.kx*=Math.pow(decay,dt);z.ky*=Math.pow(decay,dt);z.fly=Math.max(0,z.fly-dt);
  // si va directo a una caja y se traba contra una pared, se rinde un rato
  if(r&&r.tx!==undefined){pushOut(z,z.r);if(Math.hypot(z.x-ox,z.y-oy)<z.sp*dt*.3){z.stuck=(z.stuck||0)+dt;if(z.stuck>1.2){z.giveUp=5;z.stuck=0}}else z.stuck=0}
}
function chocarEnemigos(dt){
  // separación entre zombies (los jefes casi no se mueven)
  for(let i=0;i<g.zs.length;i++)for(let j=i+1;j<g.zs.length;j++){
    const a=g.zs[i],b=g.zs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>0&&!a.d.vuela&&!b.d.vuela&&!a.bajo&&!b.bajo&&!a.parte&&!b.parte){const o=m-d,wa=a.boss?.1:a.d.fijo?.001:1,wb=b.boss?.1:b.d.fijo?.001:1,fa=wa/(wa+wb),fb=wb/(wa+wb),ux=dx/d,uy=dy/d;a.x-=ux*o*fa;a.y-=uy*o*fa;b.x+=ux*o*fb;b.y+=uy*o*fb}
  }
  // zombies lanzados con telequinesis (o con la sopladora): golpean a otros y se estrellan contra las paredes
  for(const z of [...g.zs]){
    if(z.fly<=0||Math.hypot(z.kx,z.ky)<300)continue;
    for(const o of blancos({x:z.x,y:z.y,r:z.r+4,...TODOS}))if(o!==z&&!z.hits.has(o)&&!vanJuntos(z,o)){z.hits.add(o);herir(o,30,{kx:z.kx*.5,ky:z.ky*.5});herir(z,10)}
  }
  for(const z of [...g.zs]){
    if(z.d.vuela||z.bajo){z.x=Math.max(z.r,Math.min(W-z.r,z.x));z.y=Math.max(z.r,Math.min(H-z.r,z.y));continue} // vuela: no choca paredes ni te pega de cerca
    const ox=z.x,oy=z.y;pushOut(z,z.r);
    if(z.fly>0&&Math.hypot(z.kx,z.ky)>300&&Math.abs(ox-z.x)+Math.abs(oy-z.y)>.5){z.fly=0;z.kx=z.ky=0;z.choqueT=g.reloj+1;g.shake=.15;herir(z,35);continue}
    if(z.held||inmovil(z))continue;
    cadaUno(p=>{
      if(Math.hypot(z.x-p.x,z.y-p.y)<z.r+p.r+3&&p.inv<=0&&!(z.aliado>0)&&!noTeVe(z)){
        damagePlayer(z.d.dps*dt);if(Math.random()<dt*4)sonar('golpe_jugador',90,.08,'square',.04);
      }
    });
  }
}
function updateTirosEnemigos(dt){ // y el ácido
  cadaUno(p=>{p.campoFlash=Math.max(0,(p.campoFlash||0)-dt)});
  const conCampo=activos().filter(p=>p.armor>0&&p.armorTipo==='campo');
  for(const q of [...g.eproj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);
    if(q.vuelve&&!q.rebotado&&q.go>=q.max&&g.zs.includes(q.vuelve)){ // boomerang de un zombie: pega la vuelta
      const z=q.vuelve,l=Math.hypot(z.x-q.x,z.y-q.y)||1,v=Math.hypot(q.vx,q.vy);q.vx=(z.x-q.x)/l*v;q.vy=(z.y-q.y)/l*v;q.go=0;q.max=l;q.vuelve=null;
    }
    if(q.rebotado){ // disparo rebotado por el campo de fuerza: ahora les pega a los zombies
      const zh=blancos({x:q.x,y:q.y,r:q.r,agarrados:true})[0];
      const pared=hitsObs(q.x,q.y,3)||q.x<0||q.y<0||q.x>W||q.y>H;
      if(!zh&&!pared&&q.go<q.max)continue;
      g.eproj.splice(g.eproj.indexOf(q),1);
      if(q.k==='cohete'){explotaCohete(q.x-sx,q.y-sy,false);continue}
      if(q.k==='red'){abrirRed(q.x-sx,q.y-sy);continue}
      if(zh)herir(zh,Math.max(q.dmg,6)*2,{tag:tagTiro(q),kx:q.vx*.1,ky:q.vy*.1});
      splat(q.x-sx,q.y-sy,q.c,4);continue;
    }
    const rebota=conCampo.find(p=>Math.hypot(q.x-p.x,q.y-p.y)<p.r+24);
    if(rebota){ // ¡rebota!
      const p=rebota;
      const a=Math.atan2(-q.vy,-q.vx)+R(-.15,.15),v=Math.hypot(q.vx,q.vy)*1.1;
      q.rebotado=true;q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v;q.x=p.x+Math.cos(a)*(p.r+26);q.y=p.y+Math.sin(a)*(p.r+26);q.go=0;q.max=700;delete q.tx;
      p.campoFlash=.2;sonar('rebote',900,.05,'square',.03,1.5);
      con(p,()=>gastarArmadura(Math.max(q.k==='cohete'?AJUSTES.campoReboteCohete:q.dmg*AJUSTES.campoRebote,AJUSTES.campoReboteMin))); // rebotar también gasta el campo
      continue;
    }
    const wall=(q.go>=(q.libre||0)&&hitsObs(q.x,q.y,3))||q.x<0||q.y<0||q.x>W||q.y>H,hit=activos().find(p=>Math.hypot(q.x-p.x,q.y-p.y)<p.r+q.r); // a quién le pegó
    if(!hit&&!wall&&q.go<q.max)continue;
    g.eproj.splice(g.eproj.indexOf(q),1);
    if(hit)con(hit,p=>{damagePlayer(q.dmg);if(q.k==='balon')knockPlayer(p.x-q.vx,p.y-q.vy,45);if(q.k==='baba')p.lento=1.3;if(q.k==='red')p.lento=2.5;if(q.k==='dardo')p.lento=1.2});
    if(q.k==='baba'){const x=wall?q.x-sx:q.x,y=wall?q.y-sy:q.y;derramar(x,y,15);splat(x,y,q.c,7);continue}
    if(q.k==='cohete'){explotaCohete(wall?q.x-sx:q.x,wall?q.y-sy:q.y,true);continue}
    if(q.k==='acido'){const x=wall?q.x-sx:q.x,y=wall?q.y-sy:q.y;decal('acido',x,y,R(34,44),AJUSTES.acidoSegundos);splat(x,y,'#9fd356',8)}
    else splat(q.x-sx,q.y-sy,q.c,3);
  }
  // charcos de ácido queman si los pisás
  for(const d of g.decals)if(d.k==='acido')cadaUno(p=>{if(Math.hypot(d.x-p.x,d.y-p.y)<d.r){damagePlayer(15*dt);if(!conArchivo('acido_siseo')&&Math.random()<dt*3)snd(300,.05,'sine',.03,.5)}});
}
