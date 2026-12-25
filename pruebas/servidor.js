// Pruebas de servidor.js y salas.js: qué archivos entrega, a quién atiende y el encuentro de los navegadores. Las corre correr.js.
const {spawn}=require('child_process'),http=require('http'),path=require('path'),os=require('os');
const salas=require('../salas.js');
const RAIZ=path.join(__dirname,'..');
// Pedido crudo: fetch acomoda los ../ antes de mandarlos y acá hace falta que lleguen tal cual
function pedir(puerto,ruta,{metodo='GET',cuerpo,host='127.0.0.1'}={}){
  return new Promise((si,no)=>{
    const p=http.request({host,port:puerto,path:ruta,method:metodo,timeout:3000},r=>{let t='';r.on('data',d=>t+=d);r.on('end',()=>{let j=null;try{j=JSON.parse(t)}catch(e){}si({estado:r.statusCode,texto:t,json:j})})});
    p.on('error',no);p.on('timeout',()=>p.destroy(Error('sin respuesta')));p.end(cuerpo===undefined?undefined:typeof cuerpo==='string'?cuerpo:JSON.stringify(cuerpo));
  });
}
async function levantar(puerto,...args){
  const h=spawn(process.execPath,['servidor.js',...args],{cwd:RAIZ,env:{...process.env,PORT:puerto,NO_ABRIR:'1'},stdio:['ignore','pipe','inherit']});h.dice='';h.stdout.on('data',d=>h.dice+=d);
  for(let i=0;i<50;i++){try{await pedir(puerto,'/index.html');return h}catch(e){await new Promise(r=>setTimeout(r,60))}}
  h.kill();throw Error('servidor.js no arrancó');
}
const ipLan=()=>Object.values(os.networkInterfaces()).flat().find(d=>d.family==='IPv4'&&!d.internal)?.address;
const SDP='v=0\r\na=candidate:1 1 udp 2113937151 1234-ab.local 50000 typ host generation 0\r\na=candidate:2 1 tcp 1 1234-ab.local 9 typ host\r\n';

