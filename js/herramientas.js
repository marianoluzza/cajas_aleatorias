// Sopladora, red, hacha medieval, tazer, granada de fragmentación, bate de béisbol y motosierra (también cuando los usa un zombie).
// Se enganchan con especiales.js (usarEspecial, lanzarEspecial, moverEspecial, CHORROS). Lo que pega y dura cada una está en config.js.

/* ---------- sopladora: no lastima, pero los hace chocar ---------- */
function aire(x,y,a,desde){
  for(let i=0;i<2;i++){const b=a+R(-.4,.4),v=R(480,720);g.fx.push({k:'aire',x:x+Math.cos(a)*desde+R(-6,6),y:y+Math.sin(a)*desde+R(-6,6),vx:Math.cos(b)*v,vy:Math.sin(b)*v,t:.4})}
  if(Math.random()<.12){const b=a+R(-.4,.4),v=R(300,600);g.fx.push({k:'p',x:x+Math.cos(a)*(desde+30),y:y+Math.sin(a)*(desde+30),vx:Math.cos(b)*v,vy:Math.sin(b)*v,t:.7,c:['#c98a2b','#a34a1f','#6b8f3a'][Math.random()*3|0]})} // una hojita
}
function chorroAire(dt){
  const p=g.p;aire(p.x,p.y,p.ang,50);
  for(const z of blancos({x:p.x,y:p.y,ang:p.ang,abre:.5,largo:AJUSTES.sopladoraAlcance,cerca:p.r+4,pared:true,brazos:false}))soplar(z,p,dt);
  suenaChorro('sopladora',dt,R(300,380),.08,'sawtooth',.015,.9);spendUse(g.sel,dt);
}
// Lo empuja hacia donde apunta p, más fuerte cuanto más cerca. Ya volando, el golpe lo da chocarEnemigos (enemigos.js).
function soplar(z,p,dt){
  if(z.d.fijo)return;
  const c=Math.cos(p.ang),s=Math.sin(p.ang),f=(1-.5*Math.min(1,Math.hypot(z.x-p.x,z.y-p.y)/AJUSTES.sopladoraAlcance))*(z.d.empuje??1)*Math.min(1.2,15/z.r)*(z.boss?.1:1);
  const recienChoco=z.choqueT>g.reloj,va=z.kx*c+z.ky*s,sube=Math.min((recienChoco?180:AJUSTES.sopladoraFuerza)*Math.min(1,f*1.6)-va,3200*f*dt); // recién estrellado: lo aprieta contra la pared, pero no lo estrella de nuevo enseguida
  if(sube>0){z.kx+=c*sube;z.ky+=s*sube}
  if(z.boss||recienChoco)return;
  if(!(z.fly>0)||!z.hits)z.hits=new Set();
  z.fly=Math.max(z.fly,.35);z.sopladoT=g.reloj+.4;
}
// Dos que vuelan juntos por el mismo soplido no chocan: tiene que haber diferencia de velocidad
const vanJuntos=(a,b)=>a.sopladoT>g.reloj&&Math.hypot(a.kx-b.kx,a.ky-b.ky)<260;

/* ---------- red: los atrapa un rato, sin lastimarlos ---------- */
function tirarRed(){tirarObjeto('red',640,60,420);g.p.cd=.6;spendUse(g.sel)}
function abrirRed(x,y){
  const r=AJUSTES.redRadio;let n=0;
  g.fx.push({k:'red',x,y,r,t:.3});sonar('red',260,.15,'triangle',.05,.5);
  for(const z of blancos({x,y,r,brazos:false})){
    if(!chorroLlega({x,y},z.x,z.y,z.r)||z.d.inerte)continue;
    if(pesado(z)){z.lento=Math.max(z.lento||0,2);say('¡Es demasiado grande para la red! Solo lo frena');continue}
    cortarAtaque(z);z.kx=z.ky=0;z.fly=0;z.red=AJUSTES.redSegundos*R(.9,1.1);n++;
  }
  if(n)say(n>1?`¡Atrapaste ${n}! Aprovechá antes de que se suelten`:'¡Lo atrapaste! Aprovechá antes de que se suelte');
}

