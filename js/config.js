// Configuración del juego: acá se pueden ajustar objetos, powerups, zombies y jefes.
// La pantalla de Ayuda (tecla H) se arma sola con estos datos.

// ---------- Objetos (salen de las cajas y van a la barra) ----------
// w = qué tan seguido sale en las cajas (más alto = más seguido; los que curan se reparten entre ellos: ver SALUD)
// usos = durabilidad (golpes, balas, segundos...). Cuando llega a 0 el objeto se gasta.
// unidad = cómo se llaman los usos en la ayuda
// auto = se sigue usando mientras mantenés apretado el clic
// barra = se gasta de a poco (combustible, batería) en vez de a unidades
// fin = mensaje cuando se gasta
// comida = se come (o se toma) con clic y da esa vida
// queda = lo que te queda en la mano después de comerlo, y resto = cómo se avisa
// soloCoop = sale solo cuando juegan dos o más
const ITEMS={
  katana:{name:'Katana',w:16,usos:30,unidad:'golpes',auto:true,fin:'¡Se rompió la katana!',
    desc:'Corte rápido en arco hacia donde apuntás. Mantené el clic. Con F la tirás.'},
  pistola:{name:'Pistola',w:15,usos:15,unidad:'balas',auto:true,fin:'Pistola sin balas',
    desc:'Tiros comunes, rápidos y precisos. Mantené el clic.'},
  laser:{name:'Pistola de energía',w:8,usos:12,unidad:'disparos',auto:true,fin:'Pistola de energía sin batería',
    desc:'Dispara rayitos cortos de energía que atraviesan a todos los zombies y siguen hasta chocar con una pared.'},
  laserrojo:{name:'Visor láser',w:7,usos:5,unidad:'segundos de energía',auto:true,barra:true,fin:'Al visor láser se le acabó la energía',
    desc:'Un lente rojo sobre los ojos: mantené el clic y sale un rayo de tus ojos que golpea y empuja a todos los zombies en línea.'},
  escopeta:{name:'Escopeta',w:10,usos:6,unidad:'cartuchos',auto:true,fin:'Escopeta sin cartuchos',
    desc:'Siete perdigones en abanico. Muy fuerte de cerca, corto alcance.'},
  lanzallamas:{name:'Lanzallamas',w:8,usos:6,unidad:'segundos de combustible',auto:true,barra:true,fin:'Lanzallamas sin combustible',
    desc:'Cono de fuego mientras mantenés el clic. Los zombies siguen ardiendo un rato.'},
  granada:{name:'Granada',w:11,
    desc:'La tirás hacia el mouse, vuela en arco y explota al rato. Deja un cráter.'},
  minas:{name:'Minas',w:9,usos:3,unidad:'minas',fin:'No quedan minas',
    desc:'Las dejás en el piso. Se activan en un segundo y explotan cuando las pisa un zombie.'},
  ataque:{name:'Ataque aéreo',w:5,
    desc:'Clic en cualquier lugar: pasa un avión y bombardea la zona en línea. Deja cráteres.'},
  piedra:{name:'Piedra de teleport',w:13,
    desc:'La tirás y te teletransportás al lugar donde cae.'},
  doble:{name:'Doble Teleport',w:8,usos:2,unidad:'saltos',
    desc:'Salto instantáneo hacia el mouse, incluso a través de paredes. Dos seguidos.'},
  telequinesis:{name:'Telequinesis',w:8,usos:3,unidad:'agarres',
    desc:'Mantené el clic sobre un zombie o una caja, arrastralo y soltalo para lanzarlo.'},
  superheroe:{name:'Traje de superhéroe',w:6,
    desc:'Durante 15 segundos, tus piñas con la mano vacía eliminan de un golpe.'},
  zanahoria:{name:'Zanahoria',w:15,comida:25,
    desc:'Clic para comerla (+25 de vida). Con F la tirás como proyectil.'},
  banana:{name:'Banana',w:13,comida:25,queda:'cascara',resto:'Te quedó la cáscara',
    desc:'Clic para comerla (+25 de vida) y te queda la cáscara en la mano. Con F la tirás entera como proyectil.'},
  botiquin:{name:'Botiquín',w:10,
    desc:'Clic: te curás vos (+50 de vida). Con F curás al compañero lastimado que tengas al lado. No levanta a un caído.'},
  suero:{name:'Suero',w:5,
    desc:'Una bolsa de sangre: es lo que más cura (+75 de vida), pero tarda dos segundos y medio en pasar. Mientras tanto caminás lento y no podés usar otra cosa. Si cambiás de objeto se corta, y no lo perdés.'},
  analgesicos:{name:'Analgésicos',w:7,
    desc:'Clic para tomarlos: te curan de a poco, 30 de vida en 5 segundos. Si tomás otros, se suman.'},
  whisky:{name:'Botella de whisky',w:7,comida:35,queda:'botella',resto:'Te quedó la botella',
    desc:'Cura más que la comida (+35 de vida), pero por unos segundos ves todo borroso. Después te queda la botella vacía para tirarla. Con F la tirás llena.'},
  botella:{name:'Botella vacía',w:0,
    desc:'Te queda cuando tomás el whisky. Clic o F para tirarla: se hace pedazos en la cabeza del zombie.'},
  crucifijo:{name:'Crucifijo',w:7,soloCoop:true,
    desc:'Usalo al lado de un compañero caído y se levanta con media vida. Si el que cae sos vos y lo tenés en la barra, te levanta solo.'},
  cascara:{name:'Cáscara de banana',w:0,
    desc:'Te queda cuando comés una banana. Clic o F para tirarla al piso: el zombie que la pisa se resbala, sale patinando y se lastima. Si se la pega contra una pared o contra otro zombie, más todavía.'},
  auto:{name:'Auto',w:7,
    desc:'Sale a toda velocidad y atropella a todos los zombies del camino.'},
  trineo:{name:'Trineo de Papá Noel',w:6,
    desc:'Como el auto: cruza a toda velocidad atropellando zombies, pero suena con campanitas de Navidad y va dejando cajas de regalo por el camino.'},
  minigun:{name:'Minigun Vulcan',w:6,usos:150,unidad:'balas',auto:true,barra:true,fin:'Minigun sin balas',
    desc:'Seis cañones que giran: mantené el clic, tarda un poquito en arrancar y después escupe balas sin parar. Mientras dispara caminás más lento.'},
  c4:{name:'C4',w:7,
    desc:'Clic: la dejás pegada en el piso. Con F la tirás hacia el mouse. En la barra se cambia por el Detonador: clic y ¡BUM! Alejate antes, que a vos también te pega.'},
  detonador:{name:'Detonador',w:0,oculto:true,
    desc:'Hace explotar el C4 que dejaste.'},
  lanzacohetes:{name:'Lanzacohetes Flashazo',w:5,usos:4,unidad:'cohetes',auto:true,fin:'Se acabaron los cohetes',
    desc:'Cuatro tubos, cuatro cohetes incendiarios, como en las pelis de acción de los 80. Cada cohete vuela hasta el mouse, explota y deja el piso en llamas.'},
  hipnosis:{name:'Hipnosis',w:7,usos:3,unidad:'hipnotismos',fin:'Se acabó la hipnosis',
    desc:'Un reloj que se balancea: hacé clic sobre un zombie y queda hipnotizado peleando de tu lado un rato. Va a buscar a los otros zombies. No funciona con los jefes.'},
  cebo:{name:'Cebo (cerebro)',w:8,
    desc:'Un cerebro fresco. Clic: lo dejás en el piso; con F lo tirás. Los zombies se olvidan de vos y van a comérselo; cuantos más lo muerden, menos dura. A los jefes no les interesa. Con una mina o un C4 al lado, ¡fiesta!'},
  bidon:{name:'Bidón de combustible',w:8,usos:6,unidad:'segundos de combustible',auto:true,barra:true,fin:'El bidón quedó vacío',
    desc:'Mantené el clic y caminá para dejar un chorro en el piso. Con F lo tirás y revienta en un charco grande. Después prendelo con algo de fuego: lanzallamas, visor láser, cohetes, explosiones o un zombie en llamas. ¡El fuego corre por todo el chorro!'},
  congelador:{name:'Rayo congelador',w:7,usos:6,unidad:'segundos de energía',auto:true,barra:true,fin:'El rayo congelador se quedó sin frío',
    desc:'Mantené el clic: primero los frena y después los deja hechos un cubito. Congelados no se mueven ni te lastiman, y los golpes les hacen más daño. A los jefes solo los frena. El fuego los descongela.'},
  boomerang:{name:'Boomerang',w:9,
    desc:'Va y vuelve girando, y golpea a todos los zombies que cruza, a la ida y a la vuelta. Si lo atrapás, lo tenés de nuevo. Pero ojo: cada tanto lo tirás y no vuelve.'},
  guitarra:{name:'Guitarra eléctrica',w:9,usos:20,unidad:'guitarrazos',auto:true,fin:'¡Se rompió la guitarra! Eso es rock.',
    desc:'¡Suena cada vez que pegás! Golpe ancho que los manda lejos. Con F la tirás.'},
  gancho:{name:'Gancho de escalada',w:8,usos:8,unidad:'tiros',fin:'Se cortó la soga del gancho',
    desc:'A los zombies comunes los elimina; a los demás los lastima y te los trae, un ratito mareados. También trae cajas. Si se clava en una casa, una pared o un árbol, te lleva volando hasta ahí. A los jefes los lastima, pero no los puede traer.'},
  shuriken:{name:'Shurikens místicos',w:8,usos:3,unidad:'shurikens',
    desc:'Tres estrellas mágicas que giran alrededor tuyo hasta que las lanzás (no lastiman por estar cerca). Clic: tirás una. F: todas juntas en abanico. Doblan un poquito hacia los zombies y atraviesan a varios.'},
  trapezoedro:{name:'Trapezoedro Resplandeciente',w:5,
    desc:'Una caja de otro mundo con un cristal negro adentro. Clic: la dejás; con F la tirás. Al segundo se abre, y unos tentáculos agarran a los zombies que estén cerca y se los tragan. ¡Pero si te quedás cerca también te agarran a vos! Caminá para el otro lado y te soltás. A los jefes los lastima, pero no se los puede tragar, y no llega a los que vuelan. No soporta la luz: el fuego o un rayo la cierran.'},
  necronomicon:{name:'Necronomicón',w:5,
    desc:'Un libro que se lee solo. Clic (o F): los zombies que eliminaste hace poco cerca tuyo se levantan y pelean de tu lado un rato; después se desarman. Con el libro en la mano ves en el piso cuáles se van a levantar. Si no hay ninguno, no se gasta. Los jefes no vuelven, ni los que se tragó alguien.'},
  matafuegos:{name:'Matafuegos',w:7,usos:5,unidad:'segundos de espuma',auto:true,barra:true,fin:'Matafuegos vacío',
    desc:'Mantené el clic: la espuma apaga el fuego, lastima y deja lentos a los zombies. Lo mejor es tirarlo con F: pega un golpazo y revienta en una nube de espuma.'},
  sopladora:{name:'Sopladora',w:8,usos:7,unidad:'segundos de combustible',auto:true,barra:true,fin:'Sopladora sin combustible',
    desc:'La de barrer hojas, pero para zombies. El aire no lastima: los manda volando, y se lastiman cuando se estrellan contra una pared o chocan entre ellos. A los jefes casi no los mueve.'},
  red:{name:'Red',w:8,usos:3,unidad:'redes',fin:'No quedan redes',
    desc:'La tirás hacia el mouse y atrapa a todos los que agarre, hasta a los cuervos. No lastima, pero por un rato no se mueven ni te pegan: ideal para tirarles con otra cosa. ¡Después se sueltan! A los jefes solo los frena.'},
  hacha:{name:'Hacha medieval',w:9,usos:22,unidad:'hachazos',auto:true,fin:'¡Se rompió el hacha!',
    desc:'De doble filo y pesada: más lenta que la katana, pero pega mucho más. Cada tanto decapita y lo elimina de un golpe (a los jefes no). Con F la tirás.'},
  tazer:{name:'Pistola tazer',w:9,usos:10,unidad:'descargas',auto:true,fin:'Tazer sin batería',
    desc:'Dispara unos dardos con cable, de alcance corto. Lastima poquito, pero deja al zombie aturdido un par de segundos: no se mueve ni te pega. La chispa prende el combustible. A los jefes no los aturde.'},
  fragmentacion:{name:'Granada de fragmentación',w:8,
    desc:'La explosión es chiquita: lo que lastima son los fragmentos, que salen para todos lados y llegan lejos. Cuanto más cerca, más fragmentos se come cada uno. Las paredes los frenan.'},
  bate:{name:'Bate de béisbol',w:12,usos:35,unidad:'batazos',auto:true,fin:'¡Se partió el bate!',
    desc:'Rápido como la katana y menos fuerte, pero cada batazo los manda bien lejos. Con F lo tirás.'},
  motosierra:{name:'Motosierra',w:6,usos:7,unidad:'segundos de combustible',auto:true,barra:true,fin:'Motosierra sin combustible',
    desc:'Mantené el clic: corta a todo lo que tengas adelante, y al que cortás no te puede pegar. Pero se engancha: mientras achurás casi no te podés mover, y los demás se te vienen encima. Soltá el clic para zafar.'}
};

