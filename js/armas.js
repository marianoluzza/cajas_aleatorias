// Armas y objetos: qué pasa al hacer clic (use) o apretar F (throwIt), y cómo se mueven proyectiles y explosivos.

function consume(i=g.sel){g.bar[i]=null;g.uses[i]=0;g.dirty=true}
function spendUse(i,n=1){
  g.uses[i]-=n;
  if(g.uses[i]<=1e-6){const it=g.bar[i];consume(i);if(it&&ITEMS[it].fin){say(ITEMS[it].fin+' ¡Buscá más cajas!');sonar('gastado',180,.2,'square',.05,.5)}}
  else g.dirty=true;
}

function melee(range,arc,dmg,kb){
  const p=g.p;
  for(const z of [...g.zs]){
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);
    if(d>range+z.r)continue;
    let da=Math.atan2(dy,dx)-p.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    if(Math.abs(da)<=arc/2||d<p.r+z.r)hurtZ(z,dmg,dx/(d||1)*kb,dy/(d||1)*kb,true);
  }
}

// Explosión: daña zombies del radio (y al jugador si es una bomba enemiga), deja cráter y humo
function explode(x,y,rad,dmg,o={}){
  g.fx.push({k:'boom',x,y,r:rad,t:.45});splat(x,y,'#ff9f1c',18);splat(x,y,'#555',10);
  for(let i=0;i<6;i++)g.fx.push({k:'smoke',x:x+R(-rad*.4,rad*.4),y:y+R(-rad*.4,rad*.4),r:R(12,24),t:R(1.2,2.2),m:2.2});
  decal('crater',x,y,rad*.5,AJUSTES.marcasSegundos);
  g.shake=Math.max(g.shake,.35);sonar(o.sonido||'explosion',55,.5,'sawtooth',.12,.3);
  if(o.zombies!==false)for(const z of [...g.zs]){
    const dx=z.x-x,dy=z.y-y,d=Math.hypot(dx,dy);
    if(d<rad+z.r){const f=1-Math.min(1,d/rad)*.5;hurtZ(z,dmg*f,dx/(d||1)*600*f,dy/(d||1)*600*f)}
  }
  if(o.player){const p=g.p,d=Math.hypot(p.x-x,p.y-y);if(d<rad+p.r)damagePlayer(o.player*(1-Math.min(1,d/rad)*.5))}
  for(const m of g.mines)if(!m.boom&&Math.hypot(m.x-x,m.y-y)<rad)m.boom=.12;
}

