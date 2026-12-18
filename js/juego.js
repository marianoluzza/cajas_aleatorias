{
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
const $=id=>document.getElementById(id);
const W=2400,H=1600,CELL=40,GW=W/CELL,GH=H/CELL;
/* ---------- mapa: El Barrio ---------- */
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=(a,b)=>a+Math.random()*(b-a);
const obs=[],trees=[];
const ROAD=110,NC=5,NR=3,BW=(W-ROAD*(NC+1))/NC,BH=(H-ROAD*(NR+1))/NR;
const ROOFS=['#c8553d','#2a9d8f','#5c6b7a','#e9b44c','#8e5572','#3d5a80'];
function hitsObs(x,y,r=0){for(const b of obs)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return true;return false}
for(let i=0;i<NC;i++)for(let j=0;j<NR;j++){
  const x=ROAD+i*(BW+ROAD),y=ROAD+j*(BH+ROAD);
  for(let k=0;k<2;k++){
    const hw=105+rnd()*45,hh=110+rnd()*80;
    const hx=x+22+k*(BW/2)+rnd()*Math.max(0,BW/2-hw-36);
    const hy=y+22+rnd()*(BH-hh-44);
    obs.push({x:hx,y:hy,w:hw,h:hh,c:ROOFS[Math.floor(rnd()*ROOFS.length)],v:rnd()<.5});
  }
  for(let t=0,n=0;t<20&&n<2;t++){
    const tx=x+30+rnd()*(BW-60),ty=y+30+rnd()*(BH-60);
    if(!hitsObs(tx,ty,40)){trees.push({x:tx,y:ty,r:20+rnd()*8});n++}
  }
}
for(const t of trees)obs.push({x:t.x-13,y:t.y-13,w:26,h:26,tree:1});

const map=document.createElement('canvas');map.width=W;map.height=H;
{
  const m=map.getContext('2d');
  m.fillStyle='#3b3f45';m.fillRect(0,0,W,H);
  // líneas de calle
  m.strokeStyle='#f2c94c';m.lineWidth=4;m.setLineDash([26,22]);
  for(let i=0;i<=NC;i++){const x=i*(BW+ROAD)+ROAD/2;m.beginPath();m.moveTo(x,0);m.lineTo(x,H);m.stroke()}
  for(let j=0;j<=NR;j++){const y=j*(BH+ROAD)+ROAD/2;m.beginPath();m.moveTo(0,y);m.lineTo(W,y);m.stroke()}
  m.setLineDash([]);
  for(let i=0;i<NC;i++)for(let j=0;j<NR;j++){
    const x=ROAD+i*(BW+ROAD),y=ROAD+j*(BH+ROAD);
    m.fillStyle='#c9c4b8';m.fillRect(x-12,y-12,BW+24,BH+24);
    m.fillStyle='#6aa84f';m.fillRect(x,y,BW,BH);
    m.fillStyle='#5f9a46';
    for(let s=0;s<40;s++)m.fillRect(x+rnd()*(BW-6),y+rnd()*(BH-4),6,3);
  }
  // cruces peatonales
  m.fillStyle='#e8e4da';
  for(let i=0;i<=NC;i++)for(let j=0;j<=NR;j++){
    const cx0=i*(BW+ROAD),cy0=j*(BH+ROAD);
    for(let s=0;s<6;s++){m.fillRect(cx0+10+s*16,cy0+ROAD+2,9,16);m.fillRect(cx0+10+s*16,cy0-18,9,16)}
  }
  for(const b of obs){
    if(b.tree)continue;
    m.fillStyle='#0004';m.fillRect(b.x+10,b.y+10,b.w,b.h);
    // vereda de entrada
    m.fillStyle='#b9b2a2';m.fillRect(b.x+b.w/2-10,b.y+b.h,20,14);
    // techo a dos aguas
    m.fillStyle=b.c;m.fillRect(b.x,b.y,b.w,b.h);
    m.fillStyle='#0003';
    if(b.v)m.fillRect(b.x+b.w/2,b.y,b.w/2,b.h);else m.fillRect(b.x,b.y+b.h/2,b.w,b.h/2);
    m.strokeStyle='#0005';m.lineWidth=3;m.beginPath();
    if(b.v){m.moveTo(b.x+b.w/2,b.y);m.lineTo(b.x+b.w/2,b.y+b.h)}else{m.moveTo(b.x,b.y+b.h/2);m.lineTo(b.x+b.w,b.y+b.h/2)}
    m.stroke();
    m.strokeStyle='#0006';m.lineWidth=2;m.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);
    // chimenea
    m.fillStyle='#7a4a3a';m.fillRect(b.x+b.w*.72,b.y+b.h*.18,14,14);
  }
  for(const t of trees){
    m.fillStyle='#0004';m.beginPath();m.arc(t.x+7,t.y+7,t.r,0,7);m.fill();
    m.fillStyle='#2f6b2f';m.beginPath();m.arc(t.x,t.y,t.r,0,7);m.fill();
    m.fillStyle='#3f8a3a';m.beginPath();m.arc(t.x-5,t.y-5,t.r*.62,0,7);m.fill();
  }
}

