// Dos jugadores en la misma PC: cámara compartida y dividida, panel de cada uno, avisos y menú.
function dos(ax=1000,bx=1200,y=800){const L=jugando(['teclado',0]);L[1].sinMando=false;L[0].x=ax;L[1].x=bx;L[0].y=L[1].y=y;g.zs=[];cuadro();return L}
function cuadro(n=1){for(let i=0;i<n;i++)render(escena,1/60)}
// Dónde se ve un punto del mundo en la pantalla, según Phaser
function enPantalla(cam,o){const v=cam.worldView;cam.preRender();return{x:cam.x+(o.x-v.x)*cam.zoom,y:cam.y+(o.y-v.y)*cam.zoom}}
const seVe=(cam,o,m=0)=>{const q=enPantalla(cam,o);return q.x>=cam.x+m&&q.x<=cam.x+cam.width-m&&q.y>=cam.y+m&&q.y<=cam.y+cam.height-m};
var CASOS={
  // Sin ?menu sale el titular, y en esta PC siempre están los numeritos para ver los otros (publicado no: pruebas/nube.js)
  menu_titular(){showMenu();const pide=new URLSearchParams(location.search).get('menu')||'1',r=[MENU===(pide==='0'?null:pide),!!disenio===(pide!=='0'),$('menuSel')?.checkVisibility(),$('menuSel')?.querySelector('.on')?.textContent===pide];return{ok:r.every(Boolean),r}},
  juntos_una_camara(){const [a,b]=dos(),c=escena.cameras.main;return{ok:!pantalla.dividida&&!escena.cam2.visible&&c.width===escena.scale.width&&seVe(c,a,40)&&seVe(c,b,40)&&c.zoom===1}},
  se_divide_y_se_une_una_vez(){
    const [a,b]=dos(),c=escena.cameras.main,cambios=[];let antes=false,fuera=0;
    const paso=x=>{b.x=x;cuadro(1);if(!pantalla.dividida&&(!seVe(c,a,20)||!seVe(c,b,20)))fuera++;if(pantalla.dividida!==antes){antes=pantalla.dividida;cambios.push(Math.round(b.x-a.x))}};
    a.x=300;for(let x=400;x<2200;x+=5)paso(x);for(let x=2200;x>400;x-=5)paso(x);
    return{ok:cambios.length===2&&cambios[0]-cambios[1]>100&&!fuera,cambios,fuera};
  },
  no_parpadea_en_el_borde(){const [a,b]=dos();a.x=300;let x=400;while(!pantalla.dividida&&x<2300){b.x=x+=5;cuadro()}let n=0,antes=true;for(let i=0;i<120;i++){b.x=x+Math.sin(i/3)*40;cuadro();if(pantalla.dividida!==antes){n++;antes=pantalla.dividida}}return{ok:x<2300&&n===0,n}},
  cada_uno_de_su_lado(){const [a,b]=dos(2000,300),izq=escena.cameras.main,der=escena.cam2;const r=[pantalla.dividida,seVe(izq,b,60),seVe(der,a,60),ladoDe(a)===1];a.x=300;a.y=1500;b.x=2000;b.y=100;cuadro();r.push(pantalla.dividida,seVe(izq,b,30),seVe(der,a,30));return{ok:r.every(Boolean),r}},
  separados_en_vertical(){const [a,b]=dos();a.y=100;b.y=1500;cuadro();return{ok:pantalla.dividida&&seVe(pantalla.vistas[ladoDe(a)].cam,a,30)&&seVe(pantalla.vistas[ladoDe(b)].cam,b,30)}},
  sin_franja_vacia(){const mal=[];for(const [ax,ay,bx,by] of [[20,20,W-20,H-20],[20,H-20,W-20,20],[20,20,60,40],[W-20,H-20,W-60,H-40],[20,20,700,20]]){const [a,b]=dos();Object.assign(a,{x:ax,y:ay});Object.assign(b,{x:bx,y:by});cuadro(60);for(const v of pantalla.vistas){v.cam.preRender();const w=v.cam.worldView;if(w.x<-1||w.y<-1||w.right>W+1||w.bottom>H+1)mal.push([ax,ay,bx,by,w.x,w.y,w.right,w.bottom])}}return{ok:!mal.length,mal}},
  uno_caido_se_ve_al_otro(){const [a,b]=dos(900,1500),c=escena.cameras.main;cuadro(60);let x=c.scrollX,salto=0;b.hp=0;pasar(.05);for(let i=0;i<120;i++){cuadro();salto=Math.max(salto,Math.abs(c.scrollX-x));x=c.scrollX}c.preRender();return{ok:b.caido&&!pantalla.dividida&&Math.abs(c.midPoint.x-a.x)<3&&salto<60,salto,centro:c.midPoint.x}},
  caido_con_pantalla_dividida(){const [a,b]=dos(300,2000);const antes=pantalla.dividida;b.hp=0;pasar(.05);cuadro();const una=!pantalla.dividida&&seVe(escena.cameras.main,a,60);revivir(b,50);cuadro();return{ok:antes&&una&&pantalla.dividida}},
  mouse_apunta_donde_se_ve(){ // contra la cuenta de Phaser, en una sola cámara, alejada y en cada mitad
    const mal=[];for(const [ax,bx] of [[1000,1200],[700,1600],[300,2000],[2000,300]]){const [a]=dos(ax,bx);mouse.sx=undefined;cuadro(60);const cam=pantalla.vistas[pantalla.dividida?ladoDe(a):0].cam;mouse.sx=cam.x+cam.width*.7;mouse.sy=cam.height*.3;cuadro();cam.preRender();const q=cam.getWorldPoint(mouse.sx,mouse.sy);if(Math.hypot(q.x-a.mx,q.y-a.my)>1.5)mal.push([ax,bx,q.x,q.y,a.mx,a.my])}
    mouse.sx=undefined;return{ok:!mal.length,mal};
  },
  mouse_no_mueve_la_mira_del_joystick(){const [a,b]=dos();b.mx=77;mouse.sx=100;mouse.sy=100;cuadro();mouse.sx=undefined;return{ok:b.mx===77&&a.mx!==77}},
  cada_cosa_en_su_camara(){
    const [a,b]=dos(300,2000);for(const j of [a,b])con(j,()=>{for(const k of ['radar','campo','velocidad','tormenta'])applyPowerup(k)});zombi('comun',400,800);g.boxes.push(newBox({x:a.x+20,y:a.y}));cuadro(3);
    const ui=escena.camUI,m=escena.cameras.main,c2=escena.cam2;let mal=0,fijos=0;for(const o of escena.children.list){if(!o.visible)continue;const fijo=o.scrollFactorX===0;if(fijo)fijos++;const ve=c=>!(o.cameraFilter&c.id);if(ve(ui)!==fijo||ve(m)===fijo||ve(c2)===fijo)mal++}
    return{ok:!mal&&fijos>8,mal,fijos};
  },
  de_a_uno_queda_como_siempre(){
    dos(300,2000);jugando([null]);const mal=[],c=escena.cameras.main,vw=escena.scale.width,vh=escena.scale.height;
    for(const [x,y] of [[1200,800],[20,20],[W-20,H-20],[700,1500]]){g.p.x=x;g.p.y=y;mouse.sx=200;mouse.sy=150;cuadro();const sx=vw>=W?-(vw-W)/2:Math.max(0,Math.min(W-vw,x-vw/2)),sy=vh>=H?-(vh-H)/2:Math.max(0,Math.min(H-vh,y-vh/2));if(Math.abs(c.scrollX-sx)>.01||Math.abs(c.scrollY-sy)>.01||Math.abs(g.mx-200-sx)>.01||Math.abs(g.my-150-sy)>.01)mal.push([x,y])}
    mouse.sx=undefined;hudTick();const filtro=escena.children.list.filter(o=>o.cameraFilter).length;
    return{ok:!mal.length&&escena.cameras.cameras.length===1&&c.zoom===1&&c.width===vw&&!filtro&&!$('paneles').children.length&&$('bar').offsetParent!==null,mal,filtro,camaras:escena.cameras.cameras.length};
  },
  dibuja_todas_las_armas_de_a_dos(){const mal=[];for(const k of Object.keys(ITEMS)){const L=dos(1000,1200);zombi('grandote',1400,800,{hp:1e5});for(const j of L)con(j,()=>{dar(k);j.down=true;use()});try{pasar(.6,()=>{});cuadro();hudTick()}catch(e){mal.push(k+': '+e.message)}}return{ok:!mal.length,mal}},
  panel_de_cada_uno(){const [a,b]=dos();a.hp=80;b.hp=35;con(a,()=>dar('pistola'));con(b,()=>{dar('katana');applyPowerup('chaleco')});a.dirty=b.dirty=true;hudTick();const [P,Q]=$('paneles').children,v=e=>e.querySelector('.datos>.hp i').style.width;
    const r=[v(P)==='80%',v(Q)==='35%',P.querySelector('.mano').textContent.startsWith('Pistola'),Q.querySelector('.mano').textContent.startsWith(ITEMS.katana.name),P.querySelector('.arm').hidden,!Q.querySelector('.arm').hidden,$('bar').offsetParent===null];
    b.caido=true;hudTick();r.push(Q.classList.contains('caido')&&Q.querySelector('.mano').textContent.startsWith('Caído'));return{ok:r.every(Boolean),r}},
  aviso_al_que_le_toca(){const [a,b]=dos();for(const m of ['msg','msg0','msg1'])$(m).textContent='';con(b,()=>{b.sel=3;throwIt()});g.boxes=[];con(a,()=>pickUp());say('para todos');const uno=[$('msg0').textContent,$('msg1').textContent,$('msg').textContent];
    b.x=1300;con(b,()=>applyPowerup('chaleco'));b.armor=1;zombi('grandote',1310,800);pasar(.3);return{ok:uno[0]==='Acercate a una caja'&&uno[1]==='No tenés nada en la mano'&&uno[2]==='para todos'&&$('msg1').textContent.includes('chaleco')&&$('msg').textContent==='para todos',uno,roto:$('msg1').textContent}},
  menu_sin_joystick_no_deja(){jugando([null]);showMenu();$('j2').click();const falta=[...document.querySelectorAll('[data-map]')].every(b=>b.disabled)&&$('control1').textContent.includes('falta');mando();llegoMando(0);const anda=!document.querySelector('[data-map]').disabled&&$('control1').textContent.includes('Joystick 1');MANDOS=[];seFueMando(0);return{ok:falta&&anda&&document.querySelector('[data-map]').disabled}},
  menu_empieza_de_a_dos(){jugando([null]);mando();showMenu();$('j2').click();const foco=document.activeElement.id;$('control0').click();const cs=[...controles];document.querySelector('[data-map=barrio]').click();const r={foco,cs,n:g.jugadores.length,c:g.jugadores.map(j=>j.control),estado:g.state};return{ok:foco==='j2'&&cs[0]===0&&cs[1]==='teclado'&&r.n===2&&r.c[0]===0&&r.estado==='play',...r}},
  menu_vuelve_a_uno(){jugando(['teclado',0]);mando();showMenu();$('j1').click();document.querySelector('[data-map=barrio]').click();return{ok:g.jugadores.length===1&&g.p.control===null}},
  menu_dos_joysticks(){jugando([null]);mando(0);mando(1);showMenu();$('j2').click();$('control0').click();const uno=[...controles];$('control0').click();const dosM=[...controles];return{ok:uno.join()==='0,teclado'&&dosM.join()==='1,teclado'&&($('control1').click(),controles.join()==='1,0'),uno,dosM,fin:[...controles]}},
  record_aparte(){jugando(['teclado',0]);const antes=bestOf('barrio');g.score=123456;gameOver();const r=bestOf('barrio_2j');localStorage.removeItem('cajas_best_barrio_2j');delete bests.barrio_2j;return{ok:r===123456&&bestOf('barrio')===antes}},
  ayuda_armas_por_grupo(){ // cada objeto una sola vez, bajo su título, y nada sin agrupar
    const ver=()=>{ayudaTab='armas';showHelp(()=>{});const r={};let t='(sin título)';for(const e of document.querySelector('.cards').children){if(e.tagName==='H3'){if(r[t=e.textContent])throw Error('título repetido: '+t);r[t]=[]}else(r[t]??=[]).push(e.querySelector('b').textContent)}return r};
    const nombres=ks=>ks.map(k=>ITEMS[k].name).sort().join(),mal=[];
    for(const n of [1,2]){jugando(n===1?[null]:['teclado',0]);const r=ver(),arriba=$('ov').scrollTop,ts=Object.keys(r),curan=['botiquin','suero','analgesicos','whisky','zanahoria','banana',...n>1?['crucifijo']:[]];
      if(nombres(objetosDeAhora().filter(k=>!ITEMS[k].oculto))!==Object.values(r).flat().sort().join())mal.push(n+': faltan o se repiten');
      if([...r[ts[0]]].sort().join()!==nombres(curan))mal.push(n+': primero no va lo que cura: '+r[ts[0]]);
      if(arriba)mal.push(n+': no se abre arriba de todo: '+arriba);
      if(!/cuerpo a cuerpo/i.test(ts[1])||!r[ts[1]].includes(ITEMS.katana.name))mal.push(n+': segundo no va cuerpo a cuerpo');
      if(r['(sin título)']||r.Otros||ts.some(t=>!r[t].length))mal.push(n+': hay objetos sin grupo o grupos vacíos: '+ts)}
    ayudaTab='powerups';renderHelp();if(document.querySelector('.cards h3')||document.querySelectorAll('.card').length!==Object.keys(POWERUPS).length)mal.push('cambiaron los powerups');
    ayudaTab='armas';ayudaAbierta=false;$('ov').hidden=true;return{ok:!mal.length,mal};
  },
  prueba_en_esta_pc(){showMenu();return{ok:!!DEBUG&&DEBUG.sinzombies&&!!$('dbgBtn')}}, // publicado no está: sin_modo_prueba, en pruebas/nube.js
  pausa_dice_quien(){const [a,b]=dos();const m=mando();g.paused=false;tocar(m,MANDO.START);return{ok:g.paused&&$('ovc').textContent.includes('Pausó el jugador 2')}}
};
function escenaDeDos(ax,ay,bx,by){
  MANDOS=[];cuantosJuegan=2;controles=['teclado',0];escenario();const [a,b]=g.jugadores;b.sinMando=false;Object.assign(a,{x:ax,y:ay});Object.assign(b,{x:bx,y:by});for(const j of [a,b])pushOut(j,14);
  con(a,()=>{dar('escopeta');g.bar[1]='botiquin';g.uses[1]=1;applyPowerup('radar');applyPowerup('velocidad')});con(b,()=>{dar('katana');g.bar[1]='crucifijo';g.uses[1]=1;applyPowerup('chaleco')});
  a.hp=70;b.hp=45;a.dirty=b.dirty=true;for(const j of [a,b])con(j,()=>mirar(140,-60));
  for(const [t,dx,dy] of [['comun',220,-90],['grandote',260,40],['swat',-200,110]])for(const j of [a,b])g.zs.push(makeZombie(t,{x:j.x+dx,y:j.y+dy}));
  g.boxes.push(newBox({x:b.x+30,y:b.y+30}));return[a,b];
}
var FOTOS={
  dos_juntos(){const [a,b]=escenaDeDos(1000,760,1300,860);con(a,()=>say('¡Te tocó: Escopeta!'));con(b,()=>say('Te curaste'))},
  dos_alejados(){escenaDeDos(800,760,1650,860)},
  dos_separados(){const [a,b]=escenaDeDos(500,500,1900,1200);con(a,()=>say('¡Te tocó: Escopeta!'));con(b,()=>say('No tenés nada en la mano'))},
  dos_uno_caido(){const [a,b]=escenaDeDos(900,700,1200,800);b.bar[1]=null;b.hp=0;con(b,caer)},
  dos_uno_caido_lejos(){const [a,b]=escenaDeDos(500,500,1900,1200);b.bar[1]=null;b.hp=0;con(b,caer)},
  dos_menu(){jugando([null]);mando();showMenu();$('j2').click()},
  dos_menu_sin_joystick(){jugando([null]);showMenu();$('j2').click()},
  ayuda_armas(){jugando([null]);ayudaTab='armas';showHelp(()=>{})},
  ayuda_armas_abajo(){ayudaTab='armas';showHelp(()=>{});document.querySelector('#ov').scrollTop=1100;document.querySelector('.cards').scrollTop=1100}
};
