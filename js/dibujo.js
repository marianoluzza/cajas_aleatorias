// Dibujos provisorios hechos con código. La escena (escena.js) los convierte en texturas de Phaser;
// para cambiarlos por imágenes, poné un PNG con la misma clave en assets/manifest.js.
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()}

/* ---------- íconos (barra, ayuda, mapa) ---------- */
function icon(c,t,s){
  c.save();c.scale(s/48,s/48);
  if(t==='katana'){c.rotate(-.8);c.fillStyle='#dfe7ee';c.beginPath();c.moveTo(-4,-22);c.lineTo(3,-22);c.lineTo(3,8);c.lineTo(-4,8);c.closePath();c.fill();c.fillStyle='#fff';c.fillRect(-4,-22,2,30);c.fillStyle='#c9a227';c.fillRect(-9,8,17,4);c.fillStyle='#2a2a2a';c.fillRect(-3,12,6,14);c.fillStyle='#b23a48';for(let i=0;i<3;i++)c.fillRect(-3,14+i*4,6,2)}
  else if(t==='piedra'){c.fillStyle='#6f6a86';c.beginPath();c.ellipse(0,2,17,14,.3,0,7);c.fill();c.fillStyle='#8f89aa';c.beginPath();c.ellipse(-5,-3,8,6,.3,0,7);c.fill();c.strokeStyle='#d6b8ff';c.lineWidth=3;c.beginPath();c.arc(2,3,7,.5,5);c.stroke()}
  else if(t==='doble'){for(const [x,y] of [[-8,-6],[8,8]]){c.fillStyle='#3d6f7a';c.beginPath();c.ellipse(x,y,12,10,.3,0,7);c.fill();c.strokeStyle='#5ce1e6';c.lineWidth=3;c.beginPath();c.arc(x+1,y+1,5,.5,5);c.stroke()}c.fillStyle='#5ce1e6';c.font='800 16px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('x2',12,-12)}
  else if(t==='hipnosis'){ // reloj de bolsillo con espiral
    c.strokeStyle='#c9a227';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(-6,-22,0,-24);c.quadraticCurveTo(6,-22,2,-18);c.stroke();
    c.fillStyle='#c9a227';circ(c,0,4,17);c.fillStyle='#fff4d6';circ(c,0,4,13.5);c.fillStyle='#c9a227';c.fillRect(-3,-16,6,5);
    c.strokeStyle='#d63fb0';c.lineWidth=2.2;c.beginPath();for(let i=0;i<=60;i++){const a=i/60*Math.PI*5,rr=i/60*11;c.lineTo(Math.cos(a)*rr,4+Math.sin(a)*rr)}c.stroke();
  }
  else if(t==='telequinesis'){c.strokeStyle='#b98cff';c.lineWidth=3;for(let i=1;i<=3;i++){c.globalAlpha=1-i*.22;c.beginPath();c.arc(0,0,i*7,0,7);c.stroke()}c.globalAlpha=1;c.fillStyle='#e9d8ff';c.beginPath();c.ellipse(0,0,7,5,0,0,7);c.fill();c.fillStyle='#5b2a99';circ(c,0,0,3)}
  else if(t==='superheroe'){ // traje violeta, capa roja, guantes dorados y estrella en el pecho
    c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-11,-15);c.lineTo(11,-15);c.lineTo(21,21);c.lineTo(-21,21);c.closePath();c.fill();
    c.fillStyle='#e63946';c.beginPath();c.moveTo(-10,-14);c.lineTo(10,-14);c.lineTo(19,19);c.lineTo(-19,19);c.closePath();c.fill();
    c.fillStyle='#6c3fc0';rr(c,-11,-16,22,30,7);c.fill();c.fillStyle='#8e5bd6';rr(c,-11,-16,22,8,4);c.fill();
    c.fillStyle='#ffd23f';c.fillRect(-11,4,22,4);c.beginPath();c.arc(-15,-3,6,0,7);c.arc(15,-3,6,0,7);c.fill();
    estrella(c,0,-4,6.5,'#ffd23f');
  }
  else if(t==='zanahoria'){c.rotate(.6);c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(-8,-12);c.lineTo(8,-12);c.lineTo(0,22);c.closePath();c.fill();c.strokeStyle='#c4610c';c.lineWidth=2;c.beginPath();c.moveTo(-5,-4);c.lineTo(1,-4);c.moveTo(-2,6);c.lineTo(3,6);c.stroke();c.fillStyle='#3fa34d';c.beginPath();c.ellipse(-4,-18,3,8,-.4,0,7);c.ellipse(4,-18,3,8,.4,0,7);c.fill()}
  else if(t==='auto'){car(c,0,0,-Math.PI/2,.62)}
  else if(t==='banana'){ // banana entera, curva
    c.rotate(-.5);c.fillStyle='#e0b21c';c.beginPath();c.moveTo(-18,-6);c.quadraticCurveTo(0,22,20,-8);c.quadraticCurveTo(0,8,-18,-6);c.fill();
    c.fillStyle='#ffe066';c.beginPath();c.moveTo(-16,-5);c.quadraticCurveTo(0,17,18,-7);c.quadraticCurveTo(0,4,-16,-5);c.fill();
    c.fillStyle='#5b4632';c.fillRect(17,-11,5,5);c.fillRect(-20,-8,4,4);
  }
  else if(t==='cascara'){ // cáscara abierta: tres tiras que salen del cabito
    c.fillStyle='#c9a227';for(const a of [-2.2,-.9,.4]){c.save();c.rotate(a);c.beginPath();c.moveTo(-4,0);c.quadraticCurveTo(-7,12,0,21);c.quadraticCurveTo(7,12,4,0);c.closePath();c.fill();
      c.fillStyle='#ffe066';c.beginPath();c.moveTo(-2,2);c.quadraticCurveTo(-3,11,0,17);c.quadraticCurveTo(3,11,2,2);c.closePath();c.fill();c.fillStyle='#c9a227';c.restore()}
    c.fillStyle='#e0b21c';circ(c,0,0,6);c.fillStyle='#5b4632';circ(c,0,0,2.5);
  }
  else if(t==='trineo'){trineo(c,0,0,-Math.PI/2,.34)}
  else if(t==='pistola'){c.rotate(-.5);c.fillStyle='#3a3d42';c.fillRect(-14,-9,30,10);c.fillStyle='#55595f';c.fillRect(-14,-9,30,3);c.fillStyle='#2a2c30';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,18);c.restore();c.fillStyle='#222';c.fillRect(-2,1,6,5)}
  else if(t==='laser'){const k='#5ce1e6';c.rotate(-.5);c.fillStyle='#e8eef5';rr(c,-16,-10,28,12,5);c.fill();c.fillStyle=k;c.fillRect(12,-7,8,6);c.globalAlpha=.5;circ(c,22,-4,6);c.globalAlpha=1;c.fillStyle='#9aa7b5';c.save();c.translate(-10,0);c.rotate(.25);c.fillRect(0,0,10,17);c.restore();c.fillStyle=k;c.fillRect(-10,-7,12,3)}
  else if(t==='laserrojo'){ // visor: marco oscuro con un lente rojo de cristal
    c.globalAlpha=.3;c.fillStyle='#ff3b3b';circ(c,0,0,22);c.globalAlpha=1;
    c.fillStyle='#2f3338';rr(c,-22,-9,44,18,9);c.fill();
    const gr=c.createLinearGradient(0,-6,0,6);gr.addColorStop(0,'#ff8a8a');gr.addColorStop(.5,'#e3122b');gr.addColorStop(1,'#7a0614');
    c.fillStyle=gr;rr(c,-18,-5,36,10,5);c.fill();
    c.fillStyle='#ffffffaa';rr(c,-14,-4,14,3,1.5);c.fill();
    c.fillStyle='#8a9099';c.fillRect(-24,-3,3,6);c.fillRect(21,-3,3,6)}
  else if(t==='minigun'){ // seis cañones atados, cuerpo gris y la manija arriba
    c.rotate(-.45);c.fillStyle='#3a3d42';rr(c,-22,-9,18,18,4);c.fill();
    c.fillStyle='#55595f';for(let i=0;i<3;i++)c.fillRect(-4,-8+i*5.5,26,4);
    c.fillStyle='#2a2c30';c.fillRect(2,-10,4,20);c.fillRect(16,-10,4,20);
    c.strokeStyle='#8a9099';c.lineWidth=3;c.beginPath();c.moveTo(-18,-9);c.quadraticCurveTo(-12,-20,-4,-9);c.stroke();
    c.fillStyle='#c9a227';c.fillRect(-20,8,6,10)}
  else if(t==='c4'){ // ladrillo de explosivo con cables y luz roja
    c.fillStyle='#d8cfa8';rr(c,-18,-12,36,24,3);c.fill();c.fillStyle='#bfb68e';c.fillRect(-18,-2,36,4);
    c.fillStyle='#2a2c30';rr(c,-8,-8,16,12,2);c.fill();c.fillStyle='#ff3b3b';circ(c,4,-2,2.5);
    c.strokeStyle='#e63946';c.lineWidth=2;c.beginPath();c.moveTo(-8,-6);c.quadraticCurveTo(-16,-18,-4,-16);c.stroke();
    c.strokeStyle='#3d7be6';c.beginPath();c.moveTo(8,-6);c.quadraticCurveTo(16,-18,4,-16);c.stroke()}
  else if(t==='detonador'){ // control con antena y botón rojo
    c.fillStyle='#2f3338';rr(c,-11,-8,22,28,5);c.fill();
    c.strokeStyle='#8a9099';c.lineWidth=3;c.beginPath();c.moveTo(6,-8);c.lineTo(12,-24);c.stroke();c.fillStyle='#8a9099';circ(c,12,-24,3);
    c.fillStyle='#e63946';circ(c,0,2,7);c.fillStyle='#ff8a8a';circ(c,-2,0,3);
    c.fillStyle='#3ddc84';c.fillRect(-6,12,4,3);c.fillStyle='#ffe066';c.fillRect(2,12,4,3)}
  else if(t==='lanzacohetes'){ // caja de 4 tubos, al estilo de los 80
    c.rotate(-.45);c.fillStyle='#4f5b33';rr(c,-24,-10,44,20,3);c.fill();c.fillStyle='#6b7a45';c.fillRect(-24,-10,44,4);
    c.fillStyle='#3b4426';rr(c,16,-12,8,24,2);c.fill();
    c.fillStyle='#111';for(const [x,y] of [[18,-9],[18,1],[21,-9],[21,1]])c.fillRect(x,y,2,7);
    c.fillStyle='#e63946';for(const y of [-7,3])circ(c,25,y+1.5,2.4);
    c.fillStyle='#2a2c30';c.fillRect(-8,10,6,10);c.fillRect(4,10,5,8);c.fillStyle='#ffe066';c.fillRect(-20,-4,10,3)}
  else if(t==='escopeta'){c.rotate(-.6);c.fillStyle='#7a4a24';c.beginPath();c.moveTo(-22,-2);c.lineTo(-6,-5);c.lineTo(-6,5);c.lineTo(-22,9);c.closePath();c.fill();c.fillStyle='#2f3236';c.fillRect(-6,-5,30,4);c.fillRect(-6,0,30,4);c.fillStyle='#7a4a24';c.fillRect(4,-6,10,12)}
  else if(t==='lanzallamas'){c.rotate(-.5);c.fillStyle='#c0392b';rr(c,-20,-6,16,22,6);c.fill();c.fillStyle='#e74c3c';c.fillRect(-18,-4,4,18);c.fillStyle='#3a3d42';c.fillRect(-6,-4,24,8);c.fillStyle='#ff9f1c';c.beginPath();c.moveTo(18,-6);c.quadraticCurveTo(30,0,18,6);c.quadraticCurveTo(24,0,18,-6);c.fill();c.fillStyle='#ffe066';circ(c,20,0,3)}
  else if(t==='granada'){c.fillStyle='#4f6b2f';c.beginPath();c.ellipse(0,4,13,15,0,0,7);c.fill();c.strokeStyle='#3b5222';c.lineWidth=2;c.beginPath();c.moveTo(-12,4);c.lineTo(12,4);c.moveTo(0,-10);c.lineTo(0,18);c.stroke();c.fillStyle='#8a8d8f';c.fillRect(-5,-16,10,7);c.fillRect(4,-15,10,4);c.strokeStyle='#c9a227';c.lineWidth=2;c.beginPath();c.arc(-8,-14,5,0,7);c.stroke()}
  else if(t==='minas'){c.fillStyle='#3d4a36';circ(c,0,0,17);c.fillStyle='#55634c';circ(c,0,0,11);c.fillStyle='#2a3326';for(let i=0;i<6;i++){const a=i*Math.PI/3;circ(c,Math.cos(a)*14,Math.sin(a)*14,2.5)}c.fillStyle='#e63946';circ(c,0,0,4)}
  else if(t==='ataque'){c.strokeStyle='#e63946';c.lineWidth=3;c.beginPath();c.arc(0,6,14,0,7);c.moveTo(-20,6);c.lineTo(20,6);c.moveTo(0,-14);c.lineTo(0,26);c.stroke();plane(c,0,-8,-Math.PI/2,.32,'#6b7480')}
  else if(t==='radar'){c.fillStyle='#0b3d1a';circ(c,0,0,19);c.strokeStyle='#3ddc84';c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,7);c.moveTo(12,0);c.arc(0,0,12,0,7);c.moveTo(0,0);c.lineTo(14,-11);c.stroke();c.fillStyle='#ff5c5c';circ(c,-7,6,3);c.fillStyle='#ffe066';circ(c,6,8,3)}
  else if(t==='campo'){ // burbuja de energía con hexágonos
    c.fillStyle='#5ce1e633';circ(c,0,0,20);
    c.strokeStyle='#5ce1e6aa';c.lineWidth=1.5;
    for(const [hx,hy] of [[0,0],[-10,-6],[10,-6],[-10,6],[10,6],[0,-12],[0,12]]){c.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI*2;c.lineTo(hx+Math.cos(a)*5.5,hy+Math.sin(a)*5.5)}c.stroke()}
    c.strokeStyle='#8ff3ff';c.lineWidth=3;c.beginPath();c.arc(0,0,20,0,7);c.stroke();
    c.strokeStyle='#ffffffcc';c.lineWidth=2.5;c.beginPath();c.arc(0,0,15,-2.5,-1.5);c.stroke();
  }
  else if(t==='chaleco'){c.fillStyle='#2e3d55';c.beginPath();c.moveTo(-16,-14);c.lineTo(-7,-18);c.lineTo(-4,-8);c.lineTo(4,-8);c.lineTo(7,-18);c.lineTo(16,-14);c.lineTo(16,18);c.lineTo(-16,18);c.closePath();c.fill();c.fillStyle='#41557a';c.fillRect(-13,-2,26,6);c.fillRect(-13,8,26,5);c.fillStyle='#c9d3e0';c.fillRect(-1,-6,2,24)}
  else if(t==='clarividencia'){c.strokeStyle='#e9d8ff';c.lineWidth=2;for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*16,Math.sin(a)*16);c.lineTo(Math.cos(a)*22,Math.sin(a)*22);c.stroke()}c.fillStyle='#fff';c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(0,-14,16,0);c.quadraticCurveTo(0,14,-16,0);c.fill();c.fillStyle='#8e5bd6';circ(c,0,0,7);c.fillStyle='#1b1d22';circ(c,0,0,3)}
  else if(t==='velocidad'){c.fillStyle='#5ce1e6';c.globalAlpha=.35;circ(c,0,0,20);c.globalAlpha=1;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(4,-20);c.lineTo(-10,3);c.lineTo(0,3);c.lineTo(-4,20);c.lineTo(11,-4);c.lineTo(1,-4);c.closePath();c.fill()}
  else if(t==='clon'){ // doble hélice
    c.rotate(.45);const X=(y,f)=>Math.sin(y/20*Math.PI+f)*11;
    c.lineWidth=2.5;for(let y=-18;y<=18;y+=5){c.strokeStyle=['#ffd23f','#ff7ad9','#8fd8ff'][((y+18)/5)%3];c.beginPath();c.moveTo(X(y,0),y);c.lineTo(X(y,Math.PI),y);c.stroke()}
    c.lineWidth=5;c.lineCap='round';for(const [f,col] of [[0,'#3ddc84'],[Math.PI,'#1f9e6a']]){c.strokeStyle=col;c.beginPath();for(let y=-21;y<=21;y++)c.lineTo(X(y,f),y);c.stroke()}c.lineCap='butt';
  }
  else if(t==='tormenta'){
    c.strokeStyle='#5ca8ff';c.lineWidth=2.5;c.beginPath();for(const [x,y] of [[-14,8],[-7,14],[12,8],[16,15]]){c.moveTo(x,y);c.lineTo(x-3,y+7)}c.stroke();
    c.fillStyle='#6f7d90';circ(c,-10,-3,9);circ(c,10,-3,9);circ(c,0,-10,11);c.fillRect(-10,-4,20,10);c.fillStyle='#93a1b5';circ(c,-3,-12,7);
    c.fillStyle='#ffd23f';c.beginPath();c.moveTo(4,0);c.lineTo(-6,12);c.lineTo(0,12);c.lineTo(-4,23);c.lineTo(9,8);c.lineTo(3,8);c.lineTo(9,0);c.closePath();c.fill();
  }
  else if(t==='meteoritos'){
    for(const [col,k] of [['#e63946',1],['#ff9f1c',.72],['#ffe066',.45]]){c.fillStyle=col;c.beginPath();c.moveTo(-7-13*k,2);c.lineTo(-7+30*k,8-30*k);c.lineTo(-2,7+13*k);c.closePath();c.fill()}
    c.fillStyle='#5a4238';c.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,q=[14,12,13.5,11.5,14,12.5,13,11.5,13.5][i];c.lineTo(-7+Math.cos(a)*q,8+Math.sin(a)*q)}c.closePath();c.fill();
    c.fillStyle='#3d2b24';circ(c,-11,5,3.5);circ(c,-3,12,2.8);circ(c,-12,14,2);c.fillStyle='#8a6a5a';circ(c,-3,3,2);
  }
  else if(t==='pildora'){
    c.rotate(-.7);c.fillStyle='#b14bff';c.beginPath();c.roundRect(-20,-9,40,18,9);c.fill();
    c.save();c.beginPath();c.rect(0,-10,21,20);c.clip();c.fillStyle='#7dff8a';c.beginPath();c.roundRect(-20,-9,40,18,9);c.fill();c.restore();
    c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.roundRect(-14,-6,28,4,2);c.fill();
    c.rotate(.7);c.fillStyle='#fff';c.strokeStyle='#2a1745';c.lineWidth=4;c.font='800 20px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.strokeText('?',0,1);c.fillText('?',0,1);
  }
  else if(t==='regeneracion'){c.fillStyle='#1f9e4a';circ(c,0,0,19);c.fillStyle='#d8ffe0';c.fillRect(-4,-12,8,24);c.fillRect(-12,-4,24,8)}
  else if(t==='gigantismo'){c.fillStyle='#ff9f1c';circ(c,0,0,19);c.fillStyle='#4a2500';for(const k of [1,-1]){c.beginPath();c.moveTo(0,-15*k);c.lineTo(9,-5*k);c.lineTo(3.5,-5*k);c.lineTo(3.5,0);c.lineTo(-3.5,0);c.lineTo(-3.5,-5*k);c.lineTo(-9,-5*k);c.closePath();c.fill()}}
  else if(t==='electrostatica'){c.fillStyle='#1d4e89';circ(c,0,0,17);c.strokeStyle='#8fd8ff';c.lineWidth=2.5;c.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.283,q=i%2?22:17;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.stroke();c.fillStyle='#ffe066';c.beginPath();c.moveTo(3,-13);c.lineTo(-8,2);c.lineTo(-1,2);c.lineTo(-3,13);c.lineTo(8,-3);c.lineTo(1,-3);c.closePath();c.fill()}
  else if(t==='oleo'){c.fillStyle='#2a2018';c.beginPath();c.moveTo(0,-21);c.quadraticCurveTo(15,-1,14,7);c.arc(0,7,14,0,Math.PI);c.quadraticCurveTo(-15,-1,0,-21);c.fill();c.fillStyle='#c98a2b';c.beginPath();c.ellipse(-5,8,3.5,7,.3,0,7);c.fill()}
  else if(t==='transparencia'){c.strokeStyle='#d6e4f0';c.lineWidth=3;c.setLineDash([5,4]);c.beginPath();c.arc(0,-9,8,0,7);c.stroke();c.beginPath();c.arc(0,16,15,Math.PI,0);c.closePath();c.stroke();c.setLineDash([])}
  else if(t==='jetpack'){ // mochila con dos tanques y llamitas
    c.fillStyle='#ff8c1a';for(const x of [-8,8]){c.beginPath();c.moveTo(x-5,10);c.lineTo(x,22);c.lineTo(x+5,10);c.fill()}
    c.fillStyle='#ffd23f';for(const x of [-8,8]){c.beginPath();c.moveTo(x-3,10);c.lineTo(x,17);c.lineTo(x+3,10);c.fill()}
    c.fillStyle='#8a8d8f';rr(c,-15,-16,14,28,6);c.fill();rr(c,1,-16,14,28,6);c.fill();
    c.fillStyle='#c9ced3';c.fillRect(-12,-12,4,20);c.fillRect(4,-12,4,20);
    c.fillStyle='#e63946';c.fillRect(-16,-3,32,6);c.fillStyle='#4a4e53';c.fillRect(-13,12,10,3);c.fillRect(3,12,10,3);
  }
  else if(t==='cebo'){ // cerebro
    c.fillStyle='#b85a7c';c.beginPath();c.ellipse(0,2,20,16,0,0,7);c.fill();
    c.fillStyle='#f08fb0';for(const [x,y,q] of [[-9,-6,8],[1,-8,8],[10,-4,8],[-12,3,8],[12,5,7],[-5,8,8],[5,8,8],[0,0,9]])circ(c,x,y,q);
    c.strokeStyle='#b85a7c';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(0,-15);c.quadraticCurveTo(3,0,0,15);
    for(const k of [-1,1]){c.moveTo(k*5,-9);c.quadraticCurveTo(k*12,-12,k*13,-4);c.moveTo(k*5,0);c.quadraticCurveTo(k*10,-4,k*16,2);c.moveTo(k*5,8);c.quadraticCurveTo(k*9,3,k*13,9)}
    c.stroke();c.lineCap='butt';c.fillStyle='#ffd0e0';circ(c,-9,-9,2.5);
  }
  else if(t==='trapezoedro'){ // caja de metal con relieves raros, abierta, y adentro el cristal negro con vetas rojas
    c.fillStyle='#3a3323';c.beginPath();c.moveTo(-19,-5);c.lineTo(-13,-21);c.lineTo(15,-19);c.lineTo(19,-3);c.closePath();c.fill(); // tapa
    c.fillStyle='#120a1a';c.beginPath();c.moveTo(-15,-6);c.lineTo(-11,-18);c.lineTo(13,-16);c.lineTo(16,-4);c.closePath();c.fill();
    c.fillStyle='#8a7440';c.beginPath();c.moveTo(-20,0);c.lineTo(20,2);c.lineTo(16,21);c.lineTo(-17,20);c.closePath();c.fill();
    c.fillStyle='#b89a55';c.beginPath();c.moveTo(-20,0);c.lineTo(20,2);c.lineTo(19,6);c.lineTo(-19,4);c.closePath();c.fill();
    c.strokeStyle='#4f4122';c.lineWidth=2;c.beginPath();for(const x of [-10,0,10]){c.moveTo(x-3,17);c.quadraticCurveTo(x-6,9,x,9);c.quadraticCurveTo(x+5,9,x+2,14)}c.stroke();
    c.fillStyle='#e0304a55';circ(c,1,-6,14);
    c.fillStyle='#1a0f26';c.beginPath();c.moveTo(-9,-3);c.lineTo(-6,-14);c.lineTo(3,-19);c.lineTo(11,-11);c.lineTo(9,1);c.lineTo(-2,4);c.closePath();c.fill();
    c.fillStyle='#3d2456';c.beginPath();c.moveTo(-6,-14);c.lineTo(3,-19);c.lineTo(2,-8);c.closePath();c.fill();
    c.strokeStyle='#ff4d5e';c.lineWidth=1.6;c.beginPath();c.moveTo(-9,-3);c.lineTo(2,-8);c.lineTo(11,-11);c.moveTo(-6,-14);c.lineTo(2,-8);c.lineTo(9,1);c.moveTo(3,-19);c.lineTo(2,-8);c.lineTo(-2,4);c.stroke();
  }
  else if(t==='necronomicon'){ // libro de cuero con una cara cosida y un broche
    c.rotate(-.12);c.fillStyle='#3a2415';rr(c,-16,-21,34,43,4);c.fill();c.fillStyle='#e6d9b0';c.fillRect(-12,-17,29,37); // hojas
    c.fillStyle='#7a5230';rr(c,-18,-22,32,43,4);c.fill();c.fillStyle='#5b3a20';c.fillRect(-18,-22,6,43);
    c.fillStyle='#96683f';c.beginPath();c.ellipse(1,-2,11,15,0,0,7);c.fill();
    c.fillStyle='#24120a';for(const s of [-1,1]){c.beginPath();c.ellipse(1+s*4.8,-6,3.4,2.8,s*.4,0,7);c.fill()}
    c.fillStyle='#9dff5a';circ(c,-3.6,-6,1.5);circ(c,5.6,-6,1.5);
    c.strokeStyle='#24120a';c.lineWidth=1.8;c.beginPath();c.moveTo(1,-3);c.lineTo(-.5,2);c.lineTo(2.5,2);c.moveTo(-6,7);c.quadraticCurveTo(1,4,8,7);for(let i=0;i<5;i++){c.moveTo(-5+i*3,4);c.lineTo(-5+i*3,9)}c.stroke();
    c.fillStyle='#c9a227';rr(c,9,-4,10,7,2);c.fill();
  }
  else if(t==='bidon'){ // bidón rojo con pico
    c.fillStyle='#8a1c28';rr(c,-15,-13,30,34,4);c.fill();c.fillStyle='#d7263d';rr(c,-15,-13,27,31,4);c.fill();
    c.strokeStyle='#8a1c28';c.lineWidth=3;c.beginPath();c.moveTo(-10,-7);c.lineTo(7,12);c.moveTo(7,-7);c.lineTo(-10,12);c.stroke();
    c.strokeStyle='#d7263d';c.lineWidth=4;c.beginPath();c.moveTo(-9,-13);c.lineTo(-9,-20);c.lineTo(4,-20);c.lineTo(4,-13);c.stroke();
    c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.moveTo(10,-12);c.lineTo(19,-21);c.stroke();
  }
  else if(t==='congelador'){ // arma celeste con tanque de frío y copo de nieve
    c.rotate(-.45);c.fillStyle='#4a5a6a';c.save();c.translate(-9,2);c.rotate(.25);c.fillRect(0,0,9,16);c.restore();
    c.fillStyle='#dfe9f2';rr(c,-20,-10,28,15,5);c.fill();c.fillStyle='#8fa3b5';c.fillRect(6,-7,10,9);
    c.fillStyle='#5cc8ff';c.beginPath();c.moveTo(15,-10);c.lineTo(23,-6);c.lineTo(23,1);c.lineTo(15,5);c.closePath();c.fill();
    c.fillStyle='#5cc8ff';rr(c,-17,-18,18,9,4);c.fill();c.fillStyle='#e8fbff';c.fillRect(-14,-16,10,2.5);
    c.strokeStyle='#2f8fd0';c.lineWidth=2;c.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3,x=Math.cos(a)*6,y=Math.sin(a)*6;c.moveTo(-6-x,-2.5-y);c.lineTo(-6+x,-2.5+y)}c.stroke();
  }
  else if(t==='boomerang'){
    const V=()=>{c.beginPath();c.moveTo(-19,13);c.quadraticCurveTo(-9,-15,0,-16);c.quadraticCurveTo(9,-15,19,13)};
    c.lineCap='round';c.lineJoin='round';c.strokeStyle='#7a4a1e';c.lineWidth=11;V();c.stroke();c.strokeStyle='#d08a3c';c.lineWidth=7.5;V();c.stroke();
    c.strokeStyle='#e63946';c.lineWidth=3;c.beginPath();c.moveTo(-19,5);c.lineTo(-13,8);c.moveTo(19,5);c.lineTo(13,8);c.stroke();c.strokeStyle='#fff4d6';c.beginPath();c.moveTo(-16,-1);c.lineTo(-10,2);c.moveTo(16,-1);c.lineTo(10,2);c.stroke();c.lineCap='butt';c.lineJoin='miter';
  }
  else if(t==='guitarra'){c.rotate(-Math.PI/4);guitarra(c,0,0,.72)}
  else if(t==='gancho'){ // gancho de tres puntas con soga enrollada
    c.strokeStyle='#a0805a';c.lineWidth=4;for(const q of [11,6]){c.beginPath();c.arc(-9,11,q,0,7);c.stroke()}
    c.beginPath();c.moveTo(-1,4);c.lineTo(8,-6);c.stroke();
    c.rotate(Math.PI/4);c.lineCap='round';c.strokeStyle='#6b7480';c.lineWidth=5;c.beginPath();c.moveTo(0,-4);c.lineTo(0,-22);c.moveTo(-13,-10);c.quadraticCurveTo(-12,-23,0,-23);c.quadraticCurveTo(12,-23,13,-10);c.stroke();
    c.strokeStyle='#c9ced3';c.lineWidth=2;c.beginPath();c.moveTo(0,-5);c.lineTo(0,-22);c.moveTo(-13,-11);c.quadraticCurveTo(-12,-23,0,-23);c.quadraticCurveTo(12,-23,13,-11);c.stroke();c.lineCap='butt';
  }
  else if(t==='shuriken'){ // estrella de cuatro puntas con energía violeta
    c.fillStyle='#b98cff44';circ(c,0,0,21);
    for(const [q,col] of [[21,'#5b2a99'],[18,'#d9dde6']]){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+(i%2?.25:0),d=i%2?q*.36:q;c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.closePath();c.fill()}
    c.fillStyle='#8e5bd6';circ(c,0,0,5);c.fillStyle='#1b1d22';circ(c,0,0,2.5);
  }
  else if(t==='botiquin'){
    c.strokeStyle='#8f979f';c.lineWidth=4;rr(c,-8,-19,16,10,4);c.stroke();
    c.fillStyle='#c9ced3';rr(c,-20,-12,40,31,6);c.fill();c.fillStyle='#fbfbf7';rr(c,-20,-12,40,28,6);c.fill();
    c.fillStyle='#e63946';c.fillRect(-4,-9,8,22);c.fillRect(-11,-2,22,8);
  }
  else if(t==='whisky'||t==='botella'){ // la misma botella, llena de ámbar o vacía
    const llena=t==='whisky';c.rotate(.35);
    c.fillStyle=llena?'#6b3a12':'#3f7a52';rr(c,-10,-7,20,30,5);c.fill();rr(c,-4,-21,8,18,2);c.fill();
    c.fillStyle=llena?'#d98a2b':'#a8d8b0';rr(c,-8,-5,16,26,4);c.fill();c.fillRect(-2.5,-15,5,11);
    if(llena){c.fillStyle='#1f2126';rr(c,-5,-24,10,6,2);c.fill()}else{c.fillStyle='#3f7a52';rr(c,-5,-22,10,4,1.5);c.fill()}
    c.fillStyle=llena?'#fff1cf':'#dff3e2';c.fillRect(-8,3,16,11);c.fillStyle=llena?'#8a2f1b':'#6aa57c';c.fillRect(-5,6,10,2);c.fillRect(-3,10,6,1.8);
    c.fillStyle='#ffffff99';rr(c,-7,-4,2.6,24,1.3);c.fill();
  }
  else if(t==='suero'){ // bolsa de sangre colgada, con su tubito
    c.strokeStyle='#c9ced3';c.lineWidth=2.5;c.beginPath();c.arc(0,-19,4,0,7);c.stroke();
    c.fillStyle='#e9edf0';rr(c,-13,-16,26,30,6);c.fill();c.fillStyle='#c21f30';rr(c,-10.5,-8,21,19.5,4);c.fill();c.fillStyle='#e8505f';c.fillRect(-10.5,-8,21,3);
    c.fillStyle='#fff';c.fillRect(-2,-3,4,11);c.fillRect(-5.5,.5,11,4);
    c.strokeStyle='#c21f30';c.lineWidth=2.6;c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(0,22,8,21);c.quadraticCurveTo(16,20,17,10);c.stroke();c.fillStyle='#c9ced3';c.fillRect(15,3,4,8);
  }
  else if(t==='analgesicos'){ // frasco naranja de farmacia, con dos pastillas al lado
    c.fillStyle='#c4610c';rr(c,-15,-10,24,31,5);c.fill();c.fillStyle='#ff9a3d';rr(c,-13,-8,20,27,4);c.fill();
    c.fillStyle='#fff';c.fillRect(-13,-2,20,14);c.fillStyle='#e63946';c.fillRect(-5,0,4,10);c.fillRect(-8,3,10,4);
    c.fillStyle='#d9dde2';rr(c,-16,-21,26,11,3);c.fill();c.fillStyle='#fff';rr(c,-16,-21,26,7,3);c.fill();
    for(const [x,y] of [[15,17],[17,7]]){c.fillStyle='#9aa1a8';circ(c,x,y+1,5);c.fillStyle='#fff';circ(c,x,y,4.6);c.fillStyle='#c9ced3';c.fillRect(x-3,y-.7,6,1.4)}
  }
  else if(t==='crucifijo'){
    c.fillStyle='#ffe06633';circ(c,0,-4,20);
    for(const [q,col] of [[0,'#8a6410'],[1.5,'#e8c04a']]){c.fillStyle=col;rr(c,-5+q,-21+q,10-2*q,42-2*q,3);c.fill();rr(c,-15+q,-11+q,30-2*q,10-2*q,3);c.fill()}
    c.fillStyle='#fff3b0';c.fillRect(-2,-18,2,36);c.fillStyle='#b3261e';circ(c,0,-6,3.2);
  }
  else if(t==='matafuegos'){
    c.fillStyle='#8a1c28';rr(c,-9,-10,21,32,8);c.fill();c.fillStyle='#e63946';rr(c,-9,-10,18,31,8);c.fill();
    c.fillStyle='#f2efe8';c.fillRect(-9,2,18,9);c.fillStyle='#ff8c1a';c.beginPath();c.moveTo(0,3);c.lineTo(4,10);c.lineTo(-4,10);c.fill();
    c.fillStyle='#2a2c30';c.fillRect(-4,-16,8,7);c.fillRect(-4,-20,17,4);c.fillStyle='#c9a227';circ(c,0,-13,2.5);
    c.strokeStyle='#2a2c30';c.lineWidth=3.5;c.beginPath();c.moveTo(-4,-14);c.quadraticCurveTo(-18,-14,-16,4);c.stroke();c.fillStyle='#2a2c30';c.beginPath();c.moveTo(-18,3);c.lineTo(-13,3);c.lineTo(-11,13);c.lineTo(-20,13);c.fill();
  }
  else if(t==='sopladora'){c.rotate(-.5);sopladora(c,-2,0,.86)}
  else if(t==='hacha'){c.rotate(-Math.PI/4);hacha(c,-2,0,.86)}
  else if(t==='bate'){c.rotate(-Math.PI/4);bate(c,0,0,.95)}
  else if(t==='motosierra'){c.rotate(-.5);motosierra_(c,-2,0,.84)}
  else if(t==='red'){ // red redonda con plomadas en el borde
    c.fillStyle='#e8dcc022';circ(c,0,0,19);c.save();c.beginPath();c.arc(0,0,19,0,7);c.clip();
    for(const [w,col] of [[4,'#6b5a3a'],[2,'#e8dcc0']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(i*9-20,-20);c.lineTo(i*9+20,20);c.moveTo(i*9+20,-20);c.lineTo(i*9-20,20)}c.stroke()}
    c.restore();c.strokeStyle='#c9a77a';c.lineWidth=3;c.beginPath();c.arc(0,0,19,0,7);c.stroke();
    c.fillStyle='#5b626b';for(let i=0;i<8;i++){const a=i*Math.PI/4;circ(c,Math.cos(a)*19,Math.sin(a)*19,3.4)}
  }
  else if(t==='tazer'){ // amarilla y negra, con los dos dardos y la chispa
    c.rotate(-.4);c.fillStyle='#22252a';c.save();c.translate(-12,1);c.rotate(.25);c.fillRect(0,0,11,18);c.restore();
    c.fillStyle='#f2c21c';rr(c,-18,-10,26,13,3);c.fill();c.fillStyle='#22252a';c.fillRect(-14,-6,14,3);rr(c,6,-11,9,15,2);c.fill();
    c.fillStyle='#c9ced3';c.fillRect(15,-9,5,2);c.fillRect(15,0,5,2);
    c.strokeStyle='#5ca8ff';c.lineWidth=2.5;c.beginPath();c.moveTo(20,-9);c.lineTo(24,-6);c.lineTo(18,-4);c.lineTo(23,1);c.stroke();
  }
  else if(t==='fragmentacion'){ // piña gris con banda roja y esquirlas alrededor
    c.fillStyle='#d9dde6';for(let i=0;i<7;i++){const a=i*.9+.35;c.save();c.rotate(a);c.beginPath();c.moveTo(18,-2.5);c.lineTo(24,0);c.lineTo(18,2.5);c.fill();c.restore()}
    c.fillStyle='#3f464d';c.beginPath();c.ellipse(0,3,12,14,0,0,7);c.fill();c.save();c.beginPath();c.ellipse(0,3,12,14,0,0,7);c.clip();
    c.fillStyle='#6a747e';for(let y=-10;y<18;y+=7)for(let x=-12;x<12;x+=7){rr(c,x+1,y+1,5,5,1);c.fill()}c.fillStyle='#e63946';c.fillRect(-12,1,24,4);c.restore();
    c.fillStyle='#8a8d8f';c.fillRect(-5,-17,10,7);c.fillRect(4,-16,10,4);c.strokeStyle='#c9a227';c.lineWidth=2;c.beginPath();c.arc(-8,-15,4.5,0,7);c.stroke();
  }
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
// Guitarra eléctrica acostada: el mango hacia la izquierda y el cuerpo a la derecha (se agarra del mango para pegar)
function guitarra(c,x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#6e4524';c.fillRect(-26,-2.5,32,5);c.fillStyle='#1b1d22';rr(c,-34,-4.5,10,9,2);c.fill();
  c.fillStyle='#c9ced3';for(const k of [-32,-28])for(const l of [-6,6])circ(c,k,l,1.6);
  c.fillStyle='#7a0f1c';c.beginPath();c.moveTo(4,-4);c.lineTo(-2,-14);c.quadraticCurveTo(10,-13,14,-9);c.quadraticCurveTo(28,-15,29,0);c.quadraticCurveTo(28,15,14,9);c.quadraticCurveTo(10,13,-2,14);c.lineTo(4,4);c.closePath();c.fill();
  c.save();c.translate(13,0);c.scale(.84,.82);c.translate(-13,0);c.fillStyle='#e63946';c.beginPath();c.moveTo(4,-4);c.lineTo(-2,-14);c.quadraticCurveTo(10,-13,14,-9);c.quadraticCurveTo(28,-15,29,0);c.quadraticCurveTo(28,15,14,9);c.quadraticCurveTo(10,13,-2,14);c.lineTo(4,4);c.closePath();c.fill();c.restore();
  c.fillStyle='#1b1d22';c.fillRect(8,-4,3,8);c.fillRect(14,-4,3,8);c.fillStyle='#c9ced3';c.fillRect(20,-4,2.5,8);
  c.strokeStyle='#f2efe8';c.lineWidth=.7;c.beginPath();for(const l of [-1.5,0,1.5]){c.moveTo(-30,l);c.lineTo(21,l)}c.stroke();
  c.fillStyle='#ffd23f';circ(c,23,7,1.7);
  c.restore();
}
// Estas cuatro también van acostadas: el mango a la izquierda y la punta a la derecha
function hacha(c,x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#5b3a1e';rr(c,-28,-2.5,52,5,2);c.fill();c.fillStyle='#8a5a2e';c.fillRect(-26,-1.8,48,1.6);c.fillStyle='#2a2118';for(const k of [-24,-19,-14])c.fillRect(k,-2.8,2.5,5.6);
  for(const k of [-1,1]){ // un filo para cada lado
    const hoja=()=>{c.beginPath();c.moveTo(10,3*k);c.quadraticCurveTo(9,10*k,1,15*k);c.quadraticCurveTo(14,23*k,28,15*k);c.quadraticCurveTo(20,10*k,19,3*k);c.closePath()};
    c.fillStyle='#8f99a5';hoja();c.fill();c.strokeStyle='#eef3f8';c.lineWidth=2.2;c.beginPath();c.moveTo(1,15*k);c.quadraticCurveTo(14,23*k,28,15*k);c.stroke();
  }
  c.fillStyle='#4a5159';rr(c,8,-4.5,13,9,2);c.fill();c.fillStyle='#c9a227';circ(c,14.5,0,2.2);c.fillStyle='#c9d1da';c.beginPath();c.moveTo(23,-3);c.lineTo(31,0);c.lineTo(23,3);c.fill();
  c.restore();
}
function bate(c,x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  for(const [q,col] of [[0,'#8a5a2e'],[1.2,'#d9a35b']]){c.fillStyle=col;c.beginPath();c.moveTo(-24,-2.6+q);c.quadraticCurveTo(-2,-3+q,8,-6+q);c.lineTo(20,-6.5+q);c.arc(20,0,6.5-q,-Math.PI/2,Math.PI/2);c.lineTo(8,6-q);c.quadraticCurveTo(-2,3-q,-24,2.6-q);c.closePath();c.fill()}
  c.fillStyle='#22252a';c.fillRect(-23,-2.8,13,5.6);c.fillStyle='#8a5a2e';rr(c,-27,-4,4,8,1.5);c.fill();c.fillStyle='#e63946';c.fillRect(8,-5,2,10);c.fillStyle='#fff3';c.fillRect(6,-4,17,2.5);
  c.restore();
}
function motosierra_(c,x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#3a3f46';for(let i=0;i<8;i++)for(const k of [-1,1]){c.beginPath();c.moveTo(i*3.6,4*k);c.lineTo(i*3.6+3,4*k);c.lineTo(i*3.6+2.4,7*k);c.fill()} // dientes
  c.fillStyle='#5b626b';rr(c,-6,-4.8,37,9.6,4.8);c.fill();c.fillStyle='#d3dae2';rr(c,-6,-2.8,34,5.6,2.8);c.fill();
  c.strokeStyle='#22252a';c.lineWidth=3.5;c.beginPath();c.moveTo(-8,-9);c.quadraticCurveTo(-13,-17,-20,-9);c.stroke();
  c.fillStyle='#b3470c';rr(c,-27,-10,24,20,4);c.fill();c.fillStyle='#ff7a1a';rr(c,-26,-9,21,16,3);c.fill();c.fillStyle='#22252a';circ(c,-15,0,5);c.fillStyle='#8a9099';circ(c,-15,0,2.4);c.fillStyle='#22252a';c.fillRect(-32,-4,7,8);
  c.restore();
}
function sopladora(c,x,y,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='#22252a';c.beginPath();c.moveTo(-6,-5);c.lineTo(22,-4);c.lineTo(31,-7);c.lineTo(31,7);c.lineTo(22,4);c.lineTo(-6,5);c.fill();c.fillStyle='#4a5159';c.fillRect(-4,-3,26,2.5);
  c.strokeStyle='#22252a';c.lineWidth=3.5;c.beginPath();c.moveTo(-8,-9);c.quadraticCurveTo(-14,-18,-21,-9);c.stroke();
  c.fillStyle='#1f7a3a';rr(c,-27,-10,24,20,8);c.fill();c.fillStyle='#35b35a';rr(c,-25,-9,20,16,7);c.fill();
  c.strokeStyle='#14532a';c.lineWidth=1.8;c.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/4;c.moveTo(-15-Math.cos(a)*5.5,-1-Math.sin(a)*5.5);c.lineTo(-15+Math.cos(a)*5.5,-1+Math.sin(a)*5.5)}c.stroke();
  c.restore();
}
// Trineo de Papá Noel visto desde arriba, mirando a la derecha: dos renos adelante, Papá Noel y la bolsa de regalos
function trineo(c,x,y,a,s=1){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  c.strokeStyle='#c9a227';c.lineWidth=2.5;c.beginPath();c.moveTo(-2,-10);c.lineTo(34,-12);c.moveTo(-2,10);c.lineTo(34,12);c.stroke(); // riendas
  for(const ry of [-12,12]){ // renos
    c.fillStyle='#8a5a32';c.beginPath();c.ellipse(40,ry,15,8,0,0,7);c.fill();
    c.fillStyle='#a0703c';circ(c,56,ry,6);
    c.strokeStyle='#5b4632';c.lineWidth=2.5;c.beginPath();c.moveTo(55,ry-4);c.lineTo(50,ry-12);c.moveTo(52,ry-8);c.lineTo(46,ry-9);c.moveTo(55,ry+4);c.lineTo(50,ry+12);c.moveTo(52,ry+8);c.lineTo(46,ry+9);c.stroke();
    c.fillStyle=ry<0?'#e63946':'#1b1d22';circ(c,62,ry,2.6); // Rudolph adelante a la izquierda
  }
  c.fillStyle='#d9d4c7';c.fillRect(-40,-21,64,4);c.fillRect(-40,17,64,4);c.beginPath();c.arc(24,-17,4,-Math.PI/2,Math.PI/2);c.arc(24,17,4,-Math.PI/2,Math.PI/2);c.fill(); // patines
  c.fillStyle='#b81d2c';rr(c,-36,-17,56,34,10);c.fill(); // trineo
  c.fillStyle='#d7263d';rr(c,-32,-14,48,28,8);c.fill();
  c.strokeStyle='#ffd23f';c.lineWidth=2;rr(c,-32,-14,48,28,8);c.stroke();
  c.fillStyle='#8a6a4a';circ(c,-22,0,11);c.fillStyle='#a0805a';circ(c,-24,-3,6); // bolsa de regalos
  c.fillStyle='#2a9d8f';c.fillRect(-30,6,8,8);c.fillStyle='#ffd23f';c.fillRect(-27,6,2,8);
  c.fillStyle='#e63946';circ(c,2,0,10);c.fillStyle='#f2efe8';circ(c,7,0,6);c.fillStyle='#f1c27d';circ(c,9,0,3.5); // Papá Noel: gorro, barba, cara
  c.fillStyle='#f2efe8';circ(c,-5,-3,3);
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
function person(c,x,y,a,body,skin,r,walk,arms,hand,lift=0,sombra=true){
  c.save();c.translate(x,y);
  if(sombra){c.fillStyle='#0004';c.beginPath();c.ellipse(4+lift*.4,5+lift,r*(1-lift/60),r*.85*(1-lift/60),0,0,7);c.fill()}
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
// o.sinSombra: sin la sombra (en el juego la pinta escena.js en el piso, porque el dibujo gira con el zombie)
function zombieSprite(c,z,x,y,ang,o={}){
  const d=z.d,r=z.r,lift=o.lift||0,fl=o.flash,ph=z.ph||0,ss=!!o.sinSombra;
  const shirt=fl?'#fff':d.shirt,skin=fl?'#fff':d.skin;
  if(z.t==='lobo'){
    c.save();c.translate(x,y);
    if(!ss){c.fillStyle='#0004';c.beginPath();c.ellipse(4,5+lift,r*1.4,r*.75,ang,0,7);c.fill()}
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
  if(z.boss&&d.id==='helicoptero'){heliSWAT(c,z,x,y,ang,o);return}
  if(z.boss&&d.id==='gusano'){gusanoCabeza(c,r,fl,x,y,ang);return}
  if(z.boss&&d.id==='platillo'){platillo(c,r,fl,x,y);return}
  if(z.t==='gris_psiquico'||z.t==='gris_rayo'){gris(c,z,x,y,ang,fl,ss);return}
  if(z.t==='gusanito'){gusanito(c,z,x,y,ang,fl,ss);return}
  if(z.t==='huevo'){huevoGusano(c,r,x,y,fl,ss);return}
  if(z.t==='rugbier'||z.t==='viscosidad'||z.t==='cuervo'||z.t==='cofre'){ // bestias.js
    c.save();c.translate(x,y-lift);c.rotate(ang);
    if(z.t==='cofre')cofreSprite(c,r);else if(z.t==='rugbier')rugbierSprite(c,z,r,fl);else if(z.t==='cuervo')cuervoSprite(c,r);else viscosidadSprite(c,r);
    c.restore();return;
  }
  if(z.boss&&d.id==='brujo'&&z.rage){c.fillStyle='#ff3b3b33';circ(c,x,y-lift,r*1.7)}
  if(z.boss&&d.id==='carnicero'&&z.state==='carga'){c.strokeStyle='#ff3b3b';c.lineWidth=4;c.beginPath();c.arc(x,y,r+10+Math.sin(performance.now()/40)*4,0,7);c.stroke()}
  person(c,x,y,ang,shirt,skin,r,ph,'zombie',null,lift,!ss);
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
  }else if(z.boss&&d.id==='super'){
    // cabezón: cabeza enorme, el cerebro a la vista atrás, la frente adelante y gafas redondas
    const H=r*.85,hx=r*.12,bx=hx-H*.36;
    c.fillStyle=skin;c.strokeStyle=fl?'#fff':'#6b4fa8';c.lineWidth=2;c.beginPath();c.arc(hx,0,H,0,7);c.fill();c.stroke();
    c.fillStyle=fl?'#fff':'#e7a6d8';c.beginPath();c.ellipse(bx,0,H*.56,H*.8,0,0,7);c.fill();
    c.strokeStyle='#b0679f';c.lineWidth=2;c.lineCap='round';c.beginPath();
    c.moveTo(bx-H*.6,0);c.lineTo(bx+H*.6,0); // la raya del medio
    for(const sy of [-1,1])for(const [x0,y0,x1,y1,x2,y2] of [[-.45,.25,-.25,.05,-.05,.3],[-.35,.55,-.1,.35,.15,.55],[.05,.12,.2,.35,.4,.15],[-.5,.5,-.4,.35,-.25,.68]])
      {c.moveTo(bx+x0*H,sy*y0*H);c.quadraticCurveTo(bx+x1*H,sy*y1*H,bx+x2*H,sy*y2*H)}
    c.stroke();c.lineCap='butt';
    // gafas: patillas por los costados de la cabeza, dos lentes grandes sobre la cara y el puente
    const gx=hx+H*.62,gy=H*.38,lr=r*.24;
    c.strokeStyle='#1b1d22';c.lineWidth=2.5;c.beginPath();
    for(const sy of [-1,1]){c.moveTo(gx-lr*.6,sy*(gy+lr*.7));c.quadraticCurveTo(hx+H*.2,sy*H*.95,hx-H*.15,sy*H*.98)}
    c.moveTo(gx+lr*.3,-gy+lr);c.lineTo(gx+lr*.3,gy-lr);c.stroke();
    for(const sy of [-1,1]){c.fillStyle='#1b1d22';circ(c,gx,sy*gy,lr);c.fillStyle=fl?'#fff':'#5ce1e6';circ(c,gx,sy*gy,lr*.74);c.fillStyle='#ffffffcc';circ(c,gx+lr*.25,sy*gy-lr*.3,lr*.22)}
  }else if(z.boss&&d.id==='brujo'){
    c.fillStyle='#4b2a7a';c.beginPath();c.moveTo(r*.1-r*.65,-r*.65);c.lineTo(r*.1+r*.65,-r*.65);c.lineTo(r*.1+r*.65,r*.65);c.lineTo(r*.1-r*.65,r*.65);c.closePath();c.fill();
    c.fillStyle='#6b3fa8';circ(c,r*.1,0,r*.45);c.fillStyle='#ffd23f';circ(c,r*.1,0,r*.14);
    c.strokeStyle='#8a5a2b';c.lineWidth=4;c.beginPath();c.moveTo(r*.2,r*1.1);c.lineTo(r*1.6,r*.9);c.stroke();c.fillStyle='#b98cff';circ(c,r*1.65,r*.9,5);
  }
  c.restore();
  if(z.item&&!o.preview){c.save();c.translate(x,y-r-18-lift);c.fillStyle='#000a';circ(c,0,0,13);icon(c,z.item,20);c.restore()}
}

// Helicóptero SWAT visto desde arriba, con la trompa a la derecha. Las aspas giran aparte (textura 'rotor_jefe').
function heliSWAT(c,z,x,y,ang,o={}){
  const r=z.r,fl=o.flash,azul=fl?'#fff':'#2c4270',claro=fl?'#fff':'#3d5a99',borde='#8fb3ff';
  c.save();c.translate(x,y);c.rotate(ang);
  if(o.preview){c.fillStyle='#ffffff14';circ(c,0,0,r*2.2);c.strokeStyle='#ffffff22';c.lineWidth=1;c.beginPath();c.arc(0,0,r*2.2,0,7);c.stroke()} // disco del rotor
  // cola, aletas y rotor de cola
  c.fillStyle=azul;c.fillRect(-r*2.05,-r*.13,r*1.7,r*.26);
  c.fillRect(-r*1.85,-r*.5,r*.3,r);
  c.fillStyle='#0e1626';c.fillRect(-r*2.15,r*.13,r*.35,r*.42);
  c.fillStyle='#ffffff33';c.fillRect(-r*2.3,r*.3,r*.65,r*.08);
  // alitas con los cohetes y la ametralladora
  c.fillStyle='#0e1626';c.fillRect(-r*.25,-r*1,r*.42,r*2);
  c.fillStyle='#3a3f47';for(const s of [-1,1]){c.fillRect(-r*.35,s*r*.95-r*.17,r*.65,r*.34);c.fillStyle='#e63946';circ(c,r*.32,s*r*.95,r*.1);c.fillStyle='#3a3f47'}
  c.fillStyle='#2a2a2a';c.fillRect(r*.8,-r*.07,r*.6,r*.14);
  // fuselaje
  c.fillStyle=azul;c.strokeStyle=borde;c.lineWidth=2;c.beginPath();c.ellipse(0,0,r*1.05,r*.55,0,0,7);c.fill();c.stroke();
  c.fillStyle=claro;c.beginPath();c.ellipse(-r*.1,0,r*.8,r*.3,0,0,7);c.fill();
  // cabina con el piloto zombie
  c.fillStyle=fl?'#fff':'#8fd3ffcc';c.beginPath();c.ellipse(r*.6,0,r*.4,r*.36,0,0,7);c.fill();
  c.fillStyle=fl?'#fff':'#7fb069';circ(c,r*.55,0,r*.17);c.fillStyle='#111a2b';c.beginPath();c.arc(r*.55,0,r*.17,Math.PI*.5,Math.PI*1.5);c.fill();
  c.fillStyle='#ffffff66';c.beginPath();c.ellipse(r*.75,-r*.15,r*.12,r*.06,-.5,0,7);c.fill();
  // leyenda SWAT en el techo y en la cola
  c.fillStyle='#e8e8e8';c.textAlign='center';c.textBaseline='middle';
  c.font=`800 ${Math.round(r*.32)}px Rubik,sans-serif`;c.fillText('SWAT',-r*.58,0);
  c.font=`800 ${Math.round(r*.2)}px Rubik,sans-serif`;c.fillText('SWAT',-r*1.5,0);
  // eje del rotor
  c.fillStyle='#0e1626';circ(c,0,0,r*.16);
  c.restore();
}
// Aspas del rotor principal (giran encima del helicóptero)
function rotorJefe(c,R0){
  c.fillStyle='#ffffff10';circ(c,0,0,R0);
  c.fillStyle='#0b0f18aa';for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.fillRect(0,-R0*.045,R0,R0*.09);c.restore()}
  c.fillStyle='#e8e8e8';for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.fillRect(R0*.86,-R0*.045,R0*.14,R0*.09);c.restore()}
}

