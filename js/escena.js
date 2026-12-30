// Escena de Phaser: crea las texturas, mueve la cámara y dibuja el mundo del juego.
// Cada imagen tiene una clave (por ejemplo 'z_lobo' o 'it_katana'). Si en assets/manifest.js hay un PNG
// con esa clave, Phaser usa el PNG; si no, usa el dibujo provisorio hecho con código (dibujo.js).
let escena=null;
const TAM={}; // tamaño en el mundo (px) de cada textura, para que los PNG se vean del mismo tamaño
const hex=c=>parseInt(c.slice(1,7),16);
const MULT=()=>Phaser.TintModes.MULTIPLY,FILL=()=>Phaser.TintModes.FILL;

/* ---------- texturas ---------- */
function texturaProvisoria(sc,key,w,h,paint,res=2){
  TAM[key]={w,h};
  if(sc.textures.exists(key))return;
  const t=sc.textures.createCanvas(key,Math.ceil(w*res),Math.ceil(h*res)),c=t.getContext();
  c.scale(res,res);c.translate(w/2,h/2);paint(c);t.refresh();
}
function crearTexturas(sc){
  for(const k of [...Object.keys(ITEMS),...Object.keys(POWERUPS),...Object.keys(PILDORA),'caja'])texturaProvisoria(sc,'it_'+k,48,48,c=>icon(c,k,44));
  for(const [t,d] of Object.entries(ZT))texturaProvisoria(sc,'z_'+t,d.r*5,d.r*5,c=>zombieSprite(c,{t,d,r:d.r},0,0,0,{preview:true,sinSombra:true}));
  {const d=ZT.rugbier;texturaProvisoria(sc,'z_rugbier_sin',d.r*5,d.r*5,c=>zombieSprite(c,{t:'rugbier',d,r:d.r,sinBalon:true},0,0,0,{preview:true,sinSombra:true}))}
  texturaProvisoria(sc,'it_cofre',48,48,c=>{c.scale(44/48,44/48);cofreDormido(c)});
  texturaProvisoria(sc,'it_balon',48,48,c=>balonRugby(c,0,0,0,22));
  for(const d of JEFES)texturaProvisoria(sc,'jefe_'+d.id,d.r*5,d.r*5,c=>zombieSprite(c,{t:'jefe',boss:true,d,r:d.r},0,0,0,{preview:true,sinSombra:true}));
  texturaProvisoria(sc,'z_brazo',110,110,c=>brazoGusano(c,BRAZO_GUSANO.r));
  for(const d of JEFES)if(d.id==='helicoptero')texturaProvisoria(sc,'rotor_jefe',d.r*4.4,d.r*4.4,c=>rotorJefe(c,d.r*2.2));
  for(const m of ['normal','chaleco','superheroe'])texturaProvisoria(sc,'jugador_'+m,70,70,c=>jugadorSprite(c,m,14));
  texturaProvisoria(sc,'katana_mano',100,16,c=>{c.fillStyle='#dfe7ee';c.fillRect(14,-2,34,4);c.fillStyle='#c9a227';c.fillRect(12,-5,3,10);c.fillStyle='#2a2a2a';c.fillRect(4,-2,8,4)});
  texturaProvisoria(sc,'guitarra_mano',110,40,c=>guitarra(c,34,0,.95));
  texturaProvisoria(sc,'hacha_mano',120,50,c=>hacha(c,32,0,.95));
  texturaProvisoria(sc,'bate_mano',110,20,c=>bate(c,29,0,.85));
  texturaProvisoria(sc,'motosierra_mano',120,40,c=>motosierra_(c,26,0,.95));
  texturaProvisoria(sc,'sopladora_mano',110,40,c=>sopladora(c,24,0,.8));
  texturaProvisoria(sc,'meteorito',60,60,c=>{
    c.fillStyle='#5a4238';c.beginPath();for(let i=0;i<11;i++){const a=i/11*6.283,q=[27,23,26,22,27,24,26,22,25,27,23][i];c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill();
    c.fillStyle='#3d2b24';circ(c,-8,-6,7);circ(c,9,8,5.5);circ(c,-4,13,4);circ(c,12,-10,3.5);c.fillStyle='#8a6a5a';circ(c,3,-15,4);circ(c,-16,4,3);
  });
  texturaProvisoria(sc,'auto',80,44,c=>car(c,0,0,0,1.15));
  texturaProvisoria(sc,'trineo',150,54,c=>trineo(c,-8,0,0,1));
  texturaProvisoria(sc,'avion',140,160,c=>{plane(c,0,0,0,1,'#6b7480');c.fillStyle='#e63946';c.fillRect(-14,-70,6,140)});
  texturaProvisoria(sc,'avion_sombra',140,160,c=>plane(c,0,0,0,1,'#000'));
  texturaProvisoria(sc,'heli',380,60,c=>{c.fillStyle='#000';c.beginPath();c.ellipse(0,0,70,26,0,0,7);c.fill();c.fillRect(-170,-7,110,14);c.fillRect(-180,-24,14,48)});
  texturaProvisoria(sc,'rotor',270,270,c=>{c.fillStyle='#000';c.fillRect(-130,-6,260,12);c.fillRect(-6,-130,12,260)});
  texturaProvisoria(sc,'cinta',120,64,c=>{
    c.fillStyle='#2b2d30';c.fillRect(-60,-32,120,64);
    c.fillStyle='#3d4045';for(let x=-60;x<60;x+=30)c.fillRect(x,-27,14,54);
    c.strokeStyle='#f2c94c66';c.lineWidth=4;c.beginPath();c.moveTo(-8,-14);c.lineTo(8,0);c.lineTo(-8,14);c.stroke();
    c.fillStyle='#f2c94c';c.fillRect(-60,-32,120,5);c.fillRect(-60,27,120,5);
  },1);
  texturaProvisoria(sc,'rodante',120,56,c=>{ // cinta rodante del shopping
    c.fillStyle='#9aa3ad';c.fillRect(-60,-28,120,56);
    c.fillStyle='#b8c0c8';for(let x=-60;x<60;x+=12)c.fillRect(x,-22,6,44);
    c.strokeStyle='#ffffffaa';c.lineWidth=4;c.beginPath();c.moveTo(-8,-12);c.lineTo(6,0);c.lineTo(-8,12);c.stroke();
    c.fillStyle='#2f3a46';c.fillRect(-60,-28,120,6);c.fillRect(-60,22,120,6);
  },1);
}
// Pinta una textura de Phaser en un canvas común (barra rápida y Ayuda), así los PNG también se ven ahí
function pintarTextura(c,key,size,rot=0){
  if(!escena||!escena.textures.exists(key))return;
  const img=escena.textures.get(key).getSourceImage(),t=TAM[key]||{w:size,h:size},k=size/Math.max(t.w,t.h);
  c.save();c.rotate(rot);c.drawImage(img,-t.w*k/2,-t.h*k/2,t.w*k,t.h*k);c.restore();
}

/* ---------- sprites reutilizables ---------- */
let frame=0;const pools={};
function spr(tag,obj,key,depth){
  const P=pools[tag]||(pools[tag]=new Map());let s=P.get(obj);
  if(!s){s=escena.add.image(0,0,key).setDepth(depth);P.set(obj,s)}
  else if(s.texture.key!==key)s.setTexture(key);
  s.f=frame;s.setVisible(true).setDepth(depth).setAlpha(1).setRotation(0);
  return s;
}
function tam(s,key,k=1){const t=TAM[key];if(t)s.setDisplaySize(t.w*k,t.h*k);return s}
function tinte(s,col,modoFill){if(col==null){s.setTint(0xffffff).setTintMode(MULT())}else s.setTint(col).setTintMode(modoFill?FILL():MULT());return s}
function limpiarPools(){for(const P of Object.values(pools))for(const [o,s] of P)if(s.f!==frame){s.destroy();P.delete(o)}}
const textos=[];let ti=0;
function texto(x,y,str,o={}){
  let t=textos[ti++];
  if(!t){t=escena.add.text(0,0,'',{fontFamily:'Rubik, sans-serif',fontStyle:'bold'}).setOrigin(.5);textos.push(t)}
  t.setText(str).setPosition(x,y).setFontSize(o.size||13).setColor(o.color||'#ffffff').setAlpha(o.alpha??1)
   .setDepth(o.depth||20).setScrollFactor(o.fixed?0:1).setStroke('#000000',o.stroke?3:0).setVisible(true);
  return t;
}
function dash(G,x0,y0,x1,y1,on=8,off=8){const d=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/d,uy=(y1-y0)/d;for(let s=0;s<d;s+=on+off){const e=Math.min(d,s+on);G.lineBetween(x0+ux*s,y0+uy*s,x0+ux*e,y0+uy*e)}}
function arco(G,x,y,r,a0,a1){G.beginPath();G.arc(x,y,r,a0,a1);G.strokePath()}
// Rayito de energía: un trazo corto que brilla, con el centro blanco
function rayito(q,col){
  const {gLow:GL,gTop:GT}=escena;
  const l=Math.hypot(q.vx,q.vy)||1,ux=q.vx/l,uy=q.vy/l,x0=q.x-ux*30,y0=q.y-uy*30;
  GL.lineStyle(9,col,.35).lineBetween(x0,y0,q.x,q.y);
  GT.lineStyle(4,col,1).lineBetween(x0,y0,q.x,q.y);GT.lineStyle(2,0xffffff,1).lineBetween(x0+ux*4,y0+uy*4,q.x-ux*2,q.y-uy*2);
}
// Cohete: cuerpo verde con punta roja y llama atrás
function cohetito(q){
  const {gTop:GT,gHalo:GH}=escena,l=Math.hypot(q.vx,q.vy)||1,ux=q.vx/l,uy=q.vy/l,nx=-uy,ny=ux;
  GH.fillStyle(0xff9f1c,.8).fillCircle(q.x-ux*14,q.y-uy*14,6+Math.random()*4);
  GT.lineStyle(6,0x4f5b33,1).lineBetween(q.x-ux*10,q.y-uy*10,q.x+ux*6,q.y+uy*6);
  GT.fillStyle(0xe63946,1).fillTriangle(q.x+ux*12,q.y+uy*12,q.x+ux*6+nx*3,q.y+uy*6+ny*3,q.x+ux*6-nx*3,q.y+uy*6-ny*3);
}
// Visor láser sobre los ojos (jugador o zombie que lo robó); brilla más cuando dispara
function visor(x,y,a,r,brilla){
  const {gHalo:GH,gTop:GT}=escena;
  GT.lineStyle(r*.32,0x2f3338,1);arco(GT,x,y,r*.5,a-.95,a+.95);
  GT.lineStyle(r*.2,brilla?0xff6b6b:0xe3122b,1);arco(GT,x,y,r*.5,a-.8,a+.8);
  if(brilla)GH.fillStyle(0xff2a2a,.5).fillCircle(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.6);
}
// Rayo de los ojos: ancho, rojo rubí, con el centro claro y un golpe al final
function rayoOjos(b,ancho){
  const GR=escena.gRayo,w=ancho+Math.sin(performance.now()/20)*2;
  GR.lineStyle(w*1.8,0xff1a3c,.25).lineBetween(b.x0,b.y0,b.x1,b.y1);
  GR.lineStyle(w,0xe3122b,.85).lineBetween(b.x0,b.y0,b.x1,b.y1);
  GR.lineStyle(w*.35,0xffc2c2,1).lineBetween(b.x0,b.y0,b.x1,b.y1);
  GR.fillStyle(0xff4d6a,.6).fillCircle(b.x1,b.y1,w*.9+Math.random()*5);GR.fillStyle(0xffe0e0,.9).fillCircle(b.x1,b.y1,w*.4);
}

class Escena extends Phaser.Scene{
  constructor(){super('juego')}
  preload(){
    for(const [k,f] of Object.entries(ASSETS.imagenes))this.load.image(k,f);
    for(const [k,s] of Object.entries(ASSETS.sonidos))s.archivos.forEach((f,i)=>this.load.audio(k+'_'+i,f));
    this.load.on('loaderror',f=>console.info('No se pudo cargar',f.src,'(se usa el dibujo o pitido de reemplazo)'));
  }
  create(){
    escena=this;
    crearTexturas(this);
    this.fondo=this.add.image(0,0,'__DEFAULT').setOrigin(0).setDepth(0);
    this.cintas=[];this.mapaActual=null;
    const capa=(d,add)=>{const gr=this.add.graphics().setDepth(d);if(add)gr.setBlendMode(Phaser.BlendModes.ADD);return gr};
    this.gDecals=capa(2);this.gSombra=capa(4);this.gLow=capa(6);this.gHalo=capa(6.5,true);
    this.gFire=capa(13);this.gRayo=capa(13.5,true);this.gTop=capa(15);this.gMira=capa(19);
    this.gClima=capa(18.5).setScrollFactor(0);this.gCielo=capa(19.6,true); // tormenta: oscuridad y lluvia; rayos que caen
    this.gUI=capa(30).setScrollFactor(0);
    arrancarJuego();
  }
  update(t,delta){
    const dt=Math.min(.05,delta/1000);
    leerMandos();
    if(esInvitado())redInvitado(dt); // red.js
    else if(g.state==='play'&&!g.paused)update(dt);
    if(esAnfitrion())redAnfitrion();
    sonidosBucle(dt);
    render(this,dt);
    hudTick();
  }
}

function syncMapa(sc){
  if(sc.mapaActual===mapaId)return;
  sc.mapaActual=mapaId;
  const key='mapa_'+mapaId;
  if(!sc.textures.exists(key))sc.textures.addCanvas(key,mapa.canvas);
  sc.fondo.setTexture(key);
  for(const c of sc.cintas)c.destroy();
  sc.cintas=mapa.belts.map(b=>{const ts=sc.add.tileSprite(b.x+b.w/2,b.y+b.h/2,b.w,b.h,b.rodante?'rodante':'cinta').setDepth(1);ts.setFlipX(b.dir<0);return ts});
}

/* ---------- dibujar un cuadro ---------- */
function render(sc,dt){
  frame++;ti=0;
  const now=sc.time.now/1000,vw=sc.scale.width,vh=sc.scale.height,varios=deACuantos(),aca=locales().filter(p=>!p.caido); // aca: los de esta PC que están en pie
  syncMapa(sc);
  for(const ts of sc.cintas)ts.tilePositionX-=AJUSTES.cintaVelocidad*dt;
  ubicarCamaras(sc,vw,vh,dt); // pantalla.js
  const {gDecals:GD,gSombra:GS,gLow:GL,gHalo:GH,gFire:GF,gRayo:GR,gTop:GT,gMira:GM,gUI:GU}=sc;
  for(const G of [GD,GS,GL,GH,GF,GR,GT,GM,GU,sc.gClima,sc.gCielo])G.clear();
  if(mapa.rios.length||mapa.lagunas.length)dibujarAgua(GD,GL,now);

  // marcas en el piso
  for(const d of g.decals){
    const a=Math.min(1,d.t/(d.max*.35));
    if(d.k==='crater'){
      GD.fillStyle(0x1c1510,a*.5).fillCircle(d.x,d.y,d.r*1.35);GD.fillStyle(0x120d0a,a*.85).fillCircle(d.x,d.y,d.r*.7);
      GD.lineStyle(3,0x0e0a08,a*.85);
      for(let i=0;i<6;i++){const an=d.a+i*1.05+d.s[i]*.5,r2=d.r*(1.2+d.s[i]*.7);GD.lineBetween(d.x+Math.cos(an)*d.r*.5,d.y+Math.sin(an)*d.r*.5,d.x+Math.cos(an)*r2,d.y+Math.sin(an)*r2)}
    }else if(d.k==='quemadura'){
      const fresh=Math.max(0,(d.t-(d.max-1.5))/1.5);
      GD.fillStyle(0x24100a,a*.8).fillCircle(d.x,d.y,d.r);
      GD.fillStyle(fresh>0?Phaser.Display.Color.GetColor(255,Math.round(60+120*fresh),30):0x5a1d08,a).fillCircle(d.x,d.y,d.r*.5);
    }else if(d.k==='escarcha')GD.fillStyle(0xdff6ff,a*.45).fillCircle(d.x,d.y,d.r);
    else if(d.k==='hollin')GD.fillStyle(0x1a1a1a,a*.35).fillCircle(d.x,d.y,d.r);
    else if(d.k==='tierra'){GD.fillStyle(0x6b4a2b,a*.6);for(let i=0;i<3;i++)GD.fillCircle(d.x+(d.s[i]-.5)*d.r,d.y+(d.s[i+3]-.5)*d.r,d.r*(.45+d.s[i]*.35));GD.fillStyle(0x4a321c,a*.6).fillCircle(d.x+(d.s[1]-.5)*d.r*.6,d.y+(d.s[4]-.5)*d.r*.6,d.r*.18)}
    else if(d.k==='mancha'){GD.fillStyle(0x3f6b23,a*.6);for(let i=0;i<3;i++)GD.fillCircle(d.x+(d.s[i]-.5)*d.r,d.y+(d.s[i+3]-.5)*d.r,d.r*(.4+d.s[i]*.4))}
    else if(d.k==='acido'){
      GD.fillStyle(0x7fc23a,a*(.5+Math.sin(now*6+d.a)*.12)).fillEllipse(d.x,d.y,d.r*2,d.r*1.6);
      GD.fillStyle(0xd4ff8a,a);for(let i=0;i<3;i++)GD.fillCircle(d.x+(d.s[i]-.5)*d.r,d.y+(d.s[i+3]-.5)*d.r*.7,2+Math.sin(now*8+i)*1.5);
    }
  }
  // combustible derramado: mancha oscura con reflejo; prendido, resplandor
  for(const c of g.charcos){const a=Math.min(1,c.t/6);GD.fillStyle(c.fuego>0?0x3a1a08:0x2a2018,a).fillEllipse(c.x,c.y,c.r*2.1,c.r*1.8)}
  for(const c of g.charcos){
    if(c.fuego>0)GH.fillStyle(0xff7a1a,.16+Math.sin(now*18+c.a)*.05).fillCircle(c.x,c.y,c.r*1.25);
    else{const a=Math.min(1,c.t/6);GD.fillStyle(0xc98a2b,.35*a).fillEllipse(c.x-c.r*.2,c.y-c.r*.2,c.r*1.1,c.r*.7);GD.fillStyle(0xb98cff,.22*a).fillEllipse(c.x+c.r*.25,c.y+c.r*.1,c.r*.6,c.r*.35)}
  }
  // cajas (con clarividencia se ve qué tienen)
  for(const b of g.boxes){
    if(b.held)continue;
    const key=b.trampa?'it_cofre':'it_caja',s=spr('caja',b,key,5),near=!b.fall&&aca.find(p=>Math.hypot(b.x-p.x,b.y-p.y)<60);
    if(b.fall>0){const k=1+b.fall*2;GS.fillStyle(0,.25).fillEllipse(b.x+4,b.y+16,32/k,12/k);s.setPosition(b.x,b.y-b.fall*120);tam(s,'it_caja',38/48*k*.7);continue}
    const bob=Math.sin(b.t*3)*3;
    GS.fillStyle(0,.25).fillEllipse(b.x+4,b.y+16,32,12);
    s.setPosition(b.x,b.y+bob);tam(s,key,38/48);if(b.trampa)pistasDelCofre(b,b.y+bob,aca);
    if(aca.some(p=>p.clari>0)){
      const y=b.y-36+bob;GT.fillStyle(0x2a1745,.9).fillRoundedRect(b.x-17,y-17,34,34,8);GT.lineStyle(2,0xc9a0ff,1).strokeRoundedRect(b.x-17,y-17,34,34,8);
      const k=b.trampa?'z_cofre':'it_'+b.item,ic=spr('clari',b,k,16);ic.setPosition(b.x,y+(b.trampa?2:0));tam(ic,k,b.trampa?.5:26/48);
      if(near)texto(b.x,y-24,b.trampa?'¡Es una trampa!':ITEMS[b.item].name,{size:12,stroke:true});
    }
    if(near)texto(b.x,b.y+34,(conMando(near)?'A':'E')+' para abrir'+(b.visto?' (¡ojo!)':''),{stroke:true});
  }
  for(const f of g.fx){
    if(f.k==='poof'){GL.lineStyle(4,hex(f.c),f.t/.4);GL.strokeCircle(f.x,f.y,Math.max(1,40-f.t*70))}
    else if(f.k==='p')GL.fillStyle(hex(f.c),Math.min(1,f.t*3)).fillRect(f.x-3,f.y-3,6,6);
    else if(f.k==='trail'){GL.lineStyle(10,0x5ce1e6,f.t/.25).lineBetween(f.x0,f.y0,f.x1,f.y1)}
    else if(f.k==='halo'){const a=f.t/.45;GH.fillStyle(0x7ff3ff,a*.5).fillCircle(f.x,f.y,10+(1-a)*14);GH.fillStyle(0xffffff,a*.8).fillCircle(f.x,f.y,4*a)}
  }
  for(const c of g.cascaras){ // cáscaras de banana en el piso (titilan cuando están por desaparecer)
    const s=spr('cascara',c,'it_cascara',7);s.setPosition(c.x,c.y).setRotation(c.a).setAlpha(c.t<5&&Math.floor(c.t*6)%2?.35:1);tam(s,'it_cascara',26/48);
  }
  for(const c of g.cebos){ // cebo: late y suelta olorcito
    const k=1+Math.sin(now*7)*.07;GS.fillStyle(0,.25).fillEllipse(c.x+3,c.y+8,30,12);
    GL.lineStyle(2,0xf08fb0,.5*(1-(now*.8)%1)).strokeCircle(c.x,c.y,16+((now*.8)%1)*40);
    const s=spr('cebo',c,'it_cebo',7);s.setPosition(c.x,c.y).setAlpha(c.t<3&&Math.floor(c.t*6)%2?.5:1);tam(s,'it_cebo',34/48*k);
    GT.fillStyle(0,.5).fillRect(c.x-16,c.y+18,32,3);GT.fillStyle(0xf08fb0,1).fillRect(c.x-16,c.y+18,32*Math.max(0,c.t/AJUSTES.ceboSegundos),3);
  }
  for(const t of g.trapezos)dibujarTrapezo(t,now);
  for(const j of aca)if(j.bar[j.sel]==='necronomicon')for(const t of tumbasCerca(j)){ // los que se van a levantar
    const k=.5+Math.sin(now*5+t.x)*.25;GL.lineStyle(3,0x7dff5a,k).strokeCircle(t.x,t.y,17);GH.fillStyle(0x7dff5a,k*.3).fillCircle(t.x,t.y,22);
    GL.lineStyle(4,0xb6ff9a,k+.2).lineBetween(t.x,t.y-9,t.x,t.y+9);GL.lineBetween(t.x-6,t.y-3,t.x+6,t.y-3);
  }
  for(const m of g.mines){
    const s=spr('mina',m,'it_minas',7);s.setPosition(m.x,m.y);tam(s,'it_minas',22/48);
    if(m.enemy)GL.lineStyle(2,0xb98cff,.35).strokeCircle(m.x,m.y,18);
    if(m.arm<=0&&Math.floor(now*3)%2)GT.fillStyle(m.enemy?0xb98cff:0xff3b3b,1).fillCircle(m.x,m.y,4);
  }
  // cargas de C4 en el piso (las de un zombie titilan en violeta)
  for(const c of g.cargas){
    const h=c.vuela>0?Math.sin(c.vuela/.45*Math.PI)*30:0;
    GS.fillStyle(0,.25).fillEllipse(c.x+3,c.y+6,22,9);
    const s=spr('c4',c,'it_c4',7);s.setPosition(c.x,c.y-h);tam(s,'it_c4',26/48);
    const rapido=c.mecha!==undefined?Math.max(4,14-c.mecha*4):2;
    if(Math.floor(now*rapido)%2){GT.fillStyle(c.mecha!==undefined?0xb98cff:0xff3b3b,1).fillCircle(c.x+2,c.y-h-1,3);GH.fillStyle(0xff3b3b,.4).fillCircle(c.x+2,c.y-h-1,9)}
  }
  for(const u of g.pus){
    const bob=Math.sin(u.t*4)*4;
    GL.lineStyle(3,0x5ce1e6,.5+Math.sin(u.t*6)*.3).strokeCircle(u.x,u.y+bob,24);
    const s=spr('pu',u,'it_'+u.k,8);s.setPosition(u.x,u.y+bob);tam(s,'it_'+u.k,34/48);
    texto(u.x,u.y-30+bob,POWERUPS[u.k].name,{size:12,stroke:true});
  }
  // zombies y jefes
  for(const z of g.zs){
    const p=z.blanco||g.p,key=z.boss?'jefe_'+z.d.id:'z_'+z.t+(z.t==='rugbier'&&(z.balon==='vuela'||z.balon==='piso')?'_sin':''),lift=z.held?14:0,vuela=z.d.vuela;
    if(vuela){ // sombra lejos en el piso, aspas girando y la soga cuando baja SWAT
      const sh=spr('zsombra',z,key,9);const al=z.boss?1:.15+(z.alto??1)*.45;sh.setPosition(z.x+40*al,z.y+60*al).setRotation(z.ang).setAlpha(.3);tam(sh,key,.9);if(z.t==='cuervo')sh.scaleY*=aleteo(z,now);tinte(sh,0x000000,true);
      if(z.d.id==='helicoptero'){const ro=spr('zrotor',z,'rotor_jefe',17.1);ro.setPosition(z.x,z.y).setRotation(now*28);tam(ro,'rotor_jefe')}
      if(z.apunta>0){ // mira láser de la ametralladora: titila cada vez más rápido y al final queda fija
        const c=Math.cos(z.aa),sn=Math.sin(z.aa);let L=z.r+50;while(L<700&&!hitsObs(z.x+c*L,z.y+sn*L,2))L+=8;
        const fija=z.apunta<=.25,on=fija||Math.floor(now*(4+(1.5-z.apunta)*14))%2===0;
        if(on){const x0=z.x+c*(z.r+10),y0=z.y+sn*(z.r+10),x1=z.x+c*L,y1=z.y+sn*L;GH.lineStyle(fija?12:8,0xff3b3b,.25).lineBetween(x0,y0,x1,y1);GT.lineStyle(fija?4:3,0xff3b3b,fija?1:.75).lineBetween(x0,y0,x1,y1);GT.fillStyle(0xff3b3b,1).fillCircle(x1,y1,fija?6:4)}
      }
      if(z.baja>0){GT.lineStyle(3,0x8a6a3a,1).lineBetween(z.x,z.y,z.x+30,z.y+40);GT.fillStyle(0x8a6a3a,1).fillCircle(z.x+30,z.y+40,4)}
    }
    if(!vuela&&!z.bajo&&!z.parte&&!(z.boss&&z.d.id==='gusano')){ // sombra en el piso (no gira con el zombie); más lejos si lo levantás con la telequinesis
      const k=z.t==='lobo'||z.t==='gusanito'?1.25:1;
      GS.fillStyle(0,.25).fillEllipse(z.x+4+lift*.4,z.y+5+lift,z.r*2*k,z.r*1.7);
    }
    const s=spr('z',z,key,vuela?17:z.held?16:10);
    s.setPosition(z.x,z.y-lift).setRotation(z.held?z.ang+Math.sin(now*11)*.6:z.giro>0?z.ang+(.8-z.giro)*16:z.ang); // gira al resbalarse con una cáscara
    tam(s,key,(1+(lift?.08:0)+Math.sin(z.ph||0)*.03)*(z.t==='viscosidad'?z.r/ZT.viscosidad.r:1));
    dibujarBestia(z,s,now,p);
    tinte(s,z.flash>0?0xffffff:(z.aliado>0?(z.revivido?0xb6ff9a:0x9fe3ff):z.hielo>0?0x8fd8ff:z.frio>.15?0xbfe6ff:z.boss&&z.rage?0xff9090:null),z.flash>0);
    dibujarFrio(z,lift,now);
    if(z.aliado>0&&(z.aliado>4||Math.floor(now*6)%2)){ // espiral de hipnosis arriba de la cabeza y cuánto le queda
      const col=z.revivido?0x7dff5a:0xff7ad9;
      GL.lineStyle(3,col,.7).strokeCircle(z.x,z.y,z.r+6);GL.fillStyle(col,.15).fillCircle(z.x,z.y,z.r+6); // aro: es tu aliado (rosa, hipnotizado; verde, lo levantó el Necronomicón)
      const hx=z.x,hy=z.y-z.r-14-lift;
      if(!z.revivido){GT.lineStyle(2,col,1);for(let i=0;i<3;i++)arco(GT,hx,hy,3+i*3,now*6+i*2,now*6+i*2+4)}
      GT.fillStyle(0,.5).fillRect(hx-z.r,hy+9,z.r*2,3);GT.fillStyle(col,1).fillRect(hx-z.r,hy+9,z.r*2*z.aliado/(z.revivido?AJUSTES.necroSegundos:AJUSTES.hipnosisSegundos),3);
    }
    if(z.hipno>0){ // un zombie te está hipnotizando
      GT.lineStyle(3,0xff7ad9,.5+Math.sin(now*20)*.3);GT.beginPath();GT.moveTo(z.x,z.y);
      for(let i=1;i<=10;i++){const t=i/10;GT.lineTo(z.x+(p.x-z.x)*t+Math.sin(t*12+now*15)*6,z.y+(p.y-z.y)*t+Math.cos(t*12+now*15)*6)}
      GT.strokePath();GT.lineStyle(2,0xff7ad9,1);for(let i=0;i<3;i++)arco(GT,p.x,p.y-26,3+i*3,-now*6+i*2,-now*6+i*2+4);
    }
    if(z.boss&&z.d.id==='gusano'){
      s.setVisible(z.sale>0);tam(s,key,.3+.7*z.sale);
      if(z.bajo&&!(z.sale>0)){ // montículo de tierra que se mueve
        const w=Math.sin(now*14)*2;
        GS.fillStyle(0,.2).fillEllipse(z.x+4,z.y+6,z.r*2.2,z.r*1.6);
        GL.fillStyle(0x7a5534,1).fillCircle(z.x,z.y,z.r*.85+w);
        GL.fillStyle(0x8d6540,1);for(let i=0;i<6;i++){const a=i/6*Math.PI*2+now*2;GL.fillCircle(z.x+Math.cos(a)*z.r*.7,z.y+Math.sin(a)*z.r*.7,z.r*.28+Math.sin(now*9+i)*2)}
        GL.fillStyle(0x5a3d22,1).fillCircle(z.x+w,z.y-w,z.r*.35);
      }
      for(const a of z.avisos||[]){ // grietas donde va a salir un brazo
        const k=1-Math.max(0,a.t)/.9,pul=.5+Math.sin(now*20)*.5;
        GM.lineStyle(3,0xff9f1c,.4+pul*.5).strokeCircle(a.x,a.y,40);
        GT.lineStyle(3,0x2b1d10,.9);for(let i=0;i<7;i++){const an=i/7*Math.PI*2+a.x;GT.lineBetween(a.x,a.y,a.x+Math.cos(an)*36*Math.min(1,k*1.3),a.y+Math.sin(an)*36*Math.min(1,k*1.3))}
      }
    }
    if(z.parte){s.setVisible(false);dibujarBrazo(z,now)} // brazo del gusano: se dibuja estirándose
    if(z.t==='huevo'&&z.incuba<1.5)tam(s,key,1+Math.abs(Math.sin(now*14))*.12); // tiembla antes de abrirse
    if(z.boss&&z.d.id==='brujo'&&z.rage)GL.fillStyle(0xff3b3b,.2).fillCircle(z.x,z.y,z.r*1.7);
    if(z.boss&&z.d.id==='carnicero'&&z.state==='carga'){GT.lineStyle(4,0xff3b3b,1).strokeCircle(z.x,z.y,z.r+10+Math.sin(now*25)*4)}
    if(!z.boss&&!z.parte&&(z.t==='grandote'||z.hp<z.max)){const y=z.y-z.r-12-lift;GT.fillStyle(0,.55).fillRect(z.x-z.r,y,z.r*2,4);GT.fillStyle(0xe63946,1).fillRect(z.x-z.r,y,z.r*2*Math.max(0,z.hp/z.max),4)}
    if(z.burn>0)for(let i=0;i<3;i++)GT.fillStyle(i%2?0xff9f1c:0xffd23f,.8).fillCircle(z.x+R(-z.r*.6,z.r*.6),z.y+R(-z.r*.6,z.r*.6)-4,R(3,7));
    // zombie evolucionado usando lo que robó
    if(z.item==='laserrojo')visor(z.x,z.y-lift,z.ang,z.r,!!z.rayo);
    if(z.boss&&z.d.id==='platillo'){ // el platillo gira; al juntar energía crece una bola debajo y una línea fina te apunta
      s.setRotation(now*1.6);pools.zsombra?.get(z)?.setRotation(now*1.6);
      if(z.estado==='carga'){
        const k=1-Math.max(0,z.st)/1.5,c=Math.cos(z.aa),sn=Math.sin(z.aa);
        GH.fillStyle(0x5ce1e6,.35).fillCircle(z.x,z.y,10+k*30+Math.sin(now*40)*3);GH.fillStyle(0xffffff,.8).fillCircle(z.x,z.y,4+k*12);
        GM.lineStyle(z.st<=.6?4:2,0x5ce1e6,z.st<=.6?1:.7).lineBetween(z.x,z.y,z.x+c*700,z.y+sn*700);
      }
      if(z.estado==='baja'){GL.fillStyle(0x9dffb0,.18+Math.sin(now*12)*.06).fillCircle(z.x,z.y,95);GL.lineStyle(2,0x9dffb0,.5).strokeCircle(z.x,z.y,95)}
    }
    if(!z.held&&z.rayo)rayoOjos(z.rayo,z.rayoAncho||10);
    if(z.t==='gris_psiquico'){GH.fillStyle(0xb98cff,.18+Math.sin(now*6)*.08).fillCircle(z.x,z.y,z.r*1.6)}
    if(!z.held&&z.tk>0){
      GT.lineStyle(3,0xb98cff,.6+Math.sin(now*30)*.3);GT.beginPath();GT.moveTo(z.x,z.y);
      for(let i=1;i<=8;i++){const t=i/8;GT.lineTo(z.x+(p.x-z.x)*t+R(-5,5),z.y+(p.y-z.y)*t+R(-5,5))}
      GT.strokePath();GT.lineStyle(2,0xb98cff,1).strokeCircle(p.x,p.y,p.r+8+Math.sin(now*12)*3);
    }
    // Súper Evolucionado: se trae una caja con la mente y muestra cuántas cosas más tiene guardadas
    if(z.atrae){
      const o=z.atrae;GT.lineStyle(3,0xb98cff,.6+Math.sin(now*30)*.3);GT.beginPath();GT.moveTo(z.x,z.y);
      for(let i=1;i<=8;i++){const t=i/8;GT.lineTo(z.x+(o.x-z.x)*t+R(-5,5),z.y+(o.y-z.y)*t+R(-5,5))}
      GT.strokePath();GT.lineStyle(2,0xb98cff,1).strokeCircle(o.x,o.y,26+Math.sin(now*12)*3);
      GH.fillStyle(0xb98cff,.25+Math.sin(now*14)*.1).fillCircle(z.x,z.y,z.r*1.3);
    }
    if(z.mochila&&z.mochila.length)texto(z.x+18,z.y-z.r-26-lift,'+'+z.mochila.length,{size:13,color:'#c9a0ff',stroke:true});
    if(z.item==='superheroe')GL.fillStyle(0xb98cff,.3).fillCircle(z.x,z.y,z.r*1.6);
    if(z.item){const y=z.y-z.r-18-lift;GT.fillStyle(0,.65).fillCircle(z.x,y,13);const ic=spr('zitem',z,'it_'+z.item,16);ic.setPosition(z.x,y);tam(ic,'it_'+z.item,20/48)}
  }
  for(const j of g.jugadores)con(j,()=>dibujarJugador(now));
  for(const c of g.clones)dibujarClon(c,now);
  dibujarEspeciales(now);
  for(const q of g.proj){
    if(q.k==='rayito'){rayito(q,0x5ce1e6);continue}
    if(q.k==='cohete'){cohetito(q);continue}
    if(q.k==='esquirla'){GT.lineStyle(3,0xe6e9ee,1).lineBetween(q.x,q.y,q.x-q.vx*.014,q.y-q.vy*.014);GH.lineStyle(5,0xff9f1c,.35).lineBetween(q.x,q.y,q.x-q.vx*.03,q.y-q.vy*.03);continue}
    if(q.k==='dardo'){cableTazer(q);continue}
    if(q.k==='red'){const s=spr('proj',q,'it_red',12);s.setPosition(q.x,q.y).setRotation(now*7);const t=(redAbre.get(q)||0)+dt;redAbre.set(q,t);tam(s,'it_red',Math.min(1.5,.5+t*2.4));continue} // se va abriendo
    if(q.k==='bala'||q.k==='perdigon'){GT.lineStyle(q.k==='bala'?3:2,q.k==='bala'?0xffe066:0xffb347,1).lineBetween(q.x,q.y,q.x-q.vx*.018,q.y-q.vy*.018);continue}
    const s=spr('proj',q,'it_'+q.k,12);s.setPosition(q.x,q.y).setRotation(q.rot);tam(s,'it_'+q.k,(TAM_PROJ[q.k]||22)/48);
  }
  for(const q of g.eproj){
    if(q.k==='baba'){GL.fillStyle(0xc98a2b,.4).fillCircle(q.x-q.vx*.03,q.y-q.vy*.03,q.r*.7);GT.fillStyle(0x6b4312,1).fillCircle(q.x,q.y,q.r);GT.fillStyle(0xe8b04a,1).fillCircle(q.x,q.y,q.r*.75);GT.fillStyle(0xfff0c8,.9).fillCircle(q.x-q.r*.25,q.y-q.r*.25,q.r*.22);continue}
    if(q.tx!==undefined){const pul=.5+Math.sin(now*16)*.5;GM.lineStyle(2,0xff3b3b,.5+pul*.5).strokeCircle(q.tx,q.ty,30+pul*6);GM.lineBetween(q.tx-12,q.ty,q.tx+12,q.ty);GM.lineBetween(q.tx,q.ty-12,q.tx,q.ty+12)} // dónde cae el cohete del helicóptero
    if(q.k==='acido'){GT.fillStyle(0x9fd356,1).fillCircle(q.x,q.y,q.r);GT.fillStyle(0xd4ff8a,1).fillCircle(q.x-2,q.y-2,q.r*.4)}
    else if(q.gira){const s=spr('eproj',q,'it_'+q.k,12);s.setPosition(q.x,q.y).setRotation(now*16);tam(s,'it_'+q.k,(TAM_PROJ[q.k]||22)/48);GL.lineStyle(2,0xb98cff,.6).strokeCircle(q.x,q.y,16)}
    else if(q.k==='rayito')rayito(q,0x5ce1e6);
    else if(q.k==='cohete')cohetito(q);
    else if(q.k==='terron'){const l=Math.hypot(q.vx,q.vy)||1;for(let i=1;i<4;i++)GL.fillStyle(0xe0b97a,.35-i*.08).fillCircle(q.x-q.vx/l*i*9,q.y-q.vy/l*i*9,q.r*(1-i*.2));GS.fillStyle(0,.25).fillEllipse(q.x+3,q.y+6,14,7);GT.lineStyle(2,0xe0b97a,1).strokeCircle(q.x,q.y,q.r+1);GT.fillStyle(0x7a5534,1).fillCircle(q.x,q.y,q.r);GT.fillStyle(0x5a3d22,1).fillCircle(q.x+2,q.y+1,q.r*.45);GT.fillStyle(0x9a7550,1).fillCircle(q.x-2,q.y-2,q.r*.3)}
    else GT.lineStyle(3,hex(q.c),1).lineBetween(q.x,q.y,q.x-q.vx*.02,q.y-q.vy*.02);
  }
  for(const n of g.nades){
    const h=n.fly>0?Math.sin((1-n.fly/n.T)*Math.PI)*45:0;
    GS.fillStyle(0,.25).fillEllipse(n.x+3,n.y+6,16,8);
    const key=n.frag?'it_fragmentacion':'it_granada',s=spr('nade',n,key,12);s.setPosition(n.x,n.y-h);tam(s,key,((n.frag?22:18)+h*.15)/48);
    if(n.enemy){GL.lineStyle(2,0xb98cff,.25+.2*Math.sin(now*12)).strokeCircle(n.x,n.y,100)}
    if(Math.floor(n.fuse*8)%2)GT.fillStyle(0xff3b3b,1).fillCircle(n.x,n.y-h-8,3);
  }
  for(const f of g.fx)if(f.k==='aire')GF.lineStyle(3,0xffffff,Math.min(.45,f.t*1.3)).lineBetween(f.x,f.y,f.x-f.vx*.05,f.y-f.vy*.05);
  for(const f of g.fx)if(f.k==='espuma')GF.fillStyle(0xf4fbff,Math.min(.55,f.t*1.4)).fillCircle(f.x,f.y,6+Math.max(0,.6-f.t)*26);
  for(const f of g.fx)if(f.k==='fire'){const a=f.t/.38;GF.fillStyle(a>.6?0xffe066:a>.3?0xff9f1c:0xe63946,a).fillCircle(f.x,f.y,6+(1-a)*16)}
  // rayo del visor láser
  for(const j of g.jugadores)if(j.beam)rayoOjos(j.beam,14);
  for(const c of g.cars){
    const key=c.k==='trineo'?'trineo':'auto';
    if(key==='trineo')for(let i=0;i<6;i++){const d=20+i*14+Math.random()*10,j=(Math.random()-.5)*26,l=Math.hypot(c.vx,c.vy)||1,ux=c.vx/l,uy=c.vy/l;GH.fillStyle(i%2?0xffe066:0xffffff,.7-i*.1).fillCircle(c.x-ux*(d+50)-uy*j,c.y-uy*(d+50)+ux*j,3-i*.3)} // brillitos mágicos
    else for(let i=1;i<4;i++)GL.fillStyle(0xffffff,.13).fillCircle(c.x-c.vx*.02*i,c.y-c.vy*.02*i,8-i*2);
    const s=spr('auto',c,key,14);s.setPosition(c.x,c.y).setRotation(c.a);tam(s,key);
  }
  // telequinesis
  for(const p of g.jugadores)if(p.tk?.o){ // en red puede llegar sin lo que llevaba, si justo murió
    const o=p.tk.o;
    GT.lineStyle(3,0xb98cff,.6+Math.sin(now*30)*.3);GT.beginPath();GT.moveTo(p.x,p.y);
    for(let i=1;i<=8;i++){const t=i/8;GT.lineTo(p.x+(o.x-p.x)*t+R(-5,5),p.y+(o.y-14-p.y)*t+R(-5,5))}
    GT.strokePath();
    GT.lineStyle(2,0xb98cff,1).strokeCircle(o.x,o.y-14,(o.r||18)+8+Math.sin(now*12)*3);
    if(p.tk.kind==='b'){GS.fillStyle(0,.25).fillEllipse(o.x+8,o.y+18,24,10);const k=o.trampa?'it_cofre':'it_caja',s=spr('caja',o,k,16);s.setPosition(o.x,o.y-14);tam(s,k,38/48)}
  }
  for(const f of g.fx){
    if(f.k==='slash'){GT.lineStyle(6,0xffffff,f.t/.18);arco(GT,f.x,f.y,f.r||62,f.a-1.05,f.a+1.05)}
    else if(f.k==='red')malla(f.x,f.y,f.r*(1-f.t/.3*.6),Math.min(1,f.t*6));
    else if(f.k==='cabeza')cabeza(f);
    else if(f.k==='fogonazo'){const c=Math.cos(f.a),s=Math.sin(f.a);GH.fillStyle(0xffe066,.9).fillCircle(f.x,f.y,9+Math.random()*5);GT.fillStyle(0xffffff,1).fillTriangle(f.x+c*16,f.y+s*16,f.x-s*6,f.y+c*6,f.x+s*6,f.y-c*6)}
    else if(f.k==='punch')GT.fillStyle(0xffe066,f.t/.15).fillCircle(f.x+Math.cos(f.a)*30,f.y+Math.sin(f.a)*30,10);
    else if(f.k==='pum'){const s=1+(.4-f.t)*2,a=Math.min(1,f.t*4);GT.fillStyle(0xffd23f,a).fillCircle(f.x,f.y,26*s);texto(f.x,f.y,'¡PUM!',{size:Math.round(18*s),color:'#e63946',alpha:a,depth:21})}
    else if(f.k==='txt')texto(f.x,f.y,f.s,{size:16,color:f.c||'#ffe066',stroke:true});
    else if(f.k==='boom'){const a=Math.min(1,f.t/.45),r=f.r*(1.1-a*.6);GT.fillStyle(0xff9f1c,a).fillCircle(f.x,f.y,r);GT.fillStyle(0xffe066,a).fillCircle(f.x,f.y,r*.6);GT.lineStyle(4,0xffffff,a).strokeCircle(f.x,f.y,Math.max(0,f.r*(1.3-a*.5)))}
    else if(f.k==='smoke')GT.fillStyle(0x5a5a5a,Math.min(.45,f.t/f.m*.6)).fillCircle(f.x,f.y,f.r);
    else if(f.k==='hipno'){ // anillos de hipnosis que van de vos al zombie
      const a=f.t/.5;for(let i=0;i<5;i++){const t=(i/5+(1-a))%1;GT.lineStyle(3,0xff7ad9,a).strokeCircle(f.x0+(f.x1-f.x0)*t,f.y0+(f.y1-f.y0)*t,5+t*10)}
    }
    else if(f.k==='onda'){const a=f.t/.5;GT.lineStyle(8*a+2,0xe8d6b0,a).strokeCircle(f.x,f.y,f.r*(1-a*.8))}
  }
  // marca del ataque aéreo
  for(const s of g.strikes){
    const pul=.5+Math.sin(now*14)*.5;GM.lineStyle(3,s.enemy?0xb98cff:0xff3b3b,.5+pul*.5);
    GM.strokeCircle(s.x,s.y,60+pul*10);GM.lineBetween(s.x-80,s.y,s.x+80,s.y);GM.lineBetween(s.x,s.y-80,s.x,s.y+80);
    dash(GM,s.x-Math.cos(s.a)*200,s.y-Math.sin(s.a)*200,s.x+Math.cos(s.a)*200,s.y+Math.sin(s.a)*200,10,10);
  }
  if(g.heli){
    const h=g.heli,a=Math.atan2(h.vy,h.vx);
    const b=spr('heli',h,'heli',18);b.setPosition(h.x+30,h.y+40).setRotation(a).setAlpha(.4);tam(b,'heli');
    const r=spr('rotor',h,'rotor',18.1);r.setPosition(h.x+30,h.y+40).setRotation(h.rot).setAlpha(.25);tam(r,'rotor');
  }
  for(const pl of g.planes){
    const s=spr('avion_s',pl,'avion_sombra',18);s.setPosition(pl.x+50,pl.y+70).setRotation(pl.a).setAlpha(.3);tam(s,'avion_sombra');
    const a=spr('avion',pl,'avion',19);a.setPosition(pl.x,pl.y).setRotation(pl.a);tam(a,'avion');
  }
  dibujarClima(sc,vw,vh,now);
  // mira y alcances
  if(g.state==='play')for(const j of aca)con(j,p=>{
    const it=g.bar[g.sel],reach=it==='gancho'?AJUSTES.ganchoAlcance:it==='cebo'||it==='bidon'||it==='trapezoedro'?420:it==='piedra'?480:it==='doble'?AJUSTES.dobleAlcance:it==='granada'||it==='fragmentacion'?450:it==='red'?420:it==='tazer'?AJUSTES.tazerAlcance:0;
    if(reach){const d=Math.min(reach,Math.hypot(g.mx-p.x,g.my-p.y));GM.lineStyle(2,it==='doble'?0x5ce1e6:it==='granada'||it==='fragmentacion'?0xa7d66b:0xd6b8ff,1);dash(GM,p.x,p.y,p.x+Math.cos(p.ang)*d,p.y+Math.sin(p.ang)*d,6,8)}
    if(it==='telequinesis'&&!g.tk)GM.lineStyle(2,0xb98cff,.27).strokeCircle(p.x,p.y,AJUSTES.telequinesisAlcance);
    if(it==='ataque')GM.lineStyle(2,0xff3b3b,.5).strokeCircle(g.mx,g.my,70);
    GM.lineStyle(2,varios?hex(COLOR_J[p.n]):0xffffff,1).strokeCircle(g.mx,g.my,9);
    GM.lineBetween(g.mx-14,g.my,g.mx-5,g.my);GM.lineBetween(g.mx+5,g.my,g.mx+14,g.my);GM.lineBetween(g.mx,g.my-14,g.mx,g.my-5);GM.lineBetween(g.mx,g.my+5,g.mx,g.my+14);
  });
  // pantalla (no se mueve con la cámara)
  if(dosAca())dibujarInterfazDeCadaUno(GU,vw,vh,now);
  else{
    const p=g.p,R0=Math.min(78,vw*.12);
    if(p.hurt>0)GU.fillStyle(0xe63946,.2).fillRect(0,0,vw,vh);
    if(varios)flechas(GU,{cam:sc.cameras.main,jugadores:[p],x:0,w:vw,h:vh},now);
    dibujarEstados(GU,12);
    if(p.radar>0)dibujarRadar(GU,vw-R0-14,R0+14,R0,now);
  }
  if(g.boss)dibujarJefe(GU,vw);
  limpiarPools();
  for(let i=ti;i<textos.length;i++)textos[i].setVisible(false);
  repartirCamaras(sc);
}

/* ---------- jugador ---------- */
function dibujarJugador(now){
  const {gHalo:GH,gSombra:GS,gLow:GL}=escena,p=g.p,varios=deACuantos();
  if(p.ausente)return;
  if(p.caido&&varios){dibujarCaido(p,now);return}
  if(varios)GL.lineStyle(3,hex(COLOR_J[p.n]),.9).strokeCircle(p.x,p.y,p.r+8); // el aro dice quién es quién
  if(p.control==='red')escena.gTop.fillStyle(0,.55).fillRect(p.x-18,p.y-34,36,5).fillStyle(hex(COLOR_J[p.n]),1).fillRect(p.x-18,p.y-34,36*Math.max(0,p.hp/100),5); // la vida del que juega en otra PC
  const it=g.bar[g.sel],suit=p.suit>0,oculto=p.inv>0&&Math.floor(now*20)%2,T=p.talla||1,alfa=invisible()?.22:1; // T = tamaño (gigantismo)
  dibujarEfectos(p,now,T,alfa);
  if(p.speed>0&&!oculto)GH.fillStyle(0x5ce1e6,.33).fillCircle(p.x,p.y,p.r*1.8+Math.sin(now*12)*2);
  if(p.armor>0&&p.armorTipo==='campo'&&!oculto){ // burbuja del campo de fuerza (brilla cuando rebota algo)
    const f=p.campoFlash||0,ond=Math.sin(now*5)*2;
    GH.fillStyle(0x5ce1e6,.1+f*2).fillCircle(p.x,p.y,p.r+22+ond);
    GH.lineStyle(2+f*15,0x8ff3ff,.55+Math.sin(now*8)*.2+f*2).strokeCircle(p.x,p.y,p.r+22+ond);
    GH.lineStyle(2,0xffffff,.5);arco(GH,p.x,p.y,p.r+17,-2.4,-1.6);
  }
  if(!(p.jet>0||p.aterriza)&&!oculto)GS.fillStyle(0,.25*alfa).fillEllipse(p.x+4,p.y+5,p.r*2*T*(suit?1.1:1),p.r*1.7*T*(suit?1.1:1)); // sombra en el piso (no gira con la mira)
  if((p.jet>0||p.aterriza)&&!oculto){ // jetpack: sombra lejos (vas alto), mochila atrás y llamitas al moverte
    const c=Math.cos(p.ang),s=Math.sin(p.ang),bx=p.x-c*p.r*1.15,by=p.y-s*p.r*1.15;
    GS.fillStyle(0,.28).fillEllipse(p.x+14,p.y+20,p.r*2.2,p.r*1.3);
    if(p.mov)for(const k of [-1,1]){
      const fx=bx-s*k*7-c*4,fy=by+c*k*7-s*4,L=14+Math.random()*10,tx=fx-c*L,ty=fy-s*L;
      GL.fillStyle(0xff5a1f,.95).fillTriangle(fx-s*5,fy+c*5,fx+s*5,fy-c*5,tx,ty);
      GL.fillStyle(0xffd23f,1).fillTriangle(fx-s*2.8,fy+c*2.8,fx+s*2.8,fy-c*2.8,fx-c*L*.55,fy-s*L*.55);
      GH.fillStyle(0xff8c1a,.25).fillCircle(fx-c*L*.4,fy-s*L*.4,7);
    }
    for(const k of [-1,1]){const tx=bx-s*k*7,ty=by+c*k*7;GL.fillStyle(0x3f4349,1).fillCircle(tx,ty,7.5);GL.fillStyle(0x8a8f96,1).fillCircle(tx,ty,6);GL.fillStyle(0xd9dde2,1).fillCircle(tx+c*1.5-s*1.5,ty+s*1.5+c*1.5,2.2)}
    GL.fillStyle(0xe63946,1).fillCircle(bx+c*2,by+s*2,3);
  }
  const key='jugador_'+(suit?'superheroe':p.armor>0&&p.armorTipo==='chaleco'?'chaleco':'normal');
  const s=spr('jugador',p,key,11);s.setPosition(p.x,p.y).setRotation(p.ang).setVisible(!oculto).setAlpha(alfa);tam(s,key,T);
  tinte(s,p.hurt>0?0xff7070:conEfecto('oleo')?0xc9a27a:null);
  if(EN_MANO[it])enMano(p,it,T).setVisible(!oculto).setAlpha(alfa);
  if(p.alivio>0&&!oculto)GH.fillStyle(0x7dff8a,.16+Math.sin(now*5)*.06).fillCircle(p.x,p.y,p.r*1.7*T);
  if(p.suero>0)escena.gTop.fillStyle(0,.65).fillRect(p.x-21,p.y-46,42,8).fillStyle(0xe63946,1).fillRect(p.x-20,p.y-45,40*(1-p.suero/AJUSTES.sueroSegundos),6); // cuánto pasó del suero
  if(it==='laserrojo'&&!oculto)visor(p.x,p.y,p.ang,p.r,!!g.beam);
  if(p.lento>0&&!oculto)GH.fillStyle(0xbfefff,.35).fillCircle(p.x,p.y,p.r*1.5);
  if(it&&!EN_MANO[it]&&it!=='laserrojo'&&it!=='shuriken'){const m=spr('mano',p,'it_'+it,11.1);m.setPosition(p.x+Math.cos(p.ang+.9)*16*T,p.y+Math.sin(p.ang+.9)*16*T).setVisible(!oculto).setAlpha(alfa);tam(m,'it_'+it,18/48*T)}
}

// Las que se ven enteras en la mano: [textura, cuánto giran al pegar, ángulo en reposo, cuánto dura el golpe]
const EN_MANO={katana:['katana_mano',2.2,.5,.2],guitarra:['guitarra_mano',2.4,.6,.2],hacha:['hacha_mano',2.7,.6,.3],bate:['bate_mano',2.5,.6,.2],motosierra:['motosierra_mano',0,.12,.2],sopladora:['sopladora_mano',0,.12,.2]};
function enMano(o,it,T=1){
  const [key,giro,quieta,dura]=EN_MANO[it],s=spr('enMano',o,key,10.9),tiembla=CHORROS[it]&&g.chorro?.k===it?R(-.05,.05):0;
  s.setPosition(o.x,o.y).setRotation(o.ang+(giro&&o.swing>0?(o.swing/dura-.5)*giro:quieta)+tiembla);return tam(s,key,T);
}

/* ---------- armas especiales ---------- */
const TAM_PROJ={hacha:46,bate:40,red:40,katana:34,guitarra:42,boomerang:34,shuriken:32,bidon:30,matafuegos:32,cebo:28,trapezoedro:32,balon:30,whisky:34,botella:34}; // tamaño al volar (los demás, 22)
// Trapezoedro: la caja; al abrirse, un vacío oscuro con el ojo de tres lóbulos y los tentáculos (el círculo marca hasta dónde llegan)
function dibujarTrapezo(t,now){
  const {gSombra:GS,gLow:GL,gHalo:GH,gTop:GT}=escena,S=AJUSTES.trapezoSegundos,col=t.enemy?0xb98cff:0xe0304a,abre=abierto(t);
  const k=abre?Math.min(1,(S-t.t)*4,t.t*3):0,tiembla=abre?0:Math.sin(now*50)*1.5*(1-(t.t-S)/AJUSTES.trapezoAbre);
  GS.fillStyle(0,.3).fillEllipse(t.x+3,t.y+9,38,15);
  GL.lineStyle(2,col,.3+Math.sin(now*6)*.12);GL.strokeCircle(t.x,t.y,AJUSTES.trapezoAlcance);
  if(k>0){
    for(let i=4;i>0;i--)GL.fillStyle(0x12061c,.28).fillCircle(t.x,t.y,(26+i*7+Math.sin(now*4+i)*3)*k);
    GL.lineStyle(3,0x5b2a99,.7);for(let i=0;i<3;i++)arco(GL,t.x,t.y,(24+i*9)*k,-now*3+i*2,-now*3+i*2+2.4);
  }
  const s=spr('trapezo',t,'it_trapezoedro',7);s.setPosition(t.x+tiembla,t.y).setAlpha(1);tam(s,'it_trapezoedro',(.8+k*.12));
  if(!k)return;
  const brazos=(t.brazos||[]).filter(b=>b.o); // en red puede llegar uno que ya no está
  for(let i=brazos.length;i<AJUSTES.trapezoBrazos;i++){ // los libres tantean alrededor
    const a=i*Math.PI*2/AJUSTES.trapezoBrazos+Math.sin(now*1.7+i*2)*.5,L=(52+Math.sin(now*2.3+i*1.7)*14)*k;
    tentaculo(GT,t.x,t.y,t.x+Math.cos(a)*L,t.y+Math.sin(a)*L,now,i,.75);
  }
  brazos.forEach((b,i)=>{
    const o=b.o,va=(b.va??1)*k,x=t.x+(o.x-t.x)*va,y=t.y+(o.y-(o.held?14:0)-t.y)*va;tentaculo(GT,t.x,t.y,x,y,now,i,1);
    if(b.tiene){GT.lineStyle(5,0x2f1548,1);arco(GT,x,y,o.r*.95,now*2,now*2+4.6);GT.lineStyle(2,0x7a4aa8,1);arco(GT,x,y,o.r*.95+1,now*2+.3,now*2+4.2)} // enroscado
  });
  // el ojo de tres lóbulos
  const ex=t.x,ey=t.y-6,parpadea=Math.sin(now*1.3)>.985?.15:1;
  GH.fillStyle(0xff3b1f,.22+Math.sin(now*9)*.07).fillCircle(ex,ey,30*k);
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,x=ex+Math.cos(a)*8*k,y=ey+Math.sin(a)*8*k;GT.fillStyle(0x3a0610,1).fillEllipse(x,y,20*k,20*k*parpadea);GT.fillStyle(0xff4d1f,1).fillEllipse(x,y,16*k,16*k*parpadea);GT.fillStyle(0xffc247,1).fillEllipse(x,y,10*k,10*k*parpadea)}
  for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;GT.fillStyle(0x12061c,1).fillEllipse(ex+Math.cos(a)*7*k,ey+Math.sin(a)*7*k,3.5*k,8*k*parpadea)}
  GT.fillStyle(0,.5).fillRect(t.x-18,t.y+24,36,3);GT.fillStyle(col,1).fillRect(t.x-18,t.y+24,36*Math.max(0,t.t/S),3);
}
// Un tentáculo que ondula de (x0,y0) a (x1,y1), más fino en la punta
function tentaculo(G,x0,y0,x1,y1,now,i,g0,oscuro=0x1a0a28,claro=0x4a2470){
  const L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L,n=Math.max(9,Math.round(L/6)),onda=Math.min(9,L*.15);
  for(const [col,f,sube] of [[oscuro,1,0],[claro,.68,-1.2]])for(let j=0;j<=n;j++){
    const u=j/n,o=Math.sin(u*7-now*6+i*2)*onda*Math.sin(u*Math.PI);
    G.fillStyle(col,1).fillCircle(x0+(x1-x0)*u+nx*o,y0+(y1-y0)*u+ny*o+sube,(8.5-u*5.5)*g0*f);
  }
}
// Escarcha, cubito de hielo, espuma y mareo sobre un zombie; y lo que hace si robó un congelador o un gancho
function dibujarFrio(z,lift,now){
  const {gTop:GT,gHalo:GH}=escena,p=z.blanco||g.p;
  if(z.hielo>0){
    const r=z.r*1.35,t=z.hielo<1?Math.sin(now*60)*1.5:0,x=z.x+t,y=z.y;
    GT.fillStyle(0x9fe3ff,.45).fillRoundedRect(x-r,y-r,r*2,r*2,6);GT.lineStyle(2.5,0xe8fbff,.95).strokeRoundedRect(x-r,y-r,r*2,r*2,6);
    GT.lineStyle(2,0xffffff,.85).lineBetween(x-r*.65,y-r*.2,x-r*.2,y-r*.65);GT.lineBetween(x-r*.65,y+r*.15,x+r*.15,y-r*.65);
  }else if(z.frio>0){for(let i=0;i<4;i++){const a=i*1.57+now;GT.fillStyle(0xe8fbff,z.frio).fillCircle(z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r-lift,2.5)}}
  if(z.lento>0){GT.fillStyle(0xf4fbff,.6);for(let i=0;i<4;i++)GT.fillCircle(z.x+Math.cos(i*1.7+1)*z.r*.6,z.y+Math.sin(i*1.7+1)*z.r*.6-lift,z.r*.28)}
  if(z.aturde>0)for(let i=0;i<3;i++){const a=now*7+i*2.1;GT.fillStyle(0xffe066,1).fillCircle(z.x+Math.cos(a)*z.r*.8,z.y-z.r-6+Math.sin(a)*4,3)}
  if(z.red>0){const t=z.red<1.2?Math.sin(now*55)*2:0;malla(z.x+t,z.y-lift,z.r*1.35)} // forcejea antes de soltarse
  if(z.helada>0&&z.rayoFrio&&z.rayoFrio.f>=frame-2)rayoHielo(z.rayoFrio);
  if(z.gancho>0)soga(z.x,z.y,p.x,p.y);
}
const redAbre=new WeakMap(); // cuánto hace que vuela cada red (es solo del dibujo: no va en el proyectil, que viaja por la red)
// Red abierta: hilos cruzados adentro de un círculo. Con r chico lleva menos hilos, para que se vea el zombie
function malla(x,y,r,a=1){
  const G=escena.gTop,k=Math.SQRT1_2;
  const n=r>50?2:1,paso=r*(n>1?.36:.5);
  for(const [w,col] of n>1?[[3.5,0x4a3d26],[1.8,0xe8dcc0]]:[[1.8,0xf2e8d0]]){
    G.lineStyle(w,col,a).strokeCircle(x,y,r);
    for(let i=-n;i<=n;i++){const d=i*paso,l=Math.sqrt(r*r-d*d);for(const s of [-1,1])G.lineBetween(x+(d-l)*k,y+s*(d+l)*k,x+(d+l)*k,y+s*(d-l)*k)}
  }
}
// El dardo del tazer y su cable hasta el que lo tiró
function cableTazer(q){
  const {gTop:GT,gHalo:GH}=escena,p=q.dueno;
  if(p)GT.lineStyle(1.5,0xcfd6dd,.9).lineBetween(p.x+Math.cos(p.ang)*20,p.y+Math.sin(p.ang)*20,q.x,q.y);
  GT.fillStyle(0xffe066,1).fillCircle(q.x,q.y,3);GH.fillStyle(0x8fd8ff,.6).fillCircle(q.x,q.y,8);
}
// La cabeza de un decapitado: vuela en arco girando
function cabeza(f){
  const {gTop:GT,gSombra:GS}=escena,u=1-f.t/f.T,h=Math.sin(u*Math.PI)*40,a=u*14,y=f.y-h,al=Math.min(1,f.t*5);
  GS.fillStyle(0,.25*al).fillEllipse(f.x+3,f.y+5,f.r*2,f.r*1.2);GT.fillStyle(0x3f6b23,al).fillCircle(f.x-Math.cos(a)*f.r*.7,y-Math.sin(a)*f.r*.7,f.r*.6);GT.fillStyle(hex(f.c),al).fillCircle(f.x,y,f.r);
  GT.fillStyle(0xff3b3b,al);for(const s of [-.5,.5])GT.fillCircle(f.x+Math.cos(a+s)*f.r*.6,y+Math.sin(a+s)*f.r*.6,Math.max(1.5,f.r*.2));
}
function rayoHielo(b){
  const {gRayo:GR,gTop:GT}=escena,dx=b.x1-b.x0,dy=b.y1-b.y0,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
  GR.lineStyle(22,0x5cc8ff,.25).lineBetween(b.x0,b.y0,b.x1,b.y1);GR.lineStyle(10,0x9fe3ff,.7).lineBetween(b.x0,b.y0,b.x1,b.y1);GR.lineStyle(3,0xffffff,1).lineBetween(b.x0,b.y0,b.x1,b.y1);
  GT.fillStyle(0xe8fbff,.9);for(let i=0;i<9;i++){const t=Math.random()*l,o=R(-13,13);GT.fillRect(b.x0+ux*t-uy*o-2,b.y0+uy*t+ux*o-2,4,4)} // cristalitos
  GR.fillStyle(0xbfefff,.6).fillCircle(b.x1,b.y1,12+Math.random()*7);
}
function soga(x0,y0,x1,y1){
  const {gLow:GL,gTop:GT}=escena,a=Math.atan2(y1-y0,x1-x0),pta=k=>[x1+Math.cos(a+k)*12,y1+Math.sin(a+k)*12];
  GL.lineStyle(4,0x5b4632,1).lineBetween(x0,y0,x1,y1);GL.lineStyle(2,0xc9a77a,1).lineBetween(x0,y0,x1,y1);
  GT.lineStyle(3.5,0xc9ced3,1);for(const k of [-2.3,2.3,Math.PI]){const [x,y]=pta(k);GT.lineBetween(x1,y1,x,y)}
  GT.fillStyle(0x8a9099,1).fillCircle(x1,y1,4);
}
function dibujarEspeciales(now){
  const {gHalo:GH}=escena;
  cadaUno(p=>{
    const n=totalShurikens();
    for(let i=0;i<n;i++){ // shurikens girando alrededor tuyo
      const o=posShuriken(i,n),s=spr('orbita',p.n+'s'+i,'it_shuriken',11.5);s.setPosition(o.x,o.y).setRotation(now*9);tam(s,'it_shuriken',32/48);
      GH.fillStyle(0xb98cff,.12+Math.sin(now*6+i)*.06).fillCircle(o.x,o.y,17);
    }
    if(g.hielo)rayoHielo(g.hielo);
    if(g.gancho)soga(p.x+Math.cos(p.ang+.9)*14,p.y+Math.sin(p.ang+.9)*14,g.gancho.x,g.gancho.y);
  });
  for(const q of g.proj){
    if(q.k==='shuriken')GH.fillStyle(0xb98cff,.2).fillCircle(q.x,q.y,17);
    else if(q.k==='boomerang')GH.fillStyle(0xffd9a0,.15).fillCircle(q.x,q.y,20);
  }
}

