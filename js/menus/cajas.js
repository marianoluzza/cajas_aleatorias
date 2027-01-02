// Menú 3, "Cajas que se abren": cada botón es una caja sorpresa. Los botones de verdad son transparentes y no se mueven; las cajas, lo que
// sale de adentro y las letras se dibujan en un solo canvas que va por encima y no toca el mouse. Todo se mueve con resortes y gravedad.
// Las medidas van en "u": la ventana de 1366×625 mide eso, y las demás se agrandan o achican parejo (--u en cajas.css).
(()=>{ // función y no solo llaves: adentro de llaves, las function se escapan y pisan las del juego (texto, casa…)
const TAU=Math.PI*2,TINTA='#3b1f4a',CREMA='#fff4dc',HONDO=20,FUENTE=(n,p='"Titan One","Arial Black",sans-serif')=>`${n}px ${p}`;
const CONFETI=['#ff5a4e','#ffd23f','#5be08f','#4aa8ff','#ff7ac0','#fff4dc'],GRAVEDAD=2600;
const mezcla=(a,b,k)=>a+(b-a)*k,tope=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=k=>{k=tope(k,0,1);return k*k*(3-2*k)},azar=(a,b)=>a+Math.random()*(b-a),uno=L=>L[Math.random()*L.length|0];
let lienzo,x,U=1,E=1,W=0,H=0,letras=0; // U = píxeles por u; E = lo mismo en el canvas (con la densidad de la pantalla); letras cambia cuando llegan las tipografías
const raton={x:0,y:0},estado=new Map(),papelitos=[],polvo=[];
let activo=null,encima=null,conFoco=null,pantalla='',proximo=1.5,yaEntro=false,sonoA=0;

/* ---------- tipografías: si no hay internet quedan las del sistema ---------- */
{const l=document.createElement('link');l.rel='stylesheet';l.media='print';l.href='https://fonts.googleapis.com/css2?family=Titan+One&family=Baloo+2:wght@600;800&display=swap';
l.onload=()=>{l.media='all';Promise.all([document.fonts.load('20px "Titan One"','Añ1'),document.fonts.load('800 20px "Baloo 2"','Añ1')]).then(()=>letras++).catch(()=>{})};document.head.append(l)}

/* ---------- dibujos ---------- */
function poli(c,col,...ps){c.fillStyle=col;c.beginPath();for(const [px,py] of ps)c.lineTo(px,py);c.closePath();c.fill()}
function caja(c,col,px,py,w,h,r=4){c.fillStyle=col;rr(c,px,py,w,h,r);c.fill()}
function bola(c,col,px,py,r){c.fillStyle=col;circ(c,px,py,r)}
function linea(c,col,g,...ps){c.strokeStyle=col;c.lineWidth=g;c.lineCap=c.lineJoin='round';c.beginPath();for(const [px,py] of ps)c.lineTo(px,py);c.stroke()}
function texto(c,t,px,py,n,col,max=1e3,p){c.font=FUENTE(n,p);const m=c.measureText(t).width;c.save();c.translate(px,py);if(m>max)c.scale(max/m,max/m);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,0);c.restore()}
function oscuro(col,k){const n=parseInt(col.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`} // k<0 oscurece, k>0 aclara
// Muñeco de frente, parado en (0,0) y de unos 75 de alto. o.z = zombie; si no, un adulto: cabeza chica, espalda ancha y barba; brazos en radianes (0 = para abajo, 3 = para arriba)
function persona(c,o){
  const {ropa='#ff8a3d',z,paso=0,brazos=[.3,.3],mira=[0,0],susto,contento}=o,piel=o.piel||(z?'#96c95e':'#efb585'),pelo=o.pelo||'#5b3423',p=Math.sin(paso)*7,cab=Math.sin(paso*2)*1.5;
  const pierna=z?14:27;caja(c,'#3c4468',-11,-pierna+Math.min(0,p),9,pierna,4);caja(c,'#3c4468',2,-pierna+Math.min(0,-p),9,pierna,4);
  caja(c,'#2a2f49',-13,-4+Math.min(0,p),12,5,2.5);caja(c,'#2a2f49',1,-4+Math.min(0,-p),12,5,2.5);
  for(const s of [-1,1]){const a=brazos[s<0?0:1],hx=s*(z?13:15.5),hy=(z?-30:-47)+cab,L=z?17:21,mx=hx+s*Math.sin(a)*L,my=hy+Math.cos(a)*L;linea(c,ropa,z?8:9,[hx,hy],[mezcla(hx,mx,.45),mezcla(hy,my,.45)]);linea(c,piel,7,[mezcla(hx,mx,.5),mezcla(hy,my,.5)],[mx,my])}
  c.save();c.translate(0,cab);
  if(!z){adulto(c,o,ropa,piel,pelo);c.restore();return}
  caja(c,ropa,-14,-36,28,25,8);caja(c,'#0000001c',-14,-17,28,6,3);
  poli(c,piel,[-8,-11],[-3,-18],[1,-11]);
  caja(c,piel,-18,-68,36,34,13);
  caja(c,'#4d6b34',-15,-70,14,7,3);linea(c,'#4d6b34',3,[4,-67],[7,-73]);linea(c,'#4d6b34',3,[10,-66],[15,-70]);
  for(const s of [-1,1]){const ox=s*7,oy=-51,r=6.2;bola(c,'#ffe45c',ox,oy,susto?r*1.25:r);bola(c,'#2a1a30',ox+mira[0]*r*.4,oy+Math.max(-.1,mira[1])*r*.4,r*.38);poli(c,'#4d6b34',[s*1.5,-51.5],[s*15.5,-57.5],[s*15,-62],[s*1.5,-56.5])}
  caja(c,'#3d2036',-11,-44,22,8.5,3);poli(c,'#fff',[-9.5,-44],[-7,-39.5],[-4.5,-44],[-2.3,-40.5],[0,-44],[2.3,-40.5],[4.5,-44],[7,-39.5],[9.5,-44]);for(const s of [-1,1])poli(c,'#fff',[s*2.5,-35.5],[s*4.7,-39.5],[s*7,-35.5]);
  c.restore();
}
function adulto(c,{mira=[0,0],susto,contento},ropa,piel,pelo){ // del cinturón para arriba
  poli(c,ropa,[-13,-54],[13,-54],[18,-50],[17,-42],[12,-25],[-12,-25],[-17,-42],[-18,-50]);poli(c,'#0000001c',[-14,-34],[14,-34],[12,-25],[-12,-25]);caja(c,'#3a2a22',-12.5,-28,25,5,1.5);caja(c,'#ffd23f',-3.5,-28.5,7,6,1.5);
  caja(c,oscuro(piel,-.14),-5,-58,10,8,3);
  c.fillStyle=piel;c.beginPath();c.moveTo(-13.5,-76);c.lineTo(13.5,-76);c.lineTo(13.5,-60);c.lineTo(8,-52);c.quadraticCurveTo(0,-50.5,-8,-52);c.lineTo(-13.5,-60);c.fill();
  c.save();c.globalAlpha*=.45;poli(c,pelo,[-13.5,-66],[-10,-62],[-6,-61],[0,-62.5],[6,-61],[10,-62],[13.5,-66],[13.5,-60],[8,-52],[0,-51],[-8,-52],[-13.5,-60]);c.restore();
  poli(c,pelo,[-15,-64],[-17,-76],[-12,-77],[-11,-84],[-4,-80],[2,-86],[6,-80],[13,-83],[13,-77],[17,-75],[15,-64],[12,-71],[2,-73],[-8,-71],[-12,-71]);
  for(const s of [-1,1]){const ox=s*5.6;bola(c,'#fff',ox,-66,susto?4.2:3.6);bola(c,'#2a1a30',ox+mira[0]*1.4,-65.6+mira[1]*1.2,susto?1.6:1.9);if(susto)linea(c,pelo,2.6,[s*2.2,-72],[s*10,-71]);else poli(c,pelo,[s*1.4,-66.4],[s*11,-69.6],[s*11,-73],[s*1.4,-69.8])}
  if(susto){caja(c,'#7d2f3c',-4.5,-59.5,9,5,2);caja(c,'#fff',-3.8,-59,7.6,1.8,.8)}
  else if(contento){c.fillStyle='#7d2f3c';c.beginPath();c.moveTo(-5.5,-59.5);c.quadraticCurveTo(0,-58,6,-60.5);c.quadraticCurveTo(4.5,-54,0,-54);c.quadraticCurveTo(-4.5,-54,-5.5,-59.5);c.fill();poli(c,'#fff',[-4.8,-59.2],[0,-58.4],[5.2,-60],[4.5,-57.6],[-4,-57.4])}
  else linea(c,'#5e2a22',2.2,[-4,-57.5],[1,-57],[5.5,-59]);
}
function muelle(c,x0,y0,x1,y1,w=11){ // resorte de (x0,y0) a (x1,y1)
  const n=7,ps=[];for(let i=0;i<=n*2;i++)ps.push([mezcla(x0,x1,i/n/2)+(i%2?w:-w),mezcla(y0,y1,i/n/2)]);
  linea(c,'#7b8798',5,...ps);c.save();c.translate(-1,-1.5);linea(c,'#e9eef5',2.4,...ps);c.restore();
}
function copa(c,s=1){c.save();c.scale(s,s);c.strokeStyle='#e09a12';c.lineWidth=5;c.beginPath();c.arc(-15,-32,8,1,5.2);c.stroke();c.beginPath();c.arc(15,-32,8,-2.1,2.1);c.stroke();
  caja(c,'#7a4a24',-13,-7,26,7,2);caja(c,'#e09a12',-4,-20,8,14,2);c.fillStyle='#ffc928';c.beginPath();c.moveTo(-17,-46);c.lineTo(17,-46);c.quadraticCurveTo(16,-17,0,-15);c.quadraticCurveTo(-16,-17,-17,-46);c.fill();caja(c,'#ffe27a',-19,-49,38,6,3);caja(c,'#fff6',-11,-41,5,15,2.5);c.restore()}
function lampara(c,luz,t){
  if(luz>.02){c.save();c.globalAlpha=luz;for(let i=0;i<8;i++){const a=i*TAU/8+t*.5,q=30+Math.sin(t*9+i*2)*3;linea(c,'#fff27a',4,[Math.cos(a)*q,-34+Math.sin(a)*q],[Math.cos(a)*(q+10),-34+Math.sin(a)*(q+10)])}c.restore()}
  bola(c,luz>.5?'#ffe14a':'#f6f1df',0,-34,20);caja(c,luz>.5?'#ffe14a':'#f6f1df',-10,-22,20,12,4);linea(c,luz>.5?'#ff9d1c':'#b9b09a',2.5,[-6,-16],[-6,-32],[0,-26],[6,-32],[6,-16]);
  caja(c,'#8a94a6',-9,-11,18,4,2);caja(c,'#6d7688',-9,-6,18,4,2);caja(c,'#4c5366',-5,-1,10,4,2);bola(c,'#fff9',-8,-42,4);
}
function tecla(c,t,px,py,s,ap,col='#fff'){caja(c,'#b8a6c6',px-s/2,py-s/2+4,s,s,s*.2);caja(c,ap?'#ffd23f':col,px-s/2,py-s/2+(ap?4:0),s,s,s*.2);texto(c,t,px,py+1+(ap?4:0),s*.55,TINTA,s*.8)}
function cartelito(c,t,px,py,s=1,col=CREMA){if(s<.03)return;c.save();c.translate(px,py);c.scale(s,s);c.font=FUENTE(13);const w=c.measureText(t).width+16;caja(c,'#0003',-w/2+1,-9,w,22,8);caja(c,col,-w/2,-11,w,22,8);texto(c,t,0,1,13,TINTA);c.restore()}
function avioncito(c,s=1){c.save();c.scale(s,s);poli(c,'#d9d3ec',[-20,-3],[24,0],[-8,14]);poli(c,'#fff',[-24,-14],[26,0],[-14,2]);poli(c,'#b7aed6',[-14,2],[26,0],[-10,9]);c.restore()}
function pc(c,col,t,quien){caja(c,'#0002',-31,-60,64,52,7);caja(c,'#e8edf4',-32,-64,64,52,7);caja(c,'#23345c',-27,-59,54,40,4);caja(c,'#c2cbd8',-7,-12,14,9,1);caja(c,'#d6dde7',-17,-4,34,5,2.5);
  c.save();rr(c,-27,-59,54,40,4);c.clip();c.translate(0,-2);c.scale(.62,.62);persona(c,{ropa:col,contento:true,brazos:[.3,2.5+Math.sin(t*11)*.45],...quien});c.restore();caja(c,'#ffffff22',-27,-59,20,40,4)}

/* ---------- las cajas: tipo de tapa, material y qué sale ---------- */
// tapa: 'suelta' (sale volando), 'bisagra' (se abre para atrás) o 'solapas' (dos alas de cartón). peso: cuánto golpea
const CAJAS={
  j1:{tapa:'suelta',mat:'liso',col:'#ff8a3d',alto:1,son:'lanzar',pinta:unJugador},
  j2:{tapa:'suelta',dos:true,mat:'mitades',col:'#4aa8ff',son:'lanzar',pinta:dosJugadores},
  enred:{tapa:'suelta',mat:'red',col:'#4457d6',son:'teleport',pinta:enOtrasPCs},
  control0:{tapa:'bisagra',mat:'consola',col:'#ff8a3d',son:'mina',pinta:elControl},
  control1:{tapa:'bisagra',mat:'consola',col:'#4aa8ff',son:'mina',pinta:elControl},
  ayuda:{tapa:'bisagra',mat:'herramientas',col:'#e8374a',nombre:'Ayuda',son:'katana',pinta:cascada},
  puntajes:{tapa:'bisagra',mat:'cofre',col:'#f0a51e',nombre:'Puntajes',son:'powerup',pinta:podio},
  sugerir:{tapa:'suelta',mat:'buzon',col:'#a677e8',nombre:'Sugerencias',son:'curar',pinta:laIdea},
  barrio:{tapa:'solapas',mat:'carton',col:'#d59b58',son:'lanzar',pinta:mundo},
  fabrica:{tapa:'bisagra',mat:'metal',col:'#8d9dad',son:'mina',pinta:mundo},
  trinchera:{tapa:'suelta',mat:'tablas',col:'#7c8a46',son:'hacha',pinta:mundo},
  bosque:{tapa:'suelta',mat:'tronco',col:'#8a5a34',son:'desaparecer',pinta:mundo},
  shopping:{tapa:'suelta',mat:'regalo',col:'#ff5f9e',son:'powerup',pinta:mundo}
};
const altoCuerpo=(d,h)=>h-(d.tapa==='bisagra'?42:d.tapa==='solapas'?HONDO:31);
function material(c,m,col,w,h,n=0){ // el frente, de (-w/2,-h) a (w/2,0). Va recortado
  const x0=-w/2,k=v=>oscuro(col,v),raya=(cc,px,g)=>caja(c,cc,px-g/2,-h,g,h,0);
  caja(c,col,x0,-h,w,h,0);
  if(m==='liso'){for(let i=0;i<4;i++)estrella(c,x0+w*(.14+i*.25),i%2?-h*.16:-h*.86,9,k(.22))}
  else if(m==='mitades'){caja(c,'#ff8a3d',x0,-h,w/2,h,0);for(let i=0;i<3;i++){bola(c,'#ffa566',x0+w*(.08+i*.17),i%2?-h*.13:-h*.88,6);bola(c,'#74bdff',w*(.08+i*.17),i%2?-h*.13:-h*.88,6)}caja(c,CREMA,-3,-h,6,h,0)}
  else if(m==='red'){c.globalAlpha=.35;for(const [a,b] of [[-.42,-.8],[.4,-.9],[.36,-.12],[-.36,-.1]]){linea(c,'#9fd0ff',2.5,[0,-h*.5],[a*w,b*h]);bola(c,'#9fd0ff',a*w,b*h,6)}c.globalAlpha=1}
  else if(m==='consola'){caja(c,'#3c4157',x0,-h,w,h,0);caja(c,col,x0,-h,w,9,0);caja(c,'#2c3044',x0,-10,w,10,0);for(let i=0;i<5;i++)caja(c,'#565d78',w/2-14-i*8,-17,4,4,2)}
  else if(m==='herramientas'){caja(c,k(-.18),x0,-14,w,14,0);caja(c,k(.16),x0,-h,w,8,0);for(const s of [-1,1]){caja(c,'#c9d3dd',s*w*.33-8,-h,16,18,3);caja(c,'#8593a2',s*w*.33-5,-h+9,10,6,2)}}
  else if(m==='cofre'){for(let i=1;i<4;i++)caja(c,k(-.14),x0,-h*i/4-1.5,w,3,0);for(const s of [-1,1]){raya('#8c4f12',s*(w/2-9),12);for(let i=0;i<3;i++)bola(c,'#ffdf80',s*(w/2-9),-h*(.16+i*.33),3)}caja(c,'#ffe08a',-13,-h,26,17,4);caja(c,'#8c4f12',-3,-h+4,6,9,3)}
  else if(m==='buzon'){for(let i=0;i<w/18;i++)poli(c,i%2?'#ff8fb1':'#fff',[x0+i*18,-9],[x0+i*18+18,-9],[x0+i*18+10,0],[x0+i*18-8,0]);caja(c,'#5d3aa0',-w*.3,-h+9,w*.6,9,4.5)}
  else if(m==='carton'){caja(c,k(-.1),x0,-h,w,3,0);for(let i=0;i<w/9;i++)caja(c,k(-.07),x0+i*9,-h+3,1.5,h,0);raya('#f0d9a4',0,30);c.strokeStyle=k(-.35);c.lineWidth=3;for(const s of [-1,1]){const px=s*w*.38;linea(c,k(-.35),3,[px-9,-14],[px-9,-27],[px,-35],[px+9,-27],[px+9,-14],[px-9,-14]);}}
  else if(m==='metal'){for(let i=1;i<4;i++)raya(k(-.12),x0+w*i/4,4);caja(c,k(.25),x0,-h,w,5,0);
    caja(c,'#ffc928',x0,-19,w,19,0);for(let i=-1;i<w/22;i++)poli(c,'#2c2b33',[x0+i*22+8,-19],[x0+i*22+19,-19],[x0+i*22+9,0],[x0+i*22-2,0]);for(let i=0;i<4;i++)for(const y of [-h+13,-29])for(const s of [-1,1])bola(c,k(-.3),s*w*(.06+i*.135),y,2.6)}
  else if(m==='tablas'){for(let i=0;i<4;i++){caja(c,k(i%2?-.09:.05),x0,-h+i*h/4,w,h/4-2,0);linea(c,k(-.18),1.5,[x0+20+i*30,-h+(i+.5)*h/4],[x0+70+i*34,-h+(i+.55)*h/4])}for(const s of [-1,1]){raya(k(-.22),s*(w/2-10),20);for(const y of [.12,.88])bola(c,'#d9dccb',s*(w/2-10),-h*y,3)}estrella(c,-w*.31,-17,11,'#eef0d6');estrella(c,w*.31,-17,11,'#eef0d6')}
  else if(m==='tronco'){for(let i=0;i<7;i++){const px=x0+w*(i+.5)/7;linea(c,k(i%2?-.24:-.14),5,[px,-h],[px+5,-h*.6],[px-3,-h*.3],[px+2,0])}
    for(let i=0;i<w/16;i++)bola(c,i%3?'#5fae3f':'#4a9634',x0+i*16+6,-h+(i%2)*3,10);for(const s of [-1,1]){caja(c,'#fff1dc',s*w*.4-4,-13,8,13,3);c.fillStyle='#ff5a4e';c.beginPath();c.arc(s*w*.4,-11,11,Math.PI,0);c.fill();bola(c,'#fff',s*w*.4-4,-15,2.4);bola(c,'#fff',s*w*.4+4,-16,2)}}
  else if(m==='regalo'){for(let j=0;j<4;j++)for(let i=0;i<9;i++)bola(c,k(.3),x0+i*w/8+(j%2)*w/16,-h+12+j*h/3.6,5);raya('#ffe14a',0,26);raya('#ffef9a',-8,5)}
  caja(c,'#ffffff26',x0,-h,7,h,0);caja(c,'#00000024',w/2-9,-h,9,h,0);
  const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,'#0003');g.addColorStop(.12,'#0000');g.addColorStop(.7,'#0000');g.addColorStop(1,'#00000030');c.fillStyle=g;c.fillRect(x0,-h,w,h);
}
function etiqueta(c,t,px,py,w,n,giro=0){c.save();c.translate(px,py);c.rotate(giro);c.font=FUENTE(n);const a=Math.min(w,c.measureText(t).width+n*.9),h=n*1.42;caja(c,'#0000002e',-a/2+1,-h/2+3,a,h,n*.28);caja(c,CREMA,-a/2,-h/2,a,h,n*.28);texto(c,t,0,n*.04,n,TINTA,a-n*.55);c.restore()}
function nombreEnCaja(c,b,w,h){
  const {clave,def}=b;
  if(clave==='j1'||clave==='j2'){etiqueta(c,clave[1],0,-h*.54,60,38,-.05);texto(c,clave==='j1'?'jugador':'en esta PC',0,-h*.16,18,'#fff',w-16)}
  else if(clave==='enred'){for(let i=0;i<3;i++){c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(0,-h*.5,8+i*10,-2.3,-.84);c.stroke()}bola(c,'#fff',0,-h*.5,4);texto(c,'Jugar en red',0,-h*.22,19,'#fff',w-14)}
  else if(b.partes){texto(c,b.partes[0],0,-h*.64,19,'#fff',w-18);texto(c,b.partes[1],0,-h*.33,16,'#ffd98f',w-18,'800 16px "Baloo 2",sans-serif'.slice(9))}
  else if(b.mapa){etiqueta(c,b.mapa.nombre,0,-h*.6,w-18,b.record!==null?29:21,def.mat==='metal'?0:-.025);
    if(b.record!==null){c.font=FUENTE(16);const t='Récord '+b.record,a=c.measureText(t).width+42;caja(c,'#2a1433b8',-a/2,-h*.3-1,a,24,12);c.save();c.translate(-a/2+17,-h*.3+20);copa(c,.38);c.restore();texto(c,t,12,-h*.3+12,16,'#fff')}}
  else etiqueta(c,def.nombre,0,-h*.44,w-12,20,-.03);
}
// Tapa que se abre para atrás: la caja de la tapa girando de verdad sobre el borde de atrás, vista un poco desde arriba
function tapaBisagra(c,w,d,fi){
  const D=68,sa=HONDO/D,ca=Math.sqrt(1-sa*sa),lh=23,s=Math.sin(fi),k=Math.cos(fi),pt=(Y,Z)=>{const y=Y*k-Z*s,z=D+Z*k+Y*s;return{y:-(y*ca+z*sa),w:(w+8)/2*(1-.1*z/D)}};
  const A=pt(0,-D),B=pt(lh,-D),C=pt(lh,0),P=pt(0,0),cara=(col,p,q)=>poli(c,col,[-p.w,p.y],[p.w,p.y],[q.w,q.y],[-q.w,q.y]),cc=d.mat==='consola'?'#3c4157':d.col;
  if(fi<.3)cara(oscuro(cc,.18),B,C);else{cara(oscuro(cc,-.45),P,A);const m=(a,b,v)=>({y:mezcla(a.y,b.y,v),w:mezcla(a.w,b.w,v)-9});cara(d.mat==='cofre'?'#b3263a':oscuro(cc,-.6),m(P,A,.1),m(P,A,.88))}
  if(fi<1.87){cara(cc,A,B);const y=v=>mezcla(B.y,A.y,v),wd=A.w*2;
    if(d.mat==='metal'){poli(c,'#ffc928',[-A.w,y(.2)],[A.w,y(.2)],[A.w,y(.8)],[-A.w,y(.8)]);for(let px=-A.w+6;px<A.w-20;px+=22)poli(c,'#2c2b33',[px+8,y(.2)],[px+19,y(.2)],[px+11,y(.8)],[px,y(.8)])}
    else if(d.mat==='cofre'){for(const q of [-1,1])poli(c,'#8c4f12',[q*(A.w-3),y(0)],[q*(A.w-17),y(0)],[q*(A.w-17),y(1)],[q*(A.w-3),y(1)]);poli(c,'#ffe08a',[-13,y(.5)],[13,y(.5)],[13,y(1)],[-13,y(1)])}
    else if(d.mat==='herramientas'){poli(c,'#c9d3dd',[-24,y(.25)],[24,y(.25)],[24,y(.62)],[-24,y(.62)])}
    else poli(c,d.col,[-A.w,y(.62)],[A.w,y(.62)],[A.w,y(1)],[-A.w,y(1)]);
    poli(c,'#ffffff30',[-A.w,y(0)],[A.w,y(0)],[A.w,y(.12)],[-A.w,y(.12)]);poli(c,'#00000022',[wd/2-8,y(0)],[wd/2,y(0)],[wd/2,y(1)],[wd/2-8,y(1)])}
}
function solapa(c,w,col,th,s){ // ala de cartón. th: 0 = cerrada, crece hacia afuera
  const L=w/2,cs=Math.cos(th)*L,sn=Math.sin(th)*L,f=v=>s*v;
  poli(c,th<1.35?oscuro(col,.12):oscuro(col,-.2),[f(-L),0],[f(-L*.9),-HONDO],[f(-L*.9+cs*.9),-HONDO-sn*.9],[f(-L+cs),-sn]);
  if(th<.4)poli(c,'#f0d9a4',[f(-L+cs-15),-sn],[f(-L*.9+cs*.9-14),-HONDO-sn*.9],[f(-L*.9+cs*.9),-HONDO-sn*.9],[f(-L+cs),-sn]);
  else linea(c,oscuro(col,.25),2.5,[f(-L+cs),-sn],[f(-L*.9+cs*.9),-HONDO-sn*.9]);
}
function pintarTapaSuelta(c,b,w,n){ // con el borde de abajo del cuerpo en y=0: tapa de -12 a 18 y su techo hasta -29
  const {col,mat}=b.def,cc=mat==='mitades'?(n?'#4aa8ff':'#ff8a3d'):mat==='tronco'?'#6cbd49':col,W2=w/2+6;
  if(mat==='regalo'){for(const s of [-1,1]){c.fillStyle='#ffd21f';c.beginPath();c.ellipse(s*19,-38,19,11,s*-.4,0,7);c.fill();c.fillStyle='#e8a800';c.beginPath();c.ellipse(s*19,-38,9,5,s*-.4,0,7);c.fill()}}
  if(mat==='tronco'){caja(c,'#7a4d2b',26,-46,6,24,2);poli(c,'#3f9a3a',[8,-40],[50,-40],[29,-64]);poli(c,'#57b84b',[13,-52],[45,-52],[29,-74])}
  if(mat==='red'){linea(c,'#c9d3f7',4,[0,-20],[0,-46]);bola(c,'#ff5a4e',0,-49,7);bola(c,'#ffb3ac',-2,-51,2.5)}
  poli(c,oscuro(cc,.25),[-W2,-11],[W2,-11],[W2*.9,-29],[-W2*.9,-29]);
  if(mat==='regalo'){poli(c,'#ffe14a',[-13,-11],[13,-11],[12,-29],[-12,-29]);bola(c,'#ffbf00',0,-36,8)}
  c.save();rr(c,-W2,-12,W2*2,30,5);c.clip();
  if(mat==='tablas'){caja(c,oscuro(cc,-.12),-W2,-12,W2*2,30,0);caja(c,oscuro(cc,.08),-W2,-12,W2*2,14,0);for(const s of [-1,1])for(const y of [-5,10])bola(c,'#d9dccb',s*(W2-14),y,2.6)}
  else if(mat==='tronco'){caja(c,'#6cbd49',-W2,-12,W2*2,30,0);for(let i=0;i<W2/7;i++)bola(c,i%2?'#4a9634':'#5aa83e',-W2+i*14+4,16,9)}
  else{caja(c,cc,-W2,-12,W2*2,30,0);if(mat==='regalo'){caja(c,'#ffe14a',-13,-12,26,30,0);caja(c,'#ffef9a',-10,-12,5,30,0)}if(mat==='buzon')for(let i=0;i<w/18+1;i++)poli(c,i%2?'#ff8fb1':'#fff',[-W2+i*18,9],[-W2+i*18+18,9],[-W2+i*18+10,18],[-W2+i*18-8,18]);if(mat==='liso')caja(c,'#ffffff3a',-W2,2,W2*2,6,0);if(mat==='red')caja(c,'#9fd0ff88',-W2,2,W2*2,4,0)}
  caja(c,'#ffffff38',-W2,-12,W2*2,4,0);caja(c,'#0000001f',-W2,12,W2*2,6,0);caja(c,'#00000020',W2-8,-12,8,30,0);c.restore();
}
function hoja(w,h,pinta){const c=document.createElement('canvas');c.width=Math.ceil(w*E);c.height=Math.ceil(h*E);const q=c.getContext('2d');q.scale(E,E);pinta(q);c.w=w;c.h=h;return c}
function preparar(b){ // las partes quietas de la caja se pintan una vez
  const firma=[b.w,b.h,E,letras,b.mapa?.nombre,b.record,b.partes?.join(),b.trabada].join();if(b.firma===firma)return;b.firma=firma;
  const w=b.w,h=b.hb,gris=q=>{if(b.trabada){q.globalCompositeOperation='source-atop';q.fillStyle='#5d6b78b0';q.fillRect(-w,-h-90,w*2,h+99);q.globalCompositeOperation='source-over'}};
  b.frente=hoja(w+4,h+4,q=>{q.translate(w/2+2,h+2);q.save();rr(q,-w/2,-h,w,h,[2,2,7,7]);q.clip();material(q,b.def.mat,b.def.col,w,h);q.restore();gris(q);nombreEnCaja(q,b,w,h)});
  if(b.def.tapa==='suelta')b.tapas.forEach((L,i)=>{L.w=b.def.dos?w/2-1:w;L.x0=b.def.dos?(i?1:-1)*w/4:0;L.img=hoja(L.w+16,104,q=>{q.translate(L.w/2+8,80);pintarTapaSuelta(q,b,L.w,i);gris(q)})});
}

/* ---------- física ---------- */
const nuevaTapa=i=>({x:0,y:0,r:0,vx:0,vy:0,vr:0,giro:0,ab:false,dir:i===0?1:-1});
function nuevaCaja(clave,def){
  const b={clave,def,sy:1,vsy:0,y:0,vy:0,rot:0,vrot:0,fi:0,vfi:0,al:[0,0],val:[0,0],res:[],T:0,C:9,esp:0,vesp:0,espia:0,tiembla:0,fase:Math.random()*9,abre:false,tapas:def.dos?[{...nuevaTapa(1)},{...nuevaTapa(0)}]:[nuevaTapa(Math.random()<.5?0:1)]};
  return b;
}
// Resortes de lo que sale: el dibujo los pide en orden en cada cuadro, con cuánto espera cada uno. Al abrir se pasan y vuelven; al cerrar se guardan rápido
function resortes(b,dt){
  let i=0;const n=dt>.02?2:1,h=dt/n;
  const R=(espera=0,k=170,z=.34)=>{
    const s=b.res[i]||(b.res[i]={v:0,q:0});i++;const va=b.abre&&b.T>=espera?1:0,K=reduceMotion?90:va?k:300,Z=reduceMotion?1:va?z:.92;
    for(let j=0;j<n;j++){s.q+=(K*(va-s.v)-2*Z*Math.sqrt(K)*s.q)*h;s.v+=s.q*h}
    if(!va&&s.v<.004){s.v=0;s.q=0}R.q=s.q;return s.v;
  };
  return R;
}
const hayAlgo=b=>b.res.some(s=>s.v>.02);
function golpe(b,imp){ // la tapa cayó sobre la caja
  if(imp<90)return;b.vsy-=Math.min(4.5,imp*.006);b.vrot+=azar(-.5,.5);
  if(imp>250){for(let i=0;i<6;i++)polvo.push({x:b.cx+(i<3?-1:1)*b.w/2*U,y:b.base-b.hb*U,vx:(i<3?-1:1)*azar(40,150)*U,vy:azar(-60,10)*U,r:azar(3,7)*U,v:1});if(b.def.tapa==='bisagra'&&performance.now()-sonoA>200)sonar('golpe_metal')}
}
function moverTapas(b,dt){
  const q=b.def.tapa,pesado=q==='bisagra';
  if(q==='suelta')b.tapas.forEach((L,i)=>{
    const ab=b.abre?b.T>.06+i*.1:L.ab&&b.C<.14+i*.07;
    if(ab!==L.ab){L.ab=ab;if(ab){L.vy=-840-i*90;L.giro=L.dir*TAU;L.vr=L.dir*6}else{L.r-=L.giro;L.giro=0;L.vy=-430;L.vr-=L.dir*3}}
    const W1=L.w||b.w,xT=ab?L.dir*(b.def.dos?W1*.62:W1*.42):0,rT=ab?L.giro+L.dir*.46:0,piso=ab?-16:0;
    L.vy+=GRAVEDAD*dt;L.y+=L.vy*dt;
    if(L.y>piso&&L.vy>=0){const imp=L.vy;L.y=piso;L.vy=imp>110?-imp*.36:0;if(ab){if(imp>110)L.vr+=L.dir*imp*.007}else golpe(b,imp)}
    L.vx+=((xT-L.x)*75-L.vx*10)*dt;L.x+=L.vx*dt;L.vr+=((rT-L.r)*95-L.vr*8.5)*dt;L.r+=L.vr*dt;
  });
  const ab=b.abre?b.T>.06:b.ab&&b.C<.16;if(ab&&!b.ab){b.vfi=15;b.val=[13,16]}if(!ab&&b.ab)b.vfi=-3;b.ab=ab;
  if(pesado){if(ab)b.vfi+=((1.98-b.fi)*120-b.vfi*6.5)*dt;else b.vfi-=44*dt;b.fi+=b.vfi*dt;if(b.fi<0){const v=-b.vfi;b.fi=0;b.vfi=v>1.2?v*.34:0;if(v>1.2)golpe(b,v*60)}}
  if(q==='solapas')for(const i of [0,1]){b.val[i]+=(((ab?2.02+i*.1:0)-b.al[i])*(ab?90:150)-b.val[i]*(ab?4.6:9))*dt;b.al[i]+=b.val[i]*dt;if(b.al[i]<0){const v=-b.val[i];b.al[i]=0;b.val[i]=v*.3;if(v>2&&i)golpe(b,v*32)}}
}
function moverCaja(b,dt,t){
  if(reduceMotion){ // sin saltos: la tapa se corre y listo
    const k=1-Math.exp(-dt*12),ab=b.abre?1:0;b.sy=1;b.y=b.rot=0;b.esp=0;
    b.fi+=(ab*1.98-b.fi)*k;b.al=b.al.map(a=>a+(ab*2.05-a)*k);for(const L of b.tapas){L.ab=b.abre;L.x+=(ab*L.dir*b.w*.42-L.x)*k;L.y+=(-ab*16-L.y)*k;L.r+=(ab*L.dir*.46-L.r)*k}return;
  }
  const n=dt>.02?2:1;dt/=n;
  for(let i=0;i<n;i++){
    const quieta=b.abre||b.trabada?1:1+Math.sin(t*2.3+b.fase)*.013;
    b.vsy+=((quieta-b.sy)*430-b.vsy*10)*dt;b.sy=tope(b.sy+b.vsy*dt,.6,1.4);
    b.vrot+=(-b.rot*380-b.vrot*9)*dt;b.rot+=b.vrot*dt;
    b.vy+=GRAVEDAD*dt;b.y+=b.vy*dt;if(b.y>0){const v=b.vy;b.y=0;b.vy=v>220?-v*.3:0;if(v>120)b.vsy-=Math.min(6,v*.0075);if(v>1200)polvareda(b)}
    b.vesp+=(((b.espia>t||b.fija)&&!b.abre?1:0)-b.esp)*160*dt-b.vesp*11*dt;b.esp+=b.vesp*dt;
    moverTapas(b,dt);
  }
}
function polvareda(b){for(let i=0;i<10;i++)polvo.push({x:b.cx+azar(-.5,.5)*b.w*U,y:b.base,vx:azar(-190,190)*U,vy:azar(-70,-5)*U,r:azar(4,10)*U,v:1})}
function papelitosDe(px,py,n,f=1){if(reduceMotion)return;for(let i=0;i<n&&papelitos.length<260;i++){const a=-Math.PI/2+azar(-.8,.8),v=azar(320,900)*f*U;papelitos.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:azar(0,6),vr:azar(-12,12),w:azar(6,12)*U,h:azar(5,8)*U,col:uno(CONFETI),v:azar(.9,1.7),f:azar(0,6)})}}

/* ---------- lo que sale: los mapas son un libro que se despliega ---------- */
const FONDO=104,CERCA=146,LEJOS=112,CURVA=.45;
const plano=(u,v)=>{const p=v*(1+CURVA)/(1+CURVA*v);return[u*mezcla(CERCA,LEJOS,p),-FONDO*p,mezcla(1,.76,p)]};
const RECORTE={barrio:[56,112,344,176],fabrica:[40,120,420,240],trinchera:[60,60,480,250],bosque:[8,150,172,140],shopping:[135,75,330,280]};
const planos={};
function planoDe(id){ // el mapa de verdad, recostado: fila por fila, más angosto a lo lejos
  const k=id+E;if(planos[k])return planos[k];
  const m=miniMapa(id),[sx,sy,sw,sh]=RECORTE[id]||[0,0,600,400];
  return planos[k]=hoja(CERCA*2,FONDO,q=>{q.setTransform(1,0,0,1,0,0);const h=q.canvas.height,w=q.canvas.width;q.imageSmoothingQuality='high';for(let j=0;j<h;j++){const p=1-(j+.5)/h,v=p/(1+CURVA-CURVA*p),a=w*mezcla(1,LEJOS/CERCA,p);q.drawImage(m,sx,sy+sh*(1-v)-1,sw,sh/h*1.6,(w-a)/2,j,a,1.6)}});
}
function mundo(c,b,T,R){
  const k=tope(b.w/230,.62,1);c.scale(k,k);
  const a=R(.07,210,.42),p=R(.14,190,.34);if(a<.03)return;
  const A=Math.max(.02,a),P=Math.max(.05,p);
  c.save();c.translate(0,(1-tope(a,0,1))*20);
  c.save();c.scale(A,P);poli(c,'#0000002b',[-CERCA-4,9],[CERCA+4,9],[LEJOS+2,-FONDO],[-LEJOS-2,-FONDO]);poli(c,CREMA,[-CERCA-5,5],[CERCA+5,5],[LEJOS+4,-FONDO-4],[-LEJOS-4,-FONDO-4]);c.drawImage(planoDe(b.mapa.id),-CERCA,-FONDO,CERCA*2,FONDO);
  const g=c.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#0000');g.addColorStop(.48,'#00000038');g.addColorStop(.52,'#ffffff30');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-26,-FONDO,52,FONDO);c.restore();
  // pie: algo parado en el mapa, que se levanta como el papel de un pop-up; en: algo suelto que anda por ahí
  const en=(u,v,fn,s=1,alto=0)=>{const [px,py,q]=plano(u,v);c.save();c.translate(px*A,py*P-alto);c.scale(q*s,q*s);fn(c);c.restore()};
  const sombra=(u,v,r=12)=>en(u,v,()=>{c.fillStyle='#0003';c.beginPath();c.ellipse(0,0,r,r*.35,0,0,7);c.fill()});
  const pie=(u,v,esp,fn,s=1)=>{const w=R(esp,190,.27);if(w>.02)en(u,v,()=>{c.scale(1,w);fn(c)},s)};
  (ESCENAS[b.mapa.id]||(()=>{}))(c,T,{en,pie,sombra,R,sale:tope(p,0,1)});c.restore();
}
function casa(c,w,h,pared,techo,alto=16){caja(c,pared,-w/2,-h,w,h,1);poli(c,techo,[-w/2-5,-h+1],[w/2+5,-h+1],[w/2-6,-h-alto],[-w/2+6,-h-alto]);caja(c,'#0000001c',w/2-7,-h,7,h,0);caja(c,'#5a3a2b',-6,-19,12,19,1);for(const s of [-1,1])caja(c,'#bfefff',s*w*.33-5,-h+8,10,10,1)}
function arbolito(c,t=0){caja(c,'#7a4d2b',-3,-12,6,12,1);c.save();c.rotate(Math.sin(t)*.04);bola(c,'#3f8f3a',0,-24,14);bola(c,'#5cb14c',-4,-28,9);c.restore()}
function pino(c,t=0){caja(c,'#6b4226',-3,-10,6,10,1);c.save();c.translate(0,-8);c.rotate(Math.sin(t)*.05);poli(c,'#23703a',[-16,0],[16,0],[0,-24]);poli(c,'#2f8a47',[-13,-13],[13,-13],[0,-36]);poli(c,'#45a75a',[-9,-26],[9,-26],[0,-46]);c.restore()}
function cajita(c,s=26){caja(c,'#c98a45',-s/2,-s,s,s,3);caja(c,'#e0a75f',-s/2,-s,s,s*.2,3);texto(c,'?',0,-s*.42,s*.7,'#3b2413')}
function duda(c,px,py,t){c.save();c.translate(px,py);c.rotate(Math.sin(t*7)*.25);texto(c,'?',0,0,24,'#fff');texto(c,'?',0,-1,20,'#ff5a4e');c.restore()}
const ESCENAS={
  // corre a la casa y se esconde; los zombies llegan, no entienden nada y siguen de largo, y él se asoma por la chimenea
  barrio(c,T,{en,pie,sombra,R,sale}){
    pie(-.74,.86,.16,q=>casa(q,42,30,'#f4d58a','#c94f3d'));pie(.72,.88,.2,q=>casa(q,46,32,'#9ad7d2','#3d6f9c'));pie(-.36,.95,.26,q=>arbolito(q,T*2));pie(.36,.95,.3,q=>arbolito(q,T*2+1));
    const t=T<.12?0:(T-.12)%4.2,asoma=suave((t-1.35)/.25)*suave((3.2-t)/.25);
    if(asoma>.02)en(.04,.7,()=>{c.beginPath();c.rect(-40,-130,80,80);c.clip();c.translate(17,-14-asoma*24);c.scale(.58,.58);persona(c,{contento:true,brazos:[.3,2.6+Math.sin(T*14)*.4],mira:[-.8,.7]})});
    pie(.04,.58,.1,q=>{casa(q,66,38,'#ffb27a','#7d4bb0',20);caja(q,'#5b3580',10,-68,16,20,1);caja(q,'#8a5cc0',7,-70,22,5,1)});
    pie(-.93,.5,.24,q=>arbolito(q,T*2+2));pie(.9,.46,.28,q=>arbolito(q,T*2+3));
    const corre=t/1.05,u=mezcla(-1.02,.04,suave(corre*.5+.0)*2);
    if(corre<1&&sale>.3)en(mezcla(-1.02,.04,corre),mezcla(.2,.48,suave((corre-.7)/.3)),()=>persona(c,{paso:T*22,brazos:[1+Math.sin(T*22),1-Math.sin(T*22)],mira:[-.7,0],susto:true}),.72*(1-suave((corre-.9)/.1)*.4),Math.abs(Math.sin(T*22))*3);
    [[.2,-.3,.3],[.42,.02,.12],[.6,.36,.26]].forEach(([d,fin,v],i)=>{
      const k=(t-d)/1.15,se=(t-3.05-i*.09)/.9;if(k<0||se>1||sale<.3)return;const uu=k<1?mezcla(-1.08,fin,k):se>0?mezcla(fin,1.15,se):fin,anda=k<1||se>0;
      sombra(uu,v,11);en(uu,v,()=>{persona(c,{z:true,ropa:['#8d6bb5','#c0504d','#4f86b8'][i],paso:anda?T*15+i:0,brazos:anda?[1.5,1.5]:[.4+Math.sin(T*9+i),.4],mira:[Math.sin(T*5+i*2),anda?0:-.3]});if(!anda&&t<3.1)duda(c,0,-84,T+i)},.7,anda?Math.abs(Math.sin(T*15+i))*3:0)});
  },
  // la máquina escupe cajas, van por la cinta y caen en los brazos del jugador
  fabrica(c,T,{en,pie,sombra,R,sale}){
    pie(.55,.95,.2,q=>{caja(q,'#6f7f92',-30,-44,60,44,2);for(let i=0;i<3;i++)caja(q,'#ffe08a',-23+i*17,-36,11,12,1);caja(q,'#56657a',10,-68,12,26,1)});
    const cinta=R(.12,200,.5),ciclo=.85,paso=T%ciclo/ciclo;
    if(cinta>.05){const q=(u,v)=>{const [px,py]=plano(u,v);return[px,py*sale-7]},f=mezcla(-.55,.72,Math.min(1,cinta));poli(c,'#3a3d47',q(-.55,.12),q(f,.12),[q(f,.12)[0],q(f,.12)[1]+11],[q(-.55,.12)[0],q(-.55,.12)[1]+11]);poli(c,'#22242b',q(-.55,.12),q(f,.12),q(f,.4),q(-.55,.4));
      for(let i=0;i<9;i++){const u=-.55+((i/9+T*.42)%1)*(f+.55);poli(c,'#ffc928',q(u,.15),q(Math.min(f,u+.045),.15),q(Math.min(f,u+.075),.26),q(Math.min(f,u+.045),.37),q(u,.37),q(u+.03,.26))}}
    const bufa=Math.max(0,1-paso*3.2);
    pie(-.72,.3,.1,q=>{q.scale(1+bufa*.09,1-bufa*.1);caja(q,'#5f7088',-34,-70,68,70,5);caja(q,'#7f93ad',-34,-70,68,12,5);caja(q,'#20242e',4,-34,32,30,3);caja(q,'#8a4b3a',-26,-98,15,30,2);caja(q,'#a95f49',-29,-100,21,7,2);
      q.save();q.translate(-15,-40);q.rotate(T*4);q.fillStyle='#ffc928';for(let i=0;i<8;i++){q.rotate(TAU/8);q.fillRect(-4,-17,8,8)}bola(q,'#ffc928',0,0,13);bola(q,'#5f7088',0,0,5);q.restore();bola(q,Math.sin(T*16)>0?'#ff5a4e':'#7a2a2a',20,-51,5)});
    for(let i=0;i<4;i++){const h=(T*.9+i/4)%1;if(sale>.8)en(-.84,.3,()=>{c.globalAlpha=(1-h)*.85;bola(c,'#fff',Math.sin(h*5+i)*7+h*10,-108-h*46,6+h*11)})}
    const COSAS=['it_katana','it_banana','it_guitarra','it_granada','it_laser'];
    for(let i=0;i<4;i++){const s=T-.2-i*ciclo+Math.floor(Math.max(0,T-.2-i*ciclo)/(ciclo*4))*-ciclo*4;if(s<0||T<.2+i*ciclo||sale<.5)continue;const n=Math.floor((T-.2)/ciclo);
      if(s<1.5){const k=s/1.5;en(mezcla(-.5,.62,k),.26,()=>{const e=Math.min(1,s*7);c.scale(e*(1+Math.max(0,.3-s)*1.2),e*(1-Math.max(0,.3-s)));cajita(c,30)},1,7)}
      else if(s<2){const k=(s-1.5)/.5;en(mezcla(.62,.86,k),.26,()=>{c.rotate(k*2);cajita(c,28)},1-k*.3,7+Math.sin(k*Math.PI)*34+k*26)}
      else if(s<3){const k=(s-2);en(.86,.24,()=>{c.globalAlpha=1-suave((k-.7)/.3);c.rotate(Math.sin(k*9)*.3);pintarTextura(c,COSAS[(i+n)%5],40*Math.min(1,k*8))},1,64+suave(k)*34)}}
    if(sale>.4){const q=(T-.2-1.75)%ciclo/ciclo,s=T>1.9?Math.max(0,Math.sin(q*Math.PI*1.6))*12:Math.abs(Math.sin(T*9))*5;sombra(.86,.2,12);en(.86,.2,()=>persona(c,{contento:true,brazos:[2.4,2.4],mira:[-.9,-.2]}),.76,s)}
  },
  // el helicóptero entra, deja caer una caja con paracaídas y se va; los zombies miran para arriba
  trinchera(c,T,{en,pie,sombra,R,sale}){
    const bolsas=n=>q=>{for(let j=0;j<2;j++)for(let i=0;i<n-j;i++)caja(q,(i+j)%2?'#d8c48b':'#c4ad70',-n*9+i*18+j*9,-11-j*10,17,11,5)};
    pie(-.55,.86,.16,bolsas(4));pie(.55,.86,.2,bolsas(4));pie(0,.92,.24,q=>{caja(q,'#7a5a38',-2,-46,4,46,1);poli(q,'#ff5a4e',[2,-46],[30+Math.sin(T*8)*2,-38+Math.sin(T*8)*3],[2,-28])});
    const t=T%4,hx=t<.75?mezcla(-1.5,0,1-(1-t/.75)**2):t<1.7?Math.sin(t*3)*.03:mezcla(0,1.7,suave((t-1.7)/1.1)),hy=124+Math.sin(t*6)*3+(t>1.7?(t-1.7)*18:0),cae=tope((t-.85)/1.05,0,1),piso=t>1.9,abre=suave((t-2.35)/.15);
    [[-.62,.5],[.62,.52],[.34,.66]].forEach(([u,v],i)=>{if(sale<.4)return;sombra(u,v,11);en(u,v,()=>persona(c,{z:true,ropa:['#5f7fae','#b0563f','#7a8c4a'][i],brazos:[2.2+Math.sin(T*8+i)*.5,2.4-Math.sin(T*8+i)*.5],mira:[tope(hx-u,-1,1),piso?.3:-1]}),.7,piso?Math.abs(Math.sin(T*10+i))*7:0)});
    if(t>.85&&t<3.3){const alto=mezcla(hy-34,0,cae*cae*.4+cae*.6)+(piso?Math.abs(Math.sin((t-1.9)*11))*16*Math.exp(-(t-1.9)*7):0);sombra(0,.36,mezcla(6,17,cae));
      en(0,.36,()=>{const s=Math.min(1,(t-.85)*8);if(!piso){c.save();c.rotate(Math.sin(t*6)*.12);const p=suave((t-.95)/.2);linea(c,CREMA,1.5,[-20*p,-50],[0,-26],[20*p,-50]);c.fillStyle='#ff5a4e';c.beginPath();c.ellipse(0,-50,26*p,20*p,0,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(0,-50,9*p,20*p,0,Math.PI,0);c.fill();c.restore()}
        if(abre<.9){c.scale(s,s);cajita(c,32)}if(abre>0){c.globalAlpha=1-suave((t-3)/.3);c.save();c.translate(0,-30-suave((t-2.35)/.5)*26);c.save();c.rotate(T*1.5);for(let i=0;i<8;i++){c.rotate(TAU/8);poli(c,'#fff2a8',[-3,-14],[3,-14],[7,-36*abre],[-7,-36*abre])}c.restore();pintarTextura(c,'it_minigun',50*abre);c.restore()}},1,alto)}
    pie(-.85,.12,.12,bolsas(3));pie(.85,.12,.18,bolsas(3));
    if(t>1.5&&sale>.5){const k=suave((t-1.5)/.8);sombra(mezcla(-1,-.24,k),.2,11);en(mezcla(-1,-.24,k),.2,()=>persona(c,{contento:t>2.3,paso:k<1?T*20:0,brazos:t>2.3?[2.7,2.7]:[1,1],mira:[.8,piso?0:-1]}),.72,t>2.35?Math.abs(Math.sin(t*10))*10:0)}
    else if(sale>.5)en(-1,.2,()=>persona(c,{mira:[.8,-1],brazos:[.3,2.4]}),.72);
    if(sale>.2)en(hx,.4,()=>{c.rotate(t<.75?.16:t>1.7?.2:Math.sin(t*4)*.03);linea(c,'#55663a',7,[-20,-4],[-62,-10]);poli(c,'#55663a',[-66,-26],[-56,-26],[-54,-8],[-62,-8]);c.save();c.translate(-62,-18);c.rotate(T*40);linea(c,'#e5ead2',3,[-11,0],[11,0]);c.restore();
      c.fillStyle='#6f8347';c.beginPath();c.ellipse(4,0,36,21,0,0,7);c.fill();c.fillStyle='#8a9f58';c.beginPath();c.ellipse(4,-7,31,11,0,0,7);c.fill();c.fillStyle='#a8e8ff';c.beginPath();c.ellipse(24,-3,14,12,0,0,7);c.fill();bola(c,'#fff8',28,-8,4);estrella(c,-8,3,7,CREMA);
      linea(c,'#3f4a2a',4,[-16,29],[26,29]);linea(c,'#3f4a2a',3,[-6,18],[-9,29]);linea(c,'#3f4a2a',3,[16,18],[19,29]);linea(c,'#3f4a2a',4,[2,-20],[2,-29]);const g=Math.cos(T*34)*66;linea(c,'#2d3325',5,[2-g,-30],[2+g,-30]);c.fillStyle='#2d332526';c.beginPath();c.ellipse(2,-30,66,7,0,0,7);c.fill()},1,hy);
  },
  // baja por el río arriba de un tronco, con un zombie nadando atrás
  bosque(c,T,{en,pie,sombra,R,sale}){
    const rio=v=>-.12+Math.sin(v*4.4+.5)*.34,ancho=.2,w=R(.12,170,.5),q=(u,v)=>{const [px,py]=plano(u,v);return[px,py*sale]};
    if(w>.03){const iz=[],de=[],n=12;for(let i=0;i<=n;i++){const v=i/n;if(v>w*1.05)break;iz.push(q(rio(v)-ancho,v));de.unshift(q(rio(v)+ancho,v))}
      c.save();c.lineJoin='round';c.strokeStyle='#d9c48a';c.lineWidth=7;c.beginPath();for(const p of [...iz,...de])c.lineTo(...p);c.closePath();c.stroke();poli(c,'#3fa9e8',...iz,...de);c.restore();
      for(let i=0;i<9;i++){const v=1-(i/9+T*.38)%1,d=((i*5)%7-3)/3*ancho*.65;if(v<w-.06)linea(c,'#d5f3ffcc',2.5,q(rio(v)+d-.05,v),q(rio(v-.02)+d,v-.02),q(rio(v)+d+.05,v))}}
    for(const [u,v,e] of [[-.88,.92,.14],[.44,.94,.2],[-.56,.78,.18],[.86,.84,.24]])pie(u,v,e,p=>pino(p,T*1.7+u*4),.92);
    pie(.62,.62,.16,p=>{caja(p,'#9a6235',-26,-26,52,26,2);for(let i=0;i<3;i++)caja(p,'#7d4c27',-26,-20+i*8,52,2,0);poli(p,'#5f7f3a',[-33,-25],[33,-25],[20,-46],[-20,-46]);caja(p,'#4a2c17',-7,-18,14,18,1);caja(p,'#ffe08a',12,-19,9,9,1)});
    const t=T<.1?0:(T-.1)%2.6,baja=(d,s)=>{const v=1.02-(t-d)/2.05;return v>.0&&t>=d?[rio(v),v,s*(v>.12?1:Math.max(.05,v/.12))]:null},Z=baja(.55,.7),J=baja(0,.72);
    if(Z&&sale>.4)en(Z[0],Z[1],()=>{c.save();c.beginPath();c.rect(-50,-110,100,96);c.clip();persona(c,{z:true,ropa:'#7a5fa8',brazos:[2.4+Math.sin(T*13)*.6,2.4+Math.cos(T*13)*.6],mira:[0,.8]});c.restore();for(const s of [-1,1])bola(c,'#eafaff',s*(18+Math.sin(T*18)*4),-14,6);c.fillStyle='#eafaff';c.beginPath();c.ellipse(0,-12,24,5,0,0,7);c.fill()},Z[2]);
    if(J&&sale>.3)en(J[0],J[1],()=>{c.rotate(Math.sin(T*7)*.14);c.fillStyle='#eafaff';c.beginPath();c.ellipse(0,2,42,8,0,0,7);c.fill();c.save();c.translate(0,-14);persona(c,{contento:true,brazos:[2.5+Math.sin(T*9)*.3,2.5-Math.sin(T*9)*.3],mira:[.2,.6]});c.restore();caja(c,'#8a5530',-37,-17,74,17,8);bola(c,'#e2b77d',-30,-8.5,8);c.strokeStyle='#a8763f';c.lineWidth=2;c.beginPath();c.arc(-30,-8.5,4,0,7);c.stroke()},J[2],3+Math.sin(T*9)*2);
    for(const [u,v,e] of [[-.95,.34,.22],[.94,.36,.26],[.5,.16,.3],[-.74,.1,.28]])pie(u,v,e,p=>pino(p,T*1.7+u*4+1));
    const cu=(T*.5)%1.6;if(sale>.8)en(1.4-cu*2,.7,()=>{const f=Math.sin(T*20)*13;poli(c,'#2a2b38',[-3,0],[8,-f],[17,-f*.3],[6,4]);poli(c,'#2a2b38',[3,0],[-8,-f],[-17,-f*.3],[-6,4]);c.fillStyle='#2a2b38';c.beginPath();c.ellipse(0,2,9,6,0,0,7);c.fill();poli(c,'#ffc928',[-8,1],[-16,4],[-8,6])},1,86);
  },
  // corren para el otro lado de la cinta rodante; el zombie va de paseo con el carrito
  shopping(c,T,{en,pie,sombra,R,sale}){
    [['#ff5a4e','ROPA'],['#4aa8ff','SÚPER'],['#5bbf5f','PIZZA']].forEach(([col,n],i)=>pie(-.64+i*.64,.95,.12+i*.06,q=>{caja(q,'#f6ecd9',-36,-50,72,50,2);caja(q,'#8fd8ec',-29,-26,26,24,1);caja(q,'#8b5b3b',5,-28,18,28,1);for(let j=0;j<6;j++){q.fillStyle=j%2?'#fff':col;q.beginPath();q.moveTo(-39+j*13,-40);q.lineTo(-26+j*13,-40);q.lineTo(-26+j*13,-30);q.arc(-32.5+j*13,-30,6.5,0,Math.PI);q.fill()}caja(q,col,-32,-58,64,17,4);texto(q,n,0,-49,13,'#fff',58)}));
    pie(0,.55,.1,q=>{const e=(rx,ry,y,col)=>{q.fillStyle=col;q.beginPath();q.ellipse(0,y,rx,ry,0,0,7);q.fill()};e(44,15,-3,'#a9b4bf');e(44,15,-7,'#d5dee6');e(38,11,-8,'#3fb2ee');caja(q,'#c2ccd6',-5,-30,10,24,2);e(15,5,-30,'#d5dee6');e(12,3,-31,'#7fd4ff');
      for(let i=0;i<16;i++){const k=(T*1.1+i/16)%1,a=i*2.4,r=k*27;bola(q,i%3?'#9fe2ff':'#fff',Math.cos(a)*r,-33-Math.sin(k*Math.PI*.72)*44+k*k*34+Math.sin(a)*r*.25,3.6-k*1.4)}});
    const w=R(.16,170,.5),q=(u,v)=>{const [px,py]=plano(u,v);return[px,py*sale-3]};
    if(w>.03){const f=tope(w,0,1);poli(c,'#5d6875',q(-f,.06),q(f,.06),[q(f,.06)[0],q(f,.06)[1]+7],[q(-f,.06)[0],q(-f,.06)[1]+7]);poli(c,'#aab6c2',q(-f,.06),q(f,.06),q(f,.32),q(-f,.32));for(let i=0;i<16;i++){const u=(1-((i/16+T*.3)%1))*2*f-f;poli(c,i%4?'#8795a3':'#ffd23f',q(u,.08),q(Math.min(f,u+.035),.08),q(Math.min(f,u+.035),.3),q(u,.3))}poli(c,'#46505c',q(-f,.32),q(f,.32),q(f,.35),q(-f,.35))}
    if(sale>.4){
      const u=.95-((T*.32)%1.2)*1.7;if(u>-1)en(u,.24,()=>{linea(c,'#dfe6ee',3,[-52,-34],[-46,-30],[-40,-12],[-16,-12],[-12,-32],[-46,-30]);linea(c,'#dfe6ee',2,[-42,-21],[-14,-21]);bola(c,'#2c2b33',-37,-5,4);bola(c,'#2c2b33',-19,-5,4);c.save();c.translate(-28,-38);c.rotate(-.3);pintarTextura(c,'it_banana',30);c.restore();persona(c,{z:true,ropa:'#e07ab0',brazos:[1.45,.4],mira:[-1,Math.sin(T*3)*.3]})},.72,3);
      const uj=-.08+Math.sin(T*1.3)*.1;for(let i=0;i<3;i++){const [px,py]=plano(uj,.14);linea(c,'#ffffffb0',2.5,[px-30-i*7,py-14-i*12],[px-46-((T*60+i*9)%16),py-14-i*12])}en(uj,.14,()=>{c.rotate(.13);persona(c,{paso:T*26,brazos:[1.1+Math.sin(T*26),1.1-Math.sin(T*26)],mira:[.9,0],susto:true})},.72,4+Math.abs(Math.sin(T*26))*4);
      for(let i=0;i<2;i++){const k=(T*1.6+i*.5)%1;en(uj-.09,.14,()=>{c.globalAlpha=1-k;bola(c,'#bfeaff',-8-k*22,-60-Math.sin(k*3)*18,4)},.8)}}
  }
};

/* ---------- lo que sale de las otras ---------- */
function saltarin(c,px,alto,v,q,fn){ // algo en la punta de un resorte: se inclina con la velocidad
  if(v<.02)return;const h=Math.max(4,alto*v),l=tope(q*.018,-.3,.3)*(px<0?-1:1),est=tope(1+q*.012,.78,1.3);
  muelle(c,px,16,px+l*30,-h);c.save();c.translate(px+l*30,-h);c.rotate(l);caja(c,'#c9d3df',-15,-3,30,6,3);c.translate(0,-3);c.scale(Math.min(1,v*1.6)/Math.sqrt(est),Math.min(1,v*1.6)*est);fn(c);c.restore();
}
function unJugador(c,b,T,R){
  const v=R(.08,190,.22),q=R.q,g=T%1.5,tajo=T>.45?suave((g-.35)/.13)*suave((.95-g)/.3):0;
  saltarin(c,0,58,v,q,()=>{c.save();c.translate(20,-34);c.rotate(-1.1+tajo*2.3);c.scale(1.25,1.25);caja(c,'#2a2a2a',4,-2.5,11,5,1);caja(c,'#c9a227',14,-7,4,14,1);poli(c,'#eef4fa',[18,-4],[60,-3],[67,3],[18,4]);poli(c,'#fff',[18,-4],[60,-3],[62,-1],[18,-1]);c.restore();
    persona(c,{contento:true,brazos:[2.3+Math.sin(T*7)*.2,1.6-tajo*.8],mira:[.4,-.1]})});
  if(tajo>.05&&g>.35&&g<.62){c.save();c.globalAlpha=1-suave((g-.42)/.2);c.strokeStyle='#fff';c.lineWidth=9;c.lineCap='round';c.beginPath();c.arc(12,-92*v,72,-1.15,.75);c.stroke();c.restore()}
}
function dosJugadores(c,b,T,R){
  const a=R(.06,200,.24),qa=R.q,d=R(.26,250,.15),qd=R.q,g=(T+.35)%1.6,choca=T>.9?suave((g-.2)/.14)*suave((.8-g)/.3):0,otra=a<.5?.3:2.4;
  saltarin(c,-37,44,a,qa,()=>persona(c,{ropa:'#ff8a3d',contento:true,brazos:[.5+Math.sin(T*8)*.4,mezcla(.9,2.25,choca)],mira:[1,T<.5?-1:0],susto:T>.25&&T<.6}));
  if(T>.26&&T<.75)for(let i=0;i<5;i++)linea(c,'#fff',4,[17+i*10,0-(T-.26)*90],[17+i*10,-26-(T-.26)*150]);
  saltarin(c,37,56,d,qd,()=>persona(c,{ropa:'#4aa8ff',pelo:'#d9962f',contento:true,brazos:[mezcla(.9,2.25,choca),otra+Math.sin(T*8+2)*.4],mira:[-1,0]}));
  if(choca>.6){c.save();c.translate(0,-104);c.rotate(T*3);const s=choca*(1.1-suave((g-.35)/.4)*.5);estrella(c,0,0,26*s,'#fff');estrella(c,0,0,17*s,'#ffd23f');c.restore()}
}
function enOtrasPCs(c,b,T,R){
  const s=[[0,-84,.1,'#ff8a3d',{}],[-92,-24,.2,'#5be08f',{pelo:'#2d2a35'}],[92,-24,.27,'#f2c94c',{pelo:'#c4452f'}]].map(([px,py,e,col,q])=>({v:R(e,190,.27),px,py,col,q}));
  const pt=i=>[s[i].px*s[i].v,mezcla(20,s[i].py-34,s[i].v)];
  for(const i of [1,2]){if(s[i].v<.1)continue;const [ax,ay]=pt(0),[bx,by]=pt(i),mx=(ax+bx)/2+Math.sign(bx)*18,my=Math.min(ay,by)-34,q=k=>[(1-k)**2*ax+2*k*(1-k)*mx+k*k*bx,(1-k)**2*ay+2*k*(1-k)*my+k*k*by];
    c.setLineDash([2,10]);c.lineDashOffset=-T*30;linea(c,'#fff',5,...Array.from({length:13},(_,j)=>q(j/12)));c.setLineDash([]);
    if(T>.5)for(let j=0;j<2;j++){const k=(T*.75+j*.5+i*.2)%1,[px,py]=q(j?1-k:k);c.save();c.translate(px,py);c.rotate(k*TAU);cajitaMini(c,j?'#ffd23f':'#ff7ac0');c.restore()}}
  for(const i of [1,2,0]){const P=s[i];if(P.v<.03)continue;c.save();c.translate(P.px*P.v,mezcla(30,P.py,P.v));c.rotate(Math.sin(T*3+i*2)*.05);const k=Math.min(1.15,P.v)*(i?1:1.2);c.scale(k,k);pc(c,P.col,T+i,P.q);c.restore()}
}
function cajitaMini(c,col){caja(c,col,-7,-7,14,14,3);caja(c,'#fff8',-2,-7,4,14,0)}
function elControl(c,b,T,R){
  const a=R(.08,190,.26);if(a<.02)return;const col=b.def.col;
  if(!b.teclado){ // joystick
    c.save();c.translate(0,-54*a);c.scale(a,a);c.rotate(Math.sin(T*5)*.07);const px=Math.cos(T*5)*5,py=Math.sin(T*5)*5,ap=Math.floor(T*3.2)%4;
    c.fillStyle='#e9edf5';c.beginPath();c.moveTo(-44,-26);c.quadraticCurveTo(0,-36,44,-26);c.quadraticCurveTo(66,-18,66,20);c.quadraticCurveTo(62,40,46,28);c.lineTo(30,12);c.lineTo(-30,12);c.lineTo(-46,28);c.quadraticCurveTo(-62,40,-66,20);c.quadraticCurveTo(-66,-18,-44,-26);c.fill();
    caja(c,col,-52,-34,28,9,4);caja(c,col,24,-34,28,ap===2?6:9,4);bola(c,'#3c4157',-36,-6,14);bola(c,col,-36+px,-6+py,10);
    [[36,6,'#5be08f','A'],[49,-7,'#ff5a4e','B'],[23,-7,'#4aa8ff','X'],[36,-20,'#ffd23f','Y']].forEach(([bx,by,cc,l],i)=>{bola(c,i===ap?'#fff':cc,bx,by,i===ap?8.5:7);texto(c,l,bx,by+.5,9,TINTA)});bola(c,'#3c4157',14,14,8);bola(c,col,14-px*.6,14-py*.6,6);c.restore();
    [['Palanca: moverse',-54,-116],['RT usar',62,-116],['A caja',84,-86],['LT lanzar',-86,-88]].forEach(([t,px,py],i)=>cartelito(c,t,px,py,R(.3+i*.07,240,.3)));return}
  const T2=T*2.2,cual=Math.floor(T2)%4,dir=[[0,-1],[-1,0],[0,1],[1,0]][cual],l='WASD';
  [[-34,-62],[-64,-31],[-34,-31],[-4,-31]].forEach(([px,py],i)=>{const v=R(.1+i*.06,260,.24);if(v<.03)return;c.save();c.translate(px,mezcla(20,py,v));c.scale(v,v);tecla(c,l[i],0,0,28,T>.6&&i===cual);c.restore()});
  const m=R(.24,200,.26);if(m>.03){const clic=T>.7&&T%1.1<.25;c.save();c.translate(52+(T>.6?Math.sin(T*3)*6:0),mezcla(20,-42,m));c.scale(m,m);c.rotate(.12);linea(c,'#cfd6e2',3,[0,-26],[4,-36],[-4,-46]);caja(c,'#fff',-17,-26,34,50,17);c.save();rr(c,-17,-26,34,50,17);c.clip();caja(c,clic?'#ffd23f':'#dfe4ee',-17,-26,17,22,0);caja(c,'#b9c1d0',-1,-26,2,22,0);c.restore();caja(c,'#3c4157',-3,-20,6,12,3);if(clic)for(let i=0;i<4;i++){const an=-2.9+i*.45;linea(c,'#fff',4,[-10+Math.cos(an)*24,-20+Math.sin(an)*24],[-10+Math.cos(an)*34,-20+Math.sin(an)*34])}c.restore()}
  if(T>.35&&a>.5){c.save();c.translate(-34+(T>.6?dir[0]*suave(T2%1*2)*9:0),-84+(T>.6?dir[1]*suave(T2%1*2)*7:0));c.scale(.5*a,.5*a);persona(c,{ropa:col,paso:T*16,mira:dir,contento:true,brazos:[1,1]});c.restore()}
  [['clic: usar',66,-108],['E: caja',34,-132],['F: lanzar',-86,-112]].forEach(([t,px,py],i)=>cartelito(c,t,px,py,R(.34+i*.07,240,.3)));
}
const ARMAS=['katana','escopeta','granada','guitarra','laser','motosierra','boomerang','lanzacohetes','shuriken','bate','lanzallamas','hacha','minigun','matafuegos','tazer','banana'];
function cascada(c,b,T,R,ancho=1,dura=1.35){ // una catarata de armas: salen disparadas, giran y caen a los costados
  const v=R(.05,170,.5),n=ARMAS.length;if(v<.03)return;
  for(let i=0;i<n;i++){const k=(T-.05)/dura-i/n*.98;if(k<0)continue;const f=k%1,s=i%2?1:-1,ang=.25+((i*7)%10)/10,px=s*(18+ang*128*ancho)*f*1.25*v,py=(-(620*f-655*f*f)+(ang*46*f))*v*.98;
    c.save();c.translate(px,py);c.rotate(s*(f*5+i));c.globalAlpha=tope((1-f)*7,0,1);pintarTextura(c,'it_'+ARMAS[(i+Math.floor(k)*3)%n],Math.min(1,f*7)*60*v);c.restore()}
  const z=R(.3,190,.26);if(z>.03){c.save();c.beginPath();c.rect(-60,-160,120,162);c.clip();c.translate(0,mezcla(70,30,z));c.scale(.9,.9);persona(c,{z:true,ropa:'#8d6bb5',susto:true,brazos:[2.5+Math.sin(T*12)*.3,2.5-Math.sin(T*12)*.3],mira:[Math.sin(T*5),-1]});c.restore()}
}
function podio(c,b,T,R){
  const L=[[42,34,.1,'#e08a4a','3',{z:true,ropa:'#7a5fa8'},.42],[-42,50,.17,'#cfd8e3','2',{ropa:'#4aa8ff',pelo:'#d9962f'},.5],[0,72,.24,'#ffc928','1',{ropa:'#ff8a3d'},.58]];
  const luz=R(.5,120,.6);if(luz>.03){c.save();c.translate(0,-150);c.rotate(T*.7);c.globalAlpha=.75*tope(luz,0,1);for(let i=0;i<10;i++){c.rotate(TAU/10);poli(c,'#fff3b0',[-3,-12],[3,-12],[11,-66*luz],[-11,-66*luz])}c.restore()}
  for(const [px,h,e,col,n,quien,ep] of L){const v=R(e,200,.3),p=R(ep,240,.25);if(v<.02)continue;const y=-h*v;caja(c,col,px-20,y,40,h*v+30,3);caja(c,oscuro(col,.35),px-20,y,40,6,3);caja(c,'#0000001c',px+13,y+6,7,h*v+24,0);if(v>.5)texto(c,n,px,y+22,22,TINTA);
    if(p>.02){const s=n==='1'?Math.abs(Math.sin(T*6))*7:n==='2'?Math.abs(Math.sin(T*4+1))*3:0;c.save();c.translate(px,y-s-(1-Math.min(1,p))*-10);c.scale(.68*p,.68*p);persona(c,{...quien,contento:n!=='3',brazos:n==='1'?[2.8,2.8]:n==='2'?[.4,2+Math.sin(T*9)*.3]:[.2,.2],mira:n==='1'?[0,-.6]:[n==='2'?.9:-.9,-.7]});if(n==='1'){c.translate(0,-70);c.rotate(Math.sin(T*6)*.1);copa(c,.95)}c.restore()}}
  if(b.abre&&T>.6&&Math.random()<.16)papelitosDe(b.cx+azar(-40,40)*U,b.base-(b.hb+120)*U,1,.45);
}
function laIdea(c,b,T,R){ // se prende la lamparita, el lápiz lo escribe y sale volando hecho avión
  const l=R(.07,190,.22),ql=R.q,h=R(.16,190,.3),t=T<.55?0:(T-.55)%3,luz=T>.34?.85+Math.sin(T*20)*.15:0,vuela=(t-1.75)/1.15,esc=tope(t/1.3,0,1);
  saltarin(c,-40,52,l,ql,()=>{c.scale(1.12,1.12);lampara(c,luz*tope(l,0,1),T)});
  if(h<.03)return;
  c.save();c.translate(34,mezcla(30,-18,h));c.scale(h,h);c.rotate(.07+Math.sin(T*3)*.02);
  const nueva=vuela>.12?suave((vuela-.6)/.3):1;if(nueva>.02){c.save();c.scale(nueva,nueva);caja(c,'#0002',-28,-66,60,72,3);caja(c,'#fff',-30,-68,60,72,3);caja(c,'#ff8fb1',-30,-68,60,8,3);if(vuela<0)for(let i=0;i<4;i++){const k=tope(esc*4-i,0,1);if(k>0){const ps=[];for(let j=0;j<=10*k;j++)ps.push([-22+j*4.3,-50+i*13+Math.sin(j*2+i)*2.6]);if(ps.length>1)linea(c,'#5d3aa0',3.4,...ps)}}c.restore()}
  if(vuela<.1&&T>.4){const i=Math.min(3,Math.floor(esc*4)),k=esc*4-i;c.save();c.translate(esc<1?-22+k*43:26,-50+i*13+(esc<1?Math.sin(T*40)*3:-12));c.rotate(.62);poli(c,'#f3c99a',[0,0],[-6,-13],[6,-13]);poli(c,'#3b1f4a',[0,0],[-2.5,-5],[2.5,-5]);caja(c,'#ffc928',-6,-52,12,40,0);caja(c,'#ffde7a',-6,-52,4,40,0);caja(c,'#c9d3df',-6,-58,12,7,0);caja(c,'#ff7a8a',-6,-67,12,10,4);c.restore()}
  c.restore();
  if(vuela>0&&vuela<1){const k=vuela,a=k*5.6-.6,px=34-Math.sin(a)*50*Math.min(1,k*4)+k*30,py=-60-k*95-Math.cos(a)*24;c.save();c.translate(px,py);c.rotate(Math.atan2(-95+Math.sin(a)*134,-Math.cos(a)*280+30));c.globalAlpha=tope((1-k)*6,0,1)*tope(h,0,1);avioncito(c,1.05*Math.min(1,.4+k*5));c.restore()}
}

/* ---------- los botones de los anexos: algo salta por atrás del botón ---------- */
const abanico=(L,s=40)=>(c,b,T,R)=>L.forEach((k,i)=>{const v=R(.02+i*.045,250,.24),m=i-(L.length-1)/2;if(v>.02){c.save();c.translate(m*Math.min(42,b.w/L.length),mezcla(26,-20-(2-Math.abs(m))*4-Math.abs(Math.sin(T*5+i))*5,v));c.rotate(m*.16+Math.sin(T*6+i)*.1);if(typeof k==='string')pintarTextura(c,k,s,/^(z_|jefe_)/.test(k)?-Math.PI/2:0);else k(c,T);c.restore()}});
const cabeza=o=>(c,T)=>{c.translate(0,34);c.scale(.62,.62);persona(c,{contento:true,brazos:[2.4,2.4+Math.sin(T*10)*.4],...o})};
const GENTE=[{ropa:'#ff8a3d'},{ropa:'#4aa8ff',pelo:'#d9962f'},{ropa:'#5be08f',pelo:'#2d2a35'},{ropa:'#f2c94c',pelo:'#c4452f'}];
const BROTES={
  'tab:armas':abanico(['it_katana','it_escopeta','it_granada','it_guitarra']),'tab:powerups':abanico(['it_radar','it_velocidad','it_jetpack']),'tab:enemigos':abanico([cabeza({z:true,ropa:'#c0504d'}),cabeza({z:true,ropa:'#4f86b8',piel:'#b28ad8'}),cabeza({z:true,ropa:'#e0a13d'})]),'tab:jefes':abanico(['jefe_carnicero','jefe_reina','jefe_platillo'],64),
  crear:abanico([cabeza(GENTE[0]),(c,T)=>{c.scale(1.1,1.1);for(let i=0;i<3;i++){c.strokeStyle='#4457d6';c.lineWidth=5;c.lineCap='round';c.globalAlpha=.4+.6*(Math.floor(T*5)%4>=i);c.beginPath();c.arc(0,10,7+i*9,-2.3,-.84);c.stroke()}}]),
  entrar:abanico([cabeza(GENTE[1]),cabeza(GENTE[2]),cabeza(GENTE[3])]),mandar:(c,b,T,R)=>{const v=R(.02,170,.3);if(v>.02){c.translate(Math.sin(T*3)*b.w*.3,mezcla(26,-24,v)+Math.sin(T*6)*6);c.rotate(-.2+Math.cos(T*3)*.2);avioncito(c,v)}},
  volver:abanico([(c,T)=>{const k=Math.sin(T*7)*6;c.translate(k,2);linea(c,TINTA,16,[20,8],[14,-9],[-12,-9]);linea(c,TINTA,8,[-26,-9],[-8,-23],[-8,5],[-26,-9]);linea(c,'#fff',8,[20,8],[14,-9],[-12,-9]);poli(c,'#fff',[-26,-9],[-8,-23],[-8,5])}]),
  'pmapa:barrio':abanico([c=>{c.translate(0,20);casa(c,44,30,'#ffb27a','#7d4bb0')}]),'pmapa:fabrica':abanico([c=>{c.translate(0,18);cajita(c,28)},c=>{c.translate(0,18);cajita(c,28)}]),'pmapa:trinchera':abanico([(c,T)=>{c.scale(.62,.62);const g=Math.cos(T*30)*50;caja(c,'#6f8347',-30,-14,60,30,15);caja(c,'#a8e8ff',8,-9,18,14,7);linea(c,'#6f8347',7,[-28,0],[-54,-8]);linea(c,'#2d3325',5,[-g,-24],[g,-24]);linea(c,'#3f4a2a',4,[0,-14],[0,-24])}]),
  'pmapa:bosque':abanico([(c,T)=>{c.translate(0,22);pino(c,T*2)},(c,T)=>{c.translate(0,22);pino(c,T*2+1)}]),'pmapa:shopping':abanico(['it_banana','it_guitarra']),
  ...Object.fromEntries([1,2,3,4].map(n=>['pcuantos:'+n,abanico(GENTE.slice(0,n).map(cabeza))]))
};
const claveDe=b=>b.id||(b.dataset.map?b.dataset.map:b.dataset.tab?'tab:'+b.dataset.tab:b.dataset.pmapa?'pmapa:'+b.dataset.pmapa:b.dataset.pcuantos?'pcuantos:'+b.dataset.pcuantos:b.type==='submit'?(b.closest('#entrar')?'entrar':'mandar'):'');
const defDe=(k,b)=>CAJAS[k]||(b.dataset.map?{tapa:'suelta',mat:'liso',col:'#2fa36b',son:'lanzar',pinta:mundo}:BROTES[k]&&{brote:true,pinta:BROTES[k]}); // un mapa nuevo sale con una caja lisa

/* ---------- qué botones hay ---------- */
let botones=[];
function juntar(D){
  botones=[...$('ovc').querySelectorAll('button')].map(el=>{
    const k=claveDe(el),def=defDe(k,el);if(!def)return null;
    let b=estado.get(k);if(!b){b=nuevaCaja(k,def);estado.set(k,b)}
    b.el=el;b.trabada=el.disabled&&!def.brote;b.fija=el.getAttribute('aria-pressed')==='true';
    if(el.dataset.map){const id=el.dataset.map,m=D?.mapas.find(m=>m.id===id);b.mapa={id,nombre:MAPAS[id].nombre};b.record=m?m.record:null}
    if(k.startsWith('control')){const [a,...r]=el.textContent.split(': ');b.partes=[a,r.join(': ')];b.teclado=/Teclado/.test(b.partes[1])}
    return b;
  }).filter(Boolean);
  if(activo&&!botones.some(b=>b.clave===activo))activo=null;encima=conFoco=null;
}
function medir(){
  const w=innerWidth,h=innerHeight,u=Math.min(w/1366,h/625),d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(w*h)));
  if(w===W&&h===H&&Math.abs(E-u*d)<1e-4)return;W=w;H=h;U=u;E=u*d;lienzo.width=Math.round(w*d);lienzo.height=Math.round(h*d);
}
function apuntar3(t){ // manda lo último que cambió: el mouse o el foco
  let h=null,f=null;const a=document.activeElement;
  for(const b of botones){if(b.el.matches(':hover'))h=b;if(b.el===a)f=b}
  if(h?.trabada){if(encima!==h.clave&&!reduceMotion)h.vrot+=7;encima=h.clave;h=null;activo=null}
  else if((h?.clave||null)!==encima){encima=h?.clave||null;activo=encima}
  if((f?.clave||null)!==conFoco){const antes=conFoco;conFoco=f?.clave||null;if(conFoco)activo=conFoco;else if(activo===antes&&activo!==encima)activo=null}
  for(const b of botones){
    const si=b.clave===activo&&!b.trabada;
    if(si&&!b.abre){b.abre=true;b.T=0;b.espia=0;b.sono=false;b.vsy-=5.4;b.puf=false;if(!b.def.brote)botones.forEach(o=>{const d=Math.abs(o.cx-b.cx)+Math.abs(o.base-b.base)*1.6;if(o!==b&&!o.def.brote&&d<330*U&&!reduceMotion){o.vy-=230*(1-d/330/U);o.vrot+=Math.sign(o.cx-b.cx)*1.6}})}
    else if(!si&&b.abre){b.abre=false;b.C=0}
  }
}
function sonidos(b){if(b.sono||b.T<.09)return;b.sono=true;const t=performance.now();if(t-sonoA<160)return;sonoA=t;sonar(b.def.brote?'desaparecer':'caja');if(b.def.son&&b.def.son!=='caja')setTimeout(()=>{if(b.abre&&b.el.isConnected)sonar(b.def.son)},140)}

/* ---------- dibujar ---------- */
function ojos(c,b,py,t){
  const a=Math.atan2(raton.y-(b.base-b.hb*U),raton.x-b.cx),mx=Math.cos(a),my=Math.sin(a)*.6,cierra=(t*.37+b.fase)%1>.955?.12:1;
  for(const s of [-1,1]){c.save();c.translate(s*11,py);c.scale(1,cierra);c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,9,10,0,0,7);c.fill();bola(c,'#2a1a30',mx*4,my*4.5,4.4);bola(c,'#fff',mx*4-1.5,my*4.5-1.8,1.4);c.restore()}
}
function dibujarCaja(c,b,dt,t){
  const w=b.w,hb=b.hb,d=b.def,R=resortes(b,dt),tiembla=b.tiembla>t?Math.sin(t*70)*.028:0,sx=1/Math.sqrt(b.sy);
  preparar(b);
  c.save();c.translate(b.cx,b.base);c.scale(U,U);
  c.fillStyle='#2a10333a';c.beginPath();c.ellipse(0,1,w*.54*sx*tope(1+b.y/600,.2,1),9*tope(1+b.y/500,.2,1),0,0,7);c.fill();
  c.translate(0,b.y);
  const cuerpo=()=>{c.save();c.rotate(b.rot+tiembla);c.scale(sx,b.sy)},abierta=b.abre||hayAlgo(b)||b.tapas.some(L=>L.y<-20||Math.abs(L.x)>6);
  const tapaSuelta=L=>{const e=b.esp*(1-suave(-L.y/40));c.save();c.translate((L.x0||0)+L.x,-hb+L.y-33*e);c.rotate(L.r-.07*e*L.dir);c.drawImage(L.img,-L.w/2-8,-80,L.img.w,L.img.h);c.restore()};
  // atrás: el hueco, y las tapas que ya cayeron
  cuerpo();
  if(d.tapa==='suelta')for(const L of b.tapas)if(L.ab&&L.vy>-120)tapaSuelta(L);
  if(d.tapa==='bisagra'&&b.fi>1.2){c.save();c.translate(0,-hb);tapaBisagra(c,w,d,b.fi);c.restore()}
  poli(c,'#241130',[-w/2,-hb+3],[w/2,-hb+3],[w*.45,-hb-HONDO],[-w*.45,-hb-HONDO]);
  if(d.tapa==='solapas'){c.save();c.translate(0,-hb);if(b.al[0]>1.3)solapa(c,w,d.col,b.al[0],1);if(b.al[1]>1.3)solapa(c,w,d.col,b.al[1],-1);c.restore()}
  if(b.esp>.25&&!b.abre)ojos(c,b,-hb-7+(1-tope(b.esp,0,1))*12,t+b.fase);
  c.restore();
  if(b.abre||hayAlgo(b)){c.save();c.translate(0,-hb*b.sy);d.pinta(c,b,b.T,R);c.restore()}
  // adelante: el frente y las tapas cerradas o saliendo
  cuerpo();c.drawImage(b.frente,-w/2-2,-hb-2,b.frente.w,b.frente.h);
  if(abierta)caja(c,oscuro(d.mat==='consola'?'#3c4157':d.mat==='mitades'?'#7f97b8':d.col,.3),-w/2,-hb-1,w,4,1);
  if(d.tapa==='suelta')for(const L of b.tapas)if(!(L.ab&&L.vy>-120))tapaSuelta(L);
  if(d.tapa==='bisagra'&&b.fi<=1.2){c.save();c.translate(0,-hb);tapaBisagra(c,w,b.trabada?{...d,col:'#7b8790'}:d,b.fi+Math.max(0,b.esp)*.42);c.restore()}
  if(d.tapa==='solapas'){const e=Math.max(0,b.esp)*.5;c.save();c.translate(0,-hb);if(b.al[0]<=1.3)solapa(c,w,b.trabada?'#a2a096':d.col,b.al[0]+e,1);if(b.al[1]<=1.3)solapa(c,w,b.trabada?'#a2a096':d.col,b.al[1]+e,-1);c.restore()}
  if(b.trabada)candado(c,w,hb,b);
  if(b.fija){c.save();c.translate(w/2-6,-hb+22);c.scale(1+Math.sin(t*3)*.05,1+Math.sin(t*3)*.05);bola(c,'#fff',0,0,17);bola(c,'#2fbf5f',0,0,14);linea(c,'#fff',5,[-6,0],[-1,6],[7,-6]);c.restore()}
  c.restore();c.restore();
}
function candado(c,w,h,b){ // la cadena abraza la juntura de la tapa, así no tapa el nombre
  c.lineCap='round';const k=b.mapa?1:.8,y=-h+(b.mapa?8:-7);for(const [col,g] of [['#3d4757',9],['#dbe3ec',5]]){c.strokeStyle=col;c.lineWidth=g*k;c.setLineDash([3,12*k]);c.beginPath();c.moveTo(-w/2-5,y-4);c.quadraticCurveTo(0,y+9,w/2+5,y-4);c.stroke()}c.setLineDash([]);
  c.save();c.translate(0,y);c.scale(k*1.15,k*1.15);c.rotate(b.rot*3);c.strokeStyle='#dbe3ec';c.lineWidth=6;c.beginPath();c.arc(0,-9,9,Math.PI,0);c.stroke();caja(c,'#ffc928',-15,-9,30,24,5);caja(c,'#ffe27a',-15,-9,30,5,3);bola(c,TINTA,0,2,4);caja(c,TINTA,-1.7,2,3.4,8,1);c.restore();
}
function dibujarBrote(c,b,dt){const R=resortes(b,dt);if(!b.abre&&!hayAlgo(b))return;const r=b.r;c.save();c.beginPath();c.rect(r.left-120*U,r.top-150*U,r.width+240*U,151*U);c.clip();c.translate(b.cx,r.top);c.scale(U,U);b.def.pinta(c,b,b.T,R);c.restore()}

/* ---------- el título: cada letra salta sola, y todas miran al mouse ---------- */
const TITULO=['CAJAS','ALEATORIAS'].flatMap((p,f)=>[...p].map((l,i)=>({l,f,i,n:p.length,y:0,v:0,r:0,vr:0,espera:.05*(i+f*4)})));
function titulo(c,dt,t){
  const el=document.querySelector('.cjLogo');if(!el)return;const r=el.getBoundingClientRect(),k=Math.min(r.height/(142*U),r.width/(390*U),1.5),cols=['#fff4dc','#ffd23f'];
  c.save();c.translate(r.left+r.width/2,r.top+r.height/2);c.scale(U*k,U*k);
  for(const L of TITULO){
    const n=L.f?50:76,img=hojaLetra(L.l,n,cols[L.f]),paso=L.f?36.5:58,px=(L.i-(L.n-1)/2)*paso,py=L.f?42:-28;
    if(!reduceMotion){
      if(L.espera>0){L.espera-=dt;if(L.espera<=0){L.y=-260;L.v=0}else if(!yaEntro)continue}
      L.v+=(-L.y*240-L.v*8.5)*dt;L.y+=L.v*dt;L.vr+=(-L.r*190-L.vr*7)*dt;L.r+=L.vr*dt;
      const dx=raton.x-(r.left+r.width/2+px*U*k),dy=raton.y-(r.top+r.height/2+py*U*k);if(Math.abs(dx)<24*U*k&&Math.abs(dy)<34*U*k&&L.y>-6&&L.v>-60){L.v-=330;L.vr+=azar(-5,5)}
    }
    const e=tope(1-L.v*.0006,.8,1.25);c.save();c.translate(px,py+L.y+Math.sin(t*2+L.i*.6+L.f)*1.5+n*.4);c.rotate(L.r+((L.i*7+L.f)%3-1)*.05);c.scale(1/e,e);c.drawImage(img,-img.w/2,-img.h+n*.32,img.w,img.h);c.restore();
  }
  c.restore();yaEntro=true;
}
const hojasLetra=new Map();
function hojaLetra(l,n,col){const k=[l,n,col,E,letras].join();let h=hojasLetra.get(k);if(!h){if(hojasLetra.size>80)hojasLetra.clear();h=hoja(n*1.2,n*1.5,q=>{q.translate(n*.6,n*.7);q.lineJoin='round';q.font=FUENTE(n);q.textAlign='center';q.textBaseline='middle';q.lineWidth=n*.2;q.strokeStyle=TINTA;for(let i=8;i>=0;i-=2)q.strokeText(l,0,i);q.fillStyle='#ff5a4e';q.fillText(l,0,4);q.fillStyle=col;q.fillText(l,0,0)});hojasLetra.set(k,h)}return h}

/* ---------- un zombie que ronda por atrás de las cajas y se tira encima de la que se abre ---------- */
const acecha={x:300,v:42,pausa:0,s:0,vs:0};
function pasear(c,dt,t){
  const fila=botones.filter(b=>b.mapa);if(!fila.length||pantalla!=='menu')return;const Z=acecha,ab=fila.find(b=>b.abre),base=fila[0].base-34*U,px=Z.x*U;
  if(!reduceMotion){
    const cerca=ab&&Math.abs(ab.cx-px)<190*U;if(cerca&&!Z.salta){Z.salta=true;Z.vs=-420;Z.v=(px<ab.cx?1:-1)*150}if(!cerca&&Z.salta){Z.salta=false;Z.v=Math.sign(Z.v)*42}
    Z.pausa-=dt;if(Z.pausa<-5&&!Z.salta)Z.pausa=azar(1,2.4);const anda=Z.pausa<=0||Z.salta;if(anda)Z.x+=Z.v*dt;if(Z.x>W/U+90)Z.v=-Math.abs(Z.v);if(Z.x<-90)Z.v=Math.abs(Z.v);
    Z.vs+=1500*dt;Z.s=Math.min(0,Z.s+Z.vs*dt);if(Z.s===0)Z.vs=0;Z.anda=anda;
  }
  c.save();c.translate(px,base+Z.s*U);c.scale(U*2.9,U*2.9);const a=Math.atan2(raton.y-base+130*U,raton.x-px);persona(c,{z:true,ropa:'#8d6bb5',paso:Z.anda&&!reduceMotion?t*(Z.salta?22:7):0,susto:Z.salta,brazos:Z.salta?[2.6,2.6]:[.5+Math.sin(t*3)*.2,1.4],mira:Z.salta?[Math.sign(Z.v),0]:[Math.cos(a),Math.sin(a)*.6]});c.restore();
}

/* ---------- los anexos: salen de una caja gigante, con algo en un resorte a cada lado ---------- */
const costado={abre:true,T:0,res:[]};
const LADOS={
  ayuda:[(c,T)=>{c.rotate(Math.sin(T*3)*.05);c.save();c.translate(20,-34);c.rotate(-1.2+Math.sin(T*4)*.5);c.scale(1.2,1.2);pintarTextura(c,'katana_mano',100);c.restore();persona(c,{contento:true,brazos:[2.4+Math.sin(T*8)*.3,1.5],mira:[1,0]})},(c,T)=>persona(c,{z:true,ropa:'#c0504d',brazos:[2.3+Math.sin(T*6)*.5,2.3-Math.sin(T*6)*.5],mira:[-1,Math.sin(T*2)]})],
  puntajes:[(c,T)=>{c.rotate(Math.sin(T*3)*.09);copa(c,1.7)},(c,T)=>{persona(c,{contento:true,brazos:[2.8,2.8+Math.sin(T*9)*.2],mira:[-1,0]});c.translate(0,-72);poli(c,'#ffc928',[-16,0],[16,0],[18,-20],[8,-9],[0,-23],[-8,-9],[-18,-20])}],
  sugerencias:[(c,T)=>{c.scale(1.5,1.5);lampara(c,.8+Math.sin(T*14)*.2,T)},(c,T)=>persona(c,{ropa:'#a677e8',contento:true,brazos:[2.2+Math.sin(T*7)*.4,.5],mira:[-1,0]})],
  red:[(c,T)=>{c.scale(1.35,1.35);pc(c,'#ff8a3d',T,{mira:[1,0]})},(c,T)=>{c.scale(1.35,1.35);pc(c,'#4aa8ff',T+1,{pelo:'#d9962f',mira:[-1,0]})}],
  sala:[(c,T)=>persona(c,{contento:true,brazos:[.4,2.5+Math.sin(T*9)*.4],mira:[1,0]}),(c,T)=>persona(c,{z:true,ropa:'#4f86b8',brazos:[1.5,1.5],mira:[-1,Math.sin(T*3)*.5]})]
};
function anexos(c,dt,t){
  const L=LADOS[pantalla],o=$('ovc').getBoundingClientRect();if(!L)return;costado.T+=dt;const R=resortes(costado,dt),T=reduceMotion?1.2:costado.T,base=H-74*U,mx=108*U;
  c.save();c.beginPath();c.rect(0,0,W,base+1);c.clip();
  L.forEach((fn,i)=>{const v=R(.22+i*.12,120,.2),q=R.q,meneo=reduceMotion?0:Math.sin(T*2.4+i*2)*.05,X=i?Math.min(W-58*U,o.right+mx*.95):Math.max(58*U,o.left-mx*.95);c.save();c.translate(X,base);c.scale(U*1.35,U*1.35);saltarin(c,0,62+i*46+(reduceMotion?0:Math.sin(T*2.4+i*2)*6),v*(1+meneo),q,()=>fn(c,T));c.restore()});c.restore();
  if(pantalla==='red')redEsperando(c,o,t);
  if(pantalla==='sala')document.querySelectorAll('#ovc .lugares span').forEach((s,i)=>{const r=s.getBoundingClientRect(),v=R(.3+i*.1,190,.24),q=R.q,libre=s.classList.contains('libre');if(v<.03)return;c.save();c.beginPath();c.rect(r.left-40*U,r.top-130*U,r.width+80*U,131*U);c.clip();c.translate(r.left+r.width/2,r.top);c.scale(U,U);
    if(libre){c.translate(0,14-6*v+(reduceMotion?0:Math.sin(t*3+i)*1.5));c.rotate(reduceMotion?0:Math.sin(t*2+i*2)*.05);c.globalAlpha=.55;cajita(c,34*v)}else saltarin(c,0,12,v,q,()=>{c.scale(.72,.72);persona(c,{...GENTE[i%4],contento:true,brazos:[.4,2.5+Math.sin(t*9+i)*.4]})});c.restore()});
}
function redEsperando(c,o,t){ // "Creando la sala…": no hay botones, así que una caja salta mientras tanto
  if($('ovc').querySelector('button'))return;const k=reduceMotion?.2:t*1.6%1,y=Math.sin(k*Math.PI)*70,e=k<.12||k>.9?.84:1.06;
  c.save();c.translate(o.left+o.width/2,o.top+o.height*.62);c.scale(U*2,U*2);c.fillStyle='#0002';c.beginPath();c.ellipse(0,2,24-y*.12,5,0,0,7);c.fill();c.translate(0,-y);c.rotate(Math.sin(k*Math.PI)*.2);c.scale(1/e,e);cajita(c,42);c.restore();
}

/* ---------- cada cuadro ---------- */
function cuadro(dt,t){
  medir();const c=x;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,lienzo.width,lienzo.height);
  if(!Object.hasOwn(LADOS,pantalla)&&pantalla!=='menu')return;
  c.scale(lienzo.width/W,lienzo.height/H);
  botones=botones.filter(b=>b.el.isConnected);
  for(const b of botones){const r=b.r=b.el.getBoundingClientRect();b.cx=r.left+r.width/2;b.base=r.bottom;b.w=r.width/U;b.h=r.height/U;b.hb=b.def.brote?0:altoCuerpo(b.def,b.h)}
  apuntar3(t);
  if(t>proximo&&!reduceMotion){ // cada tanto una hace algo sola
    proximo=t+azar(.5,1.3);const L=botones.filter(b=>!b.abre&&!b.trabada&&!b.def.brote&&!hayAlgo(b)&&b.espia<t);
    if(L.length){const b=uno(L),q=Math.random();if(q<.5)b.espia=t+azar(1.1,2.2);else if(q<.78){b.tiembla=t+.45;b.vsy-=1.2}else{b.vsy-=3.4;setTimeout(()=>{b.vy=-430;b.vrot+=azar(-1.6,1.6)},90)}}
    if(Math.random()<.5){const L=uno(TITULO);if(L.y>-3){L.v=-260;L.vr=azar(-4,4)}}
  }
  if(pantalla==='menu'){titulo(c,dt,t);pasear(c,dt,t)}else anexos(c,dt,t);
  for(const b of botones){if(b.abre){b.T=reduceMotion?1.35:b.T+dt;sonidos(b);if(!b.puf&&b.T>.1&&!b.def.brote){b.puf=true;papelitosDe(b.cx,b.base-b.hb*U,14,.62)}}else b.C+=dt;if(!b.def.brote)moverCaja(b,dt,t)}
  const orden=b=>b.abre?2:hayAlgo(b)?1:0;
  for(const b of [...botones].sort((a,b)=>orden(a)-orden(b)))if(b.def.brote)dibujarBrote(c,b,dt);else dibujarCaja(c,b,dt,t);
  for(const p of polvo){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-4*dt;p.v-=dt*2.6;c.globalAlpha=Math.max(0,p.v)*.55;bola(c,'#fff7e6',p.x,p.y,p.r*(1.6-p.v*.6))}c.globalAlpha=1;
  for(const p of papelitos){p.v-=dt;p.vy+=1150*U*dt;p.vx*=1-1.6*dt;if(p.vy>210*U)p.vy=210*U;p.x+=(p.vx+Math.sin(t*6+p.f)*40*U)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;c.save();c.globalAlpha=tope(p.v*3,0,1);c.translate(p.x,p.y);c.rotate(p.r);c.scale(1,Math.cos(t*9+p.f));c.fillStyle=p.col;c.fillRect(-p.w/2,-p.h/2,p.w,p.h);c.restore()}
  for(const L of [polvo,papelitos])for(let i=L.length;i--;)if(L[i].v<=0)L.splice(i,1);
}

/* ---------- apretar ---------- */
addEventListener('pointermove',e=>{raton.x=e.clientX;raton.y=e.clientY},{passive:true});
$('ovc').addEventListener('pointerdown',e=>{const b=deBoton(e.target);if(b&&!b.trabada)b.vsy-=4},true);
const deBoton=el=>{const q=el.closest?.('button');return q&&botones.find(b=>b.el===q)};
$('ovc').addEventListener('click',e=>{ // antes que el clic del juego, así el telón ya está puesto cuando arranca la partida
  const b=deBoton(e.target);if(!b||b.trabada||b.el.disabled)return;
  if(b.mapa){telon(b.def);return}
  if(b.def.brote)return;
  b.vsy-=6;b.vy=-520;b.vrot+=azar(-2.5,2.5);papelitosDe(b.cx,b.base-b.hb*U,70,1.15);for(const s of b.res)s.q+=7;if(!reduceMotion)for(const L of TITULO){L.v-=azar(120,360);L.vr+=azar(-4,4)}
  sonar(b.clave.startsWith('j')||b.clave.startsWith('control')?'powerup':'lanzar');
},true);
function telon(d){ // las dos hojas de la caja se abren sobre la partida, que ya empezó
  const n=document.createElement('div');n.id='cjTelon';n.style.setProperty('--col',d.col);n.innerHTML='<i></i><i></i>';document.body.append(n);const op={duration:reduceMotion?250:420,easing:'cubic-bezier(.45,0,.75,.5)',fill:'forwards'};
  setTimeout(()=>[...n.children].forEach((h,i)=>{const s=i?1:-1,a=h.animate(reduceMotion?[{opacity:1},{opacity:0}]:[{transform:'none'},{transform:`translateX(${s*2}%) rotate(${s*-.6}deg)`,offset:.16},{transform:`translateX(${s*108}%) rotate(${s*9}deg)`}],op);a.onfinish=a.oncancel=()=>n.remove()}),0); // armar el mapa traba un instante la página: recién después se empieza a abrir
}

/* ---------- el diseño ---------- */
$('ovf').innerHTML='<div id="cjRayos"></div><div id="cjCajon"><i></i><i></i><b></b><u></u></div>';
lienzo=document.createElement('canvas');lienzo.id='cjLienzo';lienzo.setAttribute('aria-hidden','true');$('ovf').append(lienzo);x=lienzo.getContext('2d');
cadaCuadro(lienzo,cuadro);
registrarMenu({
  html(d){
    const tec=(t,...k)=>`<span>${k.map(k=>`<kbd>${k}</kbd>`).join('')} ${t}</span>`;
    return`<h2 class="cjOculto">Cajas Aleatorias</h2><div class="cjLogo"></div>
    ${d.dos?`<p class="cjNota">${d.falta?'<b>Falta un joystick:</b> conectalo y apretale cualquier botón para que aparezca.':'Tocá un control para cambiarlo.'}</p>`:''}
    <div class="cjEstante">
      <div id="jugadores">
        <button id="j1" aria-pressed="${!d.dos}">1 jugador</button><button id="j2" aria-pressed="${d.dos}">2 en esta PC</button><button id="enred"${d.falta?' disabled':''}>Jugar en red</button>
        ${d.dos?`<div class="cjControles">${d.controles.map(c=>`<button id="control${c.n}"${c.falta?' disabled':''}>${c.texto}</button>`).join('')}</div>`
        :`<div class="cjTeclas${d.hayMando?' mando':''}">${tec('moverse','W','A','S','D')}${tec('apuntar','Mouse')}${tec('usar','Clic')}${tec('abrir caja','E')}${tec('lanzar','F')}${tec('elegir','1…0')}${tec('pausa','P')}${d.hayMando?'':tec('ayuda','H')}${d.hayMando?`<em><b>Joystick:</b> palancas moverse y apuntar, <kbd>RT</kbd> usar, <kbd>LT</kbd> lanzar, <kbd>A</kbd> caja, <kbd>LB</kbd><kbd>RB</kbd> elegir, <kbd>Start</kbd> pausa</em>`:''}</div>`}
      </div>
      <div class="cjOtras"><button id="ayuda">Ayuda</button>${d.nube?'<button id="puntajes">Puntajes</button><button id="sugerir">Sugerencias</button>':''}</div>
    </div>
    <div class="cjMapas">${d.mapas.map(m=>`<button data-map="${m.id}"${d.falta?' disabled':''} title="${m.desc}"><span>${m.nombre}</span> <small>Récord: ${m.record}</small></button>`).join('')}</div>`;
  },
  alMontar(raiz,d){
    const entra=pantalla!=='menu';pantalla='menu';costado.res=[];juntar(d);
    if(entra&&!reduceMotion)botones.forEach((b,i)=>{b.y=yaEntro?-50-i*7:-720-i*46;b.vy=0;b.vrot=azar(-2,2)});
  },
  alMostrar(nombre,raiz){
    const otra=nombre!==pantalla;pantalla=nombre;if(!Object.hasOwn(LADOS,nombre)){botones=[];return}
    juntar();
    if(otra){costado.T=0;costado.res=[];if(!reduceMotion){raiz.animate([{transform:'translate(-50%,100%)'},{transform:'translate(-50%,-3.5%)',offset:.55},{transform:'translate(-50%,1.2%)',offset:.8},{transform:'translate(-50%,0)'}],{duration:520,easing:'ease-out'});papelitosDe(innerWidth/2-300*U,innerHeight-80*U,26,1);papelitosDe(innerWidth/2+300*U,innerHeight-80*U,26,1)}}
    if(nombre==='sugerencias'&&!$('texto')){papelitosDe(innerWidth/2,innerHeight*.6,90,1.2);sonar('powerup')}
    if(!reduceMotion)raiz.querySelectorAll('.card').forEach((el,i)=>{if(i<15)el.animate([{transform:'translateY(40px) scale(.8)',opacity:0},{transform:'translateY(-6px) scale(1.03)',opacity:1,offset:.6},{transform:'none'}],{duration:380,delay:i*26,fill:'backwards',easing:'ease-out'})});
  }
});
})();
