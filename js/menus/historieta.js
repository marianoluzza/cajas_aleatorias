// Historieta (?menu=5): el menú es una página de cómic. Cada botón es una viñeta quieta, justo antes de que pase algo, y al apuntarla pasa.
// Cada viñeta es un <button> recortado en diagonal (solo la zona que se toca y el cartel) sobre un canvas más grande que él: por eso los personajes pueden salirse del cuadro sin robarle el clic al de al lado.
(()=>{
const TINTA='#17120e',PAPEL='#fff6df',LAPIZ='#86b4d8',ROJO='#e8262a',AMARILLO='#ffd21f';
const SFX='Bangers,Impact,"Arial Black",sans-serif',LETRA='"Comic Neue","Comic Sans MS","Chalkboard SE",sans-serif';
const M=96,CALLE=9,BORDE=7; // px: cuánto se puede salir un dibujo de su viñeta, separación entre viñetas y margen de la hoja
const {sin,cos,PI,abs,min,max,floor,hypot}=Math;

/* ---------- letras: sin internet quedan las de reserva y no frenan nada ---------- */
document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap" media="print" onload="this.media=\'all\'">');
document.head.lastChild.addEventListener('load',()=>Promise.all([document.fonts.load('40px Bangers','¡Á'),document.fonts.load('700 16px "Comic Neue"','¡Á')]).then(()=>acomodar()).catch(()=>{}));

/* ---------- lo que se está dibujando ahora ---------- */
// t: segundos desde que se apuntó a la viñeta (0 = congelada). T: reloj. A y B: media anchura y altura de la viñeta, en unidades de su dibujo (0,0 = abajo al medio)
let c,P,t=0,T=0,A=0,B=0,hervor=0,boceto=false,silueta=false;
let raton=[innerWidth/2,innerHeight/3];
const lim=(v,a=0,b=1)=>max(a,min(b,v)),va=(a,b,v=t)=>lim((v-a)/(b-a)),mez=(a,b,k)=>a+(b-a)*k,suave=k=>k*k*(3-2*k);
const rebote=k=>k<=0?0:k>=1?1:1+2.9*(k-1)**3+1.9*(k-1)**2; // se pasa un poco y vuelve
const sale=(a,d=.22)=>rebote(va(a,a+d)),dura=(a,b,d=.12)=>t<a?0:t<b?rebote(va(a,a+.2)):1-va(b,b+d); // aparece en a (y se va en b)
const azar=i=>{const v=sin(i*127.1+hervor*311.7)*43758.5453;return v-floor(v)-.5},fijo=i=>{const v=sin(i*91.7+7)*9871.33;return v-floor(v)};
const tono=col=>boceto?'#fffdf6':silueta?TINTA:col;
const aMirar=(x,y)=>{const dx=raton[0]-(P.x+P.w/2+x*P.s),dy=raton[1]-(P.y+P.h+y*P.s),d=hypot(dx,dy)||1,k=min(1,d/90);return[dx/d*k,dy/d*k]};

/* ---------- la tinta ---------- */
// La línea sale más gorda abajo a la derecha, como con pincel: el mismo trazo dos veces, corrido
function pinta(p,fill,lw=3,peso=1.5){
  c.lineJoin='round';
  if(boceto){c.fillStyle='#fffdf6';if(fill)c.fill(p);c.strokeStyle=LAPIZ;c.lineWidth=1.5;c.stroke(p);return}
  if(lw&&!silueta){c.strokeStyle=TINTA;c.lineWidth=lw;c.save();c.translate(peso*.6,peso);c.stroke(p);c.restore()}
  if(fill){c.fillStyle=tono(fill);c.fill(p)}
  if(lw&&!silueta)c.stroke(p);
}
function blando(L,q=1){ // curva cerrada que pasa cerca de los puntos, con el pulso de la mano
  const p=new Path2D(),J=L.map(([x,y],i)=>[x+azar(i+L.length)*q,y+azar(i*3+1)*q]),n=J.length;
  for(let i=0;i<=n;i++){const a=J[i%n],b=J[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i)p.quadraticCurveTo(...a,...m);else p.moveTo(...m)}
  p.closePath();return p;
}
function duro(L,q=1){const p=new Path2D();L.forEach(([x,y],i)=>p.lineTo(x+azar(i+L.length)*q,y+azar(i*3+1)*q));p.closePath();return p}
function ova(x,y,rx,ry=rx,rot=0,q=.7){const p=new Path2D();p.ellipse(x,y,max(.1,rx+azar(x+rx)*q),max(.1,ry+azar(y+ry)*q),rot,0,7);return p}
const caj=(x,y,w,h,q=1)=>duro([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],q);
function linea(L,lw=3,col=TINTA){if(silueta)return;c.strokeStyle=boceto?LAPIZ:col;c.lineWidth=boceto?1.5:lw;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...L[0]);if(L.length===3)c.quadraticCurveTo(...L[1],...L[2]);else for(const q of L.slice(1))c.lineTo(...q);c.stroke()}
function extremidad(L,col,an){
  const p=new Path2D();p.moveTo(...L[0]);p.quadraticCurveTo(...L[1],...L[2]);c.lineCap='round';
  c.strokeStyle=boceto?LAPIZ:TINTA;c.lineWidth=an+(boceto?3:6);c.stroke(p);c.strokeStyle=tono(col);c.lineWidth=an;c.stroke(p);
}
function trama(p,col,ex,ey,rx,ry){ // sombra de puntitos en todo lo de p que queda afuera de una elipse
  if(boceto||silueta)return;
  const q=new Path2D();q.rect(-400,-400,800,800);q.ellipse(ex,ey,rx,ry,0,0,7);c.save();c.clip(p);c.fillStyle=puntitos(col);c.fill(q,'evenodd');c.restore();
}
const patrones={};
function puntitos(col){
  if(patrones[col])return patrones[col];
  const o=document.createElement('canvas'),x=o.getContext('2d');o.width=o.height=24;x.fillStyle=col;for(const [a,b] of [[6,6],[18,18]]){x.beginPath();x.arc(a,b,5.4,0,7);x.fill()}
  const pt=x.createPattern(o,'repeat');pt.setTransform(new DOMMatrix().scale(.24));return patrones[col]=pt;
}

/* ---------- fondos ---------- */
const lleno=col=>{c.fillStyle=boceto?'#fffdf6':col;c.fillRect(-A-9,-B-9,2*A+18,B+18)};
function puntos(col,paso,radio){
  if(boceto)return;c.fillStyle=col;c.beginPath();
  for(let y=0,f=0;y>-B-paso;y-=paso*.62,f++)for(let x=-A-paso+(f%2)*paso/2;x<A+paso;x+=paso){const r=radio(x,y);if(r>.3){c.moveTo(x+r,y);c.arc(x,y,r,0,7)}}
  c.fill();
}
function abanico(x,y,n,col,giro=0){if(boceto)return;c.fillStyle=col;c.beginPath();const R=A*2+B*2;for(let i=0;i<n;i++){const a=giro+i/n*2*PI,b=a+PI/n;c.moveTo(x,y);c.lineTo(x+cos(a)*R,y+sin(a)*R);c.lineTo(x+cos(b)*R,y+sin(b)*R)}c.fill()}
// Líneas de acción que vienen de los bordes hacia un punto
function rayos(x,y,r,col=TINTA,n=44,an=5){if(boceto)return;c.fillStyle=col;c.beginPath();const R=A+B;for(let i=0;i<n;i++){const a=(i+azar(i)*.8)/n*2*PI,q=r*(1.1+azar(i+50)*.7),d=an/R*(1+azar(i+9));c.moveTo(x+cos(a)*q,y+sin(a)*q);c.lineTo(x+cos(a-d)*R*1.3,y+sin(a-d)*R*1.3);c.lineTo(x+cos(a+d)*R*1.3,y+sin(a+d)*R*1.3)}c.fill()}
function veloz(x,y,largo,alto,n=6,col=TINTA){if(boceto)return;c.fillStyle=col;for(let i=0;i<n;i++){const yy=y+(i/(n-1||1)-.5)*alto+azar(i)*5,l=largo*(.6+azar(i+7)*.8);c.beginPath();c.moveTo(x,yy-1.6);c.lineTo(x+l,yy);c.lineTo(x,yy+1.6);c.fill()}}

/* ---------- letras dibujadas ---------- */
function onoma(txt,x,y,tam,{ang=-.1,col=AMARILLO,k=1,curva=.1,sombra=.09}={}){
  if(k<=.02)return;
  c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);c.font=tam+'px '+SFX;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const L=[...txt],an=L.map(l=>c.measureText(l).width*1.05),W=an.reduce((a,b)=>a+b,0);
  for(const paso of [0,1,2]){
    let px=-W/2;
    L.forEach((l,i)=>{
      const m=px+an[i]/2,u=m/(W/2||1);px+=an[i];c.save();c.translate(m,(u*u-.4)*tam*curva*2.2+(i%2?-1:1)*tam*.03);c.rotate(u*curva+azar(i)*.03);
      if(paso===0){c.translate(tam*sombra,tam*sombra*1.3);c.strokeStyle=c.fillStyle=TINTA;c.lineWidth=tam*.2;c.strokeText(l,0,0);c.fillText(l,0,0)}
      else if(paso===1){c.strokeStyle=TINTA;c.lineWidth=tam*.2;c.strokeText(l,0,0)}
      else{c.fillStyle=col;c.fillText(l,0,0)}
      c.restore();
    });
  }
  c.restore();
}
function estallido(x,y,r1,r2,n,col,k=1,lw=3){if(k<=.02)return;const L=[];for(let i=0;i<n*2;i++){const a=i/n*PI+.3,r=(i%2?r1:r2*(.82+fijo(i)*.36))*k;L.push([x+cos(a)*r*1.25,y+sin(a)*r])}pinta(duro(L,1.5),col,lw)}
// Globo. cola: hacia dónde apunta (en unidades de la viñeta). Se corre solo para no salirse de la hoja
function globo(txt,x,y,cola,k=1,{tam=16,tipo='',col='#fff'}={}){
  if(k<=.02)return;
  const L=txt.split('\n');c.save();c.font=(tipo==='grito'?tam*1.25:tam)+'px '+(tipo==='grito'?SFX:LETRA);if(tipo!=='grito')c.font='700 '+c.font;
  const alto=tam*(tipo==='grito'?1.3:1.1),rx=max(...L.map(l=>c.measureText(l).width))/2+tam*(tipo==='grito'?1.1:.8),ry=L.length*alto/2+tam*(tipo==='grito'?.85:.6),z=P.s,px=P.x+P.w/2,py=P.y+P.h;
  x=lim(x,(6-px)/z+rx,((P===ilus?P.x+P.w-14:innerWidth-6)-px)/z-rx);y=lim(y,(6-py)/z+ry,(innerHeight-6-py)/z-ry);
  c.translate(x,y);c.scale(k,k);
  const p=new Path2D(),dx=cola[0]-x,dy=cola[1]-y,d=hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,an=min(rx,ry)*.42;
  if(tipo==='grito'){const n=13;for(let i=0;i<n*2;i++){const a=i/n*PI,q=i%2?.98:1.24+azar(i)*.1;p.lineTo(cos(a)*rx*q,sin(a)*ry*q)}p.closePath()}
  else if(tipo==='piensa'){const n=9;for(let i=0;i<n;i++){const a=i/n*2*PI;p.moveTo(cos(a)*rx*.72,sin(a)*ry*.66);p.arc(cos(a)*rx*.72,sin(a)*ry*.66,ry*.46,0,7)}p.moveTo(rx*.8,0);p.ellipse(0,0,rx*.85,ry*.85,0,0,7)}
  else p.ellipse(0,0,rx,ry,0,0,7);
  const q=new Path2D();
  if(tipo==='piensa')for(const [u,r] of [[.72,6],[.88,3.6]]){q.moveTo(dx*u+r,dy*u);q.arc(dx*u,dy*u,r,0,7)}
  else{q.moveTo(nx*an,ny*an);q.quadraticCurveTo(dx*.5+nx*an*.9,dy*.5+ny*an*.9,dx*.94,dy*.94);q.quadraticCurveTo(dx*.5,dy*.5,-nx*an,-ny*an);q.closePath()}
  c.strokeStyle=TINTA;c.lineWidth=5;c.lineJoin='round';c.stroke(q);c.stroke(p);c.fillStyle=col;c.fill(q);c.fill(p);
  c.fillStyle=TINTA;c.textAlign='center';c.textBaseline='middle';L.forEach((l,i)=>c.fillText(l,0,(i-(L.length-1)/2)*alto+tam*.07));
  c.restore();return[x,y];
}

