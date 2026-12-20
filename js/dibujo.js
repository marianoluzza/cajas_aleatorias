// Dibujo: íconos de objetos, personajes, zombies, efectos, marcas en el piso y paneles de la pantalla.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()}

/* ---------- íconos (barra, ayuda, mapa) ---------- */
function icon(c,t,s){
  c.save();c.scale(s/48,s/48);
  if(t==='katana'){c.rotate(-.8);c.fillStyle='#dfe7ee';c.beginPath();c.moveTo(-4,-22);c.lineTo(3,-22);c.lineTo(3,8);c.lineTo(-4,8);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(-4,-22,2,30);c.fillStyle='#c9a227';c.fillRect(-9,8,17,4);c.fillStyle='#2a2a2a';c.fillRect(-3,12,6,14);c.fillStyle='#b23a48';for(let i=0;i<3;i++)c.fillRect(-3,14+i*4,6,2)}
  else if(t==='piedra'){c.fillStyle='#6f6a86';c.beginPath();c.ellipse(0,2,17,14,.3,0,7);c.fill();c.fillStyle='#8f89aa';c.beginPath();c.ellipse(-5,-3,8,6,.3,0,7);c.fill();c.strokeStyle='#d6b8ff';c.lineWidth=3;c.beginPath();c.arc(2,3,7,.5,5);c.stroke()}
  else if(t==='doble'){for(const [x,y] of [[-8,-6],[8,8]]){c.fillStyle='#3d6f7a';c.beginPath();c.ellipse(x,y,12,10,.3,0,7);c.fill();c.strokeStyle='#5ce1e6';c.lineWidth=3;c.beginPath();c.arc(x+1,y+1,5,.5,5);c.stroke()}c.fillStyle='#5ce1e6';c.font='800 16px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('x2',12,-12)}
  else if(t==='telequinesis'){c.strokeStyle='#b98cff';c.lineWidth=3;for(let i=1;i<=3;i++){c.globalAlpha=1-i*.22;c.beginPath();c.arc(0,0,i*7,0,7);c.stroke()}c.globalAlpha=1;c.fillStyle='#e9d8ff';c.beginPath();c.ellipse(0,0,7,5,0,0,7);c.fill();c.fillStyle='#5b2a99';circ(c,0,0,3)}
  else if(t==='saitama'){c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(-10,-14);c.lineTo(10,-14);c.lineTo(18,20);c.lineTo(-18,20);c.closePath();c.fill();c.fillStyle='#ffd23f';rr(c,-11,-16,22,30,7);c.fill();c.fillStyle='#222';c.fillRect(-11,2,22,4);c.fillStyle='#e63946';c.beginPath();c.arc(-15,-4,6,0,7);c.arc(15,-4,6,0,7);c.fill()}
  else if(t==='zanahoria'){c.rotate(.6);c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(-8,-12);c.lineTo(8,-12);c.lineTo(0,22);c.closePath();c.fill();c.strokeStyle='#c4610c';c.lineWidth=2;c.beginPath();c.moveTo(-5,-4);c.lineTo(1,-4);c.moveTo(-2,6);c.lineTo(3,6);c.stroke();c.fillStyle='#3fa34d';c.beginPath();c.ellipse(-4,-18,3,8,-.4,0,7);c.ellipse(4,-18,3,8,.4,0,7);c.fill()}
  else if(t==='fiat'){car(c,0,0,-Math.PI/2,.62)}
  else if(t==='pistola'){c.rotate(-.5);c.fillStyle='#3a3d42';c.fillRect(-14,-9,30,10);c.fillStyle='#55595f';c.fillRect(-14,-9,30,3);c.fillStyle='#2a2c30';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,18);c.restore();c.fillStyle='#222';c.fillRect(-2,1,6,5)}
  else if(t==='laser'||t==='laserrojo'){const rojo=t==='laserrojo',k=rojo?'#ff3b3b':'#5ce1e6';c.rotate(-.5);c.fillStyle=rojo?'#3a3d42':'#e8eef5';rr(c,-16,-10,28,12,5);c.fill();c.fillStyle=k;c.fillRect(12,-7,8,6);c.globalAlpha=.5;circ(c,22,-4,rojo?8:6);c.globalAlpha=1;c.fillStyle=rojo?'#55595f':'#9aa7b5';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,17);c.restore();c.fillStyle=k;c.fillRect(-10,-7,12,3);if(rojo){c.fillStyle='#ff9f1c';circ(c,-12,-4,3)}}
  else if(t==='escopeta'){c.rotate(-.6);c.fillStyle='#7a4a24';c.beginPath();c.moveTo(-22,-2);c.lineTo(-6,-5);c.lineTo(-6,5);c.lineTo(-22,9);c.closePath();c.fill();c.fillStyle='#2f3236';c.fillRect(-6,-5,30,4);c.fillRect(-6,0,30,4);c.fillStyle='#7a4a24';c.fillRect(4,-6,10,12)}
  else if(t==='lanzallamas'){c.rotate(-.5);c.fillStyle='#c0392b';rr(c,-20,-6,16,22,6);c.fill();c.fillStyle='#e74c3c';c.fillRect(-18,-4,4,18);c.fillStyle='#3a3d42';c.fillRect(-6,-4,24,8);c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(18,-6);c.quadraticCurveTo(30,0,18,6);c.quadraticCurveTo(24,0,18,-6);c.fill();c.fillStyle='#ffe066';circ(c,20,0,3)}
  else if(t==='granada'){c.fillStyle='#4f6b2f';c.beginPath();c.ellipse(0,4,13,15,0,0,7);c.fill();c.strokeStyle='#3b5222';c.lineWidth=2;c.beginPath();c.moveTo(-12,4);c.lineTo(12,4);c.moveTo(0,-10);c.lineTo(0,18);c.stroke();c.fillStyle='#8a8d8f';c.fillRect(-5,-16,10,7);c.fillRect(4,-15,10,4);c.strokeStyle='#c9a227';c.lineWidth=2;c.beginPath();c.arc(-8,-14,5,0,7);c.stroke()}
  else if(t==='minas'){c.fillStyle='#3d4a36';circ(c,0,0,17);c.fillStyle='#55634c';circ(c,0,0,11);c.fillStyle='#2a3326';for(let i=0;i<6;i++){const a=i*Math.PI/3;circ(c,Math.cos(a)*14,Math.sin(a)*14,2.5)}c.fillStyle='#e63946';circ(c,0,0,4)}
  else if(t==='ataque'){c.strokeStyle='#e63946';c.lineWidth=3;c.beginPath();c.arc(0,6,14,0,7);c.moveTo(-20,6);c.lineTo(20,6);c.moveTo(0,-14);c.lineTo(0,26);c.stroke();plane(c,0,-8,-Math.PI/2,.32,'#6b7480')}
  else if(t==='radar'){c.fillStyle='#0b3d1a';circ(c,0,0,19);c.strokeStyle='#3ddc84';c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,7);c.moveTo(12,0);c.arc(0,0,12,0,7);c.moveTo(0,0);c.lineTo(14,-11);c.stroke();c.fillStyle='#ff5c5c';circ(c,-7,6,3);c.fillStyle='#ffe066';circ(c,6,8,3)}
  else if(t==='chaleco'){c.fillStyle='#2e3d55';c.beginPath();c.moveTo(-16,-14);c.lineTo(-7,-18);c.lineTo(-4,-8);c.lineTo(4,-8);c.lineTo(7,-18);c.lineTo(16,-14);c.lineTo(16,18);c.lineTo(-16,18);c.closePath();c.fill();c.fillStyle='#41557a';c.fillRect(-13,-2,26,6);c.fillRect(-13,8,26,5);c.fillStyle='#c9d3e0';c.fillRect(-1,-6,2,24)}
  else if(t==='clarividencia'){c.strokeStyle='#e9d8ff';c.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*16,Math.sin(a)*16);c.lineTo(Math.cos(a)*22,Math.sin(a)*22);c.stroke()}c.fillStyle='#fff';c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(0,-14,16,0);c.quadraticCurveTo(0,14,-16,0);c.fill();c.fillStyle='#8e5bd6';circ(c,0,0,7);c.fillStyle='#1b1d22';circ(c,0,0,3)}
  else if(t==='velocidad'){c.fillStyle='#5ce1e6';c.globalAlpha=.35;circ(c,0,0,20);c.globalAlpha=1;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(4,-20);c.lineTo(-10,3);c.lineTo(0,3);c.lineTo(-4,20);c.lineTo(11,-4);c.lineTo(1,-4);c.closePath();c.fill()}
  else if(t==='caja'){c.fillStyle='#d9a35b';rr(c,-18,-18,36,36,4);c.fill();c.fillStyle='#b9833f';c.fillRect(-18,-4,36,8);c.fillStyle='#1b1d22';c.font='800 22px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,1)}
  c.restore();
}
function car(c,x,y,a,s=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.fillStyle='#111';for(const [wx,wy] of [[-20,-18],[14,-18],[-20,13],[14,13]])c.fillRect(wx,wy,12,5);
  c.fillStyle='#d7263d';rr(c,-30,-16,60,32,9);c.fill();
  c.fillStyle='#9fd3f0';rr(c,4,-12,12,24,3);c.fill();rr(c,-24,-11,8,22,3);c.fill();
  c.fillStyle='#ff4d5e';rr(c,-14,-11,16,22,3);c.fill();
  c.fillStyle='#ffe066';c.fillRect(27,-13,4,6);c.fillRect(27,7,4,6);
  c.restore();
}
function plane(c,x,y,a,s,col){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=col;
  c.beginPath();c.ellipse(0,0,60,11,0,0,7);c.fill();
  c.beginPath();c.moveTo(12,0);c.lineTo(-8,-75);c.lineTo(-24,-75);c.lineTo(-14,0);c.lineTo(-24,75);c.lineTo(-8,75);c.closePath();c.fill();
  c.beginPath();c.moveTo(-42,0);c.lineTo(-56,-26);c.lineTo(-64,-26);c.lineTo(-58,0);c.lineTo(-64,26);c.lineTo(-56,26);c.closePath();c.fill();
  c.restore();
}

