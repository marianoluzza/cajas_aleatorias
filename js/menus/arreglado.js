// Diseño 1: el menú de siempre, arreglado. A la izquierda con quién jugás, a la derecha los mapas, arriba lo demás.
// Cada botón tiene una escena en canvas (ESCENAS): quieta está viva pero tranquila, y al apuntarla actúa lo que va a pasar si lo apretás.
// Las escenas no guardan nada: dibujan un momento, q = segundos desde que lo apuntaste. Miden en 'px de diseño' (1366×625, ver --e en el CSS).
(()=>{
const TAU=Math.PI*2,FUENTE='Bungee,Rubik,sans-serif',MARGEN=40; // MARGEN: cuánto se sale el dibujo del botón (el helicóptero, lo que salta)
const lim=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mez=(a,b,k)=>a+(b-a)*k,tramo=(q,a,b)=>lim((q-a)/(b-a));
const frena=k=>1-(1-k)**3,rebote=k=>k<=0?0:1+2.7*(k-1)**3+1.7*(k-1)**2,azarDe=i=>{const s=Math.sin(i*12.9898+4.1)*43758.5453;return s-Math.floor(s)};
const enCurva=(k,alto)=>-4*alto*k*(1-k); // un salto: 0 al empezar y al terminar
const escala=()=>Math.max(.6,Math.min(innerWidth/1366,innerHeight/625));

/* ---------- pinceles ---------- */
// s = tamaño de la textura; el cuerpo ocupa casi la mitad. paso = fase del trote (0 = quieto)
function fig(c,clave,x,y,s,ang=0,paso=0,alfa=1){
  if(alfa<=0)return;
  c.save();c.globalAlpha*=alfa;c.translate(x,y);
  c.fillStyle='#0004';c.beginPath();c.ellipse(s*.03,s*.05,s*.2,s*.21,0,0,7);c.fill();
  if(paso)c.translate(0,-Math.abs(Math.sin(paso))*s*.04);
  c.rotate(ang+(paso?Math.sin(paso)*.16:0));pintarTextura(c,clave,s);c.restore();
}
function cosa(c,clave,x,y,s,ang=0,sx=1,sy=1){c.save();c.translate(x,y);c.scale(sx,sy);pintarTextura(c,clave,s,ang);c.restore()}
function sombra(c,x,y,r,a=.3){c.fillStyle=`rgba(0,0,0,${a})`;c.beginPath();c.ellipse(x,y,r,r*.5,0,0,7);c.fill()}
function letra(c,t,x,y,px,col='#fff',ang=0,k=1){
  if(k<=0)return;
  c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);c.font=`400 ${px}px ${FUENTE}`;c.textAlign='center';c.textBaseline='middle';
  c.lineJoin='round';c.lineWidth=px*.28;c.strokeStyle='#1b1d22';c.strokeText(t,0,0);c.fillStyle=col;c.fillText(t,0,0);c.restore();
}
function polvo(c,x,y,k,s=1,col='#e8dcc0'){
  if(k<=0||k>=1)return;
  c.save();c.fillStyle=col;c.globalAlpha*=(1-k)*.75;
  for(let i=0;i<7;i++){const a=i/7*TAU+.4,d=frena(k)*24*s;circ(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.7,(8*(1-k)+2)*s)}
  c.restore();
}
function golpe(c,x,y,k,r=26,col='#ffd23f'){
  if(k<=0||k>=1)return;
  c.save();c.translate(x,y);c.rotate(k*.6);c.globalAlpha*=1-k*k;
  for(const [q,co] of [[1,col],[.55,'#fff']]){c.fillStyle=co;c.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,d=frena(k)*r*q*(i%2?.45:1);c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.fill()}
  c.restore();
}
const COLORES=['#ff6a1a','#ffd23f','#4aa8ff','#5be08f','#f2efe8','#e27fb0'];
function papelitos(c,x,y,k,n=18,fuerza=110,cae=150){
  if(k<=0||k>=1)return;
  c.save();c.globalAlpha*=lim((1-k)*3);
  for(let i=0;i<n;i++){
    const a=-Math.PI/2+(azarDe(i)-.5)*2.6,v=fuerza*(.45+azarDe(i+40)*.7);
    c.save();c.translate(x+Math.cos(a)*v*k,y+Math.sin(a)*v*k+cae*k*k);c.rotate(k*9*(azarDe(i+7)-.5)+i);c.scale(1,Math.cos(k*14+i));
    c.fillStyle=COLORES[i%COLORES.length];c.fillRect(-4,-2.5,8,5);c.restore();
  }
  c.restore();
}
function rayas(c,x,y,n,largo,q){ // líneas de velocidad, hacia atrás (a la izquierda)
  c.save();c.strokeStyle='#ffffffaa';c.lineWidth=2.5;c.lineCap='round';c.beginPath();
  for(let i=0;i<n;i++){const f=(q*4+azarDe(i))%1,yy=y+(i-(n-1)/2)*9;c.moveTo(x-f*largo*.6,yy);c.lineTo(x-f*largo*.6-largo*(.3+azarDe(i+3)*.4),yy)}
  c.stroke();c.restore();
}
function aro(c,x,y,r,col){c.save();c.strokeStyle=col;c.lineWidth=3.5;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.restore()}
function helice(c,x,y,s){ // el helicóptero que tira cajas: en el juego solo se ve su sombra
  c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.strokeStyle='#26301a';c.lineWidth=3;
  c.fillStyle='#5d6b31';c.beginPath();c.roundRect(-86,-5,62,10,4);c.fill();c.stroke();c.beginPath();c.roundRect(-92,-17,10,34,4);c.fill();c.stroke();
  c.fillStyle='#3d4622';c.fillRect(-20,-28,44,5);c.fillRect(-20,23,44,5);
  c.fillStyle='#7c8d42';c.beginPath();c.ellipse(4,0,38,20,0,0,7);c.fill();c.stroke();
  c.fillStyle='#9fd3e6';c.beginPath();c.ellipse(24,0,15,13,0,0,7);c.fill();c.stroke();c.fillStyle='#fff9';c.beginPath();c.ellipse(28,-5,5,3,.4,0,7);c.fill();
  c.fillStyle='#ffd23f';c.font='400 15px '+FUENTE;c.textAlign='center';c.textBaseline='middle';c.fillText('?',-10,1);
  c.restore();
}
function aspas(c,x,y,r,a){c.save();c.translate(x,y);c.fillStyle='#ffffff22';circ(c,0,0,r);c.rotate(a);c.fillStyle='#22262bcc';for(let i=0;i<2;i++){c.rotate(Math.PI/2);c.fillRect(-r,-3,r*2,6)}c.fillStyle='#ffd23f';circ(c,0,0,4);c.restore()}
function pato(c,x,y,s,a){ // salvavidas
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.fillStyle='#0003';circ(c,3,4,27);c.strokeStyle='#ffd23f';c.lineWidth=11;c.beginPath();c.arc(0,0,20,0,7);c.stroke();c.strokeStyle='#ffe98a';c.lineWidth=3;c.beginPath();c.arc(0,0,22,2.4,4.2);c.stroke();
  c.fillStyle='#ffd23f';circ(c,29,0,9.5);c.fillStyle='#ff8c1a';c.beginPath();c.ellipse(39,0,6,4.5,0,0,7);c.fill();c.fillStyle='#1b1d22';circ(c,31,-5,2);circ(c,31,5,2);
  c.restore();
}
function carrito(c,x,y,s,tiembla){ // mira a la derecha
  c.save();c.translate(x,y+tiembla);c.scale(s,s);c.fillStyle='#0004';c.fillRect(-19,-11,44,30);
  c.fillStyle='#dfe5ea';c.beginPath();c.roundRect(-22,-15,44,30,5);c.fill();
  [['#e63946',-14,-8],['#2a9d8f',-3,-9],['#ffd23f',9,-7],['#ff8c1a',-13,5],['#8e5572',0,4],['#4aa8ff',11,6]].forEach(([co,a,b])=>{c.fillStyle=co;c.fillRect(a-5,b-4,10,9)});
  c.strokeStyle='#8b96a1';c.lineWidth=2;c.beginPath();for(let i=-14;i<20;i+=9){c.moveTo(i,-15);c.lineTo(i,15)}c.moveTo(-22,0);c.lineTo(22,0);c.stroke();
  c.lineWidth=3;c.strokeStyle='#5b6670';c.beginPath();c.roundRect(-22,-15,44,30,5);c.stroke();c.strokeStyle='#e63946';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-28,-13);c.lineTo(-28,13);c.stroke();
  c.restore();
}
function mandoDibujo(c,x,y,s,a=0,palo=0,boton=0,gris){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.fillStyle=gris?'#7d828a':'#3a404a';c.strokeStyle='#14161a';c.lineWidth=2.5;c.beginPath();c.moveTo(-15,-12);c.lineTo(15,-12);c.bezierCurveTo(29,-12,32,16,24,17);c.bezierCurveTo(17,18,15,7,9,7);c.lineTo(-9,7);c.bezierCurveTo(-15,7,-17,18,-24,17);c.bezierCurveTo(-32,16,-29,-12,-15,-12);c.fill();c.stroke();
  c.fillStyle='#14161a';circ(c,-13,-2,6);c.fillStyle='#9aa3ad';circ(c,-13+Math.cos(palo)*2.5,-2+Math.sin(palo)*2.5,4);
  [['#5be08f',14,3],['#e63946',19,-2],['#4aa8ff',9,-2],['#ffd23f',14,-7]].forEach(([co,p,q],i)=>{c.fillStyle=gris?'#5a5f66':co;circ(c,p,q,i===0&&boton?4.2:2.9)});
  c.restore();
}
function tecladoDibujo(c,x,y,s,cual=-1){
  c.save();c.translate(x,y);c.scale(s,s);c.font='400 9px '+FUENTE;c.textAlign='center';c.textBaseline='middle';
  [['W',-10,-8],['A',-23,5],['S',-10,5],['D',3,5]].forEach(([t,p,q],i)=>{const b=i===cual;c.fillStyle='#999';c.beginPath();c.roundRect(p-6,q-4,12,12,3);c.fill();c.fillStyle=b?'#ff6a1a':'#f2efe8';c.beginPath();c.roundRect(p-6,q-6+(b?2:0),12,11,3);c.fill();c.fillStyle='#1b1d22';c.fillText(t,p,q+(b?2:0))});
  c.fillStyle='#f2efe8';c.strokeStyle='#777';c.lineWidth=1.5;c.beginPath();c.roundRect(15,-9,13,20,6.5);c.fill();c.stroke();c.fillStyle='#ff6a1a';c.beginPath();c.roundRect(16,-8,5.5,8,[5,0,0,0]);c.fill();
  c.restore();
}

