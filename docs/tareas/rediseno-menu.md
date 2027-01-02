# Rediseño del menú

## El pedido (textual)

> Quiero rediseñar la UI arrancando por la pantalla principal (mas anexos, luego vemos la partida). Largá 6 agentes. Uno que "arregle" la inicial (hoy incluso hay que escrolear para ver los botones) y los otros 5 versiones completamente nuevas. Especial enfasis en algunas, me pidió mi hijo "Le falta animación". Pensa que tiene 9 años y juega cosas de internet, roblox, etc. Me dice que cuando pases el mouse por los botones haga una animación como de lo que hace el boton, espero poder transmitir su sentimiento. Luego hacemos por param ver los resultados si te parece.

## Reglas

- **R1. No hay que bajar.** "hoy incluso hay que escrolear para ver los botones". En 1366×625 (una notebook con las barras del navegador), 1280×720 y 1920×1080 entran todos los botones a la vez, con 1 jugador, con 2 y con el cartel de "falta el joystick". En los anexos, los botones y **Volver** también están siempre a la vista: lo largo (las tarjetas de la ayuda, la tabla) baja adentro de su caja.
- **R2. Cada botón cuenta lo que hace.** "cuando pases el mouse por los botones haga una animación como de lo que hace el boton". No alcanza con que crezca o brille: es una escenita de lo que va a pasar si lo apretás, distinta para cada uno. Se tiene que entender sin leer. Por ejemplo, en La Trinchera pasa el helicóptero y tira una caja; en "2 en esta PC" entra corriendo el segundo.
- **R3. "Le falta animación".** La pantalla está viva aunque no toques nada, y responde al instante cuando apuntás (algo se mueve antes de 100 ms) y cuando apretás.
- **R4. Para un chico de 9 años** que "juega cosas de internet, roblox, etc.": grande, claro, con gracia, poca lectura. Nada de sangre ni terror.
- **R5. "versiones completamente nuevas"** (2 a 6): otra composición, otra tipografía, otro mundo. Si al sacarle los colores se parece al menú de ahora o al de otra versión, no sirve.
- **R6. Anexos:** ayuda, mejores puntajes, sugerencias, jugar en red y la sala se ven del mismo diseño. La partida, la pausa y el final quedan como están ("luego vemos la partida").
- **R7. Todo lo que anda hoy sigue andando:** joystick, teclado, 2 jugadores, red, récords.
- **R8. Zombies sin cara de tontos.** "De las otras no le gustó que los zombies tengan cara de tontos." La 1 usa los del juego, vistos desde arriba y sin cara. Vale también para lo que venga (partida, pausa, final): nada de ojos bizcos, párpados caídos, lengua afuera ni cara de bobo. En las otras: "Que sigan siendo los malos y que lo parezcan, no hace falta exagerar pero que no se vean como bobos". Ceño fruncido, ojos amarillos parejos y dientes en punta; sin sangre.
- **R9. La 1 es la titular.** "Vamos a dejar la 1 como titular, pero no quites las otras aun, dejalas que sigan saliendo cuando no estamos en PRODUCCION." En la PC, los numeritos están siempre; en la versión publicada sale la 1 y `?menu` no hace nada.
- **R10. El protagonista es un adulto.** "no tomar al protagonista como niño, hay un whisky y armas de fuego. Lo juegan niños pero simulan ser personas grandes como cuando ves dragon ball o similar." Los cuatro jugadores: cabeza chica, espalda ancha, piernas largas, ceño marcado y barba (la segunda jugadora, sin barba). Nada de ojos redondos enormes, cachetes colorados, lengua afuera ni textos de nene ("¡Yo solito!", "¿Y el nene?"). Vale también para la partida, la pausa y el final. R4 sigue: el que juega tiene 9 años.

## Las versiones (`?menu=N`)

| N | Archivos | Idea |
|---|---|---|
| 1 | `arreglado` | **El de siempre, arreglado.** La misma identidad (naranja, Bungee, fondo oscuro), pero entra todo, con jerarquía clara y con R2 en cada botón. El que ya conoce el juego no se pierde. |
| 2 | `barrio` | **Barrio vivo.** El menú es un lugar, como el lobby de un juego de Roblox: una escena vista desde arriba con el arte del juego, donde los botones son cosas del lugar (casas, un portón, una parada, un cartel). Tu personaje corre hacia lo que apuntás y ahí pasa algo; los zombies andan sueltos y te siguen. *Énfasis máximo en animación.* |
| 3 | `cajas` | **Cajas que se abren.** Cada botón es una caja sorpresa, el corazón del juego. Tiembla, espía, y al apuntarla se abre y salta de adentro lo que hace. Tapas, resortes, papel picado, peso y rebote. *Énfasis máximo en animación.* |
| 4 | `figuritas` | **Figuritas.** Álbum de figuritas y stickers: personajes grandes recortados con borde blanco, brillo holográfico que sigue al mouse, se despegan, se pegan torcidas, se dan vuelta. Colores planos y fuertes. |
| 5 | `historieta` | **Historieta.** Una página de cómic: cada botón es una viñeta quieta que cobra vida al apuntarla, con globos, onomatopeyas (¡POW!, ¡BZZZ!), tramas de puntos y líneas de velocidad. |
| 6 | `bloques` | **Mundo de bloques.** 3D de bloques, tipo Roblox o Minecraft: cada mapa es una islita que flota y al apuntarla se eleva, gira y arranca (cintas, helicóptero, río). Personajes cuadrados que saltan. Sin librerías nuevas: isométrico en canvas o CSS 3D. *Énfasis máximo en animación.* |

