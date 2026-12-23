// Joystick de mentira: MANDOS es lo que devuelve navigator.getGamepads(). mando(i) crea uno; apretar(m,b) y soltar(m,b) usan sus botones.
var MANDOS=[];navigator.getGamepads=()=>MANDOS;
function mando(i=0){const m={index:i,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};MANDOS[i]=m;return m}
function apretar(m,b){m.buttons[b]={pressed:true,value:1};leerMandos()}
function soltar(m,b){m.buttons[b]={pressed:false,value:0};leerMandos()}
function tocar(m,b){apretar(m,b);soltar(m,b)}
function jugando(cs,n=cs.length){MANDOS=[];for(const k in antesMando)delete antesMando[k];cuantosJuegan=n;controles=cs;campoLibre();g.paused=false;g.jugadores.forEach((j,i)=>Object.assign(j,{x:1200+i*100,y:800}));return g.jugadores}
var CASOS={
  camina_con_la_palanca(){const [p]=jugando([null]),m=mando();m.axes[0]=1;pasar(1,leerMandos);const x=p.x;m.axes[0]=.61;const x1=p.x;pasar(1,leerMandos);return{ok:x>1405&&x<1415&&Math.abs((p.x-x1)/(x-1200)-.5)<.03&&p.y===800,rapido:x-1200,medio:p.x-x1}},
  zona_muerta(){const [p]=jugando([null]),m=mando();m.axes[0]=.15;m.axes[3]=-.15;pasar(.5,leerMandos);return{ok:p.x===1200&&p.usa==='teclado'}},
  apunta_con_la_derecha(){const [p]=jugando([null]),m=mando();m.axes[3]=1;pasar(.1,leerMandos);const a=p.ang,d=p.my-p.y;m.axes[3]=.61;pasar(.1,leerMandos);return{ok:Math.abs(a-Math.PI/2)<.01&&Math.abs(d-450)<1&&Math.abs(p.my-p.y-225)<4,a,d,medio:p.my-p.y}},
  suelta_mira_a_donde_camina(){const [p]=jugando([null]),m=mando();m.axes[0]=-1;pasar(.2,leerMandos);m.axes[0]=0;pasar(.2,leerMandos);return{ok:Math.abs(Math.abs(p.ang)-Math.PI)<.01,a:p.ang}},
  gatillos_y_botones(){const [p]=jugando([null]),m=mando(),r={};dar('pistola');apretar(m,MANDO.RT);r.tira=p.uses[0]===14&&p.down;soltar(m,MANDO.RT);r.suelta=!p.down;pasar(1,leerMandos);
    apretar(m,MANDO.LT);r.lanza=!p.bar[0];soltar(m,MANDO.LT);g.boxes.push(newBox({x:p.x+10,y:p.y},{item:'katana'}));tocar(m,MANDO.A);r.abre=p.bar[0]==='katana';
    tocar(m,MANDO.RB);r.sigue=p.sel===1;tocar(m,MANDO.LB);tocar(m,MANDO.LB);r.vuelta=p.sel===9;return{ok:Object.values(r).every(Boolean),r}},
  mantener_no_repite(){const [p]=jugando([null]),m=mando();apretar(m,MANDO.RB);for(let i=0;i<20;i++)leerMandos();return{ok:p.sel===1}},
  solo_valen_los_dos(){const [p]=jugando([null]),m=mando();m.axes[0]=1;pasar(.2,leerMandos);const a=p.usa,x=p.x;m.axes[0]=0;leerMandos();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyD'}));const b=p.usa;pasar(.2,leerMandos);return{ok:a==='mando'&&b==='teclado'&&p.x>x+30,a,b}},
  teclado_y_joystick(){const [a,b]=jugando(['teclado',0]),m=mando();b.x=1300;m.axes[1]=1;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}));dispatchEvent(new KeyboardEvent('keydown',{code:'Digit5'}));tocar(m,MANDO.RB);pasar(.5,leerMandos);
    return{ok:a.x<1110&&a.y===800&&b.y>890&&b.x===1300&&a.sel===4&&b.sel===1,a:[a.x,a.y,a.sel],b:[b.x,b.y,b.sel]}},
  dos_joysticks_sin_teclado(){const [a,b]=jugando([1,0]),m0=mando(0),m1=mando(1);b.x=1300;m1.axes[0]=-1;m0.axes[0]=1;dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));pasar(.3,leerMandos);return{ok:a.x<1150&&b.x>1350&&a.y===800&&b.y===800}},
  teclado_del_jugador_dos(){const [a,b]=jugando([0,'teclado']);mando();con(b,()=>dar('pistola'));cv.dispatchEvent(new MouseEvent('mousedown',{button:0}));const tira=b.uses[0]===14&&b.down&&!a.down;dispatchEvent(new MouseEvent('mouseup'));return{ok:tira&&!b.down}},
  pausa_y_ayuda(){jugando([null]);const m=mando(),r=[];tocar(m,MANDO.START);r.push(g.paused);tocar(m,MANDO.START);r.push(!g.paused&&$('ov').hidden);tocar(m,MANDO.SELECT);r.push(ayudaAbierta);tocar(m,MANDO.B);r.push(!ayudaAbierta&&g.paused);tocar(m,MANDO.A);r.push(!g.paused);return{ok:r.every(Boolean),r}},
  menu_con_joystick(){jugando([null]);const m=mando();showMenu();const a=document.activeElement.dataset.map;tocar(m,MANDO.DER);const b=document.activeElement.dataset.map;tocar(m,MANDO.A);const r={a,b,mapa:mapaId,estado:g.state};usarMapa('barrio');return{ok:!!a&&!!b&&a!==b&&r.mapa===b&&r.estado==='play',...r}},
  desconectar_pausa(){const [a,b]=jugando(['teclado',0]);mando();MANDOS=[];seFueMando(0);const pauso=g.paused;togglePause();mando(2);llegoMando(2);MANDOS[2].axes[0]=1;b.x=1300;pasar(.3,leerMandos);return{ok:pauso&&b.control===2&&b.x>1350&&a.x===1200}},
  desconectar_uno_que_no_se_usa(){jugando(['teclado',0]);mando();mando(1);seFueMando(1);return{ok:!g.paused}},
  caido_no_juega(){const [a,b]=jugando(['teclado',0]),m=mando();b.hp=0;pasar(.1);m.axes[0]=1;con(b,()=>dar('pistola'));tocar(m,MANDO.RT);const x=b.x;pasar(.3,leerMandos);return{ok:b.x===x&&b.uses[0]===15}},
  todas_las_armas_con_joystick(){let nan=0;const mal=[];for(const k of Object.keys(ITEMS)){const [p]=jugando([null]),m=mando();dar(k);zombi('grandote',1400,800,{hp:1e5});m.axes[2]=.8;apretar(m,MANDO.RT);pasar(1,leerMandos);soltar(m,MANDO.RT);pasar(.5,leerMandos);if(![p.x,p.y,p.hp,...g.zs.map(z=>z.x)].every(Number.isFinite)){nan++;mal.push(k)}}return{ok:!nan,mal}}
};
var FOTOS={};
