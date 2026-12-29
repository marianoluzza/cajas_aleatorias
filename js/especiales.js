// Armas especiales: cebo, bidón de combustible, rayo congelador, boomerang, guitarra, gancho de escalada,
// shurikens místicos, matafuegos, Trapezoedro y Necronomicón. Se enganchan con armas.js (use, throwIt, updateArmas) y con enemigos.js.

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Chorros: armas que largan algo mientras mantenés el clic (armas.js las llama en cada cuadro)
const CHORROS={bidon:chorroNafta,congelador:chorroHielo,matafuegos:chorroEspuma};
// Marca qué chorro está sonando (motor.js lo toca en bucle). Sin archivo de sonido, hace un pitido cada tanto.
function suenaChorro(k,dt,...pitido){
  g.chorro={k,t:.1};
  if(conArchivo(k))return;
  g.chorroSnd=(g.chorroSnd||0)-dt;if(g.chorroSnd<=0){g.chorroSnd=.09;snd(...pitido)}
}
function tirarObjeto(k,vel,min,max,extra){
  const p=g.p,a=p.ang,c=Math.cos(a),s=Math.sin(a),q={k,x:p.x+c*18,y:p.y+s*18,vx:c*vel,vy:s*vel,go:0,max:clamp(Math.hypot(g.mx-p.x,g.my-p.y),min,max),rot:0,alto:hitsObs(p.x,p.y,2),...extra};
  g.proj.push(q);p.cd=.35;sonar('lanzar',500,.08,'triangle',.05,.6);return q;
}

/* ---------- cebo: un cerebro que atrae a los zombies ---------- */
function ponerCebo(x,y){
  const pos=hitsObs(x,y,12)?lugarLibreCerca(x,y,12):{x,y},c={x:pos.x,y:pos.y,t:AJUSTES.ceboSegundos,comen:0,campo:new Int32Array(GW*GH)};
  flow(c.x,c.y,c.campo); // camino hacia el cebo, esquivando paredes
  g.cebos.push(c);splat(c.x,c.y,'#f08fb0',6);sonar('cebo',200,.15,'sine',.05,.5);say('¡Cerebro fresco! Los zombies van a buscarlo');
}
// El cebo que tienta a este zombie (null si no hay). A los jefes, los que vuelan y tus aliados no les interesa.
function ceboPara(z){
  if(!g.cebos.length||z.boss||z.parte||z.d.vuela||z.aliado>0||z.d.inerte)return null;
  let m=null,md=AJUSTES.ceboAlcance;
  for(const c of g.cebos){const d=Math.hypot(c.x-z.x,c.y-z.y);if(d<md){md=d;m=c}}
  if(m&&z.cebo!==m)cortarAtaque(z);
  z.cebo=m;return m;
}
function irAlCebo(z,c){
  if(Math.hypot(c.x-z.x,c.y-z.y)>z.r+16)return null;
  c.comen++;return{stop:true,ang:Math.atan2(c.y-z.y,c.x-z.x)};
}
function updateCebos(dt){
  for(const c of [...g.cebos]){
    c.t-=dt*(1+c.comen*AJUSTES.ceboMordida); // cuantos más lo muerden, menos dura
    if(c.comen&&Math.random()<dt*8)splat(c.x,c.y,'#f08fb0',2);
    if(c.comen)sonar('cebo_comer',220,.05,'sine',.03,.5);
    c.comen=0;
    if(c.t<=0){g.cebos.splice(g.cebos.indexOf(c),1);splat(c.x,c.y,'#f08fb0',10);say('¡Se comieron el cerebro!')}
  }
}
// Interrumpe lo que esté haciendo un zombie (rayo, llamarada, salto, agarre...)
function cortarAtaque(z){z.rayo=null;z.tk=0;z.llama=0;z.leap=0;z.hipno=0;z.huye=0;z.gancho=0;z.helada=0;z.soplo=0;z.sopla=0;z.tira=0;if(z.presa)soltarPresa(z);if(z.t==='cuervo'&&z.estado){z.estado='vuela';z.cd=2}z.arranque=0}

