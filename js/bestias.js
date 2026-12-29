// Zombie rugbier, viscosidad, cuervo y Cofre de los Profundos: cómo se comportan. Los datos (vida, velocidad, daño...) están en ZT y AJUSTES (config.js).

/* ---------- viscosidad ---------- */
const seLaCome=(z,o)=>o!==z&&!o.boss&&!o.parte&&!o.d.vuela&&!o.bajo&&!o.held&&!(o.aliado>0)&&!o.d.inerte&&o.t!=='viscosidad'&&o.hp<o.max*AJUSTES.viscosaHerido;
function comerZombie(z,o){
  g.zs.splice(g.zs.indexOf(o),1);
  if(o.item){const pos=spotNear(o.x,o.y,60);if(pos)g.boxes.push(newBox(pos,{item:o.item}))}
  z.masa++;z.r=ZT.viscosidad.r+z.masa*AJUSTES.viscosaCrece;
  z.max+=AJUSTES.viscosaVida;z.hp=Math.min(z.max,z.hp+AJUSTES.viscosaVida+o.max*.5);
  z.d={...z.d,dps:z.d.dps+3,pts:z.d.pts+o.d.pts}; // los puntos del que se comió los cobrás cuando la eliminás
  z.digiere=.8;
  splat(o.x,o.y,'#c98a2b',14);g.fx.push({k:'txt',x:z.x,y:z.y-z.r-14,t:1,s:'¡glup!',c:'#e8b04a'});sonar('viscosa',160,.3,'sine',.06,.4);
}
function morirInflamable(z){
  reventarBidon(z.x,z.y,Math.min(1,.2+(z.masa||0)*.13));
  if(z.burn>0)tocarPiso('fuego',z.x,z.y,20); // si murió quemada, el charco se prende
}

/* ---------- Cofre de los Profundos ---------- */
// Dormido es una caja más, con trampa:true. Al abrirla pasa a ser un zombie 'cofre' que no se mueve, y si no pesca nada vuelve a ser caja.
// guarda = el objeto que tiene adentro. presa = {o = a quién agarró, va = de 0 a 1 mientras lo busca, tiene = ya lo agarró}
function despertarCofre(b){
  g.boxes.splice(g.boxes.indexOf(b),1);
  const z=makeZombie('cofre',{x:b.x,y:b.y},{guarda:b.item,espera:AJUSTES.cofreEspera});pushOut(z,z.r);if(b.vida)z.hp=b.vida;
  g.zs.push(z);g.shake=Math.max(g.shake,.25);splat(z.x,z.y,'#3f7d6a',14);g.fx.push({k:'txt',x:z.x,y:z.y-34,t:1,s:'¡GRRLUB!',c:'#9dffd9'});
  sonar('cofre_abre',80,.6,'sawtooth',.08,.5);say('¡Esa caja no era una caja! ¡Alejate!');
}
function dormirCofre(z){
  g.zs.splice(g.zs.indexOf(z),1);
  g.boxes.push(newBox({x:z.x,y:z.y},{trampa:true,visto:true,vida:z.hp,...(z.guarda?{item:z.guarda}:{})}));
  g.fx.push({k:'poof',x:z.x,y:z.y,t:.3,c:'#3f7d6a'});sonar('cofre_cierra',140,.12,'square',.06,.5);
}
function soltarPresa(z){const b=z.presa;z.presa=null;if(b.tiene&&b.o.d){b.o.held=false;b.o.kx=b.o.ky=0;b.o.aturde=.5}}
function siguePresa(z,b){
  const o=b.o,cerca=Math.hypot(o.x-z.x,o.y-z.y)<AJUSTES.cofreAlcance+30;
  if(!o.d)return cerca&&activos().includes(o)&&seDejaAgarrar(o);
  return g.zs.includes(o)&&!(o.aliado>0)&&!o.bajo&&(b.tiene||(cerca&&!o.held));
}
function buscarPresa(z){
  const A=AJUSTES.cofreAlcance,L=[...blancos({x:z.x,y:z.y,r:A,vuelan:false,brazos:false}).filter(o=>!pesado(o)),...activos().filter(seDejaAgarrar)];
  return masCercano(L.filter(o=>!loAgarro(o)&&lineFree(z.x,z.y,o.x,o.y)),z.x,z.y,A);
}

