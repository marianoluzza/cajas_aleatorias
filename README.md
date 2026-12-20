# Cajas Aleatorias

Juego de acción top-down: sobreviví a oleadas de zombies en tres mapas usando lo que te toque en las cajas sorpresa.
La idea completa está en [gdd_juego_de_cajas_aleatorias.md](gdd_juego_de_cajas_aleatorias.md).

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

## Contenido

Todo el detalle está en la pantalla de **Ayuda** del juego (tecla `H`), que se arma sola con los datos de `js/config.js`.

- **Mapas:** El Barrio, La Fábrica (cintas transportadoras) y La Trinchera (helicóptero que tira cajas).
- **Armas y objetos (18):** katana, pistola, pistola de energía, visor láser, escopeta, lanzallamas, minigun Vulcan, lanzacohetes Flashazo, granada, minas, C4 (con detonador), ataque aéreo, piedra de teleport, doble teleport, telequinesis, traje de Saitama, zanahoria y auto Fiat. Las armas se gastan (barrita en cada espacio).
- **Powerups (4):** radar, chaleco antibalas, clarividencia (ves qué hay en las cajas) y velocidad extra (rastro de luz). Aparecen en el mapa y se agarran pasando por encima.
- **Enemigos (6):** común, corredor, lobo (salta), grandote, SWAT (blindado contra disparos y explosiones) y evolucionado (roba cajas y usa lo que le toca).
- **Jefes (cada 5 oleadas):** El Carnicero Gigante (embiste y da pisotones), La Reina Ácida (escupe ácido y llama refuerzos) y El Brujo Teletransportador (aparece cerca y tira granadas; se enoja con poca vida).
- **Marcas que quedan:** cráteres de explosiones, quemaduras del láser que se van apagando, hollín del lanzallamas, manchas de zombies y charcos de ácido.

## Archivos

- `index.html`: la página del juego.
- `css/estilos.css`: colores y diseño de la pantalla.
- `js/config.js`: **el más fácil para experimentar.** Objetos, powerups, zombies, jefes y ajustes (vida, velocidad, daño, duración, qué tan seguido salen).
- `js/mapas.js`: los tres mapas. Para sumar uno nuevo, agregalo a `MAPAS`.
- `js/motor.js`: estado del juego, colisiones, sonido, marcas en el piso y el bucle de actualización.
- `js/armas.js`: qué hace cada arma y objeto.
- `js/enemigos.js`: oleadas, comportamiento de cada zombie y de los jefes.
- `js/dibujo.js`: dibujos provisorios hechos con código (personajes, zombies, íconos). Se convierten en texturas de Phaser.
- `js/escena.js`: la escena de Phaser que muestra el mundo: cámara, sprites, efectos, radar y barra del jefe.
- `assets/manifest.js`: imágenes y sonidos propios. Un PNG con la clave de un dibujo lo reemplaza (lista de claves en `assets/LEEME.md`).
- `servidor.js`: servidor local mínimo que usa `Jugar.bat`.
- `js/interfaz.js`: menú, pausa, ayuda, barra rápida, teclado y mouse.

## Ideas para seguir

- Sprites y sonidos propios
- Más mapas, zombies y jefes