// Lanzallamas: cono de fuego mientras mantenés el clic (deja hollín en el piso)
function flames(dt){
  const p=g.p;
  for(let n=0;n<3;n++){const a=p.ang+R(-.28,.28),s=R(380,520);g.fx.push({k:'fire',x:p.x+Math.cos(p.ang)*20,y:p.y+Math.sin(p.ang)*20,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.38})}
  for(const z of [...g.zs]){
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);if(d>190+z.r)continue;
    let da=Math.atan2(dy,dx)-p.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    if(Math.abs(da)<.45){z.burn=2;z.flash=.05;quietHurt(z,45*dt)}
  }
  if(Math.random()<dt*10){const t=R(80,180),a=p.ang+R(-.3,.3);decal('hollin',p.x+Math.cos(a)*t,p.y+Math.sin(a)*t,R(12,22),8)}
  g.flameSnd=(g.flameSnd||0)-dt;if(g.flameSnd<=0){g.flameSnd=.09;sonar('fuego',R(90,140),.1,'sawtooth',.03,.6)}
  spendUse(g.sel,dt);
}
// Largo de un rayo hasta la primera pared
function rayLen(max,step){const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang);let L=0;while(L<max&&!hitsObs(p.x+c*L,p.y+s*L,2))L+=step;return L}
function onRay(z,L){const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang),t=Math.max(0,Math.min(L,(z.x-p.x)*c+(z.y-p.y)*s));return Math.hypot(p.x+c*t-z.x,p.y+s*t-z.y)<z.r+6}
// Pistola de energía: rayo que atraviesa a todos los zombies
function laser(){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang),L=rayLen(900,8);
  for(const z of [...g.zs])if(onRay(z,L))hurtZ(z,32,c*200,s*200);
  g.fx.push({k:'beam',x0:p.x+c*18,y0:p.y+s*18,x1:p.x+c*L,y1:p.y+s*L,t:.18});sonar('laser',1400,.15,'sine',.05,.3);
}
// Láser térmico: haz rojo continuo que deja quemaduras que se van apagando
function thermal(dt){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang),L=rayLen(750,6);
  const x1=p.x+c*L,y1=p.y+s*L;
  g.beam={x0:p.x+c*18,y0:p.y+s*18,x1,y1,t:.06};
  for(const z of [...g.zs])if(onRay(z,L)){z.burn=Math.max(z.burn||0,.8);z.flash=.04;quietHurt(z,70*dt)}
  g.burnT=(g.burnT||0)-dt;
  if(g.burnT<=0){
    g.burnT=.035;
    decal('quemadura',x1+R(-5,5),y1+R(-5,5),R(6,11),AJUSTES.quemaduraSegundos);
    const t=R(30,L);decal('quemadura',p.x+c*t+R(-3,3),p.y+s*t+R(-3,3),R(3,6),AJUSTES.quemaduraSegundos*.7);
  }
  g.beamSnd=(g.beamSnd||0)-dt;if(g.beamSnd<=0){g.beamSnd=.08;sonar('termico',R(200,240),.09,'sawtooth',.025)}
  spendUse(g.sel,dt);
}
function shoot(kind,ang,sp,dmg,max){const p=g.p,c=Math.cos(ang),s=Math.sin(ang);g.proj.push({k:kind,x:p.x+c*20,y:p.y+s*20,vx:c*sp,vy:s*sp,go:0,max,rot:ang,dmg,spin:0})}
// Ataque aéreo: marca el lugar, pasa un avión y caen 6 bombas en línea
function airStrike(){
  const p=g.p,x=Math.max(40,Math.min(W-40,g.mx)),y=Math.max(40,Math.min(H-40,g.my)),a=Math.random()*Math.PI*2;
  const sp=760,ux=Math.cos(a),uy=Math.sin(a);
  g.strikes.push({x,y,a,t:1.5,n:0,next:0});
  g.planes.push({x:x-ux*sp*1.75,y:y-uy*sp*1.75,vx:ux*sp,vy:uy*sp,a,t:3.6});
  say('¡Ataque aéreo en camino!');sonar('avion',900,1.2,'sine',.04,.3);sonar('bomba_cae');p.cd=.4;consume();
}

function use(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){
    if(p.suit>0){
      p.cd=.3;p.swing=.18;g.shake=.25;
      g.fx.push({k:'pum',x:p.x+Math.cos(p.ang)*42,y:p.y+Math.sin(p.ang)*42,t:.4});
      melee(50,1.9,999,900);sonar('saitama',70,.25,'square',.08,.4);return;
    }
    p.cd=.4;p.swing=.18;g.fx.push({k:'punch',x:p.x,y:p.y,a:p.ang,t:.15});melee(30,1.4,9,160);sonar('pina',300,.05,'triangle',.05,.5);return;
  }
  if(it==='katana'){p.cd=.32;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});melee(78,2.1,38,260);sonar('katana',900,.09,'sawtooth',.03,.3);spendUse(g.sel);return}
  if(it==='pistola'){p.cd=.28;shoot('bala',p.ang+R(-.03,.03),1150,16,750);sonar('pistola',820,.06,'square',.05,.3);spendUse(g.sel);return}
  if(it==='laser'){p.cd=.4;laser();spendUse(g.sel);return}
  if(it==='escopeta'){p.cd=.8;g.shake=.12;for(let n=0;n<7;n++)shoot('perdigon',p.ang+R(-.3,.3),R(850,1050),10,380);sonar('escopeta',160,.2,'sawtooth',.09,.3);spendUse(g.sel);return}
  if(it==='lanzallamas'||it==='laserrojo')return; // se manejan en updateArmas() mientras mantenés el clic
  if(it==='ataque'){airStrike();return}
  if(it==='zanahoria'){p.cd=.3;p.hp=Math.min(100,p.hp+25);consume();say('¡Ñam! +25 de vida');sonar('comer',520,.12,'triangle',.06,1.6);g.fx.push({k:'txt',x:p.x,y:p.y-24,t:.8,s:'+25',c:'#7dff8a'});return}
  if(it==='doble'){blink();return}
  if(it==='telequinesis'){tkGrab();return}
  if(it==='saitama'){
    p.suit=AJUSTES.saitamaSegundos;p.cd=.3;consume();
    banner('¡Modo Saitama!');say('Con la mano vacía, tus piñas eliminan de un golpe');
    sonar('traje',260,.4,'sawtooth',.06,3);g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#ffd23f'});return;
  }
  throwIt();
}