/* ---------- el fondo de cada mapa: entero cuando está quieto, y de cerca donde pasa la acción ---------- */
const CERCA={barrio:[1500,946],fabrica:[425,440],trinchera:[1240,880],bosque:[2085,1185],shopping:[1200,372]},CW=940,CH=780; // dónde mira la cámara, y cuánto se guarda en grande
const lugares={};
function lugar(id){
  if(lugares[id])return lugares[id];
  const antes=semilla,m=crearMapa(id),[x,y]=CERCA[id],l=lugares[id]={lejos:document.createElement('canvas'),cerca:document.createElement('canvas'),x:lim(x-CW/2,0,W-CW),y:lim(y-CH/2,0,H-CH),rios:m.rios,belts:m.belts};semilla=antes;
  l.lejos.width=720;l.lejos.height=480;const p=l.lejos.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(m.canvas,0,0,720,480);
  l.cerca.width=CW;l.cerca.height=CH;l.cerca.getContext('2d').drawImage(m.canvas,-l.x,-l.y);m.canvas.width=0;
  return l;
}
// Pinta el mapa con la cámara entre 'entero' (a=0) y 'de cerca' (a=1). Devuelve cómo pasar del mundo a la pantalla
function camara(c,id,w,h,a,t){
  const l=lugar(id),[fx,fy]=CERCA[id],z0=Math.max(w/W,h/H)*1.1,z1=Math.max(.58,w/535),z=z0*(z1/z0)**a,mx=w/2/z,my=h/2/z;
  const x=lim(mez(W/2+Math.sin(t*.22+fx)*120,fx,a),mx,W-mx),y=lim(mez(H/2+Math.cos(t*.17+fx)*80,fy,a),my,H-my);
  const X=v=>(v-x)*z+w/2,Y=v=>(v-y)*z+h/2;
  c.imageSmoothingQuality='medium';c.drawImage(l.lejos,X(0),Y(0),W*z,H*z);
  if(a>.02)c.drawImage(l.cerca,X(l.x),Y(l.y),CW*z,CH*z);
  // vuelve a pintar un pedazo del mapa encima de lo ya dibujado (un techo, un puente)
  const encima=(bx,by,bw,bh)=>c.drawImage(l.cerca,bx-l.x,by-l.y,bw,bh,X(bx),Y(by),bw*z,bh*z);
  return{l,z,X,Y,encima};
}
function enCamino(pts,k){ // un punto del camino, y para dónde va
  let L=0;const ls=pts.slice(1).map((p,i)=>{const d=Math.hypot(p.x-pts[i].x,p.y-pts[i].y);L+=d;return d});
  let r=lim(k)*L,i=0;while(i<ls.length-1&&r>ls[i])r-=ls[i++];
  const a=pts[i],b=pts[i+1],f=lim(r/ls[i]);return{x:mez(a.x,b.x,f),y:mez(a.y,b.y,f),a:Math.atan2(b.y-a.y,b.x-a.x)};
}
const pts=(...n)=>Array.from({length:n.length/2},(_,i)=>({x:n[i*2],y:n[i*2+1]}));
function cintas(c,K,belts,clave,v,q,desde=-1e9,hasta=1e9){
  for(const b of belts){
    const x0=Math.max(b.x,desde),x1=Math.min(b.x+b.w,hasta),y=K.Y(b.y),h=b.h*K.z,t=120*K.z;if(x1<=x0||y>900||y+h<-50)continue;
    c.save();c.beginPath();c.rect(K.X(x0),y,(x1-x0)*K.z,h);c.clip();c.translate(K.X(b.dir>0?x0:x1),y+h/2);c.scale(b.dir,1);
    for(let x=((q*v)%120)*K.z-t;x<(x1-x0)*K.z+t;x+=t)cosa(c,clave,x+t/2,0,t+.6);
    c.restore();
  }
}

