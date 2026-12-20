// Mapas del juego. Cada mapa arma sus obstáculos (obs) y dibuja su fondo una sola vez.
// Para sumar un mapa nuevo: agregalo a MAPAS y escribí su función crear.
const W=2400,H=1600;
let semilla=1;
const rnd=()=>(semilla=(semilla*16807)%2147483647)/2147483647;

const MAPAS={
  barrio:{nombre:'El Barrio',desc:'Calles y casas para esconderte y despistar zombies.',semilla:11,crear:crearBarrio},
  fabrica:{nombre:'La Fábrica',desc:'Las cajas salen de las máquinas por cintas transportadoras.',semilla:23,crear:crearFabrica},
  trinchera:{nombre:'La Trinchera',desc:'Pasillos estrechos y un helicóptero que tira cajas.',semilla:37,crear:crearTrinchera},
  bosque:{nombre:'El Bosque',desc:'Ríos con corriente, lagunas que te frenan, cabañas y muchos árboles.',semilla:53,crear:crearBosque}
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
  const m={id,obs:[],belts:[],rios:[],lagunas:[],heli:false,spawn:{x:W/2,y:H/2},canvas};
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

/* ---------- El Bosque ---------- */
// Ríos: una línea con curvas (pts) y un ancho (w); el agua corre del primer punto al último.
// Puentes: círculos donde no hay corriente. Lagunas: elipses que no bloquean pero te frenan.
function segCercano(pts,x,y){ // el tramo del río más cercano a (x,y): distancia y dirección de la corriente
  let best=null;
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,l=Math.sqrt(l2);
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/l2)),d=Math.hypot(a.x+dx*t-x,a.y+dy*t-y);
    if(!best||d<best.d)best={d,ux:dx/l,uy:dy/l};
  }
  return best;
}
function rioEntre(a,b,n,amp,fase){ // puntos de a hacia b, meneándose para los costados
  const pts=[],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;
  for(let i=0;i<=n;i++){const t=i/n,o=Math.sin(t*Math.PI*2.2+fase)*amp*Math.sin(t*Math.PI);pts.push({x:a.x+dx*t+nx*o,y:a.y+dy*t+ny*o})}
  return pts;
}
function crearBosque(m,c){
  const o=m.obs,rios=m.rios,lag=m.lagunas,trees=[];
  lag.push({x:1560,y:860,rx:210,ry:140},{x:420,y:1240,rx:130,ry:85},{x:2090,y:320,rx:140,ry:95});
  // río grande de arriba a abajo; uno entra por la derecha y otro baja de la laguna chica, los dos a la laguna grande
  const f1=rnd()*6,pts1=[];for(let y=-60;y<=H+60;y+=80)pts1.push({x:820+Math.sin(y/260+f1)*130,y});
  rios.push({pts:pts1,w:84,puentes:[]});
  rios.push({pts:rioEntre({x:W+60,y:1380},{x:1690,y:960},9,55,rnd()*6),w:76,puentes:[]});
  rios.push({pts:rioEntre({x:2010,y:390},{x:1650,y:740},6,35,rnd()*6),w:64,puentes:[]});
  // puentes (en el medio de un tramo, cruzando el río)
  const puente=(r,i)=>{const a=r.pts[i],b=r.pts[i+1];r.puentes.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,a:Math.atan2(b.y-a.y,b.x-a.x),r:r.w/2+14})};
  puente(rios[0],6);puente(rios[0],15);puente(rios[1],4);
  const enAgua=(x,y,mg)=>lag.some(l=>((x-l.x)/(l.rx+mg))**2+((y-l.y)/(l.ry+mg))**2<1)||rios.some(r=>segCercano(r.pts,x,y).d<r.w/2+mg);
  const centro={x:W/2+150,y:H/2};
  // cabañas: pocas
  for(let t=0,n=0;t<300&&n<6;t++){
    const w=120+rnd()*50,h=100+rnd()*40,x=80+rnd()*(W-w-160),y=80+rnd()*(H-h-160);
    let ok=!choca(o,x+w/2,y+h/2,Math.max(w,h)+60)&&Math.hypot(x+w/2-centro.x,y+h/2-centro.y)>260;
    for(let k=0;k<=4&&ok;k++)for(let j=0;j<=4&&ok;j++)if(enAgua(x+w*k/4,y+h*j/4,45))ok=false;
    if(ok){o.push({x,y,w,h,k:'cabana',v:rnd()<.5});n++}
  }
  // muchos árboles
  for(let t=0;t<1500&&trees.length<85;t++){
    const x=40+rnd()*(W-80),y=40+rnd()*(H-80),r=18+rnd()*12;
    if(enAgua(x,y,r+10)||choca(o,x,y,r+30)||Math.hypot(x-centro.x,y-centro.y)<180)continue;
    if(trees.some(q=>Math.hypot(q.x-x,q.y-y)<q.r+r+26))continue;
    trees.push({x,y,r,pino:rnd()<.45});
  }
  for(const t of trees)o.push({x:t.x-13,y:t.y-13,w:26,h:26,tree:1});

  // pasto
  c.fillStyle='#4f7d3a';c.fillRect(0,0,W,H);
  c.fillStyle='#46713a';for(let k=0;k<70;k++){c.beginPath();c.ellipse(rnd()*W,rnd()*H,40+rnd()*90,25+rnd()*50,rnd()*3,0,7);c.fill()}
  c.fillStyle='#5a8a40';for(let k=0;k<600;k++)c.fillRect(rnd()*W,rnd()*H,6,3);
  for(let k=0;k<160;k++){c.fillStyle=['#f2efe8','#ffd23f','#e27fb0'][k%3];c.beginPath();c.arc(rnd()*W,rnd()*H,2.5,0,7);c.fill()}
  // lagunas
  for(const l of lag){
    c.fillStyle='#b9a56a';c.beginPath();c.ellipse(l.x,l.y,l.rx+12,l.ry+12,0,0,7);c.fill();
    c.fillStyle='#3e7fb3';c.beginPath();c.ellipse(l.x,l.y,l.rx,l.ry,0,0,7);c.fill();
    c.fillStyle='#4f92c4';c.beginPath();c.ellipse(l.x-l.rx*.1,l.y-l.ry*.1,l.rx*.65,l.ry*.6,0,0,7);c.fill();
    for(let k=0;k<5;k++){const a=rnd()*7,d=.3+rnd()*.5,x=l.x+Math.cos(a)*l.rx*d,y=l.y+Math.sin(a)*l.ry*d,r=7+rnd()*5;
      c.fillStyle='#4f9a4a';c.beginPath();c.moveTo(x,y);c.arc(x,y,r,.4,Math.PI*2-.2);c.closePath();c.fill()} // nenúfares
    c.strokeStyle='#3d6b2a';c.lineWidth=2;
    for(let k=0;k<14;k++){const a=rnd()*7,x=l.x+Math.cos(a)*(l.rx+4),y=l.y+Math.sin(a)*(l.ry+4);c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*6-3,y-12-rnd()*8);c.stroke()} // juncos
  }
  // ríos
  const trazo=(r,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke()};
  for(const r of rios)trazo(r,'#b9a56a',r.w+20);
  for(const r of rios)trazo(r,'#3e7fb3',r.w);
  for(const r of rios)trazo(r,'#4f92c4',r.w*.45);
  c.lineCap='butt';
  // puentes de madera
  for(const r of rios)for(const b of r.puentes){
    c.save();c.translate(b.x,b.y);c.rotate(b.a);
    c.fillStyle='#0004';c.fillRect(-26,-r.w/2-14,60,r.w+28);
    for(let k=-26;k<26;k+=10){c.fillStyle=k%20?'#9a6a3a':'#8a5a2e';c.fillRect(k,-r.w/2-18,9,r.w+36)}
    c.fillStyle='#6e4524';c.fillRect(-28,-r.w/2-20,56,5);c.fillRect(-28,r.w/2+15,56,5);
    c.restore();
  }
  // cabañas de troncos
  for(const b of o){
    if(b.k!=='cabana')continue;
    c.fillStyle='#0004';c.fillRect(b.x+10,b.y+10,b.w,b.h);
    c.fillStyle='#8a5a32';c.fillRect(b.x-6,b.y-6,b.w+12,b.h+12);
    c.fillStyle='#6b3a26';c.fillRect(b.x,b.y,b.w,b.h);
    c.fillStyle='#5a301f';if(b.v)c.fillRect(b.x+b.w/2,b.y,b.w/2,b.h);else c.fillRect(b.x,b.y+b.h/2,b.w,b.h/2);
    c.strokeStyle='#4a2616';c.lineWidth=2;c.beginPath();
    if(b.v){for(let y=b.y+12;y<b.y+b.h;y+=14){c.moveTo(b.x,y);c.lineTo(b.x+b.w,y)}c.moveTo(b.x+b.w/2,b.y);c.lineTo(b.x+b.w/2,b.y+b.h)}
    else{for(let x=b.x+12;x<b.x+b.w;x+=14){c.moveTo(x,b.y);c.lineTo(x,b.y+b.h)}c.moveTo(b.x,b.y+b.h/2);c.lineTo(b.x+b.w,b.y+b.h/2)}
    c.stroke();
    c.fillStyle='#7d7d7d';c.fillRect(b.x+b.w*.15,b.y+b.h*.15,18,18);c.fillStyle='#5a5a5a';c.fillRect(b.x+b.w*.15+4,b.y+b.h*.15+4,10,10); // chimenea
    c.fillStyle='#6e4524';c.fillRect(b.x+b.w/2-11,b.y+b.h+6,22,12); // escalón de la puerta
  }
  // árboles: redondos y pinos
  for(const t of trees){
    c.fillStyle='#0005';c.beginPath();c.arc(t.x+7,t.y+7,t.r,0,7);c.fill();
    if(t.pino){
      for(const [k,col] of [[1,'#1f4f2a'],[.7,'#2a6436'],[.4,'#357a42']]){c.fillStyle=col;c.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=t.r*k*(i%2?.72:1);c.lineTo(t.x+Math.cos(a)*rr,t.y+Math.sin(a)*rr)}c.closePath();c.fill()}
    }else{
      c.fillStyle='#2f6b2f';c.beginPath();c.arc(t.x,t.y,t.r,0,7);c.fill();
      c.fillStyle='#3f8a3a';c.beginPath();c.arc(t.x-5,t.y-5,t.r*.62,0,7);c.fill();
    }
  }
  m.spawn=centro;
}