// El Gusano Gigante asomando del piso, mirando a la derecha: pozo de tierra, cuerpo en anillos y la boca con dientes
function gusanoCabeza(c,r,fl,x=0,y=0,ang=0){
  const piel=fl?'#fff':'#c97b84',anillo=fl?'#fff':'#a8606b';
  c.save();c.translate(x,y);c.rotate(ang);
  c.fillStyle='#5a3d22';c.beginPath();c.ellipse(-r*.35,0,r*1.25,r*1.15,0,0,7);c.fill(); // pozo
  c.fillStyle='#7a5534';for(let i=0;i<9;i++){const a=i/9*Math.PI*2;circ(c,-r*.35+Math.cos(a)*r*1.2,Math.sin(a)*r*1.1,r*.2)} // terrones
  c.fillStyle='#2b1d10';c.beginPath();c.ellipse(-r*.35,0,r*.95,r*.9,0,0,7);c.fill();
  for(const [ox,rr] of [[-r*.5,.8],[-r*.2,.84],[r*.1,.86]]){c.fillStyle=anillo;circ(c,ox,0,r*rr);c.fillStyle=piel;circ(c,ox+r*.05,0,r*rr*.9)}
  c.fillStyle=piel;circ(c,r*.35,0,r*.82);
  c.strokeStyle=anillo;c.lineWidth=2;c.beginPath();c.arc(r*.35,0,r*.7,0,7);c.stroke();
  c.fillStyle='#3a0f18';circ(c,r*.45,0,r*.45); // boca
  c.fillStyle='#f2efe8';for(let i=0;i<10;i++){const a=i/10*Math.PI*2,cx=r*.45,ca=Math.cos(a),sa=Math.sin(a);
    c.beginPath();c.moveTo(cx+ca*r*.45-sa*r*.08,sa*r*.45+ca*r*.08);c.lineTo(cx+ca*r*.45+sa*r*.08,sa*r*.45-ca*r*.08);c.lineTo(cx+ca*r*.25,sa*r*.25);c.fill()}
  c.fillStyle='#9fd356';circ(c,r*.45,0,r*.12); // el ácido adentro
  c.fillStyle='#ffd23f';for(const sy of [-1,1]){circ(c,-r*.1,sy*r*.55,r*.1);circ(c,r*.05,sy*r*.7,r*.07)} // ojitos
  c.restore();
}
// Brazo del gusano saliendo del piso, la garra apunta a la derecha
function brazoGusano(c,r){
  c.fillStyle='#2b1d10';c.beginPath();c.ellipse(0,0,r*1.05,r*.95,0,0,7);c.fill();
  c.fillStyle='#7a5534';for(let i=0;i<7;i++){const a=i/7*Math.PI*2;circ(c,Math.cos(a)*r*1.05,Math.sin(a)*r*.95,r*.2)}
  for(let i=0;i<5;i++){const t=i/4,px=t*r*1.5,py=Math.sin(t*2.4)*r*.35,rr=r*(.75-t*.38);c.fillStyle=i%2?'#a8606b':'#c97b84';circ(c,px,py,rr)}
  c.strokeStyle='#f2efe8';c.lineWidth=3;c.lineCap='round';c.beginPath();
  const tx=r*1.6,ty=Math.sin(2.4)*r*.35;
  c.moveTo(tx,ty-3);c.quadraticCurveTo(tx+r*.6,ty-r*.5,tx+r*.9,ty-r*.1);
  c.moveTo(tx,ty+3);c.quadraticCurveTo(tx+r*.6,ty+r*.5,tx+r*.9,ty+r*.1);c.stroke();c.lineCap='butt';
  c.fillStyle='#ffd23f';circ(c,r*1.25,ty,2.5);
}
// Gusano mutante chiquito: segmentos que se menean
function gusanito(c,z,x,y,ang,fl,ss=false){
  const r=z.r,ph=z.ph||0;
  c.save();c.translate(x,y);c.rotate(ang);
  if(!ss){c.fillStyle='#0003';c.beginPath();c.ellipse(-r*.8+3,4,r*2,r*.8,0,0,7);c.fill();}
  for(let i=4;i>=0;i--){const px=r*.9-i*r*.6,py=Math.sin(ph*1.5-i*1.1)*r*.35;c.fillStyle=fl?'#fff':i%2?'#a8505e':'#d98c95';circ(c,px,py,r*(.8-i*.08))}
  c.fillStyle='#3a0f18';circ(c,r*1.35,Math.sin(ph*1.5)*r*.35,r*.25);
  c.fillStyle='#ffd23f';circ(c,r*1.05,Math.sin(ph*1.5)*r*.35-r*.4,2);circ(c,r*1.05,Math.sin(ph*1.5)*r*.35+r*.4,2);
  c.restore();
}
// Huevo de gusano: blanco con manchas verdes
function huevoGusano(c,r,x,y,fl,ss=false){
  c.save();c.translate(x,y);
  if(!ss){c.fillStyle='#0003';c.beginPath();c.ellipse(3,5,r*.9,r*.6,0,0,7);c.fill();}
  c.fillStyle=fl?'#fff':'#efe3c2';c.strokeStyle='#c9b98a';c.lineWidth=2;c.beginPath();c.ellipse(0,0,r*.85,r,0,0,7);c.fill();c.stroke();
  c.fillStyle='#9fd35699';for(const [px,py,rr] of [[-.3,-.4,.22],[.3,-.1,.18],[-.1,.35,.25],[.35,.5,.12]])circ(c,px*r,py*r,rr*r);
  c.restore();
}