// Lo que te cura. Entre todos salen en AJUSTES.saludEnCajas de las cajas, haya las armas que haya: el w de estos objetos solo
// dice cuál de ellos toca. Para sumar una cura nueva: agregala acá y en ITEMS.
const SALUD=['botiquin','suero','analgesicos','whisky','zanahoria','banana'];
// Cómo se agrupan en la Ayuda: título y objetos, en el orden en que se ven. Lo que no esté acá sale al final, en "Otros".
const GRUPOS_AYUDA=[
  ['Para curarse',[...SALUD,'crucifijo']],
  ['Cuerpo a cuerpo',['katana','hacha','bate','guitarra','motosierra','superheroe']],
  ['Armas de fuego',['pistola','escopeta','minigun']],
  ['Energía y electricidad',['laser','laserrojo','tazer']],
  ['Fuego y frío',['lanzallamas','bidon','congelador','matafuegos']],
  ['Explosivos',['granada','fragmentacion','minas','c4','lanzacohetes','ataque']],
  ['Para lanzar',['boomerang','shuriken','botella']],
  ['Para atropellar',['auto','trineo']],
  ['Para frenar, distraer o mover zombies',['red','sopladora','cascara','cebo','hipnosis','telequinesis']],
  ['Para moverte',['piedra','doble','gancho']],
  ['De otro mundo',['trapezoedro','necronomicon']]
];