/* ---------- bidón de combustible: charcos que se prenden fuego ---------- */
function derramar(x,y,r,crece=0){
  if(hitsObs(x,y,4)||x<0||y<0||x>W||y>H)return;
  const c=g.charcos.find(c=>!(c.fuego>0)&&Math.hypot(c.x-x,c.y-y)<14);
  if(c){c.r=Math.max(c.r,Math.min(38,c.r+crece));c.t=AJUSTES.naftaDura;return}
  g.charcos.push({x,y,r,t:AJUSTES.naftaDura,fuego:0,mecha:0,a:Math.random()*7});
  if(g.charcos.length>160)g.charcos.shift();
}
function chorroNafta(dt){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang);
  derramar(p.x+c*32,p.y+s*32,R(16,20),30*dt);
  if(Math.random()<dt*30)g.fx.push({k:'p',x:p.x+c*20,y:p.y+s*20,vx:c*R(60,160)+R(-30,30),vy:s*R(60,160)+R(-30,30),t:.3,c:'#c98a2b'});
  suenaChorro('bidon',dt,R(160,260),.07,'sine',.03,.6);spendUse(g.sel,dt);
}
// El bidón tirado revienta: cuanto más combustible le quedaba, más grande el charco
function reventarBidon(x,y,carga){
  derramar(x,y,34);
  const n=Math.round(4+carga*14),rad=30+carga*75;
  for(let i=0;i<n;i++){const a=i*2.4,d=rad*Math.sqrt((i+.5)/n);derramar(x+Math.cos(a)*d,y+Math.sin(a)*d,R(20,28))}
  splat(x,y,'#c98a2b',14);sonar('atropello',120,.12,'square',.05,.5);
}
function prender(c,enemy=false){if(c.fuego>0||c.mecha>0)return;c.mecha=.07;c.enemy=enemy}
// Algo con fuego pasó por (x,y): prende los charcos que toque
function prenderCerca(x,y,r,enemy=false){for(const c of g.charcos)if(Math.hypot(c.x-x,c.y-y)<r+c.r)prender(c,enemy)}
function updateCharcos(dt){
  const ardiendo=[],quemados=blancos({vuelan:false,aliados:true,agarrados:true}).filter(z=>z.burn>0);
  for(const c of [...g.charcos]){
    if(c.fuego>0){
      c.fuego-=dt;
      if(c.fuego<=0){g.charcos.splice(g.charcos.indexOf(c),1);decal('hollin',c.x,c.y,c.r,12);continue}
      ardiendo.push(c);
      c.prop-=dt;if(c.prop<=0){c.prop=.15;tocarPiso('fuego',c.x,c.y,4,{enemy:c.enemy})} // el fuego corre por el chorro
      if(Math.random()<dt*9){const a=Math.random()*7,r=Math.sqrt(Math.random())*c.r;g.fx.push({k:'fire',x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r,vx:R(-20,20),vy:R(-70,-25),t:.38})}
    }else if(c.mecha>0){
      c.mecha-=dt;if(c.mecha<=0){c.fuego=AJUSTES.naftaFuego*R(.85,1.1);c.prop=0;sonar('prender',90,.3,'sawtooth',.04,.5)}
    }else{
      c.t-=dt;if(c.t<=0){g.charcos.splice(g.charcos.indexOf(c),1);continue}
      if(quemados.some(z=>Math.hypot(z.x-c.x,z.y-c.y)<c.r+z.r*.5))prender(c); // un zombie en llamas también lo prende
    }
  }
  if(!ardiendo.length)return;
  for(const z of blancos({vuelan:false})){
    if(ardiendo.some(c=>Math.hypot(c.x-z.x,c.y-z.y)<c.r+z.r*.6))herir(z,AJUSTES.naftaDanio*dt,{tag:'fuego',continuo:true,arde:1.5});
  }
  cadaUno(p=>{if(!(p.jet>0)&&ardiendo.some(c=>c.enemy&&Math.hypot(c.x-p.x,c.y-p.y)<c.r+p.r*.5))damagePlayer(14*dt)}); // solo te quema el que prendió un zombie
}

/* ---------- rayo congelador ---------- */
function chorroHielo(dt){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang),L=rayLen(AJUSTES.congeladorAlcance,6);
  g.hielo={x0:p.x+c*24,y0:p.y+s*24,x1:p.x+c*L,y1:p.y+s*L,t:.06};
  for(const z of blancos({x0:p.x,y0:p.y,x1:p.x+c*(L+8),y1:p.y+s*(L+8),ancho:6,agarrados:true}))herir(z,AJUSTES.congeladorDanio*dt,{tag:'hielo',continuo:true,enfria:dt*AJUSTES.congeladorRapidez});
  if(Math.random()<dt*20)decal('escarcha',g.hielo.x1+R(-10,10),g.hielo.y1+R(-10,10),R(8,16),5);
  suenaChorro('congelador',dt,R(1500,1900),.08,'sine',.02,.7);spendUse(g.sel,dt);
}
// Lo enfría de a poco: primero va más lento y al llegar a 1 queda hecho un cubito. Los jefes solo se frenan.
function enfriar(z,n){
  if(z.parte)return;
  z.burn=0;z.frioT=1.2;
  z.frio=Math.min(z.boss?.7:1,(z.frio||0)+n*(z.d.enfria||1)*Math.min(1.3,15/z.r));
  if(z.frio>=1&&!(z.hielo>0)){
    z.hielo=AJUSTES.hieloSegundos;cortarAtaque(z);
    g.fx.push({k:'poof',x:z.x,y:z.y,t:.4,c:'#bfefff'});g.fx.push({k:'txt',x:z.x,y:z.y-28,t:.9,s:'¡congelado!',c:'#bfefff'});sonar('congelado',1800,.2,'triangle',.04,.5);
  }
}
// Cuánto de su velocidad le queda por el frío y la espuma
function lentitud(z){return Math.max(z.boss?.5:.2,(1-.65*(z.frio||0))*(z.lento>0?.45:1))}
const inmovil=z=>z.hielo>0||z.aturde>0||z.red>0; // congelado, mareado o atrapado en una red: no camina ni pega
// Descuenta frío, hielo, espuma, mareo y red. Devuelve true si el zombie no puede hacer nada
function updateFrio(z,dt){
  if(z.lento>0)z.lento-=dt;
  if(z.hielo>0){
    z.hielo-=dt;if(z.burn>0)z.hielo=0; // el fuego lo derrite
    if(z.hielo<=0){z.hielo=0;z.frio=.5;z.frioT=.3}
  }else if(z.frio>0){z.frioT-=dt;if(z.burn>0)z.frio=0;else if(z.frioT<=0)z.frio=Math.max(0,z.frio-dt*.6)}
  if(z.aturde>0)z.aturde-=dt;
  if(z.red>0){z.red-=dt;if(z.red<=0)g.fx.push({k:'txt',x:z.x,y:z.y-z.r-14,t:.8,s:'¡se soltó!',c:'#e8dcc0'})}
  if(!inmovil(z))return false;
  z.x+=z.kx*dt;z.y+=z.ky*dt;const f=Math.pow(z.hielo>0?.15:.02,dt);z.kx*=f;z.ky*=f;z.fly=Math.max(0,z.fly-dt); // el cubito patina si lo empujás
  return true;
}