// Platillo volador visto desde arriba: disco plateado con luces en el borde y una cúpula con un gris adentro
function platillo(c,r,fl,x=0,y=0){
  c.save();c.translate(x,y);
  c.fillStyle=fl?'#fff':'#6f7a86';circ(c,0,0,r);
  c.fillStyle=fl?'#fff':'#aab4c0';circ(c,0,0,r*.9);
  c.strokeStyle='#8a939e';c.lineWidth=2;c.beginPath();c.arc(0,0,r*.72,0,7);c.stroke();
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.fillStyle=i%2?'#ffd23f':'#5ce1e6';circ(c,Math.cos(a)*r*.82,Math.sin(a)*r*.82,r*.07)}
  c.strokeStyle='#8a939e';c.lineWidth=1.5;c.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;c.moveTo(Math.cos(a)*r*.48,Math.sin(a)*r*.48);c.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72)}c.stroke();
  c.fillStyle=fl?'#fff':'#8fd3ffaa';circ(c,0,0,r*.46);
  c.fillStyle='#b8bec6';circ(c,0,0,r*.22); // el piloto gris
  c.fillStyle='#111';c.beginPath();c.ellipse(r*.1,-r*.08,r*.08,r*.045,-.5,0,7);c.fill();c.beginPath();c.ellipse(r*.1,r*.08,r*.08,r*.045,.5,0,7);c.fill();
  c.fillStyle='#ffffff99';c.beginPath();c.ellipse(-r*.15,-r*.2,r*.14,r*.07,-.6,0,7);c.fill();
  c.restore();
}
// Gris: flaquito, cabezón, ojos negros grandes. El psíquico tiene marcas violetas; el otro, un arma de energía.
function gris(c,z,x,y,ang,fl,ss=false){
  const r=z.r,psi=z.t==='gris_psiquico',piel=fl?'#fff':'#b8bec6',sw=Math.sin(z.ph||0)*r*.25;
  c.save();c.translate(x,y);
  if(!ss){c.fillStyle='#0004';c.beginPath();c.ellipse(3,4,r*.9,r*.8,0,0,7);c.fill();}
  c.rotate(ang);
  c.fillStyle=piel;c.beginPath();c.arc(r*.4+sw,-r*.62,r*.18,0,7);c.arc(r*.4-sw,r*.62,r*.18,0,7);c.fill(); // manitos
  if(!psi){c.fillStyle='#2a2f38';c.fillRect(r*.45,r*.45,r*.85,r*.26);c.fillStyle='#5ce1e6';c.fillRect(r*1.2,r*.49,r*.18,r*.18)} // arma de energía
  c.fillStyle=fl?'#fff':z.d.shirt;c.beginPath();c.ellipse(-r*.1,0,r*.38,r*.6,0,0,7);c.fill(); // cuerpo flaquito
  c.fillStyle=piel;c.beginPath();c.ellipse(r*.15,0,r*.75,r*.68,0,0,7);c.fill(); // cabezota
  if(psi){c.strokeStyle='#b98cff';c.lineWidth=1.5;c.beginPath();c.arc(-r*.1,0,r*.35,-1.2,1.2);c.stroke();c.beginPath();c.arc(-r*.25,0,r*.2,-1.2,1.2);c.stroke()}
  c.fillStyle='#111';for(const sy of [-1,1]){c.beginPath();c.ellipse(r*.45,sy*r*.34,r*.13,r*.22,-sy*.6,0,7);c.fill()} // ojos almendrados grandes
  c.fillStyle='#ffffffaa';for(const sy of [-1,1])circ(c,r*.5,sy*r*.28,1.5);
  c.restore();
}