/* ---------- hacha y bate ---------- */
const tieneCabeza=z=>!z.boss&&!z.parte&&!z.bajo&&!z.d.inerte&&z.t!=='viscosidad';
function hachazo(){
  const p=g.p;p.cd=.8;p.swing=.3;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18,r:72});
  const L=melee(84,2.4,AJUSTES.hachaDanio,320,z=>{if(!tieneCabeza(z)||Math.random()>=AJUSTES.hachaDecapita)return 0;decapitar(z,p.ang);return 9999});
  g.shake=Math.max(g.shake,.08);if(L.length)sonar('hacha',420,.16,'sawtooth',.04,.3);else sonar('lanzar',500,.08,'triangle',.05,.6);spendUse(g.sel);
}
function decapitar(z,a){
  const b=a+R(-.5,.5),v=R(150,230);
  g.fx.push({k:'cabeza',x:z.x,y:z.y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,t:.9,T:.9,c:z.d.skin,r:z.r*.55},{k:'txt',x:z.x,y:z.y-z.r-20,t:1,s:'¡decapitado!',c:'#ff7070'});sonar('decapita',130,.2,'square',.06,.4);
}
function batazo(){
  const p=g.p;p.cd=.36;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});
  const L=melee(76,2.1,AJUSTES.bateDanio,AJUSTES.bateEmpuje);
  if(L.length){g.shake=Math.max(g.shake,.08);sonar('bate',240,.08,'square',.06,.5)}else sonar('lanzar',500,.08,'triangle',.05,.6);
  spendUse(g.sel);
}

/* ---------- tazer: dos dardos con cable ---------- */
function tirarTazer(){
  const p=g.p;p.cd=.9;shoot('dardo',p.ang,1500,AJUSTES.tazerDanio,AJUSTES.tazerAlcance).dueno=p;
  sonar('tazer',1100,.12,'square',.04,.5);spendUse(g.sel);
}
function electrocutar(q,z){
  const p=q.dueno;g.fx.push({k:'chispa',x0:p.x+Math.cos(p.ang)*20,y0:p.y+Math.sin(p.ang)*20,x1:z.x,y1:z.y,t:.4});
  herir(z,q.dmg,{tag:'electrico'});tocarPiso('electrico',z.x,z.y,12);
  if(g.zs.includes(z)&&!z.boss&&!z.parte&&!z.bajo&&!(z.aliado>0)){cortarAtaque(z);z.aturde=Math.max(z.aturde||0,AJUSTES.tazerAturde)}
}

/* ---------- granada de fragmentación: una explosión chica y un montón de esquirlas ---------- */
function estallarEsquirlas(n){
  const N=n.enemy?AJUSTES.fragmentosZombie:AJUSTES.fragmentos,a0=Math.random()*6.283;
  explode(n.x,n.y,45,AJUSTES.fragmentacionExplosion,{sonido:'fragmentacion',...(n.enemy?{zombies:false,player:8}:{})});
  for(let i=0;i<N;i++){
    const a=a0+(i+R(-.3,.3))/N*6.283,v=R(900,1150),q={k:'esquirla',x:n.x,y:n.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,go:0,max:R(.8,1.1)*AJUSTES.fragmentosAlcance};
    if(n.enemy)g.eproj.push({...q,dmg:7,c:'#e6e9ee',r:3});else g.proj.push({...q,rot:a,dmg:AJUSTES.fragmentoDanio,spin:0});
  }
}

/* ---------- motosierra: corta sin parar, pero se engancha en lo que corta ---------- */
function motosierra(dt){
  const p=g.p,CADA=.1;suenaChorro('motosierra',dt,R(90,130),.09,'sawtooth',.03,.8);
  p.sierraT=Math.max(-CADA,(p.sierraT||0)-dt);
  if(p.sierraT<=0){
    p.sierraT+=CADA;
    const L=melee(AJUSTES.motosierraAlcance,1.3,AJUSTES.motosierraDanio*CADA,0).filter(z=>!z.bajo);
    for(const z of L){splat(z.x,z.y,z.d.chispas||'#4e7a2c',3);if(!z.boss&&!z.parte&&g.zs.includes(z)){cortarAtaque(z);z.aturde=Math.max(z.aturde||0,CADA*1.8)}} // mientras lo cortás no hace nada
    p.cortando=masCercano(L.filter(z=>g.zs.includes(z)),p.x,p.y);
    if(L.length&&!p.esClon){
      if(!(p.enganchado>0)&&!(p.sierraAviso>g.reloj)){p.sierraAviso=g.reloj+12;say('¡La motosierra se enganchó! Soltá el clic para zafar')}
      p.enganchado=CADA*2;g.shake=Math.max(g.shake,.08);
    }
  }
  const z=p.cortando; // te arrastra hacia el que estás cortando
  if(z&&g.zs.includes(z)&&!p.esClon&&!p.aterriza){
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy)||1,st=Math.min(Math.max(0,d-z.r-p.r-8),AJUSTES.motosierraTira*dt);
    p.x+=dx/d*st;p.y+=dy/d*st;if(!(p.jet>0))pushOut(p,p.r);
  }
  spendUse(g.sel,dt);
}