/* ---------- campo de persecución (los zombies esquivan casas) ---------- */
const blocked=new Uint8Array(GW*GH),dist=new Int32Array(GW*GH),Q=new Int32Array(GW*GH);
for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)blocked[y*GW+x]=hitsObs((x+.5)*CELL,(y+.5)*CELL,14)?1:0;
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
  for(let i=0;i<80;i++){
    const x=R(r,W-r),y=R(r,H-r),d=Math.hypot(x-g.p.x,y-g.p.y);
    if(d>=minD&&d<=maxD&&!hitsObs(x,y,r))return{x,y};
  }
  for(let i=0;i<200;i++){const x=R(r,W-r),y=R(r,H-r);if(!hitsObs(x,y,r)&&Math.hypot(x-g.p.x,y-g.p.y)>minD*.6)return{x,y}}
  return{x:ROAD/2,y:ROAD/2};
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

/* ---------- estado ---------- */
let g,best=0;
try{best=+localStorage.getItem('cajas_best')||0}catch(e){}
function newGame(){
  const s={x:ROAD/2+2*(BW+ROAD),y:ROAD/2+(BH+ROAD)};
  g={p:{x:s.x,y:s.y,r:14,hp:100,ang:0,inv:0,cd:0,hurt:0,swing:0},zs:[],boxes:[],proj:[],cars:[],fx:[],
     bar:Array(10).fill(null),sel:0,wave:0,toSpawn:0,spawnT:0,boxT:3,between:null,score:0,state:'play',paused:false,flowT:0,mx:s.x+100,my:s.y,down:false,dirty:true};
  for(let i=0;i<2;i++)g.boxes.push({...freeSpot(120,320,22),t:Math.random()*6});
  flow();
}
newGame();g.state='menu';

function say(t){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>m.style.opacity=0,1800)}
function banner(t){const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>b.style.opacity=0,1800)}

function randItem(){const ks=Object.keys(ITEMS);let tot=0;for(const k of ks)tot+=ITEMS[k].w;let r=Math.random()*tot;for(const k of ks){r-=ITEMS[k].w;if(r<=0)return k}return ks[0]}

function spawnZombie(){
  const r=Math.random();let t='comun';
  if(g.wave>=3&&r<.1+g.wave*.015)t='grandote';else if(g.wave>=2&&r<.4)t='corredor';
  const z=ZT[t],pos=freeSpot(560,1400,z.r+4);
  g.zs.push({...pos,t,hp:z.hp+g.wave*2,max:z.hp+g.wave*2,r:z.r,sp:z.sp*(1+g.wave*.03),kx:0,ky:0,ang:0,flash:0,ph:Math.random()*6});
}
function nextWave(){g.wave++;g.toSpawn=4+g.wave*3;g.spawnT=0;banner('Oleada '+g.wave);snd(220,.25,'sawtooth',.05,2)}

