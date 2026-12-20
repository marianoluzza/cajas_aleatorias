// Enemigos: oleadas, zombies especiales (lobo, SWAT, evolucionado), jefes y ataques enemigos.

/* ---------- aparición ---------- */
function makeZombie(t,pos,extra){
  const d=ZT[t],hp=d.hp+g.wave*2;
  return{...pos,t,d,hp,max:hp,r:d.r,sp:d.sp*(1+g.wave*.03),kx:0,ky:0,ang:0,flash:0,ph:Math.random()*6,fly:0,held:false,burn:0,cd:R(1,2.5),cd2:0,...extra};
}
function spawnZombie(){
  const ts=Object.keys(ZT).filter(t=>ZT[t].desde<=g.wave);
  let tot=0;for(const t of ts)tot+=ZT[t].peso;
  let r=Math.random()*tot,t=ts[0];for(const k of ts){r-=ZT[k].peso;if(r<=0){t=k;break}}
  g.zs.push(makeZombie(t,freeSpot(560,1400,ZT[t].r+4)));
}
function spawnBoss(){
  const n=g.wave/AJUSTES.jefeCada-1,d=JEFES[n%JEFES.length],vuelta=Math.floor(n/JEFES.length);
  const hp=Math.round(d.hp*(1+vuelta*.6)),pos=freeSpot(500,1100,d.r+6);
  const z={...pos,t:'jefe',d,boss:true,hp,max:hp,r:d.r,sp:d.sp,kx:0,ky:0,ang:0,flash:0,ph:0,fly:0,held:false,burn:0,cd:2.5,cd2:4,state:'',st:0};
  g.zs.push(z);g.boss=z;
  banner('¡Jefe: '+d.name+'!');say(d.desc);sonar('jefe',80,1,'sawtooth',.08,.5);g.shake=.4;
}
function nextWave(){
  g.wave++;
  const jefe=g.wave%AJUSTES.jefeCada===0;
  g.toSpawn=jefe?Math.round(2+g.wave):4+g.wave*3;g.spawnT=jefe?2.5:0;
  if(jefe)g.bossPending=true;else banner('Oleada '+g.wave);
  if(!jefe)sonar('oleada',220,.25,'sawtooth',.05,2);
}
function updateOleadas(dt){
  const p=g.p;
  if(g.bossPending){g.bossPending=false;spawnBoss()}
  if(g.toSpawn>0){g.spawnT-=dt;if(g.spawnT<=0){spawnZombie();g.toSpawn--;g.spawnT=Math.max(.25,.9-g.wave*.05)}}
  else if(!g.zs.length){
    if(g.between===null){g.between=g.wave?3:1.2;if(g.wave){banner('¡Oleada '+g.wave+' superada!');p.hp=Math.min(100,p.hp+15)}}
    g.between-=dt;if(g.between<=0){g.between=null;nextWave()}
  }
}