/* ---------- rugbier, viscosidad y cuervo (bestias.js) ---------- */
// Las alas del cuervo: aletea al volar y las pliega en la picada
const aleteo=(z,now)=>z.estado==='pica'?.5:.72+Math.sin(now*(z.estado==='avisa'?26:13)+z.ph)*.28;
// Lo que delata a una caja falsa: gotea y cada tanto se le ven los ojos por la rendija (más seguido si alguien de esta PC le está apuntando)
function pistasDelCofre(b,y,aca){
  const {gTop:GT,gLow:GL}=escena,mirado=aca.some(p=>Math.hypot(p.mx-b.x,p.my-b.y)<45),c=b.t%(mirado?1.3:3.6),abre=c<.5?Math.sin(c/.5*Math.PI):0,g0=(b.t%1.7)/1.7;
  GL.fillStyle(0x2f6b5a,.35).fillEllipse(b.x+2,b.y+17,40,14);
  GT.fillStyle(0x7fd6bd,.9*(1-g0)).fillEllipse(b.x+9,y+13+g0*g0*12,3,5);
  if(!abre)return;
  GT.fillStyle(0x0f1c1a,1).fillRect(b.x-13,y-3-abre*3,26,abre*6);
  for(const s of [-1,1]){GT.fillStyle(0xf4e36a,1).fillEllipse(b.x+s*6,y-3,6,abre*5);GT.fillStyle(0x111111,1).fillEllipse(b.x+s*6,y-3,1.6,abre*4)}
}
function dibujarBestia(z,s,now,p){
  const {gMira:GM,gSombra:GS,gTop:GT}=escena;
  if(z.t==='cuervo'){
    s.scaleY*=aleteo(z,now);
    if(z.estado==='avisa'&&Math.floor(now*16)%2){GM.lineStyle(3,0xff3b3b,.7);dash(GM,z.x,z.y,p.x,p.y,10,8)} // por acá viene
  }else if(z.t==='viscosidad'){
    const o=z.hielo>0?0:Math.sin(now*(z.digiere>0?18:5)+z.ph)*(z.digiere>0?.12:.06);s.scaleX*=1+o;s.scaleY*=1-o; // tiembla como gelatina
  }else if(z.t==='cofre'){
    const late=Math.sin(now*(z.presa?12:5)+z.ph)*(z.hielo>0?0:.04);s.setRotation(z.espera>0?Math.sin(now*50)*.08:0);s.scaleX*=1+late;s.scaleY*=1-late;
    const b=z.presa,o=b?.o,L=b?.va??0;
    for(const [i,b] of [3.3,2.75,-.15,.4].entries()){const a=b+Math.sin(now*2+i*2)*.3,l=40+Math.sin(now*3+i)*6;tentaculo(GT,z.x+Math.cos(a)*22,z.y-6+Math.sin(a)*16,z.x+Math.cos(a)*l,z.y-6+Math.sin(a)*l,now,i,.5,0x0f2622,0x3f7d6a)}
    if(o){const x=z.x+(o.x-z.x)*L,y=z.y-4+(o.y-(o.held?14:0)-z.y+4)*L;const a=Math.atan2(y-z.y+4,x-z.x);tentaculo(GT,z.x+Math.cos(a)*17,z.y-4+Math.sin(a)*13,x,y,now,0,1,0x0f2622,0x3f7d6a);if(b.tiene){GT.lineStyle(5,0x0f2622,1);arco(GT,x,y,o.r*.95,now*2,now*2+4.6);GT.lineStyle(2,0x5fb59a,1);arco(GT,x,y,o.r*.95+1,now*2+.3,now*2+4.2)}}
  }else if(z.t==='rugbier'){
    if(z.balon==='piso'){const b=z.piso,q=spr('balon',z,'it_balon',7);GS.fillStyle(0,.25).fillEllipse(b.x+3,b.y+5,26,13);q.setPosition(b.x,b.y).setRotation(.5);tam(q,'it_balon',30/48)}
    if(z.tira>0){GT.lineStyle(3,0xffe066,.9);arco(GT,z.x,z.y,z.r+10,z.ang-.5,z.ang+.5)}
  }
}