// ---------- Powerups (aparecen brillando en el mapa; se agarran pasando por encima) ----------
const POWERUPS={
  radar:{name:'Radar',corto:'Ves zombies y cajas en la pantallita.',
    desc:'Pantallita arriba a la derecha con zombies (rojo), cajas (amarillo) y powerups (celeste). Tiene batería.'},
  chaleco:{name:'Chaleco antibalas',corto:'Aguanta daño antes que tu vida.',
    desc:'Absorbe daño antes de que te baje la vida. Cuando se gasta, se rompe. Si agarrás un campo de fuerza, lo reemplaza (y al revés).'},
  campo:{name:'Campo de fuerza',corto:'Aguanta daño y rebota los disparos.',
    desc:'Una burbuja de energía: absorbe daño antes que tu vida, como el chaleco, y además rebota los disparos enemigos (balas, rayitos, ácido, terrones, cohetes) hacia los zombies, que les pegan el doble. Cada rebote también gasta el campo. Si agarrás un chaleco, lo reemplaza (y al revés).'},
  clarividencia:{name:'Clarividencia',corto:'Ves qué hay dentro de cada caja.',
    desc:'Durante un rato ves qué objeto hay adentro de cada caja antes de abrirla.'},
  velocidad:{name:'Velocidad extra',corto:'¡A correr!',
    desc:'Corrés mucho más rápido y dejás un rastro de luz al moverte.'},
  jetpack:{name:'Jetpack',corto:'¡Volás por encima de todo!',
    desc:'Una mochila cohete con llamitas: vas un poco más rápido y volás por encima de casas, paredes, árboles y agua, como los enemigos que vuelan. Si se acaba el combustible arriba de algo, te lleva volando al lugar libre más cercano.'},
  clon:{name:'ADN clon',corto:'Un clon tuyo pelea de tu lado.',
    desc:'Aparece un clon tuyo que arranca con una copia de una de tus armas. Pelea a tu lado, distrae a los zombies y abre cajas para conseguir más armas. Dura poco, y cada golpe que recibe le saca tiempo. No te saca las cajas que tenés cerca, y lo que no llega a usar te lo deja.'},
  tormenta:{name:'Tormenta',corto:'Llevá a los zombies a las marcas: ¡ahí caen los rayos!',
    desc:'Se oscurece, llueve y caen rayos cerca tuyo. Antes de cada uno se marca el lugar en el piso: llevá a la horda para ahí. El rayo lastima, deja mareados a los zombies y prende el combustible. ¡No te quedes en la marca!'},
  meteoritos:{name:'Meteoritos',corto:'¡Llevá a los zombies a las marcas y alejate!',
    desc:'Llueven piedras del espacio cerca tuyo. Como en la tormenta, primero se marca dónde caen. Son menos que los rayos, pero explotan más grande y dejan cráter y fuego.'},
  pildora:{name:'Píldora extraña',corto:'¿Qué hará?',
    desc:'Nadie sabe qué hace hasta que la toma. Puede ser: regeneración leve, gigantismo (golpes más fuertes y más largos), electrostática (lastima a los que se acercan), cuerpo óleo (vas dejando combustible al caminar) o transparencia intermitente (desaparecés un segundo y te pierden de vista).'}
};
// Lo que puede hacer la píldora extraña (toca uno al azar)
const PILDORA={
  regeneracion:{name:'Regeneración leve',segundos:20,color:'#7dff8a',desc:'recuperás vida de a poquito'},
  gigantismo:{name:'Gigantismo',segundos:18,color:'#ff9f1c',desc:'tus golpes pegan mucho más fuerte'},
  electrostatica:{name:'Electrostática',segundos:18,color:'#8fd8ff',desc:'los zombies que se te acercan reciben descargas'},
  oleo:{name:'Cuerpo óleo',segundos:18,color:'#c98a2b',desc:'dejás combustible al caminar. ¡Prendelo con fuego!'},
  transparencia:{name:'Transparencia intermitente',segundos:20,color:'#d6e4f0',desc:'cada tanto desaparecés y no te siguen'}
};