/* ---------- boomerang ---------- */
function tirarBoomerang(){
  const p=g.p,sp=660,d=clamp(Math.hypot(g.mx-p.x,g.my-p.y),160,440),T=d/sp,slot=g.sel;
  const q=tirarObjeto('boomerang',sp,0,1e9,{fase:'va',t:T,curva:.9/T,slot,hit:new Set(),vuelve:Math.random()>=AJUSTES.boomerangPierde,dueno:p});
  const a=p.ang-.45;q.vx=Math.cos(a)*sp;q.vy=Math.sin(a)*sp; // sale abierto y dobla, así pasa por donde apuntaste
  consume(slot);
}
function moverBoomerang(q,wall,sx,sy,dt){
  const p=q.dueno,sp=Math.hypot(q.vx,q.vy),fuera=()=>g.proj.splice(g.proj.indexOf(q),1);
  q.rot+=dt*10;q.t-=dt;
  q.snd=(q.snd||0)-dt;if(q.snd<=0){q.snd=.16;sonar('boomerang',420,.07,'triangle',.025,.6)}
  let a=Math.atan2(q.vy,q.vx);
  if(q.fase==='va'){
    a+=q.curva*dt;
    if(wall||q.t<=0){
      if(wall){q.x-=sx;q.y-=sy}
      q.hit.clear();
      if(q.vuelve){q.fase='vuelve';q.t=3;q.lleva=0;if(wall)a+=Math.PI}
      else{q.fase='sefue';q.t=.9;if(wall)q.t=0}
    }
  }else if(q.fase==='sefue'){ // esta vez no vuelve
    if(wall||q.t<=0){fuera();g.fx.push({k:'poof',x:q.x-sx,y:q.y-sy,t:.4,c:'#e0a050'});if(!p.esClon)say('¡Uy! El boomerang no volvió');sonar('gastado',180,.2,'square',.05,.5);return}
  }else{ // vuelve por arriba de las paredes, doblando cada vez más cerrado
    q.lleva+=dt;a=girar(a,Math.atan2(p.y-q.y,p.x-q.x),(4+9*q.lleva)*dt);
    if(Math.hypot(p.x-q.x,p.y-q.y)<p.r+22){fuera();atraparBoomerang(q);return}
    if(q.t<=0){fuera();g.fx.push({k:'poof',x:q.x,y:q.y,t:.4,c:'#e0a050'});if(!p.esClon)say('No llegaste a atrapar el boomerang');return}
  }
  q.vx=Math.cos(a)*sp;q.vy=Math.sin(a)*sp;
  for(const z of blancos({x:q.x,y:q.y,r:15,agarrados:true}))if(!q.hit.has(z)){q.hit.add(z);herir(z,AJUSTES.boomerangDanio,{kx:q.vx*.35,ky:q.vy*.35})}
}
function atraparBoomerang(q){con(q.dueno,()=>guardarBoomerang(q))}
function guardarBoomerang(q){
  const c=q.dueno;
  if(c.esClon){ // el del clon vuelve al clon (si ya no está, queda la caja)
    if(g.clones.includes(c)&&c.bar.includes(null))darleAlClon(c,'boomerang');
    else{const b=newBox({x:c.x,y:c.y},{item:'boomerang'});pushOut(b,18);g.boxes.push(b)}
    return;
  }
  const slot=g.bar[q.slot]?g.bar.indexOf(null):q.slot;
  if(slot<0){const b=newBox({x:g.p.x,y:g.p.y},{item:'boomerang'});pushOut(b,18);g.boxes.push(b);say('Volvió el boomerang, pero tenés la barra llena');return}
  g.bar[slot]='boomerang';g.uses[slot]=1;g.dirty=true;
  g.fx.push({k:'txt',x:g.p.x,y:g.p.y-24,t:.7,s:'¡lo atrapaste!',c:'#ffd9a0'});sonar('boomerang_atrapa',600,.08,'triangle',.05,1.5);
}

/* ---------- guitarra eléctrica ---------- */
function guitarrazo(){
  const p=g.p;
  p.cd=.5;p.swing=.2;g.fx.push({k:'slash',x:p.x,y:p.y,a:p.ang,t:.18});
  melee(74,2.2,AJUSTES.guitarraDanio,520);g.shake=Math.max(g.shake,.1);
  sonar('guitarra',[220,196,175,165][(g.acorde=(g.acorde||0)+1)%4],.45,'sawtooth',.06);notas(p.x+Math.cos(p.ang)*45,p.y+Math.sin(p.ang)*45);
  spendUse(g.sel);
}
function notas(x,y){for(let i=0;i<3;i++)g.fx.push({k:'txt',x:x+R(-28,28),y:y+R(-18,18),t:R(.5,.9),s:'♪♫♬'[i],c:['#ff7ad9','#5ce1e6','#ffe066'][i]})}

