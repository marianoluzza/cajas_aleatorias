{
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
const $=id=>document.getElementById(id);
const CELL=40,GW=W/CELL,GH=H/CELL;
const R=(a,b)=>a+Math.random()*(b-a);

/* ---------- mapa actual ---------- */
let mapa=null,obs=[],mapaId='barrio';
const cacheMapas={};
const blocked=new Uint8Array(GW*GH),dist=new Int32Array(GW*GH),Q=new Int32Array(GW*GH);
const hitsObs=(x,y,r=0)=>choca(obs,x,y,r);
function usarMapa(id){
  mapaId=id;
  mapa=cacheMapas[id]||(cacheMapas[id]=crearMapa(id));
  obs=mapa.obs;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)blocked[y*GW+x]=hitsObs((x+.5)*CELL,(y+.5)*CELL,14)?1:0;
  $('mp').textContent=MAPAS[id].nombre;
}
const enCinta=(x,y)=>mapa.belts.find(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h);

/* ---------- campo de persecución (los zombies esquivan obstáculos) ---------- */
const cellOf=(x,y)=>Math.min(GH-1,Math.max(0,(y/CELL)|0))*GW+Math.min(GW-1,Math.max(0,(x/CELL)|0));
function flow(){
  dist.fill(-1);const s=cellOf(g.p.x,g.p.y);let h=0,t=0;Q[t++]=s;dist[s]=0;
  while(h<t){const c=Q[h++],x=c%GW,y=(c/GW)|0;
    if(x>0)visit(c-1,c);if(x<GW-1)visit(c+1,c);if(y>0)visit(c-GW,c);if(y<GH-1)visit(c+GW,c);}
  function visit(n,c){if(!blocked[n]&&dist[n]<0){dist[n]=dist[c]+1;Q[t++]=n}}
}

function pushOut(o,r){
  for(const b of obs){
    const nx=Math.max(b.x,Math.min(o.x,b.x+b.w)),ny=Math.max(b.y,Math.min(o.y,b.y+b.h));
    const dx=o.x-nx,dy=o.y-ny,d2=dx*dx+dy*dy;
    if(d2>=r*r)continue;
    if(d2===0){const l=o.x-b.x,rr=b.x+b.w-o.x,t=o.y-b.y,bt=b.y+b.h-o.y,mn=Math.min(l,rr,t,bt);
      if(mn===l)o.x=b.x-r;else if(mn===rr)o.x=b.x+b.w+r;else if(mn===t)o.y=b.y-r;else o.y=b.y+b.h+r;}
    else{const d=Math.sqrt(d2);o.x=nx+dx/d*r;o.y=ny+dy/d*r}
  }
  o.x=Math.max(r,Math.min(W-r,o.x));o.y=Math.max(r,Math.min(H-r,o.y));
}
function freeSpot(minD,maxD,r){
  for(let i=0;i<120;i++){
    const x=R(r,W-r),y=R(r,H-r),d=Math.hypot(x-g.p.x,y-g.p.y);
    if(d>=minD&&d<=maxD&&!hitsObs(x,y,r))return{x,y};
  }
  for(let i=0;i<300;i++){const x=R(r,W-r),y=R(r,H-r);if(!hitsObs(x,y,r)&&Math.hypot(x-g.p.x,y-g.p.y)>minD*.6)return{x,y}}
  return{...mapa.spawn};
}
function spotNear(x,y,rad){
  for(let i=0;i<60;i++){
    const a=Math.random()*7,d=Math.random()*rad,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(px>30&&py>30&&px<W-30&&py<H-30&&!hitsObs(px,py,22))return{x:px,y:py};
  }
  return null;
}

/* ---------- sonido ---------- */
let ac=null;
function snd(f,d=.08,type='square',v=.05,slide=0){
  if(!ac)return;try{
  const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);
  gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}
}

/* ---------- récords (uno por mapa) ---------- */
const bests={};
function bestOf(id){
  if(bests[id]==null){let v=0;try{v=+localStorage.getItem('cajas_best_'+id)||0;if(id==='barrio')v=Math.max(v,+localStorage.getItem('cajas_best')||0)}catch(e){}bests[id]=v}
  return bests[id];
}
function saveBest(id,v){bests[id]=v;try{localStorage.setItem('cajas_best_'+id,v)}catch(e){}}

/* ---------- estado ---------- */
let g;
const mouse={sx:undefined,sy:undefined};
function newBox(pos,extra){return{x:pos.x,y:pos.y,t:Math.random()*6,vx:0,vy:0,fall:0,...extra}}
function newGame(){
  const s=mapa.spawn;
  g={p:{x:s.x,y:s.y,r:14,hp:100,ang:0,inv:0,cd:0,hurt:0,swing:0,suit:0,walk:0,armor:0,radar:0},zs:[],boxes:[],proj:[],cars:[],fx:[],
     nades:[],mines:[],pus:[],puT:R(...AJUSTES.powerupCada)*.6,
     bar:Array(10).fill(null),uses:Array(10).fill(0),sel:0,wave:0,toSpawn:0,spawnT:0,boxT:3,between:null,score:0,
     state:'play',paused:false,flowT:0,mx:s.x+100,my:s.y,down:false,dirty:true,tk:null,heli:null,heliT:R(8,14),shake:0};
  for(let i=0;i<2;i++)g.boxes.push(newBox(freeSpot(120,320,22)));
  flow();
}

function say(t){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>m.style.opacity=0,1800)}
function banner(t){const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,1800)}

function randItem(){const ks=Object.keys(ITEMS);let tot=0;for(const k of ks)tot+=ITEMS[k].w;let r=Math.random()*tot;for(const k of ks){r-=ITEMS[k].w;if(r<=0)return k}return ks[0]}

function spawnZombie(){
  const r=Math.random();let t='comun';
  if(g.wave>=3&&r<.1+g.wave*.015)t='grandote';else if(g.wave>=2&&r<.4)t='corredor';
  const z=ZT[t],pos=freeSpot(560,1400,z.r+4);
  g.zs.push({...pos,t,hp:z.hp+g.wave*2,max:z.hp+g.wave*2,r:z.r,sp:z.sp*(1+g.wave*.03),kx:0,ky:0,ang:0,flash:0,ph:Math.random()*6,fly:0,held:false});
}
function nextWave(){g.wave++;g.toSpawn=4+g.wave*3;g.spawnT=0;banner('Oleada '+g.wave);snd(220,.25,'sawtooth',.05,2)}

function splat(x,y,c,n=8){for(let i=0;i<n;i++){const a=Math.random()*7,s=R(40,180);g.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5,c})}}
function hurtZ(z,amt,kx,ky){
  if(!g.zs.includes(z))return;
  z.hp-=amt;z.kx+=kx;z.ky+=ky;z.flash=.12;splat(z.x,z.y,'#4e7a2c',4);snd(140,.06,'square',.04,.5);
  if(z.hp<=0){
    g.zs.splice(g.zs.indexOf(z),1);
    g.score+=ZT[z.t].pts;splat(z.x,z.y,'#4e7a2c',14);
    g.fx.push({k:'txt',x:z.x,y:z.y-20,t:.8,s:'+'+ZT[z.t].pts});
  }
}

/* ---------- acciones ---------- */
function melee(range,arc,dmg,kb){
  const p=g.p;
  for(const z of [...g.zs]){
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);
    if(d>range+z.r)continue;
    let da=Math.atan2(dy,dx)-p.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    if(Math.abs(da)<=arc/2||d<p.r+z.r)hurtZ(z,dmg,dx/(d||1)*kb,dy/(d||1)*kb);
  }
}
function consume(i=g.sel){g.bar[i]=null;g.uses[i]=0;g.dirty=true}
function spendUse(i,n=1){
  g.uses[i]-=n;
  if(g.uses[i]<=1e-6){const it=g.bar[i];consume(i);if(it&&ITEMS[it].fin){say(ITEMS[it].fin+' ¡Buscá más cajas!');snd(180,.2,'square',.05,.5)}}
  else g.dirty=true;
}
function quietHurt(z,amt){if(!g.zs.includes(z))return;z.hp-=amt;if(z.hp<=0)hurtZ(z,0,0,0)}

