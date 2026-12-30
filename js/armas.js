// Armas y objetos: qué pasa al hacer clic (use) o apretar F (throwIt), y cómo se mueven proyectiles y explosivos.

function consume(i=g.sel){g.bar[i]=null;g.uses[i]=0;g.dirty=true}
function spendUse(i,n=1){
  g.uses[i]-=n;
  if(g.uses[i]<=1e-6){const it=g.bar[i];consume(i);if(it&&ITEMS[it].fin){say(ITEMS[it].fin+' ¡Buscá más cajas!');sonar('gastado',180,.2,'square',.05,.5)}}
  else g.dirty=true;
}

// Golpe en arco. extra(z) = daño de más para ese zombie (el hacha que decapita). Devuelve a quiénes les pegó.
function melee(range,arc,dmg,kb,extra){
  const p=g.p,L=[];
  if(p.efectos?.gigantismo>0){range*=AJUSTES.gigantismoAlcance;dmg*=AJUSTES.gigantismoDanio;kb*=1.4;g.shake=Math.max(g.shake,.15)}
  for(const z of blancos({x:p.x,y:p.y,ang:p.ang,abre:arc/2,largo:range,cerca:p.r,bajo:true,agarrados:true})){
    if(!z.d.vuela&&!chorroLlega(p,z.x,z.y,z.r))continue; // las paredes frenan el golpe, salvo a los que vuelan por arriba
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);
    L.push(z);herir(z,dmg+(extra?.(z)||0),{tag:'golpe',kx:dx/(d||1)*kb,ky:dy/(d||1)*kb});
  }
  return L;
}

// Explosión: daña zombies del radio (y al jugador si es una bomba enemiga), deja cráter y humo
function explode(x,y,rad,dmg,o={}){
  g.fx.push({k:'boom',x,y,r:rad,t:.45});splat(x,y,'#ff9f1c',18);splat(x,y,'#555',10);
  for(let i=0;i<6;i++)g.fx.push({k:'smoke',x:x+R(-rad*.4,rad*.4),y:y+R(-rad*.4,rad*.4),r:R(12,24),t:R(1.2,2.2),m:2.2});
  decal('crater',x,y,rad*.5,AJUSTES.marcasSegundos);
  g.shake=Math.max(g.shake,.35);sonar(o.sonido||'explosion',55,.5,'sawtooth',.12,.3);
  if(o.zombies!==false)for(const z of blancos({x,y,r:rad,bajo:true,agarrados:true})){ // las explosiones atraviesan paredes
    const dx=z.x-x,dy=z.y-y,d=Math.hypot(dx,dy),f=1-Math.min(1,d/rad)*.5;
    herir(z,dmg*f,{tag:'explosion',kx:dx/(d||1)*600*f,ky:dy/(d||1)*600*f});
  }
  if(o.player)cadaUno(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<rad+p.r)damagePlayer(o.player*(1-Math.min(1,d/rad)*.5))});
  for(const m of g.mines)if(!m.boom&&Math.hypot(m.x-x,m.y-y)<rad)m.boom=.12;
  tocarPiso('explosion',x,y,rad*.8,{enemy:o.zombies===false}); // el combustible derramado se prende
}