function splat(x,y,c,n=8){for(let i=0;i<n;i++){const a=Math.random()*7,s=R(40,180);g.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5,c})}}
function hurtZ(z,amt,kx,ky){
  z.hp-=amt;z.kx+=kx;z.ky+=ky;z.flash=.12;splat(z.x,z.y,'#4e7a2c',4);snd(140,.06,'square',.04,.5);
  if(z.hp<=0){
    const i=g.zs.indexOf(z);if(i>=0)g.zs.splice(i,1);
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
function consume(){g.bar[g.sel]=null;g.dirty=true}
function use(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){p.cd=.4;p.swing=.18;g.fx.push({k:'punch',x:p.x,y:p.y,a:p.ang,t:.15});melee(30,1.4,9,160);snd(300,.05,'triangle',.05,.5);return}
  if(it==='katana'){p.cd=.32;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});melee(78,2.1,38,260);snd(900,.09,'sawtooth',.03,.3);return}
  if(it==='zanahoria'){p.cd=.3;p.hp=Math.min(100,p.hp+25);consume();say('¡Ñam! +25 de vida');snd(520,.12,'triangle',.06,1.6);g.fx.push({k:'txt',x:p.x,y:p.y-24,t:.8,s:'+25',c:'#7dff8a'});return}
  throwIt();
}
function throwIt(){
  const p=g.p,it=g.bar[g.sel];
  if(p.cd>0)return;
  if(!it){say('No tenés nada en la mano');return}
  p.cd=.35;const a=p.ang,c=Math.cos(a),s=Math.sin(a);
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
function pickUp(){
  const p=g.p;let bi=-1,bd=60;
  g.boxes.forEach((b,i)=>{const d=Math.hypot(b.x-p.x,b.y-p.y);if(d<bd){bd=d;bi=i}});
  if(bi<0){say('Acercate a una caja');return}
  const slot=g.bar.indexOf(null);
  if(slot<0){say('¡Barra llena! Usá o lanzá (F) algo');snd(150,.15,'square',.04);return}
  const b=g.boxes.splice(bi,1)[0],it=randItem();g.bar[slot]=it;
  if(!g.bar[g.sel])g.sel=slot;
  g.dirty=true;say('¡Te tocó: '+ITEMS[it].name+'!');snd(660,.08,'square',.05);setTimeout(()=>snd(990,.12,'square',.05),80);
  g.fx.push({k:'poof',x:b.x,y:b.y,t:.35,c:'#d9a35b'});
}

/* ---------- actualizar ---------- */
function update(dt){
  const p=g.p,k=keys;
  p.cd=Math.max(0,p.cd-dt);p.inv=Math.max(0,p.inv-dt);p.hurt=Math.max(0,p.hurt-dt);p.swing=Math.max(0,p.swing-dt);
  let mx=(k.KeyD?1:0)-(k.KeyA?1:0),my=(k.KeyS?1:0)-(k.KeyW?1:0);
  if(mx||my){const l=Math.hypot(mx,my);p.x+=mx/l*210*dt;p.y+=my/l*210*dt;p.walk=(p.walk||0)+dt*12}
  pushOut(p,p.r);
  p.ang=Math.atan2(g.my-p.y,g.mx-p.x);
  if(g.down&&(g.bar[g.sel]==='katana'||!g.bar[g.sel]))use();

  g.flowT-=dt;if(g.flowT<=0){flow();g.flowT=.25}

  // oleadas
  if(g.toSpawn>0){g.spawnT-=dt;if(g.spawnT<=0){spawnZombie();g.toSpawn--;g.spawnT=Math.max(.25,.9-g.wave*.05)}}
  else if(!g.zs.length){
    if(g.between===null){g.between=g.wave?3:1.2;if(g.wave){banner('¡Oleada '+g.wave+' superada!');p.hp=Math.min(100,p.hp+15)}}
    g.between-=dt;if(g.between<=0){g.between=null;nextWave()}
  }
  // cajas
  g.boxT-=dt;if(g.boxT<=0){g.boxT=R(4,7);if(g.boxes.length<6)g.boxes.push({...freeSpot(150,750,22),t:0})}
  for(const b of g.boxes)b.t+=dt;

  // zombies
  for(const z of g.zs){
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
    const dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1;
    z.ang=Math.atan2(dy,dx);z.ph+=dt*z.sp/12;
    z.x+=(dx/l*z.sp+z.kx)*dt;z.y+=(dy/l*z.sp+z.ky)*dt;
    z.kx*=Math.pow(.02,dt);z.ky*=Math.pow(.02,dt);z.flash=Math.max(0,z.flash-dt);
  }
  for(let i=0;i<g.zs.length;i++)for(let j=i+1;j<g.zs.length;j++){
    const a=g.zs[i],b=g.zs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r;
    if(d<m&&d>0){const o=(m-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o}
  }
  for(const z of g.zs){
    pushOut(z,z.r);
    const d=Math.hypot(z.x-p.x,z.y-p.y);
    if(d<z.r+p.r+3&&p.inv<=0){p.hp-=ZT[z.t].dps*dt;p.hurt=.15;if(Math.random()<dt*4)snd(90,.08,'square',.04)}
  }
  if(p.hp<=0){p.hp=0;gameOver();return}

  // proyectiles
  for(const q of [...g.proj]){
    const sx=q.vx*dt,sy=q.vy*dt;q.x+=sx;q.y+=sy;q.go+=Math.hypot(sx,sy);q.rot+=dt*14;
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
    if(!gone)for(const z of g.zs)if(Math.hypot(z.x-q.x,z.y-q.y)<z.r+8){hurtZ(z,q.dmg,q.vx*.4,q.vy*.4);gone=true;break}
    if(gone){g.proj.splice(g.proj.indexOf(q),1);if(q.k==='zanahoria')splat(q.x,q.y,'#ff8c1a',6)}
  }
  // auto
  for(const c of [...g.cars]){
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.t-=dt;
    for(const z of [...g.zs])if(!c.hit.has(z)&&Math.hypot(z.x-c.x,z.y-c.y)<z.r+30){c.hit.add(z);hurtZ(z,90,c.vx*.6,c.vy*.6);snd(80,.15,'square',.06)}
    if(c.t<=0||c.x<-200||c.y<-200||c.x>W+200||c.y>H+200)g.cars.splice(g.cars.indexOf(c),1);
  }
  for(const f of [...g.fx]){f.t-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.9;f.vy*=.9}if(f.k==='txt')f.y-=30*dt;if(f.t<=0)g.fx.splice(g.fx.indexOf(f),1)}
}

function gameOver(){
  g.state='over';
  if(g.score>best){best=g.score;try{localStorage.setItem('cajas_best',best)}catch(e){}}
  snd(200,.6,'sawtooth',.06,.25);
  showOv(`<h2>¡Te atraparon!</h2><p>Llegaste a la oleada <b>${g.wave}</b> con <b>${g.score}</b> puntos.</p><p>Récord: <b>${best}</b></p><button id="go">Jugar de nuevo</button>`);
}
function showOv(html){$('ovc').innerHTML=html;$('ov').hidden=false;const b=$('go');if(b){b.onclick=start;b.focus()}}
function start(){
  try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  if(g.state!=='menu')newGame();
  g.state='play';g.paused=false;$('ov').hidden=true;cv.focus();
}
$('go').onclick=start;
function togglePause(){
  if(g.state!=='play')return;g.paused=!g.paused;
  if(g.paused)showOv('<h2>Pausa</h2><p>Apretá <kbd>P</kbd> para seguir jugando.</p><button id="go">Seguir</button>'),$('go').onclick=togglePause;
  else $('ov').hidden=true;
}

/* ---------- dibujo ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function icon(c,t,s){
  c.save();c.scale(s/48,s/48);
  if(t==='katana'){c.rotate(-.8);c.fillStyle='#dfe7ee';c.beginPath();c.moveTo(-4,-22);c.lineTo(3,-22);c.lineTo(3,8);c.lineTo(-4,8);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(-4,-22,2,30);c.fillStyle='#c9a227';c.fillRect(-9,8,17,4);c.fillStyle='#2a2a2a';c.fillRect(-3,12,6,14);c.fillStyle='#b23a48';for(let i=0;i<3;i++)c.fillRect(-3,14+i*4,6,2)}
  else if(t==='piedra'){c.fillStyle='#6f6a86';c.beginPath();c.ellipse(0,2,17,14,.3,0,7);c.fill();c.fillStyle='#8f89aa';c.beginPath();c.ellipse(-5,-3,8,6,.3,0,7);c.fill();c.strokeStyle='#d6b8ff';c.lineWidth=3;c.beginPath();c.arc(2,3,7,.5,5);c.stroke()}
  else if(t==='zanahoria'){c.rotate(.6);c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(-8,-12);c.lineTo(8,-12);c.lineTo(0,22);c.closePath();c.fill();c.strokeStyle='#c4610c';c.lineWidth=2;c.beginPath();c.moveTo(-5,-4);c.lineTo(1,-4);c.moveTo(-2,6);c.lineTo(3,6);c.stroke();c.fillStyle='#3fa34d';c.beginPath();c.ellipse(-4,-18,3,8,-.4,0,7);c.ellipse(4,-18,3,8,.4,0,7);c.fill()}
  else if(t==='fiat'){car(c,0,0,-Math.PI/2,.62)}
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
function person(c,x,y,a,body,skin,r,walk,arms){
  c.save();c.translate(x,y);
  c.fillStyle='#0004';c.beginPath();c.ellipse(4,5,r,r*.85,0,0,7);c.fill();
  c.rotate(a);
  const sw=Math.sin(walk||0)*r*.25;
  c.fillStyle=skin;
  if(arms==='zombie'){c.fillRect(r*.2,-r*.85+sw*.3,r*1.15,r*.38);c.fillRect(r*.2,r*.47-sw*.3,r*1.15,r*.38)}
  else{c.beginPath();c.arc(r*.55+sw,-r*.8,r*.3,0,7);c.arc(r*.55-sw,r*.8,r*.3,0,7);c.fill()}
  c.fillStyle=body;c.beginPath();c.ellipse(0,0,r*.62,r,0,0,7);c.fill();
  c.fillStyle=skin;c.beginPath();c.arc(r*.1,0,r*.55,0,7);c.fill();
  c.restore();
}
function draw(){
  const dpr=window.devicePixelRatio||1,vw=cv.clientWidth,vh=cv.clientHeight;
  if(cv.width!==Math.round(vw*dpr)||cv.height!==Math.round(vh*dpr)){cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr)}
  const p=g.p;
  const camX=vw>=W?(vw-W)/-2:Math.max(0,Math.min(W-vw,p.x-vw/2));
  const camY=vh>=H?(vh-H)/-2:Math.max(0,Math.min(H-vh,p.y-vh/2));
  g.camX=camX;g.camY=camY;
  if(g.sx!==undefined){g.mx=g.sx+camX;g.my=g.sy+camY}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#22252b';cx.fillRect(0,0,vw,vh);
  cx.setTransform(dpr,0,0,dpr,-camX*dpr,-camY*dpr);
  cx.drawImage(map,0,0);
  const now=performance.now()/1000;
  for(const b of g.boxes){
    const bob=Math.sin(b.t*3)*3,near=Math.hypot(b.x-p.x,b.y-p.y)<60;
    cx.fillStyle='#0004';cx.beginPath();cx.ellipse(b.x+4,b.y+16,16,6,0,0,7);cx.fill();
    cx.save();cx.translate(b.x,b.y+bob);icon(cx,'caja',38);cx.restore();
    if(near){cx.fillStyle='#fff';cx.font='600 13px Rubik,sans-serif';cx.textAlign='center';cx.fillText('E para abrir',b.x,b.y-28)}
  }
  for(const f of g.fx){
    if(f.k==='poof'){cx.strokeStyle=f.c;cx.lineWidth=4;cx.globalAlpha=f.t/.4;cx.beginPath();cx.arc(f.x,f.y,40-f.t*70,0,7);cx.stroke();cx.globalAlpha=1}
    if(f.k==='p'){cx.fillStyle=f.c;cx.globalAlpha=Math.min(1,f.t*3);cx.fillRect(f.x-3,f.y-3,6,6);cx.globalAlpha=1}
  }
  for(const z of g.zs){
    const T=ZT[z.t];
    person(cx,z.x,z.y,z.ang,z.flash>0?'#fff':T.shirt,z.flash>0?'#fff':T.skin,z.r,z.ph,'zombie');
    if(z.t==='grandote'||z.hp<z.max){cx.fillStyle='#0008';cx.fillRect(z.x-z.r,z.y-z.r-12,z.r*2,4);cx.fillStyle='#e63946';cx.fillRect(z.x-z.r,z.y-z.r-12,z.r*2*Math.max(0,z.hp/z.max),4)}
  }
  // jugador
  if(!(p.inv>0&&Math.floor(now*20)%2)){
    const it=g.bar[g.sel];
    if(it==='katana'){
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang+(p.swing>0?(p.swing/.2-.5)*2.2:.5));
      cx.fillStyle='#dfe7ee';cx.fillRect(14,-2,34,4);cx.fillStyle='#c9a227';cx.fillRect(12,-5,3,10);cx.fillStyle='#2a2a2a';cx.fillRect(4,-2,8,4);cx.restore();
    }
    person(cx,p.x,p.y,p.ang,p.hurt>0?'#ff5c5c':'#1f6feb','#f1c27d',p.r,p.walk);
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.fillStyle='#4a2c17';cx.beginPath();cx.arc(-1,0,p.r*.5,Math.PI*.45,Math.PI*1.55);cx.fill();cx.restore();
    if(it&&it!=='katana'){cx.save();cx.translate(p.x+Math.cos(p.ang+.9)*16,p.y+Math.sin(p.ang+.9)*16);icon(cx,it,18);cx.restore()}
  }
  for(const q of g.proj){cx.save();cx.translate(q.x,q.y);cx.rotate(q.rot);icon(cx,q.k,q.k==='katana'?34:22);cx.restore()}
  for(const c of g.cars){
    cx.fillStyle='#ffffff22';for(let i=1;i<4;i++){cx.beginPath();cx.arc(c.x-c.vx*.02*i,c.y-c.vy*.02*i,8-i*2,0,7);cx.fill()}
    car(cx,c.x,c.y,c.a,1.15);
  }
  for(const f of g.fx){
    if(f.k==='slash'){cx.strokeStyle='#ffffff';cx.globalAlpha=f.t/.18;cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,62,f.a-1.05,f.a+1.05);cx.stroke();cx.globalAlpha=1}
    if(f.k==='punch'){cx.fillStyle='#ffe066';cx.globalAlpha=f.t/.15;cx.beginPath();cx.arc(f.x+Math.cos(f.a)*30,f.y+Math.sin(f.a)*30,10,0,7);cx.fill();cx.globalAlpha=1}
    if(f.k==='txt'){cx.fillStyle=f.c||'#ffe066';cx.font='800 16px Rubik,sans-serif';cx.textAlign='center';cx.fillText(f.s,f.x,f.y)}
  }
  // mira y alcance de la piedra
  if(g.state==='play'){
    if(g.bar[g.sel]==='piedra'){const d=Math.min(480,Math.hypot(g.mx-p.x,g.my-p.y));cx.setLineDash([6,8]);cx.strokeStyle='#d6b8ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x+Math.cos(p.ang)*d,p.y+Math.sin(p.ang)*d);cx.stroke();cx.setLineDash([])}
    cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(g.mx,g.my,9,0,7);cx.moveTo(g.mx-14,g.my);cx.lineTo(g.mx-5,g.my);cx.moveTo(g.mx+5,g.my);cx.lineTo(g.mx+14,g.my);cx.moveTo(g.mx,g.my-14);cx.lineTo(g.mx,g.my-5);cx.moveTo(g.mx,g.my+5);cx.lineTo(g.mx,g.my+14);cx.stroke();
  }
  // viñeta de daño
  if(p.hurt>0){cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#e6394633';cx.fillRect(0,0,vw,vh)}
}

/* ---------- barra rápida ---------- */
const bar=$('bar');
bar.innerHTML=Array.from({length:10},(_,i)=>`<div class="slot" data-i="${i}"><b>${(i+1)%10}</b><canvas width="64" height="64"></canvas></div>`).join('');
const slots=[...bar.children];
slots.forEach((s,i)=>s.onclick=()=>{g.sel=i;g.dirty=true});
function renderBar(){
  slots.forEach((s,i)=>{
    s.classList.toggle('on',i===g.sel);
    const c=s.querySelector('canvas').getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,64,64);
    if(g.bar[i]){c.translate(32,32);icon(c,g.bar[i],56)}
    s.title=g.bar[i]?ITEMS[g.bar[i]].name:'Vacío';
  });
  $('name').textContent=g.bar[g.sel]?ITEMS[g.bar[g.sel]].name:'Mano vacía (piña)';
  g.dirty=false;
}

