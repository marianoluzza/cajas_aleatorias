// Todo lo de /libro (partidas, puntajes y sugerencias) se lo pasa al mismo Worker que las salas (nube/salas/)
export const onRequest=({request,env})=>env.SALAS.fetch(request);
