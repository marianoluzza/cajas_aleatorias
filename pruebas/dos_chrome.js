// Una partida en red de verdad: dos Chrome, la sala de servidor.js y WebRTC entre los dos. El invitado entra por la dirección de la
// LAN (si esta PC tiene red), como lo haría otra PC. La corre correr.js; los detalles finos de la red están en casos/red.js.
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
// Hace correr el juego sin dibujar: más liviano que dos Chrome dibujando por software
const ANDAR=`escena.game.loop.sleep();typeof menuQuieto==='undefined'||(menuQuieto=true);window.reloj??=setInterval(()=>escena.update(performance.now(),16),16);1`;
module.exports=async function dosChrome({abrir,anfitrion,invitado}){
  let t0=Date.now();const rs=[],anota=(k,ok,mas)=>{rs.push([k,{ok:!!ok,...mas,ms:Date.now()-t0}]);t0=Date.now()};
  const esperar=async(h,e,ms=8000)=>{const t=Date.now();let v;while(Date.now()-t<ms){v=await h.ev(e);if(v)return v;await dormir(60)}throw Error('no pasó: '+e+' · en pantalla: '+await h.ev("$('ovc').textContent.slice(0,300)"))};
  const listo="typeof g!=='undefined'&&!!g&&!!$('enred')",[A,B]=await Promise.all([abrir(anfitrion,listo),abrir(invitado,listo)]);
  try{
    for(const h of [A,B])await h.ev(ANDAR);
    await A.ev("$('enred').click();$('crear').click();1");const codigo=await esperar(A,"red.sala?.codigo");
    await B.ev(`$('enred').click();$('codigo').value='zzzz';$('entrar').requestSubmit();1`);await esperar(B,"$('ovc').textContent.includes('No hay ninguna sala')");
    anota('codigo_equivocado',true);
    // un pedido roto se descarta y no traba a los que vienen después
    await B.ev(`fetch('sala/${codigo}/entrar',{method:'POST',body:JSON.stringify({oferta:'basura'})}).then(r=>r.json()).then(d=>{window.roto=d.id;return 1})`);
    await esperar(B,`fetch('sala/${codigo}/respuesta?id='+roto).then(r=>r.status===404)`,6000);anota('pedido_roto',true);
    await B.ev(`$('codigo').value='${codigo.toLowerCase()}';$('entrar').requestSubmit();1`);
    await esperar(A,"red.canales.length===1&&!document.querySelector('[data-map]').disabled",20000);await esperar(B,"$('ovc').textContent.includes('Jugador 2 (vos)')");
    // un corte en el servidor de la sala: avisa, y al volver se le pasa
    await A.ev("window.pide=pedirSala;pedirSala=()=>Promise.reject(Error('corte'));1");await esperar(A,"$('ovc').textContent.includes('Se perdió la sala')",9000);await A.ev("pedirSala=pide;1");await esperar(A,"!$('ovc').textContent.includes('Se perdió la sala')",4000);
    anota('se_encuentran',true,{codigo,seguro:await B.ev('isSecureContext'),por:await B.ev('location.hostname')});

    await A.ev("document.querySelector('[data-map=barrio]').click();1");await esperar(B,"g.state==='play'&&g.p.n===1&&red.ent.size>0");
    // el invitado camina con el teclado y el anfitrión lo ve moverse
    const x0=await A.ev("g.p.inv=g.jugadores[1].inv=1e9;g.jugadores[1].x");await B.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));1");await dormir(600);await B.ev("dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}));1");await dormir(500);
    const pa=await A.ev("[g.jugadores[1].x,g.jugadores[1].y]"),pb=await B.ev("[g.p.x,g.p.y]");
    anota('el_invitado_camina',Math.hypot(pa[0]-pb[0],pa[1]-pb[1])<2,{pa,pb,x0});
    // al invitado se le frena la página con una tecla apretada: su jugador no sigue caminando solo
    await B.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));1");await dormir(300);await B.ev("clearInterval(reloj);window.reloj=null;1");await dormir(500);
    const y1=await A.ev("g.jugadores[1].y");await dormir(500);const y2=await A.ev("g.jugadores[1].y");await B.ev("dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));"+ANDAR);anota('frenado_se_queda_quieto',y1===y2&&y1<pa[1]-20,{y0:pa[1],y1,y2});
    // una oleada entera, matando a los que van saliendo: tiene que terminar igual en los dos
    await A.ev("g.between=.1;window.mata=setInterval(()=>{g.toSpawn=Math.min(g.toSpawn,4);if(g.wave&&g.between>.2)g.between=.2;for(const z of [...g.zs])herir(z,40)},60);1");
    await esperar(A,"g.wave>=2",25000);await A.ev("clearInterval(mata);g.between=1e9;g.toSpawn=0;for(const z of [...g.zs])g.zs.splice(0);1");await dormir(400);
    const cuenta="[g.wave,g.score,g.zs.length,...g.boxes.flatMap(b=>[b.x,b.y,b.item]),...g.jugadores.flatMap(j=>[j.hp,j.bar.join()])]",ra=await A.ev(cuenta),rb=await B.ev(cuenta);
    anota('termina_la_oleada_igual',ra.length===rb.length&&ra.every((v,i)=>v===rb[i]||Math.abs(v-rb[i])<1)&&ra[1]>0,{ra,rb});
    // pausa del invitado, y sigue
    await B.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}));1");await esperar(A,"g.paused&&$('ovc').textContent.includes('jugador 2')");await esperar(B,"g.paused");
    await B.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}));1");await esperar(A,"!g.paused");await esperar(B,"!g.paused");anota('pausa_y_sigue',true);
    // demora de ida y vuelta y cuántos estados llegan por segundo
    const n=await B.ev("window.llegan=0;{const f=red.canales[0].recibir;red.canales[0].recibir=m=>{if(m.t==='e')llegan++;f(m)}};new Promise(r=>setTimeout(()=>r(llegan),1500))");anota('llegan_seguido',n>=18,{porSegundo:Math.round(n/1.5)});
    // caen los dos: fin para ambos, y otra partida
    await A.ev("for(const j of g.jugadores){j.inv=0;j.hp=0}1");await esperar(B,"g.state==='over'");await A.ev("$('go').click();1");await esperar(B,"g.state==='play'&&g.wave===0");anota('fin_y_otra',true);
    // el invitado cierra la pestaña de golpe: el anfitrión se entera y sigue solo
    await B.cdp('Page.navigate',{url:'about:blank'});await esperar(A,"!red.canales.length&&g.jugadores[1].ausente&&g.state==='play'",20000);anota('se_va_el_invitado',true);
    await A.ev("showMenu();$('volver').click();1");anota('cierra_la_sala',await A.ev("red.rol===null&&!!$('jugadores')"));
  }catch(e){anota('partida_en_dos_chrome',false,{error:e.message})}
  for(const h of [A,B])for(const e of h.errores)anota('error_en_la_pagina',false,{e});
  return rs;
};