/* ---------- escenas ---------- */
// Cada una: (c, w, h, q, a, t, mira). a = cuánto está apuntada (0 a 1). mira(x,y) = ángulo de ese punto hacia el mouse.
// Lo que va en S.afuera se dibuja sin recortar, por encima del borde del botón.
const calle=(c,w,h)=>{ // un pedacito de El Barrio
  const l=lugar('barrio');c.drawImage(l.cerca,1429-w*.8-l.x,1048-h*.8-l.y,w*1.6,h*1.6,0,0,w,h);
};
const MAPA_ESCENA={
  barrio:{quieto(c,K,t,s){
      [['z_comun',pts(0,552,2400,552),23,0],['z_corredor',pts(2400,1048,0,1048),17,.4],['z_grandote',pts(971,0,971,1600),25,.3],['z_comun',pts(1887,1600,1887,0),21,.6],['z_lobo',pts(0,1048,2400,1048),12,.1]].forEach(([k,p,d,o])=>{const e=enCamino(p,(t/d+o)%1);fig(c,k,K.X(e.x),K.Y(e.y),s,e.a,t*7+o*9)});
      const e=enCamino(pts(513,0,513,552,1429,552,1429,1600),(t/14+.35)%1);fig(c,'jugador_normal',K.X(e.x),K.Y(e.y),s*1.1,e.a,t*11);
    },
    accion(c,K,q,s,S){ // dobla en la esquina, se esconde atrás de la casa y los zombies siguen de largo
      const T=4.8;q%=T;const ida=pts(1275,1048,1429,1048,1429,812,1576,812),k=q<1.15?q/1.15:q<3.7?1:1-(q-3.7)/1.1,e=enCamino(ida,k),corre=k<1;
      const asoma=q>1.5&&q<3.5?Math.max(0,Math.sin((q-1.5)*4.2))*15:0;
      fig(c,'jugador_normal',K.X(e.x),K.Y(e.y-(corre?0:asoma)),s,corre?(q<2?e.a:e.a+Math.PI):Math.PI/2+Math.sin(q*3)*.4,corre?q*20:0);
      if(corre)polvo(c,K.X(e.x)-(q<2?16:0),K.Y(e.y)+8,(q*5)%1,.5);
      K.encima(1500,829,158,132);
      ['z_comun','z_corredor','z_grandote','z_comun'].forEach((z,i)=>{
        const lleg=1628-i*62,x=q<1.7?mez(1215-i*70,lleg,frena(lim((q-.1)/1.6))):q<3.2?lleg:lleg+(q-3.2)**2*420,y=1048+[0,24,-14,14][i],busca=q>1.7&&q<3.2;
        fig(c,z,K.X(x),K.Y(y),s*(i===2?1.25:1),busca?Math.sin(q*5+i*2)*1.1:0,busca?0:q*13+i);
        if(busca)letra(c,'?',K.X(x)+4,K.Y(y)-30-Math.abs(Math.sin(q*6+i))*6,24,'#ffd23f',Math.sin(q*5+i)*.2,rebote(tramo(q,1.7+i*.1,2+i*.1)));
      });
      if(asoma>3)S.afuera(()=>letra(c,'¡JE JE!',K.X(1576)+62,K.Y(800),17,'#fff',-.08,rebote(lim(asoma/12))));
    }},
  fabrica:{quieto(c,K,t,s){
      cintas(c,K,K.l.belts,'cinta',120,t);
      K.l.belts.forEach((b,i)=>{for(let j=0;j<4;j++){const k=(t/15+j/4+i*.09)%1,x=b.dir>0?b.x+k*b.w:b.x+b.w-k*b.w;cosa(c,'it_caja',K.X(x),K.Y(b.y+32),s*.42)}});
      const e=enCamino(pts(200,600,2200,600),(t/24+.2)%1);fig(c,'z_grandote',K.X(e.x),K.Y(e.y),s,0,t*6);
      const f=enCamino(pts(2300,1000,150,1000),(t/19+.5)%1);fig(c,'z_comun',K.X(f.x),K.Y(f.y),s,Math.PI,t*7);
    },
    accion(c,K,q,s,S){ // la máquina escupe cajas, el jugador las abre... y de la tercera sale un zombie
      cintas(c,K,K.l.belts.slice(0,1),'cinta',215,q,300,1000);
      const CADA=.85,DURA=1.3,n0=Math.floor((q+3)/CADA),ult=(q+3)%CADA,yo={x:K.X(606),y:K.Y(480)};let patea=0,abre=1;
      for(let n=n0;n>n0-4;n--){
        const e=q+3-n*CADA,z=n%3===2,k=e/DURA,X=x=>K.X(x),y=K.Y(400);
        if(k<1){const sal=lim(k*6),x=X(mez(262,572,k));if(z)fig(c,'z_comun',x,y,s*rebote(sal),Math.sin(e*9)*.5);else{sombra(c,x,y+15,17);cosa(c,'it_caja',x,y+Math.sin(e*30)*1,46*sal,Math.sin(e*7)*.08)}}
        else{
          const r=e-DURA;if(r>.85)continue;
          if(z){ // ese no: afuera de una patada
            patea=1-lim(r*3);const v=r/.75;S.afuera(()=>{fig(c,'z_comun',mez(X(572),w_()+30,v),y+enCurva(lim(v),46)-v*20,s*(1+v*.3),v*9,0,1-v*v);golpe(c,X(588),y+14,r*2.6,34);letra(c,'¡FUERA!',X(560),y-40,20,'#ff6a1a',-.1,rebote(lim(r*6))*lim((.85-r)*6))});
          }else{
            abre=lim(r*4);const sube=frena(lim(r*2.2)),it=['katana','guitarra','minigun','banana','motosierra','lanzacohetes'][n%6];
            S.afuera(()=>{papelitos(c,yo.x,yo.y-10,r*1.2,12,90,90);golpe(c,yo.x,yo.y-12,r*3,30);cosa(c,'it_'+it,yo.x,yo.y-14-sube*48,54*rebote(lim(r*5))*lim((.85-r)*7),Math.sin(r*12)*.25)});
          }
        }
      }
      const p=Math.exp(-ult*7)*Math.cos(ult*24)*.22,[mx,my,mw]=[164,334,132]; // la máquina se hincha al escupir
      c.save();c.translate(K.X(mx+mw/2),K.Y(my+mw/2));c.scale(1+p,1-p);const m=mw*K.z;c.drawImage(K.l.cerca,mx-K.l.x,my-K.l.y,mw,mw,-m/2,-m/2,m,m);c.restore();
      polvo(c,K.X(230),K.Y(350)-ult*30,ult*1.3,1.1,'#fff');
      fig(c,'jugador_normal',yo.x-patea*12,yo.y-(1-abre)*6,s,-Math.PI/2-.35-patea*.4,q*6);
    }},
  trinchera:{quieto(c,K,t,s){
      [['z_comun',pts(240,880,2300,880),24,.1],['z_grandote',pts(2100,240,240,240),26,.5],['z_swat',pts(240,1360,2100,1360),22,.3],['z_corredor',pts(240,200,240,1360),15,.7]].forEach(([k,p,d,o])=>{const e=enCamino(p,(t/d+o)%1);fig(c,k,K.X(e.x),K.Y(e.y),s,e.a,t*7+o*9)});
      const k=(t/11)%1,x=K.X(mez(-400,2800,k)),y=K.Y(620+Math.sin(k*6)*160);c.globalAlpha*=.35;cosa(c,'heli',x+10,y+22,s*1.5);c.globalAlpha/=.35;helice(c,x,y,s/110);aspas(c,x+2,y,s*.42,t*26);
    },
    accion(c,K,q,s,S){ // pasa el helicóptero, tira la caja, y adentro hay una minigun
      const T=4.4;q%=T;const w=w_(),ty=K.Y(888),bx=K.X(1225);
      const hx=mez(20,bx+14,frena(q/.42))*(q<.42)+(q>=.42)*(bx+14+(q-.42)*70+(q-.42)**2*150),hy=36+Math.sin(q*7)*3,cae=tramo(q,.36,.8),salta=q>.8&&q<1.2?enCurva((q-.8)/.4,22):0,abre=q-1.75;
      c.save();c.globalAlpha*=.3;cosa(c,'heli',hx+18,ty+18,190);c.restore();
      const jx=mez(w+34,bx+40,frena(tramo(q,.75,1.65))),tira=q>2.1&&q<3.9;
      ['z_comun','z_corredor','z_swat','z_comun'].forEach((z,i)=>{
        const llega=2.25+i*.36,pega=tramo(q,llega,llega+.45),x=mez(-40-i*30,bx-62-i*8,tramo(q,1.3+i*.2,llega)),y=ty+[6,-12,14,-4][i];if(q<1.3||pega>=1)return;
        if(pega>0)S.afuera(()=>{fig(c,z,x-pega*120,y+enCurva(pega,44),s*(1+pega*.2),-pega*9,0,1-pega*pega);golpe(c,x,y,pega*1.4,28)});else fig(c,z,x,y,s,0,q*12+i);
      });
      if(q>.36&&abre<.12){const e=mez(1.7,1,cae);sombra(c,bx,ty+14,20*cae+4,.35);S.afuera(()=>cosa(c,'it_caja',bx,mez(hy+14,ty,cae*cae)+salta,50*e,(1-cae)*.9,1,q>.8?1-Math.exp(-(q-.8)*9)*.35:1))}
      polvo(c,bx,ty+14,tramo(q,.8,1.3),1.5,'#b99a72');
      if(q>.75){fig(c,'jugador_normal',jx+(tira?Math.sin(q*70)*1.6:0),ty,s,Math.PI,q<1.65?q*20:0);if(q<1.65)rayas(c,jx+60,ty,3,26,q)}
      if(abre>0){
        const k=lim(abre/.4),mano=tramo(q,2.05,2.2);S.afuera(()=>{papelitos(c,bx,ty,abre/.9,20,130,150);golpe(c,bx,ty,abre*2.4,42);
          if(q<4)cosa(c,'it_minigun',mez(bx,jx-24,mano),mez(ty-44*frena(k),ty-2,mano),mez(62,50,mano)*rebote(k),0,-1,1)});
        if(tira){c.save();c.strokeStyle='#ffe98a';c.lineWidth=3;c.lineCap='round';c.beginPath();for(let i=0;i<4;i++){const f=(q*7+i/4)%1,x=jx-40-f*(jx-20),y=ty+(azarDe(Math.floor(q*7+i/4)+i*9)-.5)*26;c.moveTo(x,y);c.lineTo(x-20,y)}c.stroke();c.restore();golpe(c,jx-46,ty-2,(q*11)%1,16)}
      }
      if(hx<w+60)S.afuera(()=>{c.globalAlpha*=lim((w+44-hx)/40);helice(c,hx,hy,.95);aspas(c,hx+4,hy,50,q*34)});
    }},
  bosque:{quieto(c,K,t,s){
      [['z_comun',0,14,.1],['it_caja',0,14,.42],['z_viscosidad',0,14,.75],['z_corredor',1,12,.2]].forEach(([k,r,d,o])=>{const e=enCamino(K.l.rios[r].pts,(t/d+o)%1);cosa(c,k,K.X(e.x),K.Y(e.y),k==='it_caja'?s*.45:s*.9,t*1.5+o*9)});
      const e=enCamino(pts(100,250,650,700,300,1000,100,250),(t/16)%1);fig(c,'z_lobo',K.X(e.x),K.Y(e.y),s,e.a,t*9);const f=(t/13+.3)%1;cosa(c,'z_cuervo',K.X(mez(2600,-200,f)),K.Y(300+Math.sin(t)*90),s*.9,Math.PI,1,.7+.3*Math.sin(t*12));
    },
    accion(c,K,q,s,S){ // la corriente se lleva a todos, y el lobo corre por la orilla
      const rio=K.l.rios[1].pts,T=3.6,en=o=>enCamino(rio,.1+.8*((q/T+o)%1)),puesto=(e,d)=>[K.X(e.x-Math.sin(e.a)*d),K.Y(e.y+Math.cos(e.a)*d)];
      c.save();c.strokeStyle='#ffffff99';c.lineWidth=2.5;c.lineCap='round';c.beginPath();
      for(let i=0;i<16;i++){const k=(q*.55+i/16)%1,e=enCamino(rio,k),f=enCamino(rio,k+.022),d=(azarDe(i)-.5)*54,[x,y]=puesto(e,d),[u,v]=puesto(f,d);c.moveTo(x,y);c.lineTo(u,v)}c.stroke();c.restore();
      const moja=(x,y,o)=>{c.save();c.strokeStyle='#fffb';c.lineWidth=2;for(let i=0;i<2;i++){const k=(q*1.3+o+i/2)%1;c.globalAlpha=1-k;c.beginPath();c.ellipse(x,y,18+k*20,14+k*14,0,0,7);c.stroke()}c.restore()};
      [['z_comun',.36],['it_caja',.62],['z_grandote',.82]].forEach(([k,o],i)=>{const e=en(o),[x,y]=puesto(e,[-12,14,-4][i]);moja(x,y,o);cosa(c,k,x,y+Math.sin(q*6+i)*2,k==='it_caja'?42:s*(i===2?1.2:1),q*(i%2?2.2:-1.7)+i)});
      const e=en(.17),[x,y]=puesto(e,4),g=Math.sin(q*2.6)*.7+e.a;moja(x,y,.3);pato(c,x,y,.92,g);cosa(c,'jugador_normal',x,y,s*.86,g);
      for(let i=0;i<5;i++){const k=(q*1.8+i/5)%1;c.fillStyle='#dff3ff';circ(c,x+(azarDe(i)-.5)*66,y+8+enCurva(k,24+azarDe(i+5)*18),3.2*(1-k*.5))}
      const P=K.l.rios[1].puentes[0];c.save();c.beginPath();for(const [u,v] of [[-28,-58],[28,-58],[28,58],[-28,58]])c.lineTo(K.X(P.x+Math.cos(P.a)*u-Math.sin(P.a)*v),K.Y(P.y+Math.sin(P.a)*u+Math.cos(P.a)*v));c.clip();K.encima(P.x-70,P.y-80,140,160);c.restore(); // pasan por abajo
      const lo=enCamino(rio,.1+.8*((q/T+.1)%1)),[lx,ly]=puesto(lo,-78);fig(c,'z_lobo',lx,ly,s*1.15,lo.a,q*16);
      if((q%1.8)<1.1&&x>10&&x<w_()+10)S.afuera(()=>letra(c,'¡AAAAH!',lim(x,50,w_()-50),Math.max(10,y-42),19,'#fff',Math.sin(q*22)*.07,rebote(lim((q%1.8)*6))));
    }},
  shopping:{quieto(c,K,t,s){
      cintas(c,K,K.l.belts,'rodante',90,t);
      [['z_comun',0,.1],['z_rugbier',0,.55],['z_grandote',1,.3],['z_corredor',1,.8]].forEach(([k,b,o])=>{const B=K.l.belts[b],f=(t/16+o)%1;fig(c,k,K.X(B.dir>0?B.x+f*B.w:B.x+B.w-f*B.w),K.Y(B.y+28),s,B.dir>0?0:Math.PI)});
      const a=t*.35;fig(c,'z_viscosidad',K.X(1200+Math.cos(a)*250),K.Y(800+Math.sin(a)*190),s,a+Math.PI/2);
    },
    accion(c,K,q,s,S){ // carrera de carritos por la cinta
      cintas(c,K,K.l.belts.slice(0,1),'rodante',230,q,700,1720);
      const T=2.9;q=(q+.16)%T;const w=w_(),y=K.Y(393),en=(i,k)=>K.X(mez(930,1660,k/1.75))-i*66,x=en(0,q);
      for(let j=0;j<8;j++){const tj=.1+j*.19,k=(q-tj)/.6;if(k<=0||q>2.75)continue;const px=en(0,tj)+lim(k)*20*(azarDe(j)-.5),py=y+lim(k)*(j%2?44:-40)+enCurva(lim(k),50);
        const pinta=()=>cosa(c,'it_'+['banana','zanahoria','guitarra','botiquin','bate','whisky','granada','pistola'][j],px,py,30*lim((2.75-q)*5),k<1?k*8:j);if(k<1)S.afuera(pinta);else pinta()}
      if(x<w+70){rayas(c,x-36,y,4,52,q);fig(c,'jugador_normal',x-26,y,s,0,q*22);carrito(c,x+22,y,.95,Math.sin(q*50)*1.5)}
      ['z_corredor','z_comun','z_rugbier','z_grandote'].forEach((z,i)=>{const zx=en(i*1.28+2.1,q*1.02),zy=y+[-3,6,-6,3][i]+Math.sin(q*9+i)*3;if(zx>w+70)return;carrito(c,zx+(i===3?26:22),zy,.8,Math.sin(q*44+i)*1.5);fig(c,z,zx-22,zy,s*(i===3?1.25:1),0,q*15+i)});
      if(q>.1&&q<1.2)S.afuera(()=>letra(c,'¡PERMISO!',lim(x,60,w-50),y-44,18,'#fff',-.07,rebote(tramo(q,.1,.3))*lim((1.2-q)*8)));
    }}
};
let anchoAhora=0;const w_=()=>anchoAhora;