/* ---------- daño ---------- */
// melee=true para golpes cuerpo a cuerpo (el SWAT solo resiste lo que no es cuerpo a cuerpo)
function hurtZ(z,amt,kx,ky,melee=false){
  if(!g.zs.includes(z))return;
  if(z.d.blindado&&!melee){amt*=z.d.blindado;kx*=.3;ky*=.3}
  if(z.boss){amt=Math.min(amt,150);kx*=.15;ky*=.15}
  z.hp-=amt;z.kx+=kx;z.ky+=ky;z.flash=.12;splat(z.x,z.y,'#4e7a2c',4);sonar('zombie_herido',140,.06,'square',.04,.5);
  if(z.hp<=0)killZ(z);
}
function quietHurt(z,amt){if(!g.zs.includes(z))return;if(z.d.blindado)amt*=z.d.blindado;z.hp-=amt;if(z.hp<=0)killZ(z)}
function killZ(z){
  g.zs.splice(g.zs.indexOf(z),1);
  g.score+=z.d.pts;splat(z.x,z.y,'#4e7a2c',14);
  g.fx.push({k:'txt',x:z.x,y:z.y-20,t:.8,s:'+'+z.d.pts});
  decal('mancha',z.x,z.y,z.r*1.3,AJUSTES.manchaSegundos);
  if(z.item){const pos=hitsObs(z.x,z.y,18)?spotNear(z.x,z.y,120):{x:z.x,y:z.y};if(pos){g.boxes.push(newBox(pos,{item:z.item}));say('¡Soltó la caja que había robado!')}}
  if(z.boss){
    g.boss=null;banner('¡Derrotaste a '+z.d.name+'!');g.shake=.6;
    for(let i=0;i<8;i++)g.fx.push({k:'boom',x:z.x+R(-40,40),y:z.y+R(-40,40),r:R(40,80),t:R(.3,.6)});
    sonar('jefe_derrotado',60,1,'sawtooth',.1,.2);
    for(let i=0;i<3;i++){const pos=spotNear(z.x,z.y,180);if(pos)g.boxes.push(newBox(pos))}
    const pos=spotNear(z.x,z.y,150);if(pos)spawnPowerup(pos);
  }
}
function damagePlayer(amt){
  const p=g.p;if(p.inv>0||amt<=0)return;
  if(p.armor>0){const a=Math.min(p.armor,amt);p.armor-=a;amt-=a;if(p.armor<=0){p.armor=0;say('¡Se rompió el chaleco!');sonar('chaleco_roto',200,.2,'square',.05,.4)}}
  p.hp-=amt;p.hurt=.15;
}
function knockPlayer(fromX,fromY,dist){
  const p=g.p,a=Math.atan2(p.y-fromY,p.x-fromX);
  for(let i=0;i<8;i++){p.x+=Math.cos(a)*dist/8;p.y+=Math.sin(a)*dist/8;pushOut(p,p.r)}
}

/* ---------- ataques enemigos ---------- */
function enemyShot(z,kind,sp,dmg,color,r=4){
  const p=g.p,a=Math.atan2(p.y-z.y,p.x-z.x)+R(-.06,.06);
  g.eproj.push({k:kind,x:z.x+Math.cos(a)*(z.r+6),y:z.y+Math.sin(a)*(z.r+6),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,go:0,max:650,c:color,r});
}
// Qué hace un zombie evolucionado según lo que robó
const CATEGORIA={pistola:'tiro',laser:'tiro',escopeta:'tiro',laserrojo:'tiro',lanzallamas:'tiro',
  granada:'bomba',minas:'bomba',ataque:'bomba',fiat:'bomba',zanahoria:'comida',katana:'filo',saitama:'filo',
  piedra:'magia',doble:'magia',telequinesis:'magia'};
