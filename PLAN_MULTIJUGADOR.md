# Plan: cooperativo de hasta 4

**Estado (23/12/2026): en marcha, en la rama `multijugador`.** Se retoma leyendo este documento y el código.

## Lo pedido (textual)

> Si queremos hacer multijugador esto, nos conviene subir a cloudflare?

> cooperativo entre amigos hasta 4 esta bien, tal cual que tambien pensaba 2 en la misma pc, que se puede jugar con joystick tambien, ¿pantalla dividida si se alejan? arma el plan

> y si ambas pcs estan en la misma lan?

> Me parece que vamos a poner items de curacion y resucitacion, como un botiquin de primeros auxilios que cura al otro, ponele que con F, y un crucifijo que te resucite a mitad de vida (este itema seria de solo multijugador)

## Reglas

- **R1.** "cooperativo entre amigos hasta 4". Nada de partidas públicas ni competitivas.
- **R2.** "2 en la misma pc".
- **R3.** "se puede jugar con joystick tambien". También jugando solo.
- **R4.** "¿pantalla dividida si se alejan?". Sí: una sola pantalla mientras entran los dos, dividida cuando se separan.
- **R5.** "y si ambas pcs estan en la misma lan?". Tiene que andar entre PCs de la misma red, también sin internet.
- **R6.** Con un solo jugador el juego queda igual que hoy (misma regla que en `PLAN_REFACTOR.md`). Única excepción: el botiquín.
- **R7.** "un botiquin de primeros auxilios que cura al otro, ponele que con F".
- **R8.** "un crucifijo que te resucite a mitad de vida (este itema seria de solo multijugador)". "que lo use un compañero sobre el caído pero que sirva para revivir vos si lo tenes".

## Decisiones

Propuestas mías, para que las corrijas. Los números van a `AJUSTES`, en `js/config.js`.

| | Tema | Propuesta |
|---|---|---|
| D1 | Quedarse sin vida | Quedás caído y te levanta el crucifijo (D9). Si nadie tiene uno, volvés en la oleada siguiente con un cuarto de vida. Se pierde cuando caen todos. |
| D2 | Fuego amigo | Tus armas no lastiman a tus compañeros. Lo que hoy te lastima a vos aunque sea tuyo (C4, meteoritos, rayos) lastima a cualquiera que esté cerca. |
| D3 | Dificultad | Por cada jugador de más: +60% de zombies por oleada, +60% de vida de los jefes y más cajas. Se ajusta jugando. |
| D4 | Cajas, powerups y puntos | Caja y powerup son del que los agarra. Los puntos son del equipo. Los récords se guardan aparte según cuántos juegan. |
| D5 | Pausa | Cualquiera pausa para todos y se ve quién fue. En red, cambiar de ventana ya no pausa: solo suelta tus teclas. |
| D6 | Quién corre la partida en red | El navegador del que crea la sala (el anfitrión). Si se va, se termina la partida. |
| D7 | Dos en una PC más otros en red | Permitido: cada navegador aporta 1 o 2 jugadores, hasta 4 en total. |
| D8 | Botiquín (R7) | Un uso, +50 de vida (la zanahoria da 25). `F` cura al compañero más cercano, si está al lado; clic te cura a vos. No levanta a un caído ni se gasta si no hay a quién curar. Sale también jugando solo, donde `F` lo suelta como a otros objetos. |
| D9 | Crucifijo (R8) | Un uso. Clic o `F` al lado de un compañero caído: se levanta con media vida y un par de segundos sin que lo lastimen. Si el que cae lo tiene en la barra, se le gasta solo y se levanta igual. Solo sale en las cajas, la Ayuda y el modo prueba cuando juegan dos o más. |

## Cómo funciona

### Cada jugador con lo suyo