// Explosión (granadas y minas): daña a todos los zombies del radio y hace estallar minas cercanas
function explode(x,y,rad,dmg){
  g.fx.push({k:'boom',x,y,r:rad,t:.45});splat(x,y,'#ff9f1c',18);splat(x,y,'#555',10);
  g.shake=.35;snd(55,.5,'sawtooth',.12,.3);snd(120,.3,'square',.06,.2);
  for(const z of [...g.zs]){const dx=z.x-x,dy=z.y-y,d=Math.hypot(dx,dy);if(d<rad+z.r){const f=1-Math.min(1,d/rad)*.5;hurtZ(z,dmg*f,dx/(d||1)*600*f,dy/(d||1)*600*f)}}
  for(const m of g.mines)if(!m.boom&&Math.hypot(m.x-x,m.y-y)<rad)m.boom=.12;
}
// Lanzallamas: cono de fuego mientras mantenés el clic
function flames(dt){
  const p=g.p,i=g.sel;
  for(let n=0;n<3;n++){const a=p.ang+R(-.28,.28),s=R(380,520);g.fx.push({k:'fire',x:p.x+Math.cos(p.ang)*20,y:p.y+Math.sin(p.ang)*20,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.38})}
  for(const z of [...g.zs]){
    const dx=z.x-p.x,dy=z.y-p.y,d=Math.hypot(dx,dy);if(d>190+z.r)continue;
    let da=Math.atan2(dy,dx)-p.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    if(Math.abs(da)<.45){z.burn=2;z.flash=.05;quietHurt(z,45*dt)}
  }
  g.flameSnd=(g.flameSnd||0)-dt;if(g.flameSnd<=0){g.flameSnd=.09;snd(R(90,140),.1,'sawtooth',.03,.6)}
  spendUse(i,dt);
}
// Pistola de energía: rayo que atraviesa a todos los zombies hasta chocar con una pared
function laser(){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang);let L=0;
  while(L<900&&!hitsObs(p.x+c*L,p.y+s*L,2))L+=8;
  const x1=p.x+c*L,y1=p.y+s*L;
  for(const z of [...g.zs]){const t=Math.max(0,Math.min(L,(z.x-p.x)*c+(z.y-p.y)*s)),d=Math.hypot(p.x+c*t-z.x,p.y+s*t-z.y);if(d<z.r+6)hurtZ(z,32,c*200,s*200)}
  g.fx.push({k:'beam',x0:p.x+c*18,y0:p.y+s*18,x1,y1,t:.18});snd(1400,.15,'sine',.05,.3);
}
function shoot(kind,ang,sp,dmg,max){const p=g.p,c=Math.cos(ang),s=Math.sin(ang);g.proj.push({k:kind,x:p.x+c*20,y:p.y+s*20,vx:c*sp,vy:s*sp,go:0,max,rot:ang,dmg,spin:0})}

function use(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){
    if(p.suit>0){
      p.cd=.3;p.swing=.18;g.shake=.25;
      g.fx.push({k:'pum',x:p.x+Math.cos(p.ang)*42,y:p.y+Math.sin(p.ang)*42,t:.4});
      melee(50,1.9,999,900);snd(70,.25,'square',.08,.4);return;
    }
    p.cd=.4;p.swing=.18;g.fx.push({k:'punch',x:p.x,y:p.y,a:p.ang,t:.15});melee(30,1.4,9,160);snd(300,.05,'triangle',.05,.5);return;
  }
  if(it==='katana'){p.cd=.32;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});melee(78,2.1,38,260);snd(900,.09,'sawtooth',.03,.3);spendUse(g.sel);return}
  if(it==='pistola'){p.cd=.28;shoot('bala',p.ang+R(-.03,.03),1150,16,750);snd(820,.06,'square',.05,.3);spendUse(g.sel);return}
  if(it==='laser'){p.cd=.4;laser();spendUse(g.sel);return}
  if(it==='escopeta'){p.cd=.8;g.shake=.12;for(let n=0;n<7;n++)shoot('perdigon',p.ang+R(-.3,.3),R(850,1050),10,380);snd(160,.2,'sawtooth',.09,.3);spendUse(g.sel);return}
  if(it==='lanzallamas')return; // se maneja en update() mientras mantenés el clic
  if(it==='granada'||it==='minas'){throwIt();return}
  if(it==='zanahoria'){p.cd=.3;p.hp=Math.min(100,p.hp+25);consume();say('¡Ñam! +25 de vida');snd(520,.12,'triangle',.06,1.6);g.fx.push({k:'txt',x:p.x,y:p.y-24,t:.8,s:'+25',c:'#7dff8a'});return}
  if(it==='doble'){blink();return}
  if(it==='telequinesis'){tkGrab();return}
  if(it==='saitama'){
    p.suit=AJUSTES.saitamaSegundos;p.cd=.3;consume();
    banner('¡Modo Saitama!');say('Con la mano vacía, tus piñas eliminan de un golpe');
    snd(260,.4,'sawtooth',.06,3);g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#ffd23f'});return;
  }
  throwIt();
}

function throwIt(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){say('No tenés nada en la mano');return}
  if(it==='doble'||it==='saitama'){use();return}
  if(it==='telequinesis'){if(g.tk)return;consume();say('Soltaste la Telequinesis');return}
  if(['pistola','laser','escopeta','lanzallamas'].includes(it)){consume();say('Soltaste: '+ITEMS[it].name);return}
  p.cd=.35;const a=p.ang,c=Math.cos(a),s=Math.sin(a);
  if(it==='minas'){
    g.mines.push({x:p.x,y:p.y,arm:.9,boom:0});p.cd=.3;snd(300,.08,'square',.04,.7);
    say('Mina colocada: se activa en un segundo');spendUse(g.sel);return;
  }
  if(it==='granada'){
    const d=Math.min(450,Math.max(60,Math.hypot(g.mx-p.x,g.my-p.y))),T=.7;
    g.nades.push({x:p.x+c*16,y:p.y+s*16,vx:c*d/T,vy:s*d/T,fly:T,T,fuse:1.5});snd(500,.08,'triangle',.05,.6);
    consume();return;
  }
  if(it==='fiat'){
    g.cars.push({x:p.x-c*60,y:p.y-s*60,a,vx:c*950,vy:s*950,t:1.6,hit:new Set()});
    say('¡Ahí va el Fiat!');snd(110,.6,'sawtooth',.06,3);
  }else if(it==='piedra'){
    const td=Math.min(480,Math.max(60,Math.hypot(g.mx-p.x,g.my-p.y)));
    g.proj.push({k:'piedra',x:p.x+c*18,y:p.y+s*18,vx:c*720,vy:s*720,go:0,max:td,rot:0});snd(600,.1,'triangle',.05,.6);
  }else{
    const sp=it==='katana'?760:820;
    g.proj.push({k:it,x:p.x+c*18,y:p.y+s*18,vx:c*sp,vy:s*sp,go:0,max:650,rot:0,dmg:it==='katana'?60:22});snd(500,.08,'triangle',.05,.6);
  }
  consume();
}

