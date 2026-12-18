// Mapas del juego. Cada mapa arma sus obstáculos (obs) y dibuja su fondo una sola vez.
// Para sumar un mapa nuevo: agregalo a MAPAS y escribí su función crear.
const W=2400,H=1600;
let semilla=1;
const rnd=()=>(semilla=(semilla*16807)%2147483647)/2147483647;

const MAPAS={
  barrio:{nombre:'El Barrio',desc:'Calles y casas para esconderte y despistar zombies.',semilla:11,crear:crearBarrio},
  fabrica:{nombre:'La Fábrica',desc:'Las cajas salen de las máquinas por cintas transportadoras.',semilla:23,crear:crearFabrica},
  trinchera:{nombre:'La Trinchera',desc:'Pasillos estrechos y un helicóptero que tira cajas.',semilla:37,crear:crearTrinchera}
};

function choca(obs,x,y,r=0){
  for(const b of obs)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return true;
  return false;
}
function lugarLibre(obs,x,y,r){
  for(let d=0;d<900;d+=20)for(let a=0;a<6.28;a+=.4){
    const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(px>r&&py>r&&px<W-r&&py<H-r&&!choca(obs,px,py,r))return{x:px,y:py};
  }
  return{x,y};
}
function crearMapa(id){
  const def=MAPAS[id];semilla=def.semilla;
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const m={id,obs:[],belts:[],heli:false,spawn:{x:W/2,y:H/2},canvas};
  def.crear(m,canvas.getContext('2d'));
  m.spawn=lugarLibre(m.obs,m.spawn.x,m.spawn.y,22);
  return m;
}