/* ---------- gancho de escalada ---------- */
// estados: va (sale volando) → vuelve (vacío) | trae (un zombie o una caja) | sube (vos vas hasta el obstáculo)
function tirarGancho(){
  const p=g.p;if(g.gancho)return;
  const c=Math.cos(p.ang),s=Math.sin(p.ang);
  g.gancho={x:p.x,y:p.y,ux:c,uy:s,go:0,estado:'va',alto:hitsObs(p.x,p.y,2),hit:new Set()};
  p.cd=.3;sonar('gancho',500,.15,'square',.04,2);spendUse(g.sel);
}
function updateGancho(dt){
  const k=g.gancho,p=g.p;if(!k)return;
  if(k.estado==='va'){
    const n=Math.ceil(1300*dt/8),paso=1300*dt/n; // de a pasitos, para no saltearse nada
    for(let i=0;i<n;i++){
      k.x+=k.ux*paso;k.y+=k.uy*paso;k.go+=paso;
      if(k.alto&&!hitsObs(k.x,k.y,2))k.alto=false;
      const b=g.boxes.find(b=>!b.fall&&!b.held&&Math.hypot(b.x-k.x,b.y-k.y)<24);
      if(b){k.estado='trae';k.o=b;k.t=1.6;sonar('mina',300,.08,'square',.04,.7);return}
      const z=blancos({x:k.x,y:k.y,r:7}).find(z=>!k.hit.has(z));
      if(z){
        k.hit.add(z);
        if(z.t==='comun'){herir(z,9999,{tag:'golpe',kx:k.ux*300,ky:k.uy*300});continue} // a los comunes los atraviesa
        herir(z,AJUSTES.ganchoDanio,{tag:'golpe'});
        if(!g.zs.includes(z))continue;
        if(pesado(z)||z.parte){say('¡Es demasiado pesado para traerlo!');k.estado='vuelve';return}
        cortarAtaque(z);z.held=true;k.estado='trae';k.o=z;k.t=1.6;return;
      }
      if((!k.alto&&hitsObs(k.x,k.y,1))||k.x<0||k.y<0||k.x>W||k.y>H){
        k.x-=k.ux*paso;k.y-=k.uy*paso;
        k.estado=p.aterriza?'vuelve':'sube';k.t=1.2;sonar('atropello',400,.08,'square',.05,.6);splat(k.x,k.y,'#c9ced3',4);return;
      }
      if(k.go>=AJUSTES.ganchoAlcance){k.estado='vuelve';return}
    }
  }else if(k.estado==='vuelve'){
    const dx=p.x-k.x,dy=p.y-k.y,d=Math.hypot(dx,dy),st=1700*dt;
    if(d<=st+p.r)g.gancho=null;else{k.x+=dx/d*st;k.y+=dy/d*st}
  }else if(k.estado==='trae'){
    const o=k.o,z=o.d?o:null;k.t-=dt;
    if(z?!g.zs.includes(z):!g.boxes.includes(o)||o.held){if(z)z.held=false;k.estado='vuelve';return}
    const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy),falta=d-(p.r+(z?z.r:18)+8),st=Math.min(Math.max(0,falta),750*dt);
    if(d>0){o.x+=dx/d*st;o.y+=dy/d*st}pushOut(o,z?z.r:18);k.x=o.x;k.y=o.y;
    if(falta<=st+1||k.t<=0){if(z){z.held=false;z.kx=z.ky=0;z.aturde=AJUSTES.ganchoMareo}else o.vx=o.vy=0;g.gancho=null}
  }else if(k.estado==='sube'){ // el movimiento reemplaza a caminar (movePlayer no hace nada mientras tanto)
    k.t-=dt;if(p.aterriza){g.gancho=null;return}
    const dx=k.x-p.x,dy=k.y-p.y,d=Math.hypot(dx,dy),st=Math.min(d,900*dt),ox=p.x,oy=p.y;
    if(d>0){p.x+=dx/d*st;p.y+=dy/d*st}
    if(!(p.jet>0))pushOut(p,p.r);p.mov=true;
    if(d<p.r+8||k.t<=0||Math.hypot(p.x-ox,p.y-oy)<st*.2)g.gancho=null;
  }
}

/* ---------- shurikens místicos ---------- */
// Giran alrededor tuyo mientras los tengas en la barra. Solo adornan: lastiman cuando los tirás.
function totalShurikens(){let n=0;for(let i=0;i<10;i++)if(g.bar[i]==='shuriken')n+=Math.ceil(g.uses[i]);return Math.min(12,n)}
function posShuriken(i,n){const a=(g.orbita||0)+i/n*Math.PI*2;return{x:g.p.x+Math.cos(a)*38,y:g.p.y+Math.sin(a)*38}}
function lanzarShuriken(desvio=0){
  const p=g.p,n=totalShurikens();
  // sale el que está más cerca de hacia donde apuntás
  let o={x:p.x,y:p.y},bd=1e9;
  for(let i=0;i<n;i++){const s=posShuriken(i,n),d=Math.hypot(s.x-p.x-Math.cos(p.ang)*38,s.y-p.y-Math.sin(p.ang)*38);if(d<bd){bd=d;o=s}}
  if(!lineFree(p.x,p.y,o.x,o.y)||hitsObs(o.x,o.y,7))o={x:p.x,y:p.y};
  const lejos=Math.hypot(g.mx-p.x,g.my-p.y)>70,a=(lejos?Math.atan2(g.my-o.y,g.mx-o.x):p.ang)+desvio;
  g.proj.push({k:'shuriken',x:o.x,y:o.y,vx:Math.cos(a)*780,vy:Math.sin(a)*780,go:0,max:950,rot:0,hit:new Set(),alto:hitsObs(p.x,p.y,2)});
  sonar('shuriken',1200,.1,'triangle',.04,1.6);spendUse(g.sel);
}
function moverShuriken(q,wall,sx,sy,dt){
  // místico: dobla un poquito hacia el zombie que tenga adelante
  let m=null,md=280;const a=Math.atan2(q.vy,q.vx);
  for(const z of blancos({x:q.x,y:q.y,r:md,agarrados:true})){
    if(q.hit.has(z))continue;
    const d=Math.hypot(z.x-q.x,z.y-q.y),b=Math.atan2(z.y-q.y,z.x-q.x)-a;
    if(d<z.r+11){q.hit.add(z);herir(z,AJUSTES.shurikenDanio,{kx:q.vx*.2,ky:q.vy*.2});splat(q.x,q.y,'#c9a0ff',4);break}
    if(d<md&&Math.abs(Math.atan2(Math.sin(b),Math.cos(b)))<.8){md=d;m=z}
  }
  if(m){const n=girar(a,Math.atan2(m.y-q.y,m.x-q.x),4.5*dt),v=Math.hypot(q.vx,q.vy);q.vx=Math.cos(n)*v;q.vy=Math.sin(n)*v}
  if(wall||q.go>=q.max||q.hit.size>=AJUSTES.shurikenAtraviesa){g.proj.splice(g.proj.indexOf(q),1);g.fx.push({k:'poof',x:q.x-sx,y:q.y-sy,t:.25,c:'#c9a0ff'})}
}

