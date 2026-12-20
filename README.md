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

Las armas se gastan: cada espacio de la barra muestra una barrita con lo que queda (golpes, balas, combustible). Cuando se agota desaparece, así que hay que seguir buscando cajas.

| Objeto | Durabilidad | Clic | F |
|---|---|---|---|
| Katana | 30 golpes | Corte (mantené apretado) | La tirás |
| Pistola | 15 balas | Dispara (mantené apretado) | La soltás |
| Pistola de energía | 8 disparos | Rayo que atraviesa a todos los zombies en línea | La soltás |
| Escopeta | 6 cartuchos | 7 perdigones en abanico, corto alcance | La soltás |
| Lanzallamas | 6 s de combustible | Fuego mientras mantenés; los zombies siguen ardiendo | Lo soltás |
| Granada | 1 | La tirás hacia el mouse; explota al rato | Igual |
| Minas | 3 | La dejás en el piso; explota cuando la pisa un zombie | Igual |
| Piedra de teleport | 1 | La tirás y aparecés donde cae | Igual |
| Doble Teleport | 2 saltos | Salto instantáneo hacia el mouse | Igual |
| Telequinesis | 3 agarres | Mantené el clic sobre un zombie o caja, arrastralo y soltalo | La soltás |
| Traje de Saitama | 15 s | Con la mano vacía, piñas de un golpe | Igual |
| Zanahoria | 1 | La comés (+25 de vida) | La tirás |
| Auto Fiat | 1 | Sale a toda velocidad atropellando zombies | Igual |

## Powerups

No van en la barra: aparecen brillando en el mapa y se agarran pasando por encima.

- **Radar:** pantallita arriba a la derecha con zombies (rojo), cajas (amarillo) y powerups (celeste). Tiene batería de 35 s.
- **Chaleco antibalas:** absorbe 60 de daño antes de que te baje la vida. Se ve en la barra de arriba.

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
