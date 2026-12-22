// Zombie rugbier, viscosidad y cuervo: cómo se comportan. Los datos (vida, velocidad, daño...) están en ZT y AJUSTES (config.js).

/* ---------- tipos de daño ---------- */
// Balística: balas y perdigones. Elementos: fuego, hielo, electricidad y energía. Cada enemigo puede resistirlos o sufrirlos más.
function balistico(z,k){
  if(k!=='bala'&&k!=='perdigon'||!z.d.balistica)return 1;
  if(!(z.blupT>g.reloj)){z.blupT=g.reloj+1;g.fx.push({k:'txt',x:z.x,y:z.y-z.r-8,t:.6,s:'¡blup!',c:'#e8b04a'})} // las balas se le hunden
  return z.d.balistica;
}
const elemento=z=>z.d.elemental||1;

/* ---------- viscosidad ---------- */
const seLaCome=(z,o)=>o!==z&&!o.boss&&!o.parte&&!o.d.vuela&&!o.bajo&&!o.held&&!(o.aliado>0)&&o.t!=='huevo'&&o.t!=='viscosidad'&&o.hp<o.max*AJUSTES.viscosaHerido;
function comerZombie(z,o){
  g.zs.splice(g.zs.indexOf(o),1);
  if(o.item){const pos=spotNear(o.x,o.y,60);if(pos)g.boxes.push(newBox(pos,{item:o.item}))}
  z.masa++;z.r=ZT.viscosidad.r+z.masa*AJUSTES.viscosaCrece;
  z.max+=AJUSTES.viscosaVida;z.hp=Math.min(z.max,z.hp+AJUSTES.viscosaVida+o.max*.5);
  z.d={...z.d,dps:z.d.dps+3,pts:z.d.pts+o.d.pts}; // los puntos del que se comió los cobrás cuando la eliminás
  z.digiere=.8;
  splat(o.x,o.y,'#c98a2b',14);g.fx.push({k:'txt',x:z.x,y:z.y-z.r-14,t:1,s:'¡glup!',c:'#e8b04a'});sonar('viscosa',160,.3,'sine',.06,.4);
}
function morirViscosa(z){
  reventarBidon(z.x,z.y,Math.min(1,.2+(z.masa||0)*.13));
  if(z.burn>0)prenderCerca(z.x,z.y,20); // si murió quemada, el charco se prende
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
  cuervo(z,dt,d){ // da vueltas alrededor tuyo, avisa con un graznido y se tira en picada
    const p=g.p,haciaVos=Math.atan2(p.y-z.y,p.x-z.x);
    if(z.orb===undefined){z.orb=haciaVos+Math.PI;z.sentido=Math.random()<.5?1:-1;z.vx=z.vy=0;z.estado='vuela';z.alto=1;z.radio=R(180,250);z.cd=R(2,4.5)}
    if(z.estado==='pica'){
      z.st-=dt;z.alto=Math.max(.12,z.alto-dt*4);
      if(!z.pego&&d<z.r+p.r+6){z.pego=true;damagePlayer(AJUSTES.cuervoDanio);sonar('golpe_jugador',90,.08,'square',.04)}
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
