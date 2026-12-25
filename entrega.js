// Los archivos que ve el que juega. Lo demás de la carpeta no sale ni por servidor.js ni al publicar en Cloudflare (nube/armar.js).
// Una carpeta nueva que use el juego hay que sumarla acá.
const ENTREGA=/^\/(index\.html|node_modules\/phaser\/dist\/phaser\.min\.js|(css|js|assets)\/([\w-][\w.-]*\/)*[\w-][\w.-]*\.(js|css|json|png|jpg|webp|svg|ogg|mp3|wav))$/;
module.exports={ENTREGA};