/* ---------- personajes ---------- */
// El héroe (pelo marrón y remera azul, como en el juego; un tipo grande: cabeza chica, espalda ancha y barba de dos días) y los zombies. 118 unidades de alto, con los pies en 0,0. dir=-1: mira a la izquierda.
const VERDES=['#93c56b','#b5d06a','#7fb58a','#a9a0dd'],REMERAS=['#7d5aa8','#c2454f','#3f7f86','#5c6b2f'];
function muneco(o){
  const {x=0,y=0,e=1,dir=1,rot=0,sq=0,z=false,v=0,col=z?REMERAS[v%4]:'#1f7bff',vincha='#ff8a3d',pelo='#6b3d1c',pant=z?'#4b4a63':'#2a3566',zapas=z?'#7a5236':'#5a3a28',pies=[[-10,0],[10,0]],manos=z?[[24,-62],[34,-50]]:[[-27,-30],[27,-30]],cab=[0,0,0],cara={},fx=0,alFrente=false,prop=[],piernas=true}=o;
  const piel=z?VERDES[v%4]:'#f7bf8a',HX=z?14:17,HY=z?-50:-66,cad=z?-27:-36;
  c.save();c.translate(x,y);c.rotate(rot);c.scale(e*dir*(1+sq*.45),e*(1-sq));
  const brazo=i=>{
    const h=[i?HX:-HX,HY],m=manos[i],d=hypot(m[0]-h[0],m[1]-h[1]),fl=max(0,34-d)*.6+4,cx=(h[0]+m[0])/2,cy=(h[1]+m[1])/2;
    extremidad([h,[cx+(z?0:(i?1:-1)*fl*.6),cy+fl],m],piel,z?9:10.5);
    const mg=[mez(h[0],m[0],.3),mez(h[1],m[1],.3)+fl*.4];extremidad([h,h,mg],col,z?11:13);
    c.save();c.translate(...m);prop[i]?.();pinta(ova(0,0,7.5,7),piel,3);c.restore();
  };
  if(piernas)[0,1].forEach(i=>{const a=[i?7:-7,cad],b=pies[i];extremidad([a,[(a[0]+b[0])/2+5,(a[1]+b[1])/2-3],[b[0],b[1]-5]],pant,11);pinta(ova(b[0]+3,b[1]-4,10.5,6),zapas,3)});
  else if(!z)pinta(duro([[-13,-38],[13,-38],[14,-12],[-14,-12]]),pant);
  if(!z)extremidad([[0,-68],[0,-74],[cab[0]*.6,-80+cab[1]]],piel,11); // cuello
  if(!alFrente)brazo(0);
  const cu=z?blando([[-13,-58],[0,-60],[13,-58],[20,-48],[16,-36],[17,-22],[0,-19],[-17,-22],[-16,-36],[-20,-48]],.8):blando([[-12,-75],[0,-73],[12,-75],[25,-73],[25,-58],[17,-46],[15,-33],[14,-32],[-14,-32],[-15,-33],[-17,-46],[-25,-58],[-25,-73]],.8);pinta(cu,col);trama(cu,z?'#0004':'#0003',-6,z?-46:-60,17,26);
  if(z){if(v%4===0){pinta(duro([[-1,-56],[6,-56],[8,-34],[3,-28],[-1,-34]]),'#e8b21f',2)}else linea([[-10,-30],[-5,-24],[0,-30],[5,-24],[10,-30]],2.5)}
  else{c.font='26px '+SFX;c.textAlign='center';c.textBaseline='middle';if(!boceto&&!silueta){c.fillStyle='#fff';c.save();c.scale(dir,1);c.fillText('?',0,-53);c.restore()}pinta(caj(-13.5,-38,27,6),'#3a2a22',2.4);pinta(caj(-4,-38.5,8,7),AMARILLO,2)}
  c.save();c.translate(cab[0],(z?-84:-98)+cab[1]);c.rotate(cab[2]);if(!z)c.scale(.76,.76);(z?cabezaZombie:cabezaHeroe)({piel,pelo,vincha,fx,v,dir,...cara});c.restore();
  if(alFrente)brazo(0);brazo(1);
  c.restore();
}
function ojo(x,y,rx,ry,pup,mx,my,parpado,colP){
  if(parpado>=1){if(!silueta)linea([[x-rx,y+1],[x,y+ry*.6],[x+rx,y+1]],3.5);return}
  const p=ova(x,y,rx,ry,0,.5);
  if(silueta){c.fillStyle='#fff';c.fill(p)}else pinta(p,'#fff',2.6,1);
  c.fillStyle=boceto?LAPIZ:TINTA;c.beginPath();c.arc(x+mx*(rx-pup)*.95,y+my*(ry-pup)*.9,pup,0,7);c.fill();
  if(pup>3&&!boceto){c.fillStyle='#fff';c.beginPath();c.arc(x+mx*(rx-pup)*.95-pup*.35,y+my*(ry-pup)*.9-pup*.4,pup*.32,0,7);c.fill()}
  if(parpado>0){c.save();c.clip(p);c.fillStyle=silueta?TINTA:tono(colP);c.fillRect(x-rx-2,y-ry-2,rx*2+4,ry*2*parpado+2);c.restore();linea([[x-rx,y-ry+ry*2*parpado],[x+rx,y-ry+ry*2*parpado]],2.6);if(!silueta&&!boceto){c.strokeStyle=TINTA;c.lineWidth=2.6;c.stroke(p)}}
}
// El de los zombies: amarillo y con el ceño fruncido. l: -1 el izquierdo, 1 el derecho. ab: cuánto lo abre
function ojoMalo(x,y,r,l,mx,my,ab){
  const h=(1-ab)*r*.45,a=[x-l*(r+1),y-r*.05+h],b=[x+l*(r+2),y-r*.8+h];
  c.save();c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(b[0]+l*4,y+r*2);c.lineTo(a[0]-l*4,y+r*2);c.clip(); // del ceño para arriba no hay ojo
  const p=ova(x,y,r,r*.95,0,.5);if(silueta){c.fillStyle='#ffe45c';c.fill(p)}else pinta(p,'#ffe45c',2.6,1);
  c.fillStyle=boceto?LAPIZ:TINTA;c.beginPath();c.arc(x+mx*(r-3.4)*.85,y+max(my,0)*(r-3.4)*.8+1.5,3.4,0,7);c.fill();
  c.restore();linea([a,b],5);
}
// El del héroe: chico, y la ceja gruesa le hace de párpado. ceja: 1 = enojado, -1 = asustado
function ojoHeroe(x,y,l,ojos,ceja,alto,mx,my,cerrado,pelo){
  const q=ceja+.45,h=y-4-(max(ojos,1)-1)*12-alto*.6+(1-min(ojos,1))*7,a=[x-l*8,h+q*3.5],b=[x+l*12,h-q*3.5],susto=ojos>1.2,pup=susto?2.6:3.6;
  if(cerrado)linea([[x-8,y+1],[x,y+4],[x+8,y+1]],3.5);
  else{
    c.save();c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(b[0]+l*4,y+20);c.lineTo(a[0]-l*4,y+20);c.clip();
    const p=ova(x,y,8.4,susto?9.5:7.6,0,.5);if(silueta){c.fillStyle='#fff';c.fill(p)}else pinta(p,'#fff',3,1);
    c.fillStyle=boceto?LAPIZ:TINTA;c.beginPath();c.arc(x+mx*4,y+my*(susto?5:3)+.5,pup,0,7);c.fill();c.restore();
  }
  linea([a,b],6.5,pelo);
}
const parpadea=n=>((T*.9+n*1.7)%4)<.13; // cada uno a su tiempo
function espiral(x,y,r){c.fillStyle='#fff';const p=ova(x,y,r,r);pinta(p,'#fff',2.6,1);c.strokeStyle=TINTA;c.lineWidth=2.2;c.beginPath();for(let i=0;i<26;i++){const a=i*.5+T*9,q=i/26*r*.9;c.lineTo(x+cos(a)*q,y+sin(a)*q)}c.stroke()}
function cabezaHeroe({piel,pelo,vincha,fx,mira=[0,0],ojos=1,ceja=0,alto=0,boca='sonrisa',abre=1,dir,gota=0}){
  const m=[mira[0]*dir,mira[1]];
  // las puntas de la vincha, que flamean
  for(const s of [0,1]){const o=sin(T*7+s)*3;pinta(blando([[-30,-16],[-42,-14+s*7+o],[-54,-16+s*13+o*1.6],[-46,-6+s*10+o],[-32,-9]],.5),vincha,2.6)}
  pinta(ova(-30+fx*.4,4,5,8),piel,3.6);pinta(ova(30+fx*.4,4,5,8),piel,3.6);
  const cr=blando([[-31,-8],[-30,10],[-28,17],[-16+fx*.5,33],[-11+fx*.5,35],[11+fx*.5,35],[16+fx*.5,33],[28,17],[30,10],[31,-8],[24,-28],[0,-34],[-24,-28]],.8);pinta(cr,piel,3.8);trama(cr,'#d9682a77',-8,-8,36,38);
  if(!boceto&&!silueta){const b=blando([[-34,0],[-25,6],[-17+fx,17],[fx,13],[17+fx,17],[25,6],[34,0],[36,42],[-36,42]],.3);c.save();c.clip(cr);c.fillStyle=pelo+'38';c.fill(b);c.fillStyle=puntitos(pelo);c.fill(b);c.restore()}
  pinta(duro([[-35,-6],[-39,-20],[-31,-20],[-37,-36],[-23,-32],[-22,-48],[-8,-38],[4,-50],[11,-37],[29,-43],[27,-28],[40,-22],[34,-6],[27,-12],[10,-16],[-10,-15],[-26,-11]],1),pelo,3);
  pinta(blando([[-35,-9],[-34,-19],[-12,-24],[12,-24],[34,-19],[35,-9],[12,-14],[-12,-14]],.5),vincha,2.6);
  const cj=parpadea(3)&&ojos>0&&ojos<1.2;
  for(const s of [-1,1]){
    const ex=s*12.5+fx,ey=2;
    if(ojos<0){espiral(ex,ey+1,9);linea([[ex-9,-9-alto+s*ceja*5],[ex+9,-9-alto-s*ceja*5]],5.5,pelo)}else ojoHeroe(ex,ey,s,ojos,ceja,alto,...m,cj||!ojos,pelo);
  }
  linea([[fx*1.4-1,7],[fx*1.4+6,14],[fx*1.4-4,14.5]],3);
  bocaDe(boca,fx*1.1,23,abre);
  if(gota&&!boceto)for(const [gx,gy] of [[-40,-18],[40,-26],[44,-6]]){const q=(T*1.8+gx)%1;pinta(blando([[gx+gx*.2*q,gy-7+q*12],[gx+gx*.2*q+4.5,gy+3+q*12],[gx+gx*.2*q,gy+6+q*12],[gx+gx*.2*q-4.5,gy+3+q*12]],.4),'#7fd9ff',2)}
}
function bocaDe(b,x,y,abre=1){
  if(b==='sonrisa')linea([[x-10,y-1],[x+2,y+7],[x+11,y-3]],3.2);
  else if(b==='plana')linea([[x-8,y+1],[x+8,y]],3.2);
  else if(b==='mueca')linea([[x-12,y+2],[x-7,y-2],[x-2,y+2],[x+3,y-2],[x+8,y+2],[x+12,y-1]],3);
  else if(b==='o')pinta(ova(x,y+1,5.5,6.5*abre),'#7a1f2b',2.8);
  else if(b==='dientes'){pinta(blando([[x-15,y-6],[x,y-3],[x+15,y-6],[x+11,y+8],[x,y+10],[x-11,y+8]],.5),'#fff',2.8);linea([[x-11,y+2],[x+11,y+2]],2);for(const d of [-5,0,5])linea([[x+d,y-3],[x+d,y+8]],1.6)}
  else{const p=blando([[x-14,y-7],[x,y-5],[x+14,y-7],[x+12,y+5*abre],[x,y+12*abre],[x-12,y+5*abre]],.5);pinta(p,'#7a1f2b',2.8);if(silueta||boceto)return;c.save();c.clip(p);c.fillStyle='#ff7d86';c.beginPath();c.ellipse(x+1,y+10*abre,9,6,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-12,y-8,24,5);c.restore()}
}
function cabezaZombie({piel,fx,v,mira=[0,0],ojos=.5,boca='zombi',abre=.5,dir}){
  const m=[mira[0]*dir,mira[1]],q=v%4;
  pinta(ova(-31+fx*.4,3,6,8),piel,3);
  const cr=blando([[-33,-6],[-30,-30],[-8,-38],[20,-37],[35,-20],[31,4],[27,26],[8,37],[-16,34],[-29,20]],.8);pinta(cr,piel);trama(cr,'#1f5a3a77',-7,-10,35,36);
  if(q===0){for(const [a,b] of [[-14,-52],[-2,-56],[9,-51]])linea([[a*.5,-34],[a*.8,-44],[a,b]],4)}
  if(q===1){pinta(blando([[-32,-18],[-27,-42],[2,-48],[29,-40],[33,-20],[0,-26]],.6),ROJO,3);pinta(blando([[24,-26],[52,-24],[52,-15],[24,-17]],.6),ROJO,3)}
  if(q===2){pinta(blando([[-34,-10],[-40,-34],[-18,-50],[-6,-42],[8,-52],[24,-46],[38,-32],[34,-10],[26,-26],[0,-30],[-26,-24]],.8),'#d98a2b',3)}
  if(q===3){pinta(ova(0,-37,24,14),'#f3a9cf',3);linea([[-16,-40],[-8,-32],[0,-42]],2);linea([[2,-42],[10,-32],[17,-41]],2)}
  if(q!==1)linea([[12,-27],[25,-21]],2.2),linea([[16,-29],[14,-22]],2.2),linea([[21,-27],[19,-19]],2.2);
  const cj=parpadea(v+5);
  for(const l of [-1,1])ojoMalo(1+l*13+fx,-2,11.5,l,...m,cj?-.5:min(1,.6+ojos*.5)); // al parpadear entrecierra: cerrados parecen dormidos
  linea([[-20+fx,14],[-12+fx,17],[-4+fx,13]],1.8);
  linea([[fx+2,8],[fx+5,12],[fx+1,12]],2.2);
  const by=22,bx=fx*1.1;
  if(boca==='o'){pinta(ova(bx,by,7,8),'#4a1f3b',2.8);return}
  const h=5+abre*8,p=blando([[bx-19,by+1],[bx-9,by-5],[bx+9,by-5],[bx+19,by+1],[bx+15,by+h],[bx,by+h+1],[bx-15,by+h]],.5);pinta(p,'#4a1f3b',2.8);
  if(silueta||boceto)return;
  // dientes en punta, arriba y abajo
  c.save();c.clip(p);c.fillStyle='#fff';c.strokeStyle=TINTA;c.lineWidth=1.4;
  for(const [y0,y1,yf] of [[by-3,by+4,by-12],[by+h,by+h-4.5,by+h+9]]){c.beginPath();for(let i=0;i<=8;i++)c.lineTo(bx-20+i*5,i%2?y1:y0);c.lineTo(bx+20,yf);c.lineTo(bx-20,yf);c.closePath();c.fill();c.stroke()}
  c.restore();c.strokeStyle=TINTA;c.lineWidth=2.8;c.stroke(p);
}
// Dos piernas corriendo: pies para muneco()
const corre=(f,p=18)=>[[cos(f)*p,-max(0,sin(f))*13],[-cos(f)*p,-max(0,-sin(f))*13]];