`g.p` sigue siendo "el jugador del que se está hablando", y `g.jugadores` es la lista. La barra, la mira, el arma elegida, el gancho y demás pasan a vivir en cada jugador; `g.bar`, `g.sel`, `g.mx`, etc. quedan como atajos que leen y escriben los de `g.p`. Así las armas no se reescriben: para que actúe el jugador 2 se usa `como(jugador2, …)`, que es lo que ya hace el clon (`js/poderes.js`).

### Pantalla

- **Juntos:** una cámara centrada entre los dos, que se aleja un poco (hasta 0,8) para que entren.
- **Separados:** dos mitades, izquierda y derecha. No arriba y abajo, porque la pantalla es ancha y quedarían dos franjas muy bajas. A cada uno le toca el lado en el que estaba al separarse.
- **Sin parpadeo:** se divide cuando no entran con el margen, y se vuelve a unir recién cuando están bastante más cerca.
- La interfaz va en una tercera cámara, que no se mueve ni se aleja.
- En red cada PC muestra lo suyo; la pantalla se divide solo si hay dos en esa PC.

### Controles

Cada jugador tiene un control (teclado y mouse, o un joystick) que cada cuadro dice: hacia dónde camina, hacia dónde apunta, si usa, si lanza, si agarra y qué espacio elige. Ese mismo dato es lo que después viaja por la red. En la misma PC juegan teclado + joystick o dos joysticks; dos en un solo teclado no, porque hay un solo mouse para apuntar.

| Joystick | Acción |
|---|---|
| Palanca izquierda | Moverse |
| Palanca derecha | Apuntar. Cuánto la inclinás es la distancia (granada, teleport, telequinesis, ataque aéreo). Suelta: mira hacia donde caminás |
| Gatillo derecho | Golpear / usar |
| Gatillo izquierdo | Lanzar / soltar, curar a un compañero con el botiquín |
| A | Abrir caja |
| LB / RB | Cambiar de espacio |
| Start / Select | Pausa / Ayuda |

### Red

- **Anfitrión:** corre `update()` como hoy, recibe los controles de los demás y manda el estado unas 20 veces por segundo.
- **Invitado:** no corre zombies ni daño. Arma su `g` con lo que llega y lo dibuja con el mismo `render()`. A su propio jugador lo mueve en el momento con `movePlayer` y después lo corrige con lo que diga el anfitrión, así no siente la demora.
- **Conexión:** WebRTC, directa entre navegadores.
- **Sala:** un código de 4 letras. Solo sirve para que los navegadores se encuentren; la partida no pasa por ahí.

| Dónde están | Quién sirve la página y la sala | Por dónde va la partida |
|---|---|---|
| Misma LAN, sin internet | `servidor.js`, en la PC de uno | Directo por la LAN |
| Misma LAN, con internet | `servidor.js` o Cloudflare | Directo por la LAN |
| Distintas casas | Cloudflare | Directo por internet; si la red de alguno no deja, hace falta un intermediario (TURN) |

La sala usa pedidos HTTP comunes, iguales en `servidor.js` y en Cloudflare. Así el juego no distingue uno de otro y todo se prueba en la LAN antes de publicar nada.

## Pasos

Un commit por paso, sin mezclar con balance ni mecánicas nuevas. `npm run probar` antes y después de cada uno.

- [x] **0. Red de seguridad (R6).** Sumar a `pruebas/casos/` una partida simulada por mapa que resuma todo lo que pasó en un número, y guardar los de hoy. Tiene que correr con el sonido apagado (ver Evidencia).
- [x] **1. Cada jugador con lo suyo (R6).** Los atajos de `g` y `como()` más corto. *Listo cuando:* los números del paso 0 no cambian.
- [x] **2. Varios jugadores en las reglas, sin pantalla (R1).**
  - Cada zombie elige al jugador más cercano que vea y no cambia en medio de un ataque.
  - El daño de zona, los tiros, los charcos y el contacto revisan a todos, no solo al elegido.
  - Un campo de persecución por jugador; los zombies y las cajas no aparecen encima de nadie.
  - Caídos, vuelta en la oleada siguiente, fin de partida y dificultad (D1 a D4).
  - *Listo cuando:* hay un caso por cada decisión, otro por cada jefe con dos jugadores, y los números del paso 0 no cambian.