const ESCENAS={
  j1(c,w,h,q,a,t,mira,S){ // solo contra todos: gira con la katana y vuelan
    calle(c,w,h);const x=w*.5,y=h*.5,T=2.7,s=104;
    if(a<1){c.save();c.globalAlpha=1-a;
      [[.09,.52,'z_comun',0],[.93,.42,'z_corredor',Math.PI],[.2,.2,'z_grandote',.3],[.82,.8,'z_comun',-2.8]].forEach(([p,r,z,g],i)=>fig(c,z,w*p+Math.sin(t*1.1+i*2)*7,h*r,s*(i===2?1.15:.95),g+Math.sin(t*1.7+i)*.25));
      fig(c,'jugador_normal',x,y,s*(1+Math.sin(t*2.6)*.02),mira(x,y));c.restore()}
    if(a>0){c.save();c.globalAlpha*=a;
      const r=q%T,vuelta=r<1.5?tramo(r,.05,.62)*TAU*2+tramo(r,.95,1.5)*TAU*2:0,gira=(r>.05&&r<.62)||(r>.95&&r<1.5),salta=r>1.75&&r<2.35?enCurva((r-1.75)/.6,20):0;
      for(let i=0;i<8;i++){
        const tanda=i<4?0:.9,pega=.3+tanda+(i%4)*.055,g=i/4*TAU+(i<4?.5:1.25),cerca=46,k=(r-pega)/.55,z=['z_comun','z_corredor','z_grandote','z_swat','z_comun','z_rugbier','z_comun','z_corredor'][i];
        if(r<pega){if(i>3&&r<.35)continue;const d=mez(w*.52,cerca,tramo(r,tanda?.4:-.25,pega));fig(c,z,x+Math.cos(g)*d,y+Math.sin(g)*d*.62,s*.95,Math.atan2(-Math.sin(g)*.62,-Math.cos(g)),q*14+i)}
        else if(k<1)S.afuera(()=>{const d=cerca+frena(k)*w*.5;fig(c,z,x+Math.cos(g)*d,y+Math.sin(g)*d*.55+enCurva(k,34),s*(1+k*.25),k*10,0,1-k*k);golpe(c,x+Math.cos(g)*cerca,y+Math.sin(g)*cerca*.62,k*1.5,26)});
      }
      if(gira){c.save();c.translate(x,y);c.rotate(vuelta);for(let i=0;i<9;i++){c.strokeStyle=`rgba(255,255,255,${.75-i*.08})`;c.lineWidth=15-i;c.beginPath();c.arc(0,0,42,-i*.24-.26,-i*.24);c.stroke()}c.restore()}
      const g=gira||r<1.6?vuelta:-Math.PI/2;
      fig(c,'jugador_normal',x,y+salta,s*(1-salta*.006),g);c.save();c.translate(x,y+salta);c.rotate(g+(gira?0:-.2));c.translate(0,11);pintarTextura(c,'katana_mano',104);c.restore();
      if(r>1.6)S.afuera(()=>letra(c,'¡YO SOLO!',x,y-50,22,'#ffd23f',-.06,rebote(tramo(r,1.65,1.9))*lim((T-r)*8)));
      c.restore()}
  },
  j2(c,w,h,q,a,t,mira,S){ // entra corriendo el segundo, chocan los cinco y espalda con espalda
    c.fillStyle='#b98a58';c.fillRect(0,0,w,h);c.fillStyle='#a87a4a';for(let i=0;i*18<h;i++){c.fillRect(0,i*18,w,2);for(let x=(i%2)*46-20;x<w;x+=92)c.fillRect(x,i*18,2,18)} // el piso de una pieza, con alfombra
    c.fillStyle='#8e4a3a';c.beginPath();c.roundRect(w*.5-108,h*.5-46,216,92,14);c.fill();c.strokeStyle='#e9b44c';c.lineWidth=3;c.setLineDash([7,6]);c.beginPath();c.roundRect(w*.5-101,h*.5-39,202,78,10);c.stroke();c.setLineDash([]);
    const y=h*.5,x1=w*.37,x2=w*.63,T=4.2,r=q%T,s=104,llega=tramo(r,0,.55),pasa=T-r<.3?1-(T-r)/.3:0;
    const choca=r>.75&&r<1.15?Math.sin((r-.75)/.4*Math.PI)*20:0,pelea=r>1.35&&r<3.7,sal=enCurva(tramo(r,.62,.85),10);
    if(a<1){c.save();c.globalAlpha=(1-a)*(.55+.35*Math.sin(t*3));c.setLineDash([9,8]);c.lineDashOffset=-t*14;aro(c,x2,y,27,COLOR_J[1]);c.restore();c.save();c.globalAlpha=1-a;letra(c,'+',x2,y+1,30,COLOR_J[1],0,1+Math.sin(t*3)*.08);c.restore()}
    aro(c,x1+choca,y,27,COLOR_J[0]);
    if(a>0){c.save();c.globalAlpha*=a;
      if(pelea)for(let i=0;i<8;i++){
        const izq=i%2===0,pega=1.62+i*.25,k=(r-pega)/.5,z=['z_comun','z_corredor','z_grandote','z_comun','z_swat','z_rugbier','z_comun','z_corredor'][i],yy=y+[-12,10,8,-8,0,4,-10,12][i],px=izq?x1-78:x2+78;
        if(k<0)fig(c,z,mez(izq?-50:w+50,px,tramo(r,pega-.6,pega)),yy,s*.92,izq?0:Math.PI,q*14+i);
        else if(k<1)S.afuera(()=>{fig(c,z,px+(izq?-1:1)*k*70,yy+enCurva(k,40),s*(.92+k*.2),k*9*(izq?-1:1),0,1-k*k);golpe(c,px,yy,k*1.5,24)});
      }
      const x=mez(w+44,x2,frena(llega))-choca;aro(c,x,y,27,COLOR_J[1]);
      fig(c,'jugador_chaleco',x,y+sal,s,pelea?0:Math.PI,llega<1?q*24:0);if(llega<1)polvo(c,x+26,y+10,(r*7)%1,.7);polvo(c,x2-18,y+12,tramo(r,.5,.9),1.2);
      if(pelea)for(const [px,d] of [[x1,-1],[x,1]]){const f=(r*6+(d>0?.5:0))%1;cosa(c,'it_pistola',px+d*30,y+2,30,d>0?-.35:.35,d>0?1:-1,1);if(f<.6){c.strokeStyle='#ffe98a';c.lineWidth=3;c.beginPath();c.moveTo(px+d*(46+f*70),y);c.lineTo(px+d*(62+f*70),y);c.stroke()}golpe(c,px+d*46,y,f*1.6,13)}
      const m=(x1+x2)/2;S.afuera(()=>{golpe(c,m,y,tramo(r,.93,1.35),40);letra(c,'¡DALE!',m,y-34,23,'#ffd23f',-.07,rebote(tramo(r,.93,1.12))*lim((1.6-r)*7))});
      c.restore()}
    fig(c,'jugador_normal',x1+choca,y+(a>0?enCurva(tramo(r,.25,.5),12):0),s*(1+Math.sin(t*2.6)*.02),a>.3?(pelea?Math.PI*tramo(r,1.35,1.5):0):mira(x1,y));
  },
  enred(c,w,h,q,a,t,mira,S){ // cada uno en su compu: la señal viaja por el cable y se van prendiendo
    c.fillStyle='#1d2c44';c.fillRect(0,0,w,h);c.fillStyle='#ffffff0c';for(let i=0;i<14;i++)c.fillRect((i*31+t*9)%(w+30)-20,0,1.5,h);for(let i=0;i<5;i++)c.fillRect(0,i*30+6,w,1.5);
    const T=3.9,r=q%T,n=4,sep=w/4,y0=h/2-17,en=i=>[sep*(i+.5),y0],yc=y0+45,activo=a>.05,cuando=i=>i?.12+i*.36:-1,fiesta=activo&&r>1.55&&r<3.6;
    c.strokeStyle='#0b1220';c.lineWidth=8;c.beginPath();c.moveTo(en(0)[0],yc);c.lineTo(en(3)[0],yc);for(let i=0;i<n;i++){c.moveTo(en(i)[0],yc-14);c.lineTo(en(i)[0],yc)}c.stroke();
    c.strokeStyle='#4aa8ff';c.lineWidth=3;c.stroke();
    const viaja=activo?tramo(r,.05,1.2):(t*.22)%1;c.fillStyle='#ffe98a';for(let i=0;i<4;i++){c.globalAlpha=1-i*.22;circ(c,mez(en(0)[0],activo?en(3)[0]:en(1)[0],lim(viaja-i*.018)),yc,6-i)}c.globalAlpha=1;
    for(let i=0;i<n;i++){
      const [x,y]=en(i),d=r-cuando(i),on=i===0||(activo&&d>0&&r<T-.12),pop=activo&&i&&d>0&&d<.35?1+Math.sin(d/.35*Math.PI)*.2:1,brinca=fiesta?-Math.abs(Math.sin((r-1.55)*6+i*.8))*7:0,pw=62,ph=48;
      const pinta=()=>{c.save();c.translate(x,y+brinca);c.scale(pop,pop);
        c.fillStyle='#0b1220';c.fillRect(-5,ph/2,10,9);c.fillRect(-15,ph/2+7,30,5);c.beginPath();c.roundRect(-pw/2-4,-ph/2-4,pw+8,ph+8,8);c.fill();
        c.save();c.beginPath();c.roundRect(-pw/2,-ph/2,pw,ph,5);c.clip();c.fillStyle=on?COLOR_J[i]:'#2b3444';c.fillRect(-pw/2,-ph/2,pw,ph);
        if(on){fig(c,['jugador_normal','jugador_chaleco','jugador_superheroe','jugador_normal'][i],0,2,i===2?78:94,fiesta?Math.PI/2+Math.sin(q*9+i)*.5:i?Math.PI:activo?0:mira(x,y),fiesta?q*9:0);c.fillStyle='#fff3';c.beginPath();c.moveTo(-pw/2,-ph/2);c.lineTo(-pw/2+22,-ph/2);c.lineTo(-pw/2,ph/2-10);c.fill()}
        else letra(c,'z',Math.sin(t*2+i)*6,-((t*.5+i*.3)%1)*16+6,14+((t*.5+i*.3)%1)*7,'#8fa3c0',.1);
        c.restore();c.restore();
        if(activo&&i)golpe(c,x,y-ph/2,d/.4,24)};
      if(activo&&(pop>1||fiesta))S.afuera(pinta);else pinta();
    }
    if(fiesta)S.afuera(()=>letra(c,'¡JUNTOS!',w/2,yc+2,25,'#fff',-.05,rebote(tramo(r,1.6,1.85))*lim((2.6-r)*7)));
  },
  ayuda(c,w,h,q,a,t,mira,S){ // la lupa pasa y se ve qué es cada cosa
    c.fillStyle='#e9dfc6';c.fillRect(0,0,w,h);c.fillStyle='#0000000d';for(let i=0;i<4;i++)c.fillRect(0,9+i*14,w,2);
    const n=4,claves=['it_motosierra','z_comun','it_granada','jefe_reina'],T=3.2,r=q%T,ida=r<1.6?r/1.6:1-(r-1.6)/1.6,lx=a>.05?mez(w*.04,w*.96,ida*ida*(3-2*ida)):w*.5,ly=h*.5;
    for(let i=0;i<n;i++){const x=w*(i+.5)/n,k=a*(r>1.6?1:lim((lx-x+27)/14)),s=(i%2?84:34)*(1+a*.3*lim(1.3-Math.abs(x-lx)/28)),g=i%2?-Math.PI/2:0;
      if(k<1){c.globalAlpha=(1-k)*.8;cosa(c,sombreada(claves[i]),x,ly+(i%2?5:0),s,g);letra(c,'?',x,ly+Math.sin(t*2.4+i)*2,17,'#fff')}
      if(k>0){c.globalAlpha=k;cosa(c,claves[i],x,ly+(i%2?5:0),s,g+Math.sin(q*9+i)*.12)}c.globalAlpha=1}
    if(a>0)S.afuera(()=>{c.globalAlpha*=a;c.fillStyle='#bfe6ff2a';circ(c,lx,ly,27);aro(c,lx,ly,27,'#1b1d22');aro(c,lx,ly,24,'#fff');c.strokeStyle='#1b1d22';c.lineCap='round';c.lineWidth=10;c.beginPath();c.moveTo(lx+21,ly+21);c.lineTo(lx+36,ly+37);c.stroke();c.strokeStyle='#ff6a1a';c.lineWidth=6;c.stroke()});
  },
  puntajes(c,w,h,q,a,t,mira,S){ // sube el podio, cae la copa
    c.fillStyle='#2a3550';c.fillRect(0,0,w,h);const T=3.6,r=q%T,on=a>.02,x0=w/2,base=h+2;
    c.save();c.translate(x0,h*.4);c.rotate(t*.25);c.fillStyle=`rgba(255,210,63,${.1+a*.16})`;for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(0,0);c.lineTo(130,-15);c.lineTo(130,15);c.fill()}c.restore();
    [[1,'#c0c8d0','z_comun',18],[2,'#c98a4b','z_grandote',13],[0,'#ffd23f','jugador_normal',24]].forEach(([p,col,quien,alto])=>{
      const k=on?rebote(tramo(r,[.5,.25,0][p],[.85,.6,.35][p])):1,hh=8+(alto-8)*(on?mez(1,k,a):.45),x=x0+[0,-52,52][p],salta=on&&p===0&&r>1?-Math.abs(Math.sin((r-1)*7))*4:0;
      const pinta=()=>{fig(c,quien,x,base-hh-9+salta,p===2?76:68,p===0?-Math.PI/2+(on?0:Math.sin(t)*.3):-Math.PI/2+Math.sin(q*6+p)*.3*a,0);c.fillStyle=col;c.fillRect(x-25,base-hh,50,hh+2);c.fillStyle='#0003';c.fillRect(x-25,base-hh,50,3);if(hh>11)letra(c,String(p+1),x,base-hh/2+.5,12,'#fff')};
      if(on&&p===0)S.afuera(()=>{c.save();c.beginPath();c.rect(-60,-60,w+120,h+60);c.clip();pinta();c.restore()});else pinta();
    });
    if(on&&r>.75)S.afuera(()=>{const k=tramo(r,.75,1.1),y=mez(-34,-1,rebote(k))+(r>1.1?-Math.abs(Math.sin((r-1)*7))*4:0);copa(c,x0,y,.68,Math.sin(r*7)*.12);papelitos(c,x0,2,(r-1)/1.5,24,110,130)});
  },
  sugerir(c,w,h,q,a,t,mira,S){ // se prende la lamparita, lo escribe y sale volando
    c.fillStyle='#35604f';c.fillRect(0,0,w,h);c.fillStyle='#ffffff10';for(let i=0;i<7;i++)circ(c,(i*41+10)%w,(i*23)%h,9);
    const T=3.2,r=q%T,on=a>.02,xj=w*.2,yj=h*.74,xp=w*.66,yp=h*.52,luz=on?rebote(tramo(r,.0,.22)):0,vuela=on?tramo(r,1.75,2.7):0,vuelve=on?tramo(r,2.75,3.05):1,escribe=on?tramo(r,.35,1.4):.35,dobla=on?tramo(r,1.45,1.75):0;
    if(luz){c.fillStyle='#ffe98a44';circ(c,xj,yj-24,34*luz)}
    fig(c,'jugador_normal',xj,yj+3,80,on?-.15:mira(xj,yj));
    if(!vuela||vuelve>0&&r>2.7){const e=r>2.7&&on?rebote(vuelve):1,an=1-dobla*.55;c.save();c.translate(xp,yp);c.rotate(-.06);c.scale(e*an,e);c.fillStyle='#0003';c.fillRect(-29,-15,62,38);c.fillStyle='#fffdf4';c.fillRect(-31,-18,62,37);c.strokeStyle='#3d5a80';c.lineWidth=3;c.lineCap='round';c.beginPath();
      const lin=r>2.7&&on?0:escribe*3;for(let i=0;i<3;i++){const k=lim(lin-i);if(k>0){const y=-9+i*10;c.moveTo(-23,y);for(let x=0;x<=46*k;x+=5)c.lineTo(-23+x,y+Math.sin(x*1.3)*1.8)}}c.stroke();c.restore();
      if(!dobla){const i=Math.min(2,Math.floor(escribe*3)),k=escribe*3-i,px=xp-23+46*lim(k)+(on?Math.sin(q*40)*1.5:0),py=yp-10+i*10;c.save();c.translate(px,py);c.rotate(-.75+(on?Math.sin(q*30)*.12:0));c.fillStyle='#1b1d22';c.beginPath();c.moveTo(0,0);c.lineTo(8,-4);c.lineTo(8,4);c.fill();c.fillStyle='#ff6a1a';c.fillRect(8,-4,26,8);c.fillStyle='#f4a3c0';c.fillRect(34,-4,6,8);c.restore()}}
    if(vuela>0&&vuela<1)S.afuera(()=>{const k=vuela,x=xp+k*k*64-Math.sin(k*5)*16,y=yp-Math.sin(k*2.2)*74*k-k*16;c.save();c.globalAlpha*=lim((1-k)*4);c.translate(x,y);c.rotate(-.75*k-.15);c.fillStyle='#fffdf4';c.strokeStyle='#1b1d22';c.lineWidth=2;c.lineJoin='round';c.beginPath();c.moveTo(24,0);c.lineTo(-20,-15);c.lineTo(-10,0);c.lineTo(-20,15);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(24,0);c.lineTo(-10,0);c.stroke();c.restore()});
    if(on)S.afuera(()=>{c.save();c.translate(xj,yj-31-Math.abs(Math.sin(r*5))*2);c.scale(luz*.8,luz*.8);c.fillStyle='#ffd23f';c.strokeStyle='#1b1d22';c.lineWidth=2.5;c.beginPath();c.arc(0,-3,11,2.2,.94);c.lineTo(5,11);c.lineTo(-5,11);c.closePath();c.fill();c.stroke();c.fillStyle='#9aa3ad';c.fillRect(-5,11,10,6);c.strokeStyle='#ffd23f';c.lineWidth=3;c.lineCap='round';c.beginPath();for(let i=0;i<5;i++){const g=-Math.PI/2+(i-2)*.6;c.moveTo(Math.cos(g)*16,-3+Math.sin(g)*16);c.lineTo(Math.cos(g)*22,-3+Math.sin(g)*22)}c.stroke();c.restore()});
  },
  // qué se toca para hacer cada cosa: cuatro momentos de 2 s, y se enciende el renglón que corresponde
  demo(c,w,h,q,a,t,mira,S){
    c.fillStyle='#6aa84f';c.fillRect(0,0,w,h);c.fillStyle='#5f9a46';for(let i=0;i<30;i++)c.fillRect(azarDe(i)*w,azarDe(i+50)*h,6,3);
    const r=(t%9.2)/2.3,n=Math.floor(r),k=(r-n)*2.3,y=h*.52,s=94;S.renglon(n);
    if(n===0){const e=enCamino(pts(w*.2,h*.7,w*.2,h*.32,w*.75,h*.32,w*.75,h*.7,w*.2,h*.7),k/2.3);fig(c,'jugador_normal',e.x,e.y,s,e.a,t*15);polvo(c,e.x-Math.cos(e.a)*18,e.y-Math.sin(e.a)*18+6,(t*4)%1,.5)}
    else if(n===1){const x=w*.24,zx=w*.74,g=(k%.5)/.5;fig(c,'z_comun',zx+g*5+k*4,y,s,Math.PI,t*5);fig(c,'jugador_normal',x-(g<.2?3:0),y,s);cosa(c,'it_pistola',x+29,y+3,30,-.35);c.strokeStyle='#ffe98a';c.lineWidth=4;c.lineCap='round';if(g<.7){c.beginPath();c.moveTo(mez(x+46,zx-34,g/.7),y);c.lineTo(mez(x+62,zx-20,g/.7),y);c.stroke()}golpe(c,x+48,y,g*2,16);golpe(c,zx-20,y,(g-.65)/.35,20);
      const mx=zx,my=y;aro(c,mx,my,13,'#fff');c.fillStyle='#fff';circ(c,mx,my,2.5)}
    else if(n===2){const x=mez(w*.16,w*.42,tramo(k,0,.6)),bx=w*.58,ab=k-.8;fig(c,'jugador_normal',x,y,s,0,k<.6?t*16:0);if(ab<.1){sombra(c,bx,y+16,19);cosa(c,'it_caja',bx,y,46,k>.5?Math.sin(k*50)*.09:0)}else{papelitos(c,bx,y,ab,16,90,110);golpe(c,bx,y,ab*2,34);cosa(c,'it_katana',bx,y-frena(lim(ab*2.5))*h*.17,56*rebote(lim(ab*3)),Math.sin(ab*8)*.2)}}
    else{const x=w*.2,zx=w*.76,v=tramo(k,.45,.95);fig(c,'jugador_normal',x+(v>0?5:-4*tramo(k,.2,.4)),y,s);if(v<1){fig(c,'z_comun',zx,y,s,Math.PI,t*5);cosa(c,'it_katana',mez(x+28,zx-16,v),y+enCurva(v,14),44,v*16)}else{const m=lim((k-.95)/.8);fig(c,'z_comun',zx+m*60,y+enCurva(m,34),s,Math.PI+m*8,0,1-m);golpe(c,zx-10,y,m*1.6,36)}}
  },
  mando(c,w,h,q,a,t){const p=(t*1.6)%1;mandoDibujo(c,w/2,h/2,Math.min(w/66,h/42),Math.sin(t*9)*.07*(p<.5?1:0),t*4,p<.5)}
};
for(const id in MAPA_ESCENA)ESCENAS[id]=(c,w,h,q,a,t,mira,S)=>{
  const K=camara(c,id,w,h,a*a*(3-2*a),t),M=MAPA_ESCENA[id],s=Math.max(96,w*.31);
  if(a<1){c.save();c.globalAlpha=1-a;M.quieto(c,K,t,Math.max(54,w*.18));c.restore()}
  if(a>0){c.save();c.globalAlpha=lim(a*2);M.accion(c,K,q,s,S);c.restore()}
};
// Los controles de cada jugador: apuntarlo muestra que se cambia por el otro
for(const n of [0,1])ESCENAS['control'+n]=(c,w,h,q,a,t,mira,S)=>{
  const mando=S.el.textContent.includes('Joystick'),falta=S.el.disabled,k=a>0?(q%1.5)/1.5:0,g=a>0?tramo(k,.02,.35)-tramo(k,.55,.88):0;
  c.save();c.beginPath();c.rect(-2,-6,w+4,h+12);c.clip();
  const pinta=(m,y)=>m?mandoDibujo(c,w/2,h/2+y,.74,Math.sin(q*10)*.08*a,t*3,0,falta):tecladoDibujo(c,w/2,h/2+y,.88,a>0?Math.floor(q*5)%4:-1);
  if(falta){c.globalAlpha=.6+.4*Math.sin(t*4);pinta(true,0)}else{pinta(mando,-g*(h+14));if(g>0)pinta(!mando,(1-g)*(h+14))}
  c.restore();
};
const siluetas={};
function sombreada(clave){ // la misma textura toda oscura, guardada al lado de las del juego
  if(!escena?.textures.exists(clave))return clave;const k='arr_'+clave;if(siluetas[k])return k;
  const i=escena.textures.get(clave).getSourceImage(),tx=escena.textures.createCanvas(k,i.width,i.height),x=tx.getContext();x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#2b3040';x.fillRect(0,0,i.width,i.height);tx.refresh();TAM[k]=TAM[clave];siluetas[k]=1;return k;
}
function copa(c,x,y,s,a){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.strokeStyle='#8a5a00';c.lineWidth=2.5;c.lineJoin='round';c.fillStyle='#ffd23f';
  c.beginPath();c.arc(-13,-8,7,1.2,5);c.moveTo(20,-8);c.arc(13,-8,7,-1.9,2);c.stroke();
  c.beginPath();c.moveTo(-14,-18);c.lineTo(14,-18);c.quadraticCurveTo(13,4,3,6);c.lineTo(3,12);c.lineTo(10,16);c.lineTo(-10,16);c.lineTo(-3,12);c.lineTo(-3,6);c.quadraticCurveTo(-13,4,-14,-18);c.closePath();c.fill();c.stroke();
  c.fillStyle='#fff9';c.fillRect(-9,-14,4,11);c.restore();
}