/* ---------- cosas ---------- */
function caja(x,y,l=34,rot=0,sq=0,abierta=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(1+sq*.4,1-sq);
  const a=l/2,h=l*.86,d=l*.26;
  pinta(duro([[a,-h],[a+d,-h-d*.7],[a+d,-d*.7],[a,0]]),'#9c5f24');
  if(!abierta)pinta(duro([[-a,-h],[-a+d,-h-d*.7],[a+d,-h-d*.7],[a,-h]]),'#f0b768');
  pinta(caj(-a,-h,l,h),'#d99243');linea([[-a+4,-h*.8],[a-4,-h*.8]],2,'#9c5f24');
  if(!boceto&&!silueta){c.font=l*.72+'px '+SFX;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle=TINTA;c.strokeText('?',0,-h*.42);c.fillStyle='#fff';c.fillText('?',0,-h*.42)}
  c.restore();
}
function estrellita(x,y,r,col=AMARILLO,rot=0){const L=[];for(let i=0;i<10;i++){const a=rot-PI/2+i*PI/5,q=i%2?r*.45:r;L.push([x+cos(a)*q,y+sin(a)*q])}pinta(duro(L,.5),col,2.4,1)}
function nubecita(x,y,r,k=1,col='#fff'){if(k<=.02)return;pinta(blando([[x-r*1.5*k,y],[x-r*1.1*k,y-r*.9*k],[x-r*.2*k,y-r*1.2*k],[x+r*.8*k,y-r*1.1*k],[x+r*1.6*k,y-r*.2*k],[x+r*k,y+r*.6*k],[x-r*k,y+r*.6*k]],1),col,2.6)}
function mando(x,y,e=1,rot=0,col='#4d5566'){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(e,e);
  pinta(blando([[-20,-9],[-8,-11],[8,-11],[20,-9],[27,9],[20,15],[10,5],[-10,5],[-20,15],[-27,9]],.5),col,3);
  pinta(ova(-12,-2,4.5),'#1d2028',1.8,0);pinta(ova(7,1,4),'#1d2028',1.8,0);for(const [a,b,q] of [[14,-6,ROJO],[18,-1,AMARILLO]])pinta(ova(a,b,2.6),q,1.4,0);c.restore();
}
function teclado(x,y,e=1,rot=0,golpes=false){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(e,e);pinta(duro([[-32,-9],[32,-9],[36,10],[-36,10]]),'#dfe5ee',3);
  for(let f=0;f<3;f++)for(let i=0;i<8;i++)pinta(caj(-28+i*7.4-f*.8,-6+f*5,5.4,3.4,.2),golpes&&fijo(i+f*9+floor(T*11))>.82?ROJO:'#8d97a8',0);
  c.restore();
}
const icono=(clave,x,y,tam,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);const b=tam>70?108:56,k=calco(clave,b);c.scale(tam/b,tam/b);if(k)c.drawImage(k,-k.width/4,-k.height/4,k.width/2,k.height/2);c.restore()};
// Lo que no se tiene que salir del cuadro aunque lo de adelante sí pueda (una mesa, una cinta)
function adentro(fn){const m=c.getTransform();c.save();c.setTransform(P.k,0,0,P.k,M*P.k,M*P.k);camino(P.poli);c.clip();c.setTransform(m);fn();c.restore()}
// Un dibujo del juego con contorno de tinta. Se arma una vez, en dos tamaños: hacer uno por cuadro cuando crece es carísimo
const calcos={};
function calco(clave,tam){
  const id=clave+tam+(boceto?'b':'');if(calcos[id])return calcos[id];if(!escena?.textures.exists(clave))return null;
  const L=tam*2+20,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=b.width=b.height=L;
  const x=a.getContext('2d'),y=b.getContext('2d');x.translate(L/2,L/2);x.scale(2,2);pintarTextura(x,clave,tam);
  y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle=boceto?LAPIZ:TINTA;y.fillRect(0,0,L,L);
  const s=document.createElement('canvas');s.width=s.height=L;const w=s.getContext('2d');for(let i=0;i<10;i++)w.drawImage(b,cos(i/5*PI)*4.6,sin(i/5*PI)*4.6);w.drawImage(b,3,6);if(!boceto)w.drawImage(a,0,0);
  return calcos[id]=s;
}