// ¿El chorro (fuego o espuma) o el golpe que sale de 'o' llega a (x,y), o hay una pared en el medio? r = tamaño del blanco: alcanza con que asome un costado
function chorroLlega(o,x,y,r=0){
  if(hitsObs(o.x,o.y,2)||lineFree(o.x,o.y,x,y))return true; // volando arriba de algo pasa por encima
  if(!r)return false;
  const a=Math.atan2(y-o.y,x-o.x)+Math.PI/2,c=Math.cos(a)*r*.7,s=Math.sin(a)*r*.7;
  return lineFree(o.x,o.y,x+c,y+s)||lineFree(o.x,o.y,x-c,y-s);
}
// Lanzallamas: cono de fuego mientras mantenés el clic (deja hollín en el piso)
function flames(dt){
  const p=g.p;
  for(let n=0;n<3;n++){const a=p.ang+R(-.28,.28),s=R(380,520);g.fx.push({k:'fire',x:p.x+Math.cos(p.ang)*20,y:p.y+Math.sin(p.ang)*20,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.38})}
  for(const z of blancos({x:p.x,y:p.y,ang:p.ang,abre:.45,largo:190,pared:true,agarrados:true})){z.flash=.05;herir(z,45*dt,{tag:'fuego',continuo:true,arde:2})}
  chorroAlPiso('fuego',p,p.ang,[45,100,155],12,.18);
  if(Math.random()<dt*10){const t=R(80,180),a=p.ang+R(-.3,.3),x=p.x+Math.cos(a)*t,y=p.y+Math.sin(a)*t;if(chorroLlega(p,x,y))decal('hollin',x,y,R(12,22),8)}
  g.flameSnd=(g.flameSnd||0)-dt;if(g.flameSnd<=0){g.flameSnd=.09;sonar('fuego',R(90,140),.1,'sawtooth',.03,.6)}
  spendUse(g.sel,dt);
}
// Largo de un rayo hasta la primera pared
function rayLen(max,step){const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang);let L=0;while(L<max&&hitsObs(p.x+c*L,p.y+s*L,2))L+=step;while(L<max&&!hitsObs(p.x+c*L,p.y+s*L,2))L+=step;return L} // con el jetpack arriba de algo, el rayo sale por encima
// Pistola de energía: rayitos cortos que atraviesan a los zombies y siguen hasta una pared
function laser(){
  const b=shoot('rayito',g.p.ang+R(-.02,.02),1300,30,1100);b.pierce=new Set();
  sonar('laser',1400,.15,'sine',.05,.3);
}
// Visor láser: rayo rojo que sale de los ojos, golpea y empuja a todos los zombies en línea
function thermal(dt){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang),L=rayLen(750,6);
  const x1=p.x+c*L,y1=p.y+s*L,rayo={x0:p.x,y0:p.y,x1,y1};
  g.beam={x0:p.x+c*8,y0:p.y+s*8,x1,y1,t:.06};
  for(const z of blancos({...rayo,ancho:6,agarrados:true})){z.flash=.04;z.kx=c*260;z.ky=s*260;herir(z,60*dt,{tag:'energia',continuo:true})}
  for(const q of g.charcos)if(tocaLinea(q,rayo,q.r+6))prender(q); // es energía, pero el visor quema: también prende el combustible
  g.burnT=(g.burnT||0)-dt;
  if(g.burnT<=0){g.burnT=.06;decal('quemadura',x1+R(-5,5),y1+R(-5,5),R(6,11),AJUSTES.quemaduraSegundos)}
  g.beamSnd=(g.beamSnd||0)-dt;if(g.beamSnd<=0){g.beamSnd=.08;sonar('termico',R(200,240),.09,'sawtooth',.025)}
  spendUse(g.sel,dt);
}
// Minigun: los cañones tardan en arrancar a girar; cuando giran a full tira ~25 balas por segundo
function minigun(dt){
  const p=g.p;
  g.spin=Math.min(1,g.spin+dt*2);
  g.giroSnd=(g.giroSnd||0)-dt;if(g.giroSnd<=0){g.giroSnd=.1;snd(80+g.spin*140,.1,'sawtooth',.02)}
  if(g.spin<.5)return;
  g.mgT=(g.mgT||0)-dt;
  while(g.mgT<=0&&g.bar[g.sel]==='minigun'){
    g.mgT+=1/(10+g.spin*16);
    shoot('bala',p.ang+R(-.09,.09),1300,9,700);
    const a=p.ang+Math.PI/2+R(-.3,.3),s=R(60,140);
    g.fx.push({k:'p',x:p.x+Math.cos(p.ang+.9)*12,y:p.y+Math.sin(p.ang+.9)*12,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5,c:'#d4a017'}); // casquillo
    g.fx.push({k:'fogonazo',x:p.x+Math.cos(p.ang)*34,y:p.y+Math.sin(p.ang)*34,a:p.ang,t:.05});
    g.shake=Math.max(g.shake,.06);sonar('minigun',900,.03,'square',.025,.3);
    spendUse(g.sel);
  }
}
// C4: lo dejás (clic) o lo tirás (F); en la barra se cambia por el detonador
function ponerC4(tirar){
  const p=g.p,slot=g.sel;let x=p.x,y=p.y,vx=0,vy=0;
  if(tirar){const a=p.ang,d=Math.min(380,Math.hypot(g.mx-p.x,g.my-p.y));vx=Math.cos(a)*d/.45;vy=Math.sin(a)*d/.45}
  const c={x,y,vx,vy,vuela:tirar?.45:0,t:0};g.cargas.push(c);
  g.bar[slot]='detonador';g.uses[slot]=0;g.det[slot]=c;g.dirty=true;p.cd=.4;
  sonar(tirar?'lanzar':'mina',300,.08,'square',.04,.7);
  say('C4 colocado. ¡Alejate y apretá el detonador!');
}
function detonar(){
  const c=g.det[g.sel];consume();g.det[g.sel]=null;g.p.cd=.3;
  snd(1200,.05,'square',.04);
  if(!c||!g.cargas.includes(c)){say('El C4 ya no está');return}
  g.cargas.splice(g.cargas.indexOf(c),1);
  explode(c.x,c.y,AJUSTES.c4Radio,AJUSTES.c4Danio,{player:35,sonido:'bomba'});
  g.shake=.6;for(let i=0;i<5;i++)g.fx.push({k:'boom',x:c.x+R(-60,60),y:c.y+R(-60,60),r:R(50,90),t:R(.3,.55)});
}
// Lanzacohetes Flashazo: cohete incendiario que vuela hasta el mouse
function cohete(){
  const p=g.p,d=Math.max(80,Math.hypot(g.mx-p.x,g.my-p.y)),q=shoot('cohete',p.ang+R(-.03,.03),500,AJUSTES.coheteDanio,d);
  q.acel=true;g.shake=Math.max(g.shake,.15);
  for(let i=0;i<4;i++)g.fx.push({k:'smoke',x:p.x-Math.cos(p.ang)*20+R(-8,8),y:p.y-Math.sin(p.ang)*20+R(-8,8),r:R(8,14),t:R(.5,.9),m:.9}); // el chorro de atrás
  sonar('cohete',200,.3,'sawtooth',.05,.3);
}
// Explosión incendiaria: explota y deja el piso en llamas (de un zombie: te lastima a vos y no a ellos)
function explotaCohete(x,y,enemy){
  explode(x,y,90,enemy?0:AJUSTES.coheteDanio,enemy?{zombies:false,player:20}:{});
  if(!enemy)for(const z of blancos({x,y,r:110,agarrados:true}))herir(z,0,{tag:'fuego',continuo:true,arde:3});
  g.fuegos.push({x,y,r:75,t:AJUSTES.fuegoSegundos,enemy});
  for(let i=0;i<5;i++)decal('hollin',x+R(-50,50),y+R(-50,50),R(14,26),12);
}
// Tipo de daño de un proyectil: las balas, los perdigones y las esquirlas son balística; lo demás (objetos tirados, disparos rebotados) pega como impacto
const tagTiro=q=>q.k==='bala'||q.k==='perdigon'||q.k==='esquirla'?'balistica':'impacto';
function shoot(kind,ang,sp,dmg,max){const p=g.p,c=Math.cos(ang),s=Math.sin(ang),q={k:kind,x:p.x+c*20,y:p.y+s*20,vx:c*sp,vy:s*sp,go:0,max,rot:ang,dmg,spin:0,alto:hitsObs(p.x,p.y,2)};g.proj.push(q);return q}
// Ataque aéreo: marca el lugar, pasa un avión y caen 6 bombas en línea
function airStrike(){
  const p=g.p,x=Math.max(40,Math.min(W-40,g.mx)),y=Math.max(40,Math.min(H-40,g.my)),a=Math.random()*Math.PI*2;
  const sp=760,ux=Math.cos(a),uy=Math.sin(a);
  g.strikes.push({x,y,a,t:1.5,n:0,next:0});
  g.planes.push({x:x-ux*sp*1.75,y:y-uy*sp*1.75,vx:ux*sp,vy:uy*sp,a,t:3.6});
  say('¡Ataque aéreo en camino!');sonar('avion',900,1.2,'sine',.04,.3);sonar('bomba_cae');p.cd=.4;consume();
}

