// Cooperativo: varios jugadores en la misma partida. juntos(n) arma un campo libre con n jugadores, a 100 px uno del otro.
function juntos(n){
  cuantosJuegan=n;campoLibre();
  g.jugadores.forEach((j,i)=>{Object.assign(j,{x:1200+i*100,y:800});con(j,()=>{apuntar(j.x+300,800);flow()})});
  return g.jugadores;
}
var CASOS={
  zombie_va_al_mas_cercano(){const [a,b]=juntos(2);b.x=1900;const z=zombi('comun',1600,800),w=zombi('comun',1450,800);pasar(.5);return{ok:z.x>1605&&w.x<1445&&z.blanco===b&&w.blanco===a,z:z.x,w:w.x}},
  zombie_no_duda_en_el_medio(){const [a,b]=juntos(2);b.x=1600;const z=zombi('grandote',1390,1300,{hp:1e6});let cambios=0,antes=null;pasar(4,i=>{a.x=1200+Math.sin(i/7)*20;if(antes&&z.blanco!==antes)cambios++;antes=z.blanco});return{ok:cambios===0,cambios}},
  zombie_deja_al_caido(){const [a,b]=juntos(2);b.x=1500;const z=zombi('grandote',1230,800,{hp:1e6});pasar(.2);const antes=z.blanco===a;a.hp=1;pasar(3);return{ok:antes&&a.caido&&z.blanco===b&&z.x>1300&&g.state==='play',x:z.x}},
  invisible_busca_a_otro(){const [a,b]=juntos(2);b.x=1700;const z=zombi('comun',1300,800);con(a,()=>applyPowerup('pildora','transparencia'));pasar(.3);return{ok:z.blanco===b&&z.x>1300,x:z.x}},
  contacto_a_los_dos(){const [a,b]=juntos(2);b.x=a.x+10;zombi('grandote',a.x+5,a.y+20,{hp:1e6});pasar(.3);return{ok:a.hp<100&&b.hp<100,a:a.hp,b:b.hp}},
  tiro_enemigo_al_que_se_cruza(){const [a,b]=juntos(2);const q=()=>g.eproj.push({k:'bala',x:b.x+40,y:800,vx:-600,vy:0,dmg:10,go:0,max:900,c:'#fff',r:3});q();pasar(.3);return{ok:b.hp===90&&a.hp===100&&!g.eproj.length,a:a.hp,b:b.hp}},
  campo_rebota_por_uno(){const [a,b]=juntos(2);con(b,()=>applyPowerup('campo'));g.eproj.push({k:'bala',x:b.x+60,y:800,vx:-600,vy:0,dmg:10,go:0,max:900,c:'#fff',r:3});pasar(.1);return{ok:g.eproj[0]?.rebotado&&b.armor<b.armorMax&&!a.armor&&a.hp===100&&b.hp===100}},
  dano_de_zona_a_todos(){
    const r={},m=(k,f)=>{const [a,b]=juntos(2);b.x=a.x+30;f(a,b);pasar(.2);r[k]=[a.hp|0,b.hp|0]};
    m('granada',a=>g.nades.push({x:a.x,y:a.y,vx:0,vy:0,fly:0,T:.7,fuse:.05,enemy:true}));
    m('mina',(a,b)=>g.mines.push({x:b.x,y:b.y,arm:0,boom:0,enemy:true}));
    m('rayo',a=>g.caidas.push({k:'tormenta',x:a.x,y:a.y,t:.05,T:1,r:85}));
    m('fuego',a=>g.fuegos.push({x:a.x,y:a.y,r:75,t:1,enemy:true}));
    m('acido',a=>decal('acido',a.x+15,a.y,40,5));
    m('nafta',a=>{derramar(a.x+15,a.y,36);prenderCerca(a.x,a.y,20,true)});
    m('auto',a=>g.cars.push({x:a.x-60,y:a.y,a:0,vx:800,vy:0,t:1,hit:new Set(),enemy:true,k:'auto',regalos:0}));
    m('c4_propio',a=>con(a,()=>{dar('c4');use();a.cd=0;detonar()}));
    return{ok:Object.values(r).every(([a,b])=>a<100&&b<100),r}},
  tus_armas_no_lastiman_al_otro(){const [a,b]=juntos(2);const r={};for(const k of ['katana','pistola','escopeta','laser','granada','lanzacohetes','boomerang','auto','lanzallamas','laserrojo','minigun','shuriken','congelador','sopladora','red','hacha','tazer','fragmentacion','bate','motosierra']){b.hp=100;con(a,()=>{a.cd=0;dar(k);a.down=true;use()});pasar(1.8);a.down=false;r[k]=b.hp}return{ok:Object.values(r).every(v=>v===100),r}},
  cada_uno_su_barra(){const [a,b]=juntos(2);con(a,()=>dar('katana'));con(b,()=>dar('pistola'));con(b,()=>use());pasar(.1);return{ok:a.bar[0]==='katana'&&a.uses[0]===30&&b.uses[0]===14&&g.bar===a.bar}},
  los_dos_disparan_a_la_vez(){const [a,b]=juntos(2);b.y=1100;for(const j of [a,b]){con(j,()=>{dar('laserrojo');apuntar(j.x+300,j.y)});j.down=true}const z=zombi('grandote',1500,800,{hp:1e4,sp:0}),w=zombi('grandote',1500,1100,{hp:1e4,sp:0});pasar(.3);return{ok:z.hp<1e4-10&&w.hp<1e4-10&&!!a.beam&&!!b.beam&&a.uses[0]<5&&b.uses[0]<5}},
  piedra_mueve_al_que_la_tiro(){const [a,b]=juntos(2);con(b,()=>{dar('piedra');apuntar(b.x+300,b.y);throwIt()});const x=a.x;pasar(1);return{ok:b.x>1550&&a.x===x,a:a.x,b:b.x}},
  boomerang_vuelve_al_que_lo_tiro(){const [a,b]=juntos(2);Math.random=()=>.5;con(b,()=>{dar('boomerang');apuntar(b.x+300,b.y);use()});pasar(4);return{ok:b.bar[0]==='boomerang'&&!a.bar.includes('boomerang')}},
  powerup_del_que_lo_agarra(){const [a,b]=juntos(2);spawnPowerup({x:b.x,y:b.y},'velocidad');pasar(.1);return{ok:b.speed>0&&!a.speed}},
  clon_sigue_a_su_dueno(){const [a,b]=juntos(2);b.x=1800;con(b,()=>{applyPowerup('clon');applyPowerup('clon')});con(a,()=>applyPowerup('clon'));pasar(3);const c=g.clones;return{ok:c.length===3&&c.every(k=>D(k,k.dueno)<150)&&c.filter(k=>k.dueno===b).length===2}},
  no_aparece_encima_de_nadie(){const [a,b]=juntos(2);b.x=2200;b.y=300;let m=1e9;for(let i=0;i<300;i++){const s=freeSpot(560,1400,20);m=Math.min(m,D(s,a),D(s,b))}return{ok:m>=330,m}},
  mas_zombies_y_jefes_mas_duros(){const v=n=>{juntos(n);g.wave=1;nextWave();const z=g.toSpawn;g.wave=3;spawnBoss();return[z,g.boss.max]};const a=v(1),b=v(2),c=v(4);return{ok:a[0]===10&&b[0]===16&&c[0]===28&&Math.abs(b[1]/a[1]-1.6)<.01&&Math.abs(c[1]/a[1]-2.8)<.01,a,b,c}},
  // caídos
  uno_cae_y_sigue_la_partida(){const [a,b]=juntos(2);a.hp=0;pasar(.5);const sigue=a.caido&&g.state==='play';const x=a.x;keys.KeyD=true;pasar(.5);keys.KeyD=false;b.hp=0;pasar(.1);return{ok:sigue&&a.x===x&&g.state==='over'}},
  solo_termina_al_toque(){juntos(1);g.p.hp=0;pasar(.1);return{ok:g.state==='over'}},
  caido_suelta_lo_que_tenia(){const [a]=juntos(2);const z=zombi('comun',1400,800);con(a,()=>{dar('telequinesis');apuntar(1400,800);a.down=true;use()});const agarro=z.held;a.hp=0;pasar(.1);return{ok:agarro&&!z.held&&!a.tk&&!a.down}},
  caido_vuelve_en_la_otra_oleada(){const [a,b]=juntos(2);b.x=1700;a.hp=0;pasar(.2);con(a,()=>{a.bar[3]='katana'});const cayo=a.caido;nextWave();return{ok:cayo&&!a.caido&&a.hp===25&&D(a,b)<150&&a.bar[3]==='katana'&&a.inv>1,hp:a.hp}},
  oleada_cura_a_todos(){const [a,b]=juntos(2);a.hp=b.hp=50;g.wave=1;g.between=null;g.toSpawn=0;pasar(1/60);return{ok:a.hp===65&&b.hp===65}},
  records_aparte(){juntos(1);const a=claveRecord('barrio');juntos(2);const b=claveRecord('barrio');return{ok:a==='barrio'&&b!==a,a,b}},
  // botiquín y crucifijo
  botiquin_cura_al_otro(){const [a,b]=juntos(2);b.x=a.x+50;b.hp=30;con(a,()=>{dar('botiquin');throwIt()});return{ok:b.hp===80&&a.hp===100&&!a.bar[0],b:b.hp}},
  botiquin_te_cura(){const [a,b]=juntos(2);a.hp=30;con(a,()=>{dar('botiquin');use()});return{ok:a.hp===80&&!a.bar[0],a:a.hp}},
  botiquin_no_se_gasta_en_vano(){const r={},m=(k,f)=>{const [a,b]=juntos(2);b.x=a.x+50;con(a,()=>dar('botiquin'));f(a,b);r[k]=a.bar[0]==='botiquin'};
    m('otro_sano',a=>con(a,throwIt));m('otro_lejos',(a,b)=>{b.x=a.x+400;b.hp=10;con(a,throwIt)});m('vos_sano',a=>con(a,use));m('otro_caido',(a,b)=>{b.hp=0;pasar(.1);con(a,throwIt);r.sigue_caido=b.caido});
    return{ok:Object.values(r).every(Boolean),r}},
  botiquin_no_pasa_de_100(){const [a,b]=juntos(2);b.x=a.x+50;b.hp=90;con(a,()=>{dar('botiquin');throwIt()});return{ok:b.hp===100}},
  crucifijo_levanta_al_otro(){const r=[];for(const f of [use,throwIt]){const [a,b]=juntos(2);b.x=a.x+50;b.hp=0;pasar(.1);const cayo=b.caido;con(a,()=>{dar('crucifijo');f()});r.push(cayo&&!b.caido&&b.hp===50&&b.inv>1.5&&!a.bar[0])}return{ok:r.every(Boolean),r}},
  crucifijo_no_se_gasta_en_vano(){const [a,b]=juntos(2);con(a,()=>{dar('crucifijo');use()});const sano=a.bar[0]==='crucifijo';b.x=a.x+500;b.hp=0;pasar(.1);con(a,use);return{ok:sano&&a.bar[0]==='crucifijo'&&b.caido}},
  crucifijo_te_levanta_solo(){const [a,b]=juntos(2);con(a,()=>{a.bar[4]='crucifijo';a.uses[4]=1});a.hp=0;pasar(.1);const una=!a.caido&&a.hp===50&&!a.bar[4];a.hp=0;pasar(.1);return{ok:una&&a.caido&&g.state==='play'}},
  crucifijo_del_ultimo_en_pie(){const [a,b]=juntos(2);b.hp=0;pasar(.1);a.bar[0]='crucifijo';a.uses[0]=1;a.hp=0;pasar(.1);return{ok:g.state==='play'&&a.hp===50&&b.caido}},
  crucifijo_solo_en_cooperativo(){const v=n=>{juntos(n);let c=0,b=0;for(let i=0;i<6000;i++){const k=randItem();if(k==='crucifijo')c++;if(k==='botiquin')b++}const ay=objetosDeAhora().includes('crucifijo');return[c>0,b>0,ay]};const a=v(1),b=v(2);return{ok:''+a==='false,true,false'&&''+b==='true,true,true',a,b}},
  nadie_roba_el_crucifijo(){const [a]=juntos(2);const z=zombi('evolucionado',1500,1000);con(a,()=>applyPowerup('clon'));g.boxes=[newBox({x:1500,y:1010},{item:'crucifijo'})];a.x=300;pasar(3);return{ok:g.boxes.length===1&&!z.item}},
  zombie_con_botiquin_cura_a_otro(){juntos(2);const z=zombi('evolucionado',1700,800,{item:'botiquin',usos:1,cd:0}),w=zombi('grandote',1750,860);w.hp=20;pasar(.3);return{ok:w.hp>60&&!z.item,hp:w.hp}},
  clon_con_botiquin_cura_al_dueno(){const [a]=juntos(1);a.hp=40;applyPowerup('clon');const c=g.clones[0];c.bar.fill(null);darleAlClon(c,'botiquin');pasar(1);return{ok:a.hp===90&&!c.bar.includes('botiquin'),hp:a.hp}},
  // cada jefe y cada bestia con cuatro jugadores: ninguna cuenta rota, y a todos los pueden alcanzar
  ...Object.fromEntries(JEFES.map(j=>['cuatro_contra_'+j.id,()=>{const L=juntos(4);L.forEach((p,i)=>{p.x=900+(i%2)*600;p.y=600+(i>>1)*400});const z=jefe(j.id,1200,800);z.cd=z.cd2=1;let nan=0;const b=new Set();pasar(25,()=>{for(const p of L){if(!Number.isFinite(p.x+p.y+p.hp))nan++;p.hp=Math.max(p.hp,60)}for(const o of g.zs){if(!Number.isFinite(o.x+o.y))nan++;b.add(o.blanco?.n)}z.hp=Math.max(z.hp,z.max*.2)});return{ok:!nan&&g.state==='play'&&b.size>=1,nan,blancos:[...b]}}])),
  partida_de_cuatro(){mapa.obs=obs=ORIG.obs;cuantosJuegan=4;usarMapa('barrio');newGame();g.paused=true;let nan=0;const its=Object.keys(ITEMS).filter(k=>ITEMS[k].w>0);
    pasar(60,i=>{g.jugadores.forEach((j,n)=>con(j,()=>{if(j.caido)return;if(i%60===n){const s=g.bar.indexOf(null);if(s>=0){const k=its[(i/60+n*7|0)%its.length];g.bar[s]=k;g.uses[s]=ITEMS[k].usos||1}g.sel=(g.sel+1)%10}const e=g.zs[n]||g.zs[0];if(e){g.mx=e.x;g.my=e.y}g.down=i%50<35;if(i%50===n)use();if(i%170===n)throwIt();if(i%400===n*9)applyPowerup(Object.keys(POWERUPS)[(i/400+n|0)%10])}));
      for(const o of [...g.jugadores,...g.zs])if(!Number.isFinite(o.x+o.y+o.hp))nan++});
    return{ok:!nan&&g.wave>=2,nan,oleada:g.wave,estado:g.state,vivos:activos().length}}
};
var FOTOS={};