/* ---------- las viñetas ---------- */
// dw×dh: lo que tiene que entrar en el cuadro. base(): fondo fijo, se pinta una vez. fondo(): lo que se mueve atrás, siempre adentro del cuadro.
// frente(): los personajes; al apuntar pueden salirse por los lados de sale (arriba, derecha, abajo, izquierda). cart: esquina del cartel.
const E={
  // Primer plano: se la banca solo… hasta que mira a los costados
  j1:{dw:250,dh:176,sale:'adi',cart:'bi',son:'pina',
    base(){lleno('#ff5a3c');puntos('#d92e2e',11,(x,y)=>5.4*lim(1-(-y)/B*1.1))},
    fondo(){if(t)abanico(24,-70,14,'#ff8a3d',t*.5);if(t)rayos(24,-75,96,TINTA,40,4)},
    frente(){
      const susto=va(.92,1.02),k=sale(0,.14),mir=!t?aMirar(24,-60):susto?[sin(t*5)>0?1:-1,.1]:[0,0],pina=t>.02&&t<.36?rebote(va(.02,.16))*(1-va(.28,.36)):0;
      if(t>.9)[[-A+2,-62,1,0,.92],[A-8,-72,-1,1,1.04],[-A+40,-B+60,1,2,1.2],[A-44,-6,-1,3,1.12]].forEach(([x,y,dir,v,q],i)=>{const s=sale(q,.2);muneco({x:x-dir*(70*(1-s)+4),y:y+70+sin(t*6+i)*4,e:.86,dir,z:true,v,rot:dir*.35,cara:{mira:[dir,.1],ojos:.7,abre:.4+abs(sin(t*7+i))*.6},manos:[[30,-70+sin(t*8+i)*6],[40,-52+sin(t*9+i)*6]]})});
      const pulgar=()=>{c.save();c.rotate(-1.1);pinta(blando([[-4,-3],[-5,-15],[1,-19],[6,-13],[6,-2]],.3),'#ffcf9c',2.6);c.restore()},mio=t>.34&&!susto;
      muneco({x:24+(susto?azar(1)*3:0),y:206-k*6,e:2.72,sq:-.06*k*(1-va(.2,.4)),rot:mio?sin(t*22)*.03:0,alFrente:true,manos:[[-27,-56],mio?[34,-80+sin(t*22)*2]:[31,-50]],prop:[null,mio?pulgar:null],
        cara:{mira:mir,ojos:!t?.72:susto?1.3:1.1,ceja:!t?.9:susto?-1.1:.8,alto:susto?6:k*3,boca:!t?'plana':susto?'mueca':'grito',abre:.6+abs(sin(t*18))*.5*(1-va(.8,.9)),gota:susto}});
      if(pina){c.save();c.translate(74,-52);c.scale(pina,pina);estallido(0,0,40,72,11,AMARILLO);extremidad([[34,70],[30,40],[8,10]],'#1f7bff',30);pinta(blando([[-30,-18],[-10,-32],[18,-30],[32,-10],[28,18],[0,28],[-28,18]],1),'#ffcf9c',4,2.5);for(const x of [-13,2,16])linea([[x,-26],[x-2,-14],[x,-4]],3.4);pinta(blando([[-28,4],[-4,-4],[20,2],[18,16],[-6,20],[-28,18]],.6),'#ffcf9c',3.4);c.restore()}
      onoma('¡POW!',-A*.42,-B+36,46,{k:pina,ang:-.16,col:'#fff'});
      globo('¡YO SOLO!',-A*.46,-B+34,[-34,-34],dura(.36,.92,.1),{tipo:'grito',tam:17});globo('¿...solo?',-A*.3,-B+30,[-36,-46],sale(1),{tam:18});
    }},
  // De frente, desde el monitor: uno en la compu y la silla vacía. Llega el otro
  j2:{dw:236,dh:142,sale:'ad',cart:'bi',son:'atropello',
    base(){lleno('#23b5e8');puntos('#1487c9',11,(x,y)=>5.2*lim(-y/B*1.2-.25));},
    fondo(){if(t>.02&&t<.7)rayos(30,-60,80,'#fff',46,5)},
    frente(){
      const D=P.d.dos,ll=D?1:va(.02,.3),pum=D?0:dura(.3,.95),j=D&&!t?0:t,gol=t>.42||(D&&t),turno=floor(max(0,t-1)/1.5)%2,emp=gol?sin(t*9)*.05:0,X2=mez(A+(t?74:22),58,suave(ll)),sal=!D&&t>.3?abs(sin(va(.3,.55)*PI))*26:0;
      // la silla
      pinta(blando([[34,-20],[36,-84],[60,-90],[84,-84],[86,-20]]),'#c8344a');if(t<.3&&!D)linea([[60,-90],[60,-10]],2);
      muneco({x:-62,y:12-sal,e:.98,piernas:false,rot:-emp-(gol&&turno?.1:0),fx:5,manos:[[-22,-38+(gol?sin(t*31)*4:0)],[12,-38+(gol?cos(t*27)*4:0)]],cara:{mira:!t&&!D?aMirar(-62,-70):t>.3||D?[turno?1:.2,.4]:[1,0],ojos:t&&t<.5?1.3:1,ceja:gol?.7:0,boca:!t?'sonrisa':t<.9?'o':turno?'mueca':'dientes'}});
      if(ll<1&&t)veloz(X2+34,-50,95,80,8);
      if(D||t||1)muneco({x:X2,y:12-(1-ll)*20-abs(sin(va(.3,.5)*PI))*8,e:.98,dir:-1,rot:D?emp:mez(-.35,0,ll)+emp,sq:pum&&t<.45?.22:0,vincha:'#4aa8ff',col:'#ffb21f',pelo:'#2b2b33',fx:5,piernas:!gol&&ll<1,pies:corre(t*30),manos:gol?[[-16,-36+sin(t*25)*4],[8,-36+cos(t*29)*4]]:D?[[-16,-36],[8,-36]]:[[-30,-66],[34,-70]],cara:{mira:!t&&D?aMirar(58,-70):gol?[turno?-.2:-1,.4]:[-1,0],ojos:1.1,ceja:gol?.7:-.3,boca:gol?turno?'dientes':'mueca':'grito'}});
      // la mesa y el monitor, de espaldas
      const m=pum&&t<.6?azar(3)*8:0;
      adentro(()=>{pinta(caj(-A-20,-34,2*A+40,60),'#b8743a');linea([[-A,-26],[A,-26]],2,'#7a4a20')});
      teclado(-66,-40+(gol?azar(2)*2:0),.8,-.04,gol);if(D||t>.42)mando(62+emp*40,-42+(gol?azar(5)*3:0),.95,emp*3);
      pinta(caj(-7+m,-44,14,14),'#59606e');pinta(duro([[-26+m,-78],[26+m,-78],[29+m,-42],[-29+m,-42]]),'#e9e4d6');pinta(ova(m,-60,7),AMARILLO,2);
      onoma('¡PUMBA!',A*.36,-B+22,42,{k:pum,ang:-.12,col:AMARILLO});
      if(D)onoma('¡TIQUI TACA!',0,-B+20,34,{k:t?dura(.03,.95):0,ang:-.07,col:AMARILLO});
      if(gol&&t>1)turno?globo('¡Dejame a mí!',28,-B+13,[50,-102],1,{tam:14}):globo('¡Correte!',-8,-B+13,[-46,-98],sale(1),{tam:15});
    }},
  // Desde el espacio: enchufa, y del otro lado del mundo aparecen los amigos
  enred:{dw:264,dh:178,sale:'adi',cart:'bi',son:'tazer',
    base(){lleno('#3a2a8c');puntos('#5b45c9',12,(x,y)=>5*lim(1-hypot(x,y+70)/(B*1.05)));if(!boceto)for(let i=0;i<46;i++){c.fillStyle=i%5?'#fff':AMARILLO;const r=1+fijo(i)*1.6;c.fillRect((fijo(i+3)*2-1)*A,-fijo(i+80)*B,r,r)}},
    fondo(){if(t>.05)rayos(20,-62,108,'#8f7bff',40,4)},
    frente(){
      const R=50,cx=20,cy=-56,G=t>1.2?sin((t-1.2)*1.6)*.1:0,cabeza=a=>[cx+sin(a+G)*(R+58),cy-cos(a+G)*(R+58)],casas=[[-1.02,'#5be08f',1],[1.06,'#4aa8ff',2],[2.5,'#f2c94c',3]];
      c.save();c.translate(cx,cy);
      const pl=ova(0,0,R,R,0,1);pinta(pl,'#35c4f0',3.5,2);
      if(!boceto){c.save();c.clip(pl);const g=T*(t?22:4)%130;for(const o of [-130,0]){c.fillStyle='#57d06b';c.strokeStyle=TINTA;c.lineWidth=2;for(const L of [[[-40,-24],[-14,-34],[-4,-12],[-20,6],[-36,-2]],[[8,6],[34,-6],[44,16],[24,32],[10,24]],[[60,-30],[84,-22],[80,2],[62,-4]]]){const q=blando(L.map(([x,y])=>[x+g+o,y]),.6);c.fill(q);c.stroke(q)}}c.restore();trama(pl,'#1a2f8f77',-12,-14,R,R)}
      c.rotate(G);
      // la chispa que da la vuelta
      const lle=va(.04,.4);
      if(t&&!boceto){for(const s of [-1,1]){const p=new Path2D();for(let i=0;i<=22;i++){const u=i/22;if(u>lle)break;const a=-PI/2+s*u*2.5,q=R+7+azar(i+s*30)*13;p.lineTo(cos(a)*q,sin(a)*q)}c.lineCap='round';c.lineJoin='round';c.strokeStyle=TINTA;c.lineWidth=8;c.stroke(p);c.strokeStyle=AMARILLO;c.lineWidth=4;c.stroke(p)}}
      casas.forEach(([a,vin,n],i)=>{
        const ap=.2+i*.13,k=t?sale(ap+.08,.3):0,lt=t>ap,te=t>ap&&t<ap+.2?azar(i)*6:0;
        c.save();c.rotate(a);c.translate(te,-R+2);
        if(k)muneco({y:-14-k*8+(t>1?abs(sin(t*8+i*2))*-8:0),e:.62*k,vincha:vin,pelo:['#2b2b33','#d9812b','#7a4a20'][i],col:['#e84c8a','#ffb21f','#7d5aa8'][i],piernas:false,rot:-a*(n===3?0:.35),alFrente:true,manos:[[-34,-96+sin(t*13+i)*9],[34,-96-sin(t*13+i)*9]],cara:{boca:'grito',abre:.7,ojos:1.1,mira:[-sin(a)*.6,-.2]}});
        pinta(caj(-13,-17,26,18),lt?'#fff3b0':'#8a86b8',2.6);pinta(duro([[-18,-16],[0,-29],[18,-16]]),lt?ROJO:'#5f5a94',2.6);pinta(caj(-5,-12,10,9),lt?AMARILLO:'#33305e',2);c.restore();
      });
      const sp=t&&t<.35;
      muneco({y:-R+3-(t>1?abs(sin(t*8))*4:0),e:.58,sq:sp?.12:0,alFrente:true,manos:t?[[-15,-30],[15,-30]]:[[-16,-34],[22,-40]],cara:{mira:!t?aMirar(0,-150):[sin(t*4),.1],boca:!t?'sonrisa':'grito',ojos:sp?1.35:1.05,ceja:0,alto:sp?5:0}});
      mando(0,-R-16-(t>1?abs(sin(t*8))*6:0),.6);
      if(!t)linea([[8,-R-14],[34,-R-6],[36,-R+12]],3,TINTA);
      c.restore();
      onoma('¡BZZZT!',-A*.56,-B+30,38,{k:dura(.04,.8),ang:-.16,col:'#8ff0ff'});
      globo('¡Hola!',-A*.86,-B+20,cabeza(-.86),sale(.9),{tam:16});globo('¡Ey!',A*.84,-B+14,cabeza(.9),sale(1.05),{tam:15});
    }},
  // Plano general: el héroe escondido en el tacho, y los zombies que no ven nada
  barrio:{dw:410,dh:212,sale:'adi',cart:'bi',son:'lanzar',
    base(){
      lleno('#2f4fa8');puntos('#4b78d6',12,(x,y)=>5.4*lim(1-(-y)/B*.95));pinta(ova(A*.62,-B+34,20),'#fff3b0',3);
      if(boceto){c.fillStyle='#fffdf6';c.fillRect(-A,-44,2*A,60)}
      const casa=(x,w,h,col,te,luz)=>{const p=caj(x,-58-h,w,h+4);pinta(p,col);trama(p,'#0004',x+w*.35,-58-h*.5,w*.55,h*.8);pinta(duro([[x-10,-56-h],[x+w/2,-88-h],[x+w+10,-56-h]]),te);for(const q of [.14,.62])pinta(caj(x+w*q,-46-h,w*.24,h*.36),luz?'#ffe45c':'#1c2f66',2.6),linea([[x+w*(q+.12),-46-h],[x+w*(q+.12),-46-h*.64]],2);pinta(caj(x+w*.42,-58-h*.36,w*.17,h*.38),'#7a3b2a',2.6)};
      casa(-A+8,104,68,'#ff8f6b','#a8323e',true);casa(-34,96,54,'#ffd166','#3d6b8e',false);casa(A-116,108,76,'#8bd6c0','#8e4a9e',true);
      for(let x=-A+4;x<A;x+=17)if((x>-A+116&&x<-40)||(x>66&&x<A-122))pinta(duro([[x,-58],[x,-82],[x+6,-88],[x+12,-82],[x+12,-58]]),'#fff',2.4);
      if(!boceto){c.fillStyle='#b9b2c9';c.fillRect(-A-5,-58,2*A+10,22);c.fillStyle='#5a5470';c.fillRect(-A-5,-36,2*A+10,44);c.fillStyle='#ffe45c';for(let x=-A;x<A;x+=52)c.fillRect(x+6,-13,30,5)}
      linea([[-A,-58],[A,-58]],3);linea([[-A,-36],[A,-36]],3);
    },
    fondo(){},
    frente(){
      // va y viene por atrás de los zombies; ellos siempre miran para el otro lado
      const u=max(0,t-.2)*.55,f=(u%2)<1?u%1:1-u%1,x=t?mez(-56,A+4,suave(f)):-56,vuelve=(u%2)>=1,anda=t>.2,al=sale(0,.12),yy=anda?-abs(sin(t*17))*7:0;
      const Z=[[34,0,-30],[118,1,-26]];
      const tacho=()=>{
        c.save();c.translate(x,-32+yy);c.rotate(anda?sin(t*17)*.09:0);
        if(t)[0,1].forEach(i=>{const [a,b]=corre(t*17)[i];extremidad([[i?7:-7,-12],[i?9:-5,-6],[a*.6+(i?7:-7),b+2]],'#2a3566',9);pinta(ova(a*.6+(i?9:-5),b+4,9,5.5),ROJO,2.8)});
        const s=-5-al*12;
        // adentro, la cara
        pinta(blando([[-21,-52],[-20,-74+s],[0,-80+s],[20,-74+s],[21,-52]],.5),'#241d2b',3);
        for(const q of [-8,8]){ojoHeroe(q,-62+s*.7,q<0?-1:1,1,.1,0,...(t?[vuelve?-1:1,0]:aMirar(x+q,-94)),false,'#241d2b')}
        const cu=duro([[-23,-56],[23,-56],[18,-4],[-18,-4]]);pinta(cu,'#9fb0bd');trama(cu,'#2b3b5566',-9,-40,20,40);for(const q of [-10,0,10])linea([[q*1.1,-50],[q*.85,-10]],2.2);
        c.save();c.translate(0,-66+s*1.25);c.rotate(-.1-al*.2+(anda?sin(t*17+1)*.16:0));pinta(blando([[-28,4],[-24,-5],[0,-10],[24,-5],[28,4],[0,7]],.5),'#b9c8d3');pinta(blando([[-7,-8],[-6,-15],[6,-15],[7,-8]],.3),'#b9c8d3',2.6);c.restore();c.restore();
      };
      if(anda&&t>.25){const s=vuelve?1:-1;for(const i of [0,1,2])onoma('tip',x+s*(34+i*24),-46-(i%2)*24+sin(t*9+i)*4,19-i*3,{ang:.12*s,col:'#fff',k:1})}
      tacho();
      Z.forEach(([zx,v,zy],i)=>{
        const der=x>zx,d=!t?(i===2?1:i?-1:1):der?-1:1,bus=t>.2,w=sin(t*6+i*2);
        muneco({x:zx+(bus?w*3:0),y:zy+(i===2?8:4),e:.98,dir:d,z:true,v,fx:7,rot:bus?w*.05:0,cab:[2,0,bus?sin(t*5+i)*.14:0],pies:bus?[[-10+w*5,0],[10-w*5,0]]:[[-12,0],[10,0]],manos:i===1&&bus?[[-20,-28],[24,-88]]:[[28,-58+w*5],[36,-46-w*5]],cara:{mira:t?[d,.1]:aMirar(zx,-110),ojos:t>.3?.8:.35,abre:.4+(bus?abs(w)*.4:0)}});
        if(bus)onoma('?',zx+d*14,-150+sin(t*7+i)*5-(i===2?-8:0),36,{k:sale(.3+i*.18),ang:.12*d,col:i%2?'#8ff0ff':AMARILLO});
      });
      globo('¿Y el tipo?',mez(-20,20,.5)+66,-B+12,[22,-138],dura(1.0,3.4),{tam:17});
    }},
  // Plano inclinado: la máquina está por escupir cajas y la cinta va para el otro lado
  fabrica:{dw:400,dh:212,sale:'ad',cart:'ai',son:'golpe_metal',
    base(){
      lleno('#ffc21f');puntos('#ff9412',12,(x,y)=>5.6*lim(-y/B*1.1-.2));
      const eng=(x,y,r,col)=>{const L=[];for(let i=0;i<36;i++){const a=i/36*2*PI,q=(i%3)?r*1.0:r*1.0;L.push([x+cos(a)*(floor(i/2)%2?r:r*.8),y+sin(a)*(floor(i/2)%2?r:r*.8)])}pinta(duro(L,.5),col);pinta(ova(x,y,r*.35),'#ffc21f')};
      eng(A*.42,-B+30,34,'#e87817');eng(A*.42+52,-B+58,24,'#d9620f');eng(-A*.05,-B+6,28,'#e87817');
      pinta(duro([[A-34,-B-9],[A-10,-B-9],[A-10,-70],[A-34,-70]]),'#b8c4cc');
    },
    fondo(){},
    frente(){
      const vb=t?azar(1)*(t<.4?7:2.4):0,V=88,cada=1.05,rx=.085; // la cinta baja hacia la derecha
      c.save();c.translate(-A+92,-62);c.rotate(rx);
      const L=2*A-60,yB=0,fas=(t*V)%22;
      // cinta
      adentro(()=>{pinta(caj(0,yB,L,20),'#3b4150');if(!boceto){c.fillStyle='#69738a';for(let x=fas-22;x<L;x+=22)if(x>2){c.beginPath();c.moveTo(x,yB+3);c.lineTo(x+9,yB+3);c.lineTo(x+14,yB+17);c.lineTo(x+5,yB+17);c.fill()}}
      for(let x=26;x<L;x+=58){pinta(ova(x,yB+26,11),'#aab4c4');linea([[x+cos(t*9)*8,yB+26+sin(t*9)*8],[x-cos(t*9)*8,yB+26-sin(t*9)*8]],2.4);linea([[x+cos(t*9+1.57)*8,yB+26+sin(t*9+1.57)*8],[x-cos(t*9+1.57)*8,yB+26-sin(t*9+1.57)*8]],2.4)}});
      // lo que viaja: un zombie de regalo, caja, caja
      const px=188,cosas=[];for(let i=0;i<=floor(t/cada)+1;i++){const x=i===0?t*V*1.1+(!t?-12:0):(t-i*cada)*V*1.1;if(x<-26||x>L+60)continue;cosas.push([x,i])}
      let cerca=99;for(const [x] of cosas)if(abs(x-px)<cerca)cerca=abs(x-px);
      const salto=t?lim(1-(cerca/50)**2)*50:0;
      const cosa=([x,i])=>{
        const cae=max(0,x-(L-12)),y=yB-1+cae*cae*.03,s=sale(i*cada-.02,.25),r=cae*.02,z=i%3===0&&t;
        c.save();c.translate(x,y);c.rotate(r);
        if(z){const q=rebote(lim((x-34)/30));if(q>0)muneco({y:-10,e:.62*q+.01,z:true,v:i%4,piernas:false,alFrente:true,manos:[[-34,-92+sin(t*15)*6],[34,-92-sin(t*15)*6]],cara:{ojos:1,abre:1,mira:[1,-.2]}});caja(0,0,40,0,0,q>0);pinta(caj(-5,-34,10,34,.4),ROJO,2);if(q<=0){pinta(blando([[0,-40],[-16,-54],[-18,-40]],.4),ROJO,2.4);pinta(blando([[0,-40],[16,-54],[18,-40]],.4),ROJO,2.4)}}
        else caja(0,0,40,0,s<1&&t?.15*(1-s):0);
        c.restore();if(z&&x>58&&x<px-24)globo('¡Sorpresa!',x+36,-114,[x+4,-84],rebote(min(1,(x-58)/14)),{tam:16});
      };
      cosas.filter(q=>q[0]<=px).forEach(cosa);
      const f=t*19;
      muneco({x:px,y:yB-1-salto,e:.86,dir:-1,fx:6,rot:t?.12-salto*.004:0,cab:[2,t?sin(f)*2:0,0],pies:!t?[[-10,0],[12,0]]:salto>12?[[-16,-8],[18,-14]]:corre(f,21),manos:!t?[[24,-40],[32,-46]]:salto>12?[[-30,-80],[32,-84]]:[[-22+cos(f)*12,-42],[22-cos(f)*12,-46]],cara:{mira:!t?aMirar(60,-120):[-1,.1],ojos:t?1.2:1,ceja:t?-.4:0,boca:!t?'sonrisa':salto>12?'grito':'dientes',gota:t>.5}});
      if(t&&salto<12)veloz(px+30,yB-50,46,50,5);
      cosas.filter(q=>q[0]>px).forEach(cosa);
      c.restore();
      // la máquina
      const apr=t?abs(sin(min(1,(t%cada)/.3)*PI))*.12:0;
      c.save();c.translate(-A+52+vb,-26);c.scale(1+apr*.7,1-apr);
      const cu=duro([[-60,8],[-60,-104],[44,-104],[52,-78],[52,8]]);pinta(cu,'#2ba6a0');trama(cu,'#0b4f5e88',-20,-70,60,60);
      pinta(duro([[-40,-104],[-50,-130],[6,-130],[-4,-104]]),'#1d7f86');pinta(caj(18,-126,12,22),'#c94a2f');
      pinta(blando([[14,-64],[54,-68],[60,-34],[58,-26],[14,-28]],.5),TINTA);
      for(const [q,col] of [[-44,t?'#5bff7a':'#7a8a8a'],[-28,t&&sin(t*20)>0?ROJO:'#7a8a8a']])pinta(ova(q,-44,6.5),col,2.4);
      // la cara de la máquina
      ojo(-26,-80,12,12,4.4,...(t?[1,.4]:aMirar(-A+30,-100)),0,'#000');ojo(4,-80,12,12,4.4,...(t?[1,.4]:aMirar(-A+58,-100)),0,'#000');linea([[-38,-96+(t?6:0)],[-16,-96]],4);linea([[-6,-96],[14,-96+(t?6:0)]],4);
      c.restore();
      if(!t){c.save();c.translate(-A+100,-60);c.rotate(.085);c.beginPath();c.rect(-6,-60,80,80);c.clip();caja(4,-1,40);c.restore()}
      if(t){const q=(t%cada)/cada;for(const i of [0,1,2])nubecita(-A+76+i*13+q*26,-154-q*36-i*9,10+i*3+q*10,(1-q)*rebote(min(1,q*5)))}
      onoma('¡CLONC!',A*.16,-B+34,48,{k:t?dura(.03,.5):0,ang:-.14,col:'#fff'});
    }},
  // Contrapicado, bien alto: el helicóptero arriba y él abajo, esperando su regalo
  trinchera:{dw:232,dh:400,sale:'adi',cart:'bi',son:'mina',
    base(){
      lleno('#8fe0f5');puntos('#46b4e8',13,(x,y)=>6*lim(-y/B*1.15-.25));
      for(const [x,y,r] of [[-A*.6,-B*.52,16],[A*.55,-B*.62,19]])nubecita(x,y,r);
      const h=134,ti=duro([[-A-9,-h],[-66,-h-6],[-58,-58],[60,-58],[68,-h-4],[A+9,-h],[A+9,20],[-A-9,20]],2);pinta(ti,'#b8703a');trama(ti,'#6b351777',0,-140,A*.8,70);
      for(let i=0;i<9;i++)pinta(ova((i%2?1:-1)*(82+fijo(i)*34),-24-fijo(i+4)*96,5+fijo(i+8)*5,4),'#8a4f24',2);
      for(const s of [-1,1]){for(let i=0;i<3;i++)pinta(caj(s*60-5+(i-1)*0,-58-h*.2*(i+1)+4,10,h*.16),'#e0aa66',2.4);for(const [x,y] of [[88,-h-6],[114,-h-6],[101,-h-20]])pinta(blando([[s*x-15,y-6],[s*x,y-9],[s*x+15,y-6],[s*x+15,y+6],[s*x,y+7],[s*x-15,y+6]]),'#d9c08a',2.6)}
    },
    fondo(){if(t)rayos(0,-B+80,96,'#fff',36,5)},
    frente(){
      const cic=1.05,q=max(0,t-.12),n0=floor(q/cic)%4,ft=(q%cic),hy=-B+86+(t?sin(t*9)*5-sale(0,.15)*12:0),hx=t?sin(t*3.1)*16:0,cabY=-52-108,h=30;
      // el héroe, con las cajas que ya le cayeron
      const cae=min(1,ft/.34),enc=t>.12?n0+(ft>.34?1:0):0,golpe=t>.12&&ft>.34&&ft<.5,tira=enc===4&&ft>.62,cuan=tira?0:enc,tam=sin(t*8)*(cuan*.028);
      const mar=cuan>=1;
      muneco({x:0,y:-54,e:1.02,sq:golpe?.24:0,alFrente:!mar,rot:mar?sin(t*8)*.04:0,manos:mar?[[-34,-52+sin(t*12)*8],[34,-52-sin(t*12)*8]]:[[-30,-104-(t?abs(sin(t*20))*8:0)],[30,-104-(t?abs(cos(t*20))*8:0)]],cara:{mira:!t?[hx/60,-1]:mar?[0,-.6]:[0,-1],ojos:golpe||(mar&&enc>2)?-1:1.15,ceja:-.3,alto:3,boca:golpe?'dientes':mar?enc>2?'mueca':'dientes':'grito',abre:1}});
      const top=-54-(golpe?96:120);
      for(let i=0;i<cuan;i++)caja(tam*140*(i+1)*.35+(i%2?3:-3),top+10-i*h,38,tam*(i+1)*.7,golpe&&i===cuan-1?.2:0);
      if(tira){const u=(ft-.62)*2.4;for(let i=0;i<4;i++)caja((i%2?1:-1)*(20+u*(70+i*22)),top-i*h-sin(u*2.4)*50+u*u*70,38,(i%2?1:-1)*u*4)}
      if(golpe){for(let i=0;i<5;i++)estrellita(cos(i*1.26+t*6)*52,top+16+sin(i*1.26+t*6)*16,8)}
      // la caja que cae
      const des=top+10-(n0%4)*h,cy=mez(hy+98,des,cae*cae);
      if(t>.12&&ft<=.34){c.save();if(!boceto){c.fillStyle='#fff';for(const s of [-14,0,14]){c.beginPath();c.moveTo(s-2.4,cy-44);c.lineTo(s,cy-140);c.lineTo(s+2.4,cy-44);c.fill();}}c.restore();caja(mez(hx,0,cae),cy,38,sin(t*12)*.12)}
      // helicóptero de costado, con un zombie que maneja
      c.save();c.translate(hx,hy);c.rotate(t?sin(t*4)*.07:-.04);
      if(!t||ft>.72){linea([[0,30],[0,64]],3);caja(0,98,38,t?sin(t*7)*.1:0)}else{linea([[0,30],[0,58]],3);linea([[-8,68],[0,58],[8,68]],3)}
      pinta(duro([[34,-10],[98,-20],[98,-9],[36,14]]),'#4f7f3a');pinta(blando([[92,-14],[88,-40],[102,-44],[106,-12]]),ROJO);
      const cu=blando([[-62,10],[-58,-22],[-24,-34],[22,-32],[48,-14],[46,16],[18,32],[-34,32]]);pinta(cu,'#6ba34a');trama(cu,'#1f4d2b77',-14,-14,48,34);
      const vid=blando([[-58,6],[-54,-18],[-32,-28],[-8,-26],[-8,8],[-30,10]]);pinta(vid,'#c8f4ff');c.save();c.clip(vid);muneco({x:-32,y:46,e:.56,dir:-1,z:true,v:1,piernas:false,cara:{mira:t?[0,1]:aMirar(-32,-B+80),ojos:.7,abre:t?.9:.3}});c.restore();if(!boceto){c.strokeStyle=TINTA;c.lineWidth=3;c.stroke(vid)}
      estrellita(20,2,13,'#fff');for(const x of [-34,16])linea([[x,30],[x-3,42]],3);linea([[-52,38],[-44,43],[34,43],[40,40]],4);
      pinta(caj(-6,-46,10,14),'#4d5566');
      if(t){const g=abs(cos(t*31));if(!boceto){c.fillStyle='#fff9';c.beginPath();c.ellipse(0,-48,108,9,0,0,7);c.fill()}pinta(blando([[-104*g-6,-50],[0,-53],[104*g+6,-50],[0,-46]],.5),'#59606e',2.6);pinta(ova(99,-28,3,15*abs(sin(t*40))+2),'#59606e',2)}
      else{pinta(blando([[-104,-52],[0,-54],[104,-46],[0,-46]],.5),'#59606e',2.6);pinta(ova(99,-28,3,15),'#59606e',2)}
      c.restore();
      if(t)for(let i=0;i<4;i++){const q=(t*2.2+i*.5)%2,s=i%2?1:-1;onoma('TACA',hx+s*(64+q*34),hy-44+(i%2)*26-q*12,22,{ang:-.2*s,k:min(1,q*4)*(1-va(1.4,2,q)),col:'#fff'})}
      onoma('¡PLONC!',4,top-46-cuan*h*.6,42,{k:t>.4&&ft>.34&&ft<.8?rebote(va(.34,.5,ft)):0,ang:-.1,col:AMARILLO});
      if(cuan===1&&ft>.8||(cuan===1&&n0===1&&ft<.3))globo('¡Una caja!',62,-150,[24,-122],1,{tam:15});if(cuan===3&&ft>.7)globo('Ya está,\ngracias',66,-142,[24,-112],1,{tam:15});
    }},
  // Silueta contra la luna: el río lo está por llevar
  bosque:{dw:410,dh:206,sale:'adi',cart:'ai',son:'acido',
    base(){
      lleno('#ff7a45');puntos('#ffb04d',12,(x,y)=>6*lim(1.05-(-y)/B));pinta(ova(24,-104,72),'#ffe9a0',0);puntosLuna();
      if(!boceto)c.fillStyle='#a8395a';else c.fillStyle='#fffdf6';
      c.beginPath();c.moveTo(-A-9,-50);for(let x=-A-9,i=0;x<A+20;x+=17,i++){c.lineTo(x,-66-fijo(i+2)*18);c.lineTo(x+8,-92-fijo(i)*34)}c.lineTo(A+20,-40);c.lineTo(-A-9,-40);c.fill();
      function puntosLuna(){if(boceto)return;c.fillStyle='#ffd15c';for(const [x,y,r] of [[0,-130,10],[48,-96,14],[10,-86,6],[52,-136,6]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
    },
    fondo(){
      // árboles negros que pasan: cuando arranca, el que viaja sos vos
      c.fillStyle=boceto?LAPIZ:'#4a1636';const V=t?t*150:0,W=2*A+160;
      for(let i=0;i<5;i++){const x=A+90-((i*W/5+V+40)%W+W)%W,h=112+fijo(i)*50;c.beginPath();for(let k=0;k<4;k++){const y=-40-h*.18-k*h*.2,a=(30-k*6);c.moveTo(x-a,y);c.lineTo(x,y-h*.36);c.lineTo(x+a,y)}c.rect(x-4,-70,8,40);if(boceto)c.globalAlpha=.35;c.fill();c.globalAlpha=1}
      if(!boceto){c.fillStyle='#1fa3a8';c.fillRect(-A-9,-50,2*A+18,60);c.strokeStyle='#bdf5e6';c.lineWidth=3;c.lineCap='round';for(let i=0;i<13;i++){const f=i%3,V2=t*(170+f*50),W2=2*A+90,x=((i*83+V2)%W2)-A-45,y=-42+f*15;c.beginPath();c.moveTo(x-(t?26:12),y);c.quadraticCurveTo(x,y-5,x+14,y);c.stroke()}}
      c.strokeStyle=boceto?LAPIZ:TINTA;c.lineWidth=3;c.beginPath();for(let x=-A-9;x<=A+9;x+=8)c.lineTo(x,-50+sin(x*.07-t*9)*(t?4:1.6));c.stroke();
    },
    frente(){
      const k=suave(va(0,.35)),x=t?mez(-24,34,k)+sin(t*2.3)*14:-24,vu=t>.95?lim(((t-.95)%2.5)/.85):0,y=-44+(t?sin(t*7)*6-abs(sin(va(0,.4)*PI))*22-sin(vu*PI)*70:0),r=t?-.16*(1-k*.4)+sin(t*7+1)*.1:0,gir=vu<1?-suave(vu)*2*PI:0; // vu: cada tanto agarra una ola y da la vuelta entera
      const nadador=(zx,zy,v,i,sc)=>{ // zombie con flotador de patito
        const w=sin(t*8+i);
        silueta=!boceto;muneco({x:zx,y:zy+16+(t?w*5:0),e:.82*sc,dir:1,z:true,v,piernas:false,rot:t?w*.12:0,alFrente:true,manos:t?[[30,-84+w*14],[36,-58-w*14]]:[[-26,-44],[28,-44]],cara:{mira:t?[1,0]:aMirar(zx,zy-60),ojos:1,abre:t?1:.3}});silueta=false;
        c.save();c.translate(zx,zy+(t?w*5:0));c.rotate(t?w*.12:0);c.scale(sc,sc);pinta(blando([[-34,-6],[-18,-16],[18,-16],[34,-6],[22,8],[-22,8]],.7),AMARILLO);pinta(ova(36,-26,12),AMARILLO);pinta(blando([[45,-28],[60,-25],[46,-20]],.4),'#ff8a1f',2.6);c.fillStyle=boceto?LAPIZ:TINTA;c.beginPath();c.arc(39,-29,2.4,0,7);c.fill();c.restore();
      };
      const atr=t?sin(t*1.7)*12:0;
      nadador(-A+66+mez(0,14,k)+atr,-36,0,0,1);nadador(A-52-(t?mez(0,24,k):0)-atr,-30,2,2,.86);
      // el tronco y el héroe
      c.save();c.translate(x,y);c.rotate(r+gir);
      silueta=!boceto;muneco({x:-4,y:-10,e:.95,rot:-r*.7,pies:[[-18,0],[16,0]],alFrente:true,manos:t?[[-40,-76+sin(t*15)*13],[42,-76-sin(t*15)*13]]:[[-36,-62],[36,-64]],cara:{mira:t?[1,.2]:aMirar(x,-110),ojos:t?1.35:1.05,boca:'grito'}});silueta=false;
      if(!boceto){c.save();c.translate(-4,-10-98*.95);c.rotate(-r*.7);c.scale(.72,.72);pinta(blando([[-35,-9],[-34,-19],[-12,-24],[12,-24],[34,-19],[35,-9],[12,-14],[-12,-14]],.5),'#ff8a3d',2);for(const s of [0,1]){const o=sin(T*9+s)*4;pinta(blando([[-30,-16],[-42,-14+s*7+o],[-60,-16+s*13+o*1.6],[-46,-6+s*10+o],[-32,-9]],.5),'#ff8a3d',2)}if(t)pinta(ova(4,20,8,9+sin(t*9)*2),'#fff',0);c.restore()}
      pinta(blando([[-58,-12],[52,-13],[60,0],[52,12],[-58,11],[-64,0]]),'#8a4b25');pinta(ova(54,0,8,12),'#e8b878',2.6);pinta(ova(54,0,3.5,6),null,2);linea([[-40,-3],[-8,-4]],2.4);linea([[-20,5],[20,4]],2.4);
      c.restore();
      if(t){for(let i=0;i<9;i++){const q=(t*1.7+i*.27)%1,sx=x+58+q*(20+fijo(i)*56),sy=-44-sin(q*PI)*(34+fijo(i+5)*62);pinta(ova(sx,sy,5*(1-q)+2.4,7*(1-q)+2.4,.5),'#c9fbff',2.4)}
        pinta(blando([[x+40,-28],[x+52,-54],[x+70,-66+sin(t*12)*6],[x+66,-46],[x+92,-50],[x+86,-26]],1.5),'#c9fbff',2.8)}
      onoma('¡SPLASH!',A*.5,-B+36,48,{k:t?dura(.05,.4):0,ang:.1,col:'#c9fbff'});
      globo('¡Frená, río!',x+84,-B+20,[x+22,-118],t?dura(.42,.95):0,{tam:17});if(vu>.05&&vu<.98)onoma('¡UEEEPA!',A*.52,-B+36,42,{ang:.1,k:rebote(min(1,vu*5)),col:'#fff'});if(t>1.9&&(t-.95)%2.5>1.1)onoma('¡CUAC!',-A+128,-88+sin(t*8)*4,26,{k:1,ang:-.15,col:AMARILLO});
    }},
  // Desde arriba, con los dibujos del juego: carrito contra la cinta rodante
  shopping:{dw:330,dh:168,sale:'adi',cart:'ai',son:'auto',
    base(){
      lleno('#ffd9e6');if(!boceto){c.fillStyle='#ff9ec4';for(let f=0,y=0;y>-B-40;y-=40,f++)for(let x=-A-40+(f%2)*40;x<A+40;x+=80)c.fillRect(x,y-40,40,40)}puntos('#e84c8a33',10,(x,y)=>4.4*lim(-y/B-.35));
      // la fuente y los toldos de los locales
      for(let i=0,x=-A-6;x<A;x+=24,i++)pinta(blando([[x,-B-20],[x+24,-B-20],[x+24,-B+13],[x+12,-B+20],[x,-B+13]],.3),i%2?'#fff':'#17b5a6',2.8);
      pinta(ova(A-60,-38,40,30),'#c9c3d6');pinta(ova(A-60,-38,31,22),'#5fd0f5');
    },
    fondo(){
      // cinta
      const y=-112,h=58,f=(t*70)%24;pinta(caj(-A-12,y-h/2,2*A+24,h),'#8f9bb0');if(!boceto){c.fillStyle='#b9c4d6';for(let x=-A-36+f;x<A+24;x+=24){c.beginPath();c.moveTo(x,y-17);c.lineTo(x+9,y-17);c.lineTo(x+17,y);c.lineTo(x+9,y+17);c.lineTo(x,y+17);c.lineTo(x+8,y);c.fill()}c.fillStyle=TINTA;c.fillRect(-A-12,y-h/2,2*A+24,6);c.fillRect(-A-12,y+h/2-6,2*A+24,6)}
      if(!boceto){const k=T*3;for(const r of [6,12,18]){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.ellipse(A-60,-38,(r+k*3)%26,((r+k*3)%26)*.7,0,0,7);c.stroke()}}
    },
    frente(){
      const Lr=2*A+190,av=t?t*t*300*(t<.5)+(t>=.5)*(75+(t-.5)*430):0,x=((av+18)%Lr)-A+44-(av+18>=Lr?100:0)-(av+18>Lr?0:0),y=-44+(t?sin(t*6)*6:0),r=t?sin(t*6+1)*.09:0;
      // zombies que caminan contra la cinta y no avanzan
      [[A*.02,0,'z_comun'],[A*.4,1,'z_corredor'],[A*.76,2,'z_grandote']].forEach(([zx,i,k])=>{
        const d=abs(x-zx),sp=t&&d<70?(70-d)/70:0,w=sin(t*16+i*2);
        icono(k,zx+(t?w*4:0),-112+(t?abs(w)*-3:0)-sp*10,k==='z_grandote'?116:104,t?PI+w*.12+sp*5:(()=>{const m=aMirar(zx,-112);return Math.atan2(m[1],m[0])})());
        if(t>.3&&sp>.25)for(let j=0;j<3;j++)estrellita(zx+cos(t*9+j*2.1)*34,-126+sin(t*9+j*2.1)*20,7);
      });
      // carrito
      c.save();c.translate(x,y);c.rotate(r);c.scale(1.3,1.3);
      if(t)veloz(-52,0,-110,62,8);
      if(t)for(let j=0;j<3;j++){const q=(t*1.9+j*.33)%1;caja(-60-q*110,8+(j-1)*26-sin(q*PI)*34,20,q*7)}
      for(const [a,b] of [[-20,-27],[30,-25],[-20,27],[30,25]])pinta(caj(a-6,b-4,12,8),TINTA,1);
      const ca=duro([[-30,-26],[46,-21],[46,21],[-30,26]]);pinta(ca,'#e9eef5');if(!boceto){c.strokeStyle='#8794ab';c.lineWidth=2.4;for(let i=-20;i<46;i+=11){c.beginPath();c.moveTo(i,-23);c.lineTo(i,23);c.stroke()}for(const i of [-12,0,12]){c.beginPath();c.moveTo(-28,i);c.lineTo(44,i);c.stroke()}c.strokeStyle=TINTA;c.lineWidth=3;c.stroke(ca)}
      caja(28,14,26,.2);pinta(caj(-40,-24,8,48),ROJO,2.6);
      icono('jugador_normal',-4,0,92,t?sin(t*9)*.1:0);
      c.restore();
      onoma('¡FIUUUU!',A*.34,-B+36,46,{k:t?dura(.06,.8):0,ang:-.06,col:AMARILLO});
      if(t>1)globo('¡Sin correr!',A*.2,-B+14,[A*.38,-128],sale(1),{tam:16});
    }},
  // El libro de los secretos no se aguanta cerrado
  ayuda:{dw:250,dh:136,sale:'adi',cart:'bi',son:'caja',
    base(){lleno('#35c46a');puntos('#179a56',10,(x,y)=>4.8*lim(-y/B*1.2-.3))},
    fondo(){if(t){abanico(16,-46,12,'#7be88f',t*.6);rayos(16,-50,76,'#fff',30,4)}},
    frente(){
      const X=26,k=suave(va(0,.13)),L=['it_guitarra','it_banana','it_lanzacohetes','z_comun','it_jetpack','it_bate','jefe_reina','it_superheroe'];
      muneco({x:X,y:-4,e:.86,sq:t&&t<.25?-.08:0,cab:[0,t?-4:0,0],fx:0,piernas:false,manos:[[-30,-24],[30,-24]],cara:{mira:t?[sin(t*3)*.7,-1]:aMirar(X,-76),ojos:t?1.3:1,alto:t?5:0,ceja:-.2,boca:t?'grito':'sonrisa',abre:.8}});
      // anteojos
      if(!boceto){const y=-4+(-98+2+(t?-4:0))*.86;c.strokeStyle=TINTA;c.lineWidth=3;for(const s of [-1,1]){c.beginPath();c.arc(X+s*8.6,y,8.4,0,7);c.stroke()}}
      const te=!t?azar(1)*1.4:0;
      c.save();c.translate(X+te,-2);
      if(!t||k<.5){const q=1-k*2;c.save();c.scale(q*.98+.02,1);c.rotate(-.03);const b=caj(-36,-52,72,52);pinta(caj(-32,-48,72,50),'#fff');pinta(b,'#d9365e');trama(b,'#6b0f3a77',-10,-34,40,34);pinta(caj(-36,-52,9,52),'#8e1f45');if(!boceto){c.font='40px '+SFX;c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle=TINTA;c.strokeText('?',5,-25);c.fillStyle=AMARILLO;c.fillText('?',5,-25)}c.restore()}
      else{pinta(blando([[-74,2],[-72,-32],[-36,-42],[0,-30],[36,-42],[72,-32],[74,2],[0,8]],.6),'#d9365e');for(const s of [-1,1])pinta(blando([[0,2],[0,-32],[s*30,-46],[s*68,-36],[s*70,-4],[s*34,-10]],.6),'#fff');for(const s of [-1,1])for(const y of [-28,-21,-14])linea([[s*14,y],[s*36,y-6],[s*58,y+1]],2,'#8d97a8');const h=sin(t*9);if(h>0)pinta(blando([[0,2],[0,-30],[h*30-15,-62],[h*52-24,-50],[h*40-16,-16]],.6),'#fff',2.4)}
      c.restore();
      // salen volando, uno atrás del otro
      if(t>.08)for(let i=0;i<9;i++){const q0=(t-.05)*1.25-i*.17;if(q0<0)continue;const vu=floor(q0/2),q=(q0%2)/2*1.25;if(q>1)continue;const s=i%2?1:-1,an=.35+fijo(i)*.9,x=X+s*(24+q*(58+an*52)),y=-34-sin(q*PI*.86)*(66+fijo(i+3)*40)-q*8,cl=L[(i+vu*3)%8];icono(cl,x,y,(cl[0]==='i'?52:64)*rebote(min(1,q*7))+1,s*q*4)}
      globo('¡Cuántas cosas!',-A*.42,-B+18,[X-20,-64],sale(1),{tam:14});
    }},
  // Desde abajo, como en los campeonatos
  puntajes:{dw:250,dh:136,sale:'adi',cart:'ai',son:'powerup',
    base(){lleno('#ffd21f');abanico(20,-20,16,'#ffb000',.1);puntos('#ff7a1a',10,(x,y)=>4.6*lim(1-(-y)/B*1.7))},
    fondo(){if(t){abanico(24,-50,16,'#fff2a8',t*.7)}},
    frente(){
      const X=26,k=va(.02,.3),lle=t>.3,al=lle?abs(sin((t-.3)*6))*6:0,x=mez(-54,X,suave(k)),y=t?mez(0,-46,k)-sin(k*PI)*46-al:0;
      if(t>.42)for(const [zx,zy,v,i] of [[X-46,-28,0,0],[X+46,-18,1,1]]){const s=sale(.42+i*.1,.25);muneco({x:zx,y:zy+44*(1-s),e:.6,z:true,v,dir:i?-1:1,fx:4,alFrente:true,manos:(w=>[[4-w,-66],[14+w,-66]])(abs(sin(t*14+i))*10),cara:{mira:[i?-1:1,-.6],ojos:.8,abre:.4+abs(sin(t*9+i))*.5}})}
      // el podio
      const blo=(a,b,w,h,n,col)=>{const p=caj(a-w/2,-b,w,b+8);pinta(p,col);trama(p,'#0003',a-8,-b*.6,w*.5,b*.6);if(!boceto){c.font=h+'px '+SFX;c.textAlign='center';c.textBaseline='middle';c.lineWidth=4;c.strokeStyle=TINTA;c.strokeText(n,a,-b/2);c.fillStyle='#fff';c.fillText(n,a,-b/2)}};
      blo(X-46,28,46,22,'2','#8fa3bd');blo(X+46,18,46,16,'3','#c97a3a');blo(X,46,48,34,'1',ROJO);
      const copa=(cx,cy,e,r=0)=>{c.save();c.translate(cx,cy);c.rotate(r);c.scale(e,e);for(const s of [-1,1])linea([[s*12,-26],[s*26,-24],[s*9,-12]],4);pinta(blando([[-16,-34],[16,-34],[14,-14],[4,-6],[-4,-6],[-14,-14]],.4),'#ffe45c');pinta(caj(-3,-9,6,8),'#ffe45c',2.4);pinta(caj(-10,-3,20,6),'#a8323e',2.6);c.restore()};
      if(!lle)copa(X,-48,.9,t?0:azar(2)*.05);
      muneco({x,y,e:.68,rot:t&&!lle?k*2*PI:0,sq:!t?.16:lle&&t<.42?.2:0,alFrente:true,pies:t&&!lle?[[-14,-10],[14,-16]]:[[-11,0],[11,0]],manos:lle?[[-14,-124],[14,-124]]:t?[[-30,-80],[30,-80]]:[[-24,-24],[26,-26]],cara:{mira:!t?[.9,-.7]:[0,-.3],ojos:lle?1:1.1,ceja:t?0:.6,boca:!t?'sonrisa':'grito',abre:1}});
      if(lle)copa(x,y-86,1.05,sin(t*6)*.12);
      if(t>.3&&!boceto)for(let i=0;i<26;i++){const q=((t-.3)*.75+fijo(i)*.6)%1.25,an=(fijo(i+40)-.5)*2.4,px=X+sin(an)*q*150,py=-90-cos(an)*q*70+q*q*110;c.save();c.translate(px,py);c.rotate(q*9+i);c.scale(1,abs(cos(q*14+i))+.15);c.fillStyle=[ROJO,'#23b5e8','#35c46a','#e84c8a','#fff'][i%5];c.strokeStyle=TINTA;c.lineWidth=1.4;c.fillRect(-4,-3,8,6);c.strokeRect(-4,-3,8,6);c.restore()}
      onoma('¡TACHÁN!',A*.62,-B+16,31,{k:t?dura(.32,1.05):0,ang:-.14,col:'#fff'});
      globo('¡Salí segundo!',-A*.62,-34,[X-58,-70],t?sale(1.15):0,{tam:14});
    }},
  // A un zombie se le prende la lamparita
  sugerir:{dw:250,dh:136,sale:'adi',cart:'bi',son:'curar',
    base(){lleno('#e84c9a');puntos('#b52a86',10,(x,y)=>4.8*lim(-y/B*1.2-.2))},
    fondo(){if(t>.08){abanico(12,-112,14,'#ff86c0',t*.5);rayos(12,-108,58,'#fff',30,4)}},
    frente(){
      const X=18,on=t>.08,id=[['it_banana','it_lanzacohetes'],['z_lobo','it_superheroe'],['it_guitarra','it_motosierra'],['auto','it_zanahoria']],n=floor(max(0,t-.35)/1.1),I=id[n%4],q=max(0,t-.35)%1.1;
      muneco({x:X,y:20,e:.92,z:true,v:0,piernas:false,alFrente:true,cab:[0,on?-3:0,on?sin(t*8)*.06:-.1],fx:2,manos:on?[[-22,-22],[26+sin(t*30)*6,-26+cos(t*25)*3]]:[[-20,-20],[16,-54]],prop:[null,()=>{c.save();c.rotate(on?.5+sin(t*30)*.2:-.5);pinta(duro([[-3,4],[-3,-22],[0,-30],[3,-22],[3,4]],.3),AMARILLO,2.4);c.restore()}],cara:{mira:on?[.6,-.9]:aMirar(X,-60),ojos:on?1:.4,abre:on?.9:0}});
      adentro(()=>pinta(duro([[-A-9,-16],[A+9,-16],[A+9,20],[-A-9,20]]),'#8a5a35'));pinta(duro([[X+8,-14],[X+52,-18],[X+58,-4],[X+12,0]]),'#fff',2.6);linea([[X+18,-12],[X+30,-9],[X+38,-13]],2);if(on)linea([[X+18,-6],[X+30,-4],[X+46,-9]],2,ROJO);
      // papeles que vuelan
      if(t>.3)for(let i=0;i<3;i++){const u=(t*1.2+i*.34)%1;c.save();c.translate(X+40+u*88,-18-sin(u*PI)*50-i*8);c.rotate(u*5+i);pinta(duro([[-9,-7],[9,-7],[9,7],[-9,7]]),'#fff',2.2);linea([[-5,-2],[5,-2]],1.6);linea([[-5,2],[3,2]],1.6);c.restore()}
      // la lamparita
      const ly=-B+30-(on?abs(sin(t*7))*3:0),lx=X-6;c.save();c.translate(lx,ly);c.rotate(on?sin(t*10)*.08:0);const s=on?1+.25*(1-va(.08,.3)):1;c.scale(s,s);
      pinta(caj(-7,11,14,11),'#8d97a8',2.6);pinta(ova(0,-2,16,16),on?'#fff27a':'#c9b6d6',3);linea([[-5,8],[-4,-3],[0,3]],2);linea([[5,8],[4,-3],[0,3]],2);if(on&&!boceto)for(let i=0;i<7;i++){const a=-PI+i*PI/6;linea([[cos(a)*22,sin(a)*22-2],[cos(a)*30,sin(a)*30-2]],3.4,'#fff27a')}c.restore();
      onoma('¡TIN!',A*.42,-B+24,36,{k:t?dura(.06,.5):0,ang:.12,col:'#fff27a'});
      // la idea: dos cosas que no van juntas
      const k=t>.55?rebote(lim(q/.18+(n?0:0)))*(q>1?1-(q-1)/.1*.3:1):0;
      if(k){const [gx,gy]=globo(' '.repeat(23),A*.6,-B+26,[X+34,-70],k,{tipo:'piensa',tam:22});icono(I[0],gx-28,gy,44*k,-.1);icono(I[1],gx+30,gy,44*k,.1);onoma('+',gx+1,gy,26,{k,ang:0,col:ROJO})}
    }},
  // El cuadro grande: no es un botón, corre todo el tiempo
  titulo:{dw:(w,h)=>w/h<2.5?372:510,dh:180,
    base(){lleno(ROJO);abanico(-A*.3,-B*.55,20,'#ff5a2e',.05);puntos('#a80f2b',12,(x,y)=>5.6*lim(-y/B*1.1-.35+x/A*.2));pinta(duro([[-A-9,-20],[A+9,-34],[A+9,20],[-A-9,20]],2),'#3a2a5c')},
    fondo(){rayos(-A*.25,-B*.5,A*.72,'#ffb02e',46,6)},
    frente(){
      const f=t*15,an=A>215,hx=an?A*.42:A*.57,w=i=>sin(t*15+i*1.9);
      if(an)muneco({x:A-14,y:-8+abs(w(2))*-5,e:.98,dir:-1,z:true,v:2,fx:6,pies:corre(f*.7+2,15),rot:-.1,manos:[[28,-66+w(1)*7],[38,-52-w(1)*7]],cara:{mira:aMirar(A-14,-100),ojos:.7,abre:.6}});
      muneco({x:an?A*.76:A-22,y:-10+abs(w(1))*-5,e:1.02,dir:-1,z:true,v:0,fx:6,rot:-.12,pies:corre(f*.7,16),manos:[[30,-70+w(3)*7],[42,-56-w(3)*7]],cara:{mira:aMirar(A*.76,-100),ojos:.75,abre:.5+abs(w(0))*.5}});
      if(an)veloz(hx+34,-54,44,60,6,'#fff');
      muneco({x:hx,y:-8-abs(sin(f))*9,e:1.04,dir:-1,fx:4,rot:-.14,pies:corre(f,22),alFrente:true,manos:[[22,-58],[-6,-54]],cara:{mira:aMirar(hx,-100),ojos:1.15,ceja:-.3,alto:2,boca:'dientes',gota:1}});
      caja(hx-12,-34-abs(sin(f+.6))*9,40,-.14+sin(f)*.06);
      // el título: las letras saltan de a una, como una ola
      const ola=(txt,x,y,tam,col,ang)=>{c.save();c.translate(x,y);c.rotate(ang);c.font=tam+'px '+SFX;const L=[...txt],W=L.map(l=>c.measureText(l).width*1.07+1),tot=W.reduce((a,b)=>a+b,0);for(const paso of [0,1,2]){let px=-tot/2;L.forEach((l,i)=>{const q=max(0,sin(t*2.2-i*.38+(col===AMARILLO?0:-1.4)))**10;onomaL(l,px+W[i]/2,-q*13+(i%2?1.5:-1.5),tam*(1+q*.1),col,(i%2?1:-1)*.05+q*.08,paso);px+=W[i]})}c.restore()};
      const lx=an?-A*.34:-A*.26;ola('CAJAS',lx,-B+58,an?100:84,AMARILLO,-.06);ola('ALEATORIAS',lx+4,-B+(an?124:118),an?59:49,'#fff',-.05);
    }},
  // Con qué juega cada uno: al apuntar, el control se da vuelta y sale el que sigue
  control:{dw:250,dh:92,sale:'adi',cart:'bd',son:'tk_agarrar',
    base(){lleno(P.n0?'#4aa8ff':'#ff8a3d');puntos(P.n0?'#1f6fd6':'#e8541a',10,(x,y)=>4.6*lim(1-(x+A)/A*.9))},
    fondo(){if(t)rayos(30,-60,48,'#fff',30,4)},
    frente(){
      const n=P.n0,esT=controles[n]==='teclado',hay=controlesPosibles().length>1,q=t?(t%1.3)/1.3:0,g=suave(va(.02,.32,q*1.3)),otro=hay&&t&&(floor(t/1.3)%2?g<.5:g>=.5),x=A*.2,y=-56,falta=boceto;
      muneco({x:-A+48,y:34,e:.98,piernas:false,fx:5,vincha:COLOR_J[n],pelo:n?'#2b2b33':'#6b3d1c',col:n?'#ffb21f':'#1f7bff',cara:{mira:t?[1,-.1]:aMirar(-A+48,-46),ojos:t?1.2:1,boca:falta?'mueca':t?'grito':'sonrisa',abre:.6}});
      c.save();c.translate(x,y-sin(g*PI)*12);c.scale(t?cos(g*PI)||.01:1,1);if(t&&g>.5)c.scale(-1,1);
      if(falta){mando(0,0,1.25,-.1);c.font='34px '+SFX;c.fillStyle=ROJO;c.textAlign='center';c.fillText('?',0,-14)}else if(esT!==!!otro)teclado(0,0,1.05,-.06,!!t);else mando(0,0,1.35,-.08);
      c.restore();
      if(t&&!falta)for(const s of [-1,1]){const a=t*7;c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=TINTA;c.lineWidth=8;c.beginPath();c.ellipse(0,0,54,29,0,.3+sin(a)*.1,1.7);c.stroke();c.strokeStyle=AMARILLO;c.lineWidth=4;c.stroke();pinta(duro([[-14,20],[-2,36],[4,22]].map(([p,r])=>[p-6,r+1])),AMARILLO,2.4);c.restore()}
    }}
};
function onomaL(l,x,y,tam,col,rot,paso){c.save();c.translate(x,y);c.rotate(rot);c.font=tam+'px '+SFX;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=TINTA;c.lineWidth=tam*.15;if(paso===0){for(const k of [.1,.06,.03]){c.save();c.translate(tam*k*.9,tam*k*1.1);c.strokeText(l,0,0);c.restore()}}else if(paso===1)c.strokeText(l,0,0);else{c.fillStyle=col;c.fillText(l,0,0);c.save();c.beginPath();c.rect(-tam,-tam,2*tam,tam*.93);c.clip();c.fillStyle='#fff7';if(col===AMARILLO)c.fillText(l,0,0);c.restore()}c.restore()}

/* ---------- la hoja ---------- */
// Cada viñeta son cuatro rectas [arriba, derecha, abajo, izquierda], en % de la hoja: así dos vecinas comparten el corte y la calle queda pareja
const H=(a,b)=>[[0,a],[100,b]],V=(a,b)=>[[a,0],[b,100]];
function hoja(dos){
  const N=H(0,0),S=H(100,100),O=V(0,0),R=V(100,100),a=H(34,30),m=H(65,71),L=V(61,63.5),F=V(82.5,79);
  const c1=dos?V(28.5,21):V(40,31),c2=dos?V(39,46):V(57,68),c3=dos?V(63,55):V(81,72),c4=V(79.5,88),bf=V(36,25),bs=V(26,36.5),e1=H(46,53.5),e2=H(81,77.5),cc=H(17.5,15.5);
  return{titulo:[N,c1,a,O],j1:[N,c2,a,c1],j2:[N,c3,a,c2],...dos?{control0:[N,c4,cc,c3],control1:[cc,c4,a,c3]}:{},enred:[N,R,a,dos?c4:c3],
    barrio:[a,bf,m,O],fabrica:[a,L,m,bf],bosque:[m,bs,S,O],shopping:[m,L,S,bs],trinchera:[a,F,S,L],ayuda:[a,R,e1,F],puntajes:[e1,R,e2,F],sugerir:[e2,R,S,F]};
}
function cruce([[a,b],[p,q]],[[d,e],[f,g]]){const D=(p-a)*(g-e)-(q-b)*(f-d),k=((d-a)*(g-e)-(e-b)*(f-d))/D;return[a+k*(p-a),b+k*(q-b)]}
// Corre las cuatro rectas hacia adentro (px; negativo = hacia afuera) y devuelve las esquinas
function esquinas(R,d){
  const Q=R.map(([p,q],i)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),s=[1,-1,-1,1][i]*d[i]/l,n=i%2?[(q[1]-p[1])*s,-(q[0]-p[0])*s]:[-(q[1]-p[1])*s,(q[0]-p[0])*s];return[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]]]});
  return[cruce(Q[0],Q[3]),cruce(Q[0],Q[1]),cruce(Q[2],Q[1]),cruce(Q[2],Q[3])];
}
const quieto=reduceMotion,PPP=()=>min(devicePixelRatio||1,1.5);
let pagina=null; // {el, V: viñetas, d}
let teclado_=false; // lo último que se usó fue el teclado o el joystick: ahí manda el foco
const pie=()=>innerWidth<1000?44:38;