// Jugador visto desde arriba, mirando a la derecha (normal, con chaleco o con el Traje de superhéroe)
function estrella(c,x,y,R,col){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.45:R;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
// La sombra del jugador no va en el dibujo (el dibujo gira con la mira): la pinta escena.js en el piso
function jugadorSprite(c,modo,r){
  const suit=modo==='superheroe';
  if(suit){ // capa roja con borde dorado y una estrella, que flamea para atrás
    c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-1,-r*1.0);c.quadraticCurveTo(-r*1.4,-r*1.5,-r*2.35,-r*1.25);c.quadraticCurveTo(-r*2.1,0,-r*2.35,r*1.25);c.quadraticCurveTo(-r*1.4,r*1.5,-1,r*1.0);c.closePath();c.fill();
    c.fillStyle='#e63946';c.beginPath();c.moveTo(-1,-r*.9);c.quadraticCurveTo(-r*1.35,-r*1.35,-r*2.2,-r*1.12);c.quadraticCurveTo(-r*1.95,0,-r*2.2,r*1.12);c.quadraticCurveTo(-r*1.35,r*1.35,-1,r*.9);c.closePath();c.fill();
    c.fillStyle='#b81d2c';c.beginPath();c.moveTo(-r*.6,-r*.5);c.quadraticCurveTo(-r*1.5,-r*.6,-r*1.9,-r*.4);c.lineTo(-r*1.9,r*.4);c.quadraticCurveTo(-r*1.5,r*.6,-r*.6,r*.5);c.closePath();c.fill();
    estrella(c,-r*1.45,0,r*.42,'#ffd23f');
  }
  person(c,0,0,0,suit?'#6c3fc0':modo==='chaleco'?'#2e3d55':'#1f6feb','#f1c27d',suit?r*1.1:r,0,null,suit?'#ffd23f':null,0,false);
  if(modo==='chaleco'){c.fillStyle='#41557a';c.fillRect(-r*.5,-r*.75,r*.35,r*1.5)}
  c.fillStyle='#4a2c17';c.beginPath();c.arc(-1,0,r*(suit?.55:.5),Math.PI*.45,Math.PI*1.55);c.fill(); // pelo
  if(suit){ // antifaz negro con las tiras atadas atrás
    c.strokeStyle='#1b1d22';c.lineCap='round';
    c.lineWidth=r*.13;c.beginPath();c.moveTo(-r*.42,0);c.quadraticCurveTo(-r*.9,-r*.15,-r*1.3,-r*.42);c.moveTo(-r*.42,0);c.quadraticCurveTo(-r*.9,r*.1,-r*1.25,r*.3);c.stroke();
    c.lineWidth=r*.17;c.beginPath();c.arc(r*.11,0,r*.5,-.85,.85);c.stroke();
    c.fillStyle='#1b1d22';circ(c,-r*.42,0,r*.12);c.lineCap='butt';
  }
}