- [x] **2b. Botiquín y crucifijo (R7, R8).** En un commit aparte, con dibujo, sonido, texto de Ayuda y README. *Listo cuando:* hay casos de curar al otro, curarse, no gastarlo en vano, revivir a media vida y que el crucifijo no salga jugando solo. Al sumar el botiquín cambia el sorteo de las cajas, así que acá se guardan de nuevo los números del paso 0.
- [x] **3. Controles y joystick (R3).** Separar el teclado del motor, sumar el joystick, usar los menús con él y pausar si se desconecta. *Listo cuando:* las pruebas pasan con un joystick simulado y jugaste una partida con uno de verdad.
- [x] **4. Dos en la misma PC (R2, R4).** Elegir 1 o 2 jugadores en el menú, vida y barra para cada uno, color por jugador, cámara compartida y dividida. *Listo cuando:* hay fotos de juntos, separados y uno caído, y anda fluido con la pantalla dividida.
- [ ] **Parar y jugar.** *(Joystick probado: "anda bien el joystick, segui con lo otro". Falta opinión sobre la dificultad, D3.)* Acá ya se ve si el cooperativo es divertido y se ajusta D3. Recién después, la red.
- [ ] **5. En red por LAN (R1, R5).** *(Hecho y probado con dos Chrome en la misma PC; falta jugar entre dos PCs con internet cortada.)* Anfitrión e invitado, salas en `servidor.js`, `Jugar en red.bat`. Primero dos pestañas, después dos PCs. *Listo cuando:* una prueba con dos Chrome termina una oleada con el mismo resultado en los dos, y jugaste entre dos PCs con internet cortada.
- [ ] **6. Cloudflare.** *(Preparado y probado en esta PC, en `nube/`. Cuenta: "El juego va en mi cuenta personal de CF, la de marianoluzza". Visto bueno: "dale, armalo así y publicalo en cajas-aleatorias.pages.dev". Publicado el 25/12/2026 en https://cajas-aleatorias.pages.dev. Falta jugar entre dos casas.)* La página va en Pages y las salas en un Worker sin dirección pública (un Durable Object por sala), porque Pages no puede tener Durable Objects propios. *Listo cuando:* juegan dos casas distintas.
- [ ] **7. Hasta 4 (R1).** Cuatro a la vez, alguien que se va y vuelve, avisos claros si no conecta. Decidir si hace falta TURN según lo que haya pasado en el paso 6.

## Cuidados

**Reglas**
- La piedra de teleport mueve a `g.p` cuando *cae*, no cuando se tira (`js/armas.js`). Tiene que recordar de quién es, como ya hace el boomerang con `dueno`.
- El tope de 2 clones pasa a ser por jugador, y cada clon sigue a su dueño.
- Si el elegido es invisible, el zombie busca a otro antes de perderse.
- Cada objeto que sale en las cajas también lo pueden usar el clon y el zombie que roba cajas, y las pruebas lo exigen. Botiquín: el clon lo usa con vos o con él, y el zombie cura a otro zombie. Crucifijo: el clon y el zombie no lo agarran.

**Pantalla**
- No alcanza con que la cámara del mundo ignore `gUI` y `gClima`: también hay que sacarle los íconos de estado y el texto del radar, que son sprites y textos aparte.
- El tope de la cámara en los bordes hoy no tiene en cuenta el zoom ni la media pantalla: sin corregirlo se ve una franja vacía.
- El borde rojo al lastimarte y el radar van en la mitad de cada uno.

**Red**
- `servidor.js` y lo que se publica en Cloudflare salen de la misma lista, `entrega.js`: una carpeta nueva que use el juego hay que sumarla ahí. A la LAN se abre solo con `--red`.
- Una pestaña tapada recibe mensajes pero no dibuja ni avanza. Todo lo que el invitado haga correr por su cuenta tiene que ponerse al día al volver.
- Lo que manda el otro navegador no es de confiar: lo que se muestra con `innerHTML` tiene que ser un número o pasar por `escapar()`. Un dato general nuevo va en `GENERALES` (`js/red.js`).
- En Cloudflare hay un tope por dirección: 10 salas nuevas, 20 búsquedas de código y 400 pedidos por minuto. En la LAN no: una sola PC puede ocupar las 100 salas.
- Cloudflare duerme una sala a los segundos sin pedidos y pierde lo que tenía en memoria: todo lo de la sala tiene que quedar guardado (`nube/salas/worker.mjs`).
- El plan gratis de Cloudflare da 100.000 pedidos por día para **toda la cuenta**. Alguien con malas intenciones puede gastarlos: hasta las 21 fallarían las salas y los demás Workers de esa cuenta. La página sigue andando.
- Al publicar, comprobar antes que la sesión sea la de la cuenta personal (`npx wrangler whoami` en `nube/`): `wrangler` usa la que esté abierta.
- Un anfitrión con malas intenciones puede trabarle la página a un invitado mandándole datos mal formados; se arregla recargando.
- Windows va a preguntar por el firewall la primera vez.
- Si el anfitrión tapa o minimiza la pestaña, el navegador la frena. Ahí la partida se pausa para todos, con un aviso.
- En redes wifi de invitados, que aíslan los equipos entre sí, la conexión directa por LAN puede fallar.
- Sin internet hace falta la copia local de Phaser (`npm install`, que ya hace `Jugar.bat`).
- Cuánto pesa el estado: 76 KB por segundo para cada invitado, con 60 zombies y 3 jugadores tirando con la minigun (`npm run probar -- --solo=red peso`). No hizo falta optimizar.
- Chrome no dice la dirección de la PC al conectarse: manda un nombre `.local`, que en algunas redes no se encuentra. `salas.js` suma la dirección que ve el servidor. En Cloudflare eso no sirve: ahí se usa el servidor STUN de Cloudflare, en `ice`.
- Todo campo nuevo de un zombie, tiro, etc. viaja solo. Si es algo que solo usa el que corre la partida, sumarlo a `NO_VA`; si es un reloj que baja parejo, a `RELOJ` (`js/red.js`). Una lista nueva en `g` que se dibuje va en `LISTAS`.

## Datos de Cloudflare (consultados el 23/12/2026)

- Los archivos estáticos son [gratis y sin límite de pedidos](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).
- Los Durable Objects [no corren en Sudamérica](https://developers.cloudflare.com/durable-objects/reference/data-location/): van al este de EE.UU. Para armar la sala no molesta; para correr la partida sí, y por eso D6.
- El [plan gratis](https://developers.cloudflare.com/durable-objects/platform/pricing/) da 100.000 pedidos por día.
- Su [STUN](https://developers.cloudflare.com/realtime/turn/faq/) es gratis y sin límite.
- En el plan gratis, si se pasa el límite del día las salas dan error hasta las 21 (medianoche UTC); no se cobra nada. Una hora de partida gasta unos 1.200 pedidos.
- [TURN](https://developers.cloudflare.com/realtime/turn/) cuesta US$ 0,05 por GB.

## Evidencia y correcciones

**23/12/2026, pruebas hechas en una copia, fuera del repo:**

- **Punto de partida:** `npm run probar` da 161 bien, 0 mal.
- **Paso 1:** con los atajos y el `como()` corto, 90 segundos simulados en cada uno de los 5 mapas, con clones y armas variadas, dieron idéntico a la versión actual, con las semillas 1 y 7. Las pruebas de siempre también pasaron.
- **La comparación necesita el sonido apagado:** `sonar` gasta azar y mira la hora real, así que la versión actual ni siquiera coincide consigo misma entre dos corridas.
- **Paso 4:** Phaser dibujó las dos mitades, una con zoom, más la cámara de interfaz. De esa foto salen los dos primeros cuidados de Pantalla. Falta medir la fluidez.
- **Paso 5:** en el Chrome instalado, una página `http://` que no es localhost tiene disponible la función de joystick y abre un canal WebRTC. Fue dentro de una sola PC y sin un joystick conectado: falta con dos PCs y uno de verdad.

**23/12/2026, ya en la rama `multijugador`:**

- **Pasos 0 a 2b:** las partidas de huella no cambiaron con los pasos 1 y 2. En el 2b se guardaron de nuevo, porque el botiquín cambia el sorteo de las cajas.
- **Paso 3:** 238 bien, 0 mal, con un joystick simulado.
- **Paso 4:** 259 bien, 0 mal, con las semillas 1 y 7, y las huellas iguales. Fotos de juntos, separados, uno caído y menú (`npm run probar -- --fotos`, las `dos_*.png`). Fluidez en Chrome sin ventana con la placa de video, 60 zombies y tormenta: 164 cuadros por segundo con un jugador y 165 con la pantalla dividida.
- **Joystick de verdad:** probado, anda bien.
- **Paso 5:** `servidor.js` entregaba `.git/config` y `package.json`, y se caía con una dirección mal escrita (`/%`): las pruebas lo mostraron antes del arreglo y ahora pasan. Partida entre dos Chrome con WebRTC, el invitado entrando por la dirección de la LAN: caminan, terminan una oleada con el mismo resultado, pausan, pierden, juegan otra y uno se va. También conecta usando solo la dirección que agrega `salas.js`, sin los nombres `.local`.
- **Paso 5, sin internet:** con el router prendido y sin internet el juego no arrancaba, porque esperaba las letras de Google (más de 12 s). Ahora arranca en 1 s con las letras de la PC.
- **Paso 5, revisión de alguien que no lo escribió:** encontró 10 problemas. Nueve se reprodujeron con una prueba y se arreglaron. Los principales: con la pestaña tapada tu jugador seguía caminando y tirando solo, los relojes de los powerups quedaban viejos al volver, y Enter en la sala arrancaba una partida falsa. El décimo, el tope de salas por dirección, queda para el paso 6.
- **Paso 5, suite completa:** 328 bien, 0 mal, con las semillas 1 y 7, y las huellas iguales.
- **Paso 6, en esta PC (25/12/2026):** `npm run probar -- --solo=nube` levanta la versión de Cloudflare con wrangler, página y salas por separado: 21 bien, 0 mal, con una partida entre dos Chrome.
- **Paso 6, revisión de alguien que no lo escribió:** encontró un error grave que las pruebas no veían: con la pestaña del anfitrión tapada, la sala se perdía a los 75 s. Se reprodujo y se arregló. También: una sala cerrada reaparecía, se podían probar códigos para encontrar salas ajenas, 8 pedidos trababan la entrada, y el cartel "Se perdió la sala" quedaba puesto aunque volviera. Todo con prueba, salvo lo de gastar el cupo de la cuenta, que queda anotado en Cuidados.
- **Paso 6, publicado (25/12/2026):** en https://cajas-aleatorias.pages.dev, partida entera entre dos Chrome de la misma PC: 11 bien, 0 mal (`npm run probar -- --solo=publicado`). La sala aguantó 85 s con pedidos cada 17, y cerrada no reapareció. El tope de códigos es aproximado, como avisa Cloudflare: cortó después de 36 pedidos seguidos, no de 20. No se entregan `.git`, `package.json` ni el código del Worker.
- **Falta:** dos casas distintas, dos PCs de verdad, con internet cortada, y ajustar la dificultad jugando.

**Correcciones:**

- **23/12/2026:** se descartó levantar al caído manteniendo `E`, para que el crucifijo valga la pena. Lo reemplazan D1, D8 y D9.