function medir(v,R,W,H_){
  const px=R.map(l=>l.map(([x,y])=>[x/100*W,y/100*H_])),bor=R.map(l=>l.every(([x])=>x===0)||l.every(([x])=>x===100)||l.every(([,y])=>y===0)||l.every(([,y])=>y===100)?BORDE:CALLE/2);
  const q=esquinas(px,bor),xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x=min(...xs),y=min(...ys);
  const D=E[v.esc],fuera=['a','d','b','i'].map((l,i)=>(D.sale||'').includes(l)?-M:bor[i]+2.5);
  Object.assign(v,{x,y,w:max(...xs)-x,h:max(...ys)-y});
  v.poli=q.map(p=>[p[0]-x,p[1]-y]);v.fuera=esquinas(px,fuera).map(p=>[p[0]-x,p[1]-y]);
  const dw=typeof D.dw==='function'?D.dw(v.w,v.h):D.dw;v.s=min(v.w/dw,v.h/D.dh);v.A=v.w/2/v.s;v.B=v.h/v.s;
  const k=PPP();v.cv.width=(v.w+2*M)*k;v.cv.height=(v.h+2*M)*k;v.cv.style.cssText=`left:${x-M}px;top:${y-M}px;width:${v.w+2*M}px;height:${v.h+2*M}px`;v.cx=v.cv.getContext('2d');v.k=k;
  // el fondo fijo
  const b=v.fijo=document.createElement('canvas');b.width=v.w*k;b.height=v.h*k;ponerse(v,b.getContext('2d'));c.setTransform(k*v.s,0,0,k*v.s,v.w/2*k,v.h*k);D.base();
  if(v.btn){
    v.btn.style.cssText=`left:${x}px;top:${y}px;width:${v.w}px;height:${v.h}px;clip-path:polygon(${v.poli.map(p=>p.map(n=>n.toFixed(1)+'px').join(' ')).join(',')})`;
    // el cartel, pegado a su esquina y corrido lo que la diagonal le come
    const e=v.btn.querySelector('.cart'),[ai,ad,bd,bi]=v.poli,w=e.offsetWidth,h=e.offsetHeight,ab=D.cart[0]==='b',iz=D.cart[1]==='i',en=(p,q,yy)=>p[0]+(q[0]-p[0])*(yy-p[1])/(q[1]-p[1]);
    const yLado=(p,q,xx)=>p[1]+(q[1]-p[1])*(xx-p[0])/(q[0]-p[0]);
    let ey=ab?v.h-h-8:8,ex=0;for(let i=0;i<2;i++){ex=iz?max(en(ai,bi,ey),en(ai,bi,ey+h))+7:min(en(ad,bd,ey),en(ad,bd,ey+h))-w-9;ey=ab?min(yLado(bi,bd,ex),yLado(bi,bd,ex+w))-h-8:max(yLado(ai,ad,ex),yLado(ai,ad,ex+w))+7}
    e.style.left=ex+'px';e.style.top=ey+'px';
  }
}
function ponerse(v,ctx){P=v;c=ctx;A=v.A;B=v.B;boceto=!!v.mal;silueta=false;hervor=quieto?1:floor(T*6.5)+v.n*13;t=v.t}
const camino=L=>{c.beginPath();for(const p of L)c.lineTo(...p);c.closePath()};
function dibujar(v){
  ponerse(v,v.cx);const D=E[v.esc],k=v.k,dentro=()=>{c.translate(v.w/2,v.h);c.scale(v.s,v.s)};
  c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,v.w+2*M,v.h+2*M);c.translate(M,M);c.lineJoin='miter';
  if(v.on){camino(v.poli);c.strokeStyle=ROJO;c.lineWidth=17;c.stroke();c.strokeStyle='#fff';c.lineWidth=9;c.stroke()}
  c.save();camino(v.poli);c.clip();c.drawImage(v.fijo,0,0,v.w,v.h);dentro();D.fondo?.();c.restore();
  const marco=()=>{c.lineJoin='miter';camino(v.poli);c.strokeStyle=boceto?LAPIZ:TINTA;c.lineWidth=boceto?3:5;c.stroke()};
  marco();c.save();camino(t&&D.sale?v.fuera:v.poli);c.clip();dentro();if(v===ilus)B=min(B,D.dh*1.12);D.frente();c.restore();if(!t||!D.sale)marco();
}
function cuadro(dt,ahora){
  T=quieto?1:ahora; // con menos movimiento el reloj de los dibujos no corre: ni pestañeos ni cintas al viento
  for(const v of pagina.V){
    if(v.siempre)v.t=quieto?1:v.t+dt;
    else if(v.on)v.t=quieto?1.1:max(.012,T-v.desde);
    else if(v.t){v.t=quieto?0:min(v.t,1.1)-dt*7;if(v.t<=0)v.t=0} // al soltarla rebobina
    const cada=v.on||(v.t&&!v.siempre)?0:quieto?.5:v.siempre?.03:.15;
    if(ahora-v.ult<cada&&v.ult<=ahora&&!(v.viejo!==v.on))continue;
    v.ult=ahora;v.viejo=v.on;dibujar(v);
  }
}
function acomodar(){
  if(ilus)medirIlus();
  if(!pagina?.el.isConnected)return;
  const W=innerWidth,Al=innerHeight-pie(),F=hoja(pagina.d.dos);T=quieto?1:performance.now()/1000;
  for(const v of pagina.V){medir(v,F[v.id],W,Al);dibujar(v)}
  const n=pagina.el.querySelector('.narra');n.style.top=.34*Al-4+'px';
  const f=pagina.el.querySelector('.falta');if(f)f.style.top=.86*Al+'px';
}
addEventListener('resize',acomodar);
addEventListener('pointermove',e=>{raton=[e.clientX,e.clientY];teclado_=false},{passive:true});
addEventListener('keydown',()=>teclado_=true,true);