/* ---------- clon, clima y píldora (poderes.js) ---------- */
function dibujarClon(c,now){
  const {gSombra:GS,gLow:GL,gTop:GT}=escena,it=c.bar[c.sel],suit=c.suit>0,titila=c.t<4&&Math.floor(now*8)%2;
  GS.fillStyle(0,.25).fillEllipse(c.x+4,c.y+5,c.r*2,c.r*1.7);
  GL.lineStyle(3,0x3ddc84,.6+Math.sin(now*5)*.2).strokeCircle(c.x,c.y,c.r+7); // aro verde: es tu clon
  const key=suit?'jugador_superheroe':'jugador_normal',s=spr('clon',c,key,10.95);
  s.setPosition(c.x,c.y).setRotation(c.ang).setAlpha(titila?.4:1);tam(s,key);tinte(s,c.hurt>0?0xff7070:0x9dffc4);
  if(EN_MANO[it])enMano(c,it);
  else if(it==='laserrojo')visor(c.x,c.y,c.ang,c.r,!!c.beam);
  else if(it){const m=spr('clonM',c,'it_'+it,11.1);m.setPosition(c.x+Math.cos(c.ang+.9)*16,c.y+Math.sin(c.ang+.9)*16);tam(m,'it_'+it,18/48)}
  if(c.beam)rayoOjos(c.beam,14);
  if(c.hielo)rayoHielo(c.hielo);
  if(c.gancho)soga(c.x,c.y,c.gancho.x,c.gancho.y);
  GT.fillStyle(0,.55).fillRect(c.x-16,c.y-30,32,4);GT.fillStyle(0x3ddc84,1).fillRect(c.x-16,c.y-30,32*Math.max(0,c.hp/100),4);
}
// Lo que se nota de la píldora sobre el jugador
function dibujarEfectos(p,now,T,alfa){
  const {gHalo:GH,gTop:GT,gLow:GL}=escena;
  if(conEfecto('regeneracion'))GH.fillStyle(0x3ddc84,.16+Math.sin(now*4)*.06).fillCircle(p.x,p.y,p.r*2*T);
  if(conEfecto('electrostatica')){
    const R0=AJUSTES.electroRadio;GH.fillStyle(0x3f8fff,.07).fillCircle(p.x,p.y,R0);GH.lineStyle(2,0x8fd8ff,.3+Math.sin(now*9)*.1).strokeCircle(p.x,p.y,R0);
    for(let i=0;i<3;i++){const a=R(0,6.283),d=p.r*T+R(8,26);chispazo(p.x+Math.cos(a)*p.r*T*.8,p.y+Math.sin(a)*p.r*T*.8,p.x+Math.cos(a+.4)*d,p.y+Math.sin(a+.4)*d,.8*alfa,0x8fd8ff,4)}
  }
  if(conEfecto('oleo'))for(let i=0;i<4;i++){const k=(now*1.3+i/4)%1,a=i*1.7;GL.fillStyle(0x2a2018,1-k).fillCircle(p.x+Math.cos(a)*(p.r+k*8),p.y+Math.sin(a)*(p.r+k*8),4*(1-k*.5))}
  if(alfa<1){GT.lineStyle(2,0xd6e4f0,.55);for(let i=0;i<8;i++){const a=i*.785+now;arco(GT,p.x,p.y,p.r*T+3,a,a+.4)}} // solo vos te ves: un contorno punteado
}
function chispazo(x0,y0,x1,y1,a,col,des=9){
  const G=escena.gRayo,l=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(l/16)),pts=[[x0,y0]];
  for(let i=1;i<n;i++)pts.push([x0+(x1-x0)*i/n+R(-des,des),y0+(y1-y0)*i/n+R(-des,des)]);pts.push([x1,y1]);
  for(const [w,c,b] of [[6,col,.35],[2,0xffffff,1]]){G.lineStyle(w,c,a*b);for(let i=1;i<pts.length;i++)G.lineBetween(...pts[i-1],...pts[i])}
}
function dibujarClima(sc,vw,vh,now){
  const {gClima:GC,gCielo:CI,gMira:GM}=sc,ll=g.clima.tormenta,me=g.clima.meteoritos,fade=(t,T)=>Math.min(1,t,(T-t)/1.2);
  if(me>0)GC.fillStyle(0x3a1405,.24*fade(me,AJUSTES.meteoritosSegundos)).fillRect(0,0,vw,vh);
  if(ll>0){
    const f=Math.max(0,fade(ll,AJUSTES.tormentaSegundos)),cam=sc.cameras.main;
    GC.fillStyle(0x07102a,.42*f).fillRect(0,0,vw,vh);
    GC.lineStyle(2,0xa9cdf5,.4*f);
    const n=Math.round(vw*vh/5000); // gotas: caen en diagonal y acompañan a la cámara
    for(let i=0;i<n;i++){
      const v=900+i%5*120,x=(((i*137.5-now*v*.22-cam.scrollX)%vw)+vw)%vw,y=(((i*i*7.31%997/997*vh+now*v-cam.scrollY)%vh)+vh)%vh;
      GC.lineBetween(x,y,x-4,y+18);
    }
    GC.lineStyle(1.5,0xcfe4ff,.4*f);for(let i=0;i<n/6;i++)GC.strokeEllipse(Math.random()*vw,Math.random()*vh,R(5,11),R(3,6)); // salpicaduras
  }
  if(g.relampago>0&&!reduceMotion)GC.fillStyle(0xdbeaff,g.relampago/.16*.3).fillRect(0,0,vw,vh);
  for(const c of g.caidas){ // aviso en el piso: el aro se cierra y cuando llega al centro, cae
    const k=1-c.t/c.T,rayo=c.k==='tormenta',col=rayo?0xffe066:0xff7a1a,pul=.5+Math.sin(now*(8+k*16))*.5;
    GM.fillStyle(col,.1+k*.12).fillCircle(c.x,c.y,c.r);GM.lineStyle(3,col,.55+pul*.45).strokeCircle(c.x,c.y,c.r);
    GM.lineStyle(3,0xffffff,.8).strokeCircle(c.x,c.y,Math.max(2,c.r*(1-k)));
    if(rayo){GM.fillStyle(col,.6+pul*.4);GM.fillTriangle(c.x+4,c.y-18,c.x-11,c.y+4,c.x+2,c.y+3);GM.fillTriangle(c.x-4,c.y+18,c.x+11,c.y-4,c.x-2,c.y-3)}
    else{
      GM.fillStyle(0,.2+k*.35).fillEllipse(c.x,c.y,c.r*k*.9,c.r*k*.7); // la sombra crece
      if(c.t<.75){ // entra desde arriba a la derecha, en llamas
        const q=c.t/.75,x=c.x+q*330,y=c.y-q*640;
        for(let i=9;i>=1;i--){const b=1-i/10;CI.fillStyle(i<3?0xffe066:i<6?0xff9f1c:0xe63946,.5*b).fillCircle(x+i*9+R(-3,3),y-i*17+R(-3,3),24*b+5)}
        const s=spr('meteo',c,'meteorito',19.7);s.setPosition(x,y).setRotation(c.rot+now*5);tam(s,'meteorito',.9);
      }
    }
  }
  for(const f of g.fx){
    if(f.k==='chispa')chispazo(f.x0,f.y0,f.x1,f.y1,Math.min(1,f.t/.1),f.c||0x8fd8ff);
    else if(f.k==='rayo'){
      const a=f.t/.3;CI.fillStyle(0xbfe0ff,a*.5).fillCircle(f.x,f.y,f.r*(1.15-a*.35));
      for(const [w,c,b] of [[22,0x5ca8ff,.35],[9,0xbfe0ff,.8],[4,0xffffff,1]]){CI.lineStyle(w,c,a*b);for(let i=1;i<f.pts.length;i++)CI.lineBetween(...f.pts[i-1],...f.pts[i])}
    }
  }
}