/* ---------- entrada ---------- */
const keys={};
addEventListener('keydown',e=>{
  if(e.code==='KeyP'){togglePause();return}
  if(g.state==='menu'&&e.code==='Enter'){start();return}
  if(g.state!=='play'||g.paused)return;
  keys[e.code]=true;
  const m=e.code.match(/^Digit(\d)$/);
  if(m){g.sel=(+m[1]+9)%10;g.dirty=true}
  if(e.code==='KeyE'&&!e.repeat)pickUp();
  if(e.code==='KeyF'&&!e.repeat)throwIt();
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;g.down=false;if(g.state==='play'&&!g.paused)togglePause()});
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();g.sx=e.clientX-r.left;g.sy=e.clientY-r.top});
cv.addEventListener('mousedown',e=>{if(e.button!==0||g.state!=='play'||g.paused)return;g.down=true;use()});
addEventListener('mouseup',()=>g.down=false);
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(g.state!=='play'||g.paused||!cv.matches(':hover'))return;e.preventDefault();g.sel=(g.sel+(e.deltaY>0?1:9))%10;g.dirty=true},{passive:false});

/* ---------- bucle ---------- */
let last=performance.now();
function loop(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;
  if(g.state==='play'&&!g.paused)update(dt);
  draw();
  if(g.dirty)renderBar();
  $('hpb').style.width=g.p.hp+'%';
  $('wv').textContent=g.wave;$('zc').textContent=g.zs.length+g.toSpawn;$('sc').textContent=g.score;
  requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(()=>({best}));
const boot=d=>{if(d&&d.best>best)best=d.best;requestAnimationFrame(loop)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
