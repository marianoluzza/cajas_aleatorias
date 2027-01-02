// Diseño 4 del menú: Figuritas. Un álbum abierto: cada botón es una figurita pegada en su casillero. Al apuntarla se despega y el dibujo
// se vuelve una escenita de lo que hace ese botón. Todo se dibuja con código: los personajes (muneco), las cosas y las escenas (ESCENAS).
(()=>{
const PI=Math.PI,TINTA='#1d1b4c',ALTO=200; // las escenas se dibujan en 200 de alto y el ancho que haya
const lim=x=>x<0?0:x>1?1:x,tr=(t,a,b)=>lim((t-a)/(b-a)),mez=(a,b,k)=>a+(b-a)*k;
const suave=x=>x*x*(3-2*x),sale=x=>1-(1-x)**3,rebota=x=>1+2.7*(x-1)**3+1.7*(x-1)**2,arco=x=>Math.sin(lim(x)*PI),sen=Math.sin;
const LETRA=px=>`400 ${px}px Chango,Bungee,"Arial Black",sans-serif`;

{ // las tipografías, sin frenar la página (sin internet quedan las de reserva)
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Chango&family=Fredoka:wght@500;600;700&display=swap';document.head.appendChild(l);
}

/* ---------- pincel ---------- */
// borde: cuando está puesto, todo se pinta como silueta. Así sale el filo blanco de las figuritas recortadas
let borde=null,esc=1;
function pinta(c,col,lw=2.6){
  c.lineJoin='round';
  if(borde){c.lineWidth=borde.g*2/esc;c.strokeStyle=c.fillStyle=borde.col;c.stroke();c.fill();return}
  c.fillStyle=col;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=TINTA;c.stroke()}
}
function palo(c,x0,y0,cx,cy,x1,y1,w,col){ // brazo, pierna o caño: una línea gorda con contorno
  c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);
  if(borde){c.lineWidth=w+5+borde.g*2/esc;c.strokeStyle=borde.col;c.stroke();return}
  c.lineWidth=w+5;c.strokeStyle=TINTA;c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke();
}
function raya(c,w,col,...p){if(borde)return;c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
const oval=(c,x,y,rx,ry=rx,rot=0)=>{c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,7)};
const caja_=(c,x,y,w,h,r=4)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const poli=(c,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const lleno=(c,col)=>{if(!borde){c.fillStyle=col;c.fill()}};
function recorte(c,fn,g=4.5){borde={g:g+1.3,col:'#9aa6c4'};fn();borde={g,col:'#fff'};fn();borde=null;fn()}
function silueta(c,fn,col){borde={g:1,col};fn();borde=null}
function en(c,x,y,s,rot,fn){const a=esc;c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);esc=a*s;fn();esc=a;c.restore()}
function letra(c,t,x,y,px,col='#fff',rot=0,filo=TINTA){
  c.save();c.translate(x,y);c.rotate(rot);c.font=LETRA(px);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  if(filo){c.lineWidth=px*.26;c.strokeStyle=filo;c.strokeText(t,0,0)}c.fillStyle=col;c.fillText(t,0,0);c.restore();
}
function golpe(c,x,y,r,k,col='#ffe14d'){ // estallido que crece y se va
  if(k<=0||k>=1)return;const R=r*rebota(lim(k*2.4)),a=k>.6?1-(k-.6)/.4:1;
  c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(k*.5);
  for(const [q,co] of [[1,'#fff'],[.72,col]]){c.beginPath();for(let i=0;i<20;i++){const a=i/20*2*PI,d=R*q*(i%2?.55:1);c.lineTo(Math.cos(a)*d,sen(a)*d)}c.closePath();c.fillStyle=co;c.fill();if(q===1){c.lineWidth=2.4;c.strokeStyle=TINTA;c.stroke()}}
  c.restore();
}
function polvo(c,x,y,r,k){ // nubecita de tierra
  if(k<=0||k>=1)return;c.save();c.globalAlpha=1-k;
  for(const [dx,dy,q] of [[-.8,0,.6],[0,-.35,.8],[.8,0,.55]]){oval(c,x+dx*r*(1+k),y+dy*r-k*r*.5,r*q*(.5+k*.7));lleno(c,'#fff')}c.restore();
}
function mareo(c,x,y,r,T){for(let i=0;i<3;i++){const a=T*6+i*2.1;estrella(c,x+Math.cos(a)*r,y+sen(a)*r*.32,5.5,'#ffe14d');c.lineWidth=1.6;c.strokeStyle=TINTA;c.stroke()}}
function rayos(c,x,y,R,n,col,giro=0){c.fillStyle=col;for(let i=0;i<n;i++){const a=giro+i/n*2*PI,b=a+PI/n;poli(c,x,y,x+Math.cos(a)*R,y+sen(a)*R,x+Math.cos(b)*R,y+sen(b)*R);c.fill()}}

/* ---------- personajes: de frente o tres cuartos, con los colores del juego ---------- */
// Los jugadores son gente grande: cabeza chica, espalda ancha, mandíbula y barba
const GENTE=[{remera:'#1f6feb',piel:'#f1bd84',pelo:'#5b3218',corte:'pinchos',barba:.5},{remera:'#ff3d8b',piel:'#c98a5b',pelo:'#2b2140',corte:'cola'},{remera:'#22b573',piel:'#ffdcb8',pelo:'#e0652a',corte:'rulos',barba:1},{remera:'#ffb703',piel:'#96603c',pelo:'#e63946',corte:'gorra',barba:.45}];
const ZOMBIS={comun:{piel:'#8fc97a',som:'#6fa95c',remera:'#7a5fa8',pelo:'#3b3558'},corredor:{piel:'#bfe06a',som:'#98b94a',remera:'#e0483e',pelo:'#6b4a2a'},evolucionado:{piel:'#b79af0',som:'#9478d0',remera:'#4b378a',pelo:'#e79ad8'},swat:{piel:'#8fc97a',som:'#6fa95c',remera:'#33508f',pelo:'#22335f'},grandote:{piel:'#6fae58',som:'#548a42',remera:'#ff8a3d',pelo:'#2f3a26'}};
// o: x,y (los pies), s, dir (-1 = mira para el otro lado), incl, est (1 = normal, menos = aplastado), mira (-1 a 1, tres cuartos), ojos [x,y],
//    cara, bi y bd (dónde va cada mano), paso (corriendo) o pies, quien o z (cuál es), llevaI/lleva (dibujo en la mano), T (reloj)
function muneco(c,o){
  const {x=0,y=0,s=1,dir=1,incl=0,est=1,mira=.3,z,paso,T=0}=o,de=esc,C=z?ZOMBIS[z]:GENTE[o.quien||0],gordo=z==='grandote'?1.3:1,HX=z?12*gordo:16,HY=z?-39:-55,cad=z?-22:-31;
  c.save();c.translate(x,y);c.rotate(incl);c.scale(s*dir*(2-est),s*est);esc=de*s;
  const P=paso==null?o.pies||[[-9,0],[9,0]]:[[-4+sen(paso)*15,-Math.max(0,Math.cos(paso))*10],[4-sen(paso)*15,-Math.max(0,-Math.cos(paso))*10]];
  const sube=paso==null?0:Math.abs(Math.cos(paso))*3,n=sen(T*2.3)*.7;
  const zapa=([px,py])=>{caja_(c,px-7,py-9,18,10,5);pinta(c,z?'#6b5b4b':'#4a3226');raya(c,2.6,z?'#fff':'#1c1420',px-5,py-1.6,px+9,py-1.6)};
  for(const [i,p] of P.entries())palo(c,i?7*gordo:-7*gordo,cad-sube,(p[0]+(i?7:-7))/2+3,cad/2-1+p[1]*.5,p[0],p[1]-6,8.5,z?'#5d5a78':'#39457e');
  P.forEach(zapa);
  c.translate(0,-sube);
  const mano=(hx,hy,hom,lleva)=>{
    const mx=(hom+hx)/2+(hom<0?-5:5)*(hy>-42?1:.3),my=(HY+hy)/2+3;
    palo(c,hom,HY,mx,my,hx,hy,z?7.5:9,C.piel);
    if(!borde){c.lineCap='butt';c.lineWidth=z?11:12.5;c.strokeStyle=C.remera;c.beginPath();c.moveTo(hom,HY);c.lineTo(mez(hom,mx,z?.62:.5),mez(HY,my,z?.62:.5));c.stroke()}
    if(lleva)en(c,hx,hy,1,0,()=>lleva(c));
    oval(c,hx,hy,6,5.6);pinta(c,C.piel,2.4);
  };
  const BI=o.bi||(z?[-24,-40+n*2]:[-23,-26+n]),BD=o.bd||(z?[27,-43-n*2]:[23,-26+n]);
  if(!z)palo(c,0,-58,mira,-61,mira*2,-66,9,C.piel); // cuello
  if(!o.adelanteI)mano(...BI,-HX,o.llevaI);
  if(!o.adelante)mano(...BD,HX,o.lleva);
  // el cuerpo
  c.beginPath();
  if(z){c.moveTo(-14*gordo,-43);c.quadraticCurveTo(0,-49,14*gordo,-43);c.lineTo(15*gordo,-20);for(let i=0;i<=5;i++)c.lineTo((15-i*6)*gordo,i%2?-14:-20)}
  else{c.moveTo(-8,-61);c.quadraticCurveTo(0,-58,8,-61);c.quadraticCurveTo(20,-60,20,-51);c.quadraticCurveTo(17,-40,13,-28);c.lineTo(-13,-28);c.quadraticCurveTo(-17,-40,-20,-51);c.quadraticCurveTo(-20,-60,-8,-61)}
  c.closePath();pinta(c,C.remera);
  if(!borde){
    if(z){c.lineWidth=2;c.strokeStyle='#ffffff55';c.beginPath();c.moveTo(-9,-34);c.lineTo(8,-32);c.moveTo(-8,-27);c.lineTo(10,-25);c.stroke()}
    else{c.fillStyle='#3a2a22';c.fillRect(-13,-32,26,5);c.fillStyle='#ffd23f';c.fillRect(-3.5+mira*3,-32.5,7,6);oval(c,mira*4,-46,7);lleno(c,'#ffd23f');c.fillStyle=TINTA;c.font=LETRA(10);c.textAlign='center';c.textBaseline='middle';c.save();c.translate(mira*4,-45.5);c.scale(dir,1);c.fillText('?',0,0);c.restore()}
  }
  cabeza(c,o,C,n);
  if(o.adelanteI)mano(...BI,-HX,o.llevaI);
  if(o.adelante)mano(...BD,HX,o.lleva);
  esc=de;c.restore();
}
function cabeza(c,o,C,n){
  const {mira=.3,z,cara='feliz',T=0,ojos=[mira*.8,0]}=o,mx=mira*7,cy=(z?-69:-80)+n*.6,de=esc;
  c.save();c.translate(mira*2,cy);c.rotate(o.gira||0);if(!z){c.scale(.76,.76);esc*=.76}
  const pincho=[-27,3,-33,-12,-22,-13,-22,-27,-9,-21,-1,-34,7,-22,21,-29,20,-15,32,-13,26,3];
  if(!z&&C.corte==='cola'){oval(c,-28,-12+sen(T*5)*3,11,16,.7+sen(T*5)*.2);pinta(c,C.pelo)}
  if(!z&&C.corte==='rulos')for(const [a,b,r] of [[-24,-2,11],[-21,-17,12],[-6,-25,13],[11,-23,13],[23,-12,12],[25,2,9]]){oval(c,a,b,r);pinta(c,C.pelo)}
  if(!z)for(const l of [-1,1]){oval(c,l*25+mx*-.3,3,6,7);pinta(c,C.piel,2.4)}
  else for(const l of [-1,1]){poli(c,l*22,-6,l*34,-9,l*30,6,l*21,8);pinta(c,C.piel,2.4)}
  // la cara
  if(z){c.beginPath();c.moveTo(-23,-12);c.quadraticCurveTo(-22,-26,0,-26);c.quadraticCurveTo(23,-26,24,-12);c.lineTo(23,10);c.quadraticCurveTo(20,24,2,24);c.quadraticCurveTo(-20,24,-23,10);c.closePath()}
  else{c.beginPath();c.moveTo(-25,-10);c.quadraticCurveTo(-24,-26,0,-26);c.quadraticCurveTo(24,-26,25,-10);c.lineTo(24,9);c.lineTo(mx*.6+12,25);c.quadraticCurveTo(mx*.6,28,mx*.6-12,25);c.lineTo(-24,9);c.closePath()}
  pinta(c,C.piel,z?2.6:3.2);
  if(C.barba&&!borde){c.save();c.clip();c.globalAlpha=C.barba;c.beginPath();c.moveTo(-26,-2);c.lineTo(-19,3);c.quadraticCurveTo(-16,10,mx-9,9);c.quadraticCurveTo(mx,5.5,mx+9,9);c.quadraticCurveTo(17,10,20,3);c.lineTo(26,-2);c.lineTo(26,30);c.lineTo(-26,30);c.closePath();c.fillStyle=C.corte==='gorra'?'#3a2417':C.pelo;c.fill();c.restore()}
  if(z==='evolucionado'){oval(c,0,-21,24,14);pinta(c,C.pelo);raya(c,2,'#b85fa6',-14,-24,-7,-19,-2,-26,4,-20,11,-26,15,-19)}
  else if(z==='swat'){c.beginPath();c.moveTo(-27,-7);c.quadraticCurveTo(-27,-33,0,-33);c.quadraticCurveTo(27,-33,28,-7);c.closePath();pinta(c,C.pelo);if(!borde){c.fillStyle='#fff';c.font=LETRA(8.6);c.textAlign='center';c.textBaseline='middle';c.save();c.translate(0,-17);c.scale(o.dir||1,1);c.fillText('SWAT',0,0);c.restore()}}
  else if(z){for(const [a,b,r] of [[-9,-36,-.4],[-1,-40,0],[8,-35,.5]])palo(c,a*.6,-24,a*.8,-30,a+r*6,b+sen(T*4+a)*1.2,2.4,C.pelo);if(z==='corredor'){c.beginPath();c.rect(-24,-19,48,8);pinta(c,'#fff',2.2)}}
  if(!z&&C.corte!=='rulos'){
    if(C.corte==='pinchos')poli(c,...pincho,20,-6,13+mx*.4,-9,8+mx*.5,-3,0+mx*.5,-11,-8+mx*.5,-4,-14+mx*.3,-10,-20,-3);
    else{c.beginPath();c.moveTo(-28,2);c.quadraticCurveTo(-30,-28,0,-28);c.quadraticCurveTo(30,-28,28,2);c.quadraticCurveTo(20,-12,mx+4,-13);c.quadraticCurveTo(-18,-11,-28,2);c.closePath()}
    pinta(c,C.pelo);
    if(C.corte==='gorra'){caja_(c,mira>0?2:-34,-14,33,8,4);pinta(c,'#fff');}
  }
  if(borde){c.restore();esc=de;return}
  // ojos: el ceño corta los de todos. Los del zombie, amarillos; los de la gente, chicos
  const susto=cara==='susto'||cara==='grito',parp=!z&&(T*.8+(o.quien||0)*1.3)%2.9<.1&&!o.fijo,[ox,oy]=ojos;
  for(const l of [-1,1]){
    const ex=mx+l*(z?10:9.8),ey=z?-1:0,R=z?7.4:susto?6.8:6;
    if(cara==='golpe'){raya(c,3,TINTA,ex-5,ey-5,ex+5,ey+5);raya(c,3,TINTA,ex+5,ey-5,ex-5,ey+5);continue}
    if(parp||cara==='risa'){c.lineWidth=3;c.lineCap='round';c.strokeStyle=TINTA;c.beginPath();c.arc(ex,ey+3,5.5,PI*1.12,PI*1.88);c.stroke();continue}
    if(z){oval(c,ex,ey+2,R+2.4,R+2);lleno(c,C.som)}
    oval(c,ex,ey,R*.92,R*1.1);c.fillStyle=z?'#ffe45c':'#fff';c.fill();c.lineWidth=2.1;c.strokeStyle=TINTA;c.stroke();
    const pr=z?2.7:susto?2.4:3;oval(c,ex+ox*(R-pr)*.8,ey+(z?Math.max(oy,-.1):oy)*(R-pr)*.9,pr);lleno(c,TINTA);
    if(!z){if(!susto){c.save();oval(c,ex,ey,R*1.02,R*1.2);c.clip();c.fillStyle=C.piel;c.fillRect(ex-9,ey-12,18,9.5);c.restore()}}
    else{c.save();oval(c,ex,ey,R*.98,R*1.16);c.clip();poli(c,ex-l*9,ey-1.5,ex+l*9,ey-7.5,ex+l*9,ey-14,ex-l*9,ey-14);lleno(c,C.som);c.restore();raya(c,4,TINTA,ex-l*7.5,ey-1.6,ex+l*9,ey-8)}
  }
  if(!z){
    const alto=susto?-10:-7,enojo=cara==='serio'||cara==='grito'?4.5:cara==='susto'?-2:cara==='risa'?1:2.6,ceja=C.corte==='gorra'?'#3a2417':C.pelo;
    for(const l of [-1,1])raya(c,4.6,ceja,mx+l*17,alto-(enojo>0?enojo*.5:0),mx+l*4,alto+enojo);
    raya(c,2.2,'#0006',mx*1.3-1,4,mx*1.3+3,8.5,mx*1.3-2,9);
  }else{raya(c,2,TINTA,9,-19,17,-15);raya(c,1.6,TINTA,11,-20.5,10,-15.5);raya(c,1.6,TINTA,15,-18.6,14,-13.6)}
  // la boca
  const by=z?12:15,boca=(fn,col='#8c1c3a')=>{c.beginPath();fn();c.closePath();c.fillStyle=col;c.fill();c.lineWidth=2.2;c.strokeStyle=TINTA;c.stroke()};
  if(z&&cara==='duda'){c.lineWidth=2.6;c.beginPath();c.moveTo(mx-10,by+5);c.quadraticCurveTo(mx,by-4,mx+10,by+5);c.stroke();for(const l of [-1,1]){poli(c,mx+l*3,by+.6,mx+l*7,by+2.4,mx+l*4.6,by+6.5);pinta(c,'#fff',1.6)}}
  else if(z){
    const ab=2+(o.boca??.6+sen(T*3)*.25)*7,forma=()=>{c.moveTo(mx-13,by+2);c.quadraticCurveTo(mx,by-7,mx+13,by+2);c.quadraticCurveTo(mx+12,by+ab+2,mx,by+ab+1);c.quadraticCurveTo(mx-12,by+ab+2,mx-13,by+2)};boca(forma,'#4a1838');
    c.save();c.beginPath();forma();c.clip();c.beginPath();for(let i=0;i<=8;i++)c.lineTo(mx-13+i*3.25,i%2?by+3.4:by-3+Math.abs(i-4));c.lineTo(mx+13,by-9);c.lineTo(mx-13,by-9);lleno(c,'#fff');
    c.beginPath();for(let i=0;i<=6;i++)c.lineTo(mx-9+i*3,by+ab+(i%2?-3:1.5));lleno(c,'#fff');c.restore();boca(forma,'#0000');
  }
  else if(cara==='susto')boca(()=>c.ellipse(mx,by+2.5,5,6.5,0,0,7));
  else if(cara==='grito'){boca(()=>{c.moveTo(mx-10,by-3);c.quadraticCurveTo(mx,by-5,mx+10,by-3);c.quadraticCurveTo(mx+10,by+10,mx,by+10);c.quadraticCurveTo(mx-10,by+10,mx-10,by-3)});c.fillStyle='#fff';c.fillRect(mx-7,by-3,14,3.6);oval(c,mx,by+7,4.6,2.6);lleno(c,'#ff6f7f')}
  else if(cara==='serio'){boca(()=>c.roundRect(mx-8,by-2,16,8,3),'#fff');raya(c,1.6,TINTA,mx-7,by+2,mx+7,by+2);raya(c,1.4,TINTA,mx-3,by-1,mx-3,by+5);raya(c,1.4,TINTA,mx+3,by-1,mx+3,by+5)}
  else if(cara==='picaro'||cara==='feliz'){c.lineWidth=3;c.strokeStyle=TINTA;c.beginPath();c.moveTo(mx-7,by+2);c.quadraticCurveTo(mx+3,by+6,mx+10,by-3);c.stroke()}
  else if(cara==='golpe')boca(()=>c.ellipse(mx,by+2,6,4,0,0,7));
  else{boca(()=>{c.moveTo(mx-9.5,by-2.5);c.quadraticCurveTo(mx,by,mx+9.5,by-2.5);c.quadraticCurveTo(mx+7,by+9,mx,by+9);c.quadraticCurveTo(mx-7,by+9,mx-9.5,by-2.5)});oval(c,mx,by+6,4.4,2.4);lleno(c,'#ff6f7f');
    c.fillStyle='#fff';c.beginPath();c.moveTo(mx-8.5,by-1.5);c.quadraticCurveTo(mx,by+1,mx+8.5,by-1.5);c.lineTo(mx+7,by+2);c.quadraticCurveTo(mx,by+4,mx-7,by+2);c.fill()}
  c.restore();esc=de;
}