const COLOR_TIRO={laser:'#5ce1e6',laserrojo:'#ff3b3b',lanzallamas:'#ff9f1c'};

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
    if(!z.item){
      if(z.giveUp>0){z.giveUp-=dt;return null}
      let b=null,bd=650;
      for(const c of g.boxes){if(c.held||c.fall)continue;const dd=Math.hypot(c.x-z.x,c.y-z.y);if(dd<bd){bd=dd;b=c}}
      if(!b||bd>d*1.3)return null;
      if(bd<z.r+18){
        g.boxes.splice(g.boxes.indexOf(b),1);z.item=b.item;
        g.fx.push({k:'poof',x:b.x,y:b.y,t:.4,c:'#b98cff'});sonar('robo',500,.15,'square',.05,.5);
        say('¡Un zombie evolucionado se robó una caja ('+ITEMS[z.item].name+')!');return null;
      }
      return{tx:b.x,ty:b.y};
    }
    const cat=CATEGORIA[z.item];z.cd-=dt;
    if(cat==='comida'){z.hp=z.max;g.fx.push({k:'txt',x:z.x,y:z.y-24,t:.8,s:'¡ñam!',c:'#c9a0ff'});z.item=null;return null}
    if(cat==='tiro'){
      const ve=d<460&&lineFree(z.x,z.y,p.x,p.y);
      if(ve&&z.cd<=0){enemyShot(z,'tiro',620,8,COLOR_TIRO[z.item]||'#ffe066');z.cd=1.4;sonar('tiro_zombie',600,.06,'square',.04,.4)}
      return ve&&d<260?{stop:true}:null;
    }
    if(cat==='bomba'){if(d<420&&z.cd<=0&&lineFree(z.x,z.y,p.x,p.y)){throwNade(z.x,z.y,p.x,p.y,true);z.cd=3.2}return null}
    if(cat==='magia'){
      if(z.cd<=0&&d>220){const pos=spotNear(p.x,p.y,180,90);if(pos){g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});z.x=pos.x;z.y=pos.y;g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#b98cff'});sonar('teleport',700,.12,'sine',.05,.3)}z.cd=4.5}
      return null;
    }
    return{speedMul:1.3}; // filo: más rápido y pega el doble
  },
  carnicero(z,dt,d){
    const p=g.p;
    if(z.state==='carga'){z.st-=dt;z.flash=Math.floor(z.st*10)%2?.05:0;if(z.st<=0){z.state='embiste';z.st=.9;z.hitP=false;const a=Math.atan2(p.y-z.y,p.x-z.x);z.lvx=Math.cos(a)*560;z.lvy=Math.sin(a)*560;sonar('carga',90,.6,'sawtooth',.08,.4)}return{stop:true}}
    if(z.state==='embiste'){
      z.st-=dt;if(z.st<=0)z.state='';
      if(!z.hitP&&d<z.r+p.r+6){z.hitP=true;damagePlayer(25);knockPlayer(z.x,z.y,90);g.shake=.35}
      return{vx:z.lvx,vy:z.lvy};
    }
    if(z.state==='pisa'){
      z.st-=dt;
      if(z.st<=0){
        z.state='';g.fx.push({k:'onda',x:z.x,y:z.y,r:190,t:.5});decal('crater',z.x,z.y,55,AJUSTES.marcasSegundos);
        g.shake=.45;sonar('pisoton',45,.5,'sawtooth',.12,.4);
        if(d<190+p.r){damagePlayer(20);knockPlayer(z.x,z.y,90)}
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
  }
};

function updateEnemigos(dt){
  const p=g.p,cinta=AJUSTES.cintaVelocidad;
  for(const z of [...g.zs])if(z.burn>0){z.burn-=dt;quietHurt(z,10*dt)}
  for(const z of [...g.zs]){
    if(!g.zs.includes(z))continue;
    z.flash=Math.max(0,z.flash-dt);
    if(z.held)continue;
    const d=Math.hypot(p.x-z.x,p.y-z.y);
    const hab=HABILIDADES[z.boss?z.d.id:z.t];
    const r=hab?hab(z,dt,d):null;
    let vx,vy;
    if(r&&r.vx!==undefined){vx=r.vx;vy=r.vy;z.ang=Math.atan2(vy,vx)}
    else if(r&&r.stop){vx=vy=0;z.ang=Math.atan2(p.y-z.y,p.x-z.x)}
    else{
      let tx=p.x,ty=p.y;
      if(r&&r.tx!==undefined){tx=r.tx;ty=r.ty}
      else{
        const c=cellOf(z.x,z.y),dd=dist[c];
        if(dd>2){
          const x=c%GW,y=(c/GW)|0;let bd=dd,bc=-1;
          for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
            if(!ox&&!oy)continue;const nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
            if(ox&&oy&&(blocked[y*GW+nx]||blocked[ny*GW+x]))continue;
            const n=ny*GW+nx;if(dist[n]>=0&&dist[n]<bd){bd=dist[n];bc=n}
          }
          if(bc>=0){tx=(bc%GW+.5)*CELL;ty=(((bc/GW)|0)+.5)*CELL}
        }
      }
      const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,sp=z.sp*(r&&r.speedMul||1)*(z.fly>0?.2:1);
      vx=dx/l*sp;vy=dy/l*sp;z.ang=Math.atan2(dy,dx);
    }
    const ox=z.x,oy=z.y;
    z.ph+=dt*Math.hypot(vx,vy)/12;
    z.x+=(vx+z.kx)*dt;z.y+=(vy+z.ky)*dt;
    const bz=enCinta(z.x,z.y);if(bz)z.x+=bz.dir*cinta*dt;
    const decay=z.fly>0?.35:.02;
    z.kx*=Math.pow(decay,dt);z.ky*=Math.pow(decay,dt);z.fly=Math.max(0,z.fly-dt);
    // si va directo a una caja y se traba contra una pared, se rinde un rato
    if(r&&r.tx!==undefined){pushOut(z,z.r);if(Math.hypot(z.x-ox,z.y-oy)<z.sp*dt*.3){z.stuck=(z.stuck||0)+dt;if(z.stuck>1.2){z.giveUp=5;z.stuck=0}}else z.stuck=0}
  }
  // separación entre zombies (los jefes casi no se mueven)
  for(let i=0;i<g.zs.length;i++)for(let j=i+1;j<g.zs.length;j++){
    const a=g.zs[i],b=g.zs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>0){const o=m-d,wa=a.boss?.1:1,wb=b.boss?.1:1,fa=wa/(wa+wb),fb=wb/(wa+wb),ux=dx/d,uy=dy/d;a.x-=ux*o*fa;a.y-=uy*o*fa;b.x+=ux*o*fb;b.y+=uy*o*fb}
  }
  // zombies lanzados con telequinesis: golpean a otros y se estrellan contra las paredes
  for(const z of [...g.zs]){
    if(z.fly<=0||Math.hypot(z.kx,z.ky)<300)continue;
    for(const o of [...g.zs])if(o!==z&&!z.hits.has(o)&&Math.hypot(o.x-z.x,o.y-z.y)<o.r+z.r+4){z.hits.add(o);hurtZ(o,30,z.kx*.5,z.ky*.5);hurtZ(z,10,0,0)}
  }
  for(const z of [...g.zs]){
    const ox=z.x,oy=z.y;pushOut(z,z.r);
    if(z.fly>0&&Math.hypot(z.kx,z.ky)>300&&Math.abs(ox-z.x)+Math.abs(oy-z.y)>.5){z.fly=0;z.kx=z.ky=0;g.shake=.15;hurtZ(z,35,0,0);continue}
    if(z.held)continue;
    const d=Math.hypot(z.x-p.x,z.y-p.y);
    if(d<z.r+p.r+3&&p.inv<=0){
      const mult=z.item&&CATEGORIA[z.item]==='filo'?2:1;
      damagePlayer(z.d.dps*mult*dt);if(Math.random()<dt*4)sonar('golpe_jugador',90,.08,'square',.04);
    }
  }
  // tiros y ácido enemigos
  for(const q of [...g.eproj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);
    const wall=hitsObs(q.x,q.y,3)||q.x<0||q.y<0||q.x>W||q.y>H,hit=Math.hypot(q.x-p.x,q.y-p.y)<p.r+q.r;
    if(!hit&&!wall&&q.go<q.max)continue;
    g.eproj.splice(g.eproj.indexOf(q),1);
    if(hit)damagePlayer(q.dmg);
    if(q.k==='acido'){const x=wall?q.x-sx:q.x,y=wall?q.y-sy:q.y;decal('acido',x,y,R(34,44),AJUSTES.acidoSegundos);splat(x,y,'#9fd356',8)}
    else splat(q.x-sx,q.y-sy,q.c,3);
  }
  // charcos de ácido queman si los pisás
  for(const d of g.decals)if(d.k==='acido'&&Math.hypot(d.x-p.x,d.y-p.y)<d.r){damagePlayer(15*dt);if(!conArchivo('acido_siseo')&&Math.random()<dt*3)snd(300,.05,'sine',.03,.5)}
}