function throwIt(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){say('No tenés nada en la mano');return}
  if(it==='doble'||it==='saitama'){use();return}
  if(it==='ataque'){airStrike();return}
  if(it==='telequinesis'){if(g.tk)return;consume();say('Soltaste la Telequinesis');return}
  if(['pistola','laser','escopeta','lanzallamas','laserrojo'].includes(it)){consume();say('Soltaste: '+ITEMS[it].name);return}
  p.cd=.35;const a=p.ang,c=Math.cos(a),s=Math.sin(a);
  if(it==='minas'){
    g.mines.push({x:p.x,y:p.y,arm:.9,boom:0});p.cd=.3;sonar('mina',300,.08,'square',.04,.7);
    say('Mina colocada: se activa en un segundo');spendUse(g.sel);return;
  }
  if(it==='granada'){throwNade(p.x,p.y,g.mx,g.my,false);consume();return}
  if(it==='fiat'){
    g.cars.push({x:p.x-c*60,y:p.y-s*60,a,vx:c*950,vy:s*950,t:1.6,hit:new Set()});
    say('¡Ahí va el Fiat!');sonar('fiat',110,.6,'sawtooth',.06,3);
  }else if(it==='piedra'){
    const td=Math.min(480,Math.max(60,Math.hypot(g.mx-p.x,g.my-p.y)));
    g.proj.push({k:'piedra',x:p.x+c*18,y:p.y+s*18,vx:c*720,vy:s*720,go:0,max:td,rot:0});sonar('lanzar',600,.1,'triangle',.05,.6);
  }else{
    const sp=it==='katana'?760:820;
    g.proj.push({k:it,x:p.x+c*18,y:p.y+s*18,vx:c*sp,vy:s*sp,go:0,max:650,rot:0,dmg:it==='katana'?60:22});sonar('lanzar',500,.08,'triangle',.05,.6);
  }
  consume();
}
// Granada (también la usan el Brujo y los zombies evolucionados: enemy=true)
function throwNade(x,y,tx,ty,enemy){
  const a=Math.atan2(ty-y,tx-x),d=Math.min(450,Math.max(60,Math.hypot(tx-x,ty-y))),T=.7;
  g.nades.push({x:x+Math.cos(a)*16,y:y+Math.sin(a)*16,vx:Math.cos(a)*d/T,vy:Math.sin(a)*d/T,fly:T,T,fuse:enemy?1.7:1.5,enemy});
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
  for(const z of g.zs){const d=Math.hypot(z.x-g.mx,z.y-g.my);if(d<bd&&Math.hypot(z.x-p.x,z.y-p.y)<max){bd=d;obj=z;kind='z'}}
  if(!obj){bd=60;for(const b of g.boxes){const d=Math.hypot(b.x-g.mx,b.y-g.my);if(d<bd&&!b.fall&&Math.hypot(b.x-p.x,b.y-p.y)<max){bd=d;obj=b;kind='b'}}}
  p.cd=.2;
  if(!obj){say('Apuntá a un zombie o a una caja (más cerca)');return}
  if(obj.boss){say('¡Es demasiado pesado para levantarlo!');return}
  obj.held=true;
  g.tk={o:obj,kind,slot:g.sel,vx:0,vy:0};
  g.uses[g.sel]--;g.dirty=true;sonar('tk_agarrar',400,.3,'sine',.05,2);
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
  const b=g.boxes.splice(bi,1)[0],it=b.item;
  g.bar[slot]=it;g.uses[slot]=ITEMS[it].usos||1;
  if(!g.bar[g.sel])g.sel=slot;
  g.dirty=true;say('¡Te tocó: '+ITEMS[it].name+'!');if(escena?.cache.audio.exists('caja_0'))sonar('caja');else{snd(660,.08,'square',.05);setTimeout(()=>snd(990,.12,'square',.05),80)}
  g.fx.push({k:'poof',x:b.x,y:b.y,t:.35,c:'#d9a35b'});
}