// ---------- Zombies ----------
// hp = vida, sp = velocidad, r = tamaño, dps = daño por segundo, pts = puntos
// desde = oleada en la que empiezan a aparecer, peso = qué tan seguido aparecen
// vuela = pasa por encima de las paredes y de lo que está en el piso. inflamable = al morir deja un charco de combustible.
// inerte = no piensa: no se distrae, no se hipnotiza ni se lo comen. fijo = no hay forma de moverlo de su lugar, y la oleada termina aunque siga ahí. mecanico (jefes) = suena a metal y se cae prendido fuego.
// dano = por cuánto se multiplica cada tipo de daño (menos de 1 resiste, más de 1 sufre; lo que no figura vale 1). Los tipos:
//   balistica (balas y perdigones), energia (pistola de energía, visor láser), fuego, hielo, electrico (rayos y electrostática), espuma (chorro del matafuegos),
//   explosion, golpe (cuerpo a cuerpo) e impacto (objetos tirados, boomerang, shurikens, autos, zombies revoleados...)
const ZT={
  comun:{name:'Zombie común',hp:30,sp:68,r:15,dps:14,pts:10,skin:'#7fb069',shirt:'#5a4a6b',desde:1,peso:10,
    desc:'Camina directo hacia vos, casi siempre en grupo.'},
  corredor:{name:'Zombie corredor',hp:16,sp:135,r:13,dps:9,pts:15,skin:'#a3c46a',shirt:'#8a3b3b',desde:2,peso:4,
    desc:'Muy rápido pero con poca vida.'},
  lobo:{name:'Zombie lobo',hp:24,sp:115,r:14,dps:12,pts:20,skin:'#8d8f94',shirt:'#5c5e63',desde:2,peso:3,
    desc:'Rápido, y cuando está cerca pega un salto hacia vos.'},
  grandote:{name:'Zombie grandote',hp:130,sp:42,r:23,dps:26,pts:40,skin:'#5c8a4a',shirt:'#3a3f2e',desde:3,peso:2,
    desc:'Lento pero aguanta muchísimo y pega fuerte.'},
  swat:{name:'Zombie SWAT',hp:70,sp:55,r:17,dps:16,pts:30,skin:'#7fb069',shirt:'#1d2b44',desde:3,peso:3,empuje:.3, // empuje = cuánto lo mueve lo que no es golpe
    dano:{balistica:.5,energia:.5,explosion:.5,impacto:.5,fuego:.5,hielo:.5,electrico:.5,espuma:.5},
    desc:'Casco, escudo y chaleco: balas, rayos y explosiones le hacen la mitad. Los golpes cuerpo a cuerpo le hacen todo.'},
  evolucionado:{name:'Zombie evolucionado',hp:60,sp:75,r:16,dps:12,pts:50,skin:'#9b7fd1',shirt:'#3b2a5c',desde:4,peso:2,
    desc:'Roba cajas y usa de verdad lo que le toca: pistola, escopeta, láser, lanzallamas, katana, minas, auto, telequinesis... Cuando lo gasta, va por otra caja. Si lo eliminás, suelta la caja.'},
  rugbier:{name:'Zombie rugbier',hp:48,sp:84,r:16,dps:16,pts:25,skin:'#7fb069',shirt:'#8c1f2c',desde:3,peso:3,
    desc:'Casco, hombreras, el balón bajo un brazo y el otro adelante. Va un poco más rápido que el común y cada tanto te tira el balón, que te empuja. Después lo va a buscar: ¡aprovechá!'},
  cuervo:{name:'Cuervo',hp:14,sp:170,r:12,dps:0,pts:20,skin:'#23252d',shirt:'#17181d',desde:4,peso:3,vuela:true,chispas:'#2b2d36',
    desc:'Vuela en círculos alrededor tuyo por encima de todo. Grazna, se queda un instante quieto y se tira en picada a donde estabas: corréte y pegale cuando pasa. Tiene muy poca vida.'},
  // enfria = cuánto más rápido se congela, alBalazo = cartelito cuando le pega una bala
  viscosidad:{name:'Viscosidad',hp:90,sp:46,r:19,dps:14,pts:40,skin:'#de9c30',shirt:'#6b4312',desde:5,peso:2,inflamable:true,enfria:1.8,alBalazo:'¡blup!',chispas:'#c98a2b',
    dano:{balistica:.35,fuego:1.8,hielo:1.8,electrico:1.8,energia:1.8,espuma:1.8},
    desc:'Un moco de combustible. Las balas se le hunden y casi no le hacen nada, pero el fuego, el hielo, los rayos y la energía le hacen mucho más. Escupe baba que te frena y se come a los zombies lastimados para crecer. Al morir deja un charco de combustible: ¡prendelo!'},
  // No sale en las oleadas: es una caja falsa (ver updateCajas) que despierta cuando alguien la abre. desde = oleada en la que empiezan a aparecer
  cofre:{name:'Cofre de los Profundos',hp:160,sp:0,r:22,dps:18,pts:60,skin:'#3f7d6a',shirt:'#16332e',desde:3,peso:0,refuerzo:true,inerte:true,fijo:true,chispas:'#3f7d6a',aparece:'haciéndose pasar por una caja',
    dano:{electrico:1.8,fuego:.6},
    desc:'Parece una caja más, pero tiene percebes, gotea y cada tanto se le escapa una mirada (más si le apuntás). Si alguien lo abre, asoma una masa llena de ojos y bocas que lo agarra y se lo come: a vos, o a un zombie. Caminá para el otro lado y te soltás. No se mueve de su lugar y, si no pesca nada, se vuelve a cerrar. Si lo eliminás, te da lo que tenía adentro. Está empapado: los rayos le duelen mucho y el fuego poco. La clarividencia lo delata.'},
  // refuerzo = no salen en las oleadas: los pone El Gusano Gigante
  gusanito:{name:'Gusano mutante',hp:18,sp:105,r:11,dps:8,pts:10,skin:'#d98c95',shirt:'#a8505e',desde:25,peso:0,refuerzo:true,de:'El Gusano Gigante',
    desc:'Sale de los huevos del Gusano Gigante. Chiquito y rápido, viene en grupo. Si rompés los huevos antes, no nacen.'},
  huevo:{name:'Huevo de gusano',hp:20,sp:0,r:13,dps:0,pts:5,skin:'#efe3c2',shirt:'#c9b98a',desde:25,peso:0,refuerzo:true,oculto:true,inerte:true,
    desc:'Lo pone El Gusano Gigante. Al rato se abre y salen dos gusanos mutantes.'},
  gris_psiquico:{name:'Gris psíquico',hp:30,sp:70,r:15,dps:6,pts:20,skin:'#b8bec6',shirt:'#8a919b',desde:99,peso:0,refuerzo:true,de:'El Platillo Volador',
    desc:'Extraterrestre flaquito y cabezón. Te agarra con la mente y te arrastra hacia él.'},
  gris_rayo:{name:'Gris con arma de energía',hp:26,sp:75,r:15,dps:6,pts:20,skin:'#b8bec6',shirt:'#6f7a86',desde:99,peso:0,refuerzo:true,de:'El Platillo Volador',
    desc:'Extraterrestre flaquito y cabezón. Se queda lejos y te tira ráfagas de rayitos de energía.'}
};