/* ---------- lo que hace cada uno (igual que en enemigos.js) ---------- */
Object.assign(HABILIDADES,{
  rugbier(z,dt,d){ // te tira el balón y lo va a buscar
    const p=g.p;z.cd-=dt;if(z.giveUp>0)z.giveUp-=dt;
    if(z.balon==='vuela'){
      if(!g.eproj.includes(z.pelota)){const b=z.pelota;z.balon='piso';z.piso={x:b.x-b.vx*.03,y:b.y-b.vy*.03};pushOut(z.piso,10);z.pisoT=6}
      return null;
    }
    if(z.balon==='piso'){
      const b=z.piso;z.pisoT-=dt;
      if(z.pisoT<=0||Math.hypot(b.x-z.x,b.y-z.y)<z.r+12){z.balon='mano';z.cd=R(...AJUSTES.balonCada);return null} // si no llega, saca otro
      return z.giveUp>0||!lineFree(z.x,z.y,b.x,b.y)?null:{tx:b.x,ty:b.y};
    }
    if(z.tira>0){
      z.tira-=dt;
      if(z.tira<=0){z.pelota=enemyShot(z,'balon',AJUSTES.balonVelocidad,AJUSTES.balonDanio,'#a5582a',10,.05,d+120);z.pelota.gira=true;z.balon='vuela';sonar('balon',300,.15,'triangle',.05,.6)}
      return{stop:true};
    }
    if(z.cd<=0&&d<430&&d>90&&lineFree(z.x,z.y,p.x,p.y)){z.tira=.45;return{stop:true}}
    return null;
  },
  viscosidad(z,dt,d){ // busca zombies lastimados para comérselos; si no, te escupe
    const p=g.p;z.masa??=0;z.cd-=dt;if(z.giveUp>0)z.giveUp-=dt;
    if(z.digiere>0){z.digiere-=dt;return{stop:true}}
    if(z.masa<AJUSTES.viscosaMaximo&&!(z.giveUp>0)){
      let e=null,bd=AJUSTES.viscosaHuele;
      for(const o of g.zs){if(!seLaCome(z,o))continue;const n=Math.hypot(o.x-z.x,o.y-z.y);if(n<bd&&lineFree(z.x,z.y,o.x,o.y)){bd=n;e=o}}
      if(e){
        if(bd<z.r+e.r+8){comerZombie(z,e);return{stop:true}}
        return{tx:e.x,ty:e.y,speedMul:1.6};
      }
    }
    if(z.cd<=0&&d<400&&lineFree(z.x,z.y,p.x,p.y)){enemyShot(z,'baba',360,AJUSTES.babaDanio,'#c98a2b',7+z.masa,.06,480);sonar('acido',200,.2,'sine',.05,.5);z.cd=R(2.2,3.2)}
    return null;
  },
  cofre(z,dt){ // agarra al más cercano (vos o un zombie), lo arrastra y se lo come. A vos te muerde al tocarte, como cualquier zombie (dps)
    const quieto={stop:true};
    if(z.espera>0){z.espera-=dt;return quieto}
    if(z.presa&&!siguePresa(z,z.presa))soltarPresa(z);
    if(!z.presa){const o=buscarPresa(z);if(o)z.presa={o,va:0,tiene:false}}
    const b=z.presa;
    if(b||z.hp<z.hpAntes)z.hambre=0;else z.hambre=(z.hambre||0)+dt; // si le estás pegando, tampoco se duerme
    z.hpAntes=z.hp;
    if(!b){if(z.hambre>=AJUSTES.cofreDuerme)dormirCofre(z);return quieto}
    const o=b.o,bicho=!!o.d;
    if(!b.tiene){
      b.va=Math.min(1,b.va+dt*6);if(b.va<1)return quieto;
      b.tiene=true;sonar('cofre_agarra',160,.12,'sawtooth',.04,.5);
      if(bicho){cortarAtaque(o);o.held=true}else con(o,()=>say('¡Te agarró el cofre! ¡Caminá para el otro lado!'));
    }
    if(arrastrar(o,z.x,z.y,z.r,bicho?AJUSTES.cofreTira:AJUSTES.cofreTeTira,dt)&&bicho)tragar(o,AJUSTES.cofreTraga*dt,z.x,z.y,'#3f7d6a','cofre_traga');
    return quieto;
  },
  cuervo(z,dt,d){ // da vueltas alrededor tuyo, avisa con un graznido y se tira en picada
    const p=g.p,haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    if(z.orb===undefined){z.orb=haciaVos+Math.PI;z.sentido=Math.random()<.5?1:-1;z.vx=z.vy=0;z.estado='vuela';z.alto=1;z.radio=R(180,250);z.cd=R(2,4.5)}
    if(z.estado==='pica'){
      z.st-=dt;z.alto=Math.max(.12,z.alto-dt*4);
      cadaUno(p=>{if(!z.pego&&Math.hypot(p.x-z.x,p.y-z.y)<z.r+p.r+6){z.pego=true;damagePlayer(AJUSTES.cuervoDanio);sonar('golpe_jugador',90,.08,'square',.04)}});
      if(z.st<=0){z.estado='vuela';z.cd=R(2.5,4.5);z.orb=haciaVos+Math.PI}
      return{vx:z.vx,vy:z.vy,ang:z.aa};
    }
    z.alto=Math.min(1,z.alto+dt*1.5);
    if(z.estado==='avisa'){
      z.st-=dt;z.aa=haciaVos;z.vx*=Math.pow(.02,dt);z.vy*=Math.pow(.02,dt);
      if(z.st<=0){const V=AJUSTES.cuervoPicada;z.estado='pica';z.pego=false;z.st=(d+130)/V;z.vx=Math.cos(haciaVos)*V;z.vy=Math.sin(haciaVos)*V} // va derecho a donde estabas
      return{vx:z.vx,vy:z.vy,ang:haciaVos};
    }
    z.cd-=dt;
    if(z.cd<=0&&d<340&&g.zs.filter(o=>o.t==='cuervo'&&(o.estado==='avisa'||o.estado==='pica')).length<2){z.estado='avisa';z.st=AJUSTES.cuervoAviso;sonar('cuervo',700,.25,'sawtooth',.04,.6)}
    z.orb+=dt*z.sentido*z.sp*.85/z.radio;
    const tx=clamp(p.x+Math.cos(z.orb)*z.radio,20,W-20),ty=clamp(p.y+Math.sin(z.orb)*z.radio,20,H-20),dx=tx-z.x,dy=ty-z.y,l=Math.hypot(dx,dy)||1,v=Math.min(z.sp*1.2,l*4),k=Math.min(1,dt*4);
    z.vx+=(dx/l*v-z.vx)*k;z.vy+=(dy/l*v-z.vy)*k;
    return{vx:z.vx,vy:z.vy};
  }
});