// Botiquín: cura al que le digas (vos con clic, el compañero lastimado más cercano con F)
function curar(j){
  if(!j||j.hp>=100){say(cuantosJuegan>1&&!j?'Acercate a un compañero lastimado':'Ya tenés toda la vida');return}
  g.p.cd=.3;consume();sanar(j,AJUSTES.botiquinVida); // curas.js
  sonar('curar',520,.2,'triangle',.06,1.8);say(j===g.p?'Te curaste':'¡Lo curaste!');
}
const cercaTuyo=lista=>masCercano(lista.filter(j=>j!==g.p),g.p.x,g.p.y,AJUSTES.ayudarAlcance);
// Crucifijo: levanta al compañero caído que tengas al lado
function usarCrucifijo(){
  const j=cercaTuyo(g.jugadores.filter(j=>j.caido&&!j.ausente));
  if(!j){say('Usalo al lado de un compañero caído. Si caés vos, te levanta solo');return}
  consume();g.p.cd=.3;revivir(j,AJUSTES.crucifijoVida);sonar('revivir',520,.5,'sine',.07,2);say('¡Lo levantaste!');
}

function use(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){
    if(p.suit>0){
      p.cd=.3;p.swing=.18;g.shake=.25;
      g.fx.push({k:'pum',x:p.x+Math.cos(p.ang)*42,y:p.y+Math.sin(p.ang)*42,t:.4});
      melee(50,1.9,999,900);sonar('superheroe',70,.25,'square',.08,.4);return;
    }
    p.cd=.4;p.swing=.18;g.fx.push({k:'punch',x:p.x,y:p.y,a:p.ang,t:.15});melee(30,1.4,9,160);sonar('pina',300,.05,'triangle',.05,.5);return;
  }
  if(it==='katana'){p.cd=.32;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});melee(78,2.1,38,260);sonar('katana',900,.09,'sawtooth',.03,.3);spendUse(g.sel);return}
  if(it==='pistola'){p.cd=.28;shoot('bala',p.ang+R(-.03,.03),1150,16,750);sonar('pistola',820,.06,'square',.05,.3);spendUse(g.sel);return}
  if(it==='laser'){p.cd=.3;laser();spendUse(g.sel);return}
  if(it==='escopeta'){p.cd=.8;g.shake=.12;for(let n=0;n<7;n++)shoot('perdigon',p.ang+R(-.3,.3),R(850,1050),10,380);sonar('escopeta',160,.2,'sawtooth',.09,.3);spendUse(g.sel);return}
  if(it==='lanzallamas'||it==='laserrojo'||it==='minigun')return; // se manejan en updateArmas() mientras mantenés el clic
  if(usarEspecial(it))return; // especiales.js
  if(it==='c4'){ponerC4(false);return}
  if(it==='detonador'){detonar();return}
  if(it==='lanzacohetes'){p.cd=.45;cohete();spendUse(g.sel);return}
  if(it==='ataque'){airStrike();return}
  if(usarCura(it))return; // curas.js
  const {comida:vida,queda,resto}=ITEMS[it];
  if(vida){
    p.cd=.3;p.hp=Math.min(100,p.hp+vida);
    if(queda){g.bar[g.sel]=queda;g.uses[g.sel]=1;g.dirty=true}else consume();
    if(it==='whisky'&&!p.esClon)p.borracho=AJUSTES.whiskySegundos;
    say((it==='whisky'?'¡Glup! +':'¡Ñam! +')+vida+' de vida'+(queda?'. '+resto+': tirala con clic o F':''));sonar('comer',520,.12,'triangle',.06,1.6);g.fx.push({k:'txt',x:p.x,y:p.y-24,t:.8,s:'+'+vida,c:'#7dff8a'});return;
  }
  if(it==='botiquin'){curar(p);return}
  if(it==='crucifijo'){usarCrucifijo();return}
  if(it==='cascara'){tirarCascara();return}
  if(it==='doble'){blink();return}
  if(it==='telequinesis'){tkGrab();return}
  if(it==='hipnosis'){hipnotizar();return}
  if(it==='superheroe'){
    p.suit=AJUSTES.superheroeSegundos;p.cd=.3;consume();
    if(!p.esClon)banner('¡Modo superhéroe!');say('Con la mano vacía, tus piñas eliminan de un golpe');
    sonar('traje',260,.4,'sawtooth',.06,3);g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#ffd23f'});return;
  }
  throwIt();
}