// Doble Teleport: salto instantáneo hacia el mouse (atraviesa paredes si del otro lado hay lugar)
function blink(){
  const p=g.p,dx=g.mx-p.x,dy=g.my-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  let k=Math.min(AJUSTES.dobleAlcance,d),tx=p.x+ux*k,ty=p.y+uy*k;
  while(k>0&&(hitsObs(tx,ty,p.r)||tx<p.r||ty<p.r||tx>W-p.r||ty>H-p.r)){k-=8;tx=p.x+ux*k;ty=p.y+uy*k}
  if(k<=0){tx=p.x;ty=p.y}
  g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#5ce1e6'},{k:'trail',x0:p.x,y0:p.y,x1:tx,y1:ty,t:.25});
  p.x=tx;p.y=ty;pushOut(p,p.r);p.inv=.45;p.cd=.12;
  g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#5ce1e6'});snd(700,.12,'sine',.06,.3);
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
  obj.held=true;obj.belt=null;
  g.tk={o:obj,kind,slot:g.sel,vx:0,vy:0};
  g.uses[g.sel]--;g.dirty=true;snd(400,.3,'sine',.05,2);
}
function tkRelease(){
  const t=g.tk;if(!t)return;g.tk=null;
  const o=t.o,sp=Math.hypot(t.vx,t.vy),k=sp>1400?1400/sp:1;
  o.held=false;
  if(t.kind==='z'){o.kx=t.vx*k;o.ky=t.vy*k;o.fly=.8;o.hits=new Set()}
  else{o.vx=t.vx*k;o.vy=t.vy*k}
  if(g.uses[t.slot]<=0&&g.bar[t.slot]==='telequinesis')consume(t.slot);
  snd(250,.15,'triangle',.05,.5);
}

function pickUp(){
  const p=g.p;let bi=-1,bd=60;
  g.boxes.forEach((b,i)=>{const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<bd&&!b.fall&&!b.held){bd=d;bi=i}});
  if(bi<0){say('Acercate a una caja');return}
  const slot=g.bar.indexOf(null);
  if(slot<0){say('¡Barra llena! Usá o lanzá (F) algo');snd(150,.15,'square',.04);return}
  const b=g.boxes.splice(bi,1)[0],it=randItem();
  g.bar[slot]=it;g.uses[slot]=ITEMS[it].usos||1;
  if(!g.bar[g.sel])g.sel=slot;
  g.dirty=true;say('¡Te tocó: '+ITEMS[it].name+'!');snd(660,.08,'square',.05);setTimeout(()=>snd(990,.12,'square',.05),80);
  g.fx.push({k:'poof',x:b.x,y:b.y,t:.35,c:'#d9a35b'});
}

