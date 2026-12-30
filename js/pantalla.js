// Pantalla con dos jugadores en la misma PC: una sola cámara mientras entran los dos; si se separan, dos mitades.
// Con uno solo en esta PC (también en red) hay una sola cámara. De a dos, la interfaz del mundo (barra del jefe, radar, estados)
// va en una cámara aparte, que no se mueve ni se aleja.
const COLOR_J=['#ff8a3d','#4aa8ff','#5be08f','#f2c94c'];
const ZOOM_JUNTOS=.8,ZOOM_MITAD=.85; // cuánto se aleja como mucho antes de dividirse, y el zoom de cada mitad
const pantalla={dividida:false,orden:[0,1],vistas:[],zoom:1,salto:[0,0]}; // orden: a quién le toca la izquierda y a quién la derecha
const deACuantos=()=>g.jugadores.length>1,dosAca=()=>locales().length>1;

// Centra la cámara en (x,y) sin salirse del mapa (si el mapa entra entero, queda centrado)
function apuntarCamara(cam,x,y,zoom=1){
  const w=cam.width,h=cam.height,vw=w/zoom,vh=h/zoom;
  const sx=(vw>=W?W/2:Math.max(vw/2,Math.min(W-vw/2,x)))-w/2,sy=(vh>=H?H/2:Math.max(vh/2,Math.min(H-vh/2,y)))-h/2;
  cam.setZoom(zoom);
  // el mouse, antes de la sacudida: en qué punto del mundo está
  const j=delTeclado(),de=pantalla.vistas.find(v=>v.cam===cam);
  if(mouse.sx!==undefined&&j&&!conMando(j)&&(!de||de.jugadores.includes(j))){
    j.mx=(mouse.sx-cam.x-w/2)/zoom+sx+w/2;j.my=(mouse.sy-cam.y-h/2)/zoom+sy+h/2;
  }
  const t=g.shake>0&&!reduceMotion?g.shake*4:0;
  cam.setScroll(sx+(t?R(-8,8)*t:0),sy+(t?R(-8,8)*t:0));
}
// ¿Cuánto hay que alejarse para que entren? 1 = entran sin alejarse
function cuantoAlejar(L,vw,vh){
  const xs=L.map(j=>j.x),ys=L.map(j=>j.y);
  return Math.max((Math.max(...xs)-Math.min(...xs))/(vw*.72),(Math.max(...ys)-Math.min(...ys))/(vh*.62));
}
function ubicarCamaras(sc,vw,vh,dt){acomodarCamaras(sc,vw,vh,dt);nublarCamaras(sc,dt)} // curas.js
function acomodarCamaras(sc,vw,vh,dt){
  const cam=sc.cameras.main;
  if(!dosAca()){
    if(sc.camUI){sc.cameras.remove(sc.camUI);sc.cameras.remove(sc.cam2);sc.camUI=sc.cam2=null;for(const o of sc.children.list)o.cameraFilter=0}
    pantalla.dividida=false;pantalla.vistas=[];
    const a=g.p.caido&&masCercano(activos(),g.p.x,g.p.y)||g.p; // en red, si caíste mirás a un compañero
    cam.setViewport(0,0,vw,vh);apuntarCamara(cam,a.x,a.y);return;
  }
  if(!sc.camUI){sc.cam2=sc.cameras.add(0,0,10,10);sc.camUI=sc.cameras.add(0,0,vw,vh)}
  const mios=locales();
  if(pantalla.de!==g.jugadores)Object.assign(pantalla,{de:g.jugadores,dividida:false,orden:mios.map(j=>j.n),zoom:1,salto:[0,0],enPie:0}); // partida nueva
  sc.camUI.setViewport(0,0,vw,vh);
  const enPie=mios.filter(j=>!j.caido),L=enPie.length?enPie:mios,lejos=cuantoAlejar(L,vw,vh),antes=pantalla.dividida;
  if(L.length<2)pantalla.dividida=false; // con uno caído, se ve al que queda
  else if(!antes&&lejos>1/ZOOM_JUNTOS)pantalla.dividida=true;
  else if(antes&&lejos<1)pantalla.dividida=false; // se junta bastante después, así no parpadea en el borde
  if(pantalla.dividida){
    if(!antes)pantalla.orden=L[0].x<=L[1].x?[L[0].n,L[1].n]:[L[1].n,L[0].n];
    const m=Math.floor(vw/2);
    pantalla.vistas=pantalla.orden.map((n,i)=>({cam:i?sc.cam2:cam,jugadores:[g.jugadores[n]],x:i?m+2:0,w:i?vw-m-2:m-2,h:vh}));
    for(const v of pantalla.vistas){v.cam.setViewport(v.x,0,v.w,vh);const j=v.jugadores[0];apuntarCamara(v.cam,j.x,j.y,ZOOM_MITAD)}
    sc.cam2.setVisible(true);pantalla.zoom=1;pantalla.enPie=0;
  }else{
    sc.cam2.setVisible(false);cam.setViewport(0,0,vw,vh);
    pantalla.vistas=[{cam,jugadores:mios,x:0,w:vw,h:vh}];
    const z=Math.max(ZOOM_JUNTOS,Math.min(1,1/Math.max(lejos,.01))),k=1-Math.exp(-7*dt);pantalla.zoom+=(z-pantalla.zoom)*k;
    const xs=L.map(j=>j.x),ys=L.map(j=>j.y),x=(Math.max(...xs)+Math.min(...xs))/2,y=(Math.max(...ys)+Math.min(...ys))/2,s=pantalla.salto;
    if(pantalla.enPie&&pantalla.enPie!==L.length){s[0]+=pantalla.x-x;s[1]+=pantalla.y-y} // cayó o volvió uno: la cámara va de a poco
    else{s[0]*=1-k;s[1]*=1-k}
    Object.assign(pantalla,{x,y,enPie:L.length});
    apuntarCamara(cam,x+s[0],y+s[1],pantalla.zoom);
  }
}
// Al final de cada cuadro: lo fijo en la pantalla lo ve solo la cámara de la interfaz, y el mundo solo las otras
function repartirCamaras(sc){
  if(!sc.camUI)return;
  const mundo=sc.cameras.main.id|sc.cam2.id,ui=sc.camUI.id;
  for(const o of sc.children.list)o.cameraFilter=o.scrollFactorX===0?mundo:ui;
}
// De qué lado de la pantalla va lo de cada jugador (0 izquierda, 1 derecha)
const ladoDe=p=>pantalla.orden.indexOf(p.n);