## Cómo se hace una versión

Dos archivos y nada más: `js/menus/<archivo>.js` y `css/menus/<archivo>.css`. Los carga `js/menus.js` (la 1 si la dirección no dice nada, u otra con `?menu=N`); `css/menus/base.css` ya hace que el menú y los anexos ocupen toda la ventana.

```js
registrarMenu({
  html(d){return `…`},            // el menú: va adentro de #ovc. d = datosMenu() (js/menus.js)
  alMontar(raiz,d){},             // después de ponerlo y conectar los clics. d.repetida: ya estaba abierto, no repetir la entrada
  alMostrar(pantalla,raiz){}      // después de abrir otra: 'red','sala','ayuda','puntajes','sugerencias' ('pausa','fin','prueba': no tocar)
});
```

- **Los clics los conecta el juego por id** (`js/interfaz.js`, `showMenu`). El HTML tiene que traer, como `<button>`: `#j1`, `#j2`, `#enred` (los tres adentro de `#jugadores`), `#control0` y `#control1` si `d.dos` (también adentro de `#jugadores`, con el texto de `d.controles` y `disabled` si falta), uno con `data-map="<id>"` por mapa (`disabled` si `d.falta`), `#ayuda`, y si `d.nube`, `#puntajes` y `#sugerir`. `#enred` va `disabled` si `d.falta`. Marcar cuál de `#j1`/`#j2` está elegido. Mostrar el nombre y el récord de cada mapa, y si falta el joystick, cómo conectarlo.
- **Apretar un mapa empieza en el acto.** Una transición de salida va por encima de la partida ya empezada (en `body`, con `pointer-events:none`, medio segundo como mucho), nunca antes.
- **Los anexos los arma el juego:** `showHelp` y `renderHelp` en `js/interfaz.js`, `showPuntajes` y `showSugerencias` en `js/libro.js`, `showRed` y `showSala` en `js/sala.js`. Se visten con CSS (`html[data-menu="N"][data-pantalla=ayuda] …`) y se animan desde `alMostrar`. No se cambia su HTML ni sus ids; se puede agregar. "Creando la sala…" y "¡Gracias!" también son pantallas. En la sala los mapas también son `[data-map]`.
- **`#ovf`** es un fondo que no se borra al cambiar de pantalla: ahí va lo que tiene que seguir andando. Adentro del menú, todo se rearma con cada cambio de jugadores.
- **`cadaCuadro(el, fn(dt,t))`** para animar con canvas: se corta solo. Nada de `requestAnimationFrame` ni `setInterval` sueltos.
- **El arte del juego:** `pintarTextura(ctx, clave, tamaño, giro)` pinta cualquier dibujo en un canvas común. Claves en `assets/LEEME.md` (`jugador_normal`, `z_comun`, `jefe_carnicero`, `it_caja`, `it_katana`, `auto`, `heli`…). Los personajes se ven desde arriba y miran a la derecha. `miniMapa(id)` da el mapa real en chico (600×400). Se puede dibujar arte propio con SVG, canvas o CSS; lo que no puede es quedar peor que el del juego.
- **Sonido:** `sonar('clave')` (claves en `assets/manifest.js`) al apuntar y al apretar, cortito y sin saturar: pasar el mouse rápido por todos no puede ser una ametralladora. El navegador no deja sonar hasta el primer clic.
- **Mouse, teclado y joystick por igual.** El joystick mueve el foco con `.focus()`: la animación arranca con `:hover` y con el foco, y el foco se tiene que ver bien. Un elemento a la vez. Un botón `disabled` no se anima como si anduviera.
- **El botón no se le escapa al mouse:** se anima lo de adentro o lo de alrededor (con `pointer-events:none`), no la zona que se toca.
- **`prefers-reduced-motion`:** sin movimiento de fondo ni sacudones; al apuntar, algo sobrio.
- **Liviano:** nada de `filter` ni recortes en algo que se mueve siempre: dos aletas así costaban más que todo un menú. Las animaciones CSS sin fin no las frena `cadaCuadro`; que sean chicas o de a pasos (`steps`). `transform` y `opacity`; canvas del tamaño que se ve; sin `filter` ni sombras animadas en cosas grandes. 60 cuadros por segundo en una notebook común. Sin librerías ni archivos de afuera: las tipografías, de Google Fonts con reserva del sistema (sin internet tiene que entrar igual).
- **Todo adentro de `(()=>{ … })()`:** una `function` entre llaves sueltas se vuelve global y pisa las del juego (pasó con `texto`).
- **No ponerle `display` a `#ov`** sin `:not([hidden])`: el menú queda encima de la partida.
- Abajo a la izquierda (`#menuSel`, unos 200×30 px) y abajo a la derecha (`#dbgBtn`, unos 70×30 px) quedan libres.
- Textos en español rioplatense, sin guiones largos. Código con el estilo del repo: nombres y comentarios en español, compacto, comentarios solo donde explican un porqué, fin de línea CRLF.