/* ---------- matafuegos ---------- */
// Apaga fuegos cerca de (x,y): los charcos prendidos se apagan; a los fuegos de los cohetes los achica 'fuerza'
function apagar(x,y,r,fuerza){
  let algo=false;
  for(const c of [...g.charcos])if((c.fuego>0||c.mecha>0)&&Math.hypot(c.x-x,c.y-y)<r+c.r){g.charcos.splice(g.charcos.indexOf(c),1);algo=true;g.fx.push({k:'smoke',x:c.x,y:c.y,r:12,t:.8,m:.8})}
  for(const f of [...g.fuegos])if(Math.hypot(f.x-x,f.y-y)<r+f.r){f.r-=fuerza;algo=true;if(f.r<18){g.fuegos.splice(g.fuegos.indexOf(f),1);g.fx.push({k:'smoke',x:f.x,y:f.y,r:20,t:1,m:1})}}
  return algo;
}
function espuma(x,y,a,n){for(let i=0;i<n;i++){const b=a+R(-.26,.26),v=R(360,560);g.fx.push({k:'espuma',x:x+Math.cos(a)*22,y:y+Math.sin(a)*22,vx:Math.cos(b)*v,vy:Math.sin(b)*v,t:.5})}}
function chorroEspuma(dt){
  const p=g.p,c=Math.cos(p.ang),s=Math.sin(p.ang);
  espuma(p.x,p.y,p.ang,2);
  chorroAlPiso('espuma',p,p.ang,[45,105,165],20,.2,{fuerza:110*dt});
  for(const z of blancos({x:p.x,y:p.y,ang:p.ang,abre:.42,largo:195,cerca:p.r+4,pared:true,agarrados:true})){z.kx+=c*220*dt;z.ky+=s*220*dt;herir(z,AJUSTES.matafuegosDanio*dt,{tag:'espuma',continuo:true,frena:2.5})}
  suenaChorro('matafuegos',dt,R(2000,3000),.08,'sawtooth',.012,.8);spendUse(g.sel,dt);
}
// Tirado: golpazo y nube de espuma que apaga todo y frena a los que estén cerca
function reventarMatafuegos(x,y){
  const rad=AJUSTES.matafuegosNube;
  for(let i=0;i<34;i++){const a=Math.random()*7,v=R(60,420);g.fx.push({k:'espuma',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:R(.5,1.1)})}
  tocarPiso('espuma',x,y,rad,{fuerza:999});g.shake=Math.max(g.shake,.2);
  for(const z of blancos({x,y,r:rad,agarrados:true})){const dx=z.x-x,dy=z.y-y,d=Math.hypot(dx,dy);herir(z,0,{tag:'espuma',continuo:true,frena:4});herir(z,25,{kx:dx/(d||1)*260,ky:dy/(d||1)*260})}
  sonar('matafuegos_golpe',90,.25,'square',.07,.5);sonar('chorro_nube',2500,.4,'sawtooth',.02,.3);
}