// Lo que va fijo en la pantalla para cada jugador: estados arriba, radar abajo, golpe y flecha al compañero caído
function dibujarInterfazDeCadaUno(G,vw,vh,now){
  for(const v of pantalla.vistas)flechas(G,v,now);
  for(const j of locales())con(j,p=>{
    const der=ladoDe(p),v=pantalla.vistas.find(v=>v.jugadores.includes(p));if(!v)return;
    if(p.caido)return;
    if(p.hurt>0&&pantalla.dividida)G.fillStyle(0xe63946,.2).fillRect(v.x,0,v.w,vh);
    dibujarEstados(G,der?vw-124:12);
    if(p.radar>0){const R0=Math.min(70,vw*.1);dibujarRadar(G,der?vw-R0-14:R0+14,vh-R0-34,R0,now)}
  });
  if(pantalla.dividida)G.fillStyle(0x0b0c10,1).fillRect(Math.floor(vw/2)-2,0,4,vh);
}
// Dónde está cada compañero que no se ve: el caído siempre, y en red también los demás, más chico
function flechas(G,v,now){for(const k of g.jugadores)if(!k.ausente&&!(v.jugadores.length<2&&v.jugadores[0]===k)&&(k.caido||k.control==='red'))flechaA(G,v,k,now)}
function flechaA(G,v,k,now){
  const c=v.cam,x=(k.x-c.scrollX-v.w/2)*c.zoom+v.w/2,y=(k.y-c.scrollY-v.h/2)*c.zoom+v.h/2,b=30;
  if(x>b&&x<v.w-b&&y>b&&y<v.h-b)return;
  const px=v.x+clamp(x,b,v.w-b),py=clamp(y,b,v.h-b),a=Math.atan2(y-v.h/2,x-v.w/2),q=(t,d)=>[px+Math.cos(a+t)*d,py+Math.sin(a+t)*d];
  const m=k.caido?1:.7;
  G.fillStyle(0x0b0c10,.7).fillCircle(px,py,19*m);G.fillStyle(hex(COLOR_J[k.n]),k.caido?.7+Math.sin(now*6)*.3:.9).fillTriangle(...q(0,16*m),...q(2.4,13*m),...q(-2.4,13*m));
}
// El caído, en el piso
function dibujarCaido(p,now){
  const {gSombra:GS,gLow:GL}=escena,col=hex(COLOR_J[p.n]);
  GS.fillStyle(0x5a1015,.45).fillEllipse(p.x+2,p.y+4,p.r*3.2,p.r*2.4);
  GL.lineStyle(3,col,.5+Math.sin(now*5)*.4).strokeCircle(p.x,p.y,p.r+12+Math.sin(now*5)*3);
  const s=spr('jugador',p,'jugador_normal',8.5);s.setPosition(p.x,p.y).setRotation(p.ang+1.2).setAlpha(.8);tam(s,'jugador_normal');tinte(s,0x9a9a9a);
  const c=spr('cruz',p,'it_crucifijo',16);c.setPosition(p.x,p.y-34+Math.sin(now*4)*3);tam(c,'it_crucifijo',22/48);
}