/* ---------- cosas ---------- */
// La caja sorpresa. ab = cuánto se abrió la tapa
function cajaS(c,x,y,s=1,rot=0,ab=0){
  en(c,x,y,s,rot,()=>{
    if(ab>0){poli(c,-19,-38,19,-38,15,-44,-15,-44);pinta(c,'#6b3f1c');const a=ab*17;poli(c,-19,-38,-19-a,-38-a*.7,-14-a,-46-a*.5,-14,-43);pinta(c,'#eec07c');poli(c,19,-38,19+a,-38-a*.7,14+a,-46-a*.5,14,-43);pinta(c,'#eec07c')}
    caja_(c,-20,-38,40,38,3);pinta(c,'#e8ab5c');
    if(borde)return;
    c.fillStyle='#c4813a';c.fillRect(-18.6,-26,37.2,13);c.fillStyle='#f7cd8d';c.fillRect(-18.6,-36.6,37.2,4);
    c.font=LETRA(23);c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#fff';c.lineJoin='round';c.strokeText('?',0,-18.5);c.fillStyle=TINTA;c.fillText('?',0,-18.5);
  });
}
function teclado(c,s,T,prende){en(c,0,0,s,0,()=>{caja_(c,-26,-10,52,22,4);pinta(c,'#fff');if(borde)return;for(let f=0;f<3;f++)for(let i=0;i<7-f%2;i++){const q=prende&&((i*3+f*5+Math.floor(T*9))%7===0);caja_(c,-22+i*6.5+f%2*3,-6.5+f*6+(q?1:0),4.8,4.2,1);lleno(c,q?'#ff3d8b':'#8d95b8')}})}
function joystick(c,s,T,mueve){en(c,0,0,s,0,()=>{
  c.beginPath();c.moveTo(-15,-10);c.lineTo(15,-10);c.quadraticCurveTo(27,-10,28,6);c.quadraticCurveTo(28,17,20,15);c.lineTo(11,6);c.lineTo(-11,6);c.lineTo(-20,15);c.quadraticCurveTo(-28,17,-28,6);c.quadraticCurveTo(-27,-10,-15,-10);c.closePath();pinta(c,'#3a3f63');
  if(borde)return;const a=T*11,q=mueve?3:0;oval(c,-14,-1,6);lleno(c,'#1b1d38');oval(c,-14+Math.cos(a)*q,-1+sen(a)*q,4.2);lleno(c,'#cfd6f2');
  for(const [i,[dx,dy,co]] of [[0,-5,'#ffd23f'],[5,0,'#ff4438'],[0,5,'#3ddc84'],[-5,0,'#4aa8ff']].entries()){oval(c,14+dx,-1+dy,mueve&&Math.floor(T*8)%4===i?3.4:2.5);lleno(c,co)}
})}
function copa(c,x,y,s,rot=0){en(c,x,y,s,rot,()=>{
  for(const l of [-1,1]){c.beginPath();c.arc(l*15,-31,8,0,7);if(borde){pinta(c)}else{c.lineWidth=8;c.strokeStyle=TINTA;c.stroke();c.lineWidth=3.6;c.strokeStyle='#ffc21a';c.stroke()}}
  caja_(c,-11,-7,22,8,2);pinta(c,'#8a4b2a');caja_(c,-4,-16,8,11,2);pinta(c,'#ffc21a');
  c.beginPath();c.moveTo(-16,-43);c.lineTo(16,-43);c.quadraticCurveTo(16,-15,0,-14);c.quadraticCurveTo(-16,-15,-16,-43);c.closePath();pinta(c,'#ffd84a');
  if(!borde){raya(c,4,'#fff3b0',-9,-37,-7,-26);estrella(c,2,-30,7,'#ff8a1a')}
})}
function heli(c,x,y,s,rot,T){en(c,x,y,s,rot,()=>{
  palo(c,-30,-6,-52,-10,-74,-12,7,'#ff8a1a');oval(c,-77,-15,5,13);pinta(c,'#ffd23f');
  for(const l of [-16,16])palo(c,l,14,l,18,l+2,24,2.6,'#8d95b8');palo(c,-28,26,0,27,30,25,3,'#8d95b8');
  c.beginPath();c.moveTo(-34,-4);c.quadraticCurveTo(-26,-24,4,-24);c.quadraticCurveTo(40,-22,42,2);c.quadraticCurveTo(40,17,10,18);c.quadraticCurveTo(-24,18,-34,-4);c.closePath();pinta(c,'#ff8a1a');
  c.beginPath();c.moveTo(8,-21);c.quadraticCurveTo(36,-20,39,0);c.lineTo(9,0);c.closePath();pinta(c,'#c8f4ff');
  caja_(c,-3,-31,7,8,2);pinta(c,'#8d95b8');
  if(borde){oval(c,0,-33,62,4);pinta(c);return}
  c.save();c.translate(22,-3);c.scale(.33,.33);const g=esc;muneco(c,{y:46,quien:3,mira:.6,cara:'feliz',T});esc=g;c.restore();
  c.beginPath();c.moveTo(9,0);c.lineTo(39,0);c.quadraticCurveTo(38,16,10,17);c.closePath();lleno(c,'#ff8a1a');raya(c,2.4,TINTA,8,0,40,0);
  c.globalAlpha=.75;const g2=Math.cos(T*46);oval(c,0,-33,62,4.5);c.fillStyle='#ffffffb0';c.fill();raya(c,4,TINTA,-62*g2,-33,62*g2,-33);c.globalAlpha=1;
})}
function arbol(c,x,y,s,col,copa2){en(c,x,y,s,0,()=>{caja_(c,-6,-34,12,36,3);pinta(c,'#9a5b2e');for(const [a,b,r] of [[-17,-46,19],[17,-46,19],[0,-66,23]]){oval(c,a,b,r);pinta(c,col)}oval(c,0,-50,21,18);lleno(c,col);oval(c,-7,-70,8,5,-.5);lleno(c,copa2)})}
function bolsas(c,x,y,filas,col='#f0cf8e'){for(let f=0;f<filas.length;f++)for(let i=0;i<filas[f];i++){caja_(c,x+i*30+(f%2)*15,y-(f+1)*15,31,16,7);pinta(c,(i+f)%2?col:'#dfb669',2.2);raya(c,1.6,'#b98a3e',x+i*30+(f%2)*15+22,y-(f+1)*15+5,x+i*30+(f%2)*15+22,y-(f+1)*15+11)}}
const confite=['#ff3d8b','#ffe14d','#3ddc84','#4aa8ff','#ff8a1a','#fff'];
function confeti(c,x,y,t,n,fuerza=1){if(t<=0)return;for(let i=0;i<n;i++){const a=-PI/2+((i*.618)%1-.5)*2.6,v=(120+(i*37%90))*fuerza,q=t-(i%4)*.05;if(q<=0||q>1.5)continue;c.save();c.globalAlpha=q>1.1?1-(q-1.1)/.4:1;c.translate(x+Math.cos(a)*v*q,y+sen(a)*v*q+150*q*q);c.rotate(q*9+i);c.fillStyle=confite[i%6];c.fillRect(-4,-2.6,8,5.2*Math.abs(Math.cos(q*8+i))+1);c.restore()}}

