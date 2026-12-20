// Configuración del juego: acá se pueden ajustar objetos y zombies.
// w = qué tan seguido sale el objeto en las cajas (más alto = más seguido)
// usos = durabilidad: golpes, balas, segundos de combustible, etc. Cuando llega a 0 el objeto se gasta.
// auto = se sigue usando mientras mantenés apretado el clic
// fin = mensaje cuando se gasta
const ITEMS={
  katana:{name:'Katana',w:18,usos:30,auto:true,fin:'¡Se rompió la katana!'},
  pistola:{name:'Pistola',w:16,usos:15,auto:true,fin:'Pistola sin balas'},
  laser:{name:'Pistola de energía',w:9,usos:8,auto:true,fin:'Pistola de energía sin batería'},
  escopeta:{name:'Escopeta',w:10,usos:6,auto:true,fin:'Escopeta sin cartuchos'},
  lanzallamas:{name:'Lanzallamas',w:9,usos:6,auto:true,barra:true,fin:'Lanzallamas sin combustible'},
  granada:{name:'Granada',w:12},
  minas:{name:'Minas',w:10,usos:3,fin:'No quedan minas'},
  piedra:{name:'Piedra de teleport',w:14},
  zanahoria:{name:'Zanahoria',w:16},
  fiat:{name:'Auto Fiat',w:8},
  doble:{name:'Doble Teleport',w:9,usos:2},
  telequinesis:{name:'Telequinesis',w:9,usos:3},
  saitama:{name:'Traje de Saitama',w:6}
};
// Powerups: aparecen sueltos en el mapa, se agarran caminando encima y no ocupan la barra
const POWERUPS={
  radar:{name:'Radar'},
  chaleco:{name:'Chaleco antibalas'}
};
const ZT={
  comun:{hp:30,sp:68,r:15,dps:14,pts:10,skin:'#7fb069',shirt:'#5a4a6b'},
  corredor:{hp:16,sp:135,r:13,dps:9,pts:15,skin:'#a3c46a',shirt:'#8a3b3b'},
  grandote:{hp:130,sp:42,r:23,dps:26,pts:40,skin:'#5c8a4a',shirt:'#3a3f2e'}
};
const AJUSTES={
  saitamaSegundos:15,      // cuánto dura el traje
  dobleAlcance:340,        // distancia máxima de cada salto del Doble Teleport
  telequinesisAlcance:520, // hasta dónde llega la telequinesis
  cintaVelocidad:80,       // velocidad de las cintas de La Fábrica
  radarSegundos:35,        // batería del radar
  radarAlcance:1100,       // qué tan lejos ve el radar
  chalecoPuntos:60,        // daño que aguanta el chaleco antes de romperse
  powerupCada:[16,26],     // cada cuántos segundos aparece un powerup (mínimo, máximo)
  granadaDanio:90, minaDanio:110
};