/* ---------- que se muevan ---------- */
const JUSTO={j1:[230,112],j2:[250,112],enred:[312,104],demo:[230,120]}; // con cuánto lugar entra bien cada escena: si sobra, se agranda
const raton={x:-1,y:-1},estado={}; // estado de cada escena: sigue aunque el menú se rearme al cambiar de jugadores
addEventListener('pointermove',e=>{raton.x=e.clientX;raton.y=e.clientY},{passive:true});
const SONIDO={j1:'katana',j2:'lanzar',enred:'tk_agarrar',barrio:'zombie_herido',fabrica:'golpe_metal',trinchera:'minigun',bosque:'cebo',shopping:'boomerang',ayuda:'caja',puntajes:'curar',sugerir:'comer',control0:'mina',control1:'mina'};
let sonoA=0,porSonar=0;
function sonido(clave){ // recién si te quedás un instante, así barrer el mouse por todos no es una ametralladora
  clearTimeout(porSonar);if(!SONIDO[clave])return;
  porSonar=setTimeout(()=>{const t=performance.now();if(t-sonoA<220||$('ov').hidden)return;sonoA=t;sonar(SONIDO[clave])},70);
}
// Conecta las escenas de una pantalla. Una sola actúa a la vez: la última que apuntaste, con el mouse o con el foco
function conectar(raiz,siempre){
  const L=[...raiz.querySelectorAll('[data-esc]')].map(el=>{const cv=el.querySelector('canvas');return{el,cv,c:cv.getContext('2d'),clave:el.dataset.esc,E:siempre?{q:0,a:1}:estado[el.dataset.esc]??={q:0,a:0}}}),pie=raiz.querySelector('.pie'),dice=pie?.textContent;
  let activa=null,cuadro=0,avisado=null,foco=document.activeElement;
  const elegir=el=>{const s=el&&L.find(s=>s.el===el&&!el.disabled&&el.matches('button'))||null;if(s===activa)return;activa?.el.classList.remove('apuntado');activa=s;s?.el.classList.add('apuntado');if(s)sonido(s.clave)};
  const conFoco=()=>raiz.contains(document.activeElement)?document.activeElement.closest('[data-esc]'):null;
  raiz.addEventListener('pointerover',e=>{const b=e.target.closest('[data-esc]');if(b?.matches('button'))elegir(b)});
  raiz.addEventListener('pointerout',e=>{if(activa&&!activa.el.contains(e.relatedTarget)&&activa.el.contains(e.target))elegir(conFoco())});
  cadaCuadro(raiz,(dt,t)=>{
    if(foco!==document.activeElement){foco=document.activeElement;elegir(conFoco())} // se mira acá y no con focusin: así anda igual con la ventana sin foco (el joystick)
    cuadro++;const e=escala(),dpr=Math.min(devicePixelRatio||1,1.5),mov=!reduceMotion;let renglon=-1;
    if(pie&&avisado!==activa){avisado=activa;pie.textContent=activa?.el.dataset.dice||dice}
    L.forEach((s,i)=>{
      const E=s.E,on=siempre||s===activa,W=s.cv.parentElement.clientWidth,H=s.cv.parentElement.clientHeight,caja=s.cv.parentElement;if(!W||!H)return;
      if(on){E.q+=E.a?dt:0;E.a=Math.min(1,E.a+(1.02-E.a)*(1-Math.exp(-dt*9))+dt*.4)}else{E.a=Math.max(0,E.a-dt*5);if(E.a)E.q+=dt;else E.q=0}
      if(!mov){E.a=on?1:0;E.q=1.05;t=2.6} // sin movimiento: un momento congelado de lo que pasa
      const cw=Math.round((W+MARGEN*2*e)*dpr),ch=Math.round((H+MARGEN*2*e)*dpr),otro=s.cv.width!==cw||s.cv.height!==ch,apagado=s.el.disabled&&!s.clave.startsWith('control');
      if(!otro&&s.vez&&((!mov&&s.on===on)||apagado||(!E.a&&(cuadro+i)%2)))return; // quietas van a la mitad de cuadros; las deshabilitadas, una sola vez
      if(otro){s.cv.width=cw;s.cv.height=ch}s.vez=1;s.on=on;
      const J=JUSTO[s.clave]||(MAPA_ESCENA[s.clave]&&[300,165]),f=e*(J?lim(Math.min(W/e/J[0],H/e/J[1]),.65,1.6):1),k=f*dpr,m=MARGEN*e*dpr;
      const c=s.c,w=W/f,h=H/f,fuera=[],radio=+caja.dataset.radio||0;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cw,ch);c.setTransform(k,0,0,k,m,m);
      const mira=(x,y)=>{if(raton.x<0||!mov)return 0;const r=caja.getBoundingClientRect();return Math.atan2(raton.y-r.top-y*f,raton.x-r.left-x*f)};
      const S={el:s.el,afuera:fn=>fuera.push([fn,c.globalAlpha]),renglon:n=>renglon=n};
      anchoAhora=w;c.save();if(radio){c.beginPath();c.roundRect(0,0,w,h,s.el.matches('button')?[radio,radio,0,0]:radio);c.clip()}ESCENAS[s.clave](c,w,h,E.q,E.a,t,mira,S);c.restore();
      for(const [fn,al] of fuera){c.save();c.globalAlpha=al;fn();c.restore()}
    });
    if(renglon>=0&&raiz.dataset.renglon!==String(renglon))raiz.dataset.renglon=renglon;
  });
  // al apretar un mapa se abre una caja y atrás ya está la partida
  raiz.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.map)setTimeout(abrirCaja);else if(!b.dataset.esc||['ayuda','puntajes','sugerir','enred'].includes(b.id))sonar('mina')},true);
  elegir(L.find(s=>s.el.matches('button:hover'))?.el||conFoco());
}
function abrirCaja(){
  if(reduceMotion||!$('ov').hidden)return;
  const d=document.createElement('div');d.className='arrCaja';d.setAttribute('aria-hidden','true');d.innerHTML='<i><b>?</b></i><i><b>?</b></i>';document.body.append(d);
  [...d.children].forEach((m,i)=>m.animate([{transform:'none'},{transform:'none',offset:.18},{transform:`translateX(${i?101:-101}%) rotate(${i?5:-5}deg)`}],{duration:440,easing:'cubic-bezier(.6,0,.9,.6)',fill:'forwards'}));
  setTimeout(()=>d.remove(),450);
}
// Lo de atrás, que no para al cambiar de pantalla: zombies dando vueltas en la oscuridad y, cada tanto, una corrida
function fondo(){
  const f=$('ovf');if(f.firstChild)return;
  f.innerHTML='<canvas></canvas>';const cv=f.firstChild,c=cv.getContext('2d');let n=0,vez=0;
  const Z=Array.from({length:12},(_,i)=>({k:['z_comun','z_corredor','z_grandote','z_lobo','z_rugbier','z_evolucionado'][i%6],x:azarDe(i),y:azarDe(i+20),a:azarDe(i+40)*TAU,o:i}));
  cadaCuadro(f,(dt,t)=>{
    if(++n%2||(reduceMotion&&vez&&cv.width===innerWidth&&cv.height===innerHeight))return;
    const w=innerWidth,h=innerHeight,e=escala(),menu=document.documentElement.dataset.pantalla==='menu';if(reduceMotion)t=3;vez=1;
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}else c.clearRect(0,0,w,h);
    c.globalAlpha=.34;
    for(const z of Z){
      const vel=(z.k==='z_lobo'?34:15)*e*dt*2;z.a+=Math.sin(t*.6+z.o*3)*.012;z.x+=Math.cos(z.a)*vel/w;z.y+=Math.sin(z.a)*vel/h;
      if(z.x<-.06)z.x=1.05;if(z.x>1.06)z.x=-.05;if(z.y<-.1)z.y=1.08;if(z.y>1.1)z.y=-.08;
      fig(c,z.k,z.x*w,z.y*h,(z.k==='z_grandote'?130:104)*e,z.a,t*5+z.o);
    }
    // la corrida: atrás del título, o abajo de todo en los anexos
    c.globalAlpha=1;const T=11,r=t%T,y=menu?47*e:h-24*e,x=mez(-120*e,w+760*e,r/7.5);if(r>7.5)return;
    fig(c,'jugador_normal',x,y,100*e,r%2.6>2?Math.PI:0,t*17);if(!reduceMotion)polvo(c,x-24*e,y+9*e,(t*5)%1,.6*e);
    ['z_corredor','z_comun','z_lobo','z_comun','z_grandote','z_rugbier','z_comun'].forEach((k,i)=>fig(c,k,x-(120+i*78+Math.sin(t*2+i)*12)*e,y+[-8,7,-2,10,-4,8,-9][i]*e,(k==='z_grandote'?128:98)*e,0,t*(11+i%3)+i));
  });
}