/* ---------- las escenas ---------- */
// fondo(c,w): lo quieto, se pinta una vez. dib(c,w,e,capa): lo que se mueve. capa 0 queda adentro de la figurita; capa 1 se sale del marco.
// min: el ancho que necesita; si la figurita es más angosta, se achica y sobra cielo arriba.
// e.t = segundos desde que lo apuntan (0 = quieto), e.T = reloj de siempre. Dura e.d y vuelve a empezar.
const TIROS=[.12,.42,.85,1.35,1.9,2.5],x0_=w=>w*.21+78; // cuándo escupe la máquina, y dónde caen las cajas
const ESCENAS={
  // Vos solo contra todos: la caja te da la katana y los sacás volando
  j1:{d:3.2,min:128,clave:1,fondo(c,w){c.fillStyle='#ff6a3d';c.fillRect(0,-300,w,500);rayos(c,w/2,120,300,9,'#ff8250',.2);c.fillStyle='#ffc93c';oval(c,w/2,204,w*.72,34);c.fill();letra(c,'1',w*.84,38,58,'#fff3',.12,null)},
    dib(c,w,{t,T},capa){
      const m=w/2,abre=tr(t,.1,.3),arma=t>.34&&t<2.85,tajo=[.72,1.75].map(a=>tr(t,a,a+.2)),n=t>1.5?1:0,G=tajo[n],fin=tr(t,2.75,3.1);
      const lado=n?-1:1,susto=t>0&&t<.36;
      if(!capa)for(const [i,l] of [-1,1].entries()){
        const sube=sale(tr(t,.26+i*.08,.5+i*.08))*(1-fin),pega=tr(t,[.84,1.86][i?0:1],[1.5,2.5][i?0:1]),vuela=pega>0&&pega<1;
        const x=m+l*(w*.33+arco(pega)*36),y=290-sube*98-arco(pega)*46;
        if(t>0)recorte(c,()=>muneco(c,{x,y,s:1.02,dir:-l,z:i?'corredor':'comun',cara:vuela?'golpe':'',mira:.6,incl:l*arco(pega)*.9,T:T+i,bi:[20,-50+sen(T*9)*4],bd:[32,-42-sen(T*9)*4]}),3.5);
        if(pega>0&&pega<.45)golpe(c,x-l*12,y-70,34,pega/.45);
      }
      if(!capa){for(const l of [-1,1])if(t<=0){const y=214-Math.max(0,sen(T*1.3+l))*20;oval(c,m+l*w*.36,y,17,14);pinta(c,'#8fc97a');oval(c,m+l*w*.36-5,y-3,5);pinta(c,'#fffbd6',2);oval(c,m+l*w*.36+6,y-3,4);pinta(c,'#fffbd6',2);oval(c,m+l*w*.36-4,y-3,1.7);lleno(c,TINTA);oval(c,m+l*w*.36+6,y-3,1.5);lleno(c,TINTA)}return}
      const pop=sale(tr(t,0,.16))*(1-fin),brinca=arco(tr(t,0,.3))*16,s=1.3+pop*.12;
      const ang=arma?mez(-2.5,.5,suave(G))*1:0,hx=arma?(lado>0?mez(-10,36,suave(G)):mez(10,-36,suave(G))):0;
      recorte(c,()=>muneco(c,{x:m,y:184-brinca,s,T,mira:arma?lado*.55:.1,cara:susto?'susto':arma?G>0&&G<1?'grito':'serio':'feliz',ojos:arma?[lado*.8,.2]:[0,susto?1:.2],
        pies:arma?[[-15,0],[15,0]]:null,bi:arma?(lado>0?[-24,-30]:[hx,-74+suave(G)*44]):[-13,-24-abre*6],bd:arma?(lado>0?[hx,-74+suave(G)*44]:[24,-30]):[13,-24-abre*6],adelante:1,adelanteI:1,
        [lado>0?'lleva':'llevaI']:arma?c=>{if(borde){c.save();c.rotate(lado*(ang+.6));caja_(c,-4,-50,8,56,3);pinta(c,'#fff');c.restore();return}c.save();c.scale(lado,1);c.rotate(ang+.6);caja_(c,-3.4,-52,7,50,3);pinta(c,'#eaf4ff',2);raya(c,1.6,'#9fc3e8',1,-48,1,-6);caja_(c,-7,-5,14,4.5,2);pinta(c,'#ffc21a',1.8);caja_(c,-3,-1,6,11,2);pinta(c,'#ff3d5a',1.8);c.restore()}:null}));
      if(G>0&&G<1){c.save();c.translate(m,120);c.scale(lado,1);c.globalAlpha=1-G*.7;c.beginPath();c.arc(0,-6,84,-1.9+G*.8,-1.9+G*2.9);c.arc(-8,-2,64,-1.9+G*2.9,-1.9+G*.8,true);c.closePath();c.fillStyle='#fff';c.fill();c.restore()}
      const cy=184-brinca,vuela=tr(t,.28,.8);
      if(vuela<1&&(t<=.8))recorte(c,()=>cajaS(c,m-vuela*w*.8,cy-26-arco(vuela*.8)*70+sen(T*2.3)*.8,1.05+pop*.1,-vuela*5+(t>0&&t<.28?sen(t*70)*.12:0),abre));
      if(t>.08&&t<.5)letra(c,'!',m-46,30-brinca,38*rebota(tr(t,.08,.22)),'#fff',.2);
    }},
  // Entra corriendo el segundo, chocan los cinco y cada uno agarra lo suyo: teclado y joystick
  j2:{d:3.8,min:150,clave:1.25,fondo(c,w){c.fillStyle='#8b5cf6';c.fillRect(0,-300,w,500);c.fillStyle='#9d75ff';for(let i=-2;i<9;i++){poli(c,i*44+72,-300,i*44+94,-300,i*44-48,200,i*44-70,200);c.fill()}c.fillStyle='#ffd23f';oval(c,w/2,206,w*.75,36);c.fill()},
    dib(c,w,{t,T,elegida},capa){
      if(elegida&&t>0)t=.5+t%2.6; // ya está: chocan de una
      const a=w*.29,b=w*.73,entra=sale(tr(t,0,.5)),va=tr(t,3.3,3.8),x2=t>0?mez(w+52,b,entra)+va*va*(w*.6):b,cinco=tr(t,.5,.74),K=arco(cinco),dev=sale(tr(t,.82,1))*(1-tr(t,3.1,3.3)),corre=t>0&&t<.5||va>0;
      const s=1.16,bot=dev?Math.abs(sen(T*7)):0,bot2=dev?Math.abs(Math.cos(T*7)):0;
      if(!capa){
        if(t<=0&&!elegida){silueta(c,()=>muneco(c,{x:b,y:184+sen(T*3)*1.5,s,quien:1,mira:-.3,bd:[25,-60]}),'#c3aaff');letra(c,'?',b,112+sen(T*3)*2,40,'#8b5cf6',0,null)}
        return;
      }
      recorte(c,()=>muneco(c,{x:a+K*9,y:184-K*22-bot*7*dev,s,T,mira:t>0?.6:.35,cara:cinco>0&&cinco<1?'grito':t>0?dev>.5?'risa':'feliz':'feliz',ojos:[t>0?.9:.6,0],incl:K*.08,
        bi:dev>.1?[-17,-60-dev*32]:[-20,-21],bd:dev>.1?[17,-60-dev*32]:K>0?[24+K*4,-60-K*16]:t>0?[25,-55+sen(T*18)*7]:[20,-21+sen(T*2)]}));
      if(dev>.1)recorte(c,()=>en(c,a-4,184-bot*7*dev-108*s,1.02*dev,sen(T*7)*.08,()=>teclado(c,1,T,1)));
      if(t>0||elegida)recorte(c,()=>muneco(c,{x:x2-K*9,y:184-K*22-bot2*7*dev,s,dir:va>0?1:-1,T,quien:1,mira:.6,paso:corre?t*24:null,incl:(corre?-.16:-.08*K)*(va>0?-1:1),cara:cinco>0&&cinco<1?'grito':corre?'grito':dev>.5?'risa':'feliz',ojos:[.9,0],
        bi:dev>.1?[-17,-60-dev*32]:corre?[-18,-34+sen(t*24)*9]:[-20,-21],bd:dev>.1?[17,-60-dev*32]:K>0?[24+K*4,-60-K*16]:corre?[22,-36-sen(t*24)*9]:[20,-21]}));
      if(dev>.1)recorte(c,()=>en(c,b+6,184-bot2*7*dev-108*s,1.02*dev,Math.cos(T*7)*.08,()=>joystick(c,1,T,1)));
      if(corre)for(let i=0;i<4;i++)polvo(c,x2+(va>0?-1:1)*(24+i*18),180,9,(t*4+i*.25)%1);
      golpe(c,(a+b)/2,62,40,tr(t,.58,.95));if(t>.58)confeti(c,(a+b)/2,56,t-.58,18,.9);
    }},
  // El mundo, y en la otra punta se van prendiendo las pantallas de los amigos
  enred:{d:4,min:150,clave:1.3,fondo(c,w){c.fillStyle='#12b886';c.fillRect(0,-300,w,500);c.fillStyle='#2ccb9b';for(let i=0;i<4;i++){c.lineWidth=11;c.strokeStyle='#2ccb9b';oval(c,w/2,146,58+i*32);c.stroke()}},
    dib(c,w,{t,T},capa){
      const m=w/2,gy=142,R=50,P=[[m,46,0],[w*.18,112,1],[w*.82,112,2],[m,174,3]],cae=1-tr(t,3.7,4);
      if(!capa){
        oval(c,m,gy,R);pinta(c,'#3fb0ff',3);c.save();oval(c,m,gy,R-1);c.clip();const d=(T*(t>0?70:12))%150;
        for(const q of [-150,0,150])for(const [x,y,a,b,r] of [[-30,-20,24,14,.3],[-14,8,12,20,-.2],[38,-6,18,24,.2],[72,18,18,11,0]]){oval(c,m+x+q+d,gy+y,a,b,r);c.fillStyle='#7be04f';c.fill()}
        oval(c,m-16,gy-18,14,8,-.6);c.fillStyle='#fff5';c.fill();c.restore();oval(c,m,gy,R);c.lineWidth=3;c.strokeStyle=TINTA;c.stroke();
        P.slice(1).forEach(([x,y],i)=>{ // el pedido viaja desde tu pantalla
          const k=tr(t,.04+i*.2,.24+i*.2)*cae,cx=i===2?m:x,cy=i===2?110:44;c.setLineDash([7,7]);c.lineDashOffset=-T*60;c.lineWidth=5;c.strokeStyle=k>=1?'#ffe14d':'#fff7';c.lineCap='butt';
          c.beginPath();c.moveTo(m,50);c.quadraticCurveTo(cx,cy,x,y);c.stroke();c.setLineDash([]);
          if(t>0&&k<1||t>1.2){const q=k<1?k:(T*1.4+i*.3)%1,u=1-q;estrella(c,u*u*m+2*u*q*cx+q*q*x,u*u*50+2*u*q*cy+q*q*y,9,'#fff');c.lineWidth=2;c.strokeStyle=TINTA;c.stroke()}
        });return;
      }
      P.forEach(([x,y,p],i)=>{
        const k=i?tr(t,.2+(i-1)*.2,.36+(i-1)*.2)*cae:1,r=i?rebota(k):1,s=(i?mez(.78,1.02,r):1.12+arco(tr(t,0,.2))*.14)*Math.min(1,w/178),salta=k>=1&&t>0?Math.abs(sen(T*6+i*1.3))*5:0;
        recorte(c,()=>en(c,x,y-salta,s,k>=1&&t>0?sen(T*6+i)*.06:0,()=>{
          caja_(c,-6,20,12,9,2);pinta(c,'#c7cfe6');caja_(c,-14,27,28,6,3);pinta(c,'#c7cfe6');caja_(c,-32,-25,64,48,7);pinta(c,'#fff');if(borde)return;
          caja_(c,-27,-20,54,38,4);c.save();c.clip();c.fillStyle=k>.3?['#ffe14d','#7fe3ff','#ffb3d6','#c9f36b'][p]:'#39457e';c.fillRect(-30,-24,60,48);
          if(k>.3)muneco(c,{y:64,s:.86,quien:p,T:T+i,mira:i===1?.4:i===2?-.4:.1,cara:t>0?'risa':'feliz',bd:t>0||!i?[29,-68+sen(T*14+i)*6]:null,adelante:1});else{letra(c,'z',-6,3,13,'#8d9be0',0,null);letra(c,'z',5,-6,9,'#8d9be0',0,null)}
          c.restore();caja_(c,-27,-20,54,38,4);c.lineWidth=2.2;c.strokeStyle=TINTA;c.stroke();
        }),3.6);
      });
    }},
  // Un mazo que se abre en abanico: armas, poderes y zombies
  ayuda:{d:4.2,min:300,clave:1.1,fondo(c,w){c.fillStyle='#ff4f93';c.fillRect(0,-300,w,500);rayos(c,w/2,230,Math.max(320,w),13,'#ff6ba5')},
    dib(c,w,{t,T},capa){
      const L=['it_katana','it_granada','z','it_jetpack','it_minigun','it_pildora','it_guitarra','z2','it_lanzacohetes','it_radar','it_motosierra'],n=Math.max(3,Math.min(11,Math.floor(w/80))),G=1.36;
      const ab=t>0?sale(tr(t,.02,.42))*(1-tr(t,3.9,4.2)):0,m=w/2,paso=(w-116)/(n-1);
      if(w>700&&ab<1&&!capa){const b=(1-ab)*96;recorte(c,()=>muneco(c,{x:m-w*.23,y:290-b,s:1.75,T,mira:.7,ojos:[.9,.2],cara:'picaro',bd:[30,-62+sen(T*3)*4]}));recorte(c,()=>muneco(c,{x:m+w*.23,y:290-b,s:1.75,dir:-1,z:'comun',T,mira:.6,ojos:[.9,.3],cara:''}))} // sola en la fila (sin puntajes ni sugerencias) sobra lugar
      if(!capa)return;
      for(let i=0;i<n;i++){
        const o=i-(n-1)/2,k=L[i],salta=arco(tr(t,.5+i*.16,.86+i*.16))+arco(tr(t,2+i*.16,2.36+i*.16)),q=1+salta*.22,z=k[0]==='z';
        const x=m+o*mez(5,paso,ab),y=mez(94,92+Math.abs(o)*Math.abs(o)*(n>6?1:4),ab)-salta*22-(t>0?0:sen(T*2)*2),rot=mez(o*.05,o*(n>6?.05:.13),ab)+(salta?sen(t*30)*.07*salta:0);
        en(c,x,y,q*G,rot,()=>{
          caja_(c,-38,-52,76,104,9);c.fillStyle='#fff';c.fill();c.lineWidth=2.6;c.strokeStyle=TINTA;c.stroke();
          caja_(c,-31,-45,62,90,5);c.fillStyle=z?'#ffe14d':['#7fe3ff','#c9f36b','#ffd29a','#d9c2ff'][i%4];c.fill();
          if(z){c.save();caja_(c,-31,-45-salta*40,62,90+salta*40,5);c.clip();muneco(c,{y:66,s:1.08,z:k==='z'?'comun':'evolucionado',T:T+i,mira:.1,cara:'',boca:.4+salta,bi:[-24,-52],bd:[24,-52],fijo:1});c.restore()}
          else{c.save();c.translate(0,-2);pintarTextura(c,k,60+salta*10,sen(T*2+i)*.06+salta*.4);c.restore()}
        });
      }
      const q=1-ab;if(q>.02)en(c,m,94-ab*20-(t>0?0:sen(T*2)*2),G,ab*1.4+.03,()=>{c.globalAlpha=lim(q*2);caja_(c,-38,-52,76,104,9);c.fillStyle='#fff';c.fill();c.lineWidth=2.6;c.strokeStyle=TINTA;c.stroke();caja_(c,-31,-45,62,90,5);c.fillStyle='#8b5cf6';c.fill();letra(c,'?',0,0,62,'#ffe14d',sen(T*2.4)*.1);c.globalAlpha=1});
    }},
  // Sube el podio, saltás al primer puesto y levantás la copa
  puntajes:{d:3.6,min:300,clave:1.2,fondo(c,w){c.fillStyle='#2f6bff';c.fillRect(0,-300,w,500);rayos(c,w/2,120,Math.max(320,w),10,'#4a80ff',.1)},
    dib(c,w,{t,T},capa){
      const m=w/2,sube=k=>rebota(tr(t,k,k+.26))*(1-tr(t,3.3,3.6)),H=[50+sube(.02)*26,32+sube(.08)*20,20+sube(.14)*16],A=88,ps=[0,-1,1],baja=1-tr(t,3.3,3.6);
      const sal=tr(t,.26,.62),yaEs=t>=.62,X=mez(24,m,suave(sal)),Y=mez(200,200-H[0],sal)-arco(sal)*50,bot=yaEs&&t<3.2?Math.abs(sen((t-.62)*8))*9:0;
      if(!capa){
        ps.forEach((p,i)=>{const h=H[i];caja_(c,m+p*A-A/2,200-h,A,h+10,4);pinta(c,['#ffd23f','#e4eaf7','#ff9f5a'][i],3);letra(c,String(i+1),m+p*A,200-h/2+4,Math.min(40,h*.75),TINTA,0,null)});return;
      }
      ps.slice(1).forEach((p,i)=>recorte(c,()=>muneco(c,{x:m+p*A,y:200-H[i+1],s:1.08,z:i?'corredor':'comun',dir:-p,T:T+i,mira:.5,ojos:[.8,t>0?-1:0],cara:yaEs?'duda':'',est:1-arco(tr(t,.05+i*.06,.3))*.2,bi:[-19,-24],bd:yaEs?[16,-24]:[22,-46+sen(T*7)*4]}),3));
      if(!yaEs)recorte(c,()=>copa(c,m,200-H[0],1.6+sen(T*3)*.03,t>0?sen(t*30)*.1:sen(T*2)*.05));
      if(t>0)recorte(c,()=>muneco(c,{x:X,y:Y-bot,s:1.22*mez(1,baja,yaEs?1:0),T,cara:yaEs?'risa':'grito',mira:yaEs?.1:.5,paso:yaEs?null:t*20,est:yaEs?1-arco(tr(t,.62,.8))*.2:1,bi:yaEs?[-19,-74]:[-20,-50],bd:yaEs?[8,-96]:[24,-56],lleva:yaEs?c=>copa(c,-6,2,.9,sen(T*7)*.12):null}));
      confeti(c,m,40,t-.66,34,1.3);confeti(c,m,40,t-1.7,34,1.3);
    }},
  // El lápiz dibuja la idea, se prende la lamparita y la hoja sale volando hecha avioncito
  sugerir:{d:3.4,min:300,clave:.75,fondo(c,w){c.fillStyle='#ffc21a';c.fillRect(0,-300,w,500);c.fillStyle='#ffd04a';for(let i=0;i<w/34+1;i++)for(let j=0;j<6;j++){oval(c,i*34+(j%2)*17,j*38+10,5);c.fill()}},
    dib(c,w,{t,T},capa){
      const m=w*.42,esc_=tr(t,.03,.6),pliega=suave(tr(t,.82,1)),vuela=tr(t,1,1.9),nueva=sale(tr(t,1.75,2.15)),luz=t>.56&&t<2.4;
      const dib_=[-42,22,-42,-14,-6,-14,-6,22,-42,22,-24,22,-24,-14,-30,-32,-18,-32,-24,-14,0,-2,14,-10,14,10,0,4,24,0,34,-16,40,0,34,16,24,0]; // una caja con moño que tira cohetes
      const hoja=k=>en(c,m,96,1.5,-.08,()=>{caja_(c,-56,-46,112,92,4);pinta(c,'#fff');if(borde)return;for(let i=0;i<4;i++)raya(c,1.6,'#bfe3ff',-48,-26+i*20,48,-26+i*20);
        const n=dib_.length/2-1,q=k*n;c.lineWidth=5;c.lineCap=c.lineJoin='round';c.strokeStyle='#ff3d8b';c.beginPath();c.moveTo(dib_[0],dib_[1]);let ux=dib_[0],uy=dib_[1];for(let i=1;i<=n&&i-1<q;i++){const f=Math.min(1,q-i+1);ux=mez(dib_[i*2-2],dib_[i*2],f);uy=mez(dib_[i*2-1],dib_[i*2+1],f);c.lineTo(ux,uy)}if(k>0)c.stroke();hoja.x=ux;hoja.y=uy});
      if(capa){
        const lx=w*.84,ly=84;
        if(luz){c.save();c.globalAlpha=.9;rayos(c,lx,ly-6,84+sen(T*14)*6,9,'#fffbe0',T*1.6);c.restore()}
        recorte(c,()=>en(c,lx,ly-(luz?arco(tr(t,.56,.8))*16:0),luz?1.65:1.4,sen(T*2)*.06,()=>{caja_(c,-9,12,18,14,3);pinta(c,'#8d95b8');oval(c,0,-8,24,24);pinta(c,luz?'#fff36b':'#fff6d8');if(!borde){raya(c,2.6,luz?'#ff8a1a':'#b9ad86',-7,8,-8,-6,0,-1,8,-6,7,8);raya(c,2,TINTA,-8,19,8,19)}}));
        if(vuela<1&&pliega<1)recorte(c,()=>{c.save();c.translate(m,96);c.scale(1-pliega*.55,1-pliega*.75);c.translate(-m,-96);hoja(t>0?esc_:.0);c.restore()});
        if(nueva>0&&t<3.4)recorte(c,()=>{c.save();c.translate(0,(1-nueva)*170);hoja(0);c.restore()});
        if(pliega>0&&vuela<1){const q=vuela,x=mez(m,w+70,q*q*.4+q*.6),y=92-arco(q*.55)*96-q*22+sen(q*7)*7;
          for(let i=1;i<7;i++){const p=q-i*.05;if(p>0){oval(c,mez(m,w+70,p*p*.4+p*.6),92-arco(p*.55)*96-p*22+sen(p*7)*7,3.4-i*.3);lleno(c,'#fff')}}
          recorte(c,()=>en(c,x,y,2.2*pliega,-.35+q*.5,()=>{poli(c,-36,-6,40,-12,-18,20);pinta(c,'#fff');poli(c,-36,-6,40,-12,-10,8);pinta(c,'#d5ecff');poli(c,-10,8,40,-12,-16,24);pinta(c,'#9fd0ff')}));}
        if(t<.95||nueva>0){const en_=t>0&&t<.62,px=en_?m+hoja.x*1.5:m+74,py=en_?96+hoja.y*1.5-hoja.x*.12:138-(t>.62&&t<.95?arco(tr(t,.62,.95))*50:0);
          recorte(c,()=>en(c,px,py,1.55,.6+(en_?sen(t*46)*.12:0)+(t>.62&&t<.95?(t-.62)*19:0),()=>{poli(c,0,0,-7,-15,7,-15);pinta(c,'#ffe0b0');caja_(c,-7,-60,14,46,2);pinta(c,'#22b573');caja_(c,-7,-70,14,12,4);pinta(c,'#ff7fae');if(!borde){raya(c,2.4,'#7be8b2',-2,-56,-2,-18);poli(c,0,0,-3,-6,3,-6);lleno(c,TINTA)}}))}
      }
    }},
  // Te corren, te metés en la casa, pasan de largo y los saludás por la ventana
  barrio:{d:3.9,min:300,clave:1.15,fondo(c,w){
      c.fillStyle='#6fd3ff';c.fillRect(0,-300,w,500);c.fillStyle='#fff';for(const [x,y,r] of [[w*.66,30,13],[w*.72,24,17],[w*.79,31,12]]){oval(c,x,y,r);c.fill()}
      for(const [x,h,col] of [[w*.55,58,'#a5e3ff'],[w*.72,76,'#93dbff'],[w*.9,62,'#a5e3ff']]){c.fillStyle=col;c.fillRect(x-24,168-h,52,h);poli(c,x-30,168-h,x+2,168-h-24,x+34,168-h);c.fill()}
      c.fillStyle='#8be04e';c.fillRect(0,160,w,20);c.fillStyle='#e9edf7';c.fillRect(0,176,w,8);c.fillStyle='#7a83a6';c.fillRect(0,184,w,16);c.fillStyle='#fff';for(let i=0;i<w/40;i++)c.fillRect(i*44+8,191,22,3.5);
      arbol(c,w*.93,172,1.05,'#3fbf5f','#7de08a');
      const x=w*.3;caja_(c,x+34,14,16,34,2);pinta(c,'#d9573b');poli(c,x-86,66,x,12,x+86,66);pinta(c,'#ff4438',3);caja_(c,x-74,64,148,114,2);pinta(c,'#fff0c9',3);c.fillStyle='#ffdf9a';c.fillRect(x-72,66,144,9);
      caja_(c,x-58,92,52,86,3);pinta(c,'#3b2b55',3);caja_(c,x+12,88,52,48,3);pinta(c,'#3b2b55',3)},
    dib(c,w,{t,T},capa){
      const hx=w*.3,px=hx-32,x0=w*.7,corre=suave(tr(t,.05,.5)),adentro=t>=.5&&t<3.35,vuelve=suave(tr(t,3.4,3.85)),X=t<.5?mez(x0,px,corre):mez(px,x0,vuelve),cerr=tr(t,.5,.58)*(1-tr(t,3.3,3.42)),asoma=rebota(tr(t,.86,1.04))*(1-tr(t,3.05,3.2)),tiembla=t>.56&&t<.8?sen(t*90)*2:0;
      const quieto=t<=.05||t>3.85,s=.92,N=()=>recorte(c,()=>muneco(c,{x:X,y:180-arco(tr(t,0,.12))*14,s,dir:t<3.4?-1:1,T,mira:.6,paso:quieto?null:t*25,cara:t>0?t<.5?'grito':'feliz':'feliz',ojos:quieto?[-.9,0]:[.7,0],incl:quieto?0:t<3.4?-.14:.14,bi:quieto?null:[-20,-38+sen(t*25)*9],bd:quieto?null:[22,-40-sen(t*25)*9]}));
      const pasan=tr(t,.06,1.02),fin_=[px-8,hx+112],vuelven=suave(tr(t,1.35,1.8)),sevan=suave(tr(t,2.75,3.5));
      if(!capa){
        // la puerta y la ventana
        caja_(c,px-26,92,52,86,3);c.fillStyle=cerr>.5?'#3b2b55':'#5a3f7d';c.fill();if(!adentro&&t>0&&t<.5&&X<px+30){c.save();c.beginPath();c.rect(px-26,40,300,140);c.clip();N();c.restore()}
        const an=mez(12,52,cerr);caja_(c,px-26+tiembla,92,an,86,3);pinta(c,'#12b886',3);if(an>30){oval(c,px-26+an-9+tiembla,138,4);pinta(c,'#ffd23f',2)}
        caja_(c,hx+12,88,52,48,3);c.lineWidth=4;c.strokeStyle=TINTA;c.stroke();c.save();c.beginPath();c.rect(asoma>.6?hx-40:hx+13,asoma>.6?0:88,asoma>.6?160:50,asoma>.6?136:48);c.clip();if(asoma>.02)recorte(c,()=>muneco(c,{x:hx+38,y:256-asoma*78,s:1.06,T,mira:-.2,cara:'picaro',ojos:[-1,0],bi:[-15,-44],bd:[33+sen(T*11)*5,-86]}),3.4);c.restore();
        if(asoma<=.05){caja_(c,hx+14,90,48,44,2);c.fillStyle='#bff0ff';c.fill();raya(c,3,TINTA,hx+38,90,hx+38,134);raya(c,3,TINTA,hx+14,112,hx+62,112);raya(c,5,'#fff',hx+20,104,hx+28,96)}caja_(c,hx+8,134,60,7,2);pinta(c,'#ff8a1a',2.4);
      }
      [['comun',0,.94],['corredor',44,.88]].forEach(([z,d,s],i)=>{
        let x,dir=-1,par=false,cara='';
        if(t<=0){x=w+14+d+sen(T*.8)*7}else if(t<1.35){x=mez(w+14+d,-30-d*.4,pasan);par=pasan>=1}else if(t<2.75){dir=1;x=mez(-30-d*.4,fin_[i],vuelven);par=vuelven>=1;cara=par?'duda':''}else{x=mez(fin_[i],w+14+d,sevan);dir=1}
        if((x<hx+20&&t<1.4?1:0)!==capa)return;
        recorte(c,()=>muneco(c,{x,y:188+i*4,s,z,dir,T:T+i,mira:.6,cara,paso:t>0&&!par?t*(i?25:20):null,incl:par||t<=0?0:dir*.12,ojos:cara?[sen(T*5+i*2),-.4]:[.8,0],bi:cara?[-8,-56]:[24,-47+sen(T*11)*4],bd:cara?[20,-24]:[34,-40-sen(T*11)*4]}));
        if(cara)letra(c,'?',x+4,84+i*8+sen(T*6+i)*3,30,'#ffe14d',sen(T*4+i)*.2);
      });
      if(!capa){if(!adentro&&!(t>0&&t<.5&&X<px+30))N();if(t>0&&t<.5)for(let i=0;i<3;i++)polvo(c,X+22+i*16,180,8,(t*5+i*.3)%1);golpe(c,px+4,134,26,tr(t,.52,.85),'#fff');if(t>0&&t<.35)letra(c,'!',X+16,72,32*rebota(tr(t,0,.12)),'#ff4438',.2,'#fff')}
    }},
  // La máquina se despierta y escupe cajas a la cinta. Una venía con sorpresa
  fabrica:{d:4,min:310,clave:1.35,fondo(c,w){
      c.fillStyle='#c7b8ff';c.fillRect(0,-300,w,500);c.fillStyle='#d8ccff';for(let i=0;i<w/48;i++)c.fillRect(i*48,-300,24,500);
      for(const q of [.5,.72,.94]){caja_(c,w*q-20,18,40,44,4);pinta(c,'#fff6b0',2.6);raya(c,2.4,TINTA,w*q,18,w*q,62);raya(c,2.4,TINTA,w*q-20,40,w*q+20,40)}
      c.fillStyle='#6a54d6';c.fillRect(0,172,w,28);c.fillStyle='#8a76ea';c.fillRect(0,172,w,5)},
    dib(c,w,{t,T},capa){
      const on=t>0,mx=w*.21,cy=146,V=on?1:0,des=(t*150)%24,vel=(w*.86-22-x0_(w))/.68,tiros=TIROS,x0=mx+32,xf=w*.86,cj=tiros.map(a=>t-a);
      const agarra=lim(tr(t,1.02,1.12))*(1-tr(t,3.7,4)),nx=xf+6;
      if(!capa){
        // la cinta
        caja_(c,mx+20,cy,w,20,9);pinta(c,'#3a3f63',3);c.save();caja_(c,mx+20,cy,w,20,9);c.clip();c.fillStyle='#ffd23f';for(let x=mx;x<w+24;x+=24)poli(c,x+des,cy+3,x+7+des,cy+3,x+14+des,cy+10,x+7+des,cy+17,x+des,cy+17,x+7+des,cy+10),c.fill();c.restore();
        for(let x=mx+52;x<w;x+=62){palo(c,x,cy+26,x,cy+36,x,cy+52,7,'#8d95b8')}
      }
      if(capa){
        recorte(c,()=>muneco(c,{x:nx,y:cy+2-(agarra?Math.abs(sen(t*9))*7:0),s:.84,dir:-1,T,mira:.55,cara:t>.86&&t<1.9?'susto':agarra?'risa':on?'grito':'feliz',ojos:[.9,.2],bi:agarra?[-15,-88]:on?[18,-58]:[-20,-21],bd:agarra?[15,-88]:on?[27,-52]:[20,-21]}));
        if(agarra)recorte(c,()=>cajaS(c,nx,cy-74-Math.abs(sen(t*9))*7,.86,sen(t*9)*.08));
      }
      // las cajas: salen por la boca, caen en la cinta y viajan
      cj.forEach((q,i)=>{
        if(q<0)return;const caeEn=.2,x=q<caeEn?mez(x0,x0+46,q/caeEn):x0+46+(q-caeEn)*vel*(i?.6:1),y=q<caeEn?mez(130,cy,q/caeEn)-arco(q/caeEn)*9:cy-(q<.42?arco((q-.2)/.22)*7:0);
        if(i===0&&t>1.06||x>xf-22&&i!==1||x>w+20)return;
        const bicho=i===1&&q>.42,ab=i===1?rebota(tr(q,.36,.5)):0;if(!capa===bicho)return;
        if(bicho){const k=rebota(tr(q,.42,.6));c.save();c.beginPath();c.rect(x-60,-60,120,y-22+60);c.clip();recorte(c,()=>muneco(c,{x,y:y+44-k*42,s:.86,z:'evolucionado',T,mira:.4,cara:'',boca:1,incl:sen(t*12)*.12*k,bi:[-30,-66-sen(t*14)*6],bd:[30,-66+sen(t*14)*6]}),3.4);c.restore()}
        recorte(c,()=>cajaS(c,x,y,.95,q<caeEn?q*2-.4:0,ab),3);if(bicho&&q<.9)golpe(c,x,y-52,34,tr(q,.42,.64));
      });
    },
    // la máquina va adelante de todo: las cajas salen de adentro
    arriba(c,w,{t,T}){
      const on=t>0&&t<3.75,mx=w*.21,ult=TIROS.filter(a=>t>=a-.12).at(-1),K=ult!=null?arco(tr(t,ult-.12,ult+.14)):0,tb=on?sen(t*70)*1.5:0,gi=on?t*7:0;
      recorte(c,()=>en(c,mx+tb,178,1,0,()=>{
        const a=1+K*.09,b=1-K*.1;c.scale(a,b);
        palo(c,-26,-118,-26,-128,-26,-140,13,'#8d95b8');poli(c,-48,-122,40,-122,50,-104,50,0,-56,0,-56,-104);pinta(c,'#ff8a1a',3);
        if(borde){caja_(c,34,-80,26,42,5);pinta(c);return}
        c.fillStyle='#ffb14d';c.fillRect(-54,-104,102,8);c.fillStyle='#e06d0c';c.fillRect(-54,-20,102,19);for(let i=0;i<5;i++){poli(c,-52+i*21,-20,-42+i*21,-20,-50+i*21,-2,-54+i*21,-2);lleno(c,'#ffe14d')}
        // los ojos son relojes; dormida, cerrados
        for(const l of [-1,1]){const ex=-6+l*21,ey=-78;oval(c,ex,ey,16);pinta(c,'#fff',3);if(on){oval(c,ex+7,ey+2,on?6.5:5);lleno(c,TINTA);oval(c,ex+9,ey-1,2.2);lleno(c,'#fff')}else{c.beginPath();c.arc(ex,ey,14.6,PI,0);c.closePath();lleno(c,'#ffb14d');raya(c,3,TINTA,ex-14,ey+1,ex+14,ey+1)}}
        if(on){raya(c,5,TINTA,-42,-102,-18,-96);raya(c,5,TINTA,6,-96,28,-102)}
        // la boca por donde salen
        caja_(c,34,-82,24,44+K*10,6);pinta(c,'#8d95b8',3);caja_(c,43,-77,14,34+K*10,4);lleno(c,'#2a1f52');
        en(c,-24,-42,1,gi,()=>{c.beginPath();for(let i=0;i<16;i++){const g=i/16*2*PI,r=i%4<2?16:11.5;c.lineTo(Math.cos(g)*r,sen(g)*r)}c.closePath();pinta(c,'#ffe14d',2.6);oval(c,0,0,4.5);lleno(c,TINTA)});
        en(c,2,-34,.72,-gi*1.3,()=>{c.beginPath();for(let i=0;i<16;i++){const g=i/16*2*PI,r=i%4<2?16:11.5;c.lineTo(Math.cos(g)*r,sen(g)*r)}c.closePath();pinta(c,'#ff6fae',2.6);oval(c,0,0,4.5);lleno(c,TINTA)});
      }));
      if(on)for(let i=0;i<3;i++){const q=(t*1.6+i/3)%1;c.globalAlpha=1-q;oval(c,mx-26+q*16,34-q*46,8+q*13);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#1d1b4c66';c.stroke();c.globalAlpha=1}
      else for(let i=0;i<3;i++){const q=(T*.45+i/3)%1;c.globalAlpha=arco(q);letra(c,'z',mx+22+q*26,54-q*36,12+q*13,'#fff',.2);c.globalAlpha=1}
    }},
  // Pasa el helicóptero y tira una caja: le rebota en la cabeza al zombie y la atajás en la trinchera
  trinchera:{d:3.8,min:205,clave:.92,fondo(c,w){
      c.fillStyle='#8fe3ff';c.fillRect(0,-300,w,500);oval(c,w*.8,34,18);c.fillStyle='#fff36b';c.fill();c.fillStyle='#ffd98a';oval(c,w*.2,150,w*.5,46);c.fill();oval(c,w*.85,150,w*.45,38);c.fill();
      c.fillStyle='#e8a94a';c.fillRect(0,153,w,47);c.fillStyle='#b8732a';c.fillRect(w*.12,153,w*.44,47);c.fillStyle='#9a5c1e';c.fillRect(w*.12,194,w*.44,6);
      for(let i=0;i<9;i++){oval(c,(i*67%w),164+(i*29%32),3,2);c.fillStyle='#c98a35';if(i*67%w<w*.1||i*67%w>w*.58)c.fill()}},
    dib(c,w,{t,T},capa){
      const nx=w*.34,zx=w*.78,llega=tr(t,0,1.25),hx=t>0?mez(-46,w*1.5,llega*.75+llega*llega*.25):0,hy=30+sen(T*5)*3-llega*llega*22,cae=tr(t,.34,.78),reb=tr(t,.8,1.2),tiene=t>=1.2&&t<3.4,K=arco(tr(t,.78,1)),mar=t>.8&&t<3.2,xc=w*.52;
      if(!capa){
        if(t<=0){const q=(T*.07)%1;en(c,q*(w+80)-40,30+sen(T*2)*2,.2,0,()=>heli(c,0,0,1,0,T))}
        else for(let i=0;i<7;i++){const q=(t*2.6+i*.37)%1;c.globalAlpha=.8*(1-llega);raya(c,3,'#fff',hx+(q-.5)*w*1.2,146+i%3*4,hx+(q-.5)*w*1.2+16,146+i%3*4);c.globalAlpha=1}
        recorte(c,()=>muneco(c,{x:nx,y:197-(tiene?Math.abs(sen(t*8))*9:t>0?arco(tr(t,0,.2))*10:0),s:.95,T,mira:t>0?.4:.2,ojos:tiene?[0,-.4]:[.6,-1],cara:tiene?'risa':t>0?'grito':'feliz',bi:tiene?[-15,-88]:t>0?[-22,-82+sen(T*16)*5]:[-20,-21],bd:tiene?[15,-88]:t>0?[22,-82-sen(T*16)*5]:[13,-56]}),3.6);
        bolsas(c,-8,158,[Math.ceil(w*.14/30),1]);bolsas(c,w*.55,158,[Math.ceil(w*.5/30)]);
      }
      if(capa){
        recorte(c,()=>muneco(c,{x:zx+(t<=0?sen(T*1.4)*5:0),y:147,s:.84,dir:-1,z:'swat',T,mira:.5,cara:mar?'golpe':'',est:1-K*.38,ojos:t>0?[.4,-1]:[.8,.3],bi:mar?[-22,-22]:[22,-48+sen(T*4)*3],bd:mar?[22,-22]:[31,-41-sen(T*4)*3],incl:mar?sen(t*7)*.13:0,fijo:1}),3.6);
        if(mar)mareo(c,zx,48,26,T);
        if(cae>0&&reb<1||tiene){
          const bx=tiene?nx:reb>0?mez(zx,nx,reb):mez(xc,zx,cae),by=tiene?197-86*.95-Math.abs(sen(t*8))*9:reb>0?mez(62,115,reb)-arco(reb)*62:mez(58,66,cae*cae);
          if(cae<1&&reb<=0)for(const l of [-10,0,10])raya(c,2.4,'#fff',bx+l,by-52,bx+l,by-66);
          recorte(c,()=>cajaS(c,bx,by,.92,tiene?sen(t*8)*.08:reb>0?-reb*6.28:sen(t*20)*.12));
        }
        golpe(c,zx,64,36,tr(t,.79,1.08));if(t>.82&&t<1.7)letra(c,'¡BONK!',w*.42,28,27*rebota(tr(t,.82,.96)),'#ff4438',-.1,'#fff');
        if(t>0&&llega<1)recorte(c,()=>heli(c,hx,hy,.98,.14-llega*.1,T));
      }
    }},
  // Te lleva la corriente arriba de una caja; el zombie va atrás, con flotador
  bosque:{d:3.6,min:200,clave:1.1,fondo(c,w){c.fillStyle='#b4f0c0';c.fillRect(0,-300,w,500);oval(c,w*.75,36,20);c.fillStyle='#fff9b8';c.fill();c.fillStyle='#86dda0';for(let i=0;i<w/30+1;i++){poli(c,i*32-24,112,i*32,40+(i*23%28),i*32+24,112);c.fill()}},
    dib(c,w,{t,T},capa){
      const fz=t>0?sale(tr(t,0,.22))*(1-tr(t,3.3,3.6)):0,av=t>0?t*230:0,ag=T*22+av*1.25,sal=tr(t,.42,1),aire=arco(sal),nx=w*.36+fz*w*.06+aire*w*.04,olaY=x=>142+sen(x*.045+ag*.05)*(3+fz*6),ny=olaY(nx)+4-aire*70;
      if(!capa){
        const V=300,arb=[[20,1,'#2fae5b'],[96,1.2,'#22b573'],[176,.95,'#4cc46a'],[250,1.15,'#2fae5b']];
        for(const q of [-1,0,1,2])for(const [x,s,co] of arb){const X=x+q*V-(av*.7)%V;if(X>-50&&X<w+50)arbol(c,X,132,s,co,'#9af0ae')}
        // cabaña, solo una vez por vuelta
        const X=w*.8-av*.7;if(X>-60){caja_(c,X-26,84,52,44,2);pinta(c,'#c9803f',2.8);for(let i=0;i<3;i++)raya(c,2,'#8a5020',X-24,95+i*11,X+24,95+i*11);caja_(c,X-8,100,16,28,2);pinta(c,'#5a3416',2.4);poli(c,X-36,88,X,58,X+36,88);pinta(c,'#e0483e',2.8)}
        c.fillStyle='#8be04e';c.fillRect(0,126,w,12);
        c.beginPath();c.moveTo(0,200);for(let x=0;x<=w+8;x+=8)c.lineTo(x,olaY(x)-6);c.lineTo(w+8,200);c.closePath();c.fillStyle='#2ba8ff';c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();for(let x=0;x<=w+8;x+=8)c.lineTo(x,olaY(x)-6);c.stroke();
      }
      // tronco que viene por el agua: se salta
      const tx=w*1.35-tr(t,.12,1.1)*w*1.7;if(!capa&&t>.12&&t<1.1)en(c,tx,olaY(tx)+2,1,sen(t*8)*.08,()=>{caja_(c,-30,-11,60,22,11);pinta(c,'#b06a30',2.8);oval(c,28,0,7,10);pinta(c,'#f0c58a',2.6);oval(c,28,0,3,5);c.lineWidth=1.8;c.stroke();palo(c,-10,-11,-12,-17,-8,-22,4,'#b06a30');oval(c,-4,-25,6,4,-.4);pinta(c,'#4cc46a',2)});
      if(capa===(fz>.05?1:0)){
        const zx=t>0?mez(w+60,w*.79,sale(tr(t,.6,1.05)))+sen(t*3)*7:w*.86,zy=olaY(zx)+22;
        if(t>.6||t<=0){
          c.save();c.beginPath();c.rect(-200,-200,900,200+olaY(zx)+8);c.clip();
          recorte(c,()=>muneco(c,{x:zx,y:zy+12,s:.8,dir:t>0?(Math.cos(t*7)>0?1:-1):-1,z:'comun',T,mira:t>0?.3:.6,cara:'',boca:t>0?1:.4,incl:sen(T*4)*.16,ojos:t>0?[sen(t*9),Math.cos(t*9)]:[.8,0],bi:t>0?[-24,-76+sen(T*19)*7]:null,bd:t>0?[24,-76-sen(T*19)*7]:null}),3.4);c.restore();
          recorte(c,()=>en(c,zx,olaY(zx)+1,.95,sen(T*4)*.12,()=>{oval(c,0,0,28,10);pinta(c,'#ffe14d');if(!borde){oval(c,0,-3,16,4);lleno(c,'#e8a800')}oval(c,-26,-15,9);pinta(c,'#ffe14d');poli(c,-33,-16,-43,-12,-33,-10);pinta(c,'#ff8a1a',2);if(!borde){oval(c,-28,-18,2);lleno(c,TINTA)}}),3);
        }
        recorte(c,()=>{cajaS(c,nx,ny+16,1.02,fz*(-.1+sen(t*10)*.05)-aire*.22);muneco(c,{x:nx+(fz?-aire*8:0),y:ny-22-aire*7,s:.92,T,mira:.45,cara:aire>.1?'grito':fz>.1?'risa':'feliz',ojos:[.8,aire?.5:0],incl:fz*(-.12+sen(t*10)*.06),pies:fz>.1?[[-15,0],[13,0]]:null,bi:fz>.1?[-32,-50+sen(t*11)*7]:[-20,-21],bd:fz>.1?[32,-54-sen(t*11)*7]:[20,-21]})});
        if(fz>.3&&aire<.1)for(let i=0;i<5;i++){const q=(t*4+i/5)%1;c.globalAlpha=1-q;oval(c,nx-26-q*30,ny+8-arco(q)*(16+i*4),5-q*2);c.fillStyle='#fff';c.fill();c.lineWidth=1.6;c.strokeStyle='#2ba8ff';c.stroke();c.globalAlpha=1}
        const sp=tr(t,1,1.4);if(sp>0&&sp<1)for(let i=0;i<11;i++){const a=PI+i/10*PI;c.globalAlpha=1-sp;oval(c,nx+Math.cos(a)*64*sale(sp),ny+10+sen(a)*50*sale(sp)+sp*sp*46,7-sp*3);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#2ba8ff';c.stroke();c.globalAlpha=1}
      }
    },
    arriba(c,w,{t,T}){ // el agua de adelante
      const fz=t>0?sale(tr(t,0,.22))*(1-tr(t,3.3,3.6)):0,ag=T*22+(t>0?t*230:0)*1.25,y0=x=>164+sen(x*.05+1+ag*.05)*(3+fz*5);
      c.save();c.beginPath();c.rect(0,0,w,200);c.clip();c.beginPath();c.moveTo(0,204);for(let x=0;x<=w+8;x+=8)c.lineTo(x,y0(x));c.lineTo(w+8,204);c.closePath();c.fillStyle='#1b8be8';c.fill();c.lineWidth=4;c.strokeStyle='#9fe0ff';c.stroke();
      for(let i=0;i<5;i++){const x=w+40-((ag*1.6+i*83)%(w+90));raya(c,4,'#bfeaff',x,176+i%3*9,x+18+fz*26,176+i%3*9)}c.restore();
    }},
  // A fondo con el changuito: te llevás todo de las góndolas y el zombie pisa la banana
  shopping:{d:3.5,min:205,clave:1.12,fondo(c,w){c.fillStyle='#fff1d6';c.fillRect(0,-300,w,500);c.fillStyle='#ffc8dd';c.fillRect(0,168,w,32);c.fillStyle='#ffb0cd';for(let i=0;i<w/40+1;i++){poli(c,i*44,168,i*44+22,168,i*44+8,200,i*44-14,200);c.fill()}},
    dib(c,w,{t,T},capa){
      const on=t>0&&t<3.3?1:0,av=t>0?Math.min(t,3.3)*250:0,V=172,cx=w*.36+sale(tr(t,0,.2))*(1-tr(t,3.2,3.5))*w*.05,whee=-.2*arco(tr(t,0,.36)),bot=on?Math.abs(sen(t*19))*2.4:0,cy=176-bot,cosas=['it_guitarra','it_granada','it_zanahoria','it_jetpack','it_katana','it_bidon'];
      if(!capa){
        for(let q=0;q<4;q++){const X=q*V-(av%V)-12;if(X>w)continue;
          caja_(c,X,18,V-22,150,4);pinta(c,['#ff4f93','#12b886'][(q+Math.floor(av/V))%2],3);
          for(let f=0;f<3;f++){c.fillStyle='#fffbef';c.fillRect(X+7,38+f*42,V-36,34);for(let i=0;i<6;i++){const k=(i*7+f*5)%5,hx=X+13+i*21;caja_(c,hx,48+f*42+(k%2)*5,16,24-(k%2)*5,k%2?7:2);pinta(c,['#ffd23f','#4aa8ff','#ff8a1a','#8b5cf6','#3ddc84'][k],1.8)}raya(c,3.4,TINTA,X+7,73+f*42,X+V-29,73+f*42)}
          letra(c,'OFERTA',X+V/2-11,28,13,'#fff',0,null)}
        for(let i=0;i<5&&on;i++){const q=(t*3+i*.37)%1;raya(c,3.4,'#fff',w*(1.1-q*1.4),36+i*31,w*(1.1-q*1.4)+34,36+i*31)}
      }
      // el zombie y la banana
      const zx=t>0?w*1.5-Math.max(0,t-.1)*w*.98:w+90,pisa=tr(t,.82,1.5),pX=w*.79;
      if(capa===(pisa>0?1:0)&&t>.1&&pisa<1){const x=pisa>0?pX+pisa*26:Math.max(pX,zx);
        if(pisa<=0||pisa<.7){c.save();c.translate(pisa>0?pX-pisa*90:Math.max(pX-6,zx-40),pisa>0?182-arco(pisa)*40:186);pintarTextura(c,'it_cascara',30,pisa*9);c.restore()}
        recorte(c,()=>muneco(c,{x:x+(pisa>0?0:0),y:184-arco(pisa*.9)*74-(pisa>0?34*arco(pisa):0),s:.88,dir:-1,z:'comun',T,mira:.5,cara:pisa>0?'golpe':'',paso:pisa>0?null:t*15,incl:pisa*7.4,pies:pisa>0?[[-18,-2],[20,-6]]:null,bi:pisa>0?[-30,-60]:[-20,-28],bd:pisa>0?[31,-62]:[22,-28],lleva:c=>{caja_(c,-9,3,18,18,3);pinta(c,'#ff4f93',2)},llevaI:c=>{caja_(c,-9,3,18,18,3);pinta(c,'#4aa8ff',2)}}));
        if(pisa>0)golpe(c,pX-6,176,30,pisa/.5);
      }
      if(capa!==1)return;
      const lleno_=Math.min(cosas.length,Math.floor(Math.max(0,t-.3)/.3));
      recorte(c,()=>en(c,cx,cy,1,whee,()=>{
        muneco(c,{x:-2,y:-14,s:.96,T,mira:.5,cara:on?t<.3?'grito':'risa':'feliz',ojos:[.8,0],incl:on?-.1:0,bi:on?[-24,-80+sen(t*17)*6]:[-19,-42],bd:on?[28,-78-sen(t*17)*6]:[22,-42]});
        for(const l of [-20,22]){oval(c,l,2,6.5);pinta(c,'#3a3f63');if(!borde){oval(c,l,2,2.4);lleno(c,'#fff');if(on)raya(c,2,'#fff',l,2,l+Math.cos(t*30)*5,2+sen(t*30)*5)}}
        palo(c,-24,-6,0,-6,26,-6,3,'#8d95b8');
        c.beginPath();c.moveTo(-42,-54);c.lineTo(36,-46);c.lineTo(27,-12);c.lineTo(-27,-12);c.closePath();if(borde)pinta(c);else{for(let i=0;i<lleno_;i++){c.save();c.translate(-22+i%3*21,-50-Math.floor(i/3)*15);pintarTextura(c,cosas[i],36,i*.9-.6);c.restore()}
          c.fillStyle='#dfe8ff8c';c.fill();c.lineWidth=3;c.strokeStyle=TINTA;c.beginPath();c.moveTo(-42,-54);c.lineTo(36,-46);c.lineTo(27,-12);c.lineTo(-27,-12);c.closePath();c.stroke();for(const q of [.25,.5,.75])raya(c,2.2,'#6f7bb0',mez(-41,35,q),mez(-53,-46,q),mez(-26,26,q),-13);for(const q of [.35,.68])raya(c,2.2,'#6f7bb0',mez(-41,-28,q),mez(-53,-13,q),mez(35,28,q),mez(-45,-13,q))}
        palo(c,-42,-55,-48,-58,-54,-60,5,'#ff4438');
      }));
      // las cosas saltan del estante al changuito
      if(on)cosas.forEach((k,i)=>{const q=tr(t,.08+i*.3,.38+i*.3);if(q<=0||q>=1)return;const x=mez(w*.98,cx+4,q),y=mez(66,cy-54,q)-arco(q)*66;c.save();c.translate(x,y);oval(c,0,0,21);c.fillStyle='#fff';c.fill();c.lineWidth=2.4;c.strokeStyle=TINTA;c.stroke();pintarTextura(c,k,33,q*6);c.restore()});
      if(on)for(let i=0;i<3;i++)polvo(c,cx-46-i*17,180,8,(t*4+i*.3)%1);
    }}
};
// Los controles de cada uno: se mueven y se dan vuelta, porque apretándolo se cambia
function control(c,w,h,{t,T,on},que){
  const vuelta=(t%1.8),gira=on?suave(tr(vuelta,.75,1)):0,otro=gira>.5,tecl=(que==='teclado')!==otro;
  c.save();c.translate(w/2,h/2);c.scale(Math.abs(Math.cos(gira*PI))||.01,1);c.rotate(on?sen(t*26)*.07:sen(T*1.6)*.04);
  if(que==='falta'){c.setLineDash([4,4]);silueta(c,()=>joystick(c,.86,T,0),'#1d1b4c44');c.setLineDash([]);letra(c,'?',0,0,18,'#fff',0,null)}
  else recorte(c,()=>tecl?teclado(c,.9,T,on):joystick(c,.86,T,on),2.6);
  c.restore();
}
// Al lado del título: vos y un zombie que miran lo que hacés con el mouse
function duo(c,w,h,{T,ojo}){
  const s=h/80,m=ojo(w*.5,h*.5);c.save();c.scale(s,s);const W=w/s,b=activa?1:0;
  recorte(c,()=>muneco(c,{x:W-50,y:109,s:.89,dir:-1,z:'grandote',T,mira:.35,ojos:[-m[0],m[1]],cara:'',boca:b?1:.5+sen(T*2)*.3,bi:[-27,-34],bd:[36,-62+sen(T*2.4)*5],incl:sen(T*1.7)*.05}),4);
  recorte(c,()=>muneco(c,{x:62,y:104,s:.92,T,mira:m[0]*.5,ojos:m,cara:b?'risa':'picaro',incl:sen(T*1.7+1)*.04,bd:[27,-70+sen(T*(b?15:3))*6]}),4);
  c.restore();
}
// En los anexos, un personaje grande que hace lo de esa pantalla
const MASCOTAS={
  // cambia según la solapa: lo que tenés, o lo que te corre
  ayuda(c,w,{T}){
    const tab=sobre?.dataset.tab||ayudaTab,q=T/(tab==='armas'?1.3:2),k=q%1,g=suave(k<.14?k/.14:k>.9?(1-k)/.1:1)||.01,m=w/2,nombre=(t,y)=>{c.font=LETRA(20);const px=Math.min(20,20*(w-14)/c.measureText(t).width);letra(c,t,m,y,px,'#fff',-.04)};
    if(tab==='enemigos'){const L=['comun','corredor','swat','evolucionado','grandote'],z=L[Math.floor(q)%5];
      c.save();c.translate(m,0);c.scale(g,1);recorte(c,()=>muneco(c,{y:188,s:1.42,z,T,mira:sen(T*1.3)*.5,cara:'',boca:.6+sen(T*5)*.4,incl:sen(T*2)*.06,bi:[-29,-54+sen(T*4)*8],bd:[31,-54-sen(T*4)*8]}),5);c.restore();nombre(ZT[z].name.replace('Zombie ','').toUpperCase(),14);return}
    if(tab==='jefes'){const d=JEFES[Math.floor(q)%JEFES.length];en(c,m,86,g,sen(T*2)*.05,()=>{oval(c,0,0,w*.42);c.fillStyle='#fff';c.fill();oval(c,0,0,w*.42-6);c.fillStyle='#ffdf3d';c.fill();pintarTextura(c,'jefe_'+d.id,w*.92,PI/2+sen(T*3)*.12)});
      recorte(c,()=>muneco(c,{x:m,y:262,s:1.05,T,cara:'susto',ojos:[0,-1],mira:0,bi:[-30,-72+sen(T*22)*3],bd:[30,-72-sen(T*22)*3]}));nombre(d.name.replace(/^(El|La) /,'').toUpperCase(),12);return}
    const L=tab==='armas'?['katana','minigun','guitarra','motosierra','lanzacohetes','granada','bate','laser','boomerang','lanzallamas']:Object.keys(POWERUPS),it=L[Math.floor(q)%L.length],vuela=tab==='powerups'?6+sen(T*3)*5:0;
    recorte(c,()=>muneco(c,{x:m,y:196-vuela,s:1.12,T,cara:k<.25?'susto':'risa',ojos:[0,-1],mira:0,bi:[-22,-76],bd:[22,-76]}),5);
    en(c,m,56-vuela-(1-g)*20,g,sen(T*5)*.12,()=>{oval(c,0,0,38);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=TINTA;c.stroke();oval(c,0,0,32);c.fillStyle=['#7fe3ff','#c9f36b','#ffe14d','#d9c2ff'][Math.floor(q)%4];c.fill();pintarTextura(c,'it_'+it,56)});
    nombre((ITEMS[it]||POWERUPS[it]).name.toUpperCase(),10)},
  puntajes(c,w,{T}){const q=T%3;caja_(c,w/2-38,158,76,60,5);pinta(c,'#ffd23f',3);letra(c,'1',w/2,180,30,TINTA,0,null);recorte(c,()=>muneco(c,{x:w/2,y:160-Math.abs(sen(T*5))*7,s:.98,T,cara:'risa',mira:sen(T*2)*.3,bi:[-20,-74],bd:[8,-96],lleva:c=>copa(c,-6,2,.95,sen(T*5)*.14)}),5);confeti(c,w/2,60,q,26,.9)},
  sugerencias(c,w,{T}){const q=T%3.4,luz=q>1.5&&q<3.1,m=w/2;if(luz)rayos(c,m+w*.2,34,42,9,'#fff',T*1.5);
    recorte(c,()=>muneco(c,{x:m-6,y:188,s:1.35,T,cara:luz?'risa':'picaro',mira:.3,ojos:luz?[.6,-1]:[.5,.9],est:1-arco(tr(q,1.5,1.75))*.1,bi:[-21,-30],bd:luz?[27,-72]:[31,-44],adelante:1,lleva:c=>{c.save();c.rotate(luz?.4:.5+sen(T*6)*.25);caja_(c,-3.5,-24,7,30,2);pinta(c,'#22b573',2);poli(c,-3.5,-24,0,-33,3.5,-24);pinta(c,'#ffe0b0',2);c.restore()}}),5);
    recorte(c,()=>en(c,m+w*.2,36-(luz?arco(tr(q,1.5,1.8))*8:0),luz?1:.75,sen(T*3)*.08,()=>{caja_(c,-8,11,16,12,3);pinta(c,'#8d95b8');oval(c,0,-7,20);pinta(c,luz?'#fff36b':'#e9e4d0');if(!borde)raya(c,2.4,luz?'#ff8a1a':'#b9ad86',-6,8,-7,-5,0,-1,7,-5,6,8)}),4)},
  red(c,w,e){c.save();c.translate(w*.02,14);c.scale(.95,.95);ESCENAS.enred.dib(c,w,{...e,t:e.T%4},0);ESCENAS.enred.dib(c,w,{...e,t:e.T%4},1);c.restore()},
  sala(c,w,{T}){const n=document.querySelectorAll('#ov .lugares span:not(.libre)').length;for(let i=0;i<4;i++){const x=w*(i%2?.73:.27),y=i<2?100:194,p={x,y,s:.84,T:T+i,quien:i,mira:i%2?-.3:.3};
    if(i<n)recorte(c,()=>muneco(c,{...p,y:y-Math.abs(sen(T*5+i*.8))*8,cara:'risa',bi:[-22,-62+sen(T*9+i)*8],bd:[22,-62-sen(T*9+i)*8]}),4);else{silueta(c,()=>muneco(c,p),'#93ead0');letra(c,'?',x,y-52+sen(T*3+i)*2,24,TINTA,0,null)}}}
};

// En los anexos el personaje también cuenta lo que hace el botón que apuntás: en la sala, la escena del mapa; en Volver, saluda
function dibujarMascota(c,w,e){
  const mapa=ESCENAS[sobre?.dataset.map],t=reduceMotion?1.1:(e.T-desdeSobre);
  if(mapa){const m=8,q=(w-m*2)/mapa.min,tt={t:t%mapa.d||.01,T:e.T,on:true},alto=ALTO*q;c.save();c.translate(m,(ALTO-alto)/2+17);
    caja_(c,-6,-46,w-m*2+12,alto+52,7);c.fillStyle='#fff';c.fill();c.save();caja_(c,0,-40,w-m*2,alto+40,4);c.clip();c.scale(q,q);mapa.fondo(c,mapa.min);mapa.dib(c,mapa.min,tt,0);c.restore();c.beginPath();c.rect(0,-300,w-m*2,900);c.clip();c.scale(q,q);mapa.dib(c,mapa.min,tt,1);mapa.arriba?.(c,mapa.min,tt);c.restore();return}
  if(sobre?.id==='volver'){const k=sale(lim(t*5));recorte(c,()=>muneco(c,{x:w/2+4,y:190-arco(t*3)*14,s:1.22,dir:-1,T:e.T,cara:'risa',mira:.4,bd:[31,-72+sen(e.T*15)*7],incl:-.05}),5);letra(c,'¡Chau!',w/2,30,26*rebota(k),'#fff',-.1);return}
  mascota.fn(c,w,e);
  if(sobre?.matches('.sugerir [type=submit]')){const q=(t*.9)%1;recorte(c,()=>en(c,mez(w*.3,w*.92,q),mez(140,26,q)-arco(q)*14,1.15*rebota(lim(q*4))*(1-tr(q,.6,1))||.01,-.55,()=>{poli(c,-36,-6,40,-12,-18,20);pinta(c,'#fff');poli(c,-36,-6,40,-12,-10,8);pinta(c,'#d5ecff');poli(c,-10,8,40,-12,-16,24);pinta(c,'#9fd0ff')}))}
}

/* ---------- las figuritas ---------- */
const NUM=['j1','j2','enred','ayuda','puntajes','sugerir',...Object.keys(MAPAS)],GIRO=[-2,1.6,-1.2,1.5,-1.8,1.3,-1.4,1.2,-1.7,1.1,-1];
// Los dibujos chicos van por CPU: son cientos de trazos finitos por figurita, y sin placa de video eso por la GPU emulada tarda unas ocho veces más.
// El fondo guardado también: copiar de un canvas de GPU a uno de CPU frena todo.
const CPU={willReadFrequently:true};
const estado={}; // por botón, para que siga igual cuando el menú se rearma
let turno=[],figs=[],activa=null,porMouse=false,raton=[innerWidth/2,innerHeight/2],medida='',suena=0,ultimoSon=0,reloj=0,mascota=null,anterior=null,duoC=null,sobre=null,desdeSobre=0; // sobre: el botón que se apunta en un anexo
const llave=b=>b.id||b.dataset.map;
const pide=(b,k)=>b.closest('.fg,.ctl')?k:null;

function apuntar(b,mouse){
  const s=b&&!b.disabled&&(mouse||b.id!=='volver')?b:null;if(s!==sobre){sobre=s;desdeSobre=reloj;if(mascota)mascota.sucio=true} // Volver tiene el foco de entrada: ahí solo saluda con el mouse
  const k=b&&!b.disabled?pide(b,llave(b)):null;
  if(k&&(k!==activa||mouse&&!porMouse))estado[k].nuevo=true; // si ya andaba por el foco, que igual responda al mouse
  if(k===activa){porMouse=mouse;return}
  activa=k;porMouse=mouse;if(k&&!red.rol)suena=reloj+.05;
}
const ov=$('ov');
ov.addEventListener('pointerover',e=>{const b=e.target.closest?.('button');if(b)apuntar(b,true)});
ov.addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('#ov button')){const a=document.activeElement;apuntar(a?.matches?.('#ov button:focus-visible')?a:null,false)}});
ov.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)apuntar(b,false)});
ov.addEventListener('focusout',e=>{if(!e.relatedTarget&&!porMouse)apuntar(null,false)});
ov.addEventListener('pointermove',e=>{raton=[e.clientX,e.clientY]});

