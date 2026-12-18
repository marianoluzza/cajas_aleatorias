# Cajas Aleatorias

Juego de acción top-down: sobreviví a oleadas de zombies en tres mapas usando lo que te toque en las cajas sorpresa.
La idea completa está en [gdd_juego_de_cajas_aleatorias.md](gdd_juego_de_cajas_aleatorias.md).

## Cómo jugar

Abrí `index.html` con doble clic en cualquier navegador. No hace falta instalar nada.

| Tecla | Acción |
|---|---|
| `W` `A` `S` `D` | Moverse (no se puede saltar) |
| Mouse | Apuntar |
| Clic izquierdo | Golpear / usar el objeto |
| `E` | Abrir caja |
| `F` | Lanzar objeto |
| `P` | Pausa |
| `1`…`9`, `0` | Elegir espacio de la barra |

## Mapas

- **El Barrio:** calles y casas para esconderte y despistar zombies.
- **La Fábrica:** las cajas salen de máquinas y viajan por cintas transportadoras (que también te arrastran a vos y a los zombies).
- **La Trinchera:** pasillos estrechos; cada tanto pasa la sombra de un helicóptero que tira una caja.

## Objetos

| Objeto | Clic | F |
|---|---|---|
| Katana | Corte (mantené apretado) | La tirás |
| Piedra de teleport | La tirás y aparecés donde cae | Igual |
| Doble Teleport | Salto instantáneo hacia el mouse, 2 usos | Igual |
| Telequinesis | Mantené el clic sobre un zombie o caja, arrastralo y soltalo para lanzarlo (3 usos) | La soltás |
| Traje de Saitama | Te lo ponés 15 s: con la mano vacía, piñas de un golpe | Igual |
| Zanahoria | La comés (+25 de vida) | La tirás |
| Auto Fiat | Sale a toda velocidad atropellando zombies | Igual |

## Archivos

- `index.html`: la página del juego.
- `css/estilos.css`: colores y diseño de la pantalla.
- `js/config.js`: objetos, zombies y ajustes (vida, velocidad, daño, qué tan seguido salen). Es el más fácil para experimentar.
- `js/mapas.js`: los tres mapas. Para sumar uno nuevo, agregalo a `MAPAS`.
- `js/juego.js`: controles, zombies, armas, poderes y dibujo.

## Ideas para seguir

- Sprites y sonidos propios
- Más zombies y objetos

## Jugar

En Windows: doble clic en `Jugar.bat` (abre el juego en el navegador).
