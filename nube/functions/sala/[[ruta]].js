// Todo lo de /sala se lo pasa al Worker de las salas (nube/salas/)
export const onRequest=({request,env})=>env.SALAS.fetch(request);