const FOIL=['#ff8fd0','#ffe66b','#8dffb0','#6fdcff','#bd9bff'];
function tornasol(c,w,h,corre,rep=2){
  const L=w+h,g=c.createLinearGradient(0,0,L*.8,L*.6),n=FOIL.length*rep;for(let i=0;i<=n;i++)g.addColorStop(i/n,FOIL[(i+Math.floor(corre*FOIL.length)+500)%5]);
  return g;
}
// La forma: un rectángulo con la esquina de arriba a la derecha levantada p
function forma(c,w,h,p,r){c.beginPath();c.moveTo(r,0);if(p>2){c.lineTo(w-p,0);c.lineTo(w,p*1.1)}else{c.lineTo(w-r,0);c.quadraticCurveTo(w,0,w,r)}c.lineTo(w,h-r);c.quadraticCurveTo(w,h,w-r,h);c.lineTo(r,h);c.quadraticCurveTo(0,h,0,h-r);c.lineTo(0,r);c.quadraticCurveTo(0,0,r,0);c.closePath()}
function dibujarFig(f){
  const {c,w,h,M,u,dpr,E,esMapa,S}=f,k=Math.max(0,E.k),p=Math.max(0,k)*Math.min(w,h)*(esMapa?.19:.22),B=(esMapa?10:7)*u,pie=f.pie,iw=w-B*2,ih=h-B-pie,q=Math.min(ih/ALTO,iw/S.min),vw=iw/q,cielo=ih-ALTO*q;
  if(iw<30||ih<30){medida='';return} // todavía sin medidas (el CSS está por llegar)
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w+M*2,h+M*2);c.translate(M,M);
  const e={t:E.t,T:E.T,on:E.on,elegida:f.elegida};
  c.save();forma(c,w,h,p,9*u);c.fillStyle=f.elegida?'#c6ff3d':'#fff';c.fill();c.clip();
  if(esMapa){caja_(c,4*u,4*u,w-8*u,h-8*u,6*u);c.fillStyle=tornasol(c,w,h,raton[0]/innerWidth+(k>.1?reduceMotion?0:E.T*.5:0));c.fill();c.fillStyle='#fff';caja_(c,B-2*u,h-pie-1,iw+4*u,pie-7*u,5*u);c.fill()}
  caja_(c,B,B,iw,ih,5*u);c.clip();
  if(!f.fondo||f.fondo.width!==Math.ceil(iw*dpr)||f.fondo.height!==Math.ceil(ih*dpr)){const l=f.fondo=document.createElement('canvas');l.width=Math.ceil(iw*dpr);l.height=Math.ceil(ih*dpr);const x=l.getContext('2d',CPU);x.scale(dpr,dpr);x.translate(0,cielo);x.scale(q,q);S.fondo(x,vw)}
  c.drawImage(f.fondo,B,B,iw,ih);
  c.translate(B,B+cielo);c.scale(q,q);S.dib(c,vw,e,0);c.restore();
  c.save();c.translate(B,B+cielo);c.scale(q,q);S.dib(c,vw,e,1);S.arriba?.(c,vw,e);c.restore();
  // el brillo que sigue al mouse
  if(k>.02){
    const mx=porMouse?lim((raton[0]-f.x)/w):.5+sen(E.T*1.6)*.5,my=porMouse?lim((raton[1]-f.y)/h):.5;
    c.save();forma(c,w,h,p,9*u);c.clip();
    if(esMapa){c.globalCompositeOperation='overlay';c.globalAlpha=.34*lim(k);const g=c.createLinearGradient(mx*w-w*.6,my*h-h*.5,mx*w+w*.6,my*h+h*.5);[0,.2,.4,.6,.8,1].forEach((s,i)=>g.addColorStop(s,i===0||i===5?'#fff0':FOIL[i-1]));c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}
    c.globalAlpha=.2*lim(k);const bx=mx*w*1.3-w*.1;poli(c,bx,-5,bx+w*.12,-5,bx+w*.12-h*.45,h+5,bx-h*.45,h+5);c.fillStyle='#fff';c.fill();poli(c,bx+w*.16,-5,bx+w*.19,-5,bx+w*.19-h*.45,h+5,bx+w*.16-h*.45,h+5);c.fill();c.restore();
  }
  if(E.pega>0){c.globalAlpha=E.pega*.8;forma(c,w,h,p,9*u);c.fillStyle='#fff';c.fill();c.globalAlpha=1}
  if(p>2){ // la esquina doblada: el dorso del papel
    const ax=w-p,by=p*1.1,dx=p,dy=by,L=dx*dx+dy*dy,n=((w-ax)*dy-(0)*dx)/L,cx=w-2*n*dy,cy=2*n*dx;
    poli(c,ax-2*u,3*u,cx-5*u,cy+7*u,w,by+5*u);c.fillStyle='#1d1b4c33';c.fill();
    const g=c.createLinearGradient((ax+w)/2,by/2,cx,cy);g.addColorStop(0,'#aebad6');g.addColorStop(.35,'#fff');g.addColorStop(1,'#dfe5f3');
    c.beginPath();c.moveTo(ax,0);c.quadraticCurveTo(ax-p*.04,cy*.6,cx,cy);c.quadraticCurveTo(w-p*.3,by*.98,w,by);c.closePath();c.fillStyle=g;c.fill();c.lineWidth=1.2*u;c.strokeStyle='#8e9abb';c.stroke();
  }
}
function moverFig(f,dt,T){
  const {E}=f,on=f.key===activa&&!f.b.disabled;
  if(reduceMotion){const era=E.k;E.on=on;E.k=on?.6:0;E.t=on?f.S?.clave??.6:0;E.T=1;E.entra=1;E.pega=0;f.pinta=era!==E.k||f.sucia}
  else{
    if(on&&(!E.on||E.nuevo)){E.t=.001;E.v+=5}E.nuevo=false;
    if(!on&&E.on)E.t0=E.t;
    E.on=on;E.T=T+f.i*1.7;
    if(on){E.t+=dt;if(f.S&&E.t>f.S.d)E.t=.001}else if(E.t>0){E.t=Math.max(0,E.t-dt*Math.max(4,(E.t0||0)/.24))} // al soltarla, la película vuelve para atrás
    E.v+=((on?1:0)-E.k)*330*dt-E.v*17*dt;E.k+=E.v*dt;E.pega=Math.max(0,E.pega-dt*4);
    if(E.entra<1)E.entra=Math.min(1,E.entra+dt/.3);
    f.pinta=on||Math.abs(E.k)>.004||E.pega>0||E.t>0||E.entra<1||f.sucia||turno.includes(f);
  }
  if(!f.pinta)return;
  f.sucia=false;f.prox=T+.07;
  if(f.simple){f.c.setTransform(f.dpr,0,0,f.dpr,0,0);f.c.clearRect(0,0,f.w,f.h);f.c.scale(f.u,f.u);control(f.c,f.w/f.u,f.h/f.u,{t:E.t,T:E.T,on:E.on},f.simple);return}
  dibujarFig(f);
  // despegarse, y entrar pegándose de a una
  const k=E.k,n=lim(E.entra),ent=1-sale(n),ix=on&&porMouse?lim((raton[0]-f.x)/f.w)-.5:0,iy=on&&porMouse?lim((raton[1]-f.y)/f.h)-.5:0,ap=1-E.pega*.09;
  f.cuerpo.style.transform=`perspective(${900*f.u}px) translate(${(-3*k)*f.u}px,${(-9*k-ent*46)*f.u}px) rotate(${f.giro*(1-k*1.7)+ent*14}deg) rotateX(${-iy*11*k}deg) rotateY(${ix*13*k}deg) scale(${(1+k*.055+ent*.45)*ap})`;
  f.cuerpo.style.opacity=E.entra<=0?0:lim(n*3);
  f.som.style.transform=`translate(${(3+k*11)*f.u}px,${(4+k*15)*f.u}px) rotate(${f.giro}deg) scale(${1+k*.02})`;f.som.style.opacity=n<.6?0:.2+k*.06;
}
function medir(){
  const dpr=Math.min(1.5,devicePixelRatio||1),u=Math.min(innerWidth/1366,innerHeight/625);
  for(const f of figs){
    const cv=f.c.canvas;f.u=u;f.dpr=dpr;f.sucia=true;f.fondo=null;
    if(f.simple){f.w=cv.clientWidth;f.h=cv.clientHeight;f.M=0}
    else{f.w=f.b.offsetWidth;f.h=f.b.offsetHeight;f.M=52*u;f.pie=f.b.querySelector('.pie').offsetHeight;const r=f.b.getBoundingClientRect();f.x=r.left;f.y=r.top;cv.style.width=f.w+f.M*2+'px';cv.style.height=f.h+f.M*2+'px';cv.style.left=cv.style.top=-f.M+'px'}
    cv.width=Math.ceil((f.w+f.M*2)*dpr);cv.height=Math.ceil((f.h+f.M*2)*dpr);
  }
  for(const l of [duoC,mascota]){if(!l||!l.isConnected||!l.clientWidth)continue;l.width=Math.ceil(l.clientWidth*dpr);l.height=Math.ceil(l.clientHeight*dpr);l.sucio=true}
}
const ojoA=l=>(x,y)=>{const r=l.getBoundingClientRect(),dx=raton[0]-r.left-x,dy=raton[1]-r.top-y,d=Math.hypot(dx,dy)||1,k=Math.min(1,d/90);return[dx/d*k,dy/d*k]};
function cuadro(dt,t){
  reloj=t;const m=[innerWidth,innerHeight,devicePixelRatio,document.documentElement.dataset.pantalla,figs.length].join();if(m!==medida){medida=m;medir()}
  if(suena&&t>=suena){suena=0;if(activa&&t-ultimoSon>.18){ultimoSon=t;sonar('lanzar')}}
  if(document.documentElement.dataset.pantalla==='menu'){
    turno=figs.filter(f=>t>=f.prox).sort((a,b)=>a.prox-b.prox).slice(0,2); // las quietas, de a dos por cuadro: si se juntan todas en el mismo, la pantalla se arrastra
    for(const f of figs)moverFig(f,dt,t);
    if(duoC&&(duoC.sucio||!reduceMotion&&t>=(duoC.prox||0))){duoC.sucio=false;duoC.prox=t+.03;const c=duoC.getContext('2d',CPU),k=duoC.width/duoC.clientWidth;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,duoC.clientWidth,duoC.clientHeight);duo(c,duoC.clientWidth,duoC.clientHeight,{T:reduceMotion?1:t,ojo:reduceMotion?()=>[.4,.3]:ojoA(duoC)})}
  }else if(mascota.fn&&mascota.clientWidth&&(!reduceMotion||mascota.sucio)){
    mascota.sucio=false;const c=mascota.getContext('2d'),z=mascota.width/mascota.clientWidth*Math.min(innerWidth/1366,innerHeight/625),alto=mascota.height+10*z,k=alto*.9/ALTO; // con aire alrededor (8 a la izquierda, 26 a la derecha, 5 % arriba y abajo), para que nada se corte
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,mascota.width,mascota.height);c.setTransform(k,0,0,k,8*z,alto*.05-5*z);if(sobre&&!sobre.isConnected)sobre=null;dibujarMascota(c,(mascota.width-34*z)/k,{T:reduceMotion?2:t,t:0,on:true});
  }
}