/* ---------- apuntar ---------- */
let ultSon=0,espera=0;
function suena(clave){ // recién si te quedás un instante, y nunca dos pegados. Antes del primer clic el navegador no deja: no se acumula
  clearTimeout(espera);espera=setTimeout(()=>{const s=escena?.sound,a=performance.now();if(!s||s.locked||s.context?.state==='suspended'||a-ultSon<350)return;ultSon=a;sonar(clave)},110);
}
function activar(v){
  if(!pagina)return;
  for(const o of pagina.V)if(o!==v&&o.on){o.on=false;o.el.classList.remove('viva')}
  if(!v||v.mal){clearTimeout(espera);return}
  if(v.on)return;
  v.on=true;v.desde=performance.now()/1000;v.el.classList.add('viva');suena(E[v.esc].son);
}
// Al elegir un mapa la partida ya empezó: la viñeta crece por encima y se va
function entrar(v){
  if(quieto||!v)return;const q=v.cv,k=max(innerWidth/v.w,innerHeight/v.h)*1.25;q.className='h5sale';document.body.appendChild(q);
  q.animate([{transform:'none',opacity:1},{opacity:1,offset:.5},{transform:`translate(${innerWidth/2-v.x-v.w/2}px,${innerHeight/2-v.y-v.h/2}px) scale(${k})`,opacity:0}],{duration:430,easing:'cubic-bezier(.5,0,.8,.6)'}).onfinish=()=>q.remove();
  setTimeout(()=>q.remove(),900);
}