/* ---------- El Barrio ---------- */
function crearBarrio(m,c){
  const o=m.obs,trees=[];
  const ROAD=110,NC=5,NR=3,BW=(W-ROAD*(NC+1))/NC,BH=(H-ROAD*(NR+1))/NR;
  const ROOFS=['#c8553d','#2a9d8f','#5c6b7a','#e9b44c','#8e5572','#3d5a80'];
  for(let i=0;i<NC;i++)for(let j=0;j<NR;j++){
    const x=ROAD+i*(BW+ROAD),y=ROAD+j*(BH+ROAD);
    for(let k=0;k<2;k++){
      const hw=105+rnd()*45,hh=110+rnd()*80;
      const hx=x+22+k*(BW/2)+rnd()*Math.max(0,BW/2-hw-36);
      const hy=y+22+rnd()*(BH-hh-44);
      o.push({x:hx,y:hy,w:hw,h:hh,c:ROOFS[Math.floor(rnd()*ROOFS.length)],v:rnd()<.5});
    }
    for(let t=0,n=0;t<20&&n<2;t++){
      const tx=x+30+rnd()*(BW-60),ty=y+30+rnd()*(BH-60);
      if(!choca(o,tx,ty,40)){trees.push({x:tx,y:ty,r:20+rnd()*8});n++}
    }
  }
  for(const t of trees)o.push({x:t.x-13,y:t.y-13,w:26,h:26,tree:1});

  c.fillStyle='#3b3f45';c.fillRect(0,0,W,H);
  c.strokeStyle='#f2c94c';c.lineWidth=4;c.setLineDash([26,22]);
  for(let i=0;i<=NC;i++){const x=i*(BW+ROAD)+ROAD/2;c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  for(let j=0;j<=NR;j++){const y=j*(BH+ROAD)+ROAD/2;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.setLineDash([]);
  for(let i=0;i<NC;i++)for(let j=0;j<NR;j++){
    const x=ROAD+i*(BW+ROAD),y=ROAD+j*(BH+ROAD);
    c.fillStyle='#c9c4b8';c.fillRect(x-12,y-12,BW+24,BH+24);
    c.fillStyle='#6aa84f';c.fillRect(x,y,BW,BH);
    c.fillStyle='#5f9a46';
    for(let s=0;s<40;s++)c.fillRect(x+rnd()*(BW-6),y+rnd()*(BH-4),6,3);
  }
  c.fillStyle='#e8e4da';
  for(let i=0;i<=NC;i++)for(let j=0;j<=NR;j++){
    const x0=i*(BW+ROAD),y0=j*(BH+ROAD);
    for(let s=0;s<6;s++){c.fillRect(x0+10+s*16,y0+ROAD+2,9,16);c.fillRect(x0+10+s*16,y0-18,9,16)}
  }
  for(const b of o){
    if(b.tree)continue;
    c.fillStyle='#0004';c.fillRect(b.x+10,b.y+10,b.w,b.h);
    c.fillStyle='#b9b2a2';c.fillRect(b.x+b.w/2-10,b.y+b.h,20,14);
    c.fillStyle=b.c;c.fillRect(b.x,b.y,b.w,b.h);
    c.fillStyle='#0003';
    if(b.v)c.fillRect(b.x+b.w/2,b.y,b.w/2,b.h);else c.fillRect(b.x,b.y+b.h/2,b.w,b.h/2);
    c.strokeStyle='#0005';c.lineWidth=3;c.beginPath();
    if(b.v){c.moveTo(b.x+b.w/2,b.y);c.lineTo(b.x+b.w/2,b.y+b.h)}else{c.moveTo(b.x,b.y+b.h/2);c.lineTo(b.x+b.w,b.y+b.h/2)}
    c.stroke();
    c.strokeStyle='#0006';c.lineWidth=2;c.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);
    c.fillStyle='#7a4a3a';c.fillRect(b.x+b.w*.72,b.y+b.h*.18,14,14);
  }
  for(const t of trees){
    c.fillStyle='#0004';c.beginPath();c.arc(t.x+7,t.y+7,t.r,0,7);c.fill();
    c.fillStyle='#2f6b2f';c.beginPath();c.arc(t.x,t.y,t.r,0,7);c.fill();
    c.fillStyle='#3f8a3a';c.beginPath();c.arc(t.x-5,t.y-5,t.r*.62,0,7);c.fill();
  }
  m.spawn={x:ROAD/2+2*(BW+ROAD),y:ROAD/2+(BH+ROAD)};
}

/* ---------- La Fábrica ---------- */
function crearFabrica(m,c){
  const o=m.obs,E=28;
  c.fillStyle='#8a8d8f';c.fillRect(0,0,W,H);
  c.strokeStyle='#7d8082';c.lineWidth=2;
  for(let x=0;x<W;x+=80){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  for(let y=0;y<H;y+=80){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.fillStyle='#0000001c';
  for(let k=0;k<40;k++){c.beginPath();c.ellipse(rnd()*W,rnd()*H,20+rnd()*50,10+rnd()*25,rnd()*3,0,7);c.fill()}
  o.push({x:0,y:0,w:W,h:E,k:'pared'},{x:0,y:H-E,w:W,h:E,k:'pared'},{x:0,y:0,w:E,h:H,k:'pared'},{x:W-E,y:0,w:E,h:H,k:'pared'});
  // tres cintas transportadoras; cada una tiene una máquina en el inicio que larga cajas
  [400,800,1200].forEach((cy,i)=>{
    const dir=i%2?-1:1,b={x:300,y:cy-32,w:1800,h:64,dir};
    b.sx=dir>0?b.x+24:b.x+b.w-24;
    m.belts.push(b);
    o.push({x:dir>0?b.x-130:b.x+b.w+10,y:cy-60,w:120,h:120,k:'maquina'});
    c.strokeStyle='#e0b000';c.lineWidth=3;c.setLineDash([14,10]);
    c.strokeRect(b.x-8,b.y-12,b.w+16,b.h+24);c.setLineDash([]);
  });
  for(const ry of [600,1000])for(let x=140;x<W-260;x+=250)if(rnd()<.72){
    const w=80+rnd()*80,h=60+rnd()*50;
    o.push({x:x+rnd()*70,y:ry-h/2,w,h,k:rnd()<.55?'cajon':'maquina'});
  }
  for(const ry of [190,1410])for(let x=160;x<W-300;x+=360)if(rnd()<.6){
    const w=90+rnd()*90,h=70+rnd()*40;
    o.push({x:x+rnd()*100,y:ry-h/2,w,h,k:'cajon'});
  }
  for(const b of o)bloqueFabrica(c,b);
  m.spawn={x:W/2,y:600};
}
function bloqueFabrica(c,b){
  c.fillStyle='#0004';c.fillRect(b.x+8,b.y+8,b.w,b.h);
  if(b.k==='pared'){c.fillStyle='#4a4e53';c.fillRect(b.x,b.y,b.w,b.h);return}
  if(b.k==='cajon'){
    c.fillStyle='#a0703c';c.fillRect(b.x,b.y,b.w,b.h);
    c.strokeStyle='#6e4a22';c.lineWidth=3;c.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4);
    c.beginPath();c.moveTo(b.x+4,b.y+4);c.lineTo(b.x+b.w-4,b.y+b.h-4);c.moveTo(b.x+b.w-4,b.y+4);c.lineTo(b.x+4,b.y+b.h-4);c.stroke();
    return;
  }
  c.fillStyle='#4a5a6a';c.fillRect(b.x,b.y,b.w,b.h);
  c.save();c.beginPath();c.rect(b.x,b.y,b.w,14);c.clip();
  c.fillStyle='#f2c94c';
  for(let x=b.x-14;x<b.x+b.w;x+=20){c.beginPath();c.moveTo(x,b.y+14);c.lineTo(x+10,b.y);c.lineTo(x+20,b.y);c.lineTo(x+10,b.y+14);c.fill()}
  c.restore();
  c.fillStyle='#6b7d8f';c.beginPath();c.arc(b.x+b.w/2,b.y+b.h/2+6,Math.min(b.w,b.h)/4,0,7);c.fill();
  c.fillStyle='#e63946';c.fillRect(b.x+b.w-16,b.y+b.h-14,8,8);
}

/* ---------- La Trinchera ---------- */
function crearTrinchera(m,c){
  const T=160,C=W/T,F=H/T,cav=new Uint8Array(C*F),o=m.obs;
  const es=(i,j)=>i>=0&&j>=0&&i<C&&j<F&&cav[j*C+i]===1;
  const cavar=(i,j)=>{if(i>=0&&j>=0&&i<C&&j<F)cav[j*C+i]=1};
  for(const j of [1,5,8])for(let i=1;i<C-1;i++)cavar(i,j);
  const unir=(j0,j1,n)=>{
    const cols=new Set();let t=0;
    while(cols.size<n&&t++<50)cols.add(1+Math.floor(rnd()*(C-2)));
    for(const i of cols)for(let j=j0;j<=j1;j++)cavar(i,j);
  };
  unir(1,5,3);unir(5,8,3);
  for(let t=0,n=0;t<80&&n<12;t++){
    const i=Math.floor(rnd()*C),j=Math.floor(rnd()*F);
    if(!es(i,j)&&(es(i-1,j)||es(i+1,j)||es(i,j-1)||es(i,j+1))){cavar(i,j);n++}
  }
  // todo lo que no es trinchera es tierra (obstáculo)
  for(let j=0;j<F;j++){let i=0;while(i<C){if(es(i,j)){i++;continue}const i0=i;while(i<C&&!es(i,j))i++;o.push({x:i0*T,y:j*T,w:(i-i0)*T,h:T})}}

  c.fillStyle='#6b7a3a';c.fillRect(0,0,W,H);
  c.fillStyle='#5d6b31';for(let k=0;k<500;k++)c.fillRect(rnd()*W,rnd()*H,8,4);
  for(let j=0;j<F;j++)for(let i=0;i<C;i++)if(es(i,j)){
    const x=i*T,y=j*T;
    c.fillStyle='#4a3826';c.fillRect(x,y,T,T);
    c.fillStyle='#3e2f20';
    for(let k=0;k<6;k++){c.beginPath();c.ellipse(x+rnd()*T,y+rnd()*T,10+rnd()*14,5+rnd()*6,rnd()*3,0,7);c.fill()}
    const hor=es(i-1,j)||es(i+1,j);
    c.fillStyle='#7a5a36';
    for(let k=0;k<5;k++){if(hor)c.fillRect(x+k*32+3,y+T/2-22,26,44);else c.fillRect(x+T/2-22,y+k*32+3,44,26)}
  }
  c.fillStyle='#c2b280';c.strokeStyle='#8a7a50';c.lineWidth=2;
  for(let j=0;j<F;j++)for(let i=0;i<C;i++)if(es(i,j)){
    const x=i*T,y=j*T;
    if(!es(i,j-1))bolsas(c,x,y-14,T,true);
    if(!es(i,j+1))bolsas(c,x,y+T,T,true);
    if(!es(i-1,j))bolsas(c,x-14,y,T,false);
    if(!es(i+1,j))bolsas(c,x+T,y,T,false);
  }
  c.strokeStyle='#2b2b2b';c.lineWidth=2;
  for(const b of o)for(let k=0;k<Math.floor(b.w/320);k++){
    const x=b.x+40+rnd()*(b.w-80),y=b.y+40+rnd()*(b.h-80);
    c.beginPath();c.moveTo(x-12,y-12);c.lineTo(x+12,y+12);c.moveTo(x+12,y-12);c.lineTo(x-12,y+12);c.moveTo(x-20,y);c.lineTo(x+20,y);c.stroke();
  }
  m.heli=true;
  m.spawn={x:7.5*T,y:5.5*T};
}
function bolsas(c,x,y,L,hor){
  for(let k=0;k<L;k+=22){c.beginPath();if(hor)c.roundRect(x+k,y+1,20,12,5);else c.roundRect(x+1,y+k,12,20,5);c.fill();c.stroke()}
}
