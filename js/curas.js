// Objetos para curarse con alguna vuelta: whisky (te nubla la vista y queda la botella), suero (tarda en pasar) y analgésicos (curan de a poco).
// También cuando los usa un zombie o tu clon. El botiquín y la comida simple están en armas.js.

// Le da vida a un jugador (sin pasarse de 100) y lo muestra
function sanar(j,vida){
  const n=Math.min(vida,100-j.hp);j.hp+=n;
  g.fx.push({k:'txt',x:j.x,y:j.y-24,t:.9,s:'+'+Math.round(n),c:'#7dff8a'},{k:'poof',x:j.x,y:j.y,t:.4,c:'#7dff8a'});
}
// Los "+" verdes de lo que cura de a poco (también la regeneración de la píldora extraña)
function masVerdes(p,dt){p.cruzT=(p.cruzT||0)-dt;if(p.cruzT<=0&&p.hp<100){p.cruzT=.7;g.fx.push({k:'txt',x:p.x+R(-14,14),y:p.y-16,t:.7,s:'+',c:'#7dff8a'})}}
const estaSano=p=>p.hp>=100&&(say('Ya tenés toda la vida'),true);

function usarCura(it){
  const p=g.p;
  if(it==='suero'){
    if(p.suero>0||estaSano(p))return true;
    p.suero=AJUSTES.sueroSegundos;p.sueroDe=g.sel;p.cd=p.suero+.1; // con las manos ocupadas no podés pegar ni tirar nada
    say('Poniéndote el suero... si cambiás de objeto se corta');sonar('suero',420,.3,'sine',.04,1.4);return true;
  }
  if(it==='analgesicos'){
    if(estaSano(p))return true;
    p.alivio=(p.alivio||0)+AJUSTES.analgesicosSegundos;p.cd=.3;consume();
    say('Los analgésicos empiezan a hacer efecto');sonar('analgesicos',520,.12,'triangle',.06,1.6);return true;
  }
  return false;
}
function updateCuras(dt){
  const p=g.p;
  p.borracho=Math.max(0,(p.borracho||0)-dt);
  if(p.alivio>0){
    if(p.hp>0)p.hp=Math.min(100,p.hp+AJUSTES.analgesicosVida/AJUSTES.analgesicosSegundos*Math.min(dt,p.alivio));
    p.alivio=Math.max(0,p.alivio-dt);masVerdes(p,dt);
  }
  if(p.suero>0){
    if(g.sel!==p.sueroDe||g.bar[p.sueroDe]!=='suero'){p.suero=0;p.cd=Math.min(p.cd,.15);say('Se cortó el suero (no lo gastaste)');return}
    p.suero=Math.max(0,p.suero-dt);
    if(!p.suero&&p.hp>0){consume(p.sueroDe);sanar(p,AJUSTES.sueroVida);sonar('curar',520,.2,'triangle',.06,1.8);say('¡Como nuevo!')}
  }
}
const cortarCuras=p=>{p.suero=p.alivio=p.borracho=0};
// La botella (vacía o llena) se hace pedazos donde pega
function romperBotella(q){splat(q.x,q.y,'#a8d8b0',9);if(q.k==='whisky')splat(q.x,q.y,'#d98a2b',7);sonar('botella',1300,.12,'triangle',.05,.4)}

/* ---------- la vista nublada del whisky ---------- */
// Un desenfoque que va y viene en la cámara del que tomó. Si comparten la cámara, a la mitad, así el otro puede seguir jugando.
function nublarCamaras(sc,dt){
  if(!sc.renderer.gl)return;
  for(const cam of [sc.cameras.main,sc.cam2]){
    if(!cam)continue;
    const L=sc.camUI?pantalla.vistas.find(v=>v.cam===cam)?.jugadores||[]:[g.p],b=Math.max(0,...L.map(j=>j.borracho||0));
    if(!b){if(cam.nublado){cam.filters.external.remove(cam.nublado);cam.nublado=null}continue}
    cam.nublado??=cam.filters.external.addBlur(1,2,2,0,0xffffff,4);
    const va=reduceMotion?.8:.8+Math.sin(performance.now()/1000*2.6)*.35,quiere=AJUSTES.whiskyNubla*va*Math.min(1,b/1.5)/(L.length>1?2:1);
    cam.nublado.strength+=(quiere-cam.nublado.strength)*Math.min(1,dt*5);
  }
}

/* ---------- el clon y los zombies ---------- */
// El suero y los analgésicos tu clon no los usa: te los deja cuando se va, como las demás cajas que junta
Object.assign(ARMAS_CLON,{suero:{d:0,quieto:220,noInicial:true},analgesicos:{d:0,quieto:220,noInicial:true},whisky:{d:480,quieto:200,F:true,noInicial:true},botella:{d:480,quieto:200,noInicial:true}});
Object.assign(USOS_ZOMBIE,{suero:1,analgesicos:1,whisky:1,botella:1});
Object.assign(ARMAS_ZOMBIE,{
  suero(z){return ARMAS_ZOMBIE.zanahoria(z)},
  analgesicos(z){return ARMAS_ZOMBIE.zanahoria(z)},
  whisky(z){ARMAS_ZOMBIE.zanahoria(z);z.item='botella';z.usos=1;z.cd=.8;return null}, // se lo toma y le queda la botella
  botella(z,dt,d,p,ve){ // te la tira
    if(ve&&d<440&&z.cd<=0){enemyShot(z,'botella',560,12,'#a8d8b0',8,.05,d+80).gira=true;sonar('lanzar',500,.08,'triangle',.05,.6);z.cd=1;gastarZ(z)}
    return null;
  }
});