/* ---------- el dibujo de los anexos: una viñeta alta a la izquierda, en #ovf para que no se borre ---------- */
let ilus=null;
const ILUS={red:'enred',sala:'enred',ayuda:'ayuda',puntajes:'puntajes',sugerencias:'sugerir'};
function medirIlus(){
  const W=innerWidth,Al=innerHeight;ilus.el.hidden=W<900;
  medir(ilus,[H(0,0),V(29.5,24.5),H(100,100),V(0,0)],W,Al);
}
function ponerIlus(pantalla){
  const esc=ILUS[pantalla];
  if(!ilus){
    $('ovf').innerHTML='<div class="h5ilus"><canvas></canvas></div>';const el=$('ovf').firstChild;
    ilus={id:'ilus',n:3,el,cv:el.firstChild,t:0,ult:0,on:false,d:{dos:false}};
    cadaCuadro(el,(dt,a)=>{if(el.hidden||!ilus.esc)return;T=quieto?1:a;ilus.t=quieto?1.1:T-ilus.desde;if(quieto&&a-ilus.ult<.5)return;ilus.ult=a;dibujar(ilus)});
  }
  ilus.el.style.display=esc?'':'none';if(!esc){ilus.visto=false;return}
  if(ilus.pantalla===pantalla&&ilus.esc===esc&&pantalla!=='ayuda'&&ilus.visto)return; // la sala se rearma cada vez que entra alguien: el dibujo sigue
  ilus.visto=true;ilus.esc=esc;ilus.pantalla=pantalla;ilus.desde=performance.now()/1000;medirIlus();
}