/* ---------- actualizar ---------- */
function update(dt){
  const p=g.p,k=keys,cinta=AJUSTES.cintaVelocidad;
  p.cd=Math.max(0,p.cd-dt);p.inv=Math.max(0,p.inv-dt);p.hurt=Math.max(0,p.hurt-dt);p.swing=Math.max(0,p.swing-dt);
  g.shake=Math.max(0,g.shake-dt);
  if(p.suit>0){p.suit-=dt;if(p.suit<=0){p.suit=0;say('Se terminó el Traje de Saitama')}}
  let mx=(k.KeyD?1:0)-(k.KeyA?1:0),my=(k.KeyS?1:0)-(k.KeyW?1:0);
  const vel=p.suit>0?250:210;
  if(mx||my){const l=Math.hypot(mx,my);p.x+=mx/l*vel*dt;p.y+=my/l*vel*dt;p.walk+=dt*12}
  const bp=enCinta(p.x,p.y);if(bp)p.x+=bp.dir*cinta*dt;
  pushOut(p,p.r);
  p.ang=Math.atan2(g.my-p.y,g.mx-p.x);
  const enMano=g.bar[g.sel];
  if(g.down&&enMano==='lanzallamas')flames(dt);
  else if(g.down&&(!enMano||ITEMS[enMano].auto))use();
  if(p.radar>0){p.radar-=dt;if(p.radar<=0){p.radar=0;say('Al radar se le acabó la batería')}}

  // powerups sueltos en el mapa: se agarran caminando encima
  g.puT-=dt;
  if(g.puT<=0){g.puT=R(...AJUSTES.powerupCada);if(g.pus.length<2){const ks=Object.keys(POWERUPS);g.pus.push({...freeSpot(200,800,20),k:ks[Math.floor(Math.random()*ks.length)],t:0})}}
  for(const u of [...g.pus]){
    u.t+=dt;if(Math.hypot(u.x-p.x,u.y-p.y)>p.r+20)continue;
    g.pus.splice(g.pus.indexOf(u),1);g.fx.push({k:'poof',x:u.x,y:u.y,t:.4,c:'#5ce1e6'});
    snd(880,.1,'square',.05,1.5);setTimeout(()=>snd(1320,.15,'square',.05),90);
    if(u.k==='radar'){p.radar=AJUSTES.radarSegundos;say('¡Radar! Ves zombies y cajas en el mapa')}
    else{p.armor=AJUSTES.chalecoPuntos;say('¡Chaleco antibalas! Aguanta '+AJUSTES.chalecoPuntos+' de daño')}
  }

  // granadas: vuelan hacia el mouse, rebotan en paredes y explotan
  for(const n of [...g.nades]){
    n.fuse-=dt;
    if(n.fly>0){const ox=n.x,oy=n.y;n.x+=n.vx*dt;n.y+=n.vy*dt;n.fly-=dt;if(hitsObs(n.x,n.y,6)||n.x<0||n.y<0||n.x>W||n.y>H){n.x=ox;n.y=oy;n.fly=0}}
    if(n.fuse<=0){g.nades.splice(g.nades.indexOf(n),1);explode(n.x,n.y,120,AJUSTES.granadaDanio)}
  }
  // minas: se activan y explotan cuando pisa un zombie
  for(const m of [...g.mines]){
    m.arm-=dt;
    if(!m.boom&&m.arm<=0&&g.zs.some(z=>!z.held&&Math.hypot(z.x-m.x,z.y-m.y)<z.r+16))m.boom=.01;
    if(m.boom){m.boom-=dt;if(m.boom<=0){g.mines.splice(g.mines.indexOf(m),1);explode(m.x,m.y,100,AJUSTES.minaDanio)}}
  }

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

  g.flowT-=dt;if(g.flowT<=0){flow();g.flowT=.25}

  // oleadas
  if(g.toSpawn>0){g.spawnT-=dt;if(g.spawnT<=0){spawnZombie();g.toSpawn--;g.spawnT=Math.max(.25,.9-g.wave*.05)}}
  else if(!g.zs.length){
    if(g.between===null){g.between=g.wave?3:1.2;if(g.wave){banner('¡Oleada '+g.wave+' superada!');p.hp=Math.min(100,p.hp+15)}}
    g.between-=dt;if(g.between<=0){g.between=null;nextWave()}
  }

  // cajas (en La Fábrica salen de las máquinas por las cintas)
  g.boxT-=dt;
  if(g.boxT<=0){
    g.boxT=R(4,7);
    if(g.boxes.length<7){
      if(mapa.belts.length&&Math.random()<.65){
        const b=mapa.belts[Math.floor(Math.random()*mapa.belts.length)];
        g.boxes.push(newBox({x:b.sx,y:b.y+b.h/2}));g.fx.push({k:'poof',x:b.sx,y:b.y+b.h/2,t:.35,c:'#f2c94c'});
      }else g.boxes.push(newBox(freeSpot(150,750,22)));
    }
  }
  for(const b of g.boxes){
    b.t+=dt;if(b.fall>0)b.fall=Math.max(0,b.fall-dt);
    if(b.held)continue;
    const bt=enCinta(b.x,b.y);
    if(bt){const nx=b.x+bt.dir*cinta*dt;if(nx>bt.x+14&&nx<bt.x+bt.w-14)b.x=nx}
    if(b.vx||b.vy){
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(Math.hypot(b.vx,b.vy)>250)for(const z of g.zs)if(Math.hypot(z.x-b.x,z.y-b.y)<z.r+18){hurtZ(z,30,b.vx*.5,b.vy*.5);b.vx*=-.3;b.vy*=-.3;break}
      const ox=b.x,oy=b.y;pushOut(b,18);if(ox!==b.x||oy!==b.y){b.vx*=-.3;b.vy*=-.3}
      b.vx*=Math.pow(.05,dt);b.vy*=Math.pow(.05,dt);if(Math.hypot(b.vx,b.vy)<10)b.vx=b.vy=0;
    }
  }

  // helicóptero (La Trinchera)
  if(mapa.heli){
    g.heliT-=dt;
    if(!g.heli&&g.heliT<=0){
      const dir=Math.random()<.5?1:-1,y=Math.max(150,Math.min(H-150,p.y+R(-250,250)));
      g.heli={x:dir>0?-300:W+300,y,vx:dir*280,vy:R(-30,30),dropX:p.x+R(-250,250),dropped:false,rot:0,snd:0};
    }
    const h=g.heli;
    if(h){
      h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=dt*30;h.snd-=dt;
      if(h.snd<=0){h.snd=.13;const d=Math.hypot(h.x-p.x,h.y-p.y);if(d<1000)snd(55,.06,'square',.05*(1-d/1000))}
      if(!h.dropped&&Math.abs(h.x-h.dropX)<20){
        h.dropped=true;const pos=spotNear(h.x,h.y,260);
        if(pos){g.boxes.push(newBox(pos,{fall:.7}));say('¡El helicóptero tiró una caja!')}
      }
      if(h.x<-400||h.x>W+400){g.heli=null;g.heliT=R(12,20)}
    }
  }

  // zombies prendidos fuego siguen perdiendo vida un rato
  for(const z of [...g.zs])if(z.burn>0){z.burn-=dt;quietHurt(z,10*dt)}
  // zombies
  for(const z of g.zs){
    z.flash=Math.max(0,z.flash-dt);
    if(z.held)continue;
    let tx=p.x,ty=p.y;const c=cellOf(z.x,z.y),d=dist[c];
    if(d>2){
      const x=c%GW,y=(c/GW)|0;let bd=d,bc=-1;
      for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){
        if(!ox&&!oy)continue;const nx=x+ox,ny=y+oy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
        if(ox&&oy&&(blocked[y*GW+nx]||blocked[ny*GW+x]))continue;
        const n=ny*GW+nx;if(dist[n]>=0&&dist[n]<bd){bd=dist[n];bc=n}
      }
      if(bc>=0){tx=(bc%GW+.5)*CELL;ty=(((bc/GW)|0)+.5)*CELL}
    }
    const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,walk=z.fly>0?.2:1;
    z.ang=Math.atan2(dy,dx);z.ph+=dt*z.sp/12;
    z.x+=(dx/l*z.sp*walk+z.kx)*dt;z.y+=(dy/l*z.sp*walk+z.ky)*dt;
    const bz=enCinta(z.x,z.y);if(bz)z.x+=bz.dir*cinta*dt;
    const decay=z.fly>0?.35:.02;
    z.kx*=Math.pow(decay,dt);z.ky*=Math.pow(decay,dt);z.fly=Math.max(0,z.fly-dt);
  }
  for(let i=0;i<g.zs.length;i++)for(let j=i+1;j<g.zs.length;j++){
    const a=g.zs[i],b=g.zs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>0){const o=(m-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o}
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
      let dmg=ZT[z.t].dps*dt;
      if(p.armor>0){const a=Math.min(p.armor,dmg);p.armor-=a;dmg-=a;if(p.armor<=0){p.armor=0;say('¡Se rompió el chaleco!');snd(200,.2,'square',.05,.4)}}
      p.hp-=dmg;p.hurt=.15;if(Math.random()<dt*4)snd(90,.08,'square',.04);
    }
  }
  if(p.hp<=0){p.hp=0;gameOver();return}

  // proyectiles
  for(const q of [...g.proj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);if(q.spin!==0)q.rot+=dt*14;
    const wall=hitsObs(q.x,q.y,6)||q.x<0||q.y<0||q.x>W||q.y>H;
    if(q.k==='piedra'){
      if(wall||q.go>=q.max){
        if(wall){q.x-=sx;q.y-=sy}
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        p.x=q.x;p.y=q.y;pushOut(p,p.r);p.inv=.7;
        g.fx.push({k:'poof',x:p.x,y:p.y,t:.4,c:'#b98cff'});
        snd(300,.25,'sine',.07,4);g.proj.splice(g.proj.indexOf(q),1);
      }
      continue;
    }
    let gone=wall||q.go>=q.max;
    if(!gone)for(const z of g.zs)if(Math.hypot(z.x-q.x,z.y-q.y)<z.r+8){{const kb=q.spin===0?.12:.4;hurtZ(z,q.dmg,q.vx*kb,q.vy*kb)};gone=true;break}
    if(gone){g.proj.splice(g.proj.indexOf(q),1);if(q.k==='zanahoria')splat(q.x,q.y,'#ff8c1a',6);else if(q.spin===0&&wall)splat(q.x-sx,q.y-sy,'#ffe066',3)}
  }
  // auto
  for(const c of [...g.cars]){
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;
    for(const z of [...g.zs])if(!c.hit.has(z)&&Math.hypot(z.x-c.x,z.y-c.y)<z.r+30){c.hit.add(z);hurtZ(z,90,c.vx*.6,c.vy*.6);snd(80,.15,'square',.06)}
    if(c.t<=0||c.x<-200||c.y<-200||c.x>W+200||c.y>H+200)g.cars.splice(g.cars.indexOf(c),1);
  }
  for(const f of [...g.fx]){f.t-=dt;if(f.k==='fire'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.93;f.vy*=.93;if(hitsObs(f.x,f.y,0)){f.vx=f.vy=0}}if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.9;f.vy*=.9}if(f.k==='txt')f.y-=30*dt;if(f.t<=0)g.fx.splice(g.fx.indexOf(f),1)}
}

/* ---------- pantallas ---------- */
function showOv(html){
  $('ovc').innerHTML=html;$('ov').hidden=false;
  const b=$('go');if(b){b.onclick=()=>start(mapaId);b.focus()}
  const m=$('menu');if(m)m.onclick=showMenu;
}
function showMenu(){
  if(g)g.state='menu';
  showOv(`<h2>Cajas Aleatorias</h2>
    <p>Los zombies invadieron todo. Agarrá las cajas sorpresa y sobreviví con lo que te toque. ¡Ojo, no podés saltar!</p>
    <div class="keys">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> moverse</span>
      <span><kbd>Mouse</kbd> apuntar</span>
      <span><kbd>Clic</kbd> golpear / usar</span>
      <span><kbd>E</kbd> recoger caja</span>
      <span><kbd>F</kbd> lanzar / soltar</span>
      <span><kbd>P</kbd> pausa</span>
      <span><kbd>1</kbd>…<kbd>0</kbd> elegir espacio</span>
    </div>
    <p><b>Elegí el mapa:</b></p>
    <div class="maps">${Object.entries(MAPAS).map(([id,m])=>`<button data-map="${id}"><span>${m.nombre}</span><small>${m.desc}</small><small>Récord: ${bestOf(id)}</small></button>`).join('')}</div>`);
  const btns=document.querySelectorAll('[data-map]');
  btns.forEach(b=>b.onclick=()=>start(b.dataset.map));
  (document.querySelector(`[data-map="${mapaId}"]`)||btns[0])?.focus();
}
function gameOver(){
  g.state='over';g.tk=null;
  const nuevo=g.score>bestOf(mapaId);if(nuevo)saveBest(mapaId,g.score);
  snd(200,.6,'sawtooth',.06,.25);
  showOv(`<h2>¡Te atraparon!</h2><p>${MAPAS[mapaId].nombre}: llegaste a la oleada <b>${g.wave}</b> con <b>${g.score}</b> puntos.</p>
    <p>${nuevo?'¡Nuevo récord!':'Récord: <b>'+bestOf(mapaId)+'</b>'}</p>
    <button id="go">Jugar de nuevo</button> <button id="menu" class="sec">Elegir mapa</button>`);
}
function start(id){
  try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  if(id!==mapaId||!mapa)usarMapa(id);
  newGame();$('ov').hidden=true;cv.focus();
}
function togglePause(){
  if(g.state!=='play')return;g.paused=!g.paused;
  if(g.paused){
    showOv('<h2>Pausa</h2><p>Apretá <kbd>P</kbd> para seguir jugando.</p><button id="go">Seguir</button> <button id="menu" class="sec">Salir al menú</button>');
    $('go').onclick=togglePause;
  }else $('ov').hidden=true;
}