// ---------- Jefes (uno cada 3 oleadas, van rotando) ----------
const JEFES=[
  {id:'carnicero',name:'El Carnicero Gigante',hp:1400,sp:45,r:40,dps:40,pts:300,skin:'#5c8a4a',shirt:'#6b2d2d',
    desc:'Enorme y lento. Se prepara y embiste en línea recta; de cerca da pisotones que te empujan y rompen el piso.'},
  {id:'reina',name:'La Reina Ácida',hp:1000,sp:60,r:30,dps:20,pts:300,skin:'#9fd356',shirt:'#3d5a1e',
    desc:'Escupe ácido que deja charcos que queman, y llama zombies para que la ayuden.'},
  {id:'brujo',name:'El Brujo Teletransportador',hp:900,sp:70,r:26,dps:20,pts:300,skin:'#b39ddb',shirt:'#2a1745',
    desc:'Aparece y desaparece cerca tuyo y tira granadas. Con poca vida se enoja y lo hace más rápido.'},
  // vuela = pasa por encima de las paredes, no pisa minas y no te pega de cerca
  {id:'helicoptero',name:'El Helicóptero SWAT',hp:1100,sp:170,r:34,dps:0,pts:350,skin:'#1d2b44',shirt:'#2c4270',vuela:true,mecanico:true,enojo:'¡en llamas!',chispas:'#ffd23f',
    desc:'Vuela por encima de las paredes dando vueltas a tu alrededor. Antes de disparar se queda quieto y te apunta con una mira láser roja: ¡corré para un costado o escondete! También tira cohetes que dejan fuego y baja zombies SWAT con una soga.'},
  {id:'super',name:'El Súper Evolucionado',hp:1200,sp:72,r:28,dps:25,pts:400,skin:'#9b7fd1',shirt:'#3b2a5c',enojo:'¡cerebro a full!',
    desc:'Un evolucionado con un cerebro gigante y gafas. Arranca con dos armas y con la mente se trae las cajas de lejos: junta hasta cuatro y las va usando una tras otra. Con media vida piensa más rápido. Si lo derrotás, suelta todo lo que juntó.'},
  {id:'gusano',name:'El Gusano Gigante',hp:1700,sp:150,r:34,dps:30,pts:400,skin:'#c97b84',shirt:'#8e4a56',enojo:'¡furioso!',
    desc:'Anda bajo tierra removiendo el piso, y ahí no le podés pegar. Saca brazos del suelo (el piso se agrieta antes) que se estiran para agarrarte, y si te alejás te tiran terrones: cuando se echan para atrás, esquivá y pegales. Cada tanto asoma la cabeza y escupe ácido, y pone huevos de donde salen gusanos mutantes.'},
  {id:'platillo',name:'El Platillo Volador',hp:1500,sp:150,r:40,dps:0,pts:450,skin:'#aab4c0',shirt:'#6f7a86',vuela:true,mecanico:true,enojo:'¡sobrecargado!',chispas:'#5ce1e6',
    desc:'Flota sobre las paredes. Se queda quieto juntando energía y dispara un rayo como el visor láser que te va siguiendo: ¡corré, que es más lento que vos! También baja grises con un haz de luz.'}
];