/* ---------- lo que pide js/menus.js ---------- */
const tilde='<i class="tilde" aria-hidden="true"></i>';
registrarMenu({
  html(d){
    let nv=1;
    const v=(id,atr,cart,cl='')=>`<div class="vin ${cl}" data-v="${id}" style="--i:${++nv}"><canvas></canvas><button ${atr}><span class="cart">${cart}</span></button></div>`;
    const tecl='<b>Teclado:</b> <kbd>WASD</kbd> moverse, <kbd>mouse</kbd> apuntar, <kbd>clic</kbd> usar, <kbd>E</kbd> abrir caja, <kbd>F</kbd> lanzar, <kbd>1</kbd>…<kbd>0</kbd> elegir, <kbd>P</kbd> pausa';
    return`<div class="h5${d.repetida?' ya':''}"><h2 class="oculto">Cajas Aleatorias</h2>
      <div class="vin" data-v="titulo"><canvas></canvas></div>
      <div id="jugadores">${v('j1',`id="j1" aria-pressed="${!d.dos}"${d.dos?'':' class="on"'}`,(d.dos?'':tilde)+'1 jugador')}${v('j2',`id="j2" aria-pressed="${d.dos}"${d.dos?' class="on"':''}`,(d.dos?tilde:'')+'2 en esta PC')}
        ${d.dos?d.controles.map(k=>v('control'+k.n,`id="control${k.n}"${k.falta?' disabled':''}`,k.texto,'ctl')).join(''):''}
        ${v('enred',`id="enred"${d.falta?' disabled':''}`,'Jugar en red')}</div>
      ${d.mapas.map(m=>v(m.id,`data-map="${m.id}"${d.falta?' disabled':''}`,`<b>${m.nombre}</b><small>Récord${d.dos?' de a 2':''}: ${m.record}</small>`,'mapa')).join('')}
      ${v('ayuda','id="ayuda"','Ayuda')}${d.nube?v('puntajes','id="puntajes"','Puntajes')+v('sugerir','id="sugerir"','Sugerencias'):''}
      <p class="narra">Elegí el mapa y…</p>
      ${d.falta?'<p class="falta"><b>¡Falta un joystick!</b> Conectalo y apretale cualquier botón.</p>':''}
      <p class="pie"><span>${tecl}${d.dos||d.hayMando?'<br><b>Joystick:</b> palancas moverse y apuntar, <kbd>RT</kbd> usar, <kbd>A</kbd> abrir caja, <kbd>LT</kbd> lanzar, <kbd>LB</kbd> <kbd>RB</kbd> elegir, <kbd>Start</kbd> pausa':''}</span></p></div>`;
  },
  alMontar(raiz,d){
    if(ilus){ilus.el.style.display='none';ilus.visto=false}
    raiz.classList.remove('h5nuevo');const el=raiz.firstElementChild;
    const V=[...el.querySelectorAll('.vin')].map((e,n)=>{const id=e.dataset.v,btn=e.querySelector('button');return{id,n,el:e,btn,cv:e.firstChild,d,esc:id.startsWith('control')?'control':id,n0:id==='control1'?1:0,mal:!!btn?.disabled,siempre:id==='titulo',t:id==='titulo'?performance.now()/1000%60:0,ult:-9,on:false}});
    pagina={el,V,d};acomodar();
    for(const v of V)if(v.btn){
      v.btn.addEventListener('pointerenter',()=>activar(v));
      v.btn.addEventListener('pointerleave',()=>{const f=teclado_&&V.find(o=>o.btn===document.activeElement);activar(f||null)});
      v.btn.addEventListener('focus',()=>activar(v));
      v.btn.addEventListener('blur',()=>{if(!v.btn.matches(':hover'))activar(V.find(o=>o.btn?.matches(':hover'))||null)});
      if(v.btn.dataset.map)v.btn.addEventListener('click',()=>entrar(v));
    }
    cadaCuadro(el,cuadro);
  },
  alMostrar(pantalla,raiz){
    raiz.classList.toggle('h5nuevo',!(ilus?.visto&&ilus.pantalla===pantalla)); // la entrada, una sola vez por pantalla
    if(ILUS[pantalla]||ilus)ponerIlus(pantalla);
  }
});
})();