## Cómo se prueba

- `npm run probar -- --solo=menus --menu=N`: R1, los anexos, que se pueda apuntar a todo y que no haya errores.
- Con `--fotos` arma `pruebas/fotos/menuN_inicio.jpg`, `menuN_apuntar1.jpg` y `2` (cada fila es un botón: antes de apuntar, y a los 150, 500 y 1100 ms) y `menuN_anexos.jpg`. **Hay que mirarlas:** la prueba no sabe si es lindo ni si la animación cuenta algo.
- `npm run probar -- --solo=pantalla --menu=N`, y lo mismo con `controles` y `libro`: lo de siempre, con el diseño puesto.
- La batería completa (`npm run probar -- --menu=N`) la corre el que coordina, de a una: abre nueve Chrome.

## Tareas

- [x] Base común: `js/menus.js`, `?menu=N`, prueba de diseños
- [x] 1 arreglado
- [x] 2 barrio
- [x] 3 cajas
- [x] 4 figuritas
- [x] 5 historieta
- [x] 6 bloques
- [x] Batería completa con cada diseño
- [x] Elegir (con el hijo): la 1, titular también en la versión publicada
- [ ] Cuando se pida: borrar las otras, el menú de antes (`?menu=0`) y los numeritos
- [ ] Después: la partida, la pausa y el final

## Registro

- 2026-12-30. Reproducido con el menú de ahora: en 1366×625 hay que bajar 284 px y quedan afuera El Bosque, El Shopping, Ayuda, Puntajes y Sugerencias; en 1280×720, 219 px; en 1920×1080, 69 px. En la ayuda, "Volver" queda 4.300 px más abajo. Al apuntar a los botones no se mueve nada.
- 2026-12-30. Con la base puesta y sin `?menu`, la batería completa: 465 bien, 0 mal. `dos_chrome/termina_la_oleada_igual` falló una vez antes de tocar nada y pasó sola: es intermitente con la máquina cargada.
- 2026-12-30. La prueba de diseños no notaba si el menú quedaba tapando la partida (dos versiones lo tuvieron en el camino): ahora mira que la partida y la pausa se vean y se puedan tocar.
- 2026-12-30. Con el menú 3, la batería completa se trababa siempre en la partida en red. Sola pasaba. Causa, medida apagando partes: las aletas de la caja de los anexos (`filter` y `clip-path` animados) y el fondo de rayos, que sin placa de video ocupaban unos 10 núcleos. Arreglado en `css/menus/cajas.css`: de 1048 % a 291 % de CPU en Jugar en red. Después, dos baterías seguidas con 465 bien, 0 mal.
- 2026-12-30. `cadaCuadro` saltea cuadros en monitores de más de 90 Hz, y las pruebas que no miran el dibujo frenan el menú (`menuQuieto`), como ya hacían con Phaser.
- 2026-12-30. Durante la partida, ningún diseño suma trabajo: 1,2 a 1,9 % del hilo principal, igual que el de siempre. Tampoco se acumula nada después de abrir y cerrar pantallas 40 veces.
- 2026-12-30. Correr dos baterías a la vez satura la máquina y da fallas falsas, también con el menú de siempre. Van de a una.
- 2026-12-30. Sin probar en ninguna: cómo suenan, un joystick de verdad, una notebook común, sin internet.
- 2026-12-30. Figuritas redibujaba las 11 figuritas quietas juntas: sin placa de video pasó de 12 a 166 cuadros por segundo en el menú. En esa misma medición, la 1 da 82, la 2 da 48, la 3 da 75, la 5 da 115 y la 6 da 33.
- 2026-12-30. Batería completa final, de a una: 465 bien, 0 mal con cada uno de los seis, con `?menu=0` y sin parámetro. La versión publicada, en local (antes de los últimos retoques de dibujo): 25 bien, 0 mal.
- 2026-12-30. La 1 quedó como titular. Batería completa sin parámetro: 466 bien, 0 mal; como publicada, en local: 25 bien, 0 mal, y ahí `?menu=6` muestra la 1, sin numeritos.
- 2026-12-31. Caras nuevas de los zombies en la 2 a la 6 (R8), miradas de cerca en fotos. En la 3, el que ronda atrás de las cajas ya no se asusta cuando se abre una: se tira encima. `--solo=menus`: 8 bien, 0 mal en cada una.
- 2026-12-31. El protagonista pasó a ser un adulto en la 2 a la 6 (R10), mirado de cerca en fotos. En la 1 se ve desde arriba y sin cara, como en la partida: ahí solo cambió el cartel "¡SOLITO!" por "¡YO SOLO!". `--solo=menus`: 8 bien, 0 mal en cada una de las seis; `--solo=pantalla`: 40 bien, 0 mal.
