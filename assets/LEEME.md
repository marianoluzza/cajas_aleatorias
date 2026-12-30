# Imágenes y sonidos

El juego dibuja todo con código mientras no haya imágenes. Para reemplazar un dibujo:

1. Guardá el PNG en `assets/img/` (fondo transparente).
2. Agregá la línea en `assets/manifest.js`, por ejemplo `'z_lobo':'assets/img/z_lobo.png',`.
3. Recargá el juego (con `Jugar.bat`).

La imagen se estira al tamaño que ya tenía el dibujo, así que conviene que sea cuadrada (o con la misma proporción).

**Importante:** los personajes, zombies, autos y aviones tienen que mirar **hacia la derecha** (el juego los gira hacia donde caminan o apuntan) y estar vistos **desde arriba**.

## Claves

| Clave | Qué es | Tamaño en el juego |
|---|---|---|
| `jugador_normal`, `jugador_chaleco`, `jugador_superheroe` | El jugador | 70×70 |
| `katana_mano` | Katana en la mano (empuñadura en el centro, hoja hacia la derecha) | 100×16 |
| `guitarra_mano` | Guitarra en la mano (agarrada del mango en el centro, cuerpo hacia la derecha) | 110×40 |
| `hacha_mano`, `bate_mano`, `motosierra_mano`, `sopladora_mano` | Lo mismo, para estas armas | 120×50, 110×20, 120×40 y 110×40 |
| `z_comun`, `z_corredor`, `z_lobo`, `z_grandote`, `z_swat`, `z_evolucionado`, `z_rugbier`, `z_rugbier_sin` (sin el balón), `z_cuervo`, `z_viscosidad` | Zombies | 5 veces su radio (65 a 115) |
| `jefe_carnicero`, `jefe_reina`, `jefe_brujo` | Jefes | 130 a 200 |
| `it_caja` | Caja sorpresa | 48×48 |
| `it_cofre`, `z_cofre` | Cofre de los Profundos: haciéndose pasar por caja, y despierto (este no gira: se dibuja derecho) | 48×48 y 110×110 |
| `it_katana`, `it_pistola`, `it_laser`, `it_laserrojo`, `it_escopeta`, `it_lanzallamas`, `it_granada`, `it_minas`, `it_ataque`, `it_piedra`, `it_doble`, `it_telequinesis`, `it_superheroe`, `it_zanahoria`, `it_whisky`, `it_botella`, `it_suero`, `it_analgesicos`, `it_auto`, `it_minigun`, `it_c4`, `it_detonador`, `it_lanzacohetes`, `it_cebo`, `it_bidon`, `it_congelador`, `it_boomerang`, `it_guitarra`, `it_gancho`, `it_shuriken`, `it_matafuegos`, `it_trapezoedro`, `it_necronomicon`, `it_sopladora`, `it_red`, `it_hacha`, `it_tazer`, `it_fragmentacion`, `it_bate`, `it_motosierra` | Íconos de objetos (barra, mano, proyectiles) | 48×48 |
| `it_radar`, `it_chaleco`, `it_campo`, `it_clarividencia`, `it_velocidad`, `it_jetpack`, `it_clon`, `it_tormenta`, `it_meteoritos`, `it_pildora` | Powerups | 48×48 |
| `it_regeneracion`, `it_gigantismo`, `it_electrostatica`, `it_oleo`, `it_transparencia` | Efectos de la píldora extraña | 48×48 |
| `it_balon` | Balón del rugbier | 48×48 |
| `meteorito` | Meteorito cayendo | 60×60 |
| `auto` | Auto | 80×44 |
| `avion`, `avion_sombra` | Avión del ataque aéreo | 140×160 |
| `heli`, `rotor` | Sombra del helicóptero | 380×60 y 270×270 |
| `cinta` | Tramo de cinta transportadora (se repite) | 120×64 |

## Sonidos

Los sonidos son de Kenney (CC0) y están en `assets/sonidos/` (ver `CREDITOS.md`). En `assets/manifest.js` cada clave tiene sus archivos, el volumen y cada cuánto puede repetirse. Si una clave no tiene archivo, suena el pitido generado de antes.