/* ---------- cómo se enganchan ---------- */
Object.assign(CHORROS,{sopladora:chorroAire,motosierra});
const HERRAMIENTAS={red:tirarRed,hacha:hachazo,bate:batazo,tazer:tirarTazer,fragmentacion(){throwNade(g.p.x,g.p.y,g.mx,g.my,false,{frag:true});g.p.cd=.35;consume()}};
function moverHerramienta(q,wall,sx,sy){
  const z=!wall&&blancos({x:q.x,y:q.y,r:8,...(q.k==='dardo'?TODOS:{brazos:false})})[0];
  if(!wall&&!z&&q.go<q.max)return;
  g.proj.splice(g.proj.indexOf(q),1);
  if(q.k==='red')abrirRed(wall?q.x-sx:q.x,wall?q.y-sy:q.y);
  else if(z)electrocutar(q,z);else splat(q.x-sx,q.y-sy,'#8fd8ff',3);
}

/* ---------- el clon ---------- */
Object.assign(ARMAS_CLON,{
  sopladora:{d:170,quieto:120,chorro:chorroAire,sinJefes:true},red:{d:380,quieto:200,sinJefes:true},hacha:{d:74},bate:{d:68},
  tazer:{d:AJUSTES.tazerAlcance-30,quieto:150},fragmentacion:{d:400,quieto:250},motosierra:{d:50,chorro:motosierra}
});

/* ---------- los zombies que las roban ---------- */
Object.assign(USOS_ZOMBIE,{sopladora:4,red:2,hacha:8,tazer:4,fragmentacion:1,bate:12,motosierra:5});
Object.assign(ARMAS_ZOMBIE,{
  sopladora(z,dt,d,p,ve){ // te barre
    if(z.sopla>0){
      z.sopla-=dt;z.aa=girar(z.aa,Math.atan2(p.y-z.y,p.x-z.x),1.8*dt);const c=Math.cos(z.aa),s=Math.sin(z.aa);
      aire(z.x,z.y,z.aa,z.r+8);suenaChorro('sopladora',dt,R(300,380),.08,'sawtooth',.015,.9);
      cadaUno(p=>{if(!p.aterriza&&enConoZ(z,p,200,.5)&&chorroLlega(z,p.x,p.y,p.r)){p.x+=c*330*dt;p.y+=s*330*dt;if(!(p.jet>0))pushOut(p,p.r)}});
      gastarZ(z,dt);if(z.sopla<=0||!z.item){z.sopla=0;z.cd=1.6}
      return{stop:true,ang:z.aa};
    }
    if(ve&&d<180&&z.cd<=0){z.sopla=1.3;z.aa=Math.atan2(p.y-z.y,p.x-z.x)}
    return null;
  },
  red(z,dt,d,p,ve){ // te enreda: vas más lento
    if(ve&&d<400&&z.cd<=0){enemyShot(z,'red',520,0,'#e8dcc0',12,.05,d+60).gira=true;sonar('lanzar',500,.08,'triangle',.05,.6);z.cd=3;gastarZ(z)}
    return null;
  },
  hacha(z,dt,d,p){ // lento, pero pega fuerte
    if(d<z.r+p.r+54&&z.cd<=0){
      g.fx.push({k:'slash',x:z.x,y:z.y,a:Math.atan2(p.y-z.y,p.x-z.x),t:.18,r:72});sonar('hacha',420,.16,'sawtooth',.04,.3);
      damagePlayer(24);z.cd=1.5;gastarZ(z);
    }
    return{speedMul:1.1};
  },
  tazer(z,dt,d,p,ve){ // te da una descarga y te frena un ratito
    if(ve&&d<AJUSTES.tazerAlcance&&z.cd<=0){enemyShot(z,'dardo',900,6,'#ffe066',4,.05,AJUSTES.tazerAlcance+40);sonar('tazer',1100,.12,'square',.04,.5);z.cd=2;gastarZ(z)}
    return null;
  },
  fragmentacion(z,dt,d,p,ve){if(d<420&&z.cd<=0&&ve){throwNade(z.x,z.y,p.x,p.y,true,{frag:true});z.cd=3;gastarZ(z)}return null},
  bate(z,dt,d,p){ // te manda lejos
    if(d<z.r+p.r+46&&z.cd<=0){
      g.fx.push({k:'slash',x:z.x,y:z.y,a:Math.atan2(p.y-z.y,p.x-z.x),t:.18});sonar('bate',240,.08,'square',.06,.5);
      damagePlayer(9);knockPlayer(z.x,z.y,130);z.cd=1.2;gastarZ(z);
    }
    return{speedMul:1.2};
  },
  motosierra(z,dt,d,p){ // te corre con la motosierra; si te alcanza, te engancha
    if(d<300)suenaChorro('motosierra',dt,R(90,130),.09,'sawtooth',.03,.8);
    if(d<z.r+p.r+22&&!(p.inv>0)){damagePlayer(28*dt);p.enganchado=.2;gastarZ(z,dt);if(Math.random()<dt*12)splat(p.x,p.y,'#e63946',3)}
    return{speedMul:1.25};
  }
});
