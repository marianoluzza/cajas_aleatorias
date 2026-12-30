// Los diseños del menú (js/menus.js): que en una ventana común entre todo sin bajar, que cada botón se pueda tocar y que nada se rompa al pasar el mouse.
//   npm run probar -- --solo=menus                    todos
//   npm run probar -- --solo=menus --menu=3           uno (0 = el de siempre)
//   npm run probar -- --solo=menus --menu=3 --fotos   además arma pruebas/fotos/menu3_*.jpg: qué pasa al apuntar a cada botón, y los anexos
const fs=require('fs'),path=require('path'),dormir=ms=>new Promise(r=>setTimeout(r,ms));
const VENTANAS=[[1366,625],[1280,720],[1920,1080]]; // la primera es una notebook con las barras del navegador
const ANCHO=1366,ALTO=625,MOMENTOS=[0,150,500,1100]; // las fotos: antes de apuntar y a los tantos ms de apuntar
const LISTO="typeof g!=='undefined'&&!!g&&!!$('jugadores')";
// Corre en la página: los botones que faltan, no entran o están tapados
const REVISAR=`(function(pedidos){
  const mal=[],ov=$('ov'),W=innerWidth,H=innerHeight,nombre=b=>b.id||b.dataset.map||b.textContent.trim().slice(0,20);
  for(const s of pedidos)if(!document.querySelector('#ov '+s))mal.push('falta '+s);
  for(const b of document.querySelectorAll('#ov button')){
    if(b.id==='dbgBtn')continue;
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if(!r.width||!b.checkVisibility({opacityProperty:true,visibilityProperty:true})){mal.push('no se ve '+nombre(b));continue}
    if(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1){mal.push('no entra '+nombre(b));continue}
    if(!b.contains(document.elementFromPoint(x,y)))mal.push('tapado '+nombre(b));
    if(r.width<24||r.height<24)mal.push('muy chico '+nombre(b));
  }
  if(ov.scrollHeight>ov.clientHeight+2)mal.push('hay que bajar '+(ov.scrollHeight-ov.clientHeight)+' px');
  return mal})`;
const MAPAS_="...Object.keys(MAPAS).map(m=>'[data-map='+m+']')",BASE=`['#j1','#j2','#enred','#ayuda','#puntajes','#sugerir',${MAPAS_}]`;
// Botón → qué se busca en el anexo que abre, y si ese anexo puede tener una lista larga
const ANEXOS={enred:['#crear','#codigo','#entrar button','#volver'],ayuda:['[data-tab=jefes]','#volver'],puntajes:['[data-pmapa=barrio]','[data-pcuantos="2"]','#volver'],sugerir:['#texto','#volver']};