// El Bosque y la fuente del Shopping: rayitas que corren con el agua de los ríos y ondas alrededor de quien está en el agua
function dibujarAgua(GD,GL,now){
  const V=AJUSTES.rioVelocidad;
  GD.lineStyle(2,0xcfe8ff,.35);
  for(const r of mapa.rios){
    if(!r.segs){let acc=0;r.segs=[];for(let i=0;i<r.pts.length-1;i++){const a=r.pts[i],b=r.pts[i+1],l=Math.hypot(b.x-a.x,b.y-a.y);r.segs.push({a,ux:(b.x-a.x)/l,uy:(b.y-a.y)/l,l,acc});acc+=l}}
    for(const [k,lado] of [[0,-.28],[17,0],[31,.28]])for(const s of r.segs){
      let d=((now*V+k-s.acc)%46+46)%46;
      for(;d<s.l;d+=46){
        const x=s.a.x+s.ux*d-s.uy*lado*r.w,y=s.a.y+s.uy*d+s.ux*lado*r.w;
        if(r.puentes.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+6))continue;
        GD.lineBetween(x,y,x+s.ux*12,y+s.uy*12);
      }
    }
  }
  const onda=(x,y,rr)=>{if(enLaguna(x,y)||corrienteEn(x,y))GL.lineStyle(2,0xcfe8ff,.55).strokeEllipse(x,y+4,rr*2.6+Math.sin(now*6)*2,rr*1.7)};
  for(const j of g.jugadores)if(!j.ausente)onda(j.x,j.y,j.r);
  for(const z of g.zs)if(!z.d.vuela&&!z.bajo&&!z.parte)onda(z.x,z.y,z.r);
}
// Brazo del gusano: pozo, segmentos desde la base hasta la garra (se estira con z.ext) y la línea de aviso antes del golpe
function dibujarBrazo(z,now){
  const {gLow:GL,gTop:GT,gMira:GM}=escena,k=.4+.6*z.sale,r=z.r*k,c=Math.cos(z.aa??z.ang),s=Math.sin(z.aa??z.ang);
  const tiembla=z.fase==='carga'||z.fase==='tira'?Math.sin(now*70)*3:0,L=(z.r*1.6+(z.ext||0))*k,blanco=z.flash>0;
  GL.fillStyle(0x7a5534,1);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;GL.fillCircle(z.x+Math.cos(a)*r*1.05,z.y+Math.sin(a)*r*.95,r*.22)}
  GL.fillStyle(0x2b1d10,1).fillEllipse(z.x,z.y,r*2.1,r*1.9);
  if(z.fase==='tira'){GM.lineStyle(3,0xff9f1c,.65+Math.sin(now*30)*.3);for(let i=0;i<6;i++){const d0=z.r*1.6+i*40;GM.lineBetween(z.x+c*d0,z.y+s*d0,z.x+c*(d0+20),z.y+s*(d0+20))}}
  if(z.fase==='carga'){const A=z.r*1.6+BRAZO_GUSANO.alcance;GM.lineStyle(4,0xff9f1c,.35+Math.sin(now*30)*.25).lineBetween(z.x,z.y,z.x+c*A,z.y+s*A)}
  const n=Math.max(5,Math.round(L/9));
  for(let i=0;i<=n;i++){
    const t=i/n,ond=Math.sin(t*3+now*6)*r*.25*(1-t),px=z.x+c*L*t-s*(ond+tiembla),py=z.y+s*L*t+c*(ond+tiembla);
    GT.fillStyle(blanco?0xffffff:i%2?0xa8606b:0xc97b84,1).fillCircle(px,py,r*(.72-t*.36));
  }
  const tx=z.x+c*L-s*tiembla,ty=z.y+s*L+c*tiembla,abre=z.fase==='carga'?.9:z.fase==='golpe'?.2:.5,R0=r*.9;
  // garra: dos colmillos curvos que se abren antes del golpe y se cierran al agarrar
  GT.fillStyle(0xf2efe8,1);
  for(const sg of [-1,1]){
    const a1=Math.atan2(s,c)+sg*abre,mx=tx+Math.cos(a1)*R0,my=ty+Math.sin(a1)*R0,a2=a1-sg*1.1,px=mx+Math.cos(a2)*R0*.9,py=my+Math.sin(a2)*R0*.9;
    const nx=-Math.sin(a1)*r*.2,ny=Math.cos(a1)*r*.2;
    GT.fillTriangle(tx+nx,ty+ny,tx-nx,ty-ny,mx,my);GT.fillTriangle(mx+nx*.6,my+ny*.6,mx-nx*.6,my-ny*.6,px,py);
  }
  GT.fillStyle(0xffd23f,1).fillCircle(tx-c*r*.35,ty-s*r*.35,2.5);
}