/* ---------- Trapezoedro Resplandeciente ---------- */
// Se abre y larga tentáculos: cada uno agarra a uno, lo arrastra hasta la boca y se lo traga. Primero van por los zombies y,
// si queda un tentáculo libre, por los jugadores. enemy = lo tiró un zombie: solo busca jugadores. manso = el de tu clon: a vos no te agarra.
// brazos: {o = a quién, va = de 0 a 1 mientras el tentáculo sale a buscarlo, tiene = ya lo agarró}
function ponerTrapezo(x,y,o={}){
  const pos=hitsObs(x,y,16)?lugarLibreCerca(x,y,16):{x,y};
  g.trapezos.push({x:pos.x,y:pos.y,t:AJUSTES.trapezoAbre+AJUSTES.trapezoSegundos,brazos:[],...o});
  sonar('mina',300,.08,'square',.04,.7);
  say(o.enemy?'¡Un zombie abrió un Trapezoedro! ¡Alejate de los tentáculos!':'Se está abriendo… ¡alejate, que a vos también te agarra!');
}
const abierto=t=>t.t<=AJUSTES.trapezoSegundos;
const loAgarro=o=>g.trapezos.some(t=>t.brazos.some(b=>b.o===o))||g.zs.some(z=>z.presa?.o===o); // un tentáculo o un cofre
const seDejaAgarrar=p=>!(p.jet>0)&&!p.aterriza&&!(p.inv>0); // volando no llega
// Lleva a o hacia (x,y) hasta que quede a 'hueco' del borde; devuelve true cuando ya está en la boca
function arrastrar(o,x,y,hueco,vel,dt){
  const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy)||1,falta=d-o.r-hueco,st=Math.min(Math.max(0,falta),vel*dt);
  o.x+=dx/d*st;o.y+=dy/d*st;pushOut(o,o.r);return falta<10;
}
// Mastica a un zombie que está en la boca (x,y). Del que se traga no queda nada para el Necronomicón.
function tragar(z,dano,x,y,color,clave){
  z.sinCuerpo=true;herir(z,dano,{continuo:true});z.sinCuerpo=false;if(g.zs.includes(z))return;
  g.fx.push({k:'txt',x,y:y-34,t:.8,s:'¡glup!',c:'#c9a0ff'});splat(x,y,color,8);sonar(clave,120,.18,'sine',.07,.4);
}
function sueltaBrazo(b){if(b.tiene&&b.o.d&&!pesado(b.o)){b.o.held=false;b.o.kx=b.o.ky=0;b.o.aturde=.5}}
function cerrarTrapezo(t){
  t.brazos.forEach(sueltaBrazo);g.trapezos.splice(g.trapezos.indexOf(t),1);
  g.fx.push({k:'poof',x:t.x,y:t.y,t:.4,c:'#8e5bd6'});splat(t.x,t.y,'#2a1040',14);sonar('trapezoedro_cierra',200,.3,'sawtooth',.05,.3);
}
// Fuego o un rayo en (x,y): si toca a un Trapezoedro abierto, lo cierra
function encandilar(x,y,r){
  for(const t of [...g.trapezos])if(abierto(t)&&Math.hypot(t.x-x,t.y-y)<r+14){g.fx.push({k:'txt',x:t.x,y:t.y-30,t:1,s:'¡la luz!',c:'#ffe066'});cerrarTrapezo(t)}
}
// ¿El tentáculo sigue con el que buscaba? Se suelta si murió, cambió de bando, se fue lejos o empezó a volar
function sigueAgarrado(t,b){
  const o=b.o,lejos=Math.hypot(o.x-t.x,o.y-t.y)>AJUSTES.trapezoAlcance+30+(o.d?o.r:0);
  if(!o.d)return !lejos&&activos().includes(o)&&seDejaAgarrar(o);
  if(!g.zs.includes(o)||o.aliado>0||o.bajo)return false;
  return pesado(o)?!lejos:b.tiene||!(lejos||o.held); // held sin tenerlo: lo agarró otra cosa antes
}
function proximoParaAgarrar(t){
  const A=AJUSTES.trapezoAlcance,sirve=o=>!loAgarro(o)&&lineFree(t.x,t.y,o.x,o.y);
  const z=t.enemy?null:masCercano(blancos({x:t.x,y:t.y,r:A,vuelan:false,brazos:false}).filter(sirve),t.x,t.y);
  return z||(t.manso?null:masCercano(activos().filter(p=>seDejaAgarrar(p)&&sirve(p)),t.x,t.y,A));
}
function updateTrapezos(dt){
  for(const t of [...g.trapezos]){
    const antes=abierto(t);t.t-=dt;if(!abierto(t))continue;
    if(!antes){sonar('trapezoedro_abre',70,1,'sawtooth',.07,.6);g.shake=Math.max(g.shake,.2);splat(t.x,t.y,'#2a1040',12)}
    if(t.t<=0){cerrarTrapezo(t);continue}
    t.brazos=t.brazos.filter(b=>sigueAgarrado(t,b)||sueltaBrazo(b));
    t.cd=(t.cd||0)-dt;
    if(t.cd<=0&&t.brazos.length<AJUSTES.trapezoBrazos){const o=proximoParaAgarrar(t);if(o){t.brazos.push({o,va:0,tiene:false});t.cd=.12}}
    for(const b of t.brazos){
      const o=b.o,z=o.d?o:null;
      if(!b.tiene){
        b.va=Math.min(1,b.va+dt*5);if(b.va<1)continue;
        b.tiene=true;sonar('trapezoedro_agarra',180,.12,'sawtooth',.04,.5);
        if(z&&!pesado(z)){cortarAtaque(z);z.held=true}
        else if(!z)con(o,()=>say('¡Te agarró un tentáculo! ¡Caminá para el otro lado!'));
      }
      if(z&&pesado(z)){herir(z,AJUSTES.trapezoJefe*dt,{continuo:true});z.lento=Math.max(z.lento||0,.2);continue} // muy grande para la boca: lo frena y lo aprieta
      if(!arrastrar(o,t.x,t.y,z?16:12,z?AJUSTES.trapezoTira:AJUSTES.trapezoTeTira,dt))continue;
      if(z)tragar(z,AJUSTES.trapezoTraga*dt,t.x,t.y,'#2a1040','trapezoedro_traga');else con(o,()=>damagePlayer(AJUSTES.trapezoTeDuele*dt));
    }
  }
}

/* ---------- Necronomicón ---------- */
// tumbas: dónde cayó cada zombie eliminado hace poco {tipo, x, y, t = segundos que le quedan para poder levantarlo}
function recordar(z){
  if(z.boss||z.parte||z.d.inerte||z.sinCuerpo)return;
  g.tumbas.push({tipo:z.t,x:z.x,y:z.y,t:AJUSTES.necroRecuerda});if(g.tumbas.length>40)g.tumbas.shift();
}
function tumbasCerca(o,n=AJUSTES.necroCuantos){ // las que se levantarían si el libro lo lee 'o': las más cercanas
  const d=t=>Math.hypot(t.x-o.x,t.y-o.y);return g.tumbas.filter(t=>d(t)<AJUSTES.necroAlcance).sort((a,b)=>d(a)-d(b)).slice(0,n);
}
function levantar(t,extra){
  g.tumbas.splice(g.tumbas.indexOf(t),1);
  g.zs.push(makeZombie(t.tipo,{x:t.x,y:t.y},{aturde:.7,...extra})); // sale del piso medio mareado: da tiempo a correrse
  decal('tierra',t.x,t.y,26,20);splat(t.x,t.y,'#7a5534',8);g.fx.push({k:'poof',x:t.x,y:t.y,t:.4,c:'#7dff5a'});
}
function leerNecronomicon(){
  const L=tumbasCerca(g.p);g.p.cd=.4;
  if(!L.length){say('No hay a quién levantar: primero eliminá zombies cerca');return}
  for(const t of L)levantar(t,{aliado:AJUSTES.necroSegundos,revivido:true});
  consume();g.shake=Math.max(g.shake,.2);sonar('necronomicon',90,.8,'sawtooth',.06,2);
  say(L.length>1?`¡Se levantaron ${L.length}! Pelean de tu lado un rato`:'¡Se levantó uno! Pelea de tu lado un rato');
}
// Al que levantaste se le acabó el tiempo
function desarmar(z){g.zs.splice(g.zs.indexOf(z),1);splat(z.x,z.y,'#d8e0b8',14);g.fx.push({k:'txt',x:z.x,y:z.y-24,t:1,s:'¡se desarmó!',c:'#b6ff9a'})}
function updateTumbas(dt){for(const t of [...g.tumbas]){t.t-=dt;if(t.t<=0)g.tumbas.splice(g.tumbas.indexOf(t),1)}}

