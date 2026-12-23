# Plan: daño con tags y blancos compartidos

**Hecho (22/12/2026): los cuatro pasos.** Se comparó cuadro por cuadro con la versión anterior: juega igual, salvo los descuidos del paso 2. Queda como referencia, con lo que hubo que hacer distinto a lo planeado:

- **Paso 1:** congelarse más rápido no sale de `dano.hielo` sino de `enfria`; si no, el SWAT (hielo .5) tardaba el doble en congelarse. Los rayitos rebotados y la nube del matafuegos tirado son `impacto`: a la viscosidad no le hacían daño extra.
- **Paso 2, descuidos arreglados:** el fuego y el visor láser ya no prenden ni empujan a tus aliados ni al gusano enterrado, y el lanzallamas ya no acorta una quemadura más larga.
- **Paso 2, diferencias que quedaron igual (como opciones de `blancos`):** tus aliados frenan tus tiros sin lastimarse, se resbalan con las cáscaras y hacen sonar el auto; el gancho, las minas y la electrostática saltean a los agarrados, y el resto no.
- **Después del plan (23/12/2026):** los golpes cuerpo a cuerpo ya no atraviesan paredes (a los que vuelan les pegan igual).
- **Paso 4:** además de los tags previstos se agregó `inerte` (el huevo).

Objetivo: que las armas, los enemigos y los charcos se relacionen por **tags** (`fuego`, `hielo`, `balistica`…) en vez de programar cada combinación a mano. **El juego tiene que quedar jugando igual que antes**; las mecánicas nuevas van después.

## Por qué

- El lanzallamas, el matafuegos y el lanzallamas de los zombies calculaban el cono cada uno por su lado, y los tres atravesaban las casas (arreglado en `chorroLlega`, `js/armas.js`).
- Los tipos de daño están a medias: `blindado` (SWAT), `balistica` y `elemental` (viscosidad) son tres mecanismos distintos, y "elemental" no distingue fuego de hielo ni de electricidad.
- La pregunta "¿es aliado?" (`aliado>0`) aparece 29 veces en 7 archivos. En cada arma nueva es fácil olvidarse un filtro.

## Reglas para trabajar

1. Correr `npm run probar` antes de empezar y después de cada paso. Tienen que dar todas bien.
2. Un commit por paso. No mezclar el refactor con cambios de balance ni mecánicas nuevas.
3. Las pruebas cubren sobre todo las armas especiales, los powerups y los enemigos nuevos. **Antes del paso 1**, agregar casos que fijen el daño actual de lo que casi no está cubierto: SWAT contra cada tipo de daño, brazo del gusano, gusano bajo tierra, tope de daño a jefes, y las armas clásicas.
4. No tocar el comportamiento de los jefes ni los dibujos.

## Paso 1: daño con tags

Hoy hay dos entradas, las dos en `js/enemigos.js`: `hurtZ(z, daño, kx, ky, melee, porBrazo)` para golpes y `quietHurt(z, daño)` para daño continuo. Pasar a una sola idea:

```js
herir(z, daño, {tag:'fuego', kx, ky, continuo:true})
```

Cada enemigo con su tabla en `js/config.js` (lo que no figura vale 1). **Estos números reproducen lo de hoy:**

```js
swat:       dano:{balistica:.5, energia:.5, explosion:.5, impacto:.5, fuego:.5, hielo:.5, electrico:.5, espuma:.5}
viscosidad: dano:{balistica:.35, fuego:1.8, hielo:1.8, electrico:1.8, energia:1.8, espuma:1.8}
```

| Tag | Quién lo usa hoy |
|---|---|
| `balistica` | pistola, escopeta, minigun (también rebotadas por el campo de fuerza) |
| `energia` | pistola de energía, visor láser |
| `fuego` | lanzallamas, zombie en llamas (`burn`), combustible prendido |
| `hielo` | rayo congelador (también multiplica lo rápido que congela, en `enfriar`) |
| `electrico` | rayo de la tormenta, electrostática |
| `espuma` | chorro del matafuegos |
| `explosion` | `explode()`: granada, mina, C4, cohete, bombardeo, meteorito |
| `golpe` | cuerpo a cuerpo (`melee=true`): piñas, katana, guitarra, gancho, golpes de aliados |
| `impacto` | todo lo que pega sin ser cuerpo a cuerpo: objetos tirados, boomerang, shurikens, auto, cáscara, cajas y zombies revoleados |

Detalles que hay que conservar:

- Al SWAT, además de la mitad del daño, lo que no es `golpe` lo empuja solo el 30%.
- Los jefes reciben como mucho 150 por golpe y se empujan el 15%. El daño continuo no tiene ese tope.
- Congelado (`hielo>0`) multiplica por `hieloFragil`, solo en golpes y no en daño continuo.
- El brazo del gusano le pasa parte del daño al gusano (`pasa`); el daño continuo no lo afecta.
- Bajo tierra no recibe daño, salvo el que le llega por un brazo.
- Las balas contra la viscosidad muestran "¡blup!" (`balistico` en `js/bestias.js`).

Al terminar, borrar `blindado`, `balistica`, `elemental`, `balistico()` y `elemento()`.

## Paso 2: una sola forma de elegir blancos

```js
blancos({x, y, r})                          // círculo
blancos({x, y, ang, abre, largo, pared:true}) // cono: usa chorroLlega
blancos({x0, y0, x1, y1, ancho})            // línea
```

Devuelve los enemigos válidos y descarta por defecto a los aliados, los que están bajo tierra y los agarrados. Opciones para los casos especiales (`vuelan:false` para lo que está en el piso, como minas, cáscaras y charcos).

Dónde reemplazar: `flames`, `thermal`, `melee`, `explode` y proyectiles (`armas.js`); `chorroHielo`, `chorroEspuma`, `reventarMatafuegos`, boomerang, shuriken y gancho (`especiales.js`); `caeRayo` y electrostática (`poderes.js`); la búsqueda de `aliado()` (`enemigos.js`).

**Ojo:** no todos filtran lo mismo hoy. Por ejemplo, el lanzallamas les pone `burn` a los aliados aunque después no los lastime. Revisar cada diferencia: si es un descuido, arreglarla en un commit aparte y con su prueba; si es a propósito, dejarla como opción.

Las explosiones atraviesan paredes. Es a propósito por ahora: no cambiarlo sin preguntar.

## Paso 3: reacciones por tag

Que el tag haga solo lo que hoy se llama a mano en cada arma:

- `fuego`: prende el combustible (`prenderCerca`, 9 lugares), pone `burn`, derrite el hielo.
- `hielo` y `espuma`: apagan `burn`.
- `explosion` y `electrico`: prenden el combustible.

El combustible que prende un zombie te quema a vos y el tuyo no: el dato de quién lo prendió (`enemy`) tiene que seguir viajando.

## Paso 4: tags en enemigos y objetos

Solo los que se usen: `vuela` (ya existe), `mecanico` (helicóptero, platillo), `inflamable` (viscosidad), `comida` (zanahoria, banana). Reemplazar los `z.t==='…'` y `it==='…'` que en realidad preguntan por una propiedad.

## Ideas para después (no son parte del refactor)

- La lluvia apaga el fuego. El agua de El Bosque conduce la electricidad.
- Enemigo inmune al fuego y débil al hielo. SWAT al que el fuego le hace todo el daño.
- Las casas cubren de las explosiones.