/* ---------- el menú ---------- */
const DICE={j1:'Vos solo contra todos los zombies.',j2:'Dos en la misma compu: uno con teclado y otro con joystick, o los dos con joystick.',enred:'Cada uno en su compu. Hasta 4 jugadores.',ayuda:'Qué hace cada arma, cada powerup y cada zombie.',puntajes:'Los que llegaron más lejos.',sugerir:'¿Se te ocurrió algo para el juego? Contalo.',control0:'Tocá para cambiar de control.',control1:'Tocá para cambiar de control.'};
const boton=(id,clase,texto,attrs='')=>`<button id="${id}" class="${clase}" data-esc="${id}" data-dice="${DICE[id]}"${attrs}><span class="vista" data-radio="${clase.includes('chico')?9:12}"><canvas aria-hidden="true"></canvas></span><span class="chapa">${texto}</span></button>`;
const tecla=s=>s.split(' ').map(k=>`<kbd>${k}</kbd>`).join('');
const renglones=L=>`<ul>${L.map(([k,q])=>`<li>${k} <span>${q}</span></li>`).join('')}</ul>`;
const TECLADO=[[tecla('W A S D'),'moverse'],[tecla('Clic'),'golpear / usar'],[tecla('E'),'abrir caja'],[tecla('F'),'lanzar / soltar'],[tecla('Mouse'),'apuntar'],[tecla('1')+'…'+tecla('0'),'elegir espacio'],[tecla('P'),'pausa'],[tecla('H'),'ayuda']];
const JOYSTICK=[['Palanca izq.','moverse'],[tecla('RT'),'usar'],[tecla('A'),'abrir caja'],[tecla('LT'),'lanzar / soltar'],['Palanca der.','apuntar'],[tecla('LB RB'),'elegir espacio'],[tecla('Start'),'pausa']];