/* ---------- lo que comparten ---------- */
// Clic y F para estas armas. Devuelven true si el objeto era uno de estos.
function usarEspecial(it){
  if(CHORROS[it])return true; // se manejan en updateArmas() mientras mantenés el clic
  if(it==='cebo'){g.p.cd=.35;ponerCebo(g.p.x,g.p.y);consume();return true}
  if(it==='trapezoedro'){g.p.cd=.35;ponerTrapezo(g.p.x,g.p.y,g.p.esClon?{manso:true}:{});consume();return true}
  if(it==='necronomicon'){leerNecronomicon();return true}
  if(it==='boomerang'){tirarBoomerang();return true}
  if(it==='guitarra'){guitarrazo();return true}
  if(it==='gancho'){tirarGancho();return true}
  if(it==='shuriken'){g.p.cd=.22;lanzarShuriken();return true}
  if(HERRAMIENTAS[it]){HERRAMIENTAS[it]();return true} // herramientas.js
  return false;
}
function lanzarEspecial(it){
  if(it==='boomerang'||it==='gancho'||it==='necronomicon'||it==='red'||it==='fragmentacion'){usarEspecial(it);return true}
  if(it==='cebo'){tirarObjeto('cebo',620,40,420);consume();return true}
  if(it==='trapezoedro'){tirarObjeto(it,620,40,420,g.p.esClon?{manso:true}:{});consume();return true}
  if(it==='bidon'){tirarObjeto('bidon',620,40,420,{carga:g.uses[g.sel]/ITEMS.bidon.usos});consume();return true}
  if(it==='matafuegos'){tirarObjeto('matafuegos',760,80,560);consume();return true}
  if(it==='shuriken'){g.p.cd=.35;const n=Math.ceil(g.uses[g.sel]);for(let i=0;i<n;i++)lanzarShuriken((i-(n-1)/2)*.22);return true} // todos juntos en abanico
  return false;
}
// Mueve los proyectiles de estas armas; devuelve true si se encargó
function moverEspecial(q,wall,sx,sy,dt){
  if(q.k==='boomerang'&&q.fase){moverBoomerang(q,wall,sx,sy,dt);return true}
  if(q.k==='shuriken'){moverShuriken(q,wall,sx,sy,dt);return true}
  if(q.k==='red'||q.k==='dardo'){moverHerramienta(q,wall,sx,sy);return true}
  if(!['cebo','bidon','matafuegos','trapezoedro'].includes(q.k))return false;
  const z=q.k==='cebo'||q.k==='trapezoedro'?null:blancos({x:q.x,y:q.y,r:12,agarrados:true})[0];
  if(!wall&&!z&&q.go<q.max)return true;
  g.proj.splice(g.proj.indexOf(q),1);
  const x=wall?q.x-sx:q.x,y=wall?q.y-sy:q.y;
  if(z)herir(z,q.k==='bidon'?20:AJUSTES.matafuegosGolpe,{kx:q.vx*.5,ky:q.vy*.5});
  if(q.k==='cebo')ponerCebo(x,y);else if(q.k==='trapezoedro')ponerTrapezo(x,y,q.manso?{manso:true}:{});else if(q.k==='bidon')reventarBidon(x,y,q.carga);else reventarMatafuegos(x,y);
  return true;
}
function updateEspeciales(dt){
  g.orbita=(g.orbita||0)+dt*3.2;
  if(g.chorro){g.chorro.t-=dt;if(g.chorro.t<=0)g.chorro=null}
  cadaUno(p=>{if(p.hielo){p.hielo.t-=dt;if(p.hielo.t<=0)p.hielo=null}});
  updateCebos(dt);updateTrapezos(dt);updateTumbas(dt);updateCharcos(dt);cadaUno(()=>updateGancho(dt));
}