/* ---------- dibujo ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function icon(c,t,s){
  c.save();c.scale(s/48,s/48);
  if(t==='katana'){c.rotate(-.8);c.fillStyle='#dfe7ee';c.beginPath();c.moveTo(-4,-22);c.lineTo(3,-22);c.lineTo(3,8);c.lineTo(-4,8);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(-4,-22,2,30);c.fillStyle='#c9a227';c.fillRect(-9,8,17,4);c.fillStyle='#2a2a2a';c.fillRect(-3,12,6,14);c.fillStyle='#b23a48';for(let i=0;i<3;i++)c.fillRect(-3,14+i*4,6,2)}
  else if(t==='piedra'){c.fillStyle='#6f6a86';c.beginPath();c.ellipse(0,2,17,14,.3,0,7);c.fill();c.fillStyle='#8f89aa';c.beginPath();c.ellipse(-5,-3,8,6,.3,0,7);c.fill();c.strokeStyle='#d6b8ff';c.lineWidth=3;c.beginPath();c.arc(2,3,7,.5,5);c.stroke()}
  else if(t==='doble'){for(const [x,y] of [[-8,-6],[8,8]]){c.fillStyle='#3d6f7a';c.beginPath();c.ellipse(x,y,12,10,.3,0,7);c.fill();c.strokeStyle='#5ce1e6';c.lineWidth=3;c.beginPath();c.arc(x+1,y+1,5,.5,5);c.stroke()}c.fillStyle='#5ce1e6';c.font='800 16px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('x2',12,-12)}
  else if(t==='telequinesis'){c.strokeStyle='#b98cff';c.lineWidth=3;for(let i=1;i<=3;i++){c.globalAlpha=1-i*.22;c.beginPath();c.arc(0,0,i*7,0,7);c.stroke()}c.globalAlpha=1;c.fillStyle='#e9d8ff';c.beginPath();c.ellipse(0,0,7,5,0,0,7);c.fill();c.fillStyle='#5b2a99';c.beginPath();c.arc(0,0,3,0,7);c.fill()}
  else if(t==='saitama'){c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(-10,-14);c.lineTo(10,-14);c.lineTo(18,20);c.lineTo(-18,20);c.closePath();c.fill();c.fillStyle='#ffd23f';rr(c,-11,-16,22,30,7);c.fill();c.fillStyle='#222';c.fillRect(-11,2,22,4);c.fillStyle='#e63946';c.beginPath();c.arc(-15,-4,6,0,7);c.arc(15,-4,6,0,7);c.fill()}
  else if(t==='zanahoria'){c.rotate(.6);c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(-8,-12);c.lineTo(8,-12);c.lineTo(0,22);c.closePath();c.fill();c.strokeStyle='#c4610c';c.lineWidth=2;c.beginPath();c.moveTo(-5,-4);c.lineTo(1,-4);c.moveTo(-2,6);c.lineTo(3,6);c.stroke();c.fillStyle='#3fa34d';c.beginPath();c.ellipse(-4,-18,3,8,-.4,0,7);c.ellipse(4,-18,3,8,.4,0,7);c.fill()}
  else if(t==='fiat'){car(c,0,0,-Math.PI/2,.62)}
  else if(t==='pistola'){c.rotate(-.5);c.fillStyle='#3a3d42';c.fillRect(-14,-9,30,10);c.fillStyle='#55595f';c.fillRect(-14,-9,30,3);c.fillStyle='#2a2c30';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,18);c.restore();c.fillStyle='#222';c.fillRect(-2,1,6,5)}
  else if(t==='laser'){c.rotate(-.5);c.fillStyle='#e8eef5';rr(c,-16,-10,28,12,5);c.fill();c.fillStyle='#5ce1e6';c.fillRect(12,-7,8,6);c.fillStyle='#5ce1e688';c.beginPath();c.arc(22,-4,6,0,7);c.fill();c.fillStyle='#9aa7b5';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,17);c.restore();c.fillStyle='#5ce1e6';c.fillRect(-10,-7,12,3)}
  else if(t==='escopeta'){c.rotate(-.6);c.fillStyle='#7a4a24';c.beginPath();c.moveTo(-22,-2);c.lineTo(-6,-5);c.lineTo(-6,5);c.lineTo(-22,9);c.closePath();c.fill();c.fillStyle='#2f3236';c.fillRect(-6,-5,30,4);c.fillRect(-6,0,30,4);c.fillStyle='#7a4a24';c.fillRect(4,-6,10,12)}
  else if(t==='lanzallamas'){c.rotate(-.5);c.fillStyle='#c0392b';rr(c,-20,-6,16,22,6);c.fill();c.fillStyle='#e74c3c';c.fillRect(-18,-4,4,18);c.fillStyle='#3a3d42';c.fillRect(-6,-4,24,8);c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(18,-6);c.quadraticCurveTo(30,0,18,6);c.quadraticCurveTo(24,0,18,-6);c.fill();c.fillStyle='#ffe066';c.beginPath();c.arc(20,0,3,0,7);c.fill()}
  else if(t==='granada'){c.fillStyle='#4f6b2f';c.beginPath();c.ellipse(0,4,13,15,0,0,7);c.fill();c.strokeStyle='#3b5222';c.lineWidth=2;c.beginPath();c.moveTo(-12,4);c.lineTo(12,4);c.moveTo(0,-10);c.lineTo(0,18);c.stroke();c.fillStyle='#8a8d8f';c.fillRect(-5,-16,10,7);c.fillRect(4,-15,10,4);c.strokeStyle='#c9a227';c.lineWidth=2;c.beginPath();c.arc(-8,-14,5,0,7);c.stroke()}
  else if(t==='minas'){c.fillStyle='#3d4a36';c.beginPath();c.arc(0,0,17,0,7);c.fill();c.fillStyle='#55634c';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.fillStyle='#2a3326';for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.arc(Math.cos(a)*14,Math.sin(a)*14,2.5,0,7);c.fill()}c.fillStyle='#e63946';c.beginPath();c.arc(0,0,4,0,7);c.fill()}
  else if(t==='radar'){c.fillStyle='#0b3d1a';c.beginPath();c.arc(0,0,19,0,7);c.fill();c.strokeStyle='#3ddc84';c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,7);c.moveTo(12,0);c.arc(0,0,12,0,7);c.moveTo(0,0);c.lineTo(14,-11);c.stroke();c.fillStyle='#ff5c5c';c.beginPath();c.arc(-7,6,3,0,7);c.fill();c.fillStyle='#ffe066';c.beginPath();c.arc(6,8,3,0,7);c.fill()}
  else if(t==='chaleco'){c.fillStyle='#2e3d55';c.beginPath();c.moveTo(-16,-14);c.lineTo(-7,-18);c.lineTo(-4,-8);c.lineTo(4,-8);c.lineTo(7,-18);c.lineTo(16,-14);c.lineTo(16,18);c.lineTo(-16,18);c.closePath();c.fill();c.fillStyle='#41557a';c.fillRect(-13,-2,26,6);c.fillRect(-13,8,26,5);c.fillStyle='#c9d3e0';c.fillRect(-1,-6,2,24)}
  else if(t==='caja'){c.fillStyle='#d9a35b';rr(c,-18,-18,36,36,4);c.fill();c.fillStyle='#b9833f';c.fillRect(-18,-4,36,8);c.fillStyle='#1b1d22';c.font='800 22px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,1)}
  c.restore();
}
function car(c,x,y,a,s=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.fillStyle='#111';for(const [wx,wy] of [[-20,-18],[14,-18],[-20,13],[14,13]])c.fillRect(wx,wy,12,5);
  c.fillStyle='#d7263d';rr(c,-30,-16,60,32,9);c.fill();
  c.fillStyle='#9fd3f0';rr(c,4,-12,12,24,3);c.fill();rr(c,-24,-11,8,22,3);c.fill();
  c.fillStyle='#ff4d5e';rr(c,-14,-11,16,22,3);c.fill();
  c.fillStyle='#ffe066';c.fillRect(27,-13,4,6);c.fillRect(27,7,4,6);
  c.restore();
}
function person(c,x,y,a,body,skin,r,walk,arms,hand,lift=0){
  c.save();c.translate(x,y);
  c.fillStyle='#0004';c.beginPath();c.ellipse(4+lift*.4,5+lift,r*(1-lift/60),r*.85*(1-lift/60),0,0,7);c.fill();
  c.translate(0,-lift);c.rotate(a);
  const sw=Math.sin(walk||0)*r*.25;
  c.fillStyle=hand||skin;
  if(arms==='zombie'){c.fillRect(r*.2,-r*.85+sw*.3,r*1.15,r*.38);c.fillRect(r*.2,r*.47-sw*.3,r*1.15,r*.38)}
  else{c.beginPath();c.arc(r*.55+sw,-r*.8,r*.3,0,7);c.arc(r*.55-sw,r*.8,r*.3,0,7);c.fill()}
  c.fillStyle=body;c.beginPath();c.ellipse(0,0,r*.62,r,0,0,7);c.fill();
  c.fillStyle=skin;c.beginPath();c.arc(r*.1,0,r*.55,0,7);c.fill();
  c.restore();
}
function drawBelts(now){
  for(const b of mapa.belts){
    cx.fillStyle='#2b2d30';cx.fillRect(b.x,b.y,b.w,b.h);
    cx.save();cx.beginPath();cx.rect(b.x,b.y+5,b.w,b.h-10);cx.clip();
    const off=((now*AJUSTES.cintaVelocidad*b.dir)%30+30)%30;
    cx.fillStyle='#3d4045';for(let x=b.x-30+off;x<b.x+b.w;x+=30)cx.fillRect(x,b.y,14,b.h);
    const off2=((now*AJUSTES.cintaVelocidad*b.dir)%120+120)%120;
    cx.strokeStyle='#f2c94c66';cx.lineWidth=4;
    for(let x=b.x-120+off2;x<b.x+b.w+20;x+=120){cx.beginPath();cx.moveTo(x-8*b.dir,b.y+18);cx.lineTo(x+8*b.dir,b.y+b.h/2);cx.lineTo(x-8*b.dir,b.y+b.h-18);cx.stroke()}
    cx.restore();
    cx.fillStyle='#f2c94c';cx.fillRect(b.x,b.y,b.w,5);cx.fillRect(b.x,b.y+b.h-5,b.w,5);
  }
}
function drawPlayer(now){
  const p=g.p,it=g.bar[g.sel];
  if(p.inv>0&&Math.floor(now*20)%2)return;
  const suit=p.suit>0;
  if(suit){ // capa blanca
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);
    const flap=Math.sin(now*10)*3;
    cx.fillStyle='#f4f4f4';cx.beginPath();cx.moveTo(-2,-p.r*.95);cx.lineTo(-p.r*2.2,-p.r*1.2-flap);cx.lineTo(-p.r*2.3,p.r*1.2+flap);cx.lineTo(-2,p.r*.95);cx.closePath();cx.fill();
    cx.restore();
  }
  if(it==='katana'){
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang+(p.swing>0?(p.swing/.2-.5)*2.2:.5));
    cx.fillStyle='#dfe7ee';cx.fillRect(14,-2,34,4);cx.fillStyle='#c9a227';cx.fillRect(12,-5,3,10);cx.fillStyle='#2a2a2a';cx.fillRect(4,-2,8,4);cx.restore();
  }
  const body=p.hurt>0?'#ff5c5c':suit?'#ffd23f':p.armor>0?'#2e3d55':'#1f6feb';
  person(cx,p.x,p.y,p.ang,body,'#f1c27d',suit?p.r*1.1:p.r,p.walk,null,suit?'#e63946':null);
  if(p.armor>0&&!suit){cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.fillStyle='#41557a';cx.fillRect(-p.r*.5,-p.r*.75,p.r*.35,p.r*1.5);cx.restore()}
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);
  if(suit){cx.strokeStyle='#ffffffcc';cx.lineWidth=2;cx.beginPath();cx.arc(p.r*.15,-p.r*.05,p.r*.3,3.6,4.8);cx.stroke()}
  else{cx.fillStyle='#4a2c17';cx.beginPath();cx.arc(-1,0,p.r*.5,Math.PI*.45,Math.PI*1.55);cx.fill()}
  cx.restore();
  if(it&&it!=='katana'){cx.save();cx.translate(p.x+Math.cos(p.ang+.9)*16,p.y+Math.sin(p.ang+.9)*16);icon(cx,it,18);cx.restore()}
  if(suit){const w=36,f=p.suit/AJUSTES.saitamaSegundos;cx.fillStyle='#0008';cx.fillRect(p.x-w/2,p.y-p.r-16,w,5);cx.fillStyle='#ffd23f';cx.fillRect(p.x-w/2,p.y-p.r-16,w*f,5)}
}
function drawZombie(z){
  const T=ZT[z.t],lift=z.held?14:0;
  person(cx,z.x,z.y,z.held?z.ang+Math.sin(performance.now()/90)*.6:z.ang,z.flash>0?'#fff':T.shirt,z.flash>0?'#fff':T.skin,z.r,z.ph,'zombie',null,lift);
  if(z.t==='grandote'||z.hp<z.max){const y=z.y-z.r-12-lift;cx.fillStyle='#0008';cx.fillRect(z.x-z.r,y,z.r*2,4);cx.fillStyle='#e63946';cx.fillRect(z.x-z.r,y,z.r*2*Math.max(0,z.hp/z.max),4)}
}
function draw(){
  const dpr=window.devicePixelRatio||1,vw=cv.clientWidth,vh=cv.clientHeight;
  if(cv.width!==Math.round(vw*dpr)||cv.height!==Math.round(vh*dpr)){cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr)}
  const p=g.p,now=performance.now()/1000;
  let camX=vw>=W?(vw-W)/-2:Math.max(0,Math.min(W-vw,p.x-vw/2));
  let camY=vh>=H?(vh-H)/-2:Math.max(0,Math.min(H-vh,p.y-vh/2));
  if(mouse.sx!==undefined){g.mx=mouse.sx+camX;g.my=mouse.sy+camY}
  if(g.shake>0&&!reduceMotion){camX+=R(-8,8)*g.shake*4;camY+=R(-8,8)*g.shake*4}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#22252b';cx.fillRect(0,0,vw,vh);
  cx.setTransform(dpr,0,0,dpr,-camX*dpr,-camY*dpr);
  cx.drawImage(mapa.canvas,0,0);
  drawBelts(now);
  for(const b of g.boxes){
    if(b.held)continue;
    const near=!b.fall&&Math.hypot(b.x-p.x,b.y-p.y)<60;
    if(b.fall>0){
      const s=1+b.fall*2;
      cx.fillStyle='#0004';cx.beginPath();cx.ellipse(b.x+4,b.y+16,16/s,6/s,0,0,7);cx.fill();
      cx.save();cx.translate(b.x,b.y-b.fall*120);icon(cx,'caja',38*s*.7);cx.restore();continue;
    }
    const bob=Math.sin(b.t*3)*3;
    cx.fillStyle='#0004';cx.beginPath();cx.ellipse(b.x+4,b.y+16,16,6,0,0,7);cx.fill();
    cx.save();cx.translate(b.x,b.y+bob);icon(cx,'caja',38);cx.restore();
    if(near){cx.fillStyle='#fff';cx.font='600 13px Rubik,sans-serif';cx.textAlign='center';cx.fillText('E para abrir',b.x,b.y-28)}
  }
  for(const f of g.fx){
    if(f.k==='poof'){cx.strokeStyle=f.c;cx.lineWidth=4;cx.globalAlpha=f.t/.4;cx.beginPath();cx.arc(f.x,f.y,Math.max(1,40-f.t*70),0,7);cx.stroke();cx.globalAlpha=1}
    if(f.k==='p'){cx.fillStyle=f.c;cx.globalAlpha=Math.min(1,f.t*3);cx.fillRect(f.x-3,f.y-3,6,6);cx.globalAlpha=1}
    if(f.k==='trail'){cx.strokeStyle='#5ce1e6';cx.globalAlpha=f.t/.25;cx.lineWidth=10;cx.lineCap='round';cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
  }
  // minas en el piso
  for(const m of g.mines){
    cx.save();cx.translate(m.x,m.y);icon(cx,'minas',22);cx.restore();
    if(m.arm<=0&&Math.floor(now*3)%2){cx.fillStyle='#ff3b3b';cx.beginPath();cx.arc(m.x,m.y,4,0,7);cx.fill()}
  }
  // powerups flotando
  for(const u of g.pus){
    const bob=Math.sin(u.t*4)*4;
    cx.strokeStyle='#5ce1e6';cx.globalAlpha=.5+Math.sin(u.t*6)*.3;cx.lineWidth=3;cx.beginPath();cx.arc(u.x,u.y+bob,24,0,7);cx.stroke();cx.globalAlpha=1;
    cx.save();cx.translate(u.x,u.y+bob);icon(cx,u.k,34);cx.restore();
    cx.fillStyle='#fff';cx.font='600 12px Rubik,sans-serif';cx.textAlign='center';cx.fillText(POWERUPS[u.k].name,u.x,u.y-30+bob);
  }
  for(const z of g.zs)if(!z.held){
    drawZombie(z);
    if(z.burn>0){for(let i=0;i<3;i++){cx.fillStyle=i%2?'#ff9f1c':'#ffd23f';cx.globalAlpha=.8;cx.beginPath();cx.arc(z.x+R(-z.r*.6,z.r*.6),z.y+R(-z.r*.6,z.r*.6)-4,R(3,7),0,7);cx.fill()}cx.globalAlpha=1}
  }
  drawPlayer(now);
  for(const q of g.proj){
    if(q.k==='bala'||q.k==='perdigon'){cx.strokeStyle=q.k==='bala'?'#ffe066':'#ffb347';cx.lineWidth=q.k==='bala'?3:2;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*.018,q.y-q.vy*.018);cx.stroke();continue}
    cx.save();cx.translate(q.x,q.y);cx.rotate(q.rot);icon(cx,q.k,q.k==='katana'?34:22);cx.restore();
  }
  // granadas (suben y bajan mientras vuelan)
  for(const n of g.nades){
    const h=n.fly>0?Math.sin((1-n.fly/n.T)*Math.PI)*45:0;
    cx.fillStyle='#0004';cx.beginPath();cx.ellipse(n.x+3,n.y+6,8,4,0,0,7);cx.fill();
    cx.save();cx.translate(n.x,n.y-h);icon(cx,'granada',18+h*.15);cx.restore();
    if(Math.floor(n.fuse*8)%2){cx.fillStyle='#ff3b3b';cx.beginPath();cx.arc(n.x,n.y-h-8,3,0,7);cx.fill()}
  }
  // fuego del lanzallamas
  for(const f of g.fx)if(f.k==='fire'){const a=f.t/.38;cx.globalAlpha=a;cx.fillStyle=a>.6?'#ffe066':a>.3?'#ff9f1c':'#e63946';cx.beginPath();cx.arc(f.x,f.y,6+(1-a)*16,0,7);cx.fill()}
  cx.globalAlpha=1;
  for(const c of g.cars){
    cx.fillStyle='#ffffff22';for(let i=1;i<4;i++){cx.beginPath();cx.arc(c.x-c.vx*.02*i,c.y-c.vy*.02*i,8-i*2,0,7);cx.fill()}
    car(cx,c.x,c.y,c.a,1.15);
  }
  // telequinesis: rayo violeta y objeto levantado
  if(g.tk){
    const o=g.tk.o;
    cx.strokeStyle='#b98cff';cx.lineWidth=3;cx.globalAlpha=.6+Math.sin(now*30)*.3;
    cx.beginPath();cx.moveTo(p.x,p.y);
    for(let i=1;i<=8;i++){const t=i/8;cx.lineTo(p.x+(o.x-p.x)*t+R(-5,5),p.y+(o.y-14-p.y)*t+R(-5,5))}
    cx.stroke();cx.globalAlpha=1;
    cx.strokeStyle='#b98cff';cx.lineWidth=2;cx.beginPath();cx.arc(o.x,o.y-14,(o.r||18)+8+Math.sin(now*12)*3,0,7);cx.stroke();
    if(g.tk.kind==='z')drawZombie(o);
    else{cx.fillStyle='#0004';cx.beginPath();cx.ellipse(o.x+8,o.y+18,12,5,0,0,7);cx.fill();cx.save();cx.translate(o.x,o.y-14);icon(cx,'caja',38);cx.restore()}
  }
  for(const f of g.fx){
    if(f.k==='slash'){cx.strokeStyle='#ffffff';cx.globalAlpha=f.t/.18;cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,62,f.a-1.05,f.a+1.05);cx.stroke();cx.globalAlpha=1}
    if(f.k==='punch'){cx.fillStyle='#ffe066';cx.globalAlpha=f.t/.15;cx.beginPath();cx.arc(f.x+Math.cos(f.a)*30,f.y+Math.sin(f.a)*30,10,0,7);cx.fill();cx.globalAlpha=1}
    if(f.k==='pum'){const s=1+(.4-f.t)*2;cx.globalAlpha=Math.min(1,f.t*4);cx.fillStyle='#ffd23f';cx.beginPath();cx.arc(f.x,f.y,26*s,0,7);cx.fill();cx.fillStyle='#e63946';cx.font=`800 ${Math.round(18*s)}px Rubik,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('¡PUM!',f.x,f.y);cx.textBaseline='alphabetic';cx.globalAlpha=1}
    if(f.k==='txt'){cx.fillStyle=f.c||'#ffe066';cx.font='800 16px Rubik,sans-serif';cx.textAlign='center';cx.fillText(f.s,f.x,f.y)}
    if(f.k==='beam'){const a=f.t/.18;cx.lineCap='round';cx.globalAlpha=a;cx.strokeStyle='#5ce1e6';cx.lineWidth=10*a+2;cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
    if(f.k==='boom'){const a=f.t/.45,r=f.r*(1.1-a*.6);cx.globalAlpha=a;cx.fillStyle='#ff9f1c';cx.beginPath();cx.arc(f.x,f.y,r,0,7);cx.fill();cx.fillStyle='#ffe066';cx.beginPath();cx.arc(f.x,f.y,r*.6,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=4;cx.beginPath();cx.arc(f.x,f.y,f.r*(1.3-a*.5),0,7);cx.stroke();cx.globalAlpha=1}
  }
  // sombra del helicóptero
  if(g.heli){
    const h=g.heli;cx.save();cx.translate(h.x+30,h.y+40);cx.rotate(Math.atan2(h.vy,h.vx));
    cx.fillStyle='#0006';cx.beginPath();cx.ellipse(0,0,70,26,0,0,7);cx.fill();cx.fillRect(-170,-7,110,14);cx.fillRect(-180,-24,14,48);
    cx.rotate(h.rot);cx.fillStyle='#0004';for(let i=0;i<2;i++){cx.rotate(Math.PI/2);cx.fillRect(-130,-6,260,12)}
    cx.restore();
  }
  // mira y alcances
  if(g.state==='play'){
    const it=g.bar[g.sel];
    const reach=it==='piedra'?480:it==='doble'?AJUSTES.dobleAlcance:it==='granada'?450:0;
    if(reach){const d=Math.min(reach,Math.hypot(g.mx-p.x,g.my-p.y));cx.setLineDash([6,8]);cx.strokeStyle=it==='doble'?'#5ce1e6':it==='granada'?'#a7d66b':'#d6b8ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x+Math.cos(p.ang)*d,p.y+Math.sin(p.ang)*d);cx.stroke();cx.setLineDash([])}
    if(it==='telequinesis'&&!g.tk){cx.strokeStyle='#b98cff44';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,AJUSTES.telequinesisAlcance,0,7);cx.stroke()}
    cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(g.mx,g.my,9,0,7);cx.moveTo(g.mx-14,g.my);cx.lineTo(g.mx-5,g.my);cx.moveTo(g.mx+5,g.my);cx.lineTo(g.mx+14,g.my);cx.moveTo(g.mx,g.my-14);cx.lineTo(g.mx,g.my-5);cx.moveTo(g.mx,g.my+5);cx.lineTo(g.mx,g.my+14);cx.stroke();
  }
  cx.setTransform(dpr,0,0,dpr,0,0);
  if(p.hurt>0){cx.fillStyle='#e6394633';cx.fillRect(0,0,vw,vh)}
  if(p.radar>0)drawRadar(vw,now);
}
// Radar: pantallita verde arriba a la derecha con zombies (rojo), cajas (amarillo) y powerups (celeste)
function drawRadar(vw,now){
  const p=g.p,R0=Math.min(78,vw*.12),x=vw-R0-14,y=R0+14,esc=R0/AJUSTES.radarAlcance;
  cx.fillStyle='#04200dd9';cx.beginPath();cx.arc(x,y,R0,0,7);cx.fill();
  cx.strokeStyle='#3ddc8466';cx.lineWidth=1;
  for(const f of [.33,.66,1]){cx.beginPath();cx.arc(x,y,R0*f,0,7);cx.stroke()}
  cx.beginPath();cx.moveTo(x-R0,y);cx.lineTo(x+R0,y);cx.moveTo(x,y-R0);cx.lineTo(x,y+R0);cx.stroke();
  const sw=now*3;cx.strokeStyle='#3ddc84';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+Math.cos(sw)*R0,y+Math.sin(sw)*R0);cx.stroke();
  const dot=(ox,oy,c,r)=>{let dx=(ox-p.x)*esc,dy=(oy-p.y)*esc;const d=Math.hypot(dx,dy);if(d>R0-3){dx*=(R0-3)/d;dy*=(R0-3)/d}cx.fillStyle=c;cx.beginPath();cx.arc(x+dx,y+dy,r,0,7);cx.fill()};
  for(const b of g.boxes)dot(b.x,b.y,'#ffe066',3.5);
  for(const u of g.pus)dot(u.x,u.y,'#5ce1e6',3.5);
  for(const z of g.zs)dot(z.x,z.y,'#ff4d4d',z.t==='grandote'?4:2.5);
  cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,3,0,7);cx.fill();
  const f=p.radar/AJUSTES.radarSegundos;
  cx.fillStyle='#0008';cx.fillRect(x-R0,y+R0+6,R0*2,6);cx.fillStyle=f<.25?'#ff4d4d':'#3ddc84';cx.fillRect(x-R0,y+R0+6,R0*2*f,6);
  cx.fillStyle='#fff';cx.font='600 12px Rubik,sans-serif';cx.textAlign='center';cx.fillText('Radar '+Math.ceil(p.radar)+' s',x,y+R0+26);
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- barra rápida ---------- */
const bar=$('bar');
bar.innerHTML=Array.from({length:10},(_,i)=>`<div class="slot" data-i="${i}"><b>${(i+1)%10}</b><canvas width="64" height="64"></canvas><i></i><u><s></s></u></div>`).join('');
const slots=[...bar.children];
slots.forEach((s,i)=>s.onclick=()=>{g.sel=i;g.dirty=true});
// durabilidad: número (balas, golpes) y barrita de lo que queda
function renderBar(){
  slots.forEach((s,i)=>{
    const it=g.bar[i],def=it&&ITEMS[it];
    s.classList.toggle('on',i===g.sel);
    const c=s.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,64);
    if(it){c.translate(32,32);icon(c,it,56)}
    s.querySelector('i').textContent=def&&def.usos>1&&!def.barra?Math.ceil(g.uses[i]):'';
    const u=s.querySelector('u'),f=def&&def.usos>1?g.uses[i]/def.usos:-1;
    u.hidden=f<0;if(f>=0){u.firstChild.style.width=Math.max(0,f*100)+'%';u.firstChild.style.background=f<.25?'#e63946':f<.5?'#f2c94c':'#3ddc84'}
    s.title=it?def.name:'Vacío';
  });
  g.dirty=false;
}
let lastName='';
function updateName(){
  const it=g.bar[g.sel],u=g.uses[g.sel],def=it&&ITEMS[it];
  let n=it?def.name+(def.barra?` (${Math.round(u/def.usos*100)}%)`:def.usos?` (quedan ${Math.ceil(u)})`:''):g.p.suit>0?'Mano vacía: ¡piña de Saitama!':'Mano vacía (piña)';
  if(g.p.suit>0)n+=` · Traje de Saitama: ${Math.ceil(g.p.suit)} s`;
  if(n!==lastName){$('name').textContent=n;lastName=n}
}