/* ---------- dibujos ---------- */
function balonRugby(c,x,y,a,L){ // ovalado, con costura blanca
  c.save();c.translate(x,y);c.rotate(a);
  c.fillStyle='#a5582a';c.beginPath();c.moveTo(-L,0);c.quadraticCurveTo(0,-L*1.15,L,0);c.quadraticCurveTo(0,L*1.15,-L,0);c.fill();
  c.strokeStyle='#fff4e0';c.lineWidth=L*.13;c.beginPath();c.moveTo(-L*.35,0);c.lineTo(L*.35,0);for(const i of [-.22,0,.22]){c.moveTo(i*L,-L*.16);c.lineTo(i*L,L*.16)}c.stroke();
  c.beginPath();for(const s of [-1,1]){c.moveTo(s*L*.62,-L*.27);c.quadraticCurveTo(s*L*.5,0,s*L*.62,L*.27)}c.stroke();c.restore();
}
function rugbierSprite(c,z,r,fl){
  const piel=fl?'#fff':z.d.skin,camiseta=fl?'#fff':z.d.shirt,con=!z.sinBalon;
  c.lineCap='round';c.strokeStyle=piel;c.lineWidth=r*.4;
  c.beginPath();c.moveTo(r*.1,-r*.95);c.lineTo(r*1.45,-r*.6);c.stroke();c.fillStyle=piel;circ(c,r*1.55,-r*.58,r*.27); // un brazo adelante, para apartar
  c.beginPath();c.moveTo(0,r*1.0);if(con)c.quadraticCurveTo(r*.3,r*1.65,r*.75,r*1.15);else c.lineTo(r*.95,r*.95);c.stroke();
  if(con)balonRugby(c,r*.5,r*1.05,.35,r*.62); // el otro abraza el balón
  c.fillStyle=camiseta;c.beginPath();c.ellipse(-r*.05,0,r*.65,r*1.15,0,0,7);c.fill();
  c.fillStyle='#f4f1e8';c.fillRect(-r*.6,-r*.16,r*.75,r*.32); // franja de la camiseta
  for(const s of [-1,1]){ // hombreras
    c.fillStyle=fl?'#fff':'#e9e4d6';c.beginPath();c.ellipse(0,s*r*.98,r*.58,r*.44,0,0,7);c.fill();
    c.strokeStyle='#8c1f2c';c.lineWidth=r*.12;c.stroke();
  }
  c.fillStyle=piel;circ(c,r*.14,0,r*.55);
  c.fillStyle=fl?'#fff':'#23262e';c.beginPath();c.arc(r*.1,0,r*.62,Math.PI*.36,Math.PI*1.64);c.closePath();c.fill(); // casco
  c.strokeStyle='#d9a441';c.lineWidth=r*.12;c.beginPath();c.moveTo(-r*.5,0);c.lineTo(r*.22,0);c.moveTo(-r*.12,-r*.55);c.lineTo(-r*.12,r*.55);c.stroke();
  c.fillStyle='#ff3b3b';circ(c,r*.5,-r*.18,r*.1);circ(c,r*.5,r*.18,r*.1);c.lineCap='butt';
}
function viscosidadSprite(c,r){
  const gota=(q,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,b=r*q*(1+.09*Math.sin(a*5+.7)+.06*Math.sin(a*3));c.lineTo(Math.cos(a)*b,Math.sin(a)*b)}c.closePath();c.fill()};
  gota(1.12,'#6b4312');gota(1,'rgba(222,156,48,.93)');gota(.72,'rgba(247,196,92,.6)');
  c.strokeStyle='#f3e6c4aa';c.lineCap='round';c.lineWidth=r*.12; // huesos de lo que se comió
  for(const [x,y,a] of [[-.45,-.3,.6],[-.3,.45,-.5]]){c.save();c.translate(x*r,y*r);c.rotate(a);c.beginPath();c.moveTo(-r*.2,0);c.lineTo(r*.2,0);c.stroke();c.fillStyle='#f3e6c4aa';for(const s of [-1,1])for(const t of [-1,1])circ(c,s*r*.22,t*r*.06,r*.08);c.restore()}
  c.lineCap='butt';c.fillStyle='#5a3208';c.beginPath();c.ellipse(r*.62,0,r*.17,r*.36,0,0,7);c.fill(); // boca
  for(const s of [-1,1]){c.fillStyle='#fffbe6';circ(c,r*.4,s*r*.42,r*.21);c.fillStyle='#2b1705';circ(c,r*.47,s*r*.42,r*.1)}
  c.fillStyle='#fff8';c.beginPath();c.ellipse(-r*.3,-r*.62,r*.24,r*.1,-.5,0,7);c.fill();
}
const percebes=(c,L)=>{for(const [x,y,q] of L){c.fillStyle='#8fa39a';circ(c,x,y,q);c.fillStyle='#dfe8dc';circ(c,x-q*.15,y-q*.15,q*.65);c.fillStyle='#2b3a38';circ(c,x,y,q*.3)}};
// Dormido: la caja sorpresa de siempre, pero húmeda, con percebes y un par de algas
function cofreDormido(c){
  icon(c,'caja',48);
  c.fillStyle='#2f6b5a55';rr(c,-18,8,36,10,4);c.fill();
  c.strokeStyle='#3f7d5a';c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(13,-18);c.quadraticCurveTo(17,-11,12,-5);c.moveTo(16,-17);c.quadraticCurveTo(20,-12,17,-8);c.stroke();c.lineCap='butt';
  percebes(c,[[-13,12,3.6],[-7.5,14.5,2.6],[-15,6,2.2]]);
}
// Despierto: la caja abierta y, desbordando, una masa verdosa llena de ojos y bocas
function cofreSprite(c,r){
  const u=r/22;c.save();c.scale(u,u);
  c.fillStyle='#7d552a';c.beginPath();c.moveTo(-20,-10);c.lineTo(-24,-34);c.lineTo(24,-34);c.lineTo(20,-10);c.closePath();c.fill(); // la tapa, abierta para atrás
  c.fillStyle='#b9833f';c.beginPath();c.moveTo(-17,-13);c.lineTo(-20,-31);c.lineTo(20,-31);c.lineTo(17,-13);c.closePath();c.fill();
  const masa=(q,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<=44;i++){const a=i/44*Math.PI*2,b=q*(1+.1*Math.sin(a*5+1)+.07*Math.sin(a*8));c.lineTo(Math.cos(a)*b*1.12,-6+Math.sin(a)*b*.95)}c.closePath();c.fill()};
  masa(23,'#0f2622');masa(20.5,'#2a5a4c');masa(14,'#3f7d6a');
  const boca=(x,y,w,h,g)=>{c.save();c.translate(x,y);c.rotate(g);c.fillStyle='#2a0712';c.beginPath();c.ellipse(0,0,w,h,0,0,7);c.fill();c.fillStyle='#f0ead0';for(let i=-2;i<=2;i++)for(const s of [-1,1]){const px=i*w*.34,py=s*h*Math.sqrt(1-(i*.34)**2);c.beginPath();c.moveTo(px-w*.15,py);c.lineTo(px+w*.15,py);c.lineTo(px,py-s*h*.6);c.fill()}c.restore()};
  boca(0,0,11,5.5,.05);boca(-13,-14,5,2.8,-.7);boca(14,-12,4.6,2.6,.8);
  for(const [x,y,q] of [[-6,-14,4.6],[5,-16,5.4],[-15,-4,3.4],[15,-3,3.8],[0,-23,3.2],[-1,-9,2.6],[10,-22,2.4]]){c.fillStyle='#f4f0b8';circ(c,x,y,q);c.fillStyle='#d9a21f';circ(c,x,y,q*.62);c.fillStyle='#111';c.beginPath();c.ellipse(x,y,q*.2,q*.55,0,0,7);c.fill()}
  c.fillStyle='#d9a35b';rr(c,-21,6,42,18,4);c.fill();c.fillStyle='#b9833f';c.fillRect(-21,12,42,6); // el frente de la caja, por delante de la masa
  c.fillStyle='#2a5a4c';for(const [x,h] of [[-14,9],[-4,6],[9,11]]){rr(c,x-3,3,6,h+4,3);c.fill()} // baba que cae
  percebes(c,[[-17,19,3.4],[17,20,3],[4,20,2.6]]);
  c.restore();
}
function cuervoSprite(c,r){
  for(const s of [-1,1]){ // alas con plumas en la punta
    c.fillStyle='#17181d';c.beginPath();c.moveTo(r*.55,s*r*.2);c.quadraticCurveTo(r*.95,s*r*1.2,r*.35,s*r*2.2);
    for(const [x,y] of [[.05,1.95],[-.15,2.05],[-.3,1.65],[-.5,1.7],[-.5,1.2],[-.72,1.15],[-.5,.3]])c.lineTo(r*x,s*r*y);c.closePath();c.fill();
    c.strokeStyle='#3b4152';c.lineWidth=r*.09;c.beginPath();c.moveTo(r*.3,s*r*.4);c.quadraticCurveTo(r*.6,s*r*1.2,r*.22,s*r*1.85);c.stroke();
  }
  c.fillStyle='#17181d';c.beginPath();c.moveTo(-r*.5,0);c.lineTo(-r*1.65,-r*.5);c.lineTo(-r*1.5,0);c.lineTo(-r*1.65,r*.5);c.closePath();c.fill();
  c.fillStyle='#23252d';c.beginPath();c.ellipse(0,0,r*.95,r*.46,0,0,7);c.fill();circ(c,r*.95,0,r*.42);
  c.fillStyle='#e0a030';c.beginPath();c.moveTo(r*1.25,-r*.2);c.lineTo(r*1.95,0);c.lineTo(r*1.25,r*.2);c.closePath();c.fill();
  c.fillStyle='#ff3b3b';circ(c,r*1.1,-r*.22,r*.12);circ(c,r*1.1,r*.22,r*.12);
}