const AJUSTES={
  superheroeSegundos:15,      // cuánto dura el traje
  dobleAlcance:340,        // distancia máxima de cada salto del Doble Teleport
  telequinesisAlcance:520, // hasta dónde llega la telequinesis
  cintaVelocidad:80,       // velocidad de las cintas de La Fábrica
  rioVelocidad:90,         // corriente de los ríos de El Bosque (a favor vas más rápido, en contra más lento)
  lagunaLento:.55,         // en las lagunas caminás a esta parte de tu velocidad
  radarSegundos:35,        // batería del radar
  radarAlcance:1100,       // qué tan lejos ve el radar
  chalecoPuntos:60,        // daño que aguanta el chaleco antes de romperse
  campoPuntos:60,          // daño que aguanta el campo de fuerza antes de apagarse
  campoRebote:1, campoReboteMin:3, campoReboteCohete:15, // cuánto gasta el campo cada rebote: el daño del tiro × campoRebote (mínimo campoReboteMin; un cohete gasta campoReboteCohete)
  clarividenciaSegundos:30,
  velocidadSegundos:15, velocidadExtra:1.6,
  cascaraDanio:30, cascaraEmpuje:480, cascaraSegundos:45, // la cáscara: daño al resbalar, qué tan lejos sale patinando y cuánto dura en el piso
  trineoCajas:3,           // cajas que deja el trineo al pasar
  jetpackSegundos:15, jetpackVelocidad:1.25, jetpackAterriza:420, // el jetpack: cuánto dura y cuánto más rápido vas
  powerupCada:[14,24],     // cada cuántos segundos aparece un powerup (mínimo, máximo)
  clonSegundos:30, clonVelocidad:200, clonMaximo:2, clonDistrae:230, clonTeDeja:130, // ADN clon: cuánto dura si no lo tocan (cada golpe le saca tiempo), cuántos a la vez, desde dónde distrae zombies y a qué distancia tuya no toca las cajas
  climaCerca:130, climaLejos:270, // a qué distancia tuya caen los rayos y los meteoritos
  tormentaSegundos:22, rayoCada:[.8,1.4], rayoAviso:1.4, rayoRadio:85, rayoDanio:85, rayoTeDuele:12, // rayoTeDuele = daño si te quedás en la marca (0 = nada)
  meteoritosSegundos:20, meteoritoCada:[1.2,2], meteoritoAviso:1.7, meteoritoRadio:110, meteoritoDanio:130, meteoritoTeDuele:20,
  regeneracionVida:2, gigantismoTalla:1.5, gigantismoDanio:2.5, gigantismoAlcance:1.4, electroRadio:125, electroDanio:40, // píldora: vida y daño por segundo
  transparenciaSegundos:1, transparenciaCada:3, // desaparecés 1 segundo de cada 3
  balonCada:[3.5,6], balonVelocidad:430, balonDanio:12, // el balón del rugbier
  cuervoAviso:.55, cuervoPicada:520, cuervoDanio:11,
  babaDanio:7, viscosaHerido:.75, viscosaHuele:420, viscosaMaximo:6, viscosaVida:35, viscosaCrece:3, // viscosidad: con cuánta vida (o menos) se come a un zombie, desde dónde lo huele, cuántos como mucho, y la vida y el tamaño que gana con cada uno
  granadaDanio:90, minaDanio:110, ataqueDanio:75,
  c4Danio:220, c4Radio:170,  // la explosión del C4 (también te lastima si estás cerca)
  coheteDanio:70, fuegoSegundos:4, // cohetes del Flashazo y cuánto dura el fuego que dejan
  hipnosisSegundos:25, hipnosisAlcance:450, // cuánto dura un aliado hipnotizado y desde qué distancia
  ceboSegundos:14, ceboAlcance:650, ceboMordida:.12, // el cebo: cuánto dura, desde qué distancia lo huelen y cuánto más rápido se gasta por cada zombie que lo muerde
  naftaDura:60, naftaFuego:5, naftaDanio:22, // combustible derramado: cuánto queda en el piso, cuánto arde y daño por segundo
  congeladorAlcance:430, congeladorRapidez:1.5, congeladorDanio:12, hieloSegundos:4, hieloFragil:1.6, // rayo congelador (rapidez más alta = congela antes; frágil = daño extra a un congelado)
  boomerangDanio:34, boomerangPierde:.12, // boomerang: daño y probabilidad de que no vuelva (0.12 = 12 de cada 100)
  guitarraDanio:30,
  ganchoAlcance:480, ganchoDanio:25, ganchoMareo:1,
  shurikenDanio:50, shurikenAtraviesa:3,
  matafuegosDanio:14, matafuegosGolpe:70, matafuegosNube:130,
  sopladoraAlcance:210, sopladoraFuerza:620, // sopladora: hasta dónde llega y a qué velocidad los manda (el golpe es el del choque)
  redRadio:85, redSegundos:6, // red: cuánto abarca y cuánto tardan en soltarse
  hachaDanio:85, hachaDecapita:.15, // hacha: daño y probabilidad de decapitar en cada golpe (0.15 = 15 de cada 100)
  tazerDanio:12, tazerAturde:2.5, tazerAlcance:280,
  fragmentacionExplosion:20, fragmentos:28, fragmentoDanio:24, fragmentosAlcance:330, fragmentosZombie:18, // granada de fragmentación: daño de la explosión, cuántos fragmentos, daño de cada uno y hasta dónde llegan; cuántos larga la de un zombie
  bateDanio:24, bateEmpuje:720,
  motosierraDanio:200, motosierraAlcance:62, motosierraFrena:.3, motosierraTira:75, // motosierra: daño por segundo, alcance, a qué parte de tu velocidad caminás enganchado y con qué fuerza te arrastra hacia el que cortás
  trapezoSegundos:7, trapezoAbre:1, trapezoAlcance:190, trapezoBrazos:5, // Trapezoedro: cuánto queda abierto, cuánto tarda en abrirse, hasta dónde llega y cuántos agarra a la vez
  trapezoTira:260, trapezoTraga:160, trapezoJefe:35, // a los zombies: velocidad con la que los arrastra y daño por segundo en la boca; a un jefe, daño por segundo
  trapezoTeTira:100, trapezoTeDuele:14, // a vos: con qué fuerza te arrastra (caminás a 210, así que te podés soltar) y daño por segundo en la boca
  necroCuantos:5, necroAlcance:600, necroRecuerda:25, necroSegundos:20, // Necronomicón: a cuántos levanta, desde qué distancia, hasta cuántos segundos después de eliminados y cuánto pelean de tu lado
  cofreChance:.1, cofreAlcance:140, cofreEspera:.45, cofreDuerme:5, // Cofre de los Profundos: qué tan seguido una caja nueva es falsa (0 = nunca; hay una sola a la vez), hasta dónde llega, cuánto tarda en atacar y cuánto espera sin pescar nada antes de cerrarse
  cofreTira:240, cofreTraga:90, cofreTeTira:120, // a los zombies: velocidad con la que los arrastra y daño por segundo; a vos: con qué fuerza te arrastra (caminás a 210)
  coopZombies:.6, coopJefe:.6, coopCajas:.6, // por cada jugador de más: parte extra de zombies por oleada, de vida de los jefes y de cajas y powerups
  botiquinVida:50, crucifijoVida:50, ayudarAlcance:80, // cuánto curan, y qué tan cerca tenés que estar del compañero
  saludEnCajas:.16,        // qué parte de las cajas trae algo para curarte (.16 = una de cada seis)
  sueroVida:75, sueroSegundos:2.5, sueroFrena:.5, // suero: cuánto cura, cuánto tarda y a qué parte de tu velocidad caminás mientras tanto
  analgesicosVida:30, analgesicosSegundos:5,       // analgésicos: cuánto curan en total y en cuánto tiempo
  whiskySegundos:6, whiskyNubla:.8, botellaDanio:45, // whisky: cuánto te nubla la vista y con qué fuerza; daño de la botella tirada
  coopVuelve:25,           // con cuánta vida vuelve en la oleada siguiente el que estaba caído
  jefeCada:3,              // cada cuántas oleadas aparece un jefe
  marcasSegundos:45,       // cuánto duran los cráteres
  quemaduraSegundos:6,     // cuánto tardan en apagarse las marcas del visor láser
  manchaSegundos:25,       // manchas de zombies eliminados
  acidoSegundos:5          // charcos de ácido de la Reina
};