/* ---------- entrada ---------- */
const keys={};
addEventListener('keydown',e=>{
  if(e.code==='KeyP'){togglePause();return}
  if(g.state==='menu'&&e.code==='Enter'&&!document.activeElement?.matches('button')){start(mapaId);return}
  if(g.state!=='play'||g.paused)return;
  keys[e.code]=true;
  const m=e.code.match(/^Digit(\d)$/);
  if(m){g.sel=(+m[1]+9)%10;g.dirty=true}
  if(e.code==='KeyE'&&!e.repeat)pickUp();
  if(e.code==='KeyF'&&!e.repeat)throwIt();
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;g.down=false;if(g.state==='play'&&!g.paused)togglePause()});
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.sx=e.clientX-r.left;mouse.sy=e.clientY-r.top});
cv.addEventListener('mousedown',e=>{if(e.button!==0||g.state!=='play'||g.paused)return;g.down=true;use()});
addEventListener('mouseup',()=>{if(g)g.down=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(g.state!=='play'||g.paused||!cv.matches(':hover'))return;e.preventDefault();g.sel=(g.sel+(e.deltaY>0?1:9))%10;g.dirty=true},{passive:false});

/* ---------- bucle ---------- */
let last=performance.now();
function loop(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;
  if(g.state==='play'&&!g.paused)update(dt);
  draw();
  if(g.dirty)renderBar();
  updateName();
  $('hpb').style.width=g.p.hp+'%';
  $('arw').hidden=!(g.p.armor>0);$('arb').style.width=g.p.armor/AJUSTES.chalecoPuntos*100+'%';
  $('wv').textContent=g.wave;$('zc').textContent=g.zs.length+g.toSpawn;$('sc').textContent=g.score;
  requestAnimationFrame(loop);
}
usarMapa('barrio');newGame();showMenu();
window.claude?.hot?.snapshot?.(()=>({mapa:mapaId}));
const boot=d=>{if(d&&MAPAS[d.mapa]&&d.mapa!==mapaId){usarMapa(d.mapa);newGame();showMenu()}requestAnimationFrame(loop)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