// Daño de lo que tirás con F (lo demás, 22)
const DANIO_TIRADO={katana:60,guitarra:60,hacha:95,bate:50,whisky:AJUSTES.botellaDanio,botella:AJUSTES.botellaDanio};
function throwIt(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){say('No tenés nada en la mano');return}
  if(it==='doble'||it==='superheroe'||it==='detonador'||it==='crucifijo'){use();return}
  if(it==='botiquin'&&(cuantosJuegan>1||p.esClon)){curar(cercaTuyo(activos().filter(j=>j.hp<100)));return}
  if(lanzarEspecial(it))return;
  if(it==='c4'){ponerC4(true);return}
  if(it==='cascara'){tirarCascara();return}
  if(it==='minigun'||it==='lanzacohetes'){consume();say('Soltaste: '+ITEMS[it].name);return}
  if(it==='ataque'){airStrike();return}
  if(it==='telequinesis'){if(g.tk)return;consume();say('Soltaste la Telequinesis');return}
  if(['pistola','laser','escopeta','lanzallamas','laserrojo','botiquin','suero','analgesicos','sopladora','motosierra','tazer'].includes(it)){consume();say('Soltaste: '+ITEMS[it].name);return}
  p.cd=.35;const a=p.ang,c=Math.cos(a),s=Math.sin(a);
  if(it==='minas'){
    g.mines.push({x:p.x,y:p.y,arm:.9,boom:0});p.cd=.3;sonar('mina',300,.08,'square',.04,.7);
    say('Mina colocada: se activa en un segundo');spendUse(g.sel);return;
  }
  if(it==='granada'){throwNade(p.x,p.y,g.mx,g.my,false);consume();return}
  if(it==='auto'||it==='trineo'){
    g.cars.push({x:p.x-c*60,y:p.y-s*60,a,vx:c*950,vy:s*950,t:1.6,hit:new Set(),k:it,regalos:it==='trineo'?AJUSTES.trineoCajas:0,regaloT:.35});
    if(it==='trineo'){say('¡Jo, jo, jo! ¡Ahí va el trineo!');sonar('trineo',1320,.5,'triangle',.05,1.5)}else{say('¡Ahí va el auto!');sonar('auto',110,.6,'sawtooth',.06,3)}
  }else if(it==='piedra'){
    const td=Math.min(480,Math.max(60,Math.hypot(g.mx-p.x,g.my-p.y)));
    g.proj.push({k:'piedra',x:p.x+c*18,y:p.y+s*18,vx:c*720,vy:s*720,go:0,max:td,rot:0,alto:hitsObs(p.x,p.y,2),dueno:p});sonar('lanzar',600,.1,'triangle',.05,.6);
  }else{
    const sp=it==='katana'?760:820;
    g.proj.push({k:it,x:p.x+c*18,y:p.y+s*18,vx:c*sp,vy:s*sp,go:0,max:650,rot:0,dmg:DANIO_TIRADO[it]||22,alto:hitsObs(p.x,p.y,2)});sonar('lanzar',500,.08,'triangle',.05,.6);
  }
  if(it==='guitarra')sonar('guitarra',165,.45,'sawtooth',.06);
  consume();
}
// Cáscara de banana: vuela hasta donde apuntás (no muy lejos) y queda en el piso
function tirarCascara(){
  const p=g.p,a=p.ang,c=Math.cos(a),s=Math.sin(a),td=Math.min(320,Math.max(40,Math.hypot(g.mx-p.x,g.my-p.y)));
  g.proj.push({k:'cascara',x:p.x+c*18,y:p.y+s*18,vx:c*620,vy:s*620,go:0,max:td,rot:0,alto:hitsObs(p.x,p.y,2)});
  p.cd=.35;consume();sonar('lanzar',500,.08,'triangle',.05,.6);
}
function ponerCascara(x,y){
  const pos=hitsObs(x,y,10)?lugarLibreCerca(x,y,10):{x,y};
  g.cascaras.push({x:pos.x,y:pos.y,t:AJUSTES.cascaraSegundos,a:Math.random()*6.28});
}
// El zombie que pisa una cáscara sale patinando (como cuando lo tirás con la telequinesis) y se lastima
function updateCascaras(dt){
  for(const z of g.zs)if(z.giro>0)z.giro-=dt;
  for(const c of [...g.cascaras]){
    c.t-=dt;if(c.t<=0){g.cascaras.splice(g.cascaras.indexOf(c),1);continue}
    const z=blancos({x:c.x,y:c.y,r:10,vuelan:false,brazos:false,aliados:true}).find(z=>!(z.fly>0));
    if(!z)continue;
    g.cascaras.splice(g.cascaras.indexOf(c),1);
    herir(z,AJUSTES.cascaraDanio);if(!g.zs.includes(z))continue;
    const E=AJUSTES.cascaraEmpuje*(z.boss?.6:1);
    z.fly=.8;z.hits=new Set();z.kx=Math.cos(z.ang)*E;z.ky=Math.sin(z.ang)*E;z.giro=.8;
    g.fx.push({k:'txt',x:z.x,y:z.y-28,t:.9,s:'¡zas!',c:'#ffe066'});sonar('resbalon',700,.25,'sine',.05,.3);
  }
}
// Granada (también la usan el Brujo y los zombies evolucionados: enemy=true). extra: {frag:true} es la de fragmentación
function throwNade(x,y,tx,ty,enemy,extra){
  const a=Math.atan2(ty-y,tx-x),d=Math.min(450,Math.max(60,Math.hypot(tx-x,ty-y))),T=.7;
  g.nades.push({x:x+Math.cos(a)*16,y:y+Math.sin(a)*16,vx:Math.cos(a)*d/T,vy:Math.sin(a)*d/T,fly:T,T,fuse:enemy?1.7:1.5,enemy,...extra});
  sonar('lanzar',500,.08,'triangle',.05,.6);
}