/* ---------- las pantallas ---------- */
const NOMBRES={j1:'1 jugador',j2:'2 en esta PC',enred:'Jugar en red',ayuda:'Ayuda',puntajes:'Puntajes',sugerir:'Tu idea'};
const n2=i=>String(i+1).padStart(2,'0');
function fig(id,d,{atr='',mapa,pie='',clase=''}={}){
  const i=NUM.indexOf(id);
  return`<button ${mapa?`data-map="${id}"`:`id="${id}"`} class="fg ${clase}" ${atr}><i class="hueco"><b>${n2(i)}</b></i><i class="som"></i><span class="cuerpo"><canvas></canvas><span class="pie"><b>${mapa?mapa.nombre:NOMBRES[id]}</b>${pie}</span></span></button>`;
}
const COLORES=['#ff4438','#1f6feb','#12b886','#ff4f93','#8b5cf6','#ff8a1a'];
const letras=(t,d)=>`<span class="ren">${[...t].map((l,i)=>`<i style="--c:${COLORES[(i*2+d)%6]};--g:${[-6,4,-3,7,-5,3][(i+d)%6]}deg;--n:${i+d}">${l}</i>`).join('')}</span>`;
const tecla=t=>`<kbd>${t}</kbd>`;
let habiaMapas=true;
registrarMenu({
  html(d){
    const off=d.falta?'disabled':'',grupo=L=>`<p class="ley">${L.map(x=>`<span>${x}</span>`).join('')}</p>`;
    const ayT=grupo(['<b>Teclado</b>','WASD'.replace(/./g,tecla)+' moverte','<kbd>Mouse</kbd> apuntar','<kbd>Clic</kbd> usar',tecla('E')+' abrir caja',tecla('F')+' lanzar',tecla('1')+'…'+tecla('0')+' elegir',tecla('P')+' pausa',tecla('H')+' ayuda']);
    const ayJ=grupo(['<b>Joystick</b>','palancas: moverte y apuntar',tecla('RT')+' usar',tecla('LT')+' lanzar',tecla('A')+' abrir caja',tecla('LB')+tecla('RB')+' elegir',tecla('Start')+' pausa']);
    return`<div class="alb${d.repetida?'':' entra'}">
      <section class="pag izq">
        <div class="cab"><h2 aria-label="Cajas Aleatorias">${letras('CAJAS',0)}${letras('ALEATORIAS',3)}</h2><canvas class="duo" aria-hidden="true"></canvas></div>
        <div id="jugadores">
          <div class="modos">${fig('j1',d,{atr:`aria-pressed="${!d.dos}"`,clase:d.dos?'':'on',pie:'<u></u>'})}${fig('j2',d,{atr:`aria-pressed="${d.dos}"`,clase:d.dos?'on':'',pie:'<u></u>'})}${fig('enred',d,{atr:off})}</div>
          ${d.dos?`<div class="ctls">${d.controles.map(k=>`<button id="control${k.n}" class="ctl" style="--col:${k.color}" data-que="${k.falta?'falta':k.texto.toLowerCase().includes('teclado')?'teclado':'joystick'}" ${k.falta?'disabled':'title="Tocalo para cambiarlo"'}><canvas></canvas><span>${k.texto}</span></button>`).join('')}</div>`:''}
          ${d.falta?'':ayT+(d.dos||d.hayMando?ayJ:'')}
        </div>
        <div class="anx">${fig('ayuda',d,{atr:'aria-label="Ayuda: armas, powerups y enemigos"'})}${d.nube?fig('puntajes',d,{atr:'aria-label="Mejores puntajes"'})+fig('sugerir',d,{atr:'aria-label="Sugerencias"'}):''}</div>
      </section>
      <section class="pag der">
        ${d.falta?'<p class="avi"><b>¡Te falta el joystick!</b> Conectalo y apretale cualquier botón.</p>':'<h3>Elegí el mapa <em>las difíciles</em></h3>'}
        <div class="mapas">${d.mapas.map(m=>fig(m.id,d,{mapa:m,clase:'mapa',atr:`${off} aria-label="${m.nombre}. ${m.desc} Récord: ${m.record}"`,pie:`<small>Récord${d.dos?' de a 2':''}: <strong>${m.record}</strong></small>`})).join('')}</div>
      </section></div>`;
  },
  alMontar(raiz,d){
    anterior='menu';duoC=raiz.querySelector('.duo');medida='';mascota.fn=null;
    const llegaron=!d.falta&&!habiaMapas;habiaMapas=!d.falta;
    figs=[...raiz.querySelectorAll('.fg,.ctl')].map((b,j)=>{
      const key=llave(b),i=NUM.indexOf(key),cv=b.querySelector('canvas'),E=estado[key]||={k:0,v:0,t:0,T:0,on:false,entra:0,pega:0};
      if(!d.repetida||llegaron&&b.dataset.map){E.entra=-j*.09;if(!d.repetida)E.k=E.v=E.t=0}
      const f={b,key,i:Math.max(0,i),E,c:cv.getContext('2d',CPU),S:ESCENAS[key],esMapa:!!b.dataset.map,elegida:b.classList.contains('on'),giro:GIRO[i]||0,simple:b.dataset.que,cuerpo:b.querySelector('.cuerpo'),som:b.querySelector('.som'),prox:0,sucia:true};
      b.addEventListener('click',()=>{
        E.pega=1;sonar('caja');if(!b.dataset.map)return;
        salir(cv,b.getBoundingClientRect());
      });
      return f;
    }).filter(f=>!f.b.disabled||f.simple);
    if(activa&&!figs.some(f=>f.key===activa))activa=null;
  },
  alMostrar(p,raiz){
    const m={red:'red',sala:'sala',ayuda:'ayuda',puntajes:'puntajes',sugerencias:'sugerencias'}[p];figs=[];activa=sobre=null;duoC=null;if(!m){anterior=p;return}
    mascota.fn=MASCOTAS[m];medida='';
    if(p==='sala')for(const b of raiz.querySelectorAll('[data-map]'))b.addEventListener('click',()=>salir(null,b.getBoundingClientRect()));
    if(anterior!==p&&!reduceMotion)pasarHoja();
    raiz.classList.remove('llega');if(anterior!==p){void raiz.offsetWidth;raiz.classList.add('llega')}
    anterior=p;
  }
});
function pasarHoja(){
  document.querySelector('.fgHoja')?.remove();const h=document.createElement('div');h.className='fgHoja';ov.appendChild(h);
  const fuera=()=>h.remove();h.onanimationend=fuera;setTimeout(fuera,700);
}
// La salida: la partida ya empezó abajo; la hoja del álbum, con la figurita en el medio, se despega y la deja ver
function salir(cv,r){
  if(reduceMotion)return;document.querySelector('.fgSale')?.remove();
  const d=document.createElement('div');d.className='fgSale';d.innerHTML='<div class="hoja"></div><div class="doblez"></div>';
  if(cv?.width){const n=document.createElement('canvas');n.width=cv.width;n.height=cv.height;n.getContext('2d').drawImage(cv,0,0);n.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;width:${cv.style.width};height:${cv.style.height};--x:${innerWidth/2-r.left-r.width/2}px;--y:${innerHeight/2-r.top-r.height/2}px`;d.firstChild.appendChild(n)}
  document.body.appendChild(d);setTimeout(()=>d.remove(),520);
}
$('ovf').innerHTML='<div class="mesa"></div><div class="tapa"><div class="papel"></div><canvas class="masc"></canvas></div>';
mascota=document.querySelector('#ovf .masc');
cadaCuadro($('ovf'),cuadro);
})();
