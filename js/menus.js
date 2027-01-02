// Diseños del menú. Sin nada en la dirección sale el titular; ?menu=2 … ?menu=6 muestra los otros y ?menu=0 el de antes.
// Los otros son para mirarlos en esta PC: en la versión publicada sale siempre el titular y no están los numeritos.
// Cada diseño son dos archivos, js/menus/<nombre>.js y css/menus/<nombre>.css, y llama a registrarMenu({html, alMontar, alMostrar}).
// Las reglas que tiene que cumplir están en docs/tareas/rediseno-menu.md.
const MENUS={1:['arreglado','El de siempre, arreglado'],2:['barrio','Barrio vivo'],3:['cajas','Cajas que se abren'],4:['figuritas','Figuritas'],5:['historieta','Historieta'],6:['bloques','Mundo de bloques']};
const MENU_TITULAR='1',MENU_PEDIDO=enNube()?null:new URLSearchParams(location.search).get('menu'),MENU=MENU_PEDIDO==='0'?null:MENUS[MENU_PEDIDO]?MENU_PEDIDO:MENU_TITULAR;
let disenio=null; // lo que registró el diseño elegido
const registrarMenu=d=>{disenio=d};

// Anota qué pantalla está abierta (menu, red, sala, ayuda, puntajes, sugerencias, prueba, pausa, fin) para que el CSS de cada diseño la vista
function ponerPantalla(nombre){document.documentElement.dataset.pantalla=nombre}
function avisarDisenio(nombre){if(nombre!=='menu')disenio?.alMostrar?.(nombre,$('ovc'))}

// Todo lo que hay que mostrar en el menú. repetida: ya estaba abierto y se rearma (cambió la cantidad de jugadores o un joystick), así no se repite la entrada
function datosMenu(repetida){
  const dos=cuantosJuegan>1,falta=faltaControl();
  return{repetida,dos,falta,hayMando:mandos().length>0,nube:enNube(),mapaId,
    controles:controles.map((c,n)=>({n,color:COLOR_J[n],falta:c===undefined,texto:`Jugador ${n+1}: ${c===undefined?'falta el joystick':nombreControl(c)}`})),
    mapas:Object.entries(MAPAS).map(([id,m])=>({id,nombre:m.nombre,desc:m.desc,record:bestOf(claveRecord(id))}))};
}

// Llama a fn(dt, segundos) en cada cuadro mientras el elemento exista y se vea. Se corta solo cuando la pantalla cambia.
// En monitores rápidos (144 Hz o más) saltea cuadros: no se nota y trabaja la mitad.
let menuQuieto=false; // lo prenden las pruebas que no miran el dibujo, como hacen con Phaser
function cadaCuadro(el,fn){
  let antes=performance.now();
  const paso=t=>{
    if(!el.isConnected)return;
    if(menuQuieto||t-antes<11){requestAnimationFrame(paso);return}
    const dt=Math.max(0,Math.min(.05,(t-antes)/1000));antes=t;
    requestAnimationFrame(paso); // antes de fn: si un cuadro falla, el menú no queda congelado
    if(!$('ov').hidden&&el.checkVisibility())fn(dt,t/1000);
  };
  requestAnimationFrame(paso);
}
// El mapa de verdad, en chico (3:2). Se arma una vez por mapa: devuelve siempre el mismo canvas, para copiarlo con drawImage
const minis={};
function miniMapa(id){
  if(minis[id])return minis[id];
  const antes=semilla,m=crearMapa(id),c=document.createElement('canvas');semilla=antes;
  c.width=600;c.height=400;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m.canvas,0,0,600,400);m.canvas.width=0;
  return minis[id]=c;
}

if(MENU){
  document.documentElement.dataset.menu=MENU;
  const [archivo]=MENUS[MENU];
  document.write(`<link rel="stylesheet" href="css/menus/base.css"><link rel="stylesheet" href="css/menus/${archivo}.css"><script src="js/menus/${archivo}.js"><\/script>`);
}
// Para pasar de un diseño a otro sin tocar la dirección
if(!enNube()){
  const n=document.createElement('nav');n.id='menuSel';n.setAttribute('aria-label','Diseños del menú');
  n.innerHTML=[['0',['','El de antes']],...Object.entries(MENUS)].map(([k,[,t]])=>`<a href="?menu=${k}" title="${t}" tabindex="-1"${k===(MENU||'0')?' class="on"':''}>${k}</a>`).join('');
  $('ov').appendChild(n);
}