// Doble Teleport: salto instantáneo hacia el mouse (atraviesa paredes si del otro lado hay lugar)
function blink(){
  const p=g.p,dx=g.mx-p.x,dy=g.my-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  let k=Math.min(AJUSTES.dobleAlcance,d),tx=p.x+ux*k,ty=p.y+uy*k;
  while(k>0&&(hitsObs(tx,ty,p.r)||tx<p.r||ty<p.r||tx>W-p.r||ty>H-p.r)){k-=8;tx=p.x+ux*k;ty=p.y+uy*k}
  if(k<=0){tx=p.x;ty=p.y}
  g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#5ce1e6'},{k:'trail',x0:p.x,y0:p.y,x1:tx,y1:ty,t:.25});
  p.x=tx;p.y=ty;pushOut(p,p.r);p.inv=.45;p.cd=.12;
  g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#5ce1e6'});sonar('teleport',700,.12,'sine',.06,.3);
  const quedan=g.uses[g.sel]-1;spendUse(g.sel);
  if(quedan>0)say('¡Te queda 1 teleport más!');
}

// Telequinesis: agarrar un zombie o una caja con el mouse y lanzarlo al soltar
function tkGrab(){
  const p=g.p,max=AJUSTES.telequinesisAlcance;let obj=null,bd=80,kind='';
  const libre=o=>!(o.held&&g.jugadores.length>1)&&!loAgarro(o); // lo que ya agarró otro jugador o un Trapezoedro no
  for(const z of g.zs.filter(libre)){const d=Math.hypot(z.x-g.mx,z.y-g.my);if(d<bd&&Math.hypot(z.x-p.x,z.y-p.y)<max){bd=d;obj=z;kind='z'}}
  if(!obj){bd=60;for(const b of g.boxes.filter(libre)){const d=Math.hypot(b.x-g.mx,b.y-g.my);if(d<bd&&!b.fall&&Math.hypot(b.x-p.x,b.y-p.y)<max){bd=d;obj=b;kind='b'}}}
  p.cd=.2;
  if(!obj){say('Apuntá a un zombie o a una caja (más cerca)');return}
  if(pesado(obj)||obj.parte){say('¡Es demasiado pesado para levantarlo!');return}
  obj.held=true;
  g.tk={o:obj,kind,slot:g.sel,vx:0,vy:0};
  g.uses[g.sel]--;g.dirty=true;sonar('tk_agarrar',400,.3,'sine',.05,2);
}
// Hipnosis: el zombie más cercano al mouse pasa a pelear de tu lado un rato
function hipnotizar(){
  const p=g.p,max=AJUSTES.hipnosisAlcance;z=masCercano(blancos({bajo:true,agarrados:true}).filter(o=>Math.hypot(o.x-p.x,o.y-p.y)<max),g.mx,g.my,90);
  p.cd=.2;
  if(!z){say('Apuntá a un zombie (más cerca)');return}
  if(z.boss||z.parte){say('¡Es demasiado poderoso para hipnotizarlo!');return}
  if(z.d.inerte){say(z.t==='huevo'?'Los huevos no se pueden hipnotizar':'¡Tiene demasiados ojos para hipnotizarlo!');return}
  cortarAtaque(z);z.aliado=AJUSTES.hipnosisSegundos;z.giro=0;z.hielo=0;z.frio=0;z.lento=0;z.red=0;
  g.fx.push({k:'hipno',x0:p.x,y0:p.y,x1:z.x,y1:z.y,t:.5});g.fx.push({k:'poof',x:z.x,y:z.y,t:.5,c:'#ff7ad9'});
  sonar('hipnosis',300,.5,'sine',.05,2.5);say('¡'+z.d.name+' ahora pelea de tu lado!');
  p.cd=.5;spendUse(g.sel);
}
function tkRelease(){
  const t=g.tk;if(!t)return;g.tk=null;
  const o=t.o,sp=Math.hypot(t.vx,t.vy),k=sp>1400?1400/sp:1;
  o.held=false;
  if(t.kind==='z'){o.kx=t.vx*k;o.ky=t.vy*k;o.fly=.8;o.hits=new Set()}
  else{o.vx=t.vx*k;o.vy=t.vy*k}
  if(g.uses[t.slot]<=0&&g.bar[t.slot]==='telequinesis')consume(t.slot);
  sonar('tk_soltar',250,.15,'triangle',.05,.5);
}