const CASOS={
  async entrega_el_juego({solo}){const r=[];for(const f of ['/','/index.html?mapa=barrio','/js/motor.js','/css/estilos.css','/assets/manifest.js','/node_modules/phaser/dist/phaser.min.js'])r.push((await pedir(solo,f)).estado);return{ok:r.every(e=>e===200),r}},
  async no_entrega_lo_demas({solo}){
    const mal=[];for(const f of ['/.git/config','/.git/HEAD','/package.json','/servidor.js','/PLAN_MULTIJUGADOR.md','/pruebas/correr.js','/js/../.git/config','/js/..%2f.git%2fconfig','/js/..%5c.git%5cconfig','/js%2f..%2fpackage.json','/%2e%2e/','/node_modules/phaser/package.json','/JS/../package.json','/js/','/js/motor.js/../../package.json','/js/motor.js::$DATA','/index.html::$DATA'])
      {const r=await pedir(solo,f);if(r.estado<400)mal.push(f)}
    return{ok:!mal.length,mal};
  },
  async no_se_cae({solo}){const r=[];for(const f of ['/%','/%zz','/js/%00','/sala/%E0%A4%A'])r.push((await pedir(solo,f)).estado);r.push((await pedir(solo,'/sala/ABCD/entrar',{metodo:'POST',cuerpo:'{roto'})).estado,(await pedir(solo,'/sala',{metodo:'POST',cuerpo:'"'+'x'.repeat(200000)+'"'}).catch(()=>({estado:413}))).estado);const vive=(await pedir(solo,'/')).estado;return{ok:vive===200&&r.every(e=>e>=400&&e<500),r,vive}},
  // Una hoja de estilos de afuera frena la página hasta que contesta: con el router prendido y sin internet, el juego no arrancaba
  async lo_de_afuera_no_frena_la_pagina({solo}){const h=(await pedir(solo,'/')).texto,mal=[...h.matchAll(/<(link|script)[^>]*(href|src)="https?:[^>]*>/g)].map(m=>m[0]).filter(t=>/stylesheet|<script/.test(t)&&!/media="print"/.test(t)&&!t.includes('cdn.jsdelivr.net'));return{ok:h.includes('fonts.googleapis.com')&&!mal.length,mal}},
  async sin_red_no_atiende_a_otras_pcs({solo}){const ip=ipLan();if(!ip)return{ok:true,nota:'esta PC no tiene red: no se probó'};let entro=false;try{await pedir(solo,'/',{host:ip});entro=true}catch(e){}return{ok:!entro}},
  async con_red_si({red,dice}){const ip=ipLan();if(!ip)return{ok:true,nota:'esta PC no tiene red: no se probó'};const r=await pedir(red,'/',{host:ip}),s=await pedir(red,'/.git/config',{host:ip}),c=await pedir(red,'/sala',{metodo:'POST'});return{ok:r.estado===200&&s.estado>=400&&c.json.direcciones.length>0&&dice().includes(c.json.direcciones[0]),d:c.json.direcciones,dice:dice()}},
  async se_encuentran({solo}){
    const s=(await pedir(solo,'/sala',{metodo:'POST'})).json,q=p=>`/sala/${s.codigo}/${p}`;
    const e=(await pedir(solo,q('entrar'),{metodo:'POST',cuerpo:{oferta:SDP}})).json,p=(await pedir(solo,q('pedidos?clave='+s.clave))).json;
    const antes=(await pedir(solo,q('respuesta?id='+e.id))).json;await pedir(solo,q('responder?clave='+s.clave),{metodo:'POST',cuerpo:{id:e.id,respuesta:'hola'}});
    const r=(await pedir(solo,q('respuesta?id='+e.id))).json,quedan=(await pedir(solo,q('pedidos?clave='+s.clave))).json;
    return{ok:/^[A-Z]{4}$/.test(s.codigo)&&p.pedidos.length===1&&p.pedidos[0].oferta===SDP&&antes.respuesta===null&&r.respuesta==='hola'&&!quedan.pedidos.length,p,r};
  },
  async codigo_en_minuscula_tambien({solo}){const s=(await pedir(solo,'/sala',{metodo:'POST'})).json;return{ok:(await pedir(solo,'/sala/'+s.codigo.toLowerCase())).estado===200}},
  async sin_la_clave_no_se_atiende({solo}){const s=(await pedir(solo,'/sala',{metodo:'POST'})).json,q=p=>`/sala/${s.codigo}/${p}`;const r=[await pedir(solo,q('pedidos')),await pedir(solo,q('pedidos?clave=no')),await pedir(solo,q('responder?clave=no'),{metodo:'POST',cuerpo:{id:1,respuesta:'x'}}),await pedir(solo,q('cerrar?clave=no'),{metodo:'POST'})].map(x=>x.estado);return{ok:r.every(e=>e===403)&&(await pedir(solo,q(''))).estado===200,r}},
  async sala_que_no_existe({solo}){return{ok:(await pedir(solo,'/sala/ZZZZ')).estado===404&&(await pedir(solo,'/sala/ZZZZ/entrar',{metodo:'POST',cuerpo:{oferta:'x'}})).estado===404}},
  // salas.js sin servidor, con el reloj a mano
  sala_vence(){const S=salas.crearSalas(),a=t=>S.atender({metodo:'POST',ruta:'/sala',ahora:t}).datos,s=a(0),v=(t,c='')=>S.atender({metodo:'GET',ruta:'/sala/'+s.codigo+c,clave:s.clave,ahora:t}).estado;
    const r=[v(50e3),v(55e3,'/pedidos'),v(110e3),v(200e3)];return{ok:r.join()==='200,200,200,404',r}},
  tope_de_salas_y_pedidos(){const S=salas.crearSalas();let s,n=0;for(let i=0;i<500;i++){const r=S.atender({metodo:'POST',ruta:'/sala',ahora:0});if(r.estado===200){n++;s=r.datos}}let e=0;for(let i=0;i<50;i++)if(S.atender({metodo:'POST',ruta:`/sala/${s.codigo}/entrar`,cuerpo:{oferta:'x'},ahora:0}).estado===200)e++;return{ok:n>=20&&n<=200&&e>=3&&e<=20,n,e}},
  // Los que ya tienen respuesta no le ocupan el lugar a los que quieren entrar
  contestados_no_traban(){const S=salas.crearSalas(),s=S.atender({metodo:'POST',ruta:'/sala',ahora:0}).datos,a=(q,cuerpo)=>S.atender({metodo:'POST',ruta:`/sala/${s.codigo}/${q}`,clave:s.clave,ahora:1,cuerpo}),r=[];for(let i=0;i<9;i++){const e=a('entrar',{oferta:'x'});r.push(e.estado);if(e.datos.id)a('responder',{id:e.datos.id,respuesta:'y'})}let n=9;while(n<200&&a('entrar',{oferta:'x'}).estado===200)n++;return{ok:r.every(e=>e===200)&&n<60,r,n}},
  // Un pedido que el anfitrión no pudo atender, o que ya venció, no le vuelve a aparecer
  pedido_roto_o_viejo(){const S=salas.crearSalas(),s=S.atender({metodo:'POST',ruta:'/sala',ahora:0}).datos,a=(metodo,q,ahora,mas)=>S.atender({metodo,ruta:`/sala/${s.codigo}/${q}`,clave:s.clave,ahora,...mas}),hay=t=>a('GET','pedidos',t).datos.pedidos.length;
    const e=a('POST','entrar',0,{cuerpo:{oferta:'basura'}}).datos,r=[hay(1)];a('POST','responder',2,{cuerpo:{id:e.id,rechazado:true}});r.push(hay(3),a('GET','respuesta',4,{id:e.id}).estado);a('POST','entrar',5,{cuerpo:{oferta:'x'}});r.push(hay(60e3),hay(90e3));return{ok:r.join()==='1,0,404,1,0',r}},
  // Chrome tapa la dirección de cada PC con un nombre .local; el servidor, que sí la ve, la agrega
  agrega_la_direccion(){
    const S=salas.crearSalas(),s=S.atender({metodo:'POST',ruta:'/sala',ahora:0,ip:'127.0.0.1',propia:'127.0.0.1'}).datos,q=p=>`/sala/${s.codigo}/${p}`;
    const e=S.atender({metodo:'POST',ruta:q('entrar'),cuerpo:{oferta:SDP},ahora:0,ip:'::ffff:192.168.0.7',propia:'::ffff:192.168.0.5'}).datos;
    const p=S.atender({metodo:'GET',ruta:q('pedidos'),clave:s.clave,ahora:0,ip:'127.0.0.1',propia:'127.0.0.1'}).datos.pedidos[0].oferta;
    S.atender({metodo:'POST',ruta:q('responder'),clave:s.clave,cuerpo:{id:e.id,respuesta:SDP},ahora:0,ip:'127.0.0.1',propia:'127.0.0.1'});
    const r=S.atender({metodo:'GET',ruta:q('respuesta'),id:String(e.id),ahora:0}).datos.respuesta;
    return{ok:p.includes('192.168.0.7 50000 typ host')&&p.includes('1234-ab.local 50000')&&r.includes('192.168.0.5 50000 typ host')&&!r.includes('127.0.0.1'),p,r};
  }
};
async function probarServidor(puerto,filtro=''){
  const solo=await levantar(puerto),red=await levantar(puerto+1,'--red').catch(()=>null),rs=[];
  try{for(const k of Object.keys(CASOS).filter(k=>k.includes(filtro))){let r;try{r=await CASOS[k]({solo:puerto,red:puerto+1,dice:()=>red?.dice||''})}catch(e){r={ok:false,error:e.message}}rs.push([k,r])}}
  finally{solo.kill();red?.kill()}
  return rs;
}
module.exports=probarServidor;
if(require.main===module)probarServidor(20000+process.pid%20000,process.argv[2]).then(rs=>{for(const [k,r] of rs)if(!r.ok||process.argv[2])console.log(r.ok?'OK ':'MAL',k,JSON.stringify(r).slice(0,600));console.log(rs.filter(r=>r[1].ok).length,'bien de',rs.length);process.exit(rs.every(r=>r[1].ok)?0:1)});
