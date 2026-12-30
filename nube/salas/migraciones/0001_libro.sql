-- Una fila por partida. No se guarda quién jugó: nombre es lo que escribe el que entró entre los mejores, y clave (un número al azar)
-- es para que solo esa partida pueda ponerlo.
CREATE TABLE partidas(
  id INTEGER PRIMARY KEY,
  hora TEXT NOT NULL DEFAULT (datetime('now')), -- UTC
  mapa TEXT NOT NULL,
  jugadores INTEGER NOT NULL,
  en_red INTEGER NOT NULL,
  fin TEXT NOT NULL,        -- muerte, salida (volvió al menú) o cierre (cerró la página)
  oleada INTEGER NOT NULL,
  puntos INTEGER NOT NULL,
  segundos INTEGER NOT NULL,
  vez INTEGER NOT NULL,     -- cuántas partidas lleva ese navegador (1: es nuevo; 0: no se sabe)
  vez_hoy INTEGER NOT NULL, -- cuántas lleva en el día: contar las que dicen 1 da cuántos jugaron ese día
  clave TEXT,
  nombre TEXT
);
CREATE INDEX partidas_mejores ON partidas(mapa,jugadores,puntos DESC,id) WHERE nombre IS NOT NULL;
CREATE TABLE sugerencias(
  id INTEGER PRIMARY KEY,
  hora TEXT NOT NULL DEFAULT (datetime('now')),
  texto TEXT NOT NULL,
  mapa TEXT,                -- en qué partida estaba, si estaba en una
  oleada INTEGER
);
