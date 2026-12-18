// Configuración del juego: acá se pueden ajustar objetos y zombies.
// w = qué tan seguido sale el objeto en las cajas (más alto = más seguido)
// usos = cuántas veces se puede usar antes de que se gaste
// hp = vida, sp = velocidad, r = tamaño, dps = daño por segundo, pts = puntos
const ITEMS={
  katana:{name:'Katana',w:28},
  piedra:{name:'Piedra de teleport',w:24},
  zanahoria:{name:'Zanahoria',w:24},
  fiat:{name:'Auto Fiat',w:13},
  doble:{name:'Doble Teleport',w:14,usos:2},
  telequinesis:{name:'Telequinesis',w:14,usos:3},
  saitama:{name:'Traje de Saitama',w:9}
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
  cintaVelocidad:80        // velocidad de las cintas de La Fábrica
};
