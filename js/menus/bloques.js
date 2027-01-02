// Menú 6, "Mundo de bloques": islas que flotan, hechas con cajas en 3D. Cada botón es una zona transparente puesta sobre su isla,
// y todo se dibuja en un solo canvas en #ovf, así las islas siguen volando al pasar a los anexos.
// Tres partes: el motor (cajas con luz y sombra, WebGL2 a mano), las escenas (qué hay y qué pasa en cada isla) y el menú.
(()=>{
const PI=Math.PI,{sin,cos,min,max,abs,floor,hypot}=Math;
const entre=(x,a=0,b=1)=>x<a?a:x>b?b:x,mezcla=(a,b,k)=>a+(b-a)*k,fino=x=>{x=entre(x);return x*x*(3-2*x)},frena=x=>1-(1-entre(x))**3;
const azar=n=>{const x=sin(n*127.1+311.7)*43758.5453;return x-floor(x)}; // siempre el mismo para el mismo número
const rebota=x=>{x=entre(x);return x<.6?(x/.6)**2:1-.16*sin((x-.6)/.4*PI)}; // de 0 a 1: cae, pica una vez y se queda
const quieto=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- motor: lotes de cajas ---------- */
const POR=16,colores={}; // números por caja: tres filas de la matriz y color con material
const color=h=>colores[h]??=[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
// Materiales: 0 plástico, 1 con botones arriba, 2 agua que corre, 3 que brilla, 4 cajón con signo, 5 rayas de peligro, 6 baldosas, 7 vidrio, 10… con un signo
const M={boton:1,agua:2,luz:3,cajon:4,rayas:5,baldosa:6,vidrio:7,pregunta:10,uno:11,dos:12,tres:13,mas:15};
class Lote{
  constructor(){this.d=new Float32Array(POR*256);this.n=0;this.p=0;this.m=new Float64Array(12*32);this.vaciar()}
  vaciar(){this.n=this.p=0;this.m.set([1,0,0,0,0,1,0,0,0,0,1,0]);return this}
  g(){this.m.copyWithin(this.p+12,this.p,this.p+12);this.p+=12;return this}
  v(){this.p-=12;return this}
  mover(x,y,z){const m=this.m,p=this.p;for(let i=p;i<p+12;i+=4)m[i+3]+=m[i]*x+m[i+1]*y+m[i+2]*z;return this}
  giro(a,j,k){const m=this.m,p=this.p,c=cos(a),s=sin(a);for(let i=p;i<p+12;i+=4){const u=m[i+j],w=m[i+k];m[i+j]=u*c+w*s;m[i+k]=w*c-u*s}return this}
  girarX(a){return this.giro(a,1,2)}
  girarY(a){return this.giro(a,2,0)}
  girarZ(a){return this.giro(a,0,1)}
  escalar(x,y=x,z=x){const m=this.m,p=this.p;for(let i=p;i<p+12;i+=4){m[i]*=x;m[i+1]*=y;m[i+2]*=z}return this}
  // x, z: el centro; y: la base
  caja(x,y,z,w,h,d,col,mat=0){
    if(this.n*POR>=this.d.length){const D=new Float32Array(this.d.length*2);D.set(this.d);this.d=D}
    const D=this.d,m=this.m;let o=this.n++*POR;y+=h/2;
    for(let i=this.p,k=0;k<3;k++,i+=4,o+=4){D[o]=m[i]*w;D[o+1]=m[i+1]*h;D[o+2]=m[i+2]*d;D[o+3]=m[i+3]+m[i]*x+m[i+1]*y+m[i+2]*z}
    const c=color(col);D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=mat;return this;
  }
}

/* ---------- motor: WebGL ---------- */
const CAMARA=36*PI/180,LADO=512,RADIO=8.4; // inclinación de la cámara, lado del mapa de sombras y cuánto abarca en bloques
const norm=v=>{const l=hypot(...v);return v.map(x=>x/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const LUZ=norm([-.52,1.05,.5]),LU=norm(cruz([0,1,0],LUZ)),LV=cruz(LUZ,LU);
// Dibujitos de 5 por 5 para las caras de las cajas: ? 1 2 3 ! +
const SIGNOS=['####. ...## .###. ..... .##..','.##.. ###.. .##.. .##.. #####','####. ...## .###. ##... #####','####. ...## .###. ...## ####.','.###. .###. .###. ..... .###.','..#.. ..#.. ##### ..#.. ..#..'].map(s=>parseInt(s.replace(/ /g,'').replace(/\./g,'0').replace(/#/g,'1'),2)).join();
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 a;layout(location=3) in vec4 b;layout(location=4) in vec4 c;layout(location=5) in vec4 col;
uniform vec4 uE,uG;uniform vec2 uV,uC;uniform mat3 uL;uniform bool uSombra;
out vec3 vQ,vW,vS;flat out vec3 vT,vN,vC;flat out mat3 vM;flat out int vMat;
void main(){
  vec4 q=vec4(p,1.);vec3 w=vec3(dot(a,q),dot(b,q),dot(c,q));vW=w;w*=uG.wzw;
  mat3 R=mat3(uG.x,0.,-uG.y,0.,1.,0.,uG.y,0.,uG.x);vec3 r=R*w;
  vec3 s=(r-vec3(0.,1.,0.))*uL/${RADIO.toFixed(1)};vS=s*.5+.5;
  if(uSombra){gl_Position=vec4(s.xy,-s.z,1.);return;}
  float x=(r.x-r.z)*.70711,d=(r.x+r.z)*.70711;
  vec2 e=uE.xy+uE.z*vec2(x,d*uC.y-r.y*uC.x);
  gl_Position=vec4(e.x/uV.x*2.-1.,1.-e.y/uV.y*2.,uE.w-(r.y*uC.y+d*uC.x)*.0016,1.);
  vec3 X=vec3(a.x,b.x,c.x),Y=vec3(a.y,b.y,c.y),Z=vec3(a.z,b.z,c.z);vT=max(vec3(length(X),length(Y),length(Z)),1e-4);
  vM=R*mat3(X/vT.x,Y/vT.y,Z/vT.z);vQ=p*vT;vN=n;vC=col.rgb;vMat=int(col.a+.5);
}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vQ,vW,vS;flat in vec3 vT,vN,vC;flat in mat3 vM;flat in int vMat;
uniform sampler2DShadow uM;uniform vec4 uK;uniform vec3 uSol,uCielo;
out vec4 o;
const int SIGNOS[6]=int[6](${SIGNOS});
float ruido(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float signo(vec2 uv,int k){ivec2 c=ivec2(floor(uv*7.))-1;if(c.x<0||c.y<0||c.x>4||c.y>4)return 0.;return float((SIGNOS[k]>>(c.y*5+4-c.x))&1);}
void main(){
  vec3 C=vC,an=abs(vN),d=vT*.5-abs(vQ);float bv=min(.1,.28*min(vT.x,min(vT.y,vT.z))),brillo=0.,plano=0.;
  vec3 N=vN+(1.-an)*pow(clamp(1.-d/bv,0.,1.),vec3(1.5))*sign(vQ)*.85;
  vec2 uv=an.y>.5?vQ.xz/vT.xz:an.x>.5?vec2(-vQ.z*vN.x,vQ.y)/vT.zy:vec2(vQ.x*vN.z,vQ.y)/vT.xy;uv+=.5;
  if(vMat==1&&vN.y>.5){ // los botones de los ladrillitos
    vec2 q=fract(vW.xz)-.5;float l=length(q),k=exp(-pow((l-.29)/.055,2.));N.xz+=q/max(l,.01)*k*.85;
    C*=1.+.07*smoothstep(.31,.27,l)-.2*smoothstep(.42,.3,length(q-vec2(.07,-.07)))*smoothstep(.29,.33,l);
    C*=.96+.08*ruido(floor(vW.xz));
  }else if(vMat==2){ // cuadraditos que van con la corriente; del borde para abajo, cascada
    vec2 c=vec2(vW.x*3.,(vW.z-vW.y)*1.6-uK.x);c.y+=ruido(vec2(floor(c.x),3.))*7.;float r=ruido(floor(c));
    C=mix(C,vec3(.75,.95,1.),r>.78?.75:r>.55?.22:0.);N=vN;brillo=.12;
  }else if(vMat==3){o=vec4(pow(C*1.05,vec3(.4545)),1.);return;}
  else if(vMat==4){
    float m=max(abs(uv.x-.5),abs(uv.y-.5));if(m>.39)C*=1.25;else{C*=m>.36?.55:.86;float s=signo(uv,0);C=mix(C,vec3(1.,.93,.7),s);brillo=s*.3;}
  }else if(vMat==5){if(fract((vQ.x+vQ.y+vQ.z)*1.1)<.5)C=vec3(.03,.035,.05);}
  else if(vMat==6&&vN.y>.5){ivec2 c=ivec2(floor(vW.xz/1.5+20.));if(((c.x+c.y)&1)==1)C*=vec3(.5,.78,.86);}
  else if(vMat==7){float s=fract((uv.x+uv.y*.8)*.9+.1);C=mix(C,vec3(1.),s<.16?.7:s<.24?.35:0.);brillo=.1;}
  else if(vMat>=10&&an.y<.5){float s=signo(uv,vMat-10);C=mix(C,vec3(1.),s);brillo=s*.25;}
  N=normalize(vM*N);
  float som=1.;
  if(uK.w>0.){som=0.;vec2 g=vec2(1.3/${LADO}.);float z=vS.z+.012;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)som+=texture(uM,vec3(vS.xy+vec2(i,j)*g,1.-z));som/=9.;}
  float sol=max(dot(N,uSol),0.)*som,rel=max(dot(N,vec3(.8,.15,.2)),0.);
  vec3 amb=mix(vec3(.38,.38,.46),vec3(.50,.59,.74),N.y*.5+.5);
  vec3 L=C*(amb+vec3(1.12,1.02,.84)*sol+rel*vec3(.24,.23,.24)+brillo);
  L+=pow(max(dot(N,normalize(uSol+vec3(.52,.68,.52))),0.),34.)*.16*som;
  L*=.9+.1*smoothstep(-.5,.25,vQ.y/vT.y)*(1.-an.y)+.1*an.y;
  L*=uK.y;L=mix(L,vec3(dot(L,vec3(.3,.5,.2)))*vec3(.8,.95,1.15),max(-uK.z,0.));L=mix(L,uCielo,abs(uK.z)*(uK.z<0.?.4:1.));
  o=vec4(pow(L,vec3(.4545)),1.);
}`;
const VC=`#version 300 es
out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.9999,1.);}`;
const FC=`#version 300 es
precision highp float;in vec2 u;uniform vec2 uV;uniform float uT;out vec4 o;
void main(){
  vec3 c=mix(vec3(.80,.95,1.),vec3(.40,.77,.99),smoothstep(0.,.55,u.y));c=mix(c,vec3(.13,.52,.93),smoothstep(.45,1.1,u.y));
  vec2 q=(u-vec2(.5,.42))*uV/uV.y;float a=atan(q.y,q.x)*9./3.14159+uT*.12,r=length(q);
  c+=.035*step(.5,fract(a))*smoothstep(1.3,.15,r);c+=vec3(.12,.1,.05)*smoothstep(.75,0.,r);
  o=vec4(c,1.);
}`;
let gl=null,P={},cubo,fbSombra,turno=0;
function programa(v,f){
  const p=gl.createProgram();
  for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}
  return{p,u};
}
function prenderGL(){
  P={caja:programa(VS,FS),cielo:programa(VC,FC)};
  const V=[];
  for(let e=0;e<3;e++)for(const s of [-1,1]){
    const n=[0,0,0];n[e]=s;const q=(a,b)=>{const v=[0,0,0];v[e]=s*.5;v[(e+1)%3]=a*s;v[(e+2)%3]=b;return[...v,...n]};
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]])V.push(...q(a,b));
  }
  cubo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cubo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
  fbSombra=gl.createFramebuffer();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.CULL_FACE);
  for(const e of TODAS)e.gpu=e.sombra=null;
}
// El mapa de sombras de cada isla: lo que ve el sol
function nuevaSombra(){
  const s=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,LADO,LADO);
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  return s;
}
// Un lote en la placa: el buffer y cómo se lee
function subir(gpu,L,fijo){
  if(!gpu){
    gpu={vao:gl.createVertexArray(),buf:gl.createBuffer(),cap:0};gl.bindVertexArray(gpu.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,cubo);for(const i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
    gl.bindBuffer(gl.ARRAY_BUFFER,gpu.buf);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i+2);gl.vertexAttribPointer(i+2,4,gl.FLOAT,false,POR*4,i*16);gl.vertexAttribDivisor(i+2,1)}
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gpu.buf);
  if(L.n>gpu.cap||fijo){gpu.cap=fijo?L.n:L.d.length/POR;gl.bufferData(gl.ARRAY_BUFFER,fijo?L.d.subarray(0,L.n*POR):L.d.byteLength,fijo?gl.STATIC_DRAW:gl.DYNAMIC_DRAW)}
  if(!fijo&&L.n)gl.bufferSubData(gl.ARRAY_BUFFER,0,L.d,0,L.n*POR);
  gpu.n=L.n;return gpu;
}
const pintarLote=q=>{if(q?.n){gl.bindVertexArray(q.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,36,q.n)}};
const luzM=new Float32Array([...LU,...LV,...LUZ]); // por columnas: un vector fila por esta matriz da sus coordenadas vistas desde el sol
const LD=new Lote(); // el de lo que se mueve: se arma de nuevo en cada cuadro
function pintar(lista,W,H,px,t){
  const {p,u}=P.caja;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(P.cielo.p);gl.uniform2f(P.cielo.u.uV,W,H);gl.uniform1f(P.cielo.u.uT,t);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
  gl.useProgram(p);gl.uniform2f(u.uV,W,H);gl.uniform2f(u.uC,cos(CAMARA),sin(CAMARA));gl.uniformMatrix3fv(u.uL,false,luzM);gl.uniform3fv(u.uSol,LUZ);gl.uniform3f(u.uCielo,.36,.68,.9);gl.uniform1i(u.uM,0);
  turno++;
  lista.forEach((e,i)=>{
    gl.uniform4f(u.uG,cos(e.giro),sin(e.giro),e.alto,2-e.alto);
    // las que están tranquilas renuevan la sombra cada tres cuadros: se mueven tan despacio que no se nota
    if(e.def.sombra!==false&&(!e.sombra||e.a>.02||(turno+e.i)%3===0)){
      e.sombra||=nuevaSombra();gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbSombra);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,e.sombra,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.viewport(0,0,LADO,LADO);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(u.uSombra,1);pintarLote(e.gpu.fijo);pintarLote(e.gpu.suelto);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    }
    gl.bindTexture(gl.TEXTURE_2D,e.sombra);gl.uniform1i(u.uSombra,0);
    gl.uniform4f(u.uE,e.px,e.py,e.esc,.93-1.86*(i+1)/(lista.length+1));gl.uniform4f(u.uK,e.corre,e.brillo,e.velo,e.def.sombra===false?0:1);
    pintarLote(e.gpu.fijo);pintarLote(e.gpu.suelto);
  });
}

/* ---------- los muñecos ---------- */
// Los jugadores son adultos: cabeza chica, espalda ancha, piernas largas, ceño, barba y vincha del color de cada uno (gorra)
const PIEL='#eebb80',PELO='#4e2d15',BARBA='#b98550',VERDE='#86bd55',GORRAS=['#ff8a3d','#4aa8ff','#5be08f','#f2c94c'],ROPAS=['#2673ee','#e8475b','#8a56e0','#16a394'];
// a: para dónde mira. fase y paso: el andar. brazos: bajos, zombi, arriba, saluda, lleva o un número (los dos a ese ángulo).
// vuelta y tumbo: dar vueltas en el aire. pieza(k): cuánto más arriba está cada pieza, o null si todavía no llegó
function muneco(L,o){
  const {x=0,y=0,z=0,a=0,fase=0,paso=0,esc=1,brazos='bajos',ropa=ROPAS[0],gorra=GORRAS[0],zombi=false,mira=0,vuelta=0,tumbo=0,pieza,pantalon=zombi?'#4a4668':'#2b3a63',estira=1}=o;
  const G=!zombi,pi=G?.98:.72,to=G?.92:.78,ho=pi+to-(G?.06:.08),an=G?.7:.6,piel=zombi?VERDE:PIEL,s=sin(fase)*paso,k=i=>pieza?pieza(i):0;let c;
  L.g().mover(x,y+abs(cos(fase))*paso*.13,z).girarY(a).escalar(esc*(2-estira),esc*estira,esc*(2-estira));
  if(vuelta||tumbo)L.mover(0,1.2,0).girarX(vuelta).girarZ(tumbo).mover(0,-1.2,0);
  if(zombi)L.girarZ(sin(fase)*.09);
  for(const l of [-1,1])if((c=k(l<0?0:1))!==null)L.g().mover(l*.22,pi+c,0).girarX(s*l*(G?.8:.95)).caja(0,-pi,0,.38,pi,.42,pantalon).caja(0,-pi-.02,.05,.42,G?.28:.2,.54,zombi?'#35324e':'#4a3226').v();
  if((c=k(2))!==null){if(G)L.caja(0,pi+c,0,.84,.5,.48,ropa).caja(0,pi+.42+c,0,1.06,.5,.56,ropa);else L.caja(0,.72+c,0,.86,.78,.5,ropa);if(zombi)L.caja(.2,.72+c,.03,.3,.26,.5,piel);else L.caja(0,pi+c,.01,.87,.13,.51,'#3a2a22').caja(0,pi-.01+c,.03,.2,.15,.51,'#ffd23f')}
  for(const l of [-1,1])if((c=k(l<0?3:4))!==null){
    let q=-s*l*.95,r=l*.06;
    if(brazos==='zombi')q=-1.45+sin(fase*1.3+l)*.16;else if(brazos==='arriba'){q=PI;r=l*(.42+sin(fase*2+l)*.22)}else if(brazos==='saluda'&&l>0){q=PI;r=.4+sin(fase*2.2)*.4}
    else if(brazos==='lleva'){q=-1.5;r=-l*.22}else if(typeof brazos==='number')q=brazos;
    L.g().mover(l*an,ho+c,0).girarX(q).girarZ(r).caja(0,-.4,0,G?.36:.32,.5,G?.4:.36,ropa).caja(0,G?-.86:-.74,0,.3,G?.48:.36,.34,piel).v();
  }
  if((c=k(5))!==null){
    L.g().mover(0,pi+to+.02+c,0).girarY(mira);
    if(zombi)L.girarX(.08+sin(fase*.7)*.06).girarZ(.04);else L.escalar(.76,.78,.76);
    L.caja(0,0,0,.92,.86,.86,piel);
    if(zombi){
      // ojos amarillos, el ceño en escalón (más bajo hacia la nariz) y los dientes salteados
      for(const l of [-1,1])L.caja(l*.22,.38,.42,.26,.2,.05,'#ffe14a').caja(l*.18,.38,.44,.11,.14,.05,'#22202e').caja(l*.13,.5,.45,.2,.11,.07,'#2f4f1f').caja(l*.32,.58,.45,.2,.11,.07,'#2f4f1f');
      L.caja(0,.08,.42,.6,.2,.05,'#3b1a2e');for(const x of [-.22,0,.22])L.caja(x,.19,.43,.11,.09,.06,'#fffbe0');for(const x of [-.11,.11])L.caja(x,.08,.43,.11,.08,.06,'#fffbe0');
      L.caja(-.16,.86,-.1,.34,.12,.4,'#4d7a35').caja(.12,.86,.1,.2,.2,.22,'#4d7a35');
    }else{
      for(const l of [-1,1])L.caja(l*.21,.36,.42,.24,.14,.05,'#ffffff').caja(l*.17,.36,.44,.11,.14,.05,'#22202e').caja(l*.13,.47,.45,.2,.1,.07,PELO).caja(l*.31,.52,.45,.2,.1,.07,PELO);
      L.caja(0,-.02,.05,.95,.3,.82,BARBA).caja(0,.13,.44,.34,.07,.05,'#7a2f2a').caja(0,.27,.44,.13,.14,.1,'#e2ad72').caja(0,.02,-.1,.98,.7,.72,PELO);
      if((c=k(6))!==null)L.caja(0,.62+c,0,1.02,.15,.96,gorra).caja(-.3,.56+c,-.56,.14,.13,.3,gorra).caja(0,.77+c,-.02,.98,.16,.92,PELO).caja(-.26,.88+c,.16,.3,.2,.3,PELO).caja(.14,.88+c,.22,.32,.26,.3,PELO).caja(.3,.88+c,-.2,.28,.18,.3,PELO).caja(-.12,.88+c,-.22,.34,.24,.34,PELO);
    }
    L.v();
  }
  L.v();
}
// El segundo jugador en las islas de los mapas: cae del cielo cuando se elige jugar de a dos (par: de 0 a 1)
const segundo=(L,par,o)=>{if(par>.02)muneco(L,{ropa:ROPAS[1],gorra:GORRAS[1],...o,y:(o.y||0)+9*(1-rebota(par)),esc:min(1,par*3)})};
const ZOMBIS=['#7b5aa6','#c04a4a','#4b7f9e','#b8863b'];
const zombi=(L,o,i=0)=>muneco(L,{zombi:true,brazos:'zombi',ropa:ZOMBIS[i%4],...o});

/* ---------- cosas sueltas ---------- */
const cajon=(L,x,y,z,l=1,col='#d98a35')=>L.caja(x,y,z,l,l,l,col,M.cajon);
function rombo(L,x,y,z,t){L.g().mover(x,y+sin(t*3)*.12,z).girarY(t*2.4);for(const [k,l] of [[0,.16],[.14,.36],[.28,.54],[.42,.36],[.56,.16]])L.caja(0,k,0,l,.15,l,'#7dff5a',M.luz);L.v()} // el que se está usando
// Lo que salta de un golpe: n cubitos desde (x,y,z), a los t segundos
function estallido(L,x,y,z,t,n,cols,{fuerza=3.4,dura=.9,tam=.24,sube=1}={}){
  if(t<=0||t>=dura)return;
  for(let i=0;i<n;i++){const a=azar(i+1)*7,f=fuerza*(.5+azar(i+40)*.6),l=tam*(1-t/dura)*(.6+azar(i+9)*.8);
    L.g().mover(x+cos(a)*f*t,y+f*sube*1.3*t-6.5*t*t,z+sin(a)*f*t).girarY(a+t*8).girarX(t*9).caja(0,-l/2,0,l,l,l,cols[i%cols.length],M.luz).v()}
}
const FIESTA=['#ff5a6e','#ffd23f','#4ad66d','#4aa8ff','#c77dff','#ffffff'];
function papelitos(L,t,n,r,alto){for(let i=0;i<n;i++){const f=(t*.45+azar(i))%1,a=azar(i+7)*7,q=r*azar(i+3)**.5;L.g().mover(cos(a)*q+sin(t*3+i)*.2,alto*(1-f),sin(a)*q).girarX(t*6+i).girarZ(t*4+i*2).caja(0,0,0,.24,.05,.16,FIESTA[i%6],M.luz).v()}}
function humo(L,x,y,z,t,n,col='#ffffff',vel=.5,tam=.6){for(let i=0;i<n;i++){const f=(t*vel+i/n)%1,l=tam*sin(min(1,f*1.6+.2)*PI*.5)*(1-f**3);L.g().mover(x+f*f*.9+sin(i*9+t)*.1,y+f*2.3,z-f*f*.9).girarY(i+t*.6).caja(0,0,0,l,l,l,col).v()}}
// Una isla: la capa de arriba y piedras que se van achicando para abajo
function isla(L,n,m,arriba,{mat=M.boton,tierra=['#b0723f','#9c6235','#c08049'],hondo=3}={}){
  if(arriba)L.caja(0,-.55,0,n,.55,m,arriba,mat);
  for(let k=0;k<hondo;k++){
    const q=k*.8+.12,a=n/2-q,b=m/2-q,l=k?1.15:1;if(a<.5||b<.5)break;
    const nx=max(1,Math.round(a*2/l)),nz=max(1,Math.round(b*2/l)),w=a*2/nx,d=b*2/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const borde=i===0||j===0||i===nx-1||j===nz-1;if(!borde)continue;
      const r=azar(i*7+j*13+k*31+n),h=.75+r*.55;if(k&&r<.12)continue;
      const x=-a+(i+.5)*w,z=-b+(j+.5)*d;
      L.caja(x,-.5-k*.85-h,z,w,h+.05,d,k>1?['#8d8ea3','#7b7c93','#9c9db0'][floor(r*3)]:tierra[floor(r*3)]);
    }
  }
}
function pino(L,x,z,e=1,mec=0){L.g().mover(x,0,z).escalar(e).caja(0,0,0,.36,.7,.36,'#8a5a32').girarX(mec);for(const [y,l,c] of [[.55,1.7,'#1f8a4c'],[1.15,1.35,'#27a05a'],[1.75,1,'#33b568'],[2.35,.55,'#5ad184']])L.caja(0,y,0,l,.62,l,c);L.v()}
function arbol(L,x,z,e=1){L.g().mover(x,0,z).escalar(e).caja(0,0,0,.4,1.1,.4,'#8a5a32').caja(0,1,0,1.6,1.1,1.6,'#3fae49').caja(-.1,2,.05,1.05,.6,1.05,'#5cc862').caja(.75,1.2,.3,.5,.6,.7,'#4dbb55').v()}
function casa(L,x,z,w,d,pared,techo,puerta){
  L.g().mover(x,0,z).caja(0,0,0,w,2.1,d,pared).caja(0,0,0,w+.14,.25,d+.14,'#9aa0ad');
  for(let k=0;k<4;k++)L.caja(0,2.05+k*.38,0,w+.5-k*.06,.42,d+.5-k*(d+.5)/4.4,k%2?techo[0]:techo[1]);
  L.caja(w*.28,2.6,-d*.2,.45,1.3,.45,'#b5654a');
  L.caja(-w*.22,.2,d/2,.72,1.3,.12,puerta).caja(-w*.22+.2,.75,d/2+.06,.1,.12,.06,'#ffd23f').caja(-w*.22,0,d/2+.25,.95,.16,.5,'#c9ccd6');
  L.caja(w*.22,.8,d/2,.86,.8,.1,'#ffffff').caja(w*.22,.9,d/2+.03,.64,.6,.1,'#8fdcff',M.vidrio);
  for(const q of [-1,1])L.caja(w/2,.8,q*d*.22,.1,.8,.74,'#ffffff').caja(w/2+.03,.9,q*d*.22,.1,.6,.54,'#8fdcff',M.vidrio);
  L.v();
}
function auto(L,x,z,t,on){
  const s=on?abs(sin(t*11))*.09:0;L.g().mover(x,.05,z);
  for(const a of [-.85,.85])for(const b of [-.52,.52])L.caja(a,0,b,.52,.52,.24,'#23252e').caja(a,.15,b*1.08,.2,.22,.24,'#d8dbe4');
  L.mover(0,s,0).caja(0,.24,0,2.6,.56,1.16,'#ffb21f').caja(-.12,.78,0,1.45,.52,1.02,'#ffc94a').caja(-.12,.84,0,1.2,.38,1.06,'#9be3ff',M.vidrio).caja(-.12,.84,0,1.5,.36,.8,'#9be3ff',M.vidrio);
  for(const b of [-.36,.36])L.caja(1.3,.42,b,.08,.2,.24,on&&sin(t*16)>0?'#fff7b0':'#fffbe6',M.luz).caja(-1.3,.42,b,.08,.18,.22,'#ff4050',on?M.luz:0);
  L.v();
}
// En una vuelta ovalada: posición y para dónde mira
const ovalo=(f,cx,cz,rx,rz)=>{const a=f*2*PI;return{x:cx+cos(a)*rx,z:cz+sin(a)*rz,a:Math.atan2(-sin(a)*rx,cos(a)*rz)}};
const girar=(a,b,k)=>a+(((b-a)%(2*PI)+3*PI)%(2*PI)-PI)*k;
const ir=(de,a,k)=>({x:mezcla(de.x,a.x,k),z:mezcla(de.z,a.z,k),a:girar(de.a,a.a,k)});

/* ---------- las escenas ----------
   fijo(L): lo que no se mueve, se sube una vez. mover(L,s): lo demás, en cada cuadro. Adentro de s: t, el reloj; h, los segundos desde
   que la apuntaron; a, de 0 a 1 cuánto está despierta; mira, para dónde está el mouse. ancho: bloques que entran en el botón; centro: a qué alto va */
const E={};
E.barrio={ancho:12,pose:.9,sonido:['zombie_herido',240,.12,'triangle',.05,.6],
  fijo(L){
    isla(L,9,9,'#76cf4a');
    L.caja(0,0,2.35,9,.07,3,'#5d6270').caja(0,0,.72,9,.14,.34,'#d5d8e0').caja(0,0,4.05,9,.14,.34,'#d5d8e0');for(let i=0;i<5;i++)L.caja(-3.7+i*1.85,.03,2.35,.95,.07,.2,'#ffd84a');
    casa(L,-2.4,-1.8,2.9,2.7,'#fff0d2',['#ee5a43','#d9452f'],'#2f7fd1');casa(L,2.15,-2,2.7,2.5,'#cfeaff',['#22b8a2','#179a87'],'#e2673a');
    arbol(L,-.1,-3.3,.95);arbol(L,-4,.1,.6);
    L.caja(4.1,.1,.72,.16,2.6,.16,'#3c4152').caja(3.9,2.65,.72,.7,.16,.2,'#3c4152').caja(3.68,2.45,.72,.34,.22,.34,'#fff2a8',M.luz);
    for(let i=0;i<4;i++)L.caja(-.7+i*.5,0,-.35,.14,.7,.14,'#ffffff');L.caja(.05,.42,-.35,2,.12,.08,'#ffffff');
  },
  mover(L,{t,h,a,mira,par}){
    auto(L,.1,2.35,t,a>.5);
    const k=fino(a*1.3),f=h*.36,p=ir({x:2.6,z:3.5,a:.75},ovalo(f+.12,.1,2.3,2.7,1.45),k),salto=k*max(0,sin(h*5.2))*.5;
    muneco(L,{...p,y:.07+salto+(1-k)*max(0,sin(t*2.6))*.12,fase:k>.1?h*15:t*3,paso:k,mira:mira*(1-k)-k*.9,brazos:k>.4?'arriba':'saluda'});
    const s2=k*max(0,sin(h*5.2+1.8))*.5;segundo(L,par,{...ir({x:3.9,z:2.2,a:.6},ovalo(f+.25,.1,2.3,2.7,1.45),k),y:.07+s2+(1-k)*max(0,sin(t*2.6+2))*.12,fase:k>.1?h*15+2:t*3+2,paso:k,mira:mira*(1-k)-k*.9,brazos:k>.4?'arriba':'bajos'});
    [[-2.2,.05,.6],[-3.6,3.3,1.1],[.3,-.05,.5]].forEach(([x,z,q],i)=>{ // esperan medio dormidos; al apuntar, atrás del muñeco
      const p=ir({x,z,a:q+sin(t*.7+i)*.4},ovalo(f-.06-i*.13,.1,2.3,2.7,1.5),k);
      zombi(L,{...p,y:.07,fase:k>.1?h*11+i*2:t*1.6+i,paso:k*.9+.12*(1-k),brazos:k>.3?'zombi':-.25},i);
    });
  }};
E.fabrica={ancho:12,pose:1,sonido:['mina',300,.08,'square',.04,.7],
  fijo(L){
    isla(L,9,9,'#aeb7c4',{mat:0,tierra:['#7a8396','#6a7386','#8a93a6']});
    for(const [x,z,w,d] of [[0,4.3,8.8,.3],[4.3,0,.3,8.8]])L.caja(x,0,z,w,.06,d,'#ffd23f',M.rayas);
    // la máquina: por la boca de la derecha salen las cajas
    L.caja(-2.5,0,-2.6,3.4,.4,3.2,'#ffd23f',M.rayas).caja(-3.7,3.2,-3.6,.8,2.1,.8,'#c25b4a').caja(-3.7,5.1,-3.6,1,.3,1,'#ffffff');
    for(const [x,z,w,d] of [[1.4,-2.6,4.6,1.5],[3,1,1.5,6.6]])L.caja(x,0,z,w,.5,d,'#4a5063');
    L.caja(1.35,.5,-3.3,4.7,.2,.16,'#ffb21f').caja(.95,.5,-1.9,3,.2,.16,'#ffb21f').caja(3.7,.5,.55,.16,.2,7.6,'#ffb21f').caja(2.3,.5,1.2,.16,.2,6.2,'#ffb21f');
    cajon(L,-3.4,0,1.2,1.25);cajon(L,-3.5,0,2.6,1.25);cajon(L,-3.45,1.25,1.8,1.2,'#c97a2b');cajon(L,-1.95,0,.6,1.1,'#e39a45');
  },
  mover(L,{t,h,a,mira,corre,par}){
    const k=fino(a),ritmo=corre*1.1,golpe=max(0,cos((ritmo%1)*2*PI))**4*(.25+.75*k);
    L.g().mover(-2.5,.4,-2.6).escalar(1+golpe*.07,1-golpe*.13,1+golpe*.07);
    L.caja(0,0,0,3.1,2.6,2.9,'#2f9fd0').caja(0,2.6,0,2.5,.4,2.3,'#5cc4ec').caja(.7,3,.5,.5,.4,.5,a>.4&&sin(t*14)>0?'#ff4050':'#c8344a',M.luz);
    L.caja(1.5,.1,0,.3,1.7,1.7,'#ffb21f').caja(1.58,.15,0,.3,1.45,1.35,'#1d2233');
    L.caja(-.95,1.7,1.45,.5,.5,.1,'#fff2a8',M.luz).caja(-.2,1.7,1.45,.5,.5,.1,'#7dff5a',M.luz);
    for(const [x,y,l,v] of [[-.7,.75,.8,1],[.45,.85,.62,-1.3]]){L.g().mover(x,y,1.55).girarZ(corre*2.2*v);for(let i=0;i<3;i++)L.g().girarZ(i*PI/3).caja(0,-l*.75,0,.3,l*1.5,.22,'#ffd84a').v();L.caja(0,-.2,.1,.4,.4,.2,'#8a5a1a').v()}
    L.v();
    humo(L,-3.7,5.4,-3.6,t,5,'#f4f6fb',.35+.4*k,.95);
    // la cinta: primero por el fondo y después para adelante
    const LARGO1=3.9,LARGO=10.4,en=d=>d<LARGO1?{x:-.9+d,z:-2.6}:{x:3,z:-2.6+d-LARGO1};
    for(let i=0;i<15;i++){const d=(corre*1.4+i*LARGO/15)%LARGO,p=en(d);L.caja(p.x,.47,p.z,d<LARGO1?.36:1.35,.09,d<LARGO1?1.35:.36,i%2?'#6d7489':'#7f879d')}
    let salto=0,salto2=0;
    for(let i=0;i<4;i++){
      const d=(corre*1.4+i*LARGO/4)%LARGO,p=en(d),fin=max(0,d-LARGO+.5),nace=fino(d/.5);salto=max(salto,1-abs(d-8.1)/1.35);salto2=max(salto2,1-abs(d-6)/1.35);
      L.g().mover(p.x,.56-fin*fin*9,p.z+fin*.5).girarX(fin*2.4).escalar(nace);if(i===3&&k>.5)zombi(L,{a:PI/4,fase:h*9,brazos:'arriba',ropa:ZOMBIS[0]});else cajon(L,0,0,0,.95,i%2?'#e39a45':'#d98a35');L.v();
    }
    // al apuntar se sube a la cinta y salta las cajas que vienen
    const p=ir({x:.7,z:1.6,a:.8},{x:3,z:1.6,a:PI},k),s=k*sin(entre(salto)*PI*.5);
    muneco(L,{...p,y:.52*k+s*2+sin(entre(a*1.1)*PI)*.9*(k<.98),fase:k>.2?h*15:t*3,paso:k*(s>.2?.35:1),mira:mira*(1-k),brazos:s>.15?'arriba':'bajos'});
    const s2=k*sin(entre(salto2)*PI*.5);segundo(L,par,{...ir({x:1.9,z:.2,a:.7},{x:3,z:-.5,a:PI},k),y:.52*k+s2*2+sin(entre(a*1.1)*PI)*.9*(k<.98),fase:k>.2?h*15+2:t*3+2,paso:k*(s2>.2?.35:1),mira:mira*(1-k),brazos:s2>.15?'arriba':'bajos'});
    zombi(L,{x:-.4,z:3.2,a:k>.3?1.3:.6+sin(t*.8)*.3,y:k*abs(sin(h*7))*.4,fase:k>.2?h*8:t*1.6,paso:.12,brazos:k>.3?'arriba':-.25},1);
  },corre:[.35,2.1]};
E.trinchera={ancho:12,pose:1.15,sonido:['lanzar',130,.25,'sawtooth',.04,.7],
  fijo(L){
    isla(L,9,9,'#8a6540',{mat:0,tierra:['#8f6238','#7d5530','#a06f42']});
    const zanja=(i,j)=>(j>=5&&j<=6)||(i>=2&&i<=3&&j<=6);
    for(let j=0;j<9;j++)for(let i=0;i<9;i++)if(!zanja(i,j)){let w=1;while(i+w<9&&!zanja(i+w,j))w++;L.caja(i-4.5+w/2,0,j-4,w,1.05+azar(j)*.02,1,j%2?'#93ad45':'#a0ba4d',M.boton);i+=w-1}
    for(let i=0;i<9;i++)L.caja(i-4,0,2,.78,.08,1.5,i%2?'#b88a55':'#a87a48');for(let j=0;j<5;j++)L.caja(-1.5,0,j-4,1.5,.08,.78,j%2?'#b88a55':'#a87a48');
    const bolsa=(x,z,hor,y=1.05)=>L.caja(x,y,z,hor?.86:.5,.36,hor?.5:.86,(x+z*3+9)%2<1?'#e8d6a0':'#d9c48a');
    for(let i=0;i<9;i++){if(i<2||i>3)bolsa(i-4,.3,1);bolsa(i-4,2.75+.5,1)}for(let i=0;i<5;i++){if(i>0)bolsa(i-.4,.3,1,1.4)}for(let j=0;j<4;j++){bolsa(-2.75,j-3.9,0);bolsa(-.25,j-3.9,0)}
    for(const [x,z,q] of [[2.4,-2.6,.3],[-3.7,-1.2,1.2]])for(const s of [-1,1])L.g().mover(x,1.6,z).girarY(q).girarZ(s*.8).caja(0,-.85,0,.2,1.7,.2,'#6b4a30').v();
    L.caja(4,1.05,-3.9,.14,2.2,.14,'#6b4a30');
  },
  mover(L,{t,h,a,mira,corre,par}){
    const k=fino(a*1.2),v=h%4.4,vuelta=h>4.4?v:h,entra=frena(vuelta/.55),sale=fino((v-1.3)/1.6);
    for(let i=0;i<4;i++)L.caja(4.05+i*.3+.15,2.5+sin(t*5+i)*.07,-3.9,.31,.65,.1,i%2?'#ff5a4a':'#e8453a'); // la bandera
    // el helicóptero espera atrás; al apuntar entra, frena en el medio, suelta la caja y sigue
    const hx=mezcla(1.8,mezcla(h>4.4?mezcla(-9,-.2,entra):mezcla(1.8,-.2,entra),12,sale),k),hz=mezcla(-2.4,.5,k*(h>4.4?1:entra)),hy=3.05+sin(t*2.2)*.18+sale*2*k;
    L.g().mover(hx,hy,hz).girarY(mezcla(-.5,0,k)).girarZ(-.16*k*cos(min(1,vuelta)*PI)*(1-sale)-.2*sale*k).girarX(sin(t*3)*.05);
    L.caja(0,0,0,2.2,1.25,1.3,'#4f8a5b').caja(-.1,1.2,0,1.5,.25,.9,'#437a4f').caja(.95,.2,0,.75,.85,1.12,'#9be3ff',M.vidrio).caja(.8,-.05,0,1,.3,1.2,'#437a4f').caja(-2,.6,0,2.2,.42,.4,'#4f8a5b').caja(-2.95,.6,0,.45,1.15,.2,'#ff8a3d').caja(-.3,.35,.66,.75,.75,.06,'#ffd23f',M.mas).caja(0,-.35,.6,2.2,.12,.14,'#2c3340').caja(0,-.35,-.6,2.2,.12,.14,'#2c3340').caja(.4,-.3,.6,.12,.35,.12,'#2c3340').caja(-.5,-.3,.6,.12,.35,.12,'#2c3340');
    L.caja(0,1.4,0,.2,.35,.2,'#2c3340').g().mover(0,1.72,0).girarY(corre*3).caja(0,0,0,5,.08,.34,'#3a4152').caja(0,0,0,.34,.08,5,'#3a4152').v();
    L.g().mover(-2.95,1,.18).girarZ(corre*4).caja(0,-.5,0,.16,1,.06,'#e9edf5').v();
    L.v();
    // la caja con paracaídas
    const q=(v-.26)/.6,cae=entre(q),piso=.08,cx=-.2,cz=2,y=mezcla(3,piso,cae**1.4),fiesta=v-.95;
    if(a>.3&&q>0&&v<4.2){
      if(fiesta<0){cajon(L,cx,y,cz,1.05);
        const p=entre(q*6)*(1-fino((q-1.05)*4));if(p>.02)L.g().mover(cx,y+1.05,cz).escalar(p,p,p).caja(-.4,0,0,.05,.8,.05,'#ffffff').caja(.4,0,0,.05,.8,.05,'#ffffff').caja(0,.75,0,2.1,.3,1.7,'#ffffff').caja(0,1,0,1.5,.3,1.3,'#ff5a4a').caja(-1.15,.55,0,.4,.3,1.2,'#ff5a4a').caja(1.15,.55,0,.4,.3,1.2,'#ff5a4a').v()}
      else{estallido(L,cx,1.2,cz,fiesta,26,FIESTA,{fuerza:4.4,tam:.36,dura:1});L.g().mover(cx-.1,3.5+sin(t*4)*.1,cz).girarY(PI/4+sin(h*3)*.5).escalar(1.5*rebota(fiesta*4));COSAS[['katana','bomba','curar','pistola'][floor(h/4.4)%4]](L,h);L.v()}
      if(q>1)estallido(L,cx,.2,cz,v-.86,10,['#e8d6a0','#ffffff'],{fuerza:2.2,dura:.5,sube:.3});
    }
    const corrio=k*fino((v-.05)/.85),x=mezcla(mezcla(3.4,2,fino(par)),1,corrio),alza=fiesta>0&&a>.3;
    const el=i=>({x:(alza?mezcla(1,-.1,fino(fiesta*4)):x)+i*1.55,z:2,y:.08+(alza?abs(sin(fiesta*6+i))*.7:0),a:mezcla(.5,-PI/2,corrio*(alza?1-fino(fiesta*3):1)),fase:k>.2?h*14:t*3,paso:k*(corrio>0&&corrio<1?1:0),mira:mira*(1-k),brazos:alza?'arriba':'bajos'});muneco(L,el(0));segundo(L,par,el(1));
    zombi(L,{x:-1.5+sin(t*.8)*.1,z:mezcla(-2.6,-.2,k*fino(h/2.5)),y:.08,a:.1,fase:k>.2?h*8:t*1.5,paso:.12+k*.5,brazos:k>.2?'zombi':-.3},2);
    zombi(L,{x:mezcla(-4,-3.1,k*fino(h/2)),z:2,y:.08,a:1.2,fase:k>.2?h*8+2:t*1.5,paso:.1+k*.5,brazos:k>.2?'zombi':-.3},0);
  },corre:[2.2,9]};
E.bosque={ancho:12,pose:.8,sonido:['cebo',420,.16,'sine',.05,.4],
  fijo(L){
    // el pasto son dos pedazos, con el río en el medio
    for(const [x,w] of [[-2.65,3.7],[3.05,2.9]])L.caja(x,-.55,0,w,.55,9,'#5cb947',M.boton);
    isla(L,9,9,null);
    L.caja(.4,-.62,0,2.4,.2,9,'#c9a566').caja(-.72,-.5,0,.2,.44,9,'#e2c68a').caja(1.52,-.5,0,.2,.44,9,'#e2c68a');
    L.caja(.4,-.42,.1,2.05,.24,9,'#2f9be8',M.agua).caja(.4,-4.1,4.68,2.05,3.9,.3,'#2f9be8',M.agua);
    // la cabaña de troncos
    L.g().mover(-2.8,0,-2);for(let k=0;k<5;k++)L.caja(0,k*.42,0,2.7+(k%2)*.24,.42,2.5+((k+1)%2)*.24,k%2?'#a8693a':'#955a2f');
    for(let k=0;k<4;k++)L.caja(0,2.05+k*.4,0,3.3-k*.78,.44,3,k%2?'#6f3f2a':'#7f4a31');
    L.caja(-.75,2.5,-.7,.6,1.5,.6,'#9a9ba8').caja(0,.05,1.32,.75,1.4,.16,'#5a3420').caja(.2,.7,1.4,.1,.12,.1,'#ffd23f').caja(1.42,.8,.2,.14,.75,.8,'#fff2a8',M.luz).v();
    // el puente
    for(let i=0;i<6;i++)L.caja(-.85+i*.5,.02+(i&&i<5?.12:0),-1.4,.46,.14,1.3,i%2?'#c98f52':'#b87f45');for(const z of [-2,-.8]){L.caja(-.95,0,z,.16,.8,.16,'#8a5a32').caja(1.75,0,z,.16,.8,.16,'#8a5a32').caja(.4,.62,z,2.8,.12,.12,'#a8703f')}
    pino(L,3.3,-3.5,1.05);pino(L,-3.9,2.9,.75);L.caja(-1.6,0,3.6,.5,.35,.5,'#9a9ba8').caja(2.4,0,3.9,.6,.4,.5,'#9a9ba8');
    for(const [x,z,c] of [[-2.2,1.4,'#ff7ab0'],[-3.2,.9,'#ffd23f'],[2.2,.6,'#ffffff'],[3.6,1.4,'#ff7ab0'],[-1.4,.7,'#ffffff']])L.caja(x,0,z,.08,.3,.08,'#2f8a3a').caja(x,.28,z,.24,.18,.24,c);
  },
  mover(L,{t,h,a,mira,par}){
    const k=fino(a);
    pino(L,3.75,-1,.85,sin(t*1.3)*.03*(1+3*k));pino(L,-4,-.1,.7,sin(t*1.5+1)*.03*(1+3*k));
    humo(L,-3.55,4,-2.7,t,4,'#ffffff',.3+.3*k,.7);
    for(let i=0;i<8;i++){const f=(t*(1.2+k)+i/8)%1;L.g().mover(.4+(azar(i)-.5)*2.2,-4+f*1.1,4.9+f*.6).escalar((1-f)*(.5+.5*k)).caja(0,0,0,.5,.5,.5,'#e8f8ff').v()} // espuma
    // por el río: el patito, y al apuntar también los zombies. Al final caen por la cascada
    const flota=(d,fn)=>{const c=max(0,d-9.2),z=min(d-4.5,4.75)+min(c,.4)*.6;L.g().mover(.4+sin(d*1.4)*.22,-.28+sin(d*3+t*2)*.05-c*c*.75,z).girarX(min(1.2,c*.8));fn(c);L.v()};
    flota((t*.8*(1-k)+(h*3.6+4.5)*k)%12.5,()=>L.g().girarY(sin(t)*.5+.3).caja(0,0,0,.62,.42,.8,'#ffd23f').caja(0,.38,.26,.46,.44,.44,'#ffd23f').caja(0,.46,.54,.3,.12,.2,'#ff8a3d').caja(-.15,.62,.48,.08,.1,.05,'#22202e').caja(.15,.62,.48,.08,.1,.05,'#22202e').v());
    if(k>.02)for(let i=0;i<3;i++)flota((h*3.6+7.3-i*3.9+11.7)%11.7+.2,c=>zombi(L,{y:-1,a:sin(h*3+i)*.8,fase:h*9+i,brazos:'arriba',esc:min(1,k*1.4),tumbo:sin(h*4+i)*.25},i));
    else zombi(L,{x:.4,z:-1.4,y:.25,a:PI/4+sin(t*.6)*.5,fase:t*1.6,paso:.1,brazos:-.3},0);
    // y él los mira pasar, muerto de risa
    const s=abs(sin(h*7));muneco(L,{x:2.7,z:2.3,y:k*s*.8,a:mezcla(.5,-.7,k),fase:k>.2?h*7:t*3,brazos:k>.3?'arriba':'saluda',mira:mira*(1-k),estira:1+k*(s-.4)*.12});
    segundo(L,par,{x:-1.7,z:2.2,y:k*abs(sin(h*7+1.2))*.8,a:mezcla(.8,1.1,k),fase:k>.2?h*7+1:t*3+2,brazos:k>.3?'arriba':'bajos',mira:mira*(1-k)});
  },corre:[1.3,7]};
E.shopping={ancho:12,pose:.9,sonido:['caja',660,.08,'square',.05],
  fijo(L){
    isla(L,9,9,'#efdcc0',{mat:M.baldosa,tierra:['#b9a8c4','#a897b5','#c7b8d0']});
    const local=(x,z,g,a,b)=>{ // vidriera, toldo a rayas y cartel
      L.g().mover(x,0,z).girarY(g).caja(0,0,0,3.7,3,1.3,b).caja(0,3,0,3.9,.22,1.5,a).caja(-.65,.25,.62,1.9,1.5,.12,'#8fdcff',M.vidrio).caja(.95,0,.62,1,1.8,.12,'#39415a').caja(.95,.1,.65,.8,1.6,.12,'#c8f0ff',M.vidrio);
      for(let i=0;i<7;i++)L.g().mover(-1.62+i*.54,1.95,.66).girarX(.5).caja(0,0,.3,.54,.12,.9,i%2?'#ffffff':a).v();
      L.caja(0,2.45,.66,2.6,.7,.12,a);return L};
    local(-2.2,-3.7,0,'#ff5a7a','#ffd6df').caja(-.6,2.6,.74,.34,.42,.1,'#ffffff').caja(0,2.6,.74,.34,.42,.1,'#ffd23f').caja(.6,2.6,.74,.34,.42,.1,'#7dff5a').v();
    local(2.2,-3.7,0,'#8a56e0','#e2d4ff').caja(-.3,2.75,.74,.7,.16,.1,'#ffffff').caja(-.3,2.6,.74,.16,.46,.1,'#ffffff').caja(.5,2.6,.74,.2,.2,.1,'#ff5a7a').caja(.8,2.82,.74,.2,.2,.1,'#ffd23f').v();
    local(-3.8,-.6,PI/2,'#16a394','#c9f3ec').caja(0,2.6,.74,.5,.42,.1,'#ffffff').v();
    // la fuente
    for(let i=0;i<12;i++){const a=i/12*2*PI;L.g().mover(1+cos(a)*1.5,0,1.1+sin(a)*1.5).girarY(-a).caja(0,0,0,.42,.6,.84,'#d6dbe6').v()}
    L.caja(1,0,1.1,2.5,.36,2.5,'#3fb4f0',M.agua).caja(1,.2,1.1,.55,.95,.55,'#c3c9d8').caja(1,1.1,1.1,1.05,.2,1.05,'#e3e7f0');
    for(const [x,z] of [[-3.8,3.8],[4,-1.7]])L.caja(x,0,z,.9,.6,.9,'#e2673a').caja(x,.55,z,.65,.6,.65,'#3fae49').caja(x+.1,1.1,z-.1,.45,.5,.45,'#5cc862');
  },
  mover(L,{t,h,a,mira,par}){
    const k=fino(a),alto=1+k*2.1;
    for(let i=0;i<22;i++){const f=(t*(.9+.25*k)+azar(i))%1,q=i*2.4,r=f*(.75+.35*k)*(i%3?1:.25),l=.3*(1-f*.45)*(.8+.4*k);L.caja(1+cos(q)*r,1.2+alto*4*f*(1-f)-f*f*.7,1.1+sin(q)*r,l,l,l,i%2?'#d9f4ff':'#7fd0ff',M.luz)}
    // de paseo en el carrito alrededor de la fuente, y los zombies atrás
    const f=h*.42,p=ir({x:-1.3,z:2.9,a:.9},ovalo(f+.3,1,1.1,2.55,2.45),k);
    L.g().mover(p.x,k*abs(sin(h*17))*.06,p.z).girarY(p.a).girarZ(-.13*k);
    for(const x of [-.4,.4])for(const z of [-.45,.45])L.g().mover(x,.14,z).girarX(h*20*k).caja(0,-.14,0,.14,.28,.28,'#2c3340').v();
    L.caja(0,.28,0,1.05,.12,1.35,'#e8453a').caja(-.52,.4,0,.09,.62,1.35,'#ff6a5a').caja(.52,.4,0,.09,.62,1.35,'#ff6a5a').caja(0,.4,.66,1.05,.62,.09,'#ff6a5a').caja(0,.4,-.66,1.05,.62,.09,'#ff6a5a').caja(0,1.05,-.95,1.1,.12,.12,'#2c3340').caja(-.5,.9,-.8,.1,.12,.4,'#2c3340').caja(.5,.9,-.8,.1,.12,.4,'#2c3340');
    muneco(L,{y:.4,fase:k>.2?h*8:t*3,mira:mira*(1-k)*.5,brazos:k>.25?'arriba':'saluda'});
    segundo(L,par,{x:1.2*(1-k),z:mezcla(-.3,-1.55,k),fase:k>.2?h*16:t*3+2,paso:k,mira:mira*(1-k)*.5,brazos:-1.25});L.v(); // el segundo empuja
    if(k>.4)for(let i=0;i<4;i++){const q=(h*3+i/4)%1,b=ovalo(f+.3-q*.1,1,1.1,2.55,2.45);L.g().mover(b.x,.1+q*.5,b.z).escalar(1-q).caja(0,0,0,.3,.3,.3,'#ffffff',M.luz).v()}
    [[-1.3,-1.7,.5],[2.9,-1.9,-.3]].forEach(([x,z,q],i)=>{
      const p=ir({x,z,a:q+sin(t*.7+i*2)*.4},ovalo(f+.12-i*.15,1,1.1,2.6,2.5),k);
      L.g();zombi(L,{...p,fase:k>.1?h*12+i*2:t*1.6+i,paso:.12+k*.85,brazos:k>.3?'zombi':-.2},i+1);
      L.mover(p.x,0,p.z).girarY(p.a).mover(.62,mezcla(.25,.75,k),mezcla(.15,.85,k)).caja(0,0,0,.42,.5,.3,['#ff5a7a','#ffd23f'][i]).v();
    });
  },corre:[.7,3]};

const plataforma=(L,x,z,on,t,col='#7dff5a')=>{L.caja(x,0,z,1.7,.16,1.7,'#eef2fa').caja(x,.06,z,1.3,.15,1.3,on?col:'#9fb0cc',on?M.luz:0)};
function katana(L){L.caja(0,-.55,0,.16,.5,.16,'#2c3340').caja(0,-.08,0,.46,.1,.2,'#ffd23f').caja(0,.02,0,.2,1.35,.09,'#f4faff',M.luz).caja(.05,1.3,0,.1,.2,.09,'#f4faff',M.luz)}
E.j1={alza:.2,ancho:7.4,pose:.42,centro:.69,sonido:['katana',900,.09,'sawtooth',.03,.3],
  fijo(L){isla(L,5,3.6,'#76cf4a',{hondo:2})},
  mover(L,{t,h,a,mira,marcado}){
    const k=fino(a*1.4),c=.85,v=h%c,n=floor(h/c),lado=n%2?-1:1,tajo=entre((v-.24)/.16);
    plataforma(L,0,.2,marcado,t);if(marcado)rombo(L,0,2.95+k*.3,.2,t);
    // vienen de a uno, y de a uno se van volando
    const gira=k*frena(v*3)*2*PI*(v<.45),yo=.22+k*max(0,sin(v/c*PI))*.35;
    L.g().mover(0,yo,.2).girarY(mezcla(.7,.75-lado*.4,k)+gira*lado);muneco(L,{fase:t*3,mira:mira*(1-k),brazos:mezcla(0,-1.5,k)});
    L.mover(.6,1.42,0).girarX(mezcla(.35,-1.5,k)).mover(0,-.72,.1).girarX(mezcla(PI/2,PI*.62,k)).mover(0,.4,0).escalar(1.45,1.3,1.45);katana(L);L.v();
    if(k>.05){
      const q=fino(v/.26),sale=max(0,v-.28),x=lado*mezcla(3.2,1.35,q)*.75,z=.2-lado*mezcla(3.2,1.35,q)*.4;
      zombi(L,{x:x+lado*sale*5,z:z-lado*sale*4,y:sale*8-sale*sale*6,a:lado>0?-1.1:2,fase:h*14,paso:sale?0:1,esc:k*(1-max(0,sale-.35)*3),vuelta:sale*12,tumbo:sale*7},n);
      estallido(L,lado*1.1,1.4,0,sale,10,['#ffffff','#ffd23f'],{fuerza:4,dura:.35});
    }
  }};
E.j2={alza:.2,ancho:8.9,pose:1.05,centro:.68,sonido:['superheroe',150,.15,'square',.05,.4],
  fijo(L){isla(L,6.4,3.6,'#ffc94a',{hondo:2,tierra:['#e08a3a','#cf7a2d','#ec9b4c']})},
  mover(L,{t,h,a,mira,marcado,on}){
    const k=fino(a*1.4),c=3.4,v=marcado?h:h%c,armado=marcado?9:v/.1,sale=marcado?0:fino((v-3)/.35),choca=max(0,(marcado?h:v)-.95),s=k*(marcado?abs(sin(h*6.5)):choca>0?abs(sin(choca*6.5)):0)*.65;
    plataforma(L,-1.45,.2,true,t,'#ffb066');plataforma(L,1.45,.2,marcado||k>.4,t,'#7cc4ff');
    if(marcado){rombo(L,-1.45,2.95+s,.2,t);rombo(L,1.45,2.95+s,.2,t+1)}
    const cerca=k*fino((marcado?h:choca)*4);
    muneco(L,{x:mezcla(-1.45,-.8,cerca),z:.2,y:.22+s,a:mezcla(.75,1.2,k),fase:k>.3?h*7:t*3,mira:mira*(1-k),brazos:s>.05?'arriba':k>.5?PI*.9:'saluda'});
    // el segundo cae del cielo de a pedazos y se arma
    const estoy=marcado||a>.03;
    if(estoy)muneco(L,{x:mezcla(1.45,.8,cerca),z:.2,y:.22+s+sale*9,a:mezcla(.75,-.1,k*(marcado?1:fino(choca*4))),fase:k>.3?h*7:t*3+1,ropa:ROPAS[1],gorra:GORRAS[1],mira:mira*(1-k),brazos:s>.05?'arriba':'bajos',
      pieza:marcado?null:i=>{const u=(armado-i*.9)/2.2;return u<=0?null:7*(1-rebota(u))+(on?0:(1-a)*8)},esc:1});
    if(!marcado&&k>.2)for(let i=0;i<7;i++)estallido(L,1.45,.4+i*.28,.2,v-.13-i*.09,5,['#ffffff','#7cc4ff'],{fuerza:2.4,dura:.35,tam:.2});
    if(s>.6)for(let i=0;i<6;i++){const q=i/6*2*PI+t*3;L.caja(cos(q)*.7,3+s+sin(q)*.5,.2-cos(q)*.7,.2,.2,.2,'#fff6a0',M.luz)}
  }};
E.enred={alza:.2,ancho:12,pose:1.1,centro:.66,sonido:['tk_soltar',250,.15,'triangle',.05,.5],
  fijo(L){
    for(const l of [-1,1]){L.g().mover(l*2.6,0,-l*2.6);isla(L,3.4,3.4,l<0?'#76cf4a':'#ff9ac0',{hondo:2,tierra:l<0?undefined:['#a86fb0','#9860a0','#b87fc0']});
      // la compu de cada uno
      L.g().mover(l<0?-.95:.95,0,l<0?.35:-.75).girarY(l<0?1.05:.5).caja(0,0,0,1.3,.75,.7,'#a8703f').caja(0,.75,-.1,.3,.2,.3,'#39415a').caja(0,.9,-.1,1.15,.85,.16,'#39415a').caja(0,.98,-.03,.98,.68,.12,l<0?'#7dff5a':'#ffe45a',M.luz).v().v()}
  },
  mover(L,{t,h,a,mira,on}){
    const k=fino(a),c=3.9,v=h%c,N=7,baja=fino((v-3.4)/.4);
    // el puente, bloque por bloque
    for(let i=0;i<N;i++){
      const u=entre((v-.03-i*.075)/.24)*(1-baja)*(on?1:a);if(u<=.03)continue;
      const f=(i+.5)/N,q=mezcla(-1.2,1.2,f);L.g().mover(q,-.42+sin(f*PI)*.35+(1-rebota(u))*2.6,-q).girarY(PI/4).girarX((1-u)*3).escalar(.3+.7*u).caja(0,0,0,.56,.4,1.5,FIESTA[i%5]).v();
    }
    // mientras no hay puente, las señales van y vienen
    if(k<.6)for(let i=0;i<3;i++){const f=(t*.45+i/3)%1,q=mezcla(-2.4,2.4,f),l=.3*(1-k)*sin(f*PI);L.g().mover(q,1.6+sin(f*PI)*1.3,-q).girarY(t*4).caja(0,0,0,l,l,l,i%2?'#fff6a0':'#ffffff',M.luz).v()}
    // y el otro cruza corriendo
    const cruza=k*fino((v-.65)/.8)*(1-baja),q=mezcla(2.35,-1.55,cruza),y=abs(q)<1.4?sin((1.4-abs(q))/1.4*PI/2)*.32:0,junto=k*(cruza>.97?1:0),s=junto*abs(sin(h*7))*.8,corre=cruza>.02&&cruza<.97;
    muneco(L,{x:-2.3-.2*k,z:2.3+.45*k,y:s+k*(1-junto)*abs(sin(h*8))*.4,a:mezcla(.8,2,k),fase:k>.3?h*7:t*3,mira:mira*(1-k),brazos:k>.3?'arriba':'saluda'});
    muneco(L,{x:q,z:-q,y:y+s,a:mezcla(.4,-PI/4,fino(cruza*8)),fase:corre?h*16:t*3+2,paso:corre?1:0,ropa:ROPAS[1],gorra:GORRAS[1],mira:mira*(1-k),brazos:junto?'arriba':corre?'bajos':'saluda'});
  }};

/* las cosas que salen del libro, según la solapa de la ayuda */
const COSAS={
  katana:L=>katana(L),
  pistola:L=>L.girarZ(.3).caja(0,.3,0,1.5,.36,.32,'#3a4152').caja(.1,.56,0,1.1,.12,.2,'#6d7489').caja(-.5,-.35,0,.4,.75,.3,'#a8602f').caja(-.1,.02,0,.12,.3,.12,'#3a4152').caja(.82,.38,0,.14,.18,.2,'#ffd23f',M.luz),
  bomba:L=>L.caja(0,-.4,0,1,.9,1,'#2c3340').caja(0,-.3,0,1.16,.7,.7,'#2c3340').caja(0,-.3,0,.7,.7,1.16,'#2c3340').caja(0,.5,0,.3,.24,.3,'#8a93a6').caja(.08,.72,0,.1,.3,.1,'#e8d6a0').caja(.08,1,0,.26,.26,.26,'#ffb21f',M.luz),
  curar:L=>L.caja(0,-.45,0,1.3,.95,.6,'#ffffff').caja(0,-.4,.02,.26,.8,.62,'#ff4050').caja(0,-.13,.02,.8,.26,.62,'#ff4050').caja(0,.5,0,.5,.12,.16,'#ff4050'),
  cajon:L=>cajon(L,0,-.5,0,1.1),
  rayo:L=>L.caja(.15,.35,0,.4,.6,.24,'#ffd23f',M.luz).caja(0,.05,0,.7,.32,.24,'#ffd23f',M.luz).caja(-.15,-.55,0,.36,.62,.24,'#ffd23f',M.luz),
  escudo:L=>L.caja(0,-.1,0,1.1,.8,.2,'#4aa8ff').caja(0,-.4,0,.8,.32,.2,'#4aa8ff').caja(0,-.65,0,.4,.3,.2,'#4aa8ff').caja(0,-.35,.03,.22,.9,.22,'#ffffff').caja(0,.12,.03,.8,.2,.22,'#ffffff'),
  zombi:(L,t)=>zombi(L,{y:-1,esc:.85,fase:t*8,paso:.7},0),
  zombi2:(L,t)=>zombi(L,{y:-1,esc:.85,fase:t*8,brazos:'arriba'},1),
  jefe:(L,t)=>{L.escalar(1.35);zombi(L,{y:-1.2,fase:t*5,paso:.5},3);L.mover(0,1.05,0).caja(0,.2,0,1.1,.25,1,'#ffd23f',M.luz);for(const x of [-.42,0,.42])L.caja(x,.4,.4,.24,.36,.16,'#ffd23f',M.luz)}
};
const TEMAS={armas:['katana','bomba','pistola','curar'],powerups:['rayo','escudo','cajon'],enemigos:['zombi','zombi2'],jefes:['jefe'],todo:['katana','zombi','bomba','cajon','rayo','zombi2','pistola','curar']};
E.ayuda={ancho:6.6,pose:.62,centro:.6,sonido:['boomerang',420,.12,'triangle',.05,1.5],
  fijo(L){isla(L,4.6,4.6,'#b48cff',{hondo:2,tierra:['#7a56c0','#6b48b0','#8a66cf']})},
  mover(L,{t,h,a}){
    const k=frena(a*1.15),lista=TEMAS[pantalla==='ayuda'?ayudaTab:'todo']||TEMAS.todo,c=.62;
    L.g().mover(0,.42+sin(t*2)*.05+k*.12,0).girarY(PI/4).girarX(mezcla(.75,.5,k)).mover(mezcla(0,.02,k),0,0);
    // el libro: la tapa gira sobre el lomo, y las hojas atrás
    const w=2,d=2.6,hoja=(ang,g,col,y)=>{L.g().mover(-w/2*(1-k),y,0).girarZ(ang).caja(w/2,0,0,w*.93,g,d*.93,col).v()};
    L.caja(w/2*k,-.14,0,w,.14,d,'#e8453a').caja(w/2*k,0,0,w*.92,.26,d*.92,'#fffbe9');
    if(k>.5)for(let i=0;i<4;i++)L.caja(w/2*k-.05,.26,-.85+i*.5,w*.62,.03,.14,i?'#b9c0d0':'#ff8a3d');
    L.g().mover(-w/2*(1-k),.26*(1-k),0).girarZ(k*PI*.97);
    L.caja(w/2,0,0,w,.16,d,'#e8453a');if(k>.4)L.caja(w/2,-.2,0,w*.92,.2,d*.92,'#fffbe9');
    if(k<.8){L.g().mover(w/2,.17,0).girarX(-PI/2).caja(0,-.8,0,1.6,1.6,.08,'#ffb21f',M.pregunta).v()}
    L.v();
    if(k>.6)for(let i=0;i<2;i++){const f=(h*1.6+i*.5)%1;hoja(f*PI,.03,'#ffffff',.3)}
    L.v();
    if(k>.3)for(let n=floor(h/c),i=n;i>max(-1,n-3);i--){ // salen de a una, giran arriba y se van
      const v=h-i*c-.12;if(v<0)continue;
      const sube=frena(v/.45),fuera=fino((v-1.05)/.5),q=v*1.5+i;
      L.g().mover(sin(q)*1.1*sube*(1+fuera),1+sube*1.9+fuera*1.6,cos(q)*1.1*sube*(1+fuera)).girarY(PI/4+sin(v*3)*.6).escalar(sube*(1-fuera)*k*1.45);COSAS[lista[i%lista.length]](L,h);L.v();
      estallido(L,0,1.2,0,v,6,['#ffffff','#ffd23f'],{fuerza:2.2,dura:.4,tam:.2});
    }
  }};
E.puntajes={ancho:7,pose:1.3,centro:.62,sonido:['powerup',620,.18,'triangle',.05,1.6],
  fijo(L){isla(L,5.6,3.6,'#ff9ac0',{hondo:2,tierra:['#c06a98','#b05a88','#d07aa8']})},
  mover(L,{t,h,a,mira,on}){
    const k=fino(a),c=pantalla==='puntajes'?1e9:4.4,v=h%c,baja=fino((v-3.9)/.4),A=.42;
    // el podio se arma de a bloques: 2, 1 y 3
    const COL=[[-1.55,4,'#dfe7f5','#c3cede',M.dos,1],[0,6,'#ffd23f','#ffb21f',M.uno,0],[1.55,3,'#e59a5a','#cf8344',M.tres,2]];let orden=0;const arriba=[];
    L.g().girarY(PI/5).mover(0,0,-.1);
    COL.forEach(([x,n,c1,c2,mat],j)=>{
      let y=0;for(let i=0;i<n;i++){const u=i===0?1:entre((v-.02-orden*.055)/.22)*(1-baja)*(on?1:a);if(i)orden++;if(u<=0||i&&a<.03)continue;L.caja(x,i*A+(1-rebota(u))*3,0,1.45*(.4+.6*u),A,1.45*(.4+.6*u),i%2?c2:c1);y=max(y,i*A+A*u)}
      L.caja(x,.0,.74,.8,.8*entre(y/.8),.08,j===1?'#e8453a':'#3f6fd8',mat);arriba.push(y);
    });
    // y caen los tres a festejar
    COL.forEach(([x,,,,,n],j)=>{const u=(v-.72-j*.1)/.35;if(k<.1||u<=0||baja>=1)return;const s=u>1?abs(sin((h+j*.3)*6))*.45:0;
      muneco(L,{x,y:arriba[j]+7*(1-rebota(u))+s,z:0,a:0,esc:.78*(1-baja),fase:h*7+j,ropa:ROPAS[[1,0,2][j]],gorra:GORRAS[[1,0,2][j]],brazos:'arriba'})});
    // la copa: arriba del uno, y después arriba de todos
    const cy=mezcla(arriba[1]+.25,arriba[1]+2.6,k*fino((v-.7)/.3)*(1-baja));
    L.g().mover(0,cy+sin(t*2.5)*.1,0).girarY(t*1.6).escalar(.95).caja(0,0,0,.7,.16,.7,'#a8602f').caja(0,.16,0,.26,.3,.26,'#ffd23f').caja(0,.42,0,.9,.6,.9,'#ffd84a').caja(0,.95,0,1.06,.16,1.06,'#ffe88a').caja(-.6,.55,0,.16,.42,.2,'#ffd23f').caja(.6,.55,0,.16,.42,.2,'#ffd23f').v();
    L.v();if(k>.3&&v>.9)papelitos(L,h,26,2.6,5.2);
  }};
E.sugerir={ancho:7,pose:.55,centro:.6,sonido:['comer',520,.12,'triangle',.05,1.6],
  fijo(L){isla(L,5,4,'#6fd6c4',{hondo:2,tierra:['#3f9fa0','#358f92','#4fb0b0']});L.caja(1.1,0,-.3,.4,1.3,.4,'#a8703f').caja(1.1,0,-.3,.9,.18,.9,'#cfd6e4')},
  mover(L,{t,h,a,mira}){
    const k=fino(a),c=.95,v=h%c,come=k*(v>.42&&v<.75?sin((v-.42)/.33*PI):0);
    // el buzón abre la boca, traga la carta y levanta la banderita
    L.g().mover(1.1,1.3,-.3).girarY(-.55).escalar(1+come*.16,1-come*.12,1+come*.16);
    L.caja(0,0,0,1.25,1.05,1.7,'#e8453a').caja(0,1.05,0,1,.28,1.7,'#ff6a5a').caja(0,.35,.86,.95,.34,.08,'#5a1424').g().mover(0,.7,.88).girarX(-k*(v<.5?1.1:.1)-.05).caja(0,-.4,0,1,.45,.1,'#ff8a7a').v();
    for(const x of [-.3,.3])L.caja(x,.78,.86,.26,.3,.08,'#ffffff').caja(x,.82,.9,.12,.16,.08,'#22202e');
    L.g().mover(.68,.35,-.2).girarX(-PI/2*(1-k)).caja(0,0,0,.1,1,.14,'#ffffff').caja(0,.7,.22,.1,.4,.45,'#ffd23f').v().v();
    const carta=(e=1)=>L.g().escalar(e).caja(0,-.3,0,1,.64,.1,'#ffffff').caja(0,.02,.04,.7,.2,.06,'#cfd9ee').caja(0,-.08,.06,.22,.22,.06,'#ff4050').v();
    if(k>.05){const f=entre(v/.45);if(f<1){L.g().mover(mezcla(-.6,.65,f),1.7+sin(f*PI)*1.5,mezcla(.7,.6,f)).girarY(.6+f*2*PI).girarX(f*3);carta(mezcla(1.5,.8,f)*k);L.v()}}
    else{L.g().mover(-.75,1.55,1.15).girarY(.7);carta();L.v()}
    muneco(L,{x:-1.15,z:.5,y:.02+k*max(0,sin(v/c*PI))*.45,a:mezcla(.7,1.35,k),fase:k>.3?h*7:t*3,mira:mira*(1-k),brazos:k>.2?(v<.3?mezcla(-3,-.6,v/.3):mezcla(-.6,-3,(v-.3)/.65)):'lleva'});
    // la idea
    const l=k*(.85+.15*sin(t*9));
    L.g().mover(-1.15,2.85+sin(t*2.4)*.1+k*.3,.5).girarY(PI/4).escalar(.8+.3*k).caja(0,0,0,.34,.3,.34,'#8a93a6').caja(0,.3,0,.6,.24,.6,k>.2?'#fff27a':'#dfe9f7',k>.2?M.luz:M.vidrio).caja(0,.5,0,.86,.6,.86,k>.2?'#fff27a':'#dfe9f7',k>.2?M.luz:M.vidrio);
    if(k>.1)for(let i=0;i<7;i++){const q=i/7*2*PI+t;L.g().mover(0,.75,0).girarZ(q).caja(0,.85,0,.14,.4*l,.14,'#ffe45a',M.luz).v()}
    L.v();
  }};
// En la sala, uno por cada lugar: cae cuando entra alguien
for(let n=0;n<4;n++)E['lugar'+n]={ancho:5,pose:1,centro:.5,lugar:n,fijo(L){isla(L,2.6,2.6,'#76cf4a',{hondo:1})},
  mover(L,{t,h,a,mira,marcado}){
    plataforma(L,0,0,marcado,t,GORRAS[n]);if(!marcado)return;
    const u=h/.5,s=u>1?max(0,sin(t*3+n*1.7))**3*.5:0;muneco(L,{y:.2+9*(1-rebota(u))+s,a:.75,fase:t*6+n,ropa:ROPAS[n],gorra:GORRAS[n],mira,brazos:s>.1?'arriba':'saluda'});estallido(L,0,.3,0,h-.32,12,['#ffffff',GORRAS[n]],{fuerza:2.5,dura:.5});
  }};

/* ---------- el título, el cielo ---------- */
const LETRAS={C:['.###','#...','#...','#...','.###'],A:['.##.','#..#','####','#..#','#..#'],J:['..##','...#','...#','#..#','.##.'],S:['.###','#...','.##.','...#','###.'],L:['#..','#..','#..','#..','###'],E:['###','#..','##.','#..','###'],T:['###','.#.','.#.','.#.','.#.'],O:['.##.','#..#','#..#','#..#','.##.'],R:['###.','#..#','###.','#.#.','#..#'],I:['#','#','#','#','#']};
E.titulo={ancho:59,pose:0,centro:.5,letras:true,sombra:false,giro0:PI/4,
  mover(L,{t,entro}){
    let n=0;const linea=(texto,x,y,esc,cols)=>{for(const ch of texto){
      const F=LETRAS[ch],w=F[0].length,f=((t*.9-n*.09)%5.5+5.5)%5.5,s=f<.5?sin(f/.5*PI):0,llega=rebota((entro-.1-n*.045)/.5);
      L.g().mover(x+w*esc/2,y+s*.8+(1-llega)*34,0).girarY(s*.5).escalar(esc*(1-s*.06),esc*(1+s*.1),esc);
      F.forEach((fila,j)=>{for(let i=0;i<w;i++){if(fila[i]!=='#')continue;let q=1;while(fila[i+q]==='#')q++;
        L.caja(i+q/2-w/2,4-j,0,q,1,1.3,j<2?cols[0]:j<4?cols[1]:cols[2]).caja(i+q/2-w/2,3.72-j,-.5,q+.7,1.56,1.4,'#1d2b57');i+=q-1}});
      L.v();x+=(w+1.15)*esc;n++}};
    linea('CAJAS',-28.6,-1.6,1.72,['#ffd84a','#ffb21f','#ff8f1f']);linea('ALEATORIAS',-10,-7.6,1,['#ffffff','#f1f6ff','#d6e4fb']);
    // y una caja que no se queda quieta
    const f=(t*.75)%2,s=f<1?sin(f*PI):0,ll=rebota((entro-.7)/.5);L.g().mover(21,1+s*.9+(1-ll)*34,0).girarY(f<1?frena(f)*PI/2:0).girarZ(sin(f*PI)*.12*(f<1)).escalar(1+(f>1&&f<1.2?.12:0),1-(f>1&&f<1.2?.16:0),1).caja(0,0,0,6,6,6,'#d98a35',M.cajon).v();
  }};
const NUBES=[[[0,0,0,5,1.4,2.4],[-1,1.2,0,2.4,1.1,1.9],[1.2,1,.2,1.8,.8,1.7],[3,.1,.3,1.8,.9,1.6]],[[0,0,0,4,1.2,2],[.4,1,0,2,.9,1.5],[-2.4,.1,0,1.4,.8,1.4]]];
[[.08,.62,26,.1,9,0],[.93,.2,22,.25,7,1],[.62,.93,34,0,14,0],[.36,.5,15,.45,5,1],[.8,.62,17,.4,5.5,0],[.2,.97,24,.12,8,1],[.5,.08,16,.4,6,0]].forEach(([fx,fy,esc,velo,vel,k],i)=>
  E['nube'+i]={fondo:{fx,fy,esc,vel},velo,sombra:false,fijo(L){L.girarY(PI/4);for(const [x,y,z,w,h,d] of NUBES[k])L.caja(x,y,z,w,h,d,'#ffffff')}});
[[.03,.3,9,.42],[.98,.55,8,.5],[.47,.3,6,.6]].forEach(([fx,fy,esc,velo],i)=>E['lejos'+i]={fondo:{fx,fy,esc,vel:0},velo,sombra:false,fijo(L){isla(L,7,7,'#76cf4a');pino(L,-1.5,-1.5,1.4);pino(L,1.6,.4,1);arbol(L,-1.6,2,1.2)}});

/* ---------- estado de cada escena ---------- */
const TODAS=Object.entries(E).map(([id,def],i)=>({id,def,i,x:0,y:0,vx:0,vy:0,esc:0,tam:20,alza:0,valza:0,alto:1,valto:0,giro:def.giro0||0,sombra:null,a:0,h:0,on:false,corre:azar(i)*9,brillo:1,velo:def.velo||0,entro:0,espera:0,afuera:true,marcado:false,destino:null,gris:false,gpu:null}));
let lienzo=null,pantalla='',W=0,H=0,px=1,activo=null,fuente='',raton={x:-1e4,y:-1e4,dx:0},sono=0,midio=0,recien=false,ahorro=0,lento=0,cuadros=0,dos=false,par=0;
const ANEXO={red:'enred',ayuda:'ayuda',puntajes:'puntajes',sugerencias:'sugerir'};
// Qué parte de la pantalla sigue cada escena
function buscar(e){
  if(e.id==='titulo')return pantalla==='menu'&&$('titulo');
  if(e.def.lugar!==undefined)return pantalla==='sala'&&document.querySelectorAll('#ovc .lugares span')[e.def.lugar];
  if(E[e.id].fondo)return null;
  const b=document.querySelector(`#ovc [data-map="${e.id}"]`)||(pantalla==='menu'&&$(e.id));return b&&b.tagName==='BUTTON'?b:null;
}
// Mide los botones y manda cada isla a su lugar; las que no están en esta pantalla se van volando para afuera
function acomodar(){
  W=innerWidth;H=innerHeight;px=min(devicePixelRatio||1,2,Math.sqrt(3.4e6/(W*H)))*[1,.8,.65][ahorro];
  if(lienzo){const w=Math.round(W*px),h=Math.round(H*px);if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h}}
  for(const e of TODAS){
    const {ancho,centro=.5,fondo}=e.def;if(fondo)continue;
    const b=buscar(e);
    const nueva=!e.destino||e.destino.chau&&(e.y<0||e.y>H);
    if(b){const r=b.getBoundingClientRect();e.destino={x:r.left+r.width/2,y:r.top+r.height*centro,tam:r.width/ancho};e.gris=!!b.disabled;
      const m=e.def.lugar!==undefined?!b.classList.contains('libre'):b.classList.contains('on');if(m&&!e.marcado&&e.def.lugar!==undefined)e.h=0;e.marcado=m;e.boton=b;if(nueva)debajo(e);continue}
    e.boton=null;e.gris=false;e.marcado=false;
    if(ANEXO[pantalla]===e.id){const l=$('ovc').offsetLeft;e.destino={x:l/2,y:H*.56,tam:max(12,l*.92/ancho)};if(nueva)debajo(e);continue}
    if(e.destino&&!e.destino.chau)e.destino={x:W/2+(e.x-W/2)*2.6,y:e.y<H*.45?-H*.5:H*1.6,tam:e.tam,chau:true};
  }
}
const debajo=e=>{e.x=e.destino.x;e.y=H+260;e.vx=e.vy=0;e.tam=e.destino.tam};
function entrar(){ // suben desde abajo, de a una
  let n=0;for(const e of TODAS)if(e.destino&&!e.destino.chau&&!e.def.letras){debajo(e);e.espera=quieto.matches?0:n++*.05;e.a=0;e.on=false}
  TODAS.find(e=>e.def.letras).entro=quieto.matches?9:0;
}
function apuntar(b,de){
  if(b===activo){fuente=de;return}
  activo?.classList.remove('vivo');activo=b;fuente=de;if(!b)return;
  b.classList.add('vivo');const e=TODAS.find(e=>e.boton===b);if(!e)return;
  e.h=0;e.valto=-3.4;e.valza=quieto.matches?0:260; // un pique, para que conteste en el acto
  sonido(e.def.sonido);
}
// Un sonido por isla, cortito; pasando rápido por todas no suenan todas. En la sala no: el juego se lo manda también a los demás
function sonido(s){const t=performance.now();if(!s||red.rol||t-sono<220||!navigator.userActivation?.hasBeenActive)return;sono=t;sonar(...s)}

/* ---------- cada cuadro ---------- */
function cuadro(dt,t){
  lento+=dt;if(++cuadros===60){if(lento>1.5&&ahorro<2)ahorro++;lento=cuadros=0} // menos de 40 por segundo: con menos puntos anda más suelto
  if(recien){recien=false;const b=document.activeElement;if(!activo&&b?.matches('#ovc button:enabled'))apuntar(b,'foco')} // el foco lo pone el juego después de armar; con la ventana sin foco no hay aviso
  if((midio+=dt)>.4){midio=0;acomodar()} // las letras que llegan tarde o una tabla que se llena corren las cosas de lugar
  if(quieto.matches)t=2;
  raton.dx+=((entre(raton.x/W)-.5)-raton.dx)*min(1,dt*4);if(raton.x<-1e3)raton.dx*=.9;
  par=quieto.matches?+dos:entre(par+(dos?dt:-dt)/.5);
  const lista=[];
  for(const e of TODAS){
    const D=e.def,F=D.fondo;
    if(F){
      const an=F.esc*9,x=(F.fx*(W+an*2)+(quieto.matches?0:t*F.vel))%(W+an*2)-an;e.px=x-raton.dx*F.esc*1.6;e.py=H*F.fy+sin(t*.5+e.i)*5;e.esc=F.esc*max(.7,W/1366);e.alto=1;e.brillo=F.vel?1.25:1;
      e.gpu??={};if(!e.gpu.fijo){const L=new Lote();D.fijo(L);e.gpu.fijo=subir(null,L,true)}
      lista.push(e);continue;
    }
    if(!e.destino)continue;
    const d=e.destino,on=!e.gris&&!d.chau&&(e.boton?e.boton===activo:ANEXO[pantalla]===e.id);
    if(on&&!e.on)e.h=0;e.on=on;
    e.entro+=dt;if(e.espera>0){e.espera-=dt;continue}
    // resortes: el lugar, el tamaño, cuánto se levanta y cuánto se aplasta
    const K=D.letras?160:95,R=D.letras?26:15;e.vx+=((d.x-e.x)*K-e.vx*R)*dt;e.vy+=((d.y-e.y)*K-e.vy*R)*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.tam+=(d.tam-e.tam)*min(1,dt*8);
    const u=e.tam*(D.letras?0:1);e.valza+=(((on?u*(e.boton?D.alza??.55:.1):0)-e.alza)*170-e.valza*15)*dt;e.alza+=e.valza*dt;
    e.valto+=((1-e.alto)*260-e.valto*13)*dt;e.alto=entre(e.alto+e.valto*dt,.6,1.4);
    if(quieto.matches){e.x=d.x;e.y=d.y;e.tam=d.tam;e.alza=on?6:0;e.alto=1}
    if(d.chau&&(e.y<-H*.3||e.y>H*1.35)){e.destino=null;continue}
    e.a+=((on?1:0)-e.a)*min(1,dt*(on?11:8));if(quieto.matches)e.a=on?1:0;
    if(on||e.a>.02||D.lugar!==undefined)e.h+=dt;if(quieto.matches)e.h=D.pose;
    const [c0,c1]=D.corre||[1,1];if(!quieto.matches)e.corre+=dt*mezcla(c0,c1,e.a);
    e.esc=e.tam*(1+(e.boton?.1:0)*e.a+(e.valza*.0004));
    e.px=e.x;e.py=e.y-e.alza+(D.letras?0:sin(t*1.15+e.i*1.9)*e.tam*.13);
    const rx=entre((raton.x-e.x)/500,-1,1),lejos=raton.x<-1e3;
    e.giro=(D.giro0||0)+(D.letras?-.02+raton.dx*.05+sin(t*.6)*.02:sin(t*.5+e.i*2)*.05+raton.dx*.16+e.a*sin(e.h*1.9)*(D.lugar===undefined?.26:0));
    e.velo=e.gris?-.75:0;e.brillo=D.letras?1.35:1+.07*e.a;
    if(e.py<-e.tam*12||e.py>H+e.tam*9||e.px<-e.tam*9||e.px>W+e.tam*9)continue;
    e.gpu??={};
    if(D.fijo&&!e.gpu.fijo){const L=new Lote();D.fijo(L);e.gpu.fijo=subir(null,L,true)}
    LD.vaciar();D.mover(LD,{t:e.gris?0:t+e.i*3.7,h:e.h,a:e.a,on:e.on,corre:e.corre,marcado:e.marcado,entro:e.entro,par,mira:lejos||e.gris?0:rx*.8});
    e.gpu.suelto=subir(e.gpu.suelto,LD,false);lista.push(e);
  }
  // de atrás para adelante: el fondo, y de los demás el que está más abajo, con el apuntado encima de todos
  const orden=e=>e.def.fondo?(e.id[0]==='l'?-3e4:-2e4)+e.def.fondo.esc:(e.on&&e.boton?1e4:0)+(e.def.letras?-5e3:0)+e.y;
  lista.sort((p,q)=>orden(p)-orden(q));
  pintar(lista,W,H,px,t);
}

/* ---------- armado ---------- */
function preparar(){
  if(lienzo)return;
  document.head.insertAdjacentHTML('beforeend','<link href="https://fonts.googleapis.com/css2?family=Russo+One&family=Nunito:wght@700;900&display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'">'); // sin internet, quedan las del sistema
  lienzo=document.createElement('canvas');lienzo.id='mundo';$('ovf').appendChild(lienzo);
  gl=lienzo.getContext('webgl2',{alpha:false,antialias:true});
  if(!gl){document.documentElement.classList.add('sin3d');return} // sin placa que lo dibuje: carteles de colores (bloques.css)
  prenderGL();
  let perdido=false;
  lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();perdido=true});
  lienzo.addEventListener('webglcontextrestored',()=>{prenderGL();perdido=false});
  cadaCuadro(lienzo,(dt,t)=>{if(!perdido)cuadro(dt,t)});
  addEventListener('resize',()=>{if(!$('ov').hidden)acomodar()});
  const ov=$('ov'),de=e=>/^(menu|red|sala|ayuda|puntajes|sugerencias)$/.test(document.documentElement.dataset.pantalla)&&e.target.closest?.('#ovc button')||null; // la pausa y el final no son de este diseño
  addEventListener('pointermove',e=>{raton.x=e.clientX;raton.y=e.clientY},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{raton.x=-1e4});
  ov.addEventListener('pointerover',e=>{const b=de(e);if(b&&!b.disabled)apuntar(b,'mouse');else if(fuente==='mouse')apuntar(null,'')});
  ov.addEventListener('focusin',e=>{const b=de(e);if(b)apuntar(b,'foco')});
  ov.addEventListener('focusout',e=>{if(fuente==='foco'&&e.target===activo)apuntar(null,'')});
  ov.addEventListener('click',e=>{const b=de(e);if(b?.dataset.map&&g.state==='play')romper();else if(b)sonido(['comer',620,.08,'square',.04,1.4])});
}
// Al elegir un mapa, el mundo se rompe en bloques y atrás ya está la partida
function romper(){
  if(quieto.matches||!gl)return;
  activo=null;cuadro(0,performance.now()/1000);
  const NX=10,NY=6,c=document.createElement('div');c.className='rompe';c.setAttribute('aria-hidden','true');
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
    const b=document.createElement('canvas'),w=Math.ceil(W/NX),h=Math.ceil(H/NY);b.width=w/2|0;b.height=h/2|0;b.getContext('2d').drawImage(lienzo,i*w*px,j*h*px,w*px,h*px,0,0,b.width,b.height);
    const r=hypot(i-NX/2+.5,j-NY/2+.5);b.style.cssText=`left:${i*w}px;top:${j*h}px;width:${w}px;height:${h}px;--x:${(i-NX/2+.5)*40}px;--g:${(azar(i*9+j)-.5)*160}deg;animation-delay:${r*22}ms`;c.appendChild(b);
  }
  document.body.appendChild(c);setTimeout(()=>c.remove(),500);
}
const tecla=(k,c='')=>`<kbd class="${c}">${k}</kbd>`;
const TECLADO=[['WASD','moverse'],['Mouse','apuntar'],['Clic','usar'],['E','abrir caja'],['F','lanzar / soltar'],['1…0','elegir espacio'],['P','pausa'],['H','ayuda']],JOYSTICK=[['Palanca izq.','moverse'],['Palanca der.','apuntar'],['RT','usar'],['LT','lanzar / soltar'],['A','abrir caja'],['LB RB','elegir espacio'],['Start','pausa']];
registrarMenu({
  html(d){
    const elegido=n=>(n===2)===d.dos?' class="modo on" aria-pressed="true"':' class="modo" aria-pressed="false"';
    const icono=c=>`<i class="ico ${c.falta?'falta':c.texto.includes('Joystick')?'joy':'tec'}" aria-hidden="true">${c.falta||c.texto.includes('Joystick')?'<b></b><b></b><b></b>':'<b>W</b><b>A</b><b>S</b><b>D</b>'}</i>`;
    return`<h1 id="titulo"><span>Cajas Aleatorias</span></h1>
    <div class="teclas" aria-label="Cómo se juega"><p><span class="cruz">${tecla('W','w')}${tecla('A','a')}${tecla('S','s')}${tecla('D','d')}</span>moverse</p><p>${tecla('Clic','clic')}usar</p><p>${tecla('E')}abrir caja</p></div>
    <div id="jugadores">
      <button id="j1"${elegido(1)}><span class="cartel">1 jugador</span></button><button id="j2"${elegido(2)}><span class="cartel">2 en esta PC</span></button><button id="enred" class="modo"${d.falta?' disabled':''}><span class="cartel">Jugar en red</span></button>
      ${d.dos?`<div class="controles">${d.controles.map(c=>`<button id="control${c.n}" class="control" style="--col:${c.color}"${c.falta?' disabled':''}>${icono(c)}<span>${c.texto}</span></button>`).join('')}${d.falta?'<p class="aviso">Conectá un joystick y apretale cualquier botón</p>':''}</div>`:''}
    </div>
    ${d.mapas.map((m,i)=>`<button class="isla i${i}" data-map="${m.id}" aria-description="${m.desc}"${d.falta?' disabled':''}><span class="cartel"><b>${m.nombre}</b><small>Récord${d.dos?' de a 2':''}: ${m.record}</small></span></button>`).join('')}
    <button id="ayuda" class="chica"><span class="cartel">Ayuda</span></button>${d.nube?'<button id="puntajes" class="chica"><span class="cartel">Puntajes</span></button><button id="sugerir" class="chica"><span class="cartel">Sugerencias</span></button>':''}`;
  },
  alMontar(raiz,d){
    const venia=pantalla;pantalla='menu';dos=d.dos;preparar();activo=null;recien=true;acomodar();
    if(!d.repetida&&!(venia in ANEXO)&&venia!=='sala')entrar();
  },
  alMostrar(que,raiz){
    if(!(que in ANEXO)&&que!=='sala')return;
    preparar();pantalla=que;activo=null;recien=true;
    if(que==='ayuda')raiz.querySelector('.tabs').insertAdjacentHTML('afterend',`<details class="controles-ayuda"><summary>Teclas y joystick</summary>${[TECLADO,JOYSTICK].map(l=>`<p>${l.map(([k,q])=>`<span>${tecla(k)} ${q}</span>`).join('')}</p>`).join('')}</details>`);
    acomodar();
  }
});
})();