async function uno(n,{abrir,url,fotos}){
  const rs=[],anota=(k,mal)=>rs.push([`menu${n}_${k}`,{ok:!mal.length,mal}]),{cdp,ev,errores}=await abrir(url+'?menu='+n,LISTO);
  const ventana=([width,height])=>cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  const mouse=(x,y)=>cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y}),foto=async()=>(await cdp('Page.captureScreenshot',{format:'jpeg',quality:80})).result.data;
  // como publicado, pero sin hablar con ningún servidor, y con los joysticks que diga MANDOS
  await ev(`document.documentElement.dataset.nube='';window.fetch=async()=>({ok:true,json:async()=>({mejores:[{id:1,nombre:'Ana',puntos:4210,oleada:9},{id:2,nombre:'Beto',puntos:3100,oleada:7}]})});
    window.MANDOS=[];navigator.getGamepads=()=>MANDOS;escena.game.loop.sleep();
    window.revisar=${REVISAR};window.poner=(cuantos,mandos)=>{MANDOS=Array.from({length:mandos},(_,index)=>({index,connected:true,axes:[0,0,0,0],buttons:[]}));cuantosJuegan=cuantos;showMenu()};1`);
  await ventana(VENTANAS[0]);await mouse(2,2);await ev('poner(1,0);1');await dormir(1500);
  for(const v of VENTANAS){
    await ventana(v);await dormir(250);const mal=[];
    for(const [que,cuantos,mandos,mas] of [['uno',1,0,''],['uno con joystick',1,1,''],['dos sin joystick',2,0,",'#control0','#control1'"],['dos',2,1,",'#control0','#control1'"]]){
      await ev(`poner(${cuantos},${mandos});1`);await dormir(350);
      mal.push(...(await ev(`revisar([${BASE.slice(1,-1)}${mas}])`)).map(m=>que+': '+m));
    }
    anota('entra_en_'+v.join('x'),mal);
  }
  await ventana(VENTANAS[0]);await ev('poner(1,0);1');await dormir(600);
  // apuntar a cada botón: no se corre de abajo del mouse ni lo tapa otro
  const cuadros=[],titulos=[],mal=[];
  for(const s of await ev(BASE)){
    if(fotos){await mouse(2,2);await dormir(350);cuadros.push(await foto())}
    const p=await ev(`(()=>{document.activeElement?.blur();const r=document.querySelector('#ov ${s}')?.getBoundingClientRect();return r&&[r.left+r.width/2,r.top+r.height/2]})()`);if(!p)continue;
    await mouse(...p);let t=0;titulos.push(s);
    for(const m of fotos?MOMENTOS.slice(1):[500]){await dormir(Math.max(0,m-t));t=m;if(fotos)cuadros.push(await foto())}
    if(!await ev(`document.querySelector('#ov ${s}').contains(document.elementFromPoint(${p}))`))mal.push(s+' se corre del mouse');
  }
  await mouse(2,2);anota('se_puede_apuntar',mal);
  const anexos=[];
  for(const v of VENTANAS.slice(0,2)){
    await ventana(v);const no=[];
    for(const [b,pide] of Object.entries(ANEXOS)){
      await ev(`showMenu();document.querySelector('#ov #${b}').click();1`);await dormir(700);
      no.push(...(await ev(`revisar(${JSON.stringify(pide)})`)).map(m=>b+': '+m));
      if(fotos&&v===VENTANAS[0])anexos.push(await foto());
    }
    // la sala, como la ve el que la creó: con otro adentro y esperando
    await ev(`showMenu();red.rol='anfitrion';red.mios=[null];red.sala={codigo:'ABCD'};red.canales=[{cuantos:1,ns:[],enviar(){},pendiente:()=>0,visto:1e15}];showSala();1`);await dormir(700);
    no.push(...(await ev(`revisar([${MAPAS_},'#volver'])`)).map(m=>'sala: '+m));if(fotos&&v===VENTANAS[0])anexos.push(await foto());
    await ev(`red.rol=null;red.canales=[];red.sala=null;cuantosJuegan=1;showMenu();1`);
    anota('anexos_en_'+v.join('x'),no);
  }
  // elegir un mapa empieza en el acto, la partida y la pausa se ven sin nada encima, y se puede volver
  const arriba=`(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})`;
  const p=await ev(`(()=>{document.querySelector('[data-map=barrio]').click();return[g.state==='play'||'no empieza en el acto',!$('ov').checkVisibility()||'el menú sigue a la vista']})()`);
  await dormir(900);p.push(await ev(`${arriba}(cv)||'algo tapa la partida'`),await ev(`(e=>!e||'quedó puesto '+e.outerHTML.slice(0,120))([...document.querySelectorAll('body>*:not(main,script,style)')].find(e=>e.checkVisibility()&&e.getBoundingClientRect().width))`));
  if(fotos){await ev('escena.game.loop.wake();1');await dormir(500);await ev('escena.game.loop.sleep();1');anexos.push(await foto())}
  p.push(...await ev(`togglePause();['go','menu'].map(b=>${arriba}($(b))||'en la pausa no se puede tocar '+b)`));if(fotos)anexos.push(await foto());
  p.push(await ev(`$('menu').click();g.state==='menu'&&!!$('jugadores')||'no vuelve al menú'`));
  anota('empieza_y_vuelve',p.filter(x=>x!==true));
  anota('sin_errores',[...errores]);
  if(fotos){
    fs.mkdirSync(fotos,{recursive:true});await ventana([1366,625]);
    const guardar=async(archivo,imgs,col,titulo)=>{const d=await ev(`(async()=>{const I=await Promise.all(${JSON.stringify(imgs)}.map(async s=>{const i=new Image();i.src='data:image/jpeg;base64,'+s;await i.decode();return i})),w=${col===1?ANCHO:col===2?900:480},h=w*${ALTO/ANCHO}|0,c=document.createElement('canvas');c.width=w*${col};c.height=h*Math.ceil(I.length/${col});const x=c.getContext('2d');I.forEach((i,k)=>x.drawImage(i,k%${col}*w,(k/${col}|0)*h,w-4,h-4));x.font='bold 16px sans-serif';${JSON.stringify(titulo)}.forEach((t,k)=>{x.fillStyle='#000c';x.fillRect(0,k*h,x.measureText(t).width+12,22);x.fillStyle='#fff';x.fillText(t,6,k*h+16)});return c.toDataURL('image/jpeg',.85)})()`);fs.writeFileSync(path.join(fotos,archivo),Buffer.from(d.split(',')[1],'base64'))};
    await guardar(`menu${n}_inicio.jpg`,cuadros.slice(0,1),1,[]);
    for(let i=0;i*6<titulos.length;i++)await guardar(`menu${n}_apuntar${i+1}.jpg`,cuadros.slice(i*24,i*24+24),4,titulos.slice(i*6,i*6+6));
    await guardar(`menu${n}_anexos.jpg`,anexos,2,[]);
  }
  return rs;
}
module.exports=async function probarMenus({abrir,url,menu,fotos}){
  const listos=menu!==undefined?[menu]:fs.readdirSync(path.join(__dirname,'../js/menus')).map(f=>leerNumero(f)).filter(Boolean).sort();
  return(await Promise.all(listos.map(n=>uno(n,{abrir,url,fotos})))).flat();
};
function leerNumero(f){return(fs.readFileSync(path.join(__dirname,'../js/menus.js'),'utf8').match(new RegExp(`(\\d):\\['${f.replace('.js','')}'`))||[])[1]}
