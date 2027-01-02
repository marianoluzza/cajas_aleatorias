# Cajas Aleatorias

Juego de acción top-down: sobreviví a oleadas de zombies en varios mapas usando lo que te toque en las cajas sorpresa.
La idea original está en [gdd_juego_de_cajas_aleatorias.md](gdd_juego_de_cajas_aleatorias.md). Hecho con ayuda de IA.

## Jugar

En Windows: doble clic en `Jugar.bat`. La primera vez instala Phaser (`npm install`), después levanta un servidor local y abre el juego en el navegador. Para apagarlo, cerrá la ventana negra. Hace falta tener [Node.js](https://nodejs.org) instalado.

El juego usa [Phaser 4](https://phaser.io) para dibujar el mundo. Los menús, la barra rápida y la ayuda siguen siendo HTML.

| Tecla | Acción |
|---|---|
| `W` `A` `S` `D` | Moverse (no se puede saltar) |
| Mouse | Apuntar |
| Clic izquierdo | Golpear / usar el objeto |
| `E` | Abrir caja |
| `F` | Lanzar / soltar objeto |
| `P` | Pausa |
| `H` | Ayuda: armas, powerups, enemigos y jefes |
| `1`…`9`, `0` | Elegir espacio de la barra |

Con joystick (también jugando solo):

| Joystick | Acción |
|---|---|
| Palanca izquierda | Moverse |
| Palanca derecha | Apuntar: cuánto la inclinás es la distancia |
| `RT` | Golpear / usar el objeto |
| `LT` | Lanzar / soltar objeto |
| `A` | Abrir caja |
| `LB` `RB` | Elegir espacio de la barra |
| `Start` / `Select` | Pausa / Ayuda |

### De a dos en la misma PC

En el menú, **2 en esta PC**: uno con teclado y mouse y otro con joystick, o los dos con joystick. La pantalla es una sola mientras están cerca y se parte en dos cuando se separan. El que se queda sin vida cae y vuelve en la próxima oleada, o antes si un compañero usa un crucifijo al lado (si el que cae tiene uno en la barra, se levanta solo). Con el botiquín en la mano, `F` cura al compañero. Se pierde cuando caen los dos.

### En red, hasta 4

Desde casas distintas, sin instalar nada: todos abren **https://cajas-aleatorias.pages.dev**, uno va a **Jugar en red…** → **Crear una sala** y les pasa el código a los demás.

Desde otras PCs de la misma red, también sin internet:

1. En una PC, doble clic en `Jugar en red.bat`. La ventana negra muestra la dirección para las demás (algo como `192.168.0.5:8080`). Si Windows pregunta por el firewall, permití las redes privadas.
2. En esa PC: **Jugar en red…** → **Crear una sala**. Aparece un código de 4 letras.
3. En las otras, que no necesitan instalar nada: abrir esa dirección en el navegador, **Jugar en red…**, poner el código y **Entrar**.
4. El que creó la sala elige el mapa.

En cada PC pueden jugar 1 o 2 (se elige antes, con **2 en esta PC**), hasta 4 en total. La partida corre en la PC del que creó la sala: si la cierra, se termina para todos, y si tapa o minimiza la ventana, se pausa. Cualquiera puede pausar. El que se suma con la partida empezada entra en la próxima.

Con `Jugar.bat` nadie de afuera de la PC puede entrar. `Jugar en red.bat` deja que cualquiera de tu red abra el juego, pero solo entrega los archivos del juego.

### Puntajes y sugerencias

En la versión publicada, el que termina entre los 10 mejores de ese mapa (solo, de a 2, de a 3 o de a 4 van aparte) puede dejar su nombre. La tabla está en el menú, en **Mejores puntajes**. En el menú, la pausa y el final también hay un botón **Sugerencias**. Con `Jugar.bat` no aparecen, y no se manda nada.

También se anota cada partida para saber cuánto se juega: mapa, cuántos juegan, si fue en red, oleada, puntos, duración, cómo terminó y cuántas partidas lleva ese navegador (en total y en el día). En la base no queda quién juega ni desde qué dirección. En red la anota el que creó la sala. El modo prueba no cuenta.

## Contenido

Todo el detalle está en la pantalla de **Ayuda** del juego (tecla `H`), que se arma sola con los datos de `js/config.js`.

- **Mapas:** El Barrio, La Fábrica (cintas transportadoras), La Trinchera (helicóptero que tira cajas) El Bosque (ríos con corriente, lagunas que te frenan, cabañas y muchos árboles) y El Shopping (locales con puerta para esconderte, cintas rodantes, fuente que te frena, patio de comidas y súper).
- **Armas y objetos:** katana, pistola, pistola de energía, visor láser, escopeta, lanzallamas, minigun Vulcan, lanzacohetes Flashazo, granada, minas, C4 (con detonador), ataque aéreo, piedra de teleport, doble teleport, telequinesis, hipnosis (el zombie pelea de tu lado un rato), traje de superhéroe, zanahoria, banana (al comerla te queda la cáscara: tirala y el zombie que la pisa se resbala), auto, trineo de Papá Noel (como el auto, con campanitas y dejando cajas de regalo), cebo (un cerebro que atrae a los zombies), bidón de combustible (dejás un chorro o lo tirás, y cualquier fuego lo prende), rayo congelador, boomerang (vuelve, casi siempre), guitarra eléctrica (suena al pegar), gancho de escalada (trae zombies y cajas, o te lleva hasta un obstáculo), shurikens místicos (orbitan hasta que los lanzás), matafuegos (apaga, frena y se puede tirar), Trapezoedro Resplandeciente (se abre y sus tentáculos se tragan a los zombies de cerca; si no te alejás, también te agarran a vos), Necronomicón (levanta a los zombies que eliminaste hace poco para que peleen de tu lado un rato), sopladora (no lastima, pero los hace volar y chocar), red (los atrapa un rato sin lastimarlos), hacha medieval (lenta y fuerte, cada tanto decapita), pistola tazer (aturde), granada de fragmentación (lastiman los fragmentos, no la explosión), bate de béisbol (los manda lejos), motosierra (muy potente, pero te engancha en lo que cortás), botiquín (te cura, o con `F` cura a un compañero), suero (lo que más cura, pero tarda en pasar), analgésicos (curan de a poco), botella de whisky (cura, te nubla la vista un rato y te queda la botella para tirarla) y crucifijo (solo en cooperativo: levanta a un compañero caído, o a vos si caés con él). Las armas se gastan (barrita en cada espacio).
- **Powerups:** radar, chaleco antibalas, campo de fuerza (como el chaleco, pero además rebota los disparos, y cada rebote lo gasta; uno reemplaza al otro), clarividencia (ves qué hay en las cajas), velocidad extra (rastro de luz), jetpack (volás por encima de todo; si se acaba arriba de algo, te lleva al lugar libre más cercano), ADN clon (un clon que pelea con una copia de una de tus armas y abre cajas para conseguir más), tormenta y meteoritos (se marca en el piso dónde van a caer: llevá la horda para ahí) y píldora extraña (al azar: regeneración leve, gigantismo, electrostática, cuerpo óleo o transparencia intermitente). Aparecen en el mapa y se agarran pasando por encima.
- **Enemigos:** común, corredor, lobo (salta), grandote, SWAT (blindado contra disparos y explosiones) y evolucionado (roba cajas y usa lo que le toca), rugbier (te tira el balón y lo va a buscar), cuervo (vuela en círculos y ataca en picada) y viscosidad (resiste las balas pero no los elementos, se come a los zombies lastimados y deja un charco de combustible). Desde la oleada 3, además, alguna caja puede ser un Cofre de los Profundos: parece una caja más, pero gotea, tiene percebes y espía; el que la abre termina agarrado, sea zombie o jugador. Algunos jefes traen sus propios refuerzos: gusanos mutantes y grises.
- **Jefes (cada 3 oleadas, van rotando):**
  - El Carnicero Gigante: embiste y da pisotones.
  - La Reina Ácida: escupe ácido y llama refuerzos.
  - El Brujo Teletransportador: aparece cerca y tira granadas; se enoja con poca vida.
  - El Helicóptero SWAT: vuela sobre las paredes, te apunta con una mira láser antes de cada ráfaga, tira cohetes incendiarios y baja zombies SWAT por la soga.
  - El Súper Evolucionado: cabezón con gafas; usa varias armas una tras otra y se trae las cajas con la mente.
  - El Gusano Gigante: anda bajo tierra, saca brazos del piso que te buscan o te tiran terrones, asoma la cabeza para escupir ácido y pone huevos de gusanos mutantes.
  - El Platillo Volador: junta energía y dispara un rayo que te sigue; baja grises psíquicos y grises con armas de energía.
- **Marcas que quedan:** cráteres de explosiones, quemaduras del láser que se van apagando, hollín del lanzallamas, manchas de zombies y charcos de ácido.

## Modo prueba

Para probar algo sin jugar toda la partida: en el menú (o en la pausa) está el botoncito **prueba**, abajo a la derecha. Ahí elegís mapa, jefe, armas, zombies, etc. y apretás **Probar**. Mientras está activo, el botón dice *prueba ●*; **Sacar modo prueba** vuelve al juego normal.

Es solo para jugar en tu PC (`Jugar.bat`): en la versión publicada el botón no está y los parámetros no hacen nada.

El panel en realidad arma parámetros en la dirección del juego, que también se pueden escribir a mano. Sin parámetros el juego es el normal.

| Parámetro | Qué hace | Ejemplo |
|---|---|---|
| `mapa` | Arranca directo en ese mapa | `?mapa=trinchera` |
| `jugadores` | `2`: dos en esta PC, teclado y el primer joystick (sin joystick, el segundo se queda quieto) | `?jugadores=2` |
| `jefe` | Arranca directo con ese jefe | `?jefe=helicoptero` |
| `oleada` | Empieza en esa oleada | `?oleada=12` |
| `armas` | Pone esas armas en la barra (`todas` = las primeras 10) | `?armas=minigun,c4,lanzacohetes` |
| `cajas` | Todas las cajas traen eso | `?cajas=telequinesis` |
| `powerups` | Te da esos powerups (`todos`) | `?powerups=radar,chaleco` |
| `pildora` | La píldora extraña hace siempre ese efecto (`regeneracion`, `gigantismo`, `electrostatica`, `oleo`, `transparencia`) | `?powerups=pildora&pildora=oleo` |
| `zombies` | Aparecen esos zombies al empezar (`tipo:cantidad`) | `?zombies=evolucionado:4,swat:2` |
| `dios` | No te lastiman | `?dios` |
| `infinito` | Las armas no se gastan | `?infinito` |
| `sinzombies` | No vienen oleadas | `?sinzombies` |

Se pueden juntar con `&`: `http://localhost:8080/?mapa=trinchera&jefe=helicoptero&dios&armas=minigun&infinito`

Nombres: jefes `carnicero`, `reina`, `brujo`, `helicoptero`, `super`, `gusano`, `platillo`; mapas `barrio`, `fabrica`, `trinchera`, `bosque`, `shopping`; zombies `comun`, `corredor`, `lobo`, `grandote`, `swat`, `evolucionado`, `gusanito`, `huevo`, `gris_psiquico`, `gris_rayo`, `rugbier`, `cuervo`, `viscosidad`, `cofre` (aparece dormido, como caja); powerups `radar`, `chaleco`, `campo`, `clarividencia`, `velocidad`, `jetpack`, `clon`, `tormenta`, `meteoritos`, `pildora`. Las armas son las claves de `ITEMS` en `js/config.js`. Si un nombre está mal escrito, avisa en pantalla y la consola del navegador (F12) muestra la lista.

## Archivos

- `index.html`: la página del juego.
- `css/estilos.css`: colores y diseño de la pantalla.
- `js/config.js`: **el más fácil para experimentar.** Objetos, powerups, zombies, jefes y ajustes (vida, velocidad, daño, duración, qué tan seguido salen). Lo que cura (la lista `SALUD`) sale siempre en la misma parte de las cajas (`saludEnCajas`), aunque sumes más armas.
- `js/mapas.js`: los mapas. Para sumar uno nuevo, agregalo a `MAPAS`.
- `js/motor.js`: estado del juego, colisiones, sonido, marcas en el piso y el bucle de actualización.
- `js/armas.js`: qué hace cada arma y objeto.
- `js/especiales.js`: cebo, bidón, rayo congelador, boomerang, guitarra, gancho, shurikens, matafuegos, Trapezoedro y Necronomicón (también cuando los usa un zombie).
- `js/herramientas.js`: sopladora, red, hacha, tazer, granada de fragmentación, bate y motosierra (también cuando los usa un zombie).
- `js/curas.js`: whisky, suero y analgésicos (también cuando los usa un zombie).
- `js/bestias.js`: rugbier, cuervo, viscosidad y Cofre de los Profundos.
- `js/poderes.js`: powerups ADN clon, tormenta, meteoritos y píldora extraña.
- `js/enemigos.js`: oleadas, comportamiento de cada zombie y de los jefes, a quién le pega cada cosa (`blancos`) y el daño por tipo (`herir`).
- `js/dibujo.js`: dibujos provisorios hechos con código (personajes, zombies, íconos). Se convierten en texturas de Phaser.
- `js/escena.js`: la escena de Phaser que muestra el mundo: cámara, sprites, efectos, radar y barra del jefe.
- `js/pantalla.js`: de a dos, la cámara compartida o dividida y lo que cada uno ve de su lado.
- `js/controles.js`: teclado o joystick de cada jugador, y los menús con joystick.
- `assets/manifest.js`: imágenes y sonidos propios. Un PNG con la clave de un dibujo lo reemplaza (lista de claves en `assets/LEEME.md`).
- `js/red.js`: juego en red: qué manda el que creó la sala, cómo lo muestran los demás y cómo se mueve cada uno sin sentir la demora.
- `js/sala.js`: juego en red: la conexión entre navegadores (WebRTC) y las pantallas de la sala.
- `js/libro.js`: lo que se anota en la web: partidas, mejores puntajes y sugerencias.
- `servidor.js`: servidor local que usan `Jugar.bat` y `Jugar en red.bat` (con `--red`).
- `salas.js`: las salas con código, para que los navegadores se encuentren. Lo usan `servidor.js` y `nube/`.
- `entrega.js`: qué archivos del juego se entregan.
- `nube/`: la versión para publicar en Cloudflare, así se juega entre casas distintas. Tiene su propio `npm install`; `npm run probar` la prueba en tu PC y `npm run publicar` la sube.
  - `npm run local`: la versión publicada, con puntajes y sugerencias, en `http://localhost:8090` y con una base de prueba.
  - `npm run ver`: lo que se anotó en la web: partidas por día y por mapa, nombres de los puntajes y sugerencias.
  - `npm run borrar -- puntaje 34` (o `sugerencia 12`): saca un nombre feo o una sugerencia. El número sale en `npm run ver`.
- `js/interfaz.js`: menú, pausa, ayuda, barra rápida, teclado y mouse.
- `js/menus.js`: el diseño del menú. El titular es `js/menus/arreglado.js` con `css/menus/arreglado.css`. Jugando en tu PC, los numeritos de abajo a la izquierda (o `?menu=2` a `6` en la dirección) muestran los otros que se probaron, y el `0` el de antes; en la versión publicada sale siempre el titular.
- `js/debug.js`: modo prueba (parámetros en la dirección, ver arriba).
- `pruebas/`: pruebas automáticas (ver abajo).

## Pruebas automáticas

`npm run probar` abre el juego en un Chrome sin ventana, prueba armas, powerups y enemigos, y juega partidas simuladas en cada mapa. También juega una partida en red entre dos Chrome. Tarda unos 25 segundos. Conviene correrlo después de cada cambio.

- `npm run probar -- fuego`: solo los casos con "fuego" en el nombre, con el detalle.
- `npm run probar -- --solo=danio`: solo un archivo de `pruebas/casos/` (o `servidor`, o `dos_chrome`).
- `npm run probar -- --solo=publicado`: una partida entre dos Chrome en la dirección publicada.
- `npm run probar -- --solo=nube`: el juego como queda en Cloudflare, corriendo en tu PC. Pide `npm install` en `nube/` e internet.
- `npm run probar -- --solo=menus --menu=1`: el menú titular (o el número que sea): que entre todo sin bajar y que cada botón se pueda tocar. Con `--fotos` guarda qué pasa al apuntar a cada uno.
- `npm run probar -- --semilla=7`: lo mismo con otro azar.
- `npm run probar -- --fotos`: además guarda capturas en `pruebas/fotos/`.

Los casos están en `pruebas/casos/`. Hace falta Node 22 o más nuevo. `huella.js` simula partidas de un jugador y las resume en un número: si un cambio que no debía cambiar el juego mueve un número, algo se rompió.

## Créditos

Los dibujos están hechos con código. El origen y la licencia de cada sonido están en [assets/sonidos/CREDITOS.md](assets/sonidos/CREDITOS.md).

## Licencia

El código es [MIT](LICENSE). Los sonidos conservan la licencia de cada autor, detallada en los créditos.

## Ideas para seguir

- Sprites y sonidos propios
- Más mapas, zombies y jefes
- Mecánicas nuevas con los tipos de daño: que la lluvia apague el fuego, que el agua de El Bosque conduzca la electricidad, un enemigo inmune al fuego y débil al hielo, que al SWAT el fuego le haga todo el daño, que las casas cubran de las explosiones
- En red: que el que se corta pueda volver a la misma partida