function updateArmas(dt){
  const p=g.p,enMano=g.bar[g.sel];
  if(g.down&&enMano==='lanzallamas')flames(dt);
  else if(g.down&&enMano==='laserrojo')thermal(dt);
  else if(g.down&&(!enMano||ITEMS[enMano].auto))use();
  if(g.beam){g.beam.t-=dt;if(g.beam.t<=0)g.beam=null}

  // telequinesis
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
  // granadas: vuelan, rebotan en paredes y explotan
  for(const n of [...g.nades]){
    n.fuse-=dt;
    if(n.fly>0){const ox=n.x,oy=n.y;n.x+=n.vx*dt;n.y+=n.vy*dt;n.fly-=dt;if(hitsObs(n.x,n.y,6)||n.x<0||n.y<0||n.x>W||n.y>H){n.x=ox;n.y=oy;n.fly=0}}
    if(n.fuse<=0){g.nades.splice(g.nades.indexOf(n),1);explode(n.x,n.y,n.enemy?100:120,AJUSTES.granadaDanio,n.enemy?{zombies:false,player:28}:{})}
  }
  // minas: se activan y explotan cuando pisa un zombie
  for(const m of [...g.mines]){
    m.arm-=dt;
    if(!m.boom&&m.arm<=0&&g.zs.some(z=>!z.held&&Math.hypot(z.x-m.x,z.y-m.y)<z.r+16))m.boom=.01;
    if(m.boom){m.boom-=dt;if(m.boom<=0){g.mines.splice(g.mines.indexOf(m),1);explode(m.x,m.y,100,AJUSTES.minaDanio)}}
  }
  // ataque aéreo
  for(const s of [...g.strikes]){
    s.t-=dt;if(s.t>0)continue;
    s.next-=dt;
    if(s.next<=0){s.next=.12;const off=(s.n-2.5)*70;explode(s.x+Math.cos(s.a)*off+R(-25,25),s.y+Math.sin(s.a)*off+R(-25,25),95,AJUSTES.ataqueDanio,{sonido:'bomba'});s.n++;if(s.n>=6)g.strikes.splice(g.strikes.indexOf(s),1)}
  }
  for(const pl of [...g.planes]){pl.x+=pl.vx*dt;pl.y+=pl.vy*dt;pl.t-=dt;if(pl.t<=0)g.planes.splice(g.planes.indexOf(pl),1)}

  // proyectiles del jugador
  for(const q of [...g.proj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);if(q.spin!==0)q.rot+=dt*14;
    const wall=hitsObs(q.x,q.y,6)||q.x<0||q.y<0||q.x>W||q.y>H;
    if(q.k==='piedra'){
      if(wall||q.go>=q.max){
        if(wall){q.x-=sx;q.y-=sy}
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        p.x=q.x;p.y=q.y;pushOut(p,p.r);p.inv=.7;
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        sonar('teleport',300,.25,'sine',.07,4);g.proj.splice(g.proj.indexOf(q),1);
      }
      continue;
    }
    let gone=wall||q.go>=q.max;
    if(!gone)for(const z of g.zs)if(Math.hypot(z.x-q.x,z.y-q.y)<z.r+8){const kb=q.spin===0?.12:.4;hurtZ(z,q.dmg,q.vx*kb,q.vy*kb);gone=true;break}
    if(gone){g.proj.splice(g.proj.indexOf(q),1);if(q.k==='zanahoria')splat(q.x,q.y,'#ff8c1a',6);else if(q.spin===0&&wall)splat(q.x-sx,q.y-sy,'#ffe066',3)}
  }
  // auto
  for(const c of [...g.cars]){
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;
    for(const z of [...g.zs])if(!c.hit.has(z)&&Math.hypot(z.x-c.x,z.y-c.y)<z.r+30){c.hit.add(z);hurtZ(z,90,c.vx*.6,c.vy*.6);sonar('atropello',80,.15,'square',.06)}
    if(c.t<=0||c.x<-200||c.y<-200||c.x>W+200||c.y>H+200)g.cars.splice(g.cars.indexOf(c),1);
  }
}