function pickUp(){
  const p=g.p;let bi=-1,bd=60;
  g.boxes.forEach((b,i)=>{const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<bd&&!b.fall&&!b.held){bd=d;bi=i}});
  if(bi<0){say('Acercate a una caja');return}
  const slot=g.bar.indexOf(null);
  if(slot<0){say('¡Barra llena! Usá o lanzá (F) algo');sonar('barra_llena',150,.15,'square',.04);return}
  if(g.boxes[bi].trampa){despertarCofre(g.boxes[bi]);return}
  const b=g.boxes.splice(bi,1)[0],it=b.item;
  g.bar[slot]=it;g.uses[slot]=ITEMS[it].usos||1;
  if(!g.bar[g.sel])g.sel=slot;
  g.dirty=true;say('¡Te tocó: '+ITEMS[it].name+'!');if(escena?.cache.audio.exists('caja_0'))sonar('caja');else{snd(660,.08,'square',.05);setTimeout(()=>snd(990,.12,'square',.05),80)}
  g.fx.push({k:'poof',x:b.x,y:b.y,t:.35,c:'#d9a35b'});
}

// Lo que tiene en la mano cada jugador mientras mantiene el clic
function usarMano(dt){
  const enMano=g.bar[g.sel];
  if(g.down&&enMano==='lanzallamas')flames(dt);
  else if(g.down&&enMano==='laserrojo')thermal(dt);
  else if(g.down&&enMano==='minigun')minigun(dt);
  else if(g.down&&CHORROS[enMano])CHORROS[enMano](dt);
  else if(g.down&&(!enMano||ITEMS[enMano].auto))use();
  if(!(g.down&&enMano==='minigun')){g.spin=Math.max(0,g.spin-dt*1.5);g.mgT=0}
}
function updateArmas(dt){
  cadaUno(()=>usarMano(dt));
  updateCascaras(dt);updateEspeciales(dt);
  // C4: si lo tiraste vuela un ratito; la lucecita titila
  for(const c of g.cargas){
    c.t+=dt;
    if(c.vuela>0){const ox=c.x,oy=c.y;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vuela-=dt;if(hitsObs(c.x,c.y,8)||c.x<0||c.y<0||c.x>W||c.y>H){c.x=ox;c.y=oy;c.vuela=0}}
    if(c.mecha!==undefined){ // C4 de un zombie: explota solo
      c.mecha-=dt;c.bip=(c.bip||0)-dt;if(c.bip<=0){c.bip=Math.max(.08,c.mecha/6);snd(1500,.04,'square',.03)}
      if(c.mecha<=0){g.cargas.splice(g.cargas.indexOf(c),1);explode(c.x,c.y,AJUSTES.c4Radio*.8,0,{zombies:false,player:35,sonido:'bomba'});g.shake=.5}
    }
  }
  // fuego que dejan los cohetes
  for(const f of [...g.fuegos]){
    f.t-=dt;if(f.t<=0){g.fuegos.splice(g.fuegos.indexOf(f),1);continue}
    if(Math.random()<dt*14){const a=Math.random()*7,r=Math.sqrt(Math.random())*f.r;g.fx.push({k:'fire',x:f.x+Math.cos(a)*r,y:f.y+Math.sin(a)*r,vx:R(-20,20),vy:R(-60,-20),t:.38})}
    tocarPiso('fuego',f.x,f.y,f.r*.8,{enemy:f.enemy});
    if(!f.enemy)for(const z of blancos({x:f.x,y:f.y,r:f.r,agarrados:true}))herir(z,0,{tag:'fuego',continuo:true,arde:1.5});
    if(f.enemy)cadaUno(p=>{if(Math.hypot(p.x-f.x,p.y-f.y)<f.r+p.r)damagePlayer(12*dt)});
  }
  cadaUno(p=>{
    if(p.beam){p.beam.t-=dt;if(p.beam.t<=0)p.beam=null}
    updateTelequinesis(dt);
  });
  updateExplosivos(dt);updateProyectiles(dt);updateAutos(dt);
}
function updateTelequinesis(dt){
  const p=g.p;
  if(g.tk){
    const t=g.tk,o=t.o;
    const gone=t.kind==='z'?!g.zs.includes(o):!g.boxes.includes(o);
    if(gone){g.tk=null;if(g.uses[t.slot]<=0&&g.bar[t.slot]==='telequinesis')consume(t.slot)}
    else if(!g.down||g.sel!==t.slot)tkRelease();
    else{
      let tx=g.mx,ty=g.my;const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),max=AJUSTES.telequinesisAlcance;
      if(d>max){tx=p.x+dx/d*max;ty=p.y+dy/d*max}
      const ox=o.x,oy=o.y,f=Math.min(1,dt*10);
      o.x+=(tx-o.x)*f;o.y+=(ty-o.y)*f;pushOut(o,o.r||18);
      t.vx=t.vx*.6+(o.x-ox)/dt*.4;t.vy=t.vy*.6+(o.y-oy)/dt*.4;
    }
  }
}
function updateExplosivos(dt){
  // granadas: vuelan, rebotan en paredes y explotan
  for(const n of [...g.nades]){
    n.fuse-=dt;
    if(n.fly>0){const ox=n.x,oy=n.y;n.x+=n.vx*dt;n.y+=n.vy*dt;n.fly-=dt;if(hitsObs(n.x,n.y,6)||n.x<0||n.y<0||n.x>W||n.y>H){n.x=ox;n.y=oy;n.fly=0}}
    if(n.fuse<=0){g.nades.splice(g.nades.indexOf(n),1);if(n.frag)estallarEsquirlas(n);else explode(n.x,n.y,n.enemy?100:120,AJUSTES.granadaDanio,n.enemy?{zombies:false,player:28}:{})}
  }
  // minas: se activan y explotan cuando pisa un zombie
  for(const m of [...g.mines]){
    m.arm-=dt;
    // las minas de un zombie evolucionado explotan cuando las pisás vos
    const pisa=m.enemy?activos().some(p=>Math.hypot(p.x-m.x,p.y-m.y)<p.r+16):blancos({x:m.x,y:m.y,r:16,vuelan:false}).length>0;
    if(!m.boom&&m.arm<=0&&pisa)m.boom=.01;
    if(m.boom){m.boom-=dt;if(m.boom<=0){g.mines.splice(g.mines.indexOf(m),1);explode(m.x,m.y,100,AJUSTES.minaDanio,m.enemy?{zombies:false,player:28}:{})}}
  }
  // ataque aéreo
  for(const s of [...g.strikes]){
    s.t-=dt;if(s.t>0)continue;
    s.next-=dt;
    if(s.next<=0){s.next=.12;const off=(s.n-2.5)*70;explode(s.x+Math.cos(s.a)*off+R(-25,25),s.y+Math.sin(s.a)*off+R(-25,25),95,AJUSTES.ataqueDanio,s.enemy?{sonido:'bomba',zombies:false,player:22}:{sonido:'bomba'});s.n++;if(s.n>=6)g.strikes.splice(g.strikes.indexOf(s),1)}
  }
  for(const pl of [...g.planes]){pl.x+=pl.vx*dt;pl.y+=pl.vy*dt;pl.t-=dt;if(pl.t<=0)g.planes.splice(g.planes.indexOf(pl),1)}
}
function updateProyectiles(dt){ // los de los jugadores
  for(const q of [...g.proj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);if(q.spin!==0)q.rot+=dt*14;
    if(q.alto&&!hitsObs(q.x,q.y,6))q.alto=false; // tirado desde el jetpack arriba de algo: pasa por encima hasta salir
    const wall=(!q.alto&&hitsObs(q.x,q.y,6))||q.x<0||q.y<0||q.x>W||q.y>H;
    if(moverEspecial(q,wall,sx,sy,dt))continue;
    if(q.k==='cascara'){if(wall||q.go>=q.max){if(wall){q.x-=sx;q.y-=sy}ponerCascara(q.x,q.y);g.proj.splice(g.proj.indexOf(q),1)}continue}
    if(q.k==='piedra'){
      if(wall||q.go>=q.max){
        if(wall){q.x-=sx;q.y-=sy}
        const p=q.dueno||g.p;if(p.caido){g.proj.splice(g.proj.indexOf(q),1);continue} // cayó antes que la piedra
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        p.x=q.x;p.y=q.y;pushOut(p,p.r);p.inv=.7;
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        sonar('teleport',300,.25,'sine',.07,4);g.proj.splice(g.proj.indexOf(q),1);
      }
      continue;
    }
    let gone=wall||q.go>=q.max;
    if(q.k==='cohete'){ // acelera, deja humo y explota al llegar, al chocar o al tocar un zombie
      const v=Math.hypot(q.vx,q.vy),nv=Math.min(1100,v+1600*dt);q.vx*=nv/v;q.vy*=nv/v;
      if(Math.random()<dt*40)g.fx.push({k:'smoke',x:q.x-q.vx*.03,y:q.y-q.vy*.03,r:R(5,9),t:R(.4,.7),m:.7});
      if(!gone&&blancos({x:q.x,y:q.y,r:8,...TODOS}).length)gone=true;
      if(gone){g.proj.splice(g.proj.indexOf(q),1);explotaCohete(wall?q.x-sx:q.x,wall?q.y-sy:q.y,false)}
      continue;
    }
    if(q.pierce){ // rayito de energía: le pega una vez a cada zombie y sigue de largo
      for(const z of blancos({x:q.x,y:q.y,r:8,...TODOS}))if(!q.pierce.has(z)){q.pierce.add(z);herir(z,q.dmg,{tag:'energia',kx:q.vx*.15,ky:q.vy*.15});splat(q.x,q.y,'#5ce1e6',3)}
      if(gone){g.proj.splice(g.proj.indexOf(q),1);if(wall)splat(q.x-sx,q.y-sy,'#5ce1e6',4)}
      continue;
    }
    const z=!gone&&blancos({x:q.x,y:q.y,r:8,...TODOS})[0]; // tus aliados también frenan los tiros, pero no los lastiman
    if(z){const kb=q.spin===0?.12:.4;herir(z,q.dmg,{tag:tagTiro(q),kx:q.vx*kb,ky:q.vy*kb});gone=true}
    if(gone){g.proj.splice(g.proj.indexOf(q),1);if(q.k==='zanahoria')splat(q.x,q.y,'#ff8c1a',6);else if(q.k==='banana')splat(q.x,q.y,'#ffe066',6);else if(q.k==='botella'||q.k==='whisky')romperBotella(q);else if(q.spin===0&&wall)splat(q.x-sx,q.y-sy,'#ffe066',3)}
  }
}
function updateAutos(dt){
  for(const c of [...g.cars]){
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;
    if(c.enemy)cadaUno(p=>{ // Auto de un zombie: te atropella a vos
      if(!c.hit.has(p)&&Math.hypot(p.x-c.x,p.y-c.y)<p.r+30){c.hit.add(p);damagePlayer(30);knockPlayer(c.x-c.vx,c.y-c.vy,110);g.shake=.3;sonar('atropello',80,.15,'square',.06)}
    });else for(const z of blancos({x:c.x,y:c.y,r:30,...TODOS}))if(!c.hit.has(z)){c.hit.add(z);herir(z,90,{kx:c.vx*.6,ky:c.vy*.6});sonar('atropello',80,.15,'square',.06)}
    if(c.regalos>0){ // el trineo va dejando cajas de regalo (donde haya lugar)
      c.regaloT-=dt;
      if(c.regaloT<=0){
        if(c.x>40&&c.y>40&&c.x<W-40&&c.y<H-40&&!hitsObs(c.x,c.y,22)){g.boxes.push(newBox({x:c.x,y:c.y},{fall:.5}));c.regalos--;c.regaloT=.4}
        else c.regaloT=.05;
      }
    }
    if(c.t<=0||c.x<-200||c.y<-200||c.x>W+200||c.y>H+200)g.cars.splice(g.cars.indexOf(c),1);
  }
}