/* ---------- los zombies que roban estas armas ---------- */
// ¿El jugador está dentro del cono que larga este zombie hacia z.aa? abre = radianes para cada lado
function enConoZ(z,p,alcance,abre){
  let da=Math.atan2(p.y-z.y,p.x-z.x)-z.aa;da=Math.atan2(Math.sin(da),Math.cos(da));
  return Math.hypot(p.x-z.x,p.y-z.y)<alcance+p.r&&Math.abs(da)<abre;
}
Object.assign(USOS_ZOMBIE,{cebo:1,bidon:3,congelador:4,boomerang:4,guitarra:10,gancho:3,shuriken:3,matafuegos:4,trapezoedro:1,necronomicon:1});
Object.assign(ARMAS_ZOMBIE,{
  cebo(z){return ARMAS_ZOMBIE.zanahoria(z)}, // ¡mmm, cerebro!
  bidon(z,dt,d){ // derrama combustible cerca tuyo y al final lo prende
    if(!(z.derrama>0)&&d<260&&z.cd<=0){z.derrama=.001;say('¡Un zombie está derramando combustible! ¡Alejate del charco!')}
    if(z.derrama>0){
      z.derrama+=dt;derramar(z.x+Math.cos(z.ang)*z.r,z.y+Math.sin(z.ang)*z.r,20,30*dt);z.nx=z.x;z.ny=z.y;
      gastarZ(z,dt);if(!z.item){z.derrama=0;tocarPiso('fuego',z.nx,z.ny,z.r+20,{enemy:true});z.huye=1.5}
      return{speedMul:1.2};
    }
    return null;
  },
  congelador(z,dt,d,p,ve){ // rayo de hielo: te frena
    if(z.helada>0){
      z.helada-=dt;z.aa=girar(z.aa,Math.atan2(p.y-z.y,p.x-z.x),1.2*dt);
      const L=rayoZ(z,z.aa,420),c=Math.cos(z.aa),s=Math.sin(z.aa);
      z.rayoFrio={x0:z.x+c*z.r,y0:z.y+s*z.r,x1:z.x+c*L,y1:z.y+s*L,f:frame};
      cadaUno(p=>{if(jugadorEnRayo(z,z.aa,L)){damagePlayer(8*dt);p.lento=1.5}});
      z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.1;snd(R(1500,1900),.08,'sine',.02,.7)}
      if(z.helada<=0)z.cd=2;gastarZ(z,dt);return{stop:true,ang:z.aa};
    }
    if(ve&&d<400&&z.cd<=0){z.helada=1.5;z.aa=Math.atan2(p.y-z.y,p.x-z.x)+R(-.4,.4);return{stop:true}}
    return null;
  },
  boomerang(z,dt,d,p,ve){ // va y vuelve: ¡ojo a la vuelta!
    if(ve&&d<420&&z.cd<=0){const q=enemyShot(z,'boomerang',480,12,'#e0a050',11,.05,d+70);q.vuelve=z;q.gira=true;sonar('lanzar',500,.08,'triangle',.05,.6);z.cd=2.6;gastarZ(z)}
    return null;
  },
  guitarra(z,dt,d,p){ // solo de guitarra en tu cabeza
    if(d<z.r+p.r+46&&z.cd<=0){
      const a=Math.atan2(p.y-z.y,p.x-z.x);g.fx.push({k:'slash',x:z.x,y:z.y,a,t:.18});sonar('guitarra',196,.45,'sawtooth',.06);notas(z.x+Math.cos(a)*30,z.y+Math.sin(a)*30);
      damagePlayer(12);knockPlayer(z.x,z.y,80);z.cd=1.1;gastarZ(z);
    }
    return{speedMul:1.15};
  },
  gancho(z,dt,d,p,ve){ // te engancha y te trae
    if(z.gancho>0){
      z.gancho-=dt;
      if(d>z.r+p.r+6){const a=Math.atan2(z.y-p.y,z.x-p.x);p.x+=Math.cos(a)*480*dt;p.y+=Math.sin(a)*480*dt;pushOut(p,p.r)}
      if(z.gancho<=0){z.cd=3.5;gastarZ(z)}
      return{stop:true};
    }
    if(ve&&d<400&&d>90&&z.cd<=0){z.gancho=.6;damagePlayer(6);sonar('gancho',500,.15,'square',.04,2);return{stop:true}}
    return null;
  },
  shuriken(z,dt,d,p,ve){
    if(ve&&d<520&&z.cd<=0){enemyShot(z,'shuriken',560,10,'#c9a0ff',9,.05,700).gira=true;sonar('shuriken',1200,.1,'triangle',.04,1.6);z.cd=.8;gastarZ(z)}
    return ve&&d<260?{stop:true}:null;
  },
  trapezoedro(z,dt,d,p,ve){ // te lo deja cerca: los tentáculos te buscan a vos
    if(ve&&d<450&&z.cd<=0){const a=Math.atan2(z.y-p.y,z.x-p.x),l=Math.min(d,120);ponerTrapezo(p.x+Math.cos(a)*l,p.y+Math.sin(a)*l,{enemy:true});z.cd=3;gastarZ(z)}
    return null;
  },
  necronomicon(z,dt,d){ // levanta a los que eliminaste, pero en contra tuyo
    if(z.cd>0||d>650)return null;
    const L=tumbasCerca(z,3);if(!L.length)return null;
    for(const t of L)levantar(t);
    say('¡Un zombie leyó el Necronomicón! ¡Se levantan los que habías eliminado!');sonar('necronomicon',90,.8,'sawtooth',.06,2);z.cd=3;gastarZ(z);return null;
  },
  matafuegos(z,dt,d,p,ve){ // te llena de espuma: vas más lento
    if(z.soplo>0){
      z.soplo-=dt;z.aa=girar(z.aa,Math.atan2(p.y-z.y,p.x-z.x),2*dt);
      cadaUno(p=>{if(enConoZ(z,p,180,.42)&&lineFree(z.x,z.y,p.x,p.y)){damagePlayer(7*dt);p.lento=1.5}});
      espuma(z.x,z.y,z.aa,2);tocarPiso('espuma',z.x+Math.cos(z.aa)*90,z.y+Math.sin(z.aa)*90,50,{fuerza:110*dt});
      z.snd=(z.snd||0)-dt;if(z.snd<=0){z.snd=.1;snd(R(2000,3000),.08,'sawtooth',.01,.8)}
      if(z.soplo<=0)z.cd=1.8;gastarZ(z,dt);return{speedMul:.5};
    }
    if(ve&&d<190&&z.cd<=0){z.soplo=1.3;z.aa=Math.atan2(p.y-z.y,p.x-z.x)}
    return null;
  }
});