// Powerups y efectos activos, arriba a la izquierda, con su barrita de tiempo
function dibujarEstados(G,x){
  const p=g.p,list=[];
  if(p.suit>0)list.push(['superheroe',p.suit/AJUSTES.superheroeSegundos,0xb98cff]);
  if(p.armor>0)list.push([p.armorTipo,p.armor/(p.armorMax||1),p.armorTipo==='campo'?0x5ce1e6:0x5b7bb0]);
  if(p.clari>0)list.push(['clarividencia',p.clari/AJUSTES.clarividenciaSegundos,0xc9a0ff]);
  if(p.speed>0)list.push(['velocidad',p.speed/AJUSTES.velocidadSegundos,0x5ce1e6]);
  for(const c of g.clones)if(c.dueno===p)list.push(['clon',c.t/AJUSTES.clonSegundos,0x3ddc84,c]);
  if(g.clima.tormenta>0)list.push(['tormenta',g.clima.tormenta/AJUSTES.tormentaSegundos,0x5ca8ff]);
  if(g.clima.meteoritos>0)list.push(['meteoritos',g.clima.meteoritos/AJUSTES.meteoritosSegundos,0xff9f1c]);
  for(const k in PILDORA)if(p.efectos[k]>0)list.push([k,p.efectos[k]/PILDORA[k].segundos,hex(PILDORA[k].color)]);
  if(p.alivio>0)list.push(['analgesicos',Math.min(1,p.alivio/AJUSTES.analgesicosSegundos),0x7dff8a]);
  if(p.borracho>0)list.push(['whisky',p.borracho/AJUSTES.whiskySegundos,0xd98a2b]);
  if(p.jet>0)list.push(['jetpack',p.jet/AJUSTES.jetpackSegundos,0xff8c1a]);
  if(p.radar>0)list.push(['radar',p.radar/AJUSTES.radarSegundos,0x3ddc84]);
  list.forEach(([k,f,col,id=k],i)=>{
    const y=12+i*34;
    G.fillStyle(0,.65).fillRoundedRect(x,y,112,28,8);
    const s=spr('estado',typeof id==='string'?p.n+id:id,'it_'+k,31);s.setScrollFactor(0).setPosition(x+15,y+14);tam(s,'it_'+k,22/48);
    G.fillStyle(0xffffff,.2).fillRect(x+32,y+11,70,6);G.fillStyle(col,1).fillRect(x+32,y+11,70*Math.max(0,f),6);
  });
}
function dibujarJefe(G,vw){
  const z=g.boss,w=Math.min(440,vw-280),x=(vw-w)/2,y=16;
  if(w<120)return;
  G.fillStyle(0,.7).fillRoundedRect(x-10,y-4,w+20,40,10);
  texto(vw/2,y+8,z.d.name+(z.rage?' ('+(z.d.enojo||'¡enojado!')+')':''),{size:14,fixed:true,depth:31});
  G.fillStyle(0xffffff,.13).fillRect(x,y+20,w,9);G.fillStyle(z.rage?0xff3b3b:0xe63946,1).fillRect(x,y+20,w*Math.max(0,z.hp/z.max),9);
}
// Radar: zombies (rojo), cajas (amarillo) y powerups (celeste)
function dibujarRadar(G,x,y,R0,now){
  const p=g.p,esc=R0/AJUSTES.radarAlcance;
  G.fillStyle(0x04200d,.85).fillCircle(x,y,R0);
  G.lineStyle(1,0x3ddc84,.4);for(const f of [.33,.66,1])G.strokeCircle(x,y,R0*f);
  G.lineBetween(x-R0,y,x+R0,y);G.lineBetween(x,y-R0,x,y+R0);
  G.lineStyle(2,0x3ddc84,1).lineBetween(x,y,x+Math.cos(now*3)*R0,y+Math.sin(now*3)*R0);
  const dot=(ox,oy,c,r)=>{let dx=(ox-p.x)*esc,dy=(oy-p.y)*esc;const d=Math.hypot(dx,dy);if(d>R0-3){dx*=(R0-3)/d;dy*=(R0-3)/d}G.fillStyle(c,1).fillCircle(x+dx,y+dy,r)};
  for(const b of g.boxes)dot(b.x,b.y,0xffe066,3.5);
  for(const u of g.pus)dot(u.x,u.y,0x5ce1e6,3.5);
  for(const z of g.zs)dot(z.x,z.y,z.aliado>0?0x7dff8a:0xff4d4d,z.boss?6:z.t==='grandote'?4:2.5);
  for(const c of g.clones)dot(c.x,c.y,0x3ddc84,3.5);
  for(const j of g.jugadores)if(j!==p&&!j.ausente)dot(j.x,j.y,hex(COLOR_J[j.n]),4);
  G.fillStyle(0xffffff,1).fillCircle(x,y,3);
  texto(x,y+R0+14,'Radar '+Math.ceil(p.radar)+' s',{size:12,fixed:true,depth:31,stroke:true});
}
