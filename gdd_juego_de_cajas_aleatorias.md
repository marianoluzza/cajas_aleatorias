# GDD: Juego de Cajas Aleatorias (Título tentativo)

* **Hub / Plataforma familiar:** **Mi Arcade** (PC — uso familiar).
* **Autor:** Proyecto familiar con ayuda de IA.

---

## 1. Idea General y Cámara
* **Plataforma:** PC (Teclado y Mouse), dentro de **Mi Arcade**.
* **Vista / Cámara:** **2D vista desde arriba (*Top-Down*)**, estilo clásico juego de tanques, permitiendo ver toda la arena alrededor del jugador y apuntar en 360 grados con el mouse.
* **Género:** Acción / Supervivencia por oleadas / Humor absurdo.
* **Resumen:** Juego para PC donde te enfrentás a **zombies** mientras aparecen cajas sorpresa por el mapa. Al recogerlas, obtenés armas y objetos totalmente aleatorios que mezclan armas reales, súper poderes y cosas cotidianas de la vida real usadas de forma absurda.
* **Regla clave de movimiento:** El personaje **no puede saltar**. Para moverse, esquivar o cruzar zonas de forma especial, depende por completo de caminar y de los objetos que encuentre en las cajas.

---

## 2. Controles e Inventario
* **Moverse:** Teclas `W`, `A`, `S`, `D` *(sin salto)*.
* **Apuntar:** Con el **Mouse**.
* **Golpear / Usar arma o poder:** `Clic izquierdo`.
* **Recoger caja:** Tecla `E`.
* **Lanzar / Soltar objeto:** Tecla `F`.
* **Pausar:** Tecla `P` *(regla estándar de **Mi Arcade** para todos los juegos familiares)*.
* **Barra rápida (*Hotbar* de 10 espacios):**
  * Se selecciona con los números **`1` al `9`** y el **`0`** (que corresponde al espacio **10**).
  * Cada caja recogida ocupa el primer espacio disponible en la barra. Si los 10 espacios están llenos, hay que usar o lanzar (`F`) un objeto para hacer lugar.

---

## 3. Enemigos (Los Zombies)
* **Comportamiento general:** Persiguen al jugador por todo el mapa e intentan acercarse para atacarlo.
* **Variedad sugerida para sumar de a poco:**
  * **Zombie común:** Camina directo hacia vos en grupo.
  * **Zombie corredor:** Más rápido pero con menos vida (ideal para frenarlo con una zanahoria o un auto Fiat).
  * **Zombie grandote / resistente:** Aguanta más golpes, perfecto para usar el **Traje de Saitama** o la **Katana**.

---

## 4. Catálogo Inicial de Armas y Objetos
1. **Katana:** Arma real cuerpo a cuerpo. Ataque rápido y de alto daño hacia donde apunta el mouse.
2. **Piedras de Teletransportación:** Objeto cotidiano absurdo. Al lanzarla (`F`), te teletransportás al punto donde cae la piedra (clave para escapar cuando te rodean los zombies).
3. **Doble Teleport:** Habilidad especial que permite hacer dos teletransportaciones seguidas para entrar, golpear y escapar rápido.
4. **Traje de Saitama:** Cambia el aspecto del personaje en pantalla para que se vea épico y le da súper fuerza en los golpes.
5. **Telequinesis:** Poder mental para levantar zombies u objetos a distancia con el mouse y lanzarlos por el mapa.
6. **Auto marca Fiat:** Invocación absurda que lanza o hace aparecer un auto Fiat a toda velocidad que atropella y empuja a los zombies en su camino.
7. **Zanahorias:** Ítem cotidiano que sirve para recuperar un poco de vida o lanzarlo (`F`) como proyectil rápido.

---

## 5. Mapas y Escenarios
1. **El Barrio:** Calles y casas vistas desde arriba donde podés esconderte detrás de las casas para despistar a los zombies o preparar emboscadas.
2. **La Fábrica:** Galpón industrial con cintas transportadoras de donde van saliendo las cajas mientras esquivás zombies.
3. **La Trinchera:** Escenario estrecho donde los zombies te persiguen y pasan sombras de helicópteros por encima de vez en cuando.

---

## 6. Plan para hacerlo con IA (Primer paso / MVP)
* **Arena de prueba:** Empezar con **1 mapa** (*El Barrio* o *La Fábrica*) con obstáculos para moverse con `W, A, S, D` sin saltar.
* **Controles y pausa:** Implementar `W, A, S, D`, `Clic` para golpear, `E` para recoger, `F` para lanzar, `P` para pausar y la barra del `1` al `0`.
* **Enemigos base:** Zombies básicos persiguiendo al jugador.
* **Primeros ítems:** Empezar probando con 3 o 4 (Katana, Piedra de teleport, Zanahorias y Auto Fiat) antes de sumar los poderes más complejos (Telequinesis, Doble Teleport y Traje de Saitama).
* **Uso de IA:** Pedirle ayuda a la IA para generar los gráficos (*sprites* vistos desde arriba del personaje, zombies, cajas y armas), los sonidos y el código inicial.