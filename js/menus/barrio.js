// Diseño 2, "Barrio vivo": el menú es un lugar visto desde arriba. Cada botón es una cosa del barrio y tu personaje corre hasta la que apuntás.
// Todo vive en un canvas adentro de #ovf, que sigue andando cuando se abre un anexo: ahí la cámara se acerca al lugar que tocaste.
// Las medidas son "de mundo": entran siempre 1280x720 o más, y k las lleva a la ventana. Los botones de verdad van encima, con la misma escala.
(()=>{
const TITULO='Chango,Bungee,"Arial Black",sans-serif',LETRA='"Baloo 2",Rubik,system-ui,sans-serif',PI=Math.PI,DOBLE=PI*2;
{const l=document.createElement('link');l.rel='stylesheet';l.media='print';l.onload=()=>{l.media='all';document.fonts.load('30px Chango').then(()=>{fondos={};dibujos={}}).catch(()=>{})};l.href='https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Chango&display=swap';document.head.append(l)}

let lz=null,cx=null,k=1,res=1,VW=1280,VH=720,AV=0,D=null,fondos={},dibujos={},T=0;
const Z={},E={pantalla:'menu',act:null,modo:'foco',hov:null,foc:null,demo:null,tDemo:4,tab:null,sala:1,mx:-1,my:-1,quieto:9,toque:-1e4,golpes:0,tGolpe:9,auto:null,tAuto:7,tCaja:1.2};
const cam={x:640,y:360,sx:640,sy:360,z:1};
let sueltos=[],cajas=[],parts=[],teclas=[];
const lim=(v,a=0,b=1)=>v<a?a:v>b?b:v,suave=t=>{t=lim(t);return t*t*(3-2*t)},frena=t=>1-(1-lim(t))**3,mezcla=(a,b,t)=>a+(b-a)*t;
const rebote=(t,d=.5)=>{t/=d;return t<0||t>1?0:Math.sin(t*PI*4)*(1-t)*(1-t)}; // sacudón que se apaga
const salto=t=>t<0||t>1?0:4*t*(1-t),azar=(a,b)=>a+Math.random()*(b-a),uno=L=>L[Math.random()*L.length|0];
const giroA=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;

/* ---------- medidas ---------- */
const MAPS=['barrio','fabrica','trinchera','bosque','shopping'],JUG=['j1','j2','enred'],PUESTOS=['ayuda','puntajes','sugerir'];
function medir(){
  k=Math.min(innerWidth/1280,innerHeight/720);VW=innerWidth/k;VH=innerHeight/k;
  const M=12,C=54,top=54,A=206,h=(VH-top-A-8)/2,w=(VW-2*M-2*C)/3,col=i=>M+i*(w+C),m=VW/2;AV=top+h;
  const pone=(id,x,y,w,h,arriba,cartel)=>{Z[id]={x,y,w,h,ox:x,oy:y+(arriba?cartel:0),aw:w,ah:h-cartel,arriba}}; // arriba: el cartel está arriba y la escena abajo
  ['barrio','fabrica','trinchera'].forEach((id,i)=>pone(id,col(i),top,w,h,false,52));
  pone('bosque',col(0),AV+A,w,h,true,58);pone('shopping',col(2),AV+A,w,h,true,58);
  const kw=(w+48)/3;PUESTOS.forEach((id,i)=>pone(id,col(1)-24+i*kw,AV+A,kw,h,true,44));
  JUG.forEach((id,i)=>pone(id,m-99+(i-1)*222,AV+8,198,114,false,40));
  [0,1].forEach(n=>pone('control'+n,m-262+n*268,AV+128,256,44,false,0));
  for(const h of heroes)h.y=lim(h.y,20,VH-20);
}
const enRes=()=>{const dpr=Math.min(devicePixelRatio||1,2);return innerWidth*innerHeight*dpr*dpr>3.2e6?1:dpr};
function ajustar(){
  medir();res=enRes();lz.width=Math.round(innerWidth*res);lz.height=Math.round(innerHeight*res);fondos={};dibujos={};
  if(E.pantalla==='menu')acomodar();mirarA(true);if(reduceMotion)parts=[];
}
// Los botones van en medidas de mundo, adentro de una caja que se escala entera
function acomodar(){
  const m=$('mb');if(!m)return;m.style.cssText=`width:${VW}px;height:${VH}px;transform:scale(${k})`;
  for(const b of m.querySelectorAll('button')){const z=Z[clave(b)];if(z)b.style.cssText=`left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px`}
  const n=$('mbNota');if(n)n.style.top=AV+176+'px';
}
const clave=b=>b&&(b.dataset.map||b.id);

/* ---------- pinceles ---------- */
const caja=(c,x,y,w,h,r,col)=>{c.fillStyle=col;rr(c,x,y,w,h,r);c.fill()};
const ovalo=(c,x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
function letrero(c,t,x,y,tam,col,borde,ancho=5,fuente=TITULO){c.font=`${fuente===LETRA?'800 ':''}${tam}px ${fuente}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';if(borde){c.strokeStyle=borde;c.lineWidth=ancho;c.strokeText(t,x,y)}c.fillStyle=col;c.fillText(t,x,y)}
// Guarda un dibujo quieto en su propio canvas: se pinta una vez y después se copia
function copia(c,id,x,y,w,h,pinta,fino=1.3){
  let d=dibujos[id];if(!d){d=dibujos[id]=document.createElement('canvas');const q=k*res*fino;d.width=Math.ceil(w*q);d.height=Math.ceil(h*q);const x=d.getContext('2d');x.scale(q,q);pinta(x)}
  c.drawImage(d,x,y,w,h);
}
function casa(c,id,x,y,w,h,col,s=0){ // s: cuánto se estira para arriba
  const F=16;c.save();c.translate(x+w/2,y+h+F);c.scale(1-s*.5,1+s);
  copia(c,id,-w/2-4,-h-F-4,w+20,h+F+16,q=>{
    q.translate(4,4);caja(q,9,10,w,h+F,4,'#0003');caja(q,3,h-6,w-6,F+4,2,'#fff1d6');q.fillStyle='#0002';q.fillRect(3,h,w-6,4);
    caja(q,w/2-7,h,14,14,2,'#7a4a2b');for(const v of [w*.2,w*.8])caja(q,v-7,h+3,14,8,2,'#7fd4f5');
    caja(q,0,0,w,h,5,col);q.fillStyle='#fff3';q.fillRect(2,2,w-4,h/2-2);q.fillStyle='#0002';q.fillRect(0,h/2,w,h/2-2);
    q.strokeStyle='#0002';q.lineWidth=2;q.beginPath();for(let i=10;i<h;i+=9){q.moveTo(2,i);q.lineTo(w-2,i)}q.stroke();q.fillStyle='#fff6';q.fillRect(0,h/2-2,w,3);
    q.strokeStyle='#0005';q.lineWidth=2;rr(q,1,1,w-2,h-2,5);q.stroke();caja(q,w*.7,h*.14,13,13,2,'#9b5a44');caja(q,w*.7+3,h*.14+3,7,7,1,'#4a2a22')});
  c.restore();
}
function arbol(c,x,y,r,pino,s=0){
  c.save();c.translate(x,y);c.rotate(s);const id='arbol'+r+pino;
  copia(c,id,-r-4,-r-4,r*2+16,r*2+16,q=>{
    q.translate(r+4,r+4);ovalo(q,6,7,r,r,'#0003');
    if(pino){for(const [f,col] of [[1,'#1d6b45'],[.72,'#27835a'],[.44,'#35a070']]){q.fillStyle=col;q.beginPath();for(let i=0;i<18;i++){const a=i/18*DOBLE,z=r*f*(i%2?.74:1);q.lineTo(Math.cos(a)*z,Math.sin(a)*z)}q.fill()}}
    else{q.fillStyle='#2f8a3d';for(let i=0;i<7;i++){const a=i/7*DOBLE;circ(q,Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.48)}q.fillStyle='#4bb04a';circ(q,-r*.18,-r*.2,r*.6);q.fillStyle='#7ccf5d';circ(q,-r*.3,-r*.35,r*.28)}
  });c.restore();
}
function cajita(c,x,y,s,z=0,rot=0,sx=1){const q=1-lim(z/500,0,.8);ovalo(c,x,y+s*.42,s*.45*q,s*.18*q,'#0004');c.save();c.translate(x,y-z);c.rotate(rot);c.scale(sx,2-sx);pintarTextura(c,'it_caja',s);c.restore()}
function engranaje(c,x,y,r,a,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col;for(let i=0;i<8;i++){c.rotate(PI/4);c.fillRect(-r*.2,-r*1.25,r*.4,r*.5)}circ(c,0,0,r);c.fillStyle='#0004';circ(c,0,0,r*.45);c.restore()}

/* ---------- personajes ---------- */
const heroes=[0,1].map(n=>({n,x:600+n*50,y:380,a:PI/2,z:0,ph:0,esc:1,llego:false,arma:n?'guitarra':'bate',gol:0,cd:0,vis:!n,vx:0,vy:0,sube:0}));
const PIEL=['#f1c27d','#c98d5a','#f1c27d','#8d5a36'],PELO=['#4a2c17','#1b1d22','#c8553d','#1b1d22'];
// Los de la gente: chicos y con la ceja recta y gruesa encima
function ojos(c,x,s,r,pelo){for(const l of [-1,1]){c.fillStyle='#fff';circ(c,x,l*s,r);c.fillStyle='#17181d';circ(c,x+r*.35,l*s,r*.6);c.strokeStyle=pelo;c.lineWidth=1.7;c.lineCap='round';c.beginPath();c.moveTo(x-r*.1,l*(s-r*1.1));c.lineTo(x-r*.7,l*(s+r*1.1));c.stroke();c.lineCap='butt'}}
// Los de los zombies: amarillos y con el ceño fruncido (la punta de adentro, hacia la nariz)
function ojosMalos(c,x,s,r){for(const l of [-1,1]){c.fillStyle='#ffe14a';circ(c,x,l*s,r);c.fillStyle='#17181d';circ(c,x+r*.45,l*(s-r*.1),r*.45);c.strokeStyle='#22381c';c.lineWidth=r*.8;c.lineCap='round';c.beginPath();c.moveTo(x+r*.35,l*(s-r*1.05));c.lineTo(x-r*.95,l*(s+r*1.05));c.stroke();c.lineCap='butt'}}
function dibHeroe(c,h,n=h.n){
  const e=1.5*(h.esc??1);if(e<.05)return;const z=h.z||0;
  ovalo(c,h.x+3,h.y+7,21*e/1.5*(1-lim(z/160,0,.6)),15*e/1.5*(1-lim(z/160,0,.6)),'#0004');
  c.save();c.translate(h.x,h.y-z);c.rotate(h.a);c.scale(e*(1+(h.est||0)),e*(1-(h.est||0)));
  c.save();c.scale(1.04,1.16);person(c,0,0,0,COLOR_J[n],PIEL[n],14,h.ph,null,null,0,false);c.restore(); // espalda ancha
  if(h.alza){c.fillStyle=PIEL[n];const q=Math.sin(T*18)*2;circ(c,15,-10.5+q,4.6);circ(c,15,10.5-q,4.6)}
  c.fillStyle='#0002';c.fillRect(-8,-13,3,26);
  c.fillStyle=PELO[n];c.beginPath();for(let i=0;i<=8;i++){const a=PI*(.4+i*.15);c.lineTo(Math.cos(a)*8.2,Math.sin(a)*8.2);if(i<8)c.lineTo(Math.cos(a+PI*.075)*10.4,Math.sin(a+PI*.075)*10.4)}c.fill(); // pelo en puntas
  if(n%2){c.strokeStyle='#e63946';c.lineWidth=2.6;c.beginPath();c.moveTo(2,-7.8);c.quadraticCurveTo(4.2,0,2,7.8);c.moveTo(-7,0);c.lineTo(-14,-3+Math.sin(T*8)*1.5);c.moveTo(-7,0);c.lineTo(-14,3+Math.sin(T*8+1)*1.5);c.stroke()} // vincha
  ojos(c,5.6,3.1,2,PELO[n]);
  if(h.arma&&!h.alza){c.translate(8,11);c.rotate(h.gol>0?-1.9+3.8*suave(1-h.gol/.26):-.55+Math.sin(h.ph)*.12);pintarTextura(c,h.arma+'_mano',h.arma==='katana'?96:108)}
  c.restore();
}
function dibZombi(c,z,o={}){
  const d=ZT[z.t],r=d.r,e=(z.t==='grandote'?1.15:1.35)*(z.esc??1),alto=z.z||0;if(e<.05)return;
  if(!o.sinSombra)ovalo(c,z.x+3,z.y+6,r*e*.95*(1-lim(alto/200,0,.6)),r*e*.65*(1-lim(alto/200,0,.6)),'#0004');
  c.save();c.translate(z.x,z.y-alto);
  if(o.flota)salvavidas(c,r*e*1.08,o.flota,z.x*.02);
  c.rotate(z.a);c.scale(e*(1+(z.est||0)),e*(1-(z.est||0)));
  if(ASSETS.imagenes['z_'+z.t])pintarTextura(c,'z_'+z.t,r*5);
  else{ // ocho pasos de caminata por tipo, dibujados una sola vez
    const paso=((z.ph/DOBLE%1+1)%1*8|0)%8,L=r*5;copia(c,'z'+z.t+paso,-L/2,-L/2,L,L,q=>{q.translate(L/2,L/2);zombieSprite(q,{t:z.t,d,r,ph:paso/8*DOBLE},0,0,0,{preview:true,sinSombra:true});if('comun corredor grandote'.includes(z.t))ojosMalos(q,r*.33,r*.27,r*.2)},2.2)}
  if(o.casco){c.fillStyle='#4f6b2c';circ(c,-1,0,r*.62);c.fillStyle='#6d8f3f';circ(c,-3,-2,r*.36)}
  c.restore();
  if(z.mareo>0)for(let i=0;i<3;i++){const a=T*7+i*2.1;estrella(c,z.x+Math.cos(a)*20,z.y-alto-16+Math.sin(a)*7,5,'#ffd93b')}
}
function salvavidas(c,r,col,a){c.save();c.rotate(a);c.lineWidth=r*.42;c.strokeStyle='#fff';c.beginPath();c.arc(0,0,r,0,7);c.stroke();c.strokeStyle=col;for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,r,i*PI/2,i*PI/2+.8);c.stroke()}c.restore()}
function globo(c,x,y,t,col='#fff'){c.save();c.translate(x,y+Math.sin(T*6+x)*2);ovalo(c,0,0,13,12,'#17181d');ovalo(c,0,0,11,10,col);c.fillStyle=col;c.beginPath();c.moveTo(-4,8);c.lineTo(3,8);c.lineTo(-5,16);c.fill();letrero(c,t,0,1,15,'#17181d');c.restore()}

/* ---------- partículas ---------- */
function part(tipo,x,y,o={}){if(reduceMotion||parts.length>260)return;parts.push({tipo,x,y,z:0,vx:0,vy:0,vz:0,g:0,r:5,vida:.6,t:0,rot:azar(0,6),vr:0,...o})}
const polvo=(x,y,n=5,f=60,col='#e9dcc0')=>{for(let i=0;i<n;i++){const a=azar(0,DOBLE),v=azar(.3,1)*f;part('polvo',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,r:azar(5,11),vida:azar(.3,.6),col})}};
const estrellas=(x,y,n=7,col='#ffd93b')=>{for(let i=0;i<n;i++){const a=i/n*DOBLE+azar(0,.5),v=azar(120,230);part('estrella',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:azar(5,9),vida:azar(.3,.5),col})}};
const papelitos=(x,y,n=20,f=200)=>{for(let i=0;i<n;i++){const a=azar(0,DOBLE),v=azar(.2,1)*f*.6;part('papel',x,y,{z:20,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,vz:azar(120,320),g:420,r:azar(4,7),vida:azar(.8,1.4),vr:azar(-12,12),col:uno(['#ff5d5d','#ffd93b','#3ddc84','#4aa8ff','#ff8ad8','#fff'])})}};
const gotas=(x,y,n=6,f=90,col='#bfeaff')=>{for(let i=0;i<n;i++)part('gota',x,y,{vx:azar(-1,1)*f,vy:azar(-.6,.6)*f,vz:azar(60,190),g:520,r:azar(2.5,5),vida:.7,col})};
const cartelito=(x,y,t,col='#ffd93b',tam=24)=>part('texto',x,y,{t0:t,vz:70,r:tam,vida:.8,col,rot:azar(-.15,.15)});
const vuela=(x,y,clave,o={})=>part('icono',x,y,{clave,vx:azar(-60,60),vy:azar(-20,20),vz:azar(200,280),g:460,r:42,vida:1.05,vr:azar(-3,3),rot:0,...o});
function dibParts(c,dt){
  for(let i=parts.length;i--;){
    const p=parts[i];p.t+=dt;if(p.t>=p.vida){parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;p.rot+=p.vr*dt;if(p.z<0&&p.g){p.z=0;p.vz*=-.4;p.vx*=.5;p.vy*=.5}
    const f=p.t/p.vida;if(p.tipo==='polvo'){p.vx*=.95;p.vy*=.95}
    c.save();c.translate(p.x,p.y-p.z);c.globalAlpha=Math.min(1,(1-f)*(p.tipo==='polvo'?.8:3));
    if(p.tipo==='polvo'){c.fillStyle=p.col;circ(c,0,0,p.r*(.6+f))}
    else if(p.tipo==='estrella'){c.rotate(p.rot);estrella(c,0,0,p.r,p.col)}
    else if(p.tipo==='papel'){c.rotate(p.rot);c.scale(1,Math.cos(p.t*14));c.fillStyle=p.col;c.fillRect(-p.r,-p.r*.6,p.r*2,p.r*1.2)}
    else if(p.tipo==='gota'){c.fillStyle=p.col;circ(c,0,0,p.r)}
    else if(p.tipo==='hoja'){c.rotate(p.rot);ovalo(c,0,0,p.r,p.r*.5,p.col)}
    else if(p.tipo==='icono'){const q=Math.min(1,p.t*9);ovalo(c,0,p.z,10,4,'#0003');c.rotate(p.rot);c.fillStyle='#fff';circ(c,0,0,p.r*.62*q);pintarTextura(c,'it_'+p.clave,p.r*q)}
    else if(p.tipo==='texto'){const q=frena(p.t*7);c.rotate(p.rot);c.scale(q,q);letrero(c,p.t0,0,0,p.r,p.col,'#17181d',7)}
    c.restore();
  }
}

/* ---------- los lugares ---------- */
// Cada uno: piso(c,z) lo quieto; anda(dt,S) lo que se mueve; abajo(c,S) y arriba(c,S) lo que va debajo y encima del héroe;
// heroe(n,S,h) dónde se para y qué hace el héroe n. S.n va de 0 a 1 cuando se lo apunta y S.t son los segundos desde que se lo apuntó.
const S={},L={};
const mundo=(s,x,y)=>conLupa(s.id,Z[s.id].ox+x,Z[s.id].oy+y);
// El lugar apuntado se agranda sin salirse de la ventana. El botón no cambia: crece solo el dibujo
function lupa(id){
  const z=Z[id],s=S[id];if(E.pantalla!=='menu'||id.startsWith('control')||s.no||!(s.l>0))return{e:1,x:0,y:0};
  const mapa=MAPS.includes(id),borde=mapa&&id!=='fabrica';return{e:1+(mapa?.1:.17)*suave(s.l)+(s.on&&s.l>.5&&!reduceMotion?.05*rebote(s.t,.45):0),x:borde?id==='barrio'||id==='bosque'?z.x:z.x+z.w:z.x+z.w/2,y:mapa?z.arriba?z.y+z.h-4:z.y+12:z.arriba?z.y+z.h-4:z.y+z.h*.5};
}
function conLupa(id,x,y){const l=lupa(id);return[l.x+(x-l.x)*l.e,l.y+(y-l.y)*l.e]}
const cada=(s,nombre,seg,dt)=>{s[nombre]=(s[nombre]??0)-dt;if(s[nombre]>0)return false;s[nombre]=seg;return true};
// Vuelta a una manzana: u de 0 a 1, en el sentido del reloj, con las esquinas suavizadas
function esquina(u,w,h){u=((u%1)+1)%1*2*(w+h);return u<w?[u-w/2,-h/2]:u<w+h?[w/2,u-w-h/2]:u<2*w+h?[w/2-(u-w-h),h/2]:[-w/2,h/2-(u-2*w-h)]}
function vuelta(u,mx,my,w,h){const a=esquina(u-.02,w,h),b=esquina(u+.02,w,h);return{x:mx+(a[0]+b[0])/2,y:my+(a[1]+b[1])/2,a:Math.atan2(b[1]-a[1],b[0]-a[0])}}

L.barrio={col:'#e8503a',
  m:z=>({mx:z.aw/2,my:z.ah/2+3,w:z.aw*.62,h:z.ah-62}),
  piso(c,z){
    const {mx,my,w,h}=this.m(z);c.fillStyle='#7ccb5b';c.fillRect(0,0,z.w,z.h);c.fillStyle='#6fbd50';for(let i=0;i<60;i++)c.fillRect(rnd()*z.w,rnd()*z.h,8,4);
    c.lineJoin='round';c.strokeStyle='#efe2c8';c.lineWidth=54;c.strokeRect(mx-w/2,my-h/2,w,h);c.strokeStyle='#5d6377';c.lineWidth=40;c.strokeRect(mx-w/2,my-h/2,w,h);
    c.fillStyle='#5d6377';c.fillRect(mx-20,my+h/2,40,z.h);c.setLineDash([12,10]);c.strokeStyle='#ffe28a';c.lineWidth=3;c.strokeRect(mx-w/2,my-h/2,w,h);c.setLineDash([]);
    c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(mx-18+i*10,my+h/2+24,6,14);
  },
  arranca(s){s.u=s.u||0;s.lu=s.u+.16;const [x,y]=mundo(s,Z.barrio.aw/2,Z.barrio.ah/2);for(const i of [-1,1])polvo(x+i*70,y,5,90,'#fff1d6')},
  anda(dt,s){
    const c=s.t%3.6;s.escondido=s.con&&s.t>.5&&c>2.1&&c<3.05;const v=mezcla(.035,s.escondido?.02:.4,s.n);s.u=(s.u||0)+v*dt;
    if(!s.escondido)s.lu=mezcla(s.lu??0,s.u+.15,1-Math.exp(-dt*6));
    if(s.escondido&&cada(s,'ojito',.5,dt)){const [x,y]=mundo(s,...this.casaDe());cartelito(x,y-20,'¡shh!','#fff',17)}
  },
  casaDe(){const {mx,my}=this.m(Z.barrio);return[mx-44,my]},
  abajo(c,s){
    const {mx,my,w,h}=this.m(Z.barrio);
    ['comun','corredor','comun','grandote','comun'].forEach((t,i)=>{
      const p=vuelta(s.u-i*.085,mx,my,w,h),f=s.f*(1+4*s.n)*5+i;
      dibZombi(c,{t,...p,a:p.a+(s.escondido?Math.sin(T*9+i)*1.1:Math.sin(f)*.12),ph:f*1.6,z:s.escondido?0:Math.abs(Math.sin(f))*7*s.n});
      if(s.escondido)globo(c,p.x+14,p.y-30,'?');
    });
  },
  arriba(c,s){
    const z=Z.barrio,{mx,my,w,h}=this.m(z),b=i=>.22*rebote(s.on?s.t-i*.07:-1,.55)+(s.n>.5?Math.max(0,Math.sin(T*9+i*2))*.05:0),hc=Math.max(26,h-66);
    casa(c,'b0',mx-w*.36,my-hc/2-8,w*.32,hc,'#e8503a',b(0)+(s.escondido?Math.sin(T*30)*.03:0));casa(c,'b1',mx+w*.04,my-hc/2-8,w*.32,hc,'#25a79a',b(1));
    casa(c,'b2',-26,z.ah*.16,58,60,'#f4b93a',b(2));casa(c,'b3',z.aw-34,z.ah*.42,58,60,'#9a5fd0',b(3));casa(c,'b4',z.aw-50,-22,66,40,'#4a7fd6',b(4));
    arbol(c,20,z.ah-14,20,0,Math.sin(T+1)*.06+b(1));arbol(c,z.aw-22,z.ah*.3+16,15,0,Math.sin(T)*.06);arbol(c,16,14,17,0,Math.sin(T+2)*.06);
    if(s.escondido){const [x,y]=this.casaDe();c.save();c.translate(x,y+4);c.rotate(PI/2);ovalo(c,3,0,9,15,'#17181d');ojos(c,3,6,5);c.restore()}
  },
  heroe(n,s){const {mx,my,w,h}=this.m(Z.barrio);if(s.escondido){const [x,y]=this.casaDe();return{x:x+n*12,y,esc:0}}const p=vuelta(s.lu-n*.05,mx,my,w,h);return{...p,corre:1,z:Math.abs(Math.sin(T*14+n))*5}}
};

L.fabrica={col:'#f2a900',tinta:'#3a2600',
  m:z=>({y:z.ah*.66,y2:z.ah*.24,x0:104,x1:z.aw-8}),
  piso(c,z){
    c.fillStyle='#aeb3c6';c.fillRect(0,0,z.w,z.h);c.strokeStyle='#9da2b7';c.lineWidth=2;c.beginPath();for(let x=0;x<z.w;x+=40){c.moveTo(x,0);c.lineTo(x,z.h)}for(let y=0;y<z.h;y+=40){c.moveTo(0,y);c.lineTo(z.w,y)}c.stroke();
    const {y,y2}=this.m(z);c.strokeStyle='#ffc928';c.lineWidth=5;c.setLineDash([14,10]);c.strokeRect(96,y-32,z.w,64);c.strokeRect(-10,y2-25,z.w-90,50);c.setLineDash([]);
    c.fillStyle='#0001';for(let i=0;i<9;i++){c.beginPath();c.ellipse(rnd()*z.w,rnd()*z.h,20+rnd()*20,8+rnd()*8,0,0,7);c.fill()}
  },
  arranca(s){s.sale=0;s.golpe=.3},
  anda(dt,s){
    const {x0,x1,y}=this.m(Z.fabrica),v=mezcla(34,230,s.n);s.cinta=(s.cinta||0)+v*dt;s.cs??=[{x:200,t:9},{x:300,t:9}];s.golpe=(s.golpe||0)-dt;
    if(cada(s,'sale',s.n>.5?.42:2.4,dt)){s.cs.push({x:x0-14,t:0});s.golpe=.3;const [a,b]=mundo(s,52,y-46);polvo(a,b,s.n>.5?6:2,50,'#fff')}
    for(let i=s.cs.length;i--;){const q=s.cs[i];q.t+=dt;q.x+=v*dt;
      if(s.con&&q.x>this.hx()-28){s.cs.splice(i,1);const [a,b]=mundo(s,this.hx()-20,y-8);vuela(a,b,uno(['pistola','katana','guitarra','granada','laser','bate','zanahoria','boomerang','hacha','motosierra']));estrellas(a,b,5);s.pega=.2}
      else if(q.x>x1+20)s.cs.splice(i,1)}
    s.pega=(s.pega||0)-dt;
  },
  hx:()=>Z.fabrica.aw*.74,
  cinta(c,x0,x1,y,alto,f){c.save();c.beginPath();c.rect(x0,y-alto/2,x1-x0,alto);c.clip();const s=alto/64,w=120*s;for(let x=x0-w+(((f%w)+w)%w)+w/2;x<x1+w;x+=w){c.save();c.translate(x,y);if(f<0||this.alReves)c.scale(this.alReves?-1:1,1);pintarTextura(c,'cinta',120*s);c.restore()}c.restore();c.fillStyle='#0003';c.fillRect(x0,y+alto/2,x1-x0,5)},
  abajo(c,s){
    const z=Z.fabrica,{y,y2,x0,x1}=this.m(z);this.alReves=false;this.cinta(c,x0-20,x1+10,y,50,s.cinta||0);this.alReves=true;this.cinta(c,-8,z.aw-90,y2,38,-(s.cinta||0)*.8);
    const zx=z.aw*.42+Math.sin(s.f*(.5+s.n*1.5))*z.aw*.16; // camina para un lado y la cinta lo lleva para el otro
    dibZombi(c,{t:'comun',x:zx,y:y2,a:Math.sin(T*8)*.1*s.n,ph:T*(5+14*s.n),z:Math.abs(Math.sin(T*8))*4*s.n});if(s.n>.5&&Math.sin(T*2)>.2)globo(c,zx+16,y2-26,'!');
    for(const q of s.cs||[])cajita(c,q.x,y-4,32,salto(q.t/.3)*26,q.t<.3?(1-q.t/.3)*-2:Math.sin(q.x*.05)*.05,q.t<.45&&q.t>.3?1.15:1);
  },
  maquina(c,x,y,w,h,s,e,txt){
    c.save();c.translate(x+w/2,y+h);c.scale(1+e*.16,1-e*.2);c.translate(-w/2,-h);
    caja(c,8,10,w,h,8,'#0003');caja(c,0,0,w,h,8,'#4f5f86');caja(c,4,4,w-8,h-22,6,'#6c7fae');c.save();rr(c,0,h-16,w,16,6);c.clip();c.fillStyle='#ffc928';c.fillRect(0,h-16,w,16);c.fillStyle='#2b2d3a';for(let i=-1;i<w/14;i+=2){c.beginPath();c.moveTo(i*14,h);c.lineTo(i*14+14,h-16);c.lineTo(i*14+28,h-16);c.lineTo(i*14+14,h);c.fill()}c.restore();
    engranaje(c,w*.32,h*.36,w*.19,s.cinta*.03||0,'#ffc928');engranaje(c,w*.68,h*.5,w*.14,-(s.cinta*.04||0),'#ff8a5c');
    c.fillStyle=s.n>.5&&Math.sin(T*20)>0?'#ff4d4d':'#7a2f3d';circ(c,w-12,12,5);if(txt)letrero(c,txt,w/2,h-32,13,'#fff','#2b2d3a',4);c.restore();
  },
  arriba(c,s){const z=Z.fabrica,{y,y2}=this.m(z),e=salto(1-(s.golpe||0)/.3);this.maquina(c,8,y-46,88,78,s,e,'');this.maquina(c,z.aw-94,y2-32,80,62,s,salto(((s.golpe||0)+.15)/.3)*.7,'')},
  heroe(n,s){const {y}=this.m(Z.fabrica);return{x:this.hx()+n*42,y:y-2,a:PI,corre:1,z:Math.abs(Math.sin(T*13+n))*4,gol:s.pega>0?s.pega:0}}
};

L.trinchera={col:'#7b8f2e',
  m:z=>({y:z.ah*.71,x:z.aw*.27,a:54,cae:z.aw*.6}),
  piso(c,z){
    const {y,x,a}=this.m(z);c.fillStyle='#a3ad5a';c.fillRect(0,0,z.w,z.h);c.fillStyle='#949e4d';for(let i=0;i<70;i++)c.fillRect(rnd()*z.w,rnd()*z.h,10,4);
    const pozo=(px,py,w,h)=>{c.fillStyle='#6e4f33';c.fillRect(px,py,w,h);c.fillStyle='#5d412a';c.fillRect(px,py,w,8)};pozo(0,y-a/2,z.w,a);pozo(x-24,0,48,y);pozo(z.w/2-20,y,40,z.h);
    c.fillStyle='#93704a';for(let i=0;i<z.w;i+=22)c.fillRect(i+2,y-14,17,34);for(let i=4;i<y-34;i+=20)c.fillRect(x-15,i,30,14);for(let i=y+30;i<z.h;i+=20)c.fillRect(z.w/2-13,i,26,14);
    c.fillStyle='#e6d29b';c.strokeStyle='#a98f55';c.lineWidth=2;bolsas(c,0,y-a/2-13,x-34,true);bolsas(c,x+26,y-a/2-13,z.w-x-26,true);bolsas(c,0,y+a/2,z.w/2-32,true);bolsas(c,z.w/2+22,y+a/2,z.w/2-22,true);
    c.strokeStyle='#4a4632';c.lineWidth=4;for(const [ex,ey] of [[34,26],[z.w-36,z.ah-8],[z.w*.45,20],[60,z.ah-4]]){c.beginPath();c.moveTo(ex-10,ey-10);c.lineTo(ex+10,ey+10);c.moveTo(ex+10,ey-10);c.lineTo(ex-10,ey+10);c.stroke()}
  },
  arranca(s){s.hx=-50;s.hy=14;s.cj=null;s.espera=.12;s.pie=0},
  anda(dt,s){
    const z=Z.trinchera,{y,cae}=this.m(z);s.hx??=-400;s.hy??=10;
    const px=s.on?cae+Math.sin(T*2.2)*16:z.aw+420,py=s.on?42+Math.sin(T*3)*4:-60,q=1-Math.exp(-dt*(s.on?6.5:1.6));s.vh=(px-s.hx)*q;s.hx+=s.vh;s.hy+=(py-s.hy)*q;if(!s.on&&s.hx>z.aw+300)s.hx=-400;
    s.espera-=dt;if(s.on&&!s.cj&&s.espera<0&&s.hx>cae-90)s.cj={t:0,x:s.hx+8};
    if(s.cj){const j=s.cj;j.t+=dt;if(j.t>.62&&!j.piso){j.piso=true;const [a,b]=mundo(s,j.x,y+6);polvo(a,b,9,120)}
      if(j.t>.95){const [a,b]=mundo(s,j.x,y-8);papelitos(a,b,8,120);vuela(a,b,uno(['minigun','lanzacohetes','granada','escopeta','motosierra','laser']),{vx:0,r:42});s.cj=null;s.espera=.7}}
    if(s.n>.4&&s.on&&Math.random()<dt*26){const [a,b]=mundo(s,s.hx,y-20),g=azar(0,DOBLE);part('polvo',a+Math.cos(g)*30,b+Math.sin(g)*16,{vx:Math.cos(g)*170,vy:Math.sin(g)*80,r:azar(4,9),vida:.5,col:'#e6dca0'})}
  },
  abajo(c,s){
    const z=Z.trinchera,{y,cae}=this.m(z),f=s.f*(1+s.n);
    [['comun',.12,1],['corredor',.86,-1],['comun',.38,1]].forEach(([t,q,l],i)=>{const w=Math.sin(f*.35+i*2),x=z.aw*q+w*30+(s.on?(z.aw*q<cae?-1:1)*18*s.n:0),huye=s.n>.5;
      dibZombi(c,{t,x,y:y+(i%2?6:-4),a:huye?(x<cae?0:PI)+Math.sin(T*12+i)*.25:Math.cos(f*.35+i*2)>0?0:PI,ph:f*7+i,z:huye?Math.abs(Math.sin(T*10+i))*6:0},{casco:i!==1})});
    ovalo(c,s.hx+14,y+4,64,24,'#0003');
  },
  arriba(c,s){
    const {y}=this.m(Z.trinchera),j=s.cj;
    if(j){const q=lim(j.t/.62),alto=(1-q)*(y-26),r=q<1?Math.sin(j.t*9)*.22:0,g=j.piso?rebote(j.t-.62,.3)*.25:0;
      if(q<1){c.save();c.translate(j.x,y-alto-30);c.rotate(r);c.fillStyle='#fff';c.beginPath();c.arc(0,-8,27,PI,0);c.fill();c.fillStyle='#ff5d5d';for(const i of [-1,1]){c.beginPath();c.moveTo(0,-35);c.quadraticCurveTo(i*8,-28,i*9,-8);c.lineTo(i*18,-8);c.quadraticCurveTo(i*16,-28,0,-35);c.fill()}c.strokeStyle='#4a4632';c.lineWidth=1.5;c.beginPath();for(const i of [-26,-9,9,26]){c.moveTo(i,-8);c.lineTo(i*.4,16)}c.stroke();c.restore()}
      ovalo(c,j.x,y+16,20*q,8*q,'#0004');c.save();c.translate(j.x,y-alto);c.rotate(r*.6);c.scale(1+g,1-g);pintarTextura(c,'it_caja',44);c.restore()}
  },
  cielo(c,s){ // vuela por encima de todo, también de los otros lugares
    if(s.hx<-300||s.hx>Z.trinchera.aw+250)return;c.save();c.translate(s.hx,s.hy);c.rotate(lim(s.vh*.012,-.3,.3));
    caja(c,-104,-6,64,12,4,'#4c6b2f');caja(c,-112,-20,14,40,4,'#3b5525');c.save();c.translate(-105,-16);c.rotate(T*40);c.fillStyle='#2228';c.fillRect(-13,-2,26,4);c.restore();
    caja(c,-26,-34,46,68,8,'#3b5525');ovalo(c,0,0,52,27,'#5f8539');ovalo(c,-6,-4,38,16,'#77a34a');ovalo(c,32,0,18,16,'#9fe4ff');ovalo(c,37,-6,6,4,'#fff');
    caja(c,-20,-8,24,16,3,'#fff');c.fillStyle='#ff4d4d';c.fillRect(-11,-6,6,12);c.fillRect(-15,-2,14,4);
    c.rotate(T*17);c.fillStyle='#ffffff38';circ(c,0,0,80);for(let i=0;i<4;i++){c.rotate(PI/2);c.fillStyle='#2b331f88';c.fillRect(0,-2.5,70,5);c.fillStyle='#ffd93bcc';c.fillRect(68,-2.5,12,5)}c.fillStyle='#23291a';circ(c,0,0,8);c.restore();
  },
  heroe(n,s){const {y,cae}=this.m(Z.trinchera),j=s.cj,abre=j&&j.t>.55;return{x:(j?j.x:cae)-46+n*92,y:y+4,a:n?PI:0,alza:!abre,z:Math.abs(Math.sin(T*10+n))*9,arma:null}}
};

L.bosque={col:'#12936a',
  ry:(z,x)=>z.ah*.55+Math.sin(x/58)*13,
  piso(c,z){
    c.fillStyle='#3f9a55';c.fillRect(0,0,z.w,z.h);c.fillStyle='#379049';for(let i=0;i<16;i++){c.beginPath();c.ellipse(rnd()*z.w,rnd()*z.h,20+rnd()*30,10+rnd()*14,0,0,7);c.fill()}
    for(let i=0;i<50;i++){c.fillStyle=['#fff','#ffd93b','#ff9ad5'][i%3];circ(c,rnd()*z.w,rnd()*z.h,2.4)}
    c.translate(z.ox-z.x,z.oy-z.y);const rio=(w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let x=-20;x<=z.w+20;x+=10)c.lineTo(x,this.ry(z,x));c.stroke()};rio(80,'#ecd592');rio(64,'#2f9fe0');rio(40,'#4db7f2');
  },
  arranca(s){s.v=1;const z=Z.bosque;for(const [x,y] of this.ARB){const [a,b]=mundo(s,x*z.aw,y*z.ah);for(let i=0;i<2;i++)part('hoja',a,b,{z:20,vx:azar(-60,60),vy:azar(-10,30),vz:azar(20,80),g:120,r:azar(4,7),vida:1,vr:6,col:uno(['#8fe06a','#ffd93b','#ff9a4a'])})}s.cu=0},
  ARB:[[.05,.16,24,1],[.17,.05,20,0],[.3,.12,18,1],[.6,.05,22,0],[.72,.15,17,1],[.95,.12,25,0],[.04,.93,22,0],[.2,.99,19,1],[.36,1,23,0],[.66,.98,20,1],[.93,.95,24,0]],
  anda(dt,s){s.r=(s.r||0)+mezcla(26,210,s.n)*dt;s.cu=(s.cu??9)+dt;if(s.n>.5&&cada(s,'sal',.09,dt)){const z=Z.bosque,x=this.hx(s),[a,b]=mundo(s,x-26,this.ry(z,x)+8);gotas(a,b,3,70)}},
  hx:s=>Z.bosque.aw*.54+Math.sin(s.t*1.7-1)*Z.bosque.aw*.15,
  abajo(c,s){
    const z=Z.bosque;c.lineCap='round';c.lineWidth=4;
    for(const [d,l] of [[-17,.5],[0,.8],[16,.6]]){c.strokeStyle=`rgba(255,255,255,${l})`;c.setLineDash([16+d*.3,38]);c.lineDashOffset=-(s.r||0)-d*3;c.beginPath();for(let x=-10;x<=z.aw+10;x+=12)c.lineTo(x,this.ry(z,x)+d);c.stroke()}c.setLineDash([]);c.lineCap='butt';
    [['comun','#ff5d5d'],['corredor','#ffd93b'],['grandote','#ff8ad8']].forEach(([t,col],i)=>{
      const lejos=((s.r||0)*.8+i*150)%(z.aw+90)-45,x=mezcla(lejos,s.con?this.hx(s)-66-i*54+Math.sin(T*3+i)*8:lejos,s.con?s.n:0);
      dibZombi(c,{t,x,y:this.ry(z,x)-2,a:s.con?Math.sin(T*8+i*2)*.4:s.f*.6+i*2+s.n*T*5,ph:T*(3+9*s.n)+i,z:Math.abs(Math.sin(T*(2+5*s.n)+i))*(2+7*s.n)},{flota:col,sinSombra:true})});
    if(s.con){const x=this.hx(s),y=this.ry(z,x);c.save();c.translate(x,y+3);c.rotate(Math.sin(T*8)*.09);caja(c,-34,-17,68,36,14,'#0003');caja(c,-36,-19,72,34,15,'#a8693a');caja(c,-32,-14,62,9,5,'#c98a54');ovalo(c,34,-2,7,16,'#f0c48c');ovalo(c,34,-2,3.5,9,'#c98a54');c.restore()}
  },
  arriba(c,s){
    const z=Z.bosque,px=z.aw*.86,py=this.ry(z,px);c.save();c.translate(px,py);for(let i=-22;i<22;i+=9){caja(c,i,-44,8,88,2,(i&1)?'#b8794a':'#a86b3c')}c.fillStyle='#7a4a2b';c.fillRect(-25,-46,50,5);c.fillRect(-25,41,50,5);c.restore();
    casa(c,'cab',z.aw*.42,z.ah*.72,66,30,'#9a4f2e',.2*rebote(s.on?s.t:-1));
    this.ARB.forEach(([x,y,r,p],i)=>arbol(c,x*z.aw,y*z.ah,r,p,Math.sin(T*(1.2+s.n*8)+i*1.7)*(.05+.09*s.n)+.3*rebote(s.on?s.t-i*.02:-1)));
  },
  cielo(c,s){if(!(s.cu<1.4)||!s.on)return;const z=Z.bosque;[[.17,.05,-1],[.6,.05,.4],[.95,.12,1],[.72,.15,.8]].forEach(([x,y,l],i)=>{const t=s.cu-i*.05;if(t<0)return;c.save();c.translate(x*z.aw+l*t*170,y*z.ah-t*150);c.globalAlpha=lim(3-t*2.2);c.rotate(-PI/2+l*.7);c.scale(1+t*.6,(1+t*.6)*(.65+.35*Math.sin(T*28+i)));pintarTextura(c,'z_cuervo',74);c.restore()})},
  heroe(n,s){const z=Z.bosque,x=this.hx(s)+6-n*32;return{x,y:this.ry(z,x)-4,a:n?PI*.9:0,alza:Math.sin(T*2)>-.3,z:Math.abs(Math.sin(T*8))*5,arma:null,est:Math.sin(T*8)*.05}}
};

L.shopping={col:'#e0409a',
  TIENDAS:[['JUGUETES','#ff5d5d',['balon','boomerang','trapezoedro']],['HELADOS','#f2559f',['congelador','pildora']],['ROPA','#8a63e8',['superheroe','chaleco']],['MÚSICA','#22a7d8',['guitarra']],['KIOSCO','#ffb020',['zanahoria','whisky','analgesicos']]],
  m:z=>({mx:z.aw/2,my:z.ah*.65,rx:z.aw*.36,ry:z.ah*.2}),
  piso(c,z){
    c.fillStyle='#ffeef6';c.fillRect(0,0,z.w,z.h);c.fillStyle='#fbd9ea';for(let x=0;x<z.w;x+=30)for(let y=0;y<z.h;y+=30)if((x+y)/30%2)c.fillRect(x,y,30,30);
    c.translate(z.ox-z.x,z.oy-z.y);const {mx,my}=this.m(z);ovalo(c,mx+4,my+6,52,34,'#0002');ovalo(c,mx,my,52,33,'#c9b8d8');ovalo(c,mx,my-2,43,26,'#38b0ea');ovalo(c,mx-4,my-5,30,17,'#74d0f8');c.fillStyle='#ffd93b';for(let i=0;i<9;i++)circ(c,mx+Math.cos(i*2.4)*30,my-2+Math.sin(i*2.4)*17,2.2);
    for(const x of [22,z.w-22]){caja(c,x-13,my-13,26,26,5,'#b98a5e');c.fillStyle='#2f8a3d';circ(c,x,my,14);c.fillStyle='#4bb04a';circ(c,x-3,my-4,8)}
  },
  arranca(s){s.w=-2.2},
  anda(dt,s){
    s.w=(s.w??-2.2)+(s.con?3.1:.25)*dt;const z=Z.shopping,{mx,my}=this.m(z);
    if(cada(s,'chorro',s.n>.5?.05:.35,dt)){const [a,b]=mundo(s,mx,my-14);part('gota',a,b,{z:4,vx:azar(-1,1)*(20+50*s.n),vy:azar(-.4,.5)*(16+30*s.n),vz:azar(70,110)+130*s.n,g:420,r:azar(2.5,4.5),vida:.8,col:'#bfeaff'})}
    if(s.n>.5&&cada(s,'venta',.3,dt)){const i=s.v2=((s.v2??-1)+2)%5,[a,b]=mundo(s,(i+.5)*z.aw/5,40);vuela(a,b,uno(this.TIENDAS[i][2]),{vz:170,vy:20,r:30,vida:.8});s.toldo=i;s.tt=T}
  },
  carro(s,atras=0){const {mx,my,rx,ry}=this.m(Z.shopping),w=s.w-atras,x=mx+Math.cos(w)*rx,y=my+Math.sin(w)*ry;return{x,y,a:Math.atan2(Math.cos(w)*ry,-Math.sin(w)*rx)}},
  chango(c,p){c.save();c.translate(p.x,p.y);c.rotate(p.a);caja(c,-24,-17,58,40,6,'#0003');c.fillStyle='#17181d';for(const [x,y] of [[-20,-20],[-20,16],[24,-17],[24,13]])c.fillRect(x,y,9,5);caja(c,-26,-19,56,38,6,'#e8f1fa');c.strokeStyle='#7f93ad';c.lineWidth=2.5;c.beginPath();for(let i=-18;i<28;i+=9){c.moveTo(i,-18);c.lineTo(i,18)}for(let i=-10;i<18;i+=9){c.moveTo(-26,i);c.lineTo(30,i)}c.stroke();c.lineWidth=4;c.strokeStyle='#e0409a';rr(c,-26,-19,56,38,6);c.stroke();c.fillStyle='#e0409a';c.fillRect(-36,-20,6,40);c.fillRect(-36,-18,12,4);c.fillRect(-36,14,12,4);c.restore()},
  abajo(c,s){
    const p=this.carro(s),q=this.carro(s,.42),r=this.carro(s,s.n>.3?3.2+Math.sin(T)*.3:2.6),v=s.con?1:.15;
    dibZombi(c,{t:'corredor',...r,a:r.a+Math.sin(T*(3+9*s.n))*.4,ph:T*(4+12*s.n),z:Math.abs(Math.sin(T*9))*8*s.n});
    dibZombi(c,{t:'grandote',...q,ph:T*20*v,a:q.a+Math.sin(T*16*v)*.1,z:Math.abs(Math.sin(T*12*v))*4*s.n});this.chango(c,p);if(!s.con)cajita(c,p.x,p.y-4,28);
  },
  arriba(c,s){
    const z=Z.shopping,w=z.aw/5;
    this.TIENDAS.forEach(([t,col],i)=>{
      const b=.35*rebote(s.on?s.t-i*.05:-1)+.3*rebote(s.toldo===i?T-s.tt:-1,.35),x=i*w+2,q=w-4;c.fillStyle='#fff';c.fillRect(x,0,q,24);c.fillStyle=col;c.globalAlpha=.35;c.fillRect(x,0,q,24);c.globalAlpha=1;
      c.save();c.translate(x,22);c.scale(1,1+b);c.fillStyle='#0002';c.fillRect(3,4,q-2,20);for(let j=0;j<6;j++){c.fillStyle=j%2?'#fff':col;c.beginPath();c.roundRect(j*q/6,0,q/6+.5,19,[0,0,7,7]);c.fill()}c.restore();
      caja(c,x+3,2-b*14,q-6,19,6,s.n>.5&&Math.sin(T*14+i*1.6)>0?'#fff6b8':'#fff');letrero(c,t,x+q/2,12-b*14,t.length>6?11.5:13,col,null,0,LETRA);
      if(s.n>.3)for(let j=0;j<5;j++){c.fillStyle=(j+(T*10|0))%2?'#ffd93b':'#ff5d5d';circ(c,x+8+j*(q-16)/4,1-b*14,3)}
    });
  },
  heroe(n,s){const p=this.carro(s);return{x:p.x+Math.cos(p.a)*(4-n*16),y:p.y+Math.sin(p.a)*(4-n*16),a:p.a,alza:true,z:6+Math.abs(Math.sin(T*9))*4,arma:null,esc:.88}}
};

const redondel=(c,x,y,on,col,n)=>{const q=n*Math.sin(T*9)*2;ovalo(c,x,y+4,50+q,35+q,'#0003');ovalo(c,x,y,50+q,35+q,'#fff');ovalo(c,x,y,44+q,30+q,on||n>.1?col:'#b9bfd0');ovalo(c,x,y,34+q,22+q,on||n>.1?'#ffffff44':'#ffffff55')};
L.j1={col:COLOR_J[0],
  arranca(s){s.zs=[0,1,2,3].map(i=>({t:uno(['comun','corredor','comun']),ang:i*PI/2+.6,d:0,f:-.05*i}));s.ronda=0;const [x,y]=mundo(s,99,40);polvo(x,y,8,130,'#c8a87a')},
  anda(dt,s){
    s.gira=0;if(!s.on)return;s.ronda+=dt;const c=s.ronda;
    if(c>.55&&c<.95)s.gira=1;
    if(c>.62&&!s.pum){s.pum=true;const [x,y]=mundo(s,99,34);estrellas(x,y,10);cartelito(x,y-34,'¡PUM!','#ffd93b',34);suena('bate')}
    if(c>1.4){s.ronda=0;s.pum=false;s.zs.forEach(z=>z.t=uno(['comun','corredor','grandote','comun']))}
  },
  abajo(c,s){redondel(c,99,38,!D?.dos,COLOR_J[0],s.n);
    if(s.on)s.zs.forEach((z,i)=>{const q=lim(s.ronda/.4),v=lim((s.ronda-.62)/.7),r=(72-14*lim((s.ronda-.2)/.4))+v*190,x=99+Math.cos(z.ang)*r*1.15,y=36+Math.sin(z.ang)*r*.62;if(v>=1)return;
      dibZombi(c,{t:z.t,x,y,esc:frena(q),a:z.ang+PI+v*16,ph:T*14+i,z:v?salto(v)*75:(1-frena(q))*-8})})},
  heroe(n,s){if(n)return{x:99+222+42,y:38,esc:s.t>.35?1-frena((s.t-.35)/.25):1,z:salto((s.t-.2)/.4)*40,a:PI/2};return{x:99,y:34,a:s.gira?s.ronda*22:PI/2+Math.sin(T*6)*.5,gol:s.gira?.13:0,z:s.gira?8:Math.abs(Math.sin(T*9))*4,arma:'bate'}}
};
L.j2={col:COLOR_J[1],tapa:[156,42],
  arranca(s){s.salio=D?.dos;s.choca=0;const [x,y]=mundo(s,...this.tapa);polvo(x,y,9,120);if(!D?.dos){const h=heroes[1];h.vis=true;h.x=x;h.y=y;h.esc=0;h.z=0}},
  anda(dt,s){s.ab=mezcla(s.ab||0,s.on&&!D?.dos||S.j1.on&&D?.dos||heroes[1].vuelve?1:0,1-Math.exp(-dt*16));
    if(s.on&&s.t>.75){if(cada(s,'choca',1,dt)){const [x,y]=mundo(s,92,14);estrellas(x,y,9);cartelito(x,y-26,uno(['¡CHOQUE!','¡DALE!','¡EQUIPO!']),'#fff',21);suena('pina')}}},
  abajo(c,s){redondel(c,88,38,D?.dos,COLOR_J[1],s.n);const [x,y]=this.tapa,a=s.ab||0;ovalo(c,x,y,25,17,'#3a3f52');ovalo(c,x,y+1,20,13,'#14161f');
    c.save();c.translate(x+a*38,y-a*(26+Math.sin(T*9)*4)-salto(lim(s.on?s.t/.4:0))*30);c.rotate(a*.7+(s.on?Math.sin(T*12)*.12*s.n:0));ovalo(c,0,3,23,15,'#4b5064');ovalo(c,0,0,23,15,'#8d94ad');c.strokeStyle='#646b84';c.lineWidth=3;c.beginPath();c.ellipse(0,0,15,9,0,0,7);c.moveTo(-15,0);c.lineTo(15,0);c.moveTo(0,-9);c.lineTo(0,9);c.stroke();c.restore()},
  heroe(n,s){const c=((s.t-.75)%1+1)%1,j=s.t>.6?salto(lim((c>.72?c-1:c)/.28+.5))*26:0;if(n===0)return{x:66,y:38,a:0,alza:s.t>.5,z:j,arma:null};
    if(!D?.dos&&s.t<.5){const q=lim(s.t/.5);return{ya:1,x:mezcla(this.tapa[0],112,suave(q)),y:mezcla(this.tapa[1],38,q),a:PI+q*DOBLE,esc:frena(q*2.5),z:salto(q)*58}}return{x:112,y:38,a:PI,alza:true,z:j,arma:null}}
};
L.enred={col:'#7a55f0',LUG:[[22,48],[60,57],[138,57],[176,48]],
  arranca(s){s.lleg=[];const [x,y]=mundo(s,99,10);estrellas(x,y,6,'#b9a2ff')},
  anda(dt,s){if(s.on)[1,2,3].forEach(i=>{const cuando=E.pantalla==='sala'?(i<E.sala?.05:1e9):.1+i*.16;if(s.t>cuando&&!s.lleg[i]){s.lleg[i]=true;const [x,y]=mundo(s,...this.LUG[i]);estrellas(x,y,6,COLOR_J[i]);polvo(x,y,4,70,'#fff')}})},
  abajo(c,s){
    this.LUG.forEach(([x,y],i)=>{ovalo(c,x,y+4,23,14,'#fff');ovalo(c,x,y+4,19,11,s.n>.1&&(!i||s.lleg?.[i])?COLOR_J[i]:'#9aa1bb')});
    c.save();c.translate(99,34);ovalo(c,2,8,24,13,'#0004');caja(c,-15,-2,30,14,5,'#5a6080');caja(c,-4,-22,8,24,2,'#8d94ad');c.translate(0,-22);c.rotate(Math.sin(T*(.8+5*s.n))*(.25+.2*s.n));ovalo(c,0,0,27,17,'#fff');ovalo(c,0,1,22,13,'#c9cfe6');c.fillStyle='#ff4d4d';c.fillRect(-2,-15,4,16);circ(c,0,-16,5+s.n*Math.sin(T*16)*2);c.restore();
    c.lineWidth=5;c.lineCap='round';for(let i=0;i<3;i++){const q=(T*(s.n>.3?1.7:.5)+i/3)%1;c.strokeStyle=`rgba(${s.n>.3?'255,225,77':'255,255,255'},${(1-q)*(.35+.65*s.n)})`;for(const l of [0,PI]){c.beginPath();c.arc(99,-2,20+q*(40+46*s.n),l-.5,l+.5);c.stroke()}}c.lineCap='butt';
    if(s.on)[1,2,3].forEach(i=>{if(!s.lleg[i])return;const [x,y]=this.LUG[i],q=lim((s.t-(E.pantalla==='sala'?.05:.1+i*.16))/.35);
      if(q<1){c.globalAlpha=1-q;c.fillStyle=COLOR_J[i];c.fillRect(x-19*(1-q*.6),y-130,38*(1-q*.6),136);c.globalAlpha=1}
      dibHeroe(c,{x,y,a:PI/2+Math.sin(T*5+i)*.4,esc:frena(q*1.4),z:Math.abs(Math.sin(T*7+i*1.3))*11+(1-frena(q))*60,alza:true},i)});
  },
  heroe(n){const [x,y]=this.LUG[n];return{x:x+(n?0:0),y,a:PI/2+Math.sin(T*5)*.4,alza:true,z:Math.abs(Math.sin(T*7))*11,arma:null}}
};

const MUESTRA={armas:['katana','minigun','guitarra','granada','bate','laser','hacha','boomerang','lanzacohetes'],powerups:['radar','chaleco','velocidad','jetpack','clon','tormenta','meteoritos','pildora'],enemigos:['z_comun','z_lobo','z_swat','z_rugbier','z_cuervo','z_viscosidad'],jefes:['jefe_carnicero','jefe_reina','jefe_brujo','jefe_platillo','jefe_gusano']},EN_MANO=['bate','guitarra','katana','motosierra','hacha','sopladora'];
L.ayuda={col:'#0f9fb8',
  arranca(s){s.i=-1;s.pr=0},
  lista:()=>E.pantalla==='ayuda'?MUESTRA[E.tab]||MUESTRA.armas:[...MUESTRA.armas.slice(0,5),'jetpack','z_lobo'],
  anda(dt,s){if(s.on&&cada(s,'pr',.36,dt)){s.i=(s.i+1);if(s.con){const [x,y]=mundo(s,Z.ayuda.aw/2,Z.ayuda.ah*.42);estrellas(x,y,3)}}},
  abajo(c,s){const m=Z.ayuda.aw/2;ovalo(c,m+4,78,60,12,'#0003');caja(c,m-56,48,112,30,5,'#a8693a');caja(c,m-52,44,104,26,5,'#fff');c.fillStyle='#ffd0e6';for(let i=0;i<13;i+=2)c.fillRect(m-52+i*8,44,8,26);
    ['katana','guitarra','pistola','bate'].forEach((q,i)=>{c.save();c.translate(m-38+i*25,55-(s.n*Math.max(0,Math.sin(T*9+i*1.5))*13));c.rotate(Math.sin(T*(1+s.n*6)+i)*.2);pintarTextura(c,'it_'+q,30);c.restore()});
    const x=m-6+s.n*(s.on||s.n>.02?54:0);dibZombi(c,{t:'comun',x,y:Z.ayuda.ah*.72,a:mezcla(-PI/2+Math.sin(T*1.3)*.4,PI*.9+Math.sin(T*20)*.2,s.n),ph:T*(1.5+16*s.n),z:Math.abs(Math.sin(T*10))*8*s.n});if(s.n<.2)globo(c,x+18,Z.ayuda.ah*.72-30,'?')},
  arriba(c,s){
    const z=Z.ayuda,m=z.aw/2,b=.3*rebote(s.on?s.t:-1);c.save();c.translate(m,38);c.scale(1,1+b);caja(c,-60,-22,120,22,5,'#0002');for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff':'#0f9fb8';c.beginPath();c.roundRect(-62+i*15.5,-32,15.8,30,[0,0,8,8]);c.fill()}c.restore();
    if(!s.on)return;const Q=this.lista(),N=Math.min(6,Q.length); // desfile alrededor del puesto
    for(let i=0;i<N;i++){const q=frena((s.t-i*.05)/.35),a=T*1.5+i/N*DOBLE,x=m+Math.cos(a)*58*q,y=z.ah*.36+Math.sin(a)*36*q,key=Q[(i+(s.i/6|0)*N)%Q.length],per=key.includes('_');c.save();c.translate(x,y+Math.sin(T*6+i)*3);c.scale(q,q);ovalo(c,0,2,19,19,'#0003');ovalo(c,0,0,19,19,'#fff');ovalo(c,0,0,16.5,16.5,per?'#ffd0d0':'#fff3bf');pintarTextura(c,per?key:'it_'+key,per?40:29,per?PI/2:0);c.restore()}
  },
  heroe(n,s){return{x:Z.ayuda.aw/2+(D?.dos?(n?26:-26):0),y:Z.ayuda.ah*.76,a:PI/2+Math.sin(T*7)*.5,arma:EN_MANO[(lim(s.i,0,1e9)+n*2)%6],gol:lim(s.pr-.06,0,.26),z:salto(1-lim(s.pr/.36))*9}}
};
L.puntajes={col:'#f0a500',tinta:'#3a2600',
  arranca(s){s.pf=0;const [x,y]=mundo(s,Z.puntajes.aw/2,56);papelitos(x,y,22,260)},
  anda(dt,s){if(s.on&&s.t>.3&&cada(s,'pf',.5,dt)){const [x,y]=mundo(s,Z.puntajes.aw/2+azar(-40,40),50);papelitos(x,y,9,220)}},
  m:()=>Z.puntajes.aw/2,
  abajo(c,s){
    const m=this.m();if(s.n>.1){c.save();c.globalAlpha=s.n*.55;for(const l of [-1,1]){c.fillStyle='#fff6b0';c.beginPath();c.moveTo(m+l*66,132);c.lineTo(m+Math.sin(T*3+l)*18-22,20);c.lineTo(m+Math.sin(T*3+l)*18+22,20);c.fill()}c.restore()}
    [[-45,34,'#dfe6f2','2'],[45,24,'#e8a06a','3'],[0,54,'#ffd93b','1']].forEach(([x,h,col,t],i)=>{const g=.22*rebote(s.on?s.t-i*.06:-1);c.save();c.translate(m+x,112);c.scale(1,1+g);caja(c,-21,-h+6,46,h+2,3,'#0003');caja(c,-23,-h,46,h,3,col);c.fillStyle='#0002';c.fillRect(-23,-h+18,46,h-18);caja(c,-23,-h,46,20,3,col);c.fillStyle='#fff5';c.fillRect(-23,-h,46,5);letrero(c,t,0,-h/2+10,17,'#fff','#0006',4);c.restore()});
    const q=s.on?frena((s.t-.1)/.3):0;[['corredor',-45,78],['comun',45,88]].forEach(([t,x,y],i)=>{const j=Math.abs(Math.sin(T*8+i*1.5));dibZombi(c,{t,x:m+x,y:y-6+(1-Math.max(q,.001))*0,a:PI/2+Math.sin(T*(1+5*s.n)+i)*.35,ph:T*(1+13*s.n)+i,z:j*12*s.n})});
    if(!s.con)this.copa(c,m,44-Math.abs(Math.sin(T*2))*4,1+.2*s.n,Math.sin(T*2)*.12);
  },
  copa(c,x,y,e,r){c.save();c.translate(x,y);c.rotate(r);c.scale(e,e);c.lineWidth=4;c.strokeStyle='#e08a00';for(const l of [-1,1]){c.beginPath();c.arc(l*12,-7,6,0,7);c.stroke()}caja(c,-10,9,20,6,2,'#8a5a2e');c.fillStyle='#e08a00';c.fillRect(-3,0,6,10);c.fillStyle='#ffc21a';c.beginPath();c.moveTo(-13,-16);c.lineTo(13,-16);c.quadraticCurveTo(12,4,0,5);c.quadraticCurveTo(-12,4,-13,-16);c.fill();ovalo(c,0,-16,13,4,'#fff0a0');estrella(c,0,-7,5.5,'#fff');c.restore()},
  arriba(c,s){const z=Z.puntajes,m=this.m();if(s.con){const h=heroes[0];this.copa(c,h.x-z.ox,h.y-z.oy-h.z-32,1.15,Math.sin(T*9)*.2)}
    const n=Math.max(0,...(D?.mapas||[]).map(q=>q.record)),v=s.on?(s.t<.9?Math.random()*99999|0:n):n;caja(c,m-46,128,92,27,7,'#0003');caja(c,m-48,124,96,28,7,'#2b2350');letrero(c,String(v).padStart(5,'0'),m,139,17,s.n>.5&&Math.sin(T*16)>0?'#fff':'#ffd93b')},
  heroe(n){const m=this.m();return n?{x:m-45,y:70,a:PI/2,alza:true,z:14+Math.abs(Math.sin(T*8+1))*13,arma:null}:{x:m,y:50,a:PI/2+Math.sin(T*6)*.4,alza:true,z:Math.abs(Math.sin(T*8))*15,arma:null}}
};
L.sugerir={col:'#e63946',
  arranca(s){s.car=.02;s.L=[]},
  m:()=>Z.sugerir.aw*.6,
  anda(dt,s){
    s.L??=[];s.boca=mezcla(s.boca||0,s.on?1:0,1-Math.exp(-dt*18));s.glup=(s.glup||0)-dt;
    if(s.on&&cada(s,'car',.46,dt))s.L.push({t:0,q:uno(['katana','guitarra','jetpack','zanahoria','z_lobo','minigun','jefe_reina'])});
    for(let i=s.L.length;i--;)if((s.L[i].t+=dt/.55)>=1){s.L.splice(i,1);s.glup=.25;const [x,y]=mundo(s,this.m(),70);part('estrella',x,y-10,{vx:azar(-90,90),vy:-90,vida:.35})}
  },
  abajo(c,s){
    const m=this.m(),g=salto(lim(1-(s.glup||0)/.25))*.16+.2*rebote(s.on?s.t:-1),b=s.boca||0,py=122;ovalo(c,m+4,py,38,11,'#0003');c.save();c.translate(m,py);c.scale(1+g,1-g);
    caja(c,-20,-20,40,20,4,'#8f1f2b');caja(c,-34,-104,68,90,[30,30,8,8],'#c9283a');caja(c,-34,-104,60,86,[30,24,8,8],'#f04a57');c.fillStyle='#ffffff40';c.beginPath();c.ellipse(-17,-84,8,14,.5,0,7);c.fill();
    const par=Math.sin(T*.9)>.985?.1:1;for(const l of [-1,1]){ovalo(c,l*12-2,-76,10,11*par,'#fff');ovalo(c,l*12-2+Math.sin(T*1.3)*3-3*b,-75,5,5.5*par,'#17181d')}
    caja(c,-25,-54-b*4,46,9+b*17,7,'#4a0d16');if(b>.3){ovalo(c,-2,-32,13,5,'#ff8a94')}caja(c,-22,-54-b*4,40,5,2,'#fff');letrero(c,'IDEAS',-3,-14,11,'#fff','#8f1f2b',4);c.restore();
  },
  arriba(c,s){
    const m=this.m();for(const l of s.L||[]){const q=suave(l.t),x=mezcla(34,m-4,q),y=mezcla(104,82,q)-salto(l.t)*58;c.save();c.translate(x,y);c.rotate(Math.sin(l.t*9)*.5);c.scale(1.1-q*.5,1.1-q*.5);caja(c,-17,-12,36,28,3,'#0003');caja(c,-19,-14,36,28,3,'#fff');c.strokeStyle='#d5dcec';c.lineWidth=2;c.strokeRect(-17,-12,32,24);pintarTextura(c,l.q.includes('_')?l.q:'it_'+l.q,26);c.restore()}
    if(s.con){const y=62-Math.abs(Math.sin(T*6))*6;c.save();c.translate(34,y);if(Math.sin(T*12)>-.4){c.strokeStyle='#ffd93b';c.lineWidth=3;c.beginPath();for(let i=0;i<7;i++){const a=PI+i*PI/6;c.moveTo(Math.cos(a)*15,Math.sin(a)*15);c.lineTo(Math.cos(a)*21,Math.sin(a)*21)}c.stroke()}ovalo(c,0,0,11,11,'#ffe45c');ovalo(c,-3,-4,4,3,'#fff');caja(c,-5,9,10,8,2,'#8d94ad');c.restore()}
  },
  heroe(n,s){return{x:34-n*4,y:116+n*28,a:-.35,alza:s.car>.25,z:salto(1-lim(s.car/.46))*10,arma:null}}
};
for(const n of [0,1])L['control'+n]={col:COLOR_J[n],heroe(m,s){const z=Z[n?'j2':'j1'],y=Z['control'+n],q=m===n,p=s.t*1.4|0,d=[[1,0],[0,1],[-1,0],[0,-1]][p%4],f=salto(s.t*1.4%1);const o=Z[m?'j2':'j1'];return{x:o.ox-y.ox+99+(q?d[0]*f*46:0),y:o.oy-y.oy+36+(q?d[1]*f*20:0),a:q?Math.atan2(d[1],d[0]):PI/2,corre:q,z:q?f*8:0}}};
const TODOS=Object.keys(L);for(const id of TODOS)S[id]={id,n:0,t:0,f:Math.random()*9,on:false,con:false};

/* ---------- la calle: héroes, zombies sueltos y cajas que caen ---------- */
const TIPOS=['comun','corredor','comun','grandote','comun','rugbier','comun','swat'];
function poblar(){sueltos=TIPOS.map((t,i)=>({t,x:VW/2+(i%2?1:-1)*azar(180,VW/2-60),y:AV+azar(130,185),a:azar(0,6),ph:azar(0,6),z:0,vx:0,vy:0,vz:0,mareo:0,tw:0,v:ZT[t].sp*azar(.8,1.1),b:azar(0,9)}))}
function volar(z,a,f=1){Object.assign(z,{vuela:true,vx:Math.cos(a)*330*f,vy:Math.sin(a)*150*f,vz:azar(210,300)*f,vr:azar(9,16)*(Math.random()<.5?-1:1)})}
function pegar(h,radio,fuerte){
  let n=0;for(const z of sueltos){const d=Math.hypot(z.x-h.x,(z.y-h.y)*1.2);if(z.vuela||d>radio)continue;volar(z,Math.atan2(z.y-h.y,z.x-h.x),fuerte?1.15:.9);n++;estrellas((z.x+h.x)/2,(z.y+h.y)/2,6)}
  if(n){E.golpes=E.tGolpe<1.6?E.golpes+n:n;E.tGolpe=0;cartelito(h.x,h.y-44,E.golpes>2?'¡x'+E.golpes+'!':uno(['¡PUM!','¡TOMÁ!','¡CHAU!','¡PLAF!']),E.golpes>2?'#ff8ad8':'#ffd93b',E.golpes>2?30:24);suena(h.arma==='guitarra'?'guitarra':'bate')}
  h.gol=.26;h.cd=.7;return n;
}
// De a uno, el patio del medio está libre y casi todo pasa ahí; de a dos lo ocupan los controles y se van a las puntas
const rincon=f=>!D?.dos&&Math.random()<f?[VW/2+azar(-320,320),AV+azar(138,192)]:[Math.random()<.5?azar(30,VW*.24):azar(VW*.76,VW-30),AV+azar(20,190)];
const enCalle=(x,y,m=16)=>[lim(x,m,VW-m),lim(y,AV+m+6,AV+206-m)];
function andaSueltos(dt){
  const libre=!E.act,H=heroes[0],q=E.act&&Z[E.act],puerta=q&&[q.x+q.w/2,q.y<AV?AV+24:q.y>=AV+200?AV+184:AV+150];
  sueltos.forEach((z,i)=>{
    z.mareo-=dt;z.ph+=dt*z.v*.12;
    if(z.vuela){z.x+=z.vx*dt;z.y+=z.vy*dt;z.z+=z.vz*dt;z.vz-=760*dt;z.a+=z.vr*dt;if(z.x<14||z.x>VW-14){z.vx*=-.8;z.x=lim(z.x,14,VW-14)}z.y=enCalle(0,z.y)[1];
      if(z.z<=0){z.z=0;polvo(z.x,z.y,5,90);if(z.vz<-160){z.vz*=-.42;z.vx*=.5;z.vy*=.5}else{z.vuela=false;z.mareo=1.3;z.est=.2}}return}
    z.est=mezcla(z.est||0,0,dt*6);
    if(z.mareo>0){z.a+=dt*3;return}
    if(z.cae>0){z.cae-=dt;z.est=.3;if(z.cae<=0)z.est=0;return}
    z.b-=dt;const cerca=i<5||Math.hypot(H.x-z.x,H.y-z.y)<260;let tx,ty;
    if(cerca&&libre){tx=H.x;ty=H.y}else if(puerta&&i<4){tx=puerta[0]+(i-1.5)*52;ty=puerta[1]}else{if(z.b<0||z.px==null){z.b=azar(2,5);[z.px,z.py]=enCalle(...rincon(.75))}tx=z.px;ty=z.py}
    let dx=tx-z.x,dy=ty-z.y;const d=Math.hypot(dx,dy)||1;
    for(const o of sueltos)if(o!==z){const ex=z.x-o.x,ey=z.y-o.y,e=ex*ex+ey*ey;if(e<1500&&e>1){dx+=ex*1600/e*d/60;dy+=ey*1600/e*d/60}}
    const m=Math.hypot(dx,dy)||1;if(d<12){z.a=giroA(z.a,q?Math.atan2(q.y+q.h/2-z.y,q.x+q.w/2-z.x):z.a+Math.sin(T+i),dt*4);return}
    const v=z.v*(cerca&&libre?1.1:.75);z.x+=dx/m*v*dt;z.y+=dy/m*v*dt;z.a=giroA(z.a,Math.atan2(dy,dx),dt*7);[z.x,z.y]=enCalle(z.x,z.y);
    if(Math.random()<dt*.05){z.cae=.9;polvo(z.x+Math.cos(z.a)*14,z.y+Math.sin(z.a)*14,7,80);cartelito(z.x,z.y-22,'¡ay!','#fff',16)} // se tropieza solo
  });
}
function andaCajas(dt){
  if((E.tCaja-=dt)<0&&cajas.length<2){E.tCaja=azar(4,7);const [x,y]=rincon(.8);cajas.push({x,y,z:420,v:0,t:0,est:0})}
  for(let i=cajas.length;i--;){
    const b=cajas[i];b.t+=dt;b.est=mezcla(b.est,0,dt*9);if(b.z>0||b.v){b.v-=900*dt;b.z+=b.v*dt;if(b.z<=0){b.z=0;if(b.v<-150){b.est=.3;polvo(b.x,b.y+10,8,120);b.v*=-.35;for(const z of sueltos)if(!z.vuela&&Math.hypot(z.x-b.x,z.y-b.y)<44)volar(z,Math.atan2(z.y-b.y,z.x-b.x),.7)}else b.v=0}}
    const h=heroes.find(h=>h.vis&&Math.hypot(h.x-b.x,h.y-b.y)<46);
    if(h&&b.z<20){cajas.splice(i,1);h.arma=uno(EN_MANO.filter(a=>a!==h.arma));papelitos(b.x,b.y,16,200);vuela(b.x,b.y,h.arma,{vx:0,vy:0,r:46});suena('caja')}
  }
}
function andaAuto(dt){
  if(!E.auto){if((E.tAuto-=dt)<0&&!D?.dos&&E.pantalla==='menu'){E.auto={x:-70};E.tAuto=azar(13,20)}return}
  const a=E.auto;a.x+=470*dt;a.y=AV+178;if(Math.random()<dt*30)part('polvo',a.x-44,a.y+4,{vx:-60,r:6,vida:.4,col:'#d9d9e6'});
  for(const z of sueltos)if(!z.vuela&&Math.abs(z.x-a.x-20)<46&&Math.abs(z.y-a.y)<34){volar(z,azar(-2.6,-.5),1.2);estrellas(z.x,z.y,6);cartelito(z.x,z.y-30,'¡BIP!','#fff',20)}
  if(a.x>VW+80)E.auto=null;
}
function andaHeroes(dt){
  const id=E.act,s=id&&S[id];
  for(const h of heroes){
    h.gol=Math.max(0,h.gol-dt);h.cd-=dt;if(!h.vis)continue;
    const x0=h.x,y0=h.y,solo=h.n===1&&!D?.dos&&id!=='j2';h.vuelve=solo;
    if(solo){ // el invitado se vuelve por la tapa de la calle
      const [x,y]=mundo(S.j2,...L.j2.tapa),d=Math.hypot(x-h.x,y-h.y),v=Math.min(d,620*dt);h.alza=false;h.z=mezcla(h.z,0,dt*12);if(d<8){h.esc-=dt*6;h.a+=dt*20;if(h.esc<=0){h.vis=false;h.vuelve=false;polvo(x,y,5)}}else{h.x+=(x-h.x)/d*v;h.y+=(y-h.y)/d*v;h.a=Math.atan2(y-h.y,x-h.x);h.ph+=dt*26}continue}
    if(s&&!s.no){
      const z=Z[id],p=L[id].heroe(h.n,s,h),px=z.ox+p.x,py=z.oy+p.y;if(p.ya)h.llego=true;
      if(!h.llego){[h.tx,h.ty]=conLupa(id,px,py);
        const d=Math.hypot(h.tx-h.x,h.ty-h.y),v=Math.max(950,d*7)*dt;h.alza=false;h.esc=mezcla(h.esc,1,lim(dt*14));
        if(d<=v+3||reduceMotion){h.llego=true;polvo(h.tx,h.ty,7,110)}
        else{const a=Math.atan2(h.ty-h.y,h.tx-h.x);h.x+=Math.cos(a)*v;h.y+=Math.sin(a)*v;h.a=a;h.ph+=dt*38;h.z=Math.abs(Math.sin(h.ph*.5))*9;h.est=.12;if(Math.random()<dt*50)polvo(h.x,h.y+8,1,30);
          for(const z of sueltos)if(!z.vuela&&Math.hypot(z.x-h.x,z.y-h.y)<34){volar(z,a+azar(-.9,.9),.8);estrellas(z.x,z.y,4)}continue}
      }
      Object.assign(h,{x:px,y:py,a:p.a??h.a,z:p.z||0,esc:p.esc??1,alza:!!p.alza,est:p.est||0});if(p.gol)h.gol=p.gol;h.mano=p.arma;h.ph=p.corre?T*24:T*3;continue;
    }
    // suelto por la calle: va al mouse; si no lo usan, sale a buscar cajas y zombies
    h.llego=false;h.mano=undefined;h.alza=false;h.est=0;h.esc=mezcla(h.esc,1,lim(dt*12));h.z=mezcla(h.z,0,lim(dt*14));
    let tx,ty,v;const conMouse=E.quieto<3&&E.mx>=0;
    if(h.n){tx=heroes[0].x-52;ty=heroes[0].y+16;v=300}
    else if(conMouse){[tx,ty]=enCalle(E.mx,E.my);v=Math.max(380,Math.hypot(tx-h.x,ty-h.y)*4)}
    else{const b=cajas.find(b=>b.z<60),c=sueltos.filter(z=>!z.vuela&&z.mareo<=0).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];[tx,ty]=b?[b.x,b.y]:c?[c.x,c.y]:[VW/2,AV+158];v=b?330:200}
    const d=Math.hypot(tx-h.x,ty-h.y),[sx]=[Math.min(d,v*dt)];
    if(d>(conMouse&&!h.n?18:6)){h.x+=(tx-h.x)/d*sx;h.y+=(ty-h.y)/d*sx;h.a=giroA(h.a,Math.atan2(ty-h.y,tx-h.x),lim(dt*16));h.ph+=dt*(v>300?26:18)}else h.ph+=dt*3;
    [h.x,h.y]=[lim(h.x,16,VW-16),lim(h.y,20,VH-20)];
    if(h.cd<=0){const c=sueltos.find(z=>!z.vuela&&z.mareo<=0&&Math.hypot(z.x-h.x,z.y-h.y)<54);if(c){h.a=Math.atan2(c.y-h.y,c.x-h.x);pegar(h,66)}}
    h.vx=(h.x-x0)/dt;h.vy=(h.y-y0)/dt;
  }
}

/* ---------- el fondo quieto ---------- */
function teclado(){ // las teclas pintadas en la calle: [texto, x, y, ancho, eje, lado]
  const y=AV+34,m=VW/2-330,x=Math.max(16,(m-282)/2),dx=VW-x-262;teclas=[];
  const cruz=(x,y)=>teclas.push({t:'W',x:x+36,y,w:32,e:'vy',l:-1},{t:'A',x,y:y+36,w:32,e:'vx',l:-1},{t:'S',x:x+36,y:y+36,w:32,e:'vy',l:1},{t:'D',x:x+72,y:y+36,w:32,e:'vx',l:1});
  cruz(x,y);return{x,y,dx};
}
function pintarTecla(c,q,on){caja(c,q.x,q.y+4,q.w,30,7,on?'#c98a00':'#3f4457');caja(c,q.x,q.y+(on?2:0),q.w,28,7,on?'#ffd93b':'#eef1fa');letrero(c,q.t,q.x+q.w/2,q.y+15+(on?2:0),q.t.length>2?12:15,'#2b2f40',null,0)}
function comoSeJuega(c){
  const {x,y,dx}=teclado(),txt=(t,x,y,al='left',tam=17)=>{c.font=`800 ${tam}px ${LETRA}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle='#fff';c.fillText(t,x,y)};
  const linea=(ks,t,x,y)=>{let a=x;for(const q of ks){const w=q.length>2?50:q.length>1?34:30;pintarTecla(c,{t:q,x:a,y,w},false);a+=w+5}txt(t,a+5,y+16)};
  teclas.forEach(q=>pintarTecla(c,q,false));txt('Moverte',x+52,y+86,'center');
  const mx=x+182;caja(c,mx-22,y,44,64,20,'#3f4457');caja(c,mx-22,y-4,44,64,20,'#eef1fa');c.fillStyle='#ffd93b';c.beginPath();c.moveTo(mx-1,y-4);c.lineTo(mx-1,y+20);c.lineTo(mx-22,y+20);c.lineTo(mx-22,y+14);c.quadraticCurveTo(mx-20,y-3,mx-1,y-4);c.fill();c.strokeStyle='#3f4457';c.lineWidth=2.5;c.beginPath();c.moveTo(mx,y-4);c.lineTo(mx,y+20);c.moveTo(mx-22,y+20);c.lineTo(mx+22,y+20);c.stroke();
  txt('Apuntar y pegar',mx,y+86,'center');
  if(D?.hayMando){
    linea(['E'],'Abrir caja',x,y+106);linea(['F'],'Lanzar',x+148,y+106);linea(['1','0'],'Elegir',x,y+140);linea(['P'],'Pausa',x+148,y+140);
    joystick(c,dx+52,y+32,1.25,0);txt('Palanca izq.: moverte',dx+106,y+12,'left',15);txt('Palanca der.: apuntar',dx+106,y+34,'left',15);
    linea(['RT'],'Usar',dx,y+72);linea(['LT'],'Lanzar',dx+124,y+72);linea(['A'],'Abrir caja',dx,y+106);linea(['LB','RB'],'Elegir',dx+124,y+106);linea(['Start'],'Pausa',dx,y+140);
  }else{linea(['E'],'Abrir caja',dx+40,y-6);linea(['F'],'Lanzar o soltar',dx+40,y+30);linea(['1','0'],'Elegir objeto',dx+40,y+66);linea(['P'],'Pausa',dx+40,y+102);linea(['H'],'Ayuda',dx+160,y+102)}
}
function joystick(c,x,y,e,on,p=0){
  c.save();c.translate(x,y);c.scale(e,e);c.fillStyle='#2b2f40';c.beginPath();c.moveTo(-20,-15);c.lineTo(20,-15);c.quadraticCurveTo(34,-14,38,12);c.quadraticCurveTo(38,24,28,20);c.lineTo(16,8);c.lineTo(-16,8);c.lineTo(-28,20);c.quadraticCurveTo(-38,24,-38,12);c.quadraticCurveTo(-34,-14,-20,-15);c.fill();
  const d=[[1,0],[0,1],[-1,0],[0,-1]][p%4];c.fillStyle='#11131c';circ(c,-19,-3,8);circ(c,8,3,6.5);c.fillStyle='#aab2cc';circ(c,-19+(on?d[0]*4:0),-3+(on?d[1]*4:0),5.5);circ(c,8,3,4.5);
  [['#ffd93b',0,-6],['#ff5d5d',6,0],['#3ddc84',0,6],['#4aa8ff',-6,0]].forEach(([q,a,b],i)=>{c.fillStyle=on&&p%4===i?'#fff':q;circ(c,22+a,-4+b,on&&p%4===i?4:3)});c.restore();
}
function pintarFondo(c){
  const antes=semilla;semilla=99;c.fillStyle='#8bd169';c.fillRect(0,0,VW,VH);
  c.fillStyle='#efe2c8';c.fillRect(0,AV-7,VW,220);c.fillStyle='#646b82';for(const z of [Z.barrio,Z.fabrica]){c.fillStyle='#efe2c8';c.fillRect(z.x+z.w+3,0,48,VH);c.fillStyle='#646b82';c.fillRect(z.x+z.w+9,0,36,VH)}
  c.fillStyle='#646b82';c.fillRect(0,AV,VW,206);c.fillStyle='#5c6379';for(let i=0;i<90;i++)c.fillRect(rnd()*VW,AV+rnd()*200,12,3);
  const m=VW/2;c.save();c.beginPath();c.rect(0,AV,VW,206);c.clip();caja(c,m-346,AV-20,692,246,40,'#ffd89a');c.strokeStyle='#f7c275';c.lineWidth=3;c.beginPath();for(let i=m-340;i<m+346;i+=38){c.moveTo(i,AV);c.lineTo(i,AV+206)}for(let i=AV+4;i<AV+206;i+=34){c.moveTo(m-346,i);c.lineTo(m+346,i)}c.stroke();c.strokeStyle='#fff6e2';c.lineWidth=7;rr(c,m-346,AV-20,692,246,40);c.stroke();c.restore();
  c.fillStyle='#fff';for(const z of [Z.barrio,Z.fabrica])for(let i=0;i<4;i++)c.fillRect(z.x+z.w+12+i*8,AV-20,5,13)
  comoSeJuega(c);
  for(const id of MAPS){const z=Z[id];c.save();caja(c,z.x+4,z.y+6,z.w,z.h,18,'#0003');rr(c,z.x,z.y,z.w,z.h,18);c.clip();c.translate(z.x,z.y);L[id].piso(c,z);c.restore();c.lineWidth=5;c.strokeStyle='#fff';rr(c,z.x+1,z.y+1,z.w-2,z.h-2,17);c.stroke()}
  PUESTOS.forEach((id,i)=>{const z=Z[id];caja(c,z.x+4,z.y+4,z.w-8,z.h-4,16,'#0002');caja(c,z.x+4,z.y+1,z.w-8,z.h-5,16,['#a8ecf2','#ffe9a3','#ffc4c4'][i]);c.fillStyle='#ffffff66';for(let a=0;a<z.w-20;a+=22)for(let b=(a/22%2)*11;b<z.h-20;b+=22)circ(c,z.x+16+a,z.y+14+b,3);c.lineWidth=5;c.strokeStyle='#fff';rr(c,z.x+4,z.y+1,z.w-8,z.h-5,16);c.stroke()});
  semilla=antes;
}
function fondo(id,q){ // q: la cámara. De lejos se copia siempre el mismo; de cerca se pinta otro, así no queda borroso
  const cl=id+(D?.hayMando?1:0);if(fondos[cl])return fondos[cl];
  const f=document.createElement('canvas');f.width=lz.width;f.height=lz.height;const c=f.getContext('2d');c.scale(k*res,k*res);if(q){c.translate(q.sx,q.sy);c.scale(q.z,q.z);c.translate(-q.x,-q.y);pintarFondo(c);c.translate(VW,0);pintarFondo(c)}else pintarFondo(c);
  for(const o in fondos)if((o[0]==='c')===!!q)delete fondos[o]; // uno de lejos y uno de cerca, nada más
  return fondos[cl]=f;
}

/* ---------- la guirnalda con el nombre ---------- */
const BANDERAS=[...'CAJAS ALEATORIAS'],COLB=['#ff5a4e','#ffc21a','#19b5a5','#8a63e8','#ff7ab8','#3d9bff'];
function guirnalda(c){
  const q=Math.min(58,VW/22),ancho=BANDERAS.length*q,x0=VW/2-ancho/2,cae=u=>2+Math.sin(u*PI)*8;
  const punta=(u)=>{c.beginPath();c.moveTo(-10,-14);c.quadraticCurveTo(x0/2,16,x0,cae(0));for(let i=0;i<=12;i++)c.lineTo(x0+ancho*i/12,cae(i/12));c.quadraticCurveTo(VW-x0/2,16,VW+10,-14)};
  c.strokeStyle='#0003';c.lineWidth=4;c.save();c.translate(8,16);punta();c.stroke();c.restore();c.strokeStyle='#6b4a2f';c.lineWidth=4;punta();c.stroke();
  for(const l of [0,1])for(let i=0;i<4;i++){const x=(l?VW-x0+22:22)+i*(x0-20)/4,y=lim(4+Math.sin((i+.5)/4*PI)*5,0,12);c.save();c.translate(x,y);c.rotate(Math.sin(T*2.4+i+l)*.16);c.fillStyle=COLB[(i*2+l)%6];c.beginPath();c.moveTo(-15,0);c.lineTo(15,0);c.lineTo(0,27);c.fill();c.restore()}
  BANDERAS.forEach((t,i)=>{
    if(t===' ')return;const x=x0+(i+.5)*q,y=cae((i+.5)/BANDERAS.length),cerca=E.my>=0&&E.my<90&&E.quieto<3?lim(1-Math.abs(E.mx-x)/90):0,ola=E.act&&S[E.act].t<.9?rebote(S[E.act].t-i*.02,.6)*.18:0;
    c.save();c.translate(x,y);c.rotate(Math.sin(T*2.2+i*.7)*.06+Math.sin(T*17)*cerca*.3+ola);const w=q-6,h=q*1.02;
    copia(c,'letra'+i,-w/2-4,-4,w+16,h+14,c=>{c.translate(w/2+4,4);
    c.fillStyle='#0003';c.beginPath();c.moveTo(-w/2+7,9);c.lineTo(w/2+7,9);c.lineTo(w/2+7,h+4);c.lineTo(7,h-5);c.lineTo(-w/2+7,h+4);c.fill();
    c.fillStyle=COLB[i%6];c.beginPath();c.moveTo(-w/2,0);c.lineTo(w/2,0);c.lineTo(w/2,h);c.lineTo(0,h-9);c.lineTo(-w/2,h);c.fill();c.fillStyle='#fff4';c.fillRect(-w/2,0,w,6);
    letrero(c,t,0,h*.46,q*.66,'#fff','#2b1d3a',7)});c.restore();
  });
}

/* ---------- cuadro a cuadro ---------- */
function mirarA(ya){
  let q={x:VW/2,y:VH/2,sx:VW/2,sy:VH/2,z:1};
  if(E.pantalla!=='menu'){const id=E.act||'enred',z=Z[id],e=MAPS.includes(id)?1:Math.min(1.9,VW*.23/z.w);q={x:z.ox+z.aw/2,y:z.oy+z.ah/2,sx:VW*.135,sy:VH*.5,z:e};q.sy=lim(q.sy-q.y*e,VH-VH*e,0)+q.y*e}
  cam.va=q;if(ya)Object.assign(cam,q);
}
function lugarDe(){
  if(E.pantalla==='menu')return E.modo==='mouse'?E.hov:E.foc;
  if(E.pantalla==='sala'&&MAPS.includes(E.hov||E.foc))return E.modo==='mouse'?MAPS.includes(E.hov)?E.hov:'enred':MAPS.includes(E.foc)?E.foc:'enred';
  return{red:'enred',sala:'enred',ayuda:'ayuda',puntajes:'puntajes',sugerencias:'sugerir'}[E.pantalla];
}
const POSE={barrio:.4,trinchera:.8,j1:.5,j2:1.2,sugerir:.7};
function enfocar(){ // qué lugar está apuntado; al cambiar, arranca su escena en el mismo cuadro
  let id=lugarDe();if(!L[id])id=null;const b=E.pantalla==='menu'&&id&&document.querySelector(`#mb [data-map="${id}"],#mb #${id}`),no=!!b?.disabled;
  if(id===E.act&&(!id||S[id].no===no))return;
  if(E.act){for(const h of heroes)if(h.llego)[h.x,h.y]=conLupa(E.act,h.x,h.y);S[E.act].on=S[E.act].con=false}
  for(const h of heroes)h.llego=false;
  document.querySelector('#mb .act')?.classList.remove('act');E.act=id;if(E.demo)S[E.demo].on=false;E.demo=null;E.tDemo=4;
  if(id){const s=S[id];s.no=no;s.t=0;if(!no){if(b)b.classList.add('act');s.t=reduceMotion?POSE[id]||.9:0;s.on=true;s.n=Math.max(s.n,reduceMotion?1:.35);L[id].arranca?.(s)}suenaLugar(id,no)}
  mirarA(reduceMotion);
}
function andar(dt){
  T+=dt;E.quieto+=dt;E.tGolpe+=dt;enfocar();
  // si nadie toca nada, los lugares se turnan para mostrar lo suyo
  if(!E.act&&E.pantalla==='menu'&&!D?.falta){E.tDemo-=dt;if(E.tDemo<0){if(E.demo){S[E.demo].on=false;E.demo=null;E.tDemo=1.6}else{E.demo=MAPS[E.vez=((E.vez??-1)+1)%5];const s=S[E.demo];s.on=true;s.t=0;L[E.demo].arranca?.(s);E.tDemo=2.6}}}
  for(const id of TODOS){const s=S[id];s.con=id===E.act&&!s.no&&heroes[0].llego;s.t+=dt;s.f+=dt;s.n=lim(s.n+(s.on?dt*9:-dt*4));s.l=lim((s.l||0)+(s.on&&id===E.act?dt*10:-dt*5));L[id].anda?.(dt,s)}
  if(D?.dos&&!heroes[1].vis){Object.assign(heroes[1],{vis:true,esc:0});[heroes[1].x,heroes[1].y]=mundo(S.j2,...L.j2.tapa)}
  andaHeroes(dt);andaSueltos(dt);andaCajas(dt);andaAuto(dt);
  const q=1-Math.exp(-dt*(E.pantalla==='menu'?15:8));for(const e of ['x','y','sx','sy','z'])cam[e]=mezcla(cam[e],cam.va[e],q);
}
// Con prefers-reduced-motion no hay película: cada lugar salta a su pose y se dibuja una sola vez
function posar(){
  for(const id of TODOS){const s=S[id];s.n=s.l=s.con=+s.on;if(!s.on&&id==='trinchera')Object.assign(s,{hx:-400,cj:null});for(let i=s.on?Math.round((POSE[id]||.9)/.05):1,t=s.t-i*.05;i--;){s.t=t+=.05;L[id].anda?.(.05,s)}}
  if(D?.dos||E.act==='j2'){if(!heroes[1].vis)Object.assign(heroes[1],{vis:true,esc:1,x:heroes[0].x-52,y:heroes[0].y})}else heroes[1].vis=false;
  if(E.act)for(let i=0;i<3;i++)andaHeroes(.016);
}
function dibujar(dt){
  const c=cx,q=k*res,quieta=Math.abs(cam.z-cam.va.z)+Math.abs(cam.x-cam.va.x)*.05+Math.abs(cam.y-cam.va.y)*.05+Math.abs(cam.sx-cam.va.sx)*.05<.02,menu=E.pantalla==='menu';
  c.setTransform(1,0,0,1,0,0);if(quieta)Object.assign(cam,cam.va);
  if(quieta){c.drawImage(menu?fondo('lejos'):fondo('cerca'+E.act+cam.z,cam.va),0,0);c.scale(q,q)}
  c.setTransform(q,0,0,q,0,0);c.translate(cam.sx,cam.sy);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  if(!quieta){const f=fondo('lejos');c.drawImage(f,0,0,VW,VH);c.drawImage(f,VW,0,VW,VH);if(cam.x*cam.z>cam.sx+4)c.drawImage(f,-VW,0,VW,VH)}
  const H=heroes[0];if(!E.act&&menu)for(const t of teclas)if(H[t.e]*t.l>60)pintarTecla(c,t,true);
  const pinta=(id,dentro)=>{ // un lugar entero: lo de abajo, los héroes que ya llegaron y lo de arriba
    const z=Z[id],l=L[id],o=lupa(id),mapa=MAPS.includes(id),r=mapa?17:16;c.save();
    if(o.e!==1){c.translate(o.x,o.y);c.scale(o.e,o.e);c.translate(-o.x,-o.y);caja(c,z.x+2,z.y+10,z.w,z.h,20,'#0004');c.save();rr(c,z.x,z.y,z.w,z.h,r);c.clip();c.drawImage(fondo('lejos'),z.x*q,z.y*q,z.w*q,z.h*q,z.x,z.y,z.w,z.h);c.restore()}
    const capa=f=>{if(!f)return;c.save();if(mapa){rr(c,z.x+3,z.y+3,z.w-6,z.h-6,15);c.clip()}c.translate(z.ox,z.oy);f.call(l,c,S[id]);c.restore()};
    capa(l.abajo);if(dentro)for(const h of [...heroes].reverse())if(h.vis&&h.llego)dibHeroe(c,h.mano===undefined?h:{...h,arma:h.mano});capa(l.arriba);
    if(dentro&&menu){c.lineWidth=7;c.strokeStyle='#ffe14d';const g=1+Math.sin(T*8)*1.5;rr(c,z.x-g,z.y-g,z.w+2*g,z.h+2*g,r+2);c.stroke()}
    c.restore();
  };
  const act=E.act&&!S[E.act].no?E.act:null;
  for(const id of TODOS)if(id!==act)pinta(id);
  for(const b of cajas)cajita(c,b.x,b.y,44,b.z,b.z?Math.sin(b.t*9)*.3:Math.sin(b.t*5)*.05,1+b.est);
  for(const z of [...sueltos].sort((a,b)=>a.y-b.y))dibZombi(c,z);
  if(E.auto){ovalo(c,E.auto.x+4,E.auto.y+8,46,22,'#0004');c.save();c.translate(E.auto.x,E.auto.y);pintarTextura(c,'auto',100);c.restore()}
  if(menu&&D?.falta)for(const id of MAPS)cerrado(c,Z[id],id===E.act?S[id].t:9);
  if(act){if(menu){c.fillStyle=`rgba(24,16,60,${.3*S[act].n})`;c.fillRect(0,0,VW,VH)}pinta(act,true)}
  for(const h of [...heroes].reverse())if(h.vis&&!(act&&h.llego))dibHeroe(c,h);
  for(const id of TODOS)if(L[id].cielo){const o=lupa(id);c.save();c.translate(o.x,o.y);c.scale(o.e,o.e);c.translate(Z[id].ox-o.x,Z[id].oy-o.y);L[id].cielo(c,S[id]);c.restore()}
  dibParts(c,dt);if(menu)guirnalda(c);
  aparatos();
}
function cerrado(c,z,t){ // t: desde que lo apuntaron; el candado dice que no con la cabeza
  c.fillStyle='#2b2f48b0';rr(c,z.x+2,z.y+2,z.w-4,z.h-4,16);c.fill();const y=z.oy+z.ah/2;c.save();rr(c,z.x+3,z.y+3,z.w-6,z.h-6,15);c.clip();
  for(const l of [-1,1]){c.save();c.translate(z.x+z.w/2,y);c.rotate(l*.2+Math.sin(T*1.5+l)*.015);c.fillStyle='#ffd93b';c.fillRect(-z.w,-11,z.w*2,22);c.fillStyle='#2b2f40';for(let i=-z.w;i<z.w;i+=36){c.beginPath();c.moveTo(i,11);c.lineTo(i+16,11);c.lineTo(i+30,-11);c.lineTo(i+14,-11);c.fill()}c.restore()}
  c.restore();c.save();c.translate(z.x+z.w/2,y);c.rotate(rebote(t,.6)*.5);c.lineWidth=8;c.strokeStyle='#e8ecf8';c.beginPath();c.arc(0,-14,14,PI,0);c.lineTo(14,-4);c.moveTo(-14,-14);c.lineTo(-14,-4);c.stroke();caja(c,-23,-6,46,36,8,'#17181d');caja(c,-20,-6,40,33,7,'#ff8a3d');c.fillStyle='#17181d';circ(c,0,8,5);c.fillRect(-2.5,8,5,11);c.restore();
}
// El teclado o el joystick de cada jugador, dibujado adentro de su botón
function aparatos(){
  for(const q of document.querySelectorAll('#mb canvas.aparato')){
    const n=+q.dataset.n,s=S['control'+n],on=s.on,p=s.t*5.6|0,c=q.getContext('2d'),falta=q.dataset.tipo==='falta';c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,64,40);c.translate(32,20+(on?-Math.abs(Math.sin(T*9))*3:0));
    if(q.dataset.tipo==='Teclado'){caja(c,-29,-14,58,32,5,'#2b2f40');for(let f=0;f<3;f++)for(let i=0;i<6;i++){const a=on&&(p*7+3)%18===f*6+i||on&&(p*5+8)%18===f*6+i;caja(c,-25+i*8.6,-10+f*8.8+(a?1:0),7,6.6,2,a?'#ffd93b':'#eef1fa')}}
    else{c.globalAlpha=falta?.55+.35*Math.sin(T*4):1;c.strokeStyle='#2b2f40';c.lineWidth=3;c.beginPath();c.moveTo(0,-13);c.quadraticCurveTo(4,-24,14,-20);c.stroke();joystick(c,0,2,.74,on,p)}
  }
}

/* ---------- sonido ---------- */
let ultimo=0,pendiente=0;
const suena=q=>{if(E.pantalla!=='menu'||red.rol||!navigator.userActivation?.hasBeenActive||reduceMotion)return;const t=performance.now();if(t-ultimo<220)return;ultimo=t;sonar(q)};
const RUIDO={barrio:'golpe_jugador',fabrica:'mina',trinchera:'lanzar',bosque:'cebo',shopping:'boomerang',j2:'lanzar',enred:'teleport',ayuda:'katana',puntajes:'powerup',sugerir:'comer'};
// Solo si el mouse se queda: pasar rápido por todos no hace ruido
function suenaLugar(id,no){clearTimeout(pendiente);const q=no?null:RUIDO[id];if(q)pendiente=setTimeout(()=>{if(E.act===id)suena(q)},110)}

/* ---------- mouse, foco y arranque ---------- */
function apunto(e){
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#ovc button');E.hov=clave(b)||null;if(E.pantalla==='ayuda'){const t=b?.dataset.tab;E.tab=t||document.querySelector('#ovc .tab.on')?.dataset.tab}
  E.mx=e.clientX/k;E.my=e.clientY/k;E.quieto=0;E.modo='mouse';$('ovc').classList.add('raton');if(E.pantalla==='menu')$('ovc').style.cursor=b?'':'crosshair';
}
function asegurar(){
  if(lz)return;
  lz=document.createElement('canvas');lz.id='barrio';lz.setAttribute('aria-hidden','true');$('ovf').append(lz);cx=lz.getContext('2d',{alpha:false});ajustar();poblar();
  heroes[0].x=VW/2;heroes[0].y=AV+158;addEventListener('resize',ajustar);
  $('ov').addEventListener('pointermove',apunto);
  $('ov').addEventListener('pointerleave',()=>{E.hov=null;E.mx=E.my=-1});
  addEventListener('pointerdown',()=>E.toque=performance.now(),true);addEventListener('pointerup',()=>E.toque=performance.now(),true); // el foco que pone el juego después de un clic no cuenta como teclado
  $('ov').addEventListener('focusin',e=>{if(!e.target.matches('#ovc button'))return;E.foc=clave(e.target);if(E.quieto>.15&&performance.now()-E.toque>600){E.modo='foco';$('ovc').classList.remove('raton')}if(e.target.dataset.tab)E.tab=e.target.dataset.tab});
  $('ov').addEventListener('pointerdown',e=>{if(E.pantalla!=='menu'||e.button||e.target.closest('button,a')||reduceMotion)return;apunto(e);const h=heroes[0];if(h.cd>.45)return;h.a=Math.atan2(E.my-h.y,E.mx-h.x);if(!pegar(h,110,true))polvo(h.x+Math.cos(h.a)*30,h.y+Math.sin(h.a)*30,3,60)});
  $('ov').addEventListener('click',e=>{const b=e.target.closest('#ovc [data-map]');if(b&&!b.disabled)zambullida(b.dataset.map)},true);
  let hecho='';
  cadaCuadro(lz,dt=>{
    if(lz.width!==Math.round(innerWidth*enRes()))ajustar();
    if(reduceMotion){enfocar();mirarA(true);const y=[E.act,E.pantalla,D?.dos,D?.falta,D?.hayMando,lz.width,lz.height,document.fonts.status,E.tab].join();if(y===hecho)return;hecho=y;posar();dibujar(0);return}
    andar(dt);dibujar(dt);
  });
}
// Al elegir un mapa la partida ya empezó: esto es una copia del menú que se acerca al lugar y se desvanece por encima
function zambullida(id){
  const c=document.createElement('canvas'),z=Z[id];c.width=lz.width;c.height=lz.height;c.getContext('2d').drawImage(lz,0,0);
  c.style.cssText=`position:fixed;inset:0;width:100vw;height:100vh;z-index:80;pointer-events:none;transform-origin:${(z.x+z.w/2)*k}px ${(z.y+z.h/2)*k}px`;if(E.pantalla!=='menu')c.style.transformOrigin='14% 50%';
  document.body.append(c);c.animate(reduceMotion?[{opacity:1},{opacity:0}]:[{transform:'none',opacity:1},{opacity:1,offset:.35},{transform:'scale(3.4)',opacity:0}],{duration:reduceMotion?180:460,easing:'cubic-bezier(.45,0,.9,.5)',fill:'forwards'});setTimeout(()=>c.remove(),reduceMotion?190:470);
}

/* ---------- el menú ---------- */
registrarMenu({
  html(d){
    D=d;const {dos,falta}=d,cartel=(id,t,chico='')=>`<span class="cartel" style="--c:${L[id].col};--t:${L[id].tinta||'#fff'}"><b>${t}</b>${chico?`<small>${chico}</small>`:''}</span>`;
    const jug=(id,t,on)=>`<button id="${id}" class="lugar pad${on?' on':''}"${id==='enred'?(falta?' disabled':''):` aria-pressed="${!!on}"`}>${cartel(id,t)}</button>`;
    return`<div id="mb" class="${d.repetida?'':'entra'}"><h2 class="oculto">Cajas Aleatorias</h2>
      <p class="oculto">Teclado: WASD moverse, mouse apuntar, clic usar, E abrir caja, F lanzar o soltar, 1 a 0 elegir espacio, P pausa, H ayuda. Joystick: palanca izquierda moverse, derecha apuntar, RT usar, LT lanzar o soltar, A abrir caja, LB y RB elegir espacio, Start pausa.</p>
      <div id="jugadores">${jug('j1','1 jugador',!dos)}${jug('j2','2 en esta PC',dos)}${jug('enred','Jugar en red')}
        ${dos?d.controles.map(c=>`<button id="control${c.n}" class="control" style="--col:${c.color}"${c.falta?' disabled':''}><span class="chapa" style="--c:${c.color}"><canvas class="aparato" width="128" height="80" data-n="${c.n}" data-tipo="${c.falta?'falta':c.texto.includes('Teclado')?'Teclado':'Joystick'}"></canvas><span>${c.texto.replace(': ',':<br>')}</span>${c.falta?'':'<i>⇄</i>'}</span></button>`).join('')+`<p id="mbNota" class="${falta?'falta':''}">${falta?'Enchufá un joystick y apretale cualquier botón':'Tocá un control para cambiarlo'}</p>`:''}
      </div>
      ${d.mapas.map(m=>`<button data-map="${m.id}" class="lugar zona${Z[m.id]?.arriba||m.id==='bosque'||m.id==='shopping'?' alto':''}" title="${m.desc}"${falta?' disabled':''}>${cartel(m.id,m.nombre,`Récord${dos?' de a 2':''}: ${m.record}`)}</button>`).join('')}
      <button id="ayuda" class="lugar puesto alto" title="Armas, powerups y enemigos">${cartel('ayuda','Ayuda')}</button>${d.nube?`<button id="puntajes" class="lugar puesto alto" title="Mejores puntajes">${cartel('puntajes','Puntajes')}</button><button id="sugerir" class="lugar puesto alto">${cartel('sugerir','Sugerencias')}</button>`:''}</div>`;
  },
  alMontar(raiz,d){
    D=d;asegurar();if(E.pantalla!=='menu'){E.pantalla='menu';E.foc=null;if(E.modo==='mouse'){E.hov=clave(document.elementFromPoint(E.mx*k,E.my*k)?.closest('#ovc button'))||null}}
    acomodar();mirarA(false);if(E.act&&document.querySelector(`#mb [data-map="${E.act}"],#mb #${E.act}`)){const b=document.querySelector(`#mb [data-map="${E.act}"],#mb #${E.act}`);b.classList.toggle('act',!b.disabled)}
  },
  alMostrar(pantalla,raiz){
    if(!['red','sala','ayuda','puntajes','sugerencias'].includes(pantalla))return;
    asegurar();D??=datosMenu();raiz.style.cursor='';const nueva=E.pantalla!==pantalla;E.pantalla=pantalla;if(nueva){E.hov=E.foc=null}
    if(pantalla==='ayuda')E.tab=document.querySelector('#ovc .tab.on')?.dataset.tab;
    if(pantalla==='sala'){E.sala=Math.max(1,raiz.querySelectorAll('.lugares span:not(.libre)').length);if(!nueva&&E.act==='enred')S.enred.lleg=[]}
    if(nueva&&!reduceMotion)raiz.animate([{transform:'translateX(60px) rotate(1.5deg)',opacity:0},{transform:'translateX(-8px) rotate(-.4deg)',opacity:1,offset:.7},{transform:'none'}],{duration:300,easing:'ease-out'});
    mirarA(false);
  }
});
})();
