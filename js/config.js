// Configuración del juego: acá se pueden ajustar objetos y zombies.
// w = qué tan seguido sale el objeto en las cajas (más alto = más seguido)
// hp = vida, sp = velocidad, r = tamaño, dps = daño por segundo, pts = puntos
const ITEMS={
  katana:{name:'Katana',w:30},
  piedra:{name:'Piedra de teleport',w:28},
  zanahoria:{name:'Zanahoria',w:28},
  fiat:{name:'Auto Fiat',w:14}
};
const ZT={
  comun:{hp:30,sp:68,r:15,dps:14,pts:10,skin:'#7fb069',shirt:'#5a4a6b'},
  corredor:{hp:16,sp:135,r:13,dps:9,pts:15,skin:'#a3c46a',shirt:'#8a3b3b'},
  grandote:{hp:130,sp:42,r:23,dps:26,pts:40,skin:'#5c8a4a',shirt:'#3a3f2e'}
};