/* ---------- personajes ---------- */
function person(c,x,y,a,body,skin,r,walk,arms,hand,lift=0){
  c.save();c.translate(x,y);
  c.fillStyle='#0004';c.beginPath();c.ellipse(4+lift*.4,5+lift,r*(1-lift/60),r*.85*(1-lift/60),0,0,7);c.fill();
  c.translate(0,-lift);c.rotate(a);
  const sw=Math.sin(walk||0)*r*.25;
  c.fillStyle=hand||skin;
  if(arms==='zombie'){c.fillRect(r*.2,-r*.85+sw*.3,r*1.15,r*.38);c.fillRect(r*.2,r*.47-sw*.3,r*1.15,r*.38)}
  else{c.beginPath();c.arc(r*.55+sw,-r*.8,r*.3,0,7);c.arc(r*.55-sw,r*.8,r*.3,0,7);c.fill()}
  c.fillStyle=body;c.beginPath();c.ellipse(0,0,r*.62,r,0,0,7);c.fill();
  c.fillStyle=skin;circ(c,r*.1,0,r*.55);
  c.restore();
}
// Dibuja cualquier zombie o jefe (también lo usa la pantalla de Ayuda)
function zombieSprite(c,z,x,y,ang,o={}){
  const d=z.d,r=z.r,lift=o.lift||0,fl=o.flash,ph=z.ph||0;
  const shirt=fl?'#fff':d.shirt,skin=fl?'#fff':d.skin;
  if(z.t==='lobo'){
    c.save();c.translate(x,y);
    c.fillStyle='#0004';c.beginPath();c.ellipse(4,5+lift,r*1.4,r*.75,ang,0,7);c.fill();
    c.translate(0,-lift);c.rotate(ang);
    const sw=Math.sin(ph)*r*.35;
    c.fillStyle='#4a4c50';for(const [lx,ly,s] of [[r*.7,-r*.6,1],[r*.7,r*.6,-1],[-r*.6,-r*.6,-1],[-r*.6,r*.6,1]])c.fillRect(lx+sw*s-3,ly-3,7,6);
    c.strokeStyle=shirt;c.lineWidth=r*.35;c.lineCap='round';c.beginPath();c.moveTo(-r*1.1,0);c.quadraticCurveTo(-r*1.7,sw,-r*2,sw*1.5);c.stroke();c.lineCap='butt';
    c.fillStyle=skin;c.beginPath();c.ellipse(0,0,r*1.25,r*.62,0,0,7);c.fill();
    c.fillStyle=shirt;c.beginPath();c.ellipse(-r*.2,0,r*.7,r*.4,0,0,7);c.fill();
    c.fillStyle=skin;circ(c,r*1.15,0,r*.48);
    c.beginPath();c.ellipse(r*1.65,0,r*.35,r*.25,0,0,7);c.fill();
    c.fillStyle='#4a4c50';c.beginPath();c.moveTo(r*.95,-r*.35);c.lineTo(r*.8,-r*.8);c.lineTo(r*1.2,-r*.45);c.moveTo(r*.95,r*.35);c.lineTo(r*.8,r*.8);c.lineTo(r*1.2,r*.45);c.fill();
    c.fillStyle='#ff3b3b';circ(c,r*1.35,-r*.18,2);circ(c,r*1.35,r*.18,2);
    c.restore();return;
  }
  if(z.boss&&d.id==='brujo'&&z.rage){c.fillStyle='#ff3b3b33';circ(c,x,y-lift,r*1.7)}
  if(z.boss&&d.id==='carnicero'&&z.state==='carga'){c.strokeStyle='#ff3b3b';c.lineWidth=4;c.beginPath();c.arc(x,y,r+10+Math.sin(performance.now()/40)*4,0,7);c.stroke()}
  person(c,x,y,ang,shirt,skin,r,ph,'zombie',null,lift);
  c.save();c.translate(x,y-lift);c.rotate(ang);
  if(z.t==='swat'){
    c.fillStyle=fl?'#fff':'#111a2b';c.beginPath();c.arc(r*.1,0,r*.6,Math.PI*.5,Math.PI*1.5);c.fill();
    c.fillStyle='#8fb3ff55';c.fillRect(r*1.15,-r*.95,r*.25,r*1.9);c.strokeStyle='#1d2b44';c.lineWidth=2;c.strokeRect(r*1.15,-r*.95,r*.25,r*1.9);
    c.fillStyle='#e8e8e8';c.font=`800 ${Math.round(r*.4)}px Rubik,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.save();c.rotate(Math.PI/2);c.fillText('SWAT',0,r*.55);c.restore();
  }else if(z.t==='evolucionado'){
    c.fillStyle=fl?'#fff':'#c9a0ff';c.beginPath();c.ellipse(-r*.05,0,r*.62,r*.66,0,0,7);c.fill();
    c.strokeStyle='#8e5bd6';c.lineWidth=1.5;c.beginPath();c.moveTo(-r*.4,-r*.2);c.quadraticCurveTo(0,-r*.45,r*.3,-r*.15);c.moveTo(-r*.4,r*.2);c.quadraticCurveTo(0,r*.45,r*.3,r*.15);c.stroke();
    c.fillStyle='#ffe066';circ(c,r*.5,-r*.2,2.5);circ(c,r*.5,r*.2,2.5);
  }else if(z.boss&&d.id==='carnicero'){
    c.fillStyle='#e8e2d6';c.fillRect(-r*.15,-r*.55,r*.5,r*1.1);c.fillStyle='#a33';c.fillRect(0,-r*.3,r*.2,r*.25);
    c.strokeStyle='#3a5a2c';c.lineWidth=2;c.beginPath();c.moveTo(-r*.2,-r*.3);c.lineTo(r*.3,-r*.1);c.stroke();
  }else if(z.boss&&d.id==='reina'){
    c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<5;i++){const a=Math.PI*.6+i*Math.PI*.2,a2=a+Math.PI*.1;c.lineTo(r*.1+Math.cos(a)*r*.45,Math.sin(a)*r*.45);c.lineTo(r*.1+Math.cos(a2)*r*.8,Math.sin(a2)*r*.8)}c.closePath();c.fill();
    c.fillStyle='#9fd356';circ(c,r*.75,r*.15,3);
  }else if(z.boss&&d.id==='brujo'){
    c.fillStyle='#4b2a7a';c.beginPath();c.moveTo(r*.1-r*.65,-r*.65);c.lineTo(r*.1+r*.65,-r*.65);c.lineTo(r*.1+r*.65,r*.65);c.lineTo(r*.1-r*.65,r*.65);c.closePath();c.fill();
    c.fillStyle='#6b3fa8';circ(c,r*.1,0,r*.45);c.fillStyle='#ffd23f';circ(c,r*.1,0,r*.14);
    c.strokeStyle='#8a5a2b';c.lineWidth=4;c.beginPath();c.moveTo(r*.2,r*1.1);c.lineTo(r*1.6,r*.9);c.stroke();c.fillStyle='#b98cff';circ(c,r*1.65,r*.9,5);
  }
  c.restore();
  if(z.item&&!o.preview){c.save();c.translate(x,y-r-18-lift);c.fillStyle='#000a';circ(c,0,0,13);icon(c,z.item,20);c.restore()}
}

/* ---------- partes del dibujo del juego ---------- */
function drawBelts(now){
  for(const b of mapa.belts){
    cx.fillStyle='#2b2d30';cx.fillRect(b.x,b.y,b.w,b.h);
    cx.save();cx.beginPath();cx.rect(b.x,b.y+5,b.w,b.h-10);cx.clip();
    const off=((now*AJUSTES.cintaVelocidad*b.dir)%30+30)%30;
    cx.fillStyle='#3d4045';for(let x=b.x-30+off;x<b.x+b.w;x+=30)cx.fillRect(x,b.y,14,b.h);
    const off2=((now*AJUSTES.cintaVelocidad*b.dir)%120+120)%120;
    cx.strokeStyle='#f2c94c66';cx.lineWidth=4;
    for(let x=b.x-120+off2;x<b.x+b.w+20;x+=120){cx.beginPath();cx.moveTo(x-8*b.dir,b.y+18);cx.lineTo(x+8*b.dir,b.y+b.h/2);cx.lineTo(x-8*b.dir,b.y+b.h-18);cx.stroke()}
    cx.restore();
    cx.fillStyle='#f2c94c';cx.fillRect(b.x,b.y,b.w,5);cx.fillRect(b.x,b.y+b.h-5,b.w,5);
  }
}
// Marcas en el piso: se dibujan debajo de todo y se van desvaneciendo
function drawDecals(now){
  for(const d of g.decals){
    const a=Math.min(1,d.t/(d.max*.35));
    if(d.k==='crater'){
      cx.globalAlpha=a*.5;cx.fillStyle='#1c1510';circ(cx,d.x,d.y,d.r*1.35);
      cx.globalAlpha=a*.85;cx.fillStyle='#120d0a';circ(cx,d.x,d.y,d.r*.7);
      cx.strokeStyle='#0e0a08';cx.lineWidth=3;cx.beginPath();
      for(let i=0;i<6;i++){const an=d.a+i*1.05+d.s[i]*.5;cx.moveTo(d.x+Math.cos(an)*d.r*.5,d.y+Math.sin(an)*d.r*.5);cx.lineTo(d.x+Math.cos(an)*d.r*(1.2+d.s[i]*.7),d.y+Math.sin(an)*d.r*(1.2+d.s[i]*.7))}
      cx.stroke();
    }else if(d.k==='quemadura'){
      const fresh=Math.max(0,(d.t-(d.max-1.5))/1.5);
      cx.globalAlpha=a*.8;cx.fillStyle='#24100a';circ(cx,d.x,d.y,d.r);
      cx.globalAlpha=a;cx.fillStyle=fresh>0?`rgb(255,${Math.round(60+120*fresh)},30)`:'#5a1d08';circ(cx,d.x,d.y,d.r*.5);
    }else if(d.k==='hollin'){cx.globalAlpha=a*.35;cx.fillStyle='#1a1a1a';circ(cx,d.x,d.y,d.r)}
    else if(d.k==='mancha'){cx.globalAlpha=a*.6;cx.fillStyle='#3f6b23';for(let i=0;i<3;i++)circ(cx,d.x+(d.s[i]-.5)*d.r,d.y+(d.s[i+3]-.5)*d.r,d.r*(.4+d.s[i]*.4))}
    else if(d.k==='acido'){
      cx.globalAlpha=a*(.5+Math.sin(now*6+d.a)*.12);cx.fillStyle='#7fc23a';cx.beginPath();cx.ellipse(d.x,d.y,d.r,d.r*.8,d.a,0,7);cx.fill();
      cx.fillStyle='#d4ff8a';for(let i=0;i<3;i++)circ(cx,d.x+(d.s[i]-.5)*d.r,d.y+(d.s[i+3]-.5)*d.r*.7,2+Math.sin(now*8+i)*1.5);
    }
  }
  cx.globalAlpha=1;
}
function drawPlayer(now){
  const p=g.p,it=g.bar[g.sel];
  if(p.inv>0&&Math.floor(now*20)%2)return;
  const suit=p.suit>0;
  if(p.speed>0){cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle='#5ce1e655';circ(cx,p.x,p.y,p.r*1.8+Math.sin(now*12)*2);cx.restore()}
  if(suit){ // capa blanca
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);
    const flap=Math.sin(now*10)*3;
    cx.fillStyle='#f4f4f4';cx.beginPath();cx.moveTo(-2,-p.r*.95);cx.lineTo(-p.r*2.2,-p.r*1.2-flap);cx.lineTo(-p.r*2.3,p.r*1.2+flap);cx.lineTo(-2,p.r*.95);cx.closePath();cx.fill();
    cx.restore();
  }
  if(it==='katana'){
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang+(p.swing>0?(p.swing/.2-.5)*2.2:.5));
    cx.fillStyle='#dfe7ee';cx.fillRect(14,-2,34,4);cx.fillStyle='#c9a227';cx.fillRect(12,-5,3,10);cx.fillStyle='#2a2a2a';cx.fillRect(4,-2,8,4);cx.restore();
  }
  const body=p.hurt>0?'#ff5c5c':suit?'#ffd23f':p.armor>0?'#2e3d55':'#1f6feb';
  person(cx,p.x,p.y,p.ang,body,'#f1c27d',suit?p.r*1.1:p.r,p.walk,null,suit?'#e63946':null);
  if(p.armor>0&&!suit){cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);cx.fillStyle='#41557a';cx.fillRect(-p.r*.5,-p.r*.75,p.r*.35,p.r*1.5);cx.restore()}
  cx.save();cx.translate(p.x,p.y);cx.rotate(p.ang);
  if(suit){cx.strokeStyle='#ffffffcc';cx.lineWidth=2;cx.beginPath();cx.arc(p.r*.15,-p.r*.05,p.r*.3,3.6,4.8);cx.stroke()}
  else{cx.fillStyle='#4a2c17';cx.beginPath();cx.arc(-1,0,p.r*.5,Math.PI*.45,Math.PI*1.55);cx.fill()}
  cx.restore();
  if(it&&it!=='katana'){cx.save();cx.translate(p.x+Math.cos(p.ang+.9)*16,p.y+Math.sin(p.ang+.9)*16);icon(cx,it,18);cx.restore()}
}
function drawZombie(z){
  const lift=z.held?14:0;
  zombieSprite(cx,z,z.x,z.y,z.held?z.ang+Math.sin(performance.now()/90)*.6:z.ang,{lift,flash:z.flash>0});
  if(!z.boss&&(z.t==='grandote'||z.hp<z.max)){const y=z.y-z.r-12-lift;cx.fillStyle='#0008';cx.fillRect(z.x-z.r,y,z.r*2,4);cx.fillStyle='#e63946';cx.fillRect(z.x-z.r,y,z.r*2*Math.max(0,z.hp/z.max),4)}
  if(z.burn>0){for(let i=0;i<3;i++){cx.fillStyle=i%2?'#ff9f1c':'#ffd23f';cx.globalAlpha=.8;circ(cx,z.x+R(-z.r*.6,z.r*.6),z.y+R(-z.r*.6,z.r*.6)-4,R(3,7))}cx.globalAlpha=1}
}

function draw(){
  const dpr=window.devicePixelRatio||1,vw=cv.clientWidth,vh=cv.clientHeight;
  if(cv.width!==Math.round(vw*dpr)||cv.height!==Math.round(vh*dpr)){cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr)}
  const p=g.p,now=performance.now()/1000;
  let camX=vw>=W?(vw-W)/-2:Math.max(0,Math.min(W-vw,p.x-vw/2));
  let camY=vh>=H?(vh-H)/-2:Math.max(0,Math.min(H-vh,p.y-vh/2));
  if(mouse.sx!==undefined){g.mx=mouse.sx+camX;g.my=mouse.sy+camY}
  if(g.shake>0&&!reduceMotion){camX+=R(-8,8)*g.shake*4;camY+=R(-8,8)*g.shake*4}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#22252b';cx.fillRect(0,0,vw,vh);
  cx.setTransform(dpr,0,0,dpr,-camX*dpr,-camY*dpr);
  cx.drawImage(mapa.canvas,0,0);
  drawBelts(now);
  drawDecals(now);
  // cajas (con clarividencia se ve qué tienen)
  for(const b of g.boxes){
    if(b.held)continue;
    const near=!b.fall&&Math.hypot(b.x-p.x,b.y-p.y)<60;
    if(b.fall>0){
      const s=1+b.fall*2;
      cx.fillStyle='#0004';cx.beginPath();cx.ellipse(b.x+4,b.y+16,16/s,6/s,0,0,7);cx.fill();
      cx.save();cx.translate(b.x,b.y-b.fall*120);icon(cx,'caja',38*s*.7);cx.restore();continue;
    }
    const bob=Math.sin(b.t*3)*3;
    cx.fillStyle='#0004';cx.beginPath();cx.ellipse(b.x+4,b.y+16,16,6,0,0,7);cx.fill();
    cx.save();cx.translate(b.x,b.y+bob);icon(cx,'caja',38);cx.restore();
    if(p.clari>0){
      const y=b.y-36+bob;cx.fillStyle='#2a1745e6';cx.strokeStyle='#c9a0ff';cx.lineWidth=2;rr(cx,b.x-17,y-17,34,34,8);cx.fill();cx.stroke();
      cx.save();cx.translate(b.x,y);icon(cx,b.item,26);cx.restore();
      if(near){cx.fillStyle='#fff';cx.font='600 12px Rubik,sans-serif';cx.textAlign='center';cx.fillText(ITEMS[b.item].name,b.x,y-22)}
    }
    if(near){cx.fillStyle='#fff';cx.font='600 13px Rubik,sans-serif';cx.textAlign='center';cx.fillText('E para abrir',b.x,b.y+34)}
  }
  for(const f of g.fx){
    if(f.k==='poof'){cx.strokeStyle=f.c;cx.lineWidth=4;cx.globalAlpha=f.t/.4;cx.beginPath();cx.arc(f.x,f.y,Math.max(1,40-f.t*70),0,7);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='p'){cx.fillStyle=f.c;cx.globalAlpha=Math.min(1,f.t*3);cx.fillRect(f.x-3,f.y-3,6,6);cx.globalAlpha=1}
    else if(f.k==='trail'){cx.strokeStyle='#5ce1e6';cx.globalAlpha=f.t/.25;cx.lineWidth=10;cx.lineCap='round';cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
  }
  // halo de luz de la velocidad extra
  cx.save();cx.globalCompositeOperation='lighter';
  for(const f of g.fx)if(f.k==='halo'){const a=f.t/.45;cx.globalAlpha=a*.5;cx.fillStyle='#7ff3ff';circ(cx,f.x,f.y,10+(1-a)*14);cx.globalAlpha=a*.8;cx.fillStyle='#fff';circ(cx,f.x,f.y,4*a)}
  cx.restore();
  for(const m of g.mines){
    cx.save();cx.translate(m.x,m.y);icon(cx,'minas',22);cx.restore();
    if(m.arm<=0&&Math.floor(now*3)%2){cx.fillStyle='#ff3b3b';circ(cx,m.x,m.y,4)}
  }
  for(const u of g.pus){
    const bob=Math.sin(u.t*4)*4;
    cx.strokeStyle='#5ce1e6';cx.globalAlpha=.5+Math.sin(u.t*6)*.3;cx.lineWidth=3;cx.beginPath();cx.arc(u.x,u.y+bob,24,0,7);cx.stroke();cx.globalAlpha=1;
    cx.save();cx.translate(u.x,u.y+bob);icon(cx,u.k,34);cx.restore();
    cx.fillStyle='#fff';cx.font='600 12px Rubik,sans-serif';cx.textAlign='center';cx.fillText(POWERUPS[u.k].name,u.x,u.y-30+bob);
  }
  for(const z of g.zs)if(!z.held)drawZombie(z);
  drawPlayer(now);
  for(const q of g.proj){
    if(q.k==='bala'||q.k==='perdigon'){cx.strokeStyle=q.k==='bala'?'#ffe066':'#ffb347';cx.lineWidth=q.k==='bala'?3:2;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*.018,q.y-q.vy*.018);cx.stroke();continue}
    cx.save();cx.translate(q.x,q.y);cx.rotate(q.rot);icon(cx,q.k,q.k==='katana'?34:22);cx.restore();
  }
  for(const q of g.eproj){
    if(q.k==='acido'){cx.fillStyle='#9fd356';circ(cx,q.x,q.y,q.r);cx.fillStyle='#d4ff8a';circ(cx,q.x-2,q.y-2,q.r*.4)}
    else{cx.strokeStyle=q.c;cx.lineWidth=3;cx.beginPath();cx.moveTo(q.x,q.y);cx.lineTo(q.x-q.vx*.02,q.y-q.vy*.02);cx.stroke()}
  }
  for(const n of g.nades){
    const h=n.fly>0?Math.sin((1-n.fly/n.T)*Math.PI)*45:0;
    cx.fillStyle='#0004';cx.beginPath();cx.ellipse(n.x+3,n.y+6,8,4,0,0,7);cx.fill();
    cx.save();cx.translate(n.x,n.y-h);icon(cx,'granada',18+h*.15);cx.restore();
    if(n.enemy){cx.strokeStyle='#b98cff';cx.lineWidth=2;cx.beginPath();cx.arc(n.x,n.y,100,0,7);cx.globalAlpha=.25+.2*Math.sin(now*12);cx.stroke();cx.globalAlpha=1}
    if(Math.floor(n.fuse*8)%2){cx.fillStyle='#ff3b3b';circ(cx,n.x,n.y-h-8,3)}
  }
  for(const f of g.fx)if(f.k==='fire'){const a=f.t/.38;cx.globalAlpha=a;cx.fillStyle=a>.6?'#ffe066':a>.3?'#ff9f1c':'#e63946';circ(cx,f.x,f.y,6+(1-a)*16)}
  cx.globalAlpha=1;
  // láser térmico rojo
  if(g.beam){
    const b=g.beam;cx.save();cx.globalCompositeOperation='lighter';cx.lineCap='round';
    cx.strokeStyle='#ff2a2a';cx.globalAlpha=.45;cx.lineWidth=14+Math.sin(now*60)*3;cx.beginPath();cx.moveTo(b.x0,b.y0);cx.lineTo(b.x1,b.y1);cx.stroke();
    cx.globalAlpha=1;cx.strokeStyle='#ff6b6b';cx.lineWidth=5;cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();
    cx.fillStyle='#ff9f1c';cx.globalAlpha=.7;circ(cx,b.x1,b.y1,10+Math.random()*6);
    cx.restore();
  }
  for(const c of g.cars){
    cx.fillStyle='#ffffff22';for(let i=1;i<4;i++)circ(cx,c.x-c.vx*.02*i,c.y-c.vy*.02*i,8-i*2);
    car(cx,c.x,c.y,c.a,1.15);
  }
  // telequinesis: rayo violeta y objeto levantado
  if(g.tk){
    const o=g.tk.o;
    cx.strokeStyle='#b98cff';cx.lineWidth=3;cx.globalAlpha=.6+Math.sin(now*30)*.3;
    cx.beginPath();cx.moveTo(p.x,p.y);
    for(let i=1;i<=8;i++){const t=i/8;cx.lineTo(p.x+(o.x-p.x)*t+R(-5,5),p.y+(o.y-14-p.y)*t+R(-5,5))}
    cx.stroke();cx.globalAlpha=1;
    cx.strokeStyle='#b98cff';cx.lineWidth=2;cx.beginPath();cx.arc(o.x,o.y-14,(o.r||18)+8+Math.sin(now*12)*3,0,7);cx.stroke();
    if(g.tk.kind==='z')drawZombie(o);
    else{cx.fillStyle='#0004';cx.beginPath();cx.ellipse(o.x+8,o.y+18,12,5,0,0,7);cx.fill();cx.save();cx.translate(o.x,o.y-14);icon(cx,'caja',38);cx.restore()}
  }
  for(const f of g.fx){
    if(f.k==='slash'){cx.strokeStyle='#ffffff';cx.globalAlpha=f.t/.18;cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,62,f.a-1.05,f.a+1.05);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='punch'){cx.fillStyle='#ffe066';cx.globalAlpha=f.t/.15;circ(cx,f.x+Math.cos(f.a)*30,f.y+Math.sin(f.a)*30,10);cx.globalAlpha=1}
    else if(f.k==='pum'){const s=1+(.4-f.t)*2;cx.globalAlpha=Math.min(1,f.t*4);cx.fillStyle='#ffd23f';circ(cx,f.x,f.y,26*s);cx.fillStyle='#e63946';cx.font=`800 ${Math.round(18*s)}px Rubik,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText('¡PUM!',f.x,f.y);cx.textBaseline='alphabetic';cx.globalAlpha=1}
    else if(f.k==='txt'){cx.fillStyle=f.c||'#ffe066';cx.font='800 16px Rubik,sans-serif';cx.textAlign='center';cx.fillText(f.s,f.x,f.y)}
    else if(f.k==='beam'){const a=f.t/.18;cx.lineCap='round';cx.globalAlpha=a;cx.strokeStyle='#5ce1e6';cx.lineWidth=10*a+2;cx.beginPath();cx.moveTo(f.x0,f.y0);cx.lineTo(f.x1,f.y1);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.lineCap='butt';cx.globalAlpha=1}
    else if(f.k==='boom'){const a=f.t/.45,r=f.r*(1.1-a*.6);cx.globalAlpha=Math.min(1,a);cx.fillStyle='#ff9f1c';circ(cx,f.x,f.y,r);cx.fillStyle='#ffe066';circ(cx,f.x,f.y,r*.6);cx.strokeStyle='#fff';cx.lineWidth=4;cx.beginPath();cx.arc(f.x,f.y,Math.max(0,f.r*(1.3-a*.5)),0,7);cx.stroke();cx.globalAlpha=1}
    else if(f.k==='smoke'){cx.globalAlpha=Math.min(.45,f.t/f.m*.6);cx.fillStyle='#5a5a5a';circ(cx,f.x,f.y,f.r);cx.globalAlpha=1}
    else if(f.k==='onda'){const a=f.t/.5;cx.globalAlpha=a;cx.strokeStyle='#e8d6b0';cx.lineWidth=8*a+2;cx.beginPath();cx.arc(f.x,f.y,f.r*(1-a*.8),0,7);cx.stroke();cx.globalAlpha=1}
  }
  // marca del ataque aéreo
  for(const s of g.strikes){
    const pul=.5+Math.sin(now*14)*.5;cx.strokeStyle='#ff3b3b';cx.globalAlpha=.5+pul*.5;cx.lineWidth=3;
    cx.beginPath();cx.arc(s.x,s.y,60+pul*10,0,7);cx.moveTo(s.x-80,s.y);cx.lineTo(s.x+80,s.y);cx.moveTo(s.x,s.y-80);cx.lineTo(s.x,s.y+80);cx.stroke();
    cx.setLineDash([10,10]);cx.beginPath();cx.moveTo(s.x-Math.cos(s.a)*200,s.y-Math.sin(s.a)*200);cx.lineTo(s.x+Math.cos(s.a)*200,s.y+Math.sin(s.a)*200);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;
  }
  if(g.heli){
    const h=g.heli;cx.save();cx.translate(h.x+30,h.y+40);cx.rotate(Math.atan2(h.vy,h.vx));
    cx.fillStyle='#0006';cx.beginPath();cx.ellipse(0,0,70,26,0,0,7);cx.fill();cx.fillRect(-170,-7,110,14);cx.fillRect(-180,-24,14,48);
    cx.rotate(h.rot);cx.fillStyle='#0004';for(let i=0;i<2;i++){cx.rotate(Math.PI/2);cx.fillRect(-130,-6,260,12)}
    cx.restore();
  }
  // avión del ataque aéreo: sombra en el piso y el avión arriba
  for(const pl of g.planes){plane(cx,pl.x+50,pl.y+70,pl.a,1,'#0005');plane(cx,pl.x,pl.y,pl.a,1,'#6b7480');cx.save();cx.translate(pl.x,pl.y);cx.rotate(pl.a);cx.fillStyle='#e63946';cx.fillRect(-14,-70,6,140);cx.restore()}
  // mira y alcances
  if(g.state==='play'){
    const it=g.bar[g.sel];
    const reach=it==='piedra'?480:it==='doble'?AJUSTES.dobleAlcance:it==='granada'?450:0;
    if(reach){const d=Math.min(reach,Math.hypot(g.mx-p.x,g.my-p.y));cx.setLineDash([6,8]);cx.strokeStyle=it==='doble'?'#5ce1e6':it==='granada'?'#a7d66b':'#d6b8ff';cx.lineWidth=2;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x+Math.cos(p.ang)*d,p.y+Math.sin(p.ang)*d);cx.stroke();cx.setLineDash([])}
    if(it==='telequinesis'&&!g.tk){cx.strokeStyle='#b98cff44';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,AJUSTES.telequinesisAlcance,0,7);cx.stroke()}
    if(it==='ataque'){cx.strokeStyle='#ff3b3b88';cx.lineWidth=2;cx.beginPath();cx.arc(g.mx,g.my,70,0,7);cx.stroke()}
    cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(g.mx,g.my,9,0,7);cx.moveTo(g.mx-14,g.my);cx.lineTo(g.mx-5,g.my);cx.moveTo(g.mx+5,g.my);cx.lineTo(g.mx+14,g.my);cx.moveTo(g.mx,g.my-14);cx.lineTo(g.mx,g.my-5);cx.moveTo(g.mx,g.my+5);cx.lineTo(g.mx,g.my+14);cx.stroke();
  }
  cx.setTransform(dpr,0,0,dpr,0,0);
  if(p.hurt>0){cx.fillStyle='#e6394633';cx.fillRect(0,0,vw,vh)}
  drawStatus();
  if(p.radar>0)drawRadar(vw,now);
  if(g.boss)drawBossBar(vw);
}