registrarMenu({
  html(d){
    const dosListas=d.dos||d.hayMando;
    return`<div class="arr${d.repetida?'':' entra'}${d.dos?' dos':''}${d.falta?' falta':''}">
    <header><h2>Cajas <span>Aleatorias</span></h2>
      <div class="extra">${boton('ayuda','sec chico','Ayuda')}${d.nube?boton('puntajes','sec chico','Mejores puntajes')+boton('sugerir','sec chico','Sugerencias'):''}</div></header>
    <section id="jugadores"><h3><i>1</i>¿Con quién jugás?</h3>
      ${boton('j1','modo'+(d.dos?'':' on'),'1 jugador',` aria-pressed="${!d.dos}"`)}${boton('j2','modo'+(d.dos?' on':''),'2 en esta PC',` aria-pressed="${d.dos}"`)}
      ${d.dos?`<div class="quienes">${d.controles.map(c=>`<button id="control${c.n}" class="control" data-esc="control${c.n}" data-dice="${DICE.control0}" style="--col:${c.color}"${c.falta?' disabled':''}><span class="vista"><canvas aria-hidden="true"></canvas></span><span>${c.texto.replace(': ',':<br>')}</span></button>`).join('')}</div>
      ${d.falta?'<p class="enchufa" data-esc="mando"><span class="vista"><canvas aria-hidden="true"></canvas></span><span><b>¡Falta un joystick!</b> Conectalo y apretale cualquier botón.</span></p>':'<p class="nota">Tocá un control para cambiarlo. Si uno cae, lo levanta un crucifijo o vuelve en la próxima oleada.</p>'}`:''}
      ${boton('enred','modo','Jugar en red',d.falta?' disabled':'')}
    </section>
    <section class="zona"><h3><i>2</i>Elegí el mapa y arrancás</h3>
      <div class="mapas">${d.mapas.map(m=>`<button data-map="${m.id}" data-esc="${m.id}" data-dice="${m.desc}"${d.falta?' disabled':''}><span class="vista" data-radio="12"><canvas aria-hidden="true"></canvas></span><span class="chapa"><b>${m.nombre}</b><small>Récord${d.dos?' de a '+cuantosJuegan:''}: ${m.record}</small></span></button>`).join('')}
        <div class="teclas${dosListas?' doble':''}" data-esc="demo"><span class="vista" data-radio="10"><canvas aria-hidden="true"></canvas></span>
          <div class="listas">${dosListas?'<h4>Teclado</h4><h4>Joystick</h4>':''}${renglones(dosListas?[...TECLADO.slice(0,6),[tecla('P'),'pausa '+tecla('H')+' ayuda']]:TECLADO)}${dosListas?renglones(JOYSTICK):''}</div></div>
      </div></section>
    <p class="pie">Agarrá las cajas sorpresa y sobreviví con lo que te toque. ¡Ojo, no podés saltar!</p></div>`;
  },
  alMontar(raiz){fondo();conectar(raiz.querySelector('.arr'))},
  alMostrar(pantalla,raiz){
    if(!['red','sala','ayuda','puntajes','sugerencias'].includes(pantalla))return;
    fondo();
    const titulo=raiz.querySelector('h2'),clave={red:'enred',ayuda:'ayuda',puntajes:'puntajes',sugerencias:'sugerir'}[pantalla];
    if(clave){const d=document.createElement('div');d.className='dibujo d-'+clave;d.dataset.esc=clave;d.innerHTML='<span class="vista" data-radio="12"><canvas aria-hidden="true"></canvas></span>';titulo.after(d);const caja=document.createElement('div');caja.className='cabeza';titulo.before(caja);caja.append(titulo,d);conectar(caja,true)}
    const M=raiz.querySelector('.maps');
    if(M){for(const b of M.children){b.dataset.esc=b.dataset.map;b.insertAdjacentHTML('afterbegin','<span class="vista" data-radio="12"><canvas aria-hidden="true"></canvas></span>')}conectar(M)}
  }
});
})();