/* ---------- paneles en pantalla ---------- */
// Powerups y efectos activos, arriba a la izquierda, con su barrita de tiempo
function drawStatus(){
  const p=g.p,list=[];
  if(p.suit>0)list.push(['saitama',p.suit/AJUSTES.saitamaSegundos,'#ffd23f']);
  if(p.armor>0)list.push(['chaleco',p.armor/AJUSTES.chalecoPuntos,'#5b7bb0']);
  if(p.clari>0)list.push(['clarividencia',p.clari/AJUSTES.clarividenciaSegundos,'#c9a0ff']);
  if(p.speed>0)list.push(['velocidad',p.speed/AJUSTES.velocidadSegundos,'#5ce1e6']);
  if(p.radar>0)list.push(['radar',p.radar/AJUSTES.radarSegundos,'#3ddc84']);
  list.forEach(([k,f,col],i)=>{
    const x=12,y=12+i*34;
    cx.fillStyle='#000a';rr(cx,x,y,112,28,8);cx.fill();
    cx.save();cx.translate(x+15,y+14);icon(cx,k,22);cx.restore();
    cx.fillStyle='#fff3';cx.fillRect(x+32,y+11,70,6);cx.fillStyle=col;cx.fillRect(x+32,y+11,70*Math.max(0,f),6);
  });
}
function drawBossBar(vw){
  const z=g.boss,w=Math.min(440,vw-280),x=(vw-w)/2,y=16;
  if(w<120)return;
  cx.fillStyle='#000b';rr(cx,x-10,y-4,w+20,40,10);cx.fill();
  cx.fillStyle='#fff';cx.font='800 14px Rubik,sans-serif';cx.textAlign='center';cx.fillText(z.d.name+(z.rage?' (¡enojado!)':''),vw/2,y+12);
  cx.fillStyle='#fff2';cx.fillRect(x,y+20,w,9);cx.fillStyle=z.rage?'#ff3b3b':'#e63946';cx.fillRect(x,y+20,w*Math.max(0,z.hp/z.max),9);
}
// Radar: pantallita verde arriba a la derecha con zombies (rojo), cajas (amarillo) y powerups (celeste)
function drawRadar(vw,now){
  const p=g.p,R0=Math.min(78,vw*.12),x=vw-R0-14,y=R0+14,esc=R0/AJUSTES.radarAlcance;
  cx.fillStyle='#04200dd9';circ(cx,x,y,R0);
  cx.strokeStyle='#3ddc8466';cx.lineWidth=1;
  for(const f of [.33,.66,1]){cx.beginPath();cx.arc(x,y,R0*f,0,7);cx.stroke()}
  cx.beginPath();cx.moveTo(x-R0,y);cx.lineTo(x+R0,y);cx.moveTo(x,y-R0);cx.lineTo(x,y+R0);cx.stroke();
  const sw=now*3;cx.strokeStyle='#3ddc84';cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x+Math.cos(sw)*R0,y+Math.sin(sw)*R0);cx.stroke();
  const dot=(ox,oy,c,r)=>{let dx=(ox-p.x)*esc,dy=(oy-p.y)*esc;const d=Math.hypot(dx,dy);if(d>R0-3){dx*=(R0-3)/d;dy*=(R0-3)/d}cx.fillStyle=c;circ(cx,x+dx,y+dy,r)};
  for(const b of g.boxes)dot(b.x,b.y,'#ffe066',3.5);
  for(const u of g.pus)dot(u.x,u.y,'#5ce1e6',3.5);
  for(const z of g.zs)dot(z.x,z.y,'#ff4d4d',z.boss?6:z.t==='grandote'?4:2.5);
  cx.fillStyle='#fff';circ(cx,x,y,3);
  cx.fillStyle='#fff';cx.font='600 12px Rubik,sans-serif';cx.textAlign='center';cx.fillText('Radar '+Math.ceil(p.radar)+' s',x,y+R0+16);
}
