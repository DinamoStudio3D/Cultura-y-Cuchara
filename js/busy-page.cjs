'use strict';
// Pantalla para cuando la base de datos no responde: explica, deja reintentar y ofrece páginas que no dependen de ella.
const fs=require('node:fs');
module.exports=function busy(res,lang='es'){
 const en=lang==='en',html=fs.readFileSync(require.resolve('../404.html'),'utf8')
  .replace('<html lang="es">',`<html lang="${en?'en':'es'}">`)
  .replace(/<title>[^<]*<\/title>/,`<title>${en?'Back in a moment':'Volvemos en un momento'} | Visita Loja</title>`)
  .replace(/<h1>[^<]*<\/h1><p>[^<]*<\/p>/,en?'<h1>Back in a moment</h1><p>We could not load this page right now. Please try again in a few minutes.</p>':'<h1>Volvemos en un momento</h1><p>Ahora no pudimos cargar esta página. Inténtalo de nuevo en unos minutos.</p>')
  .replace(/<nav[\s\S]*<\/nav>/,en?'<nav aria-label="Keep exploring"><a class="main" href="">Try again</a><a href="/en/guides">Travel guides to Loja</a><a href="/">Go to home</a></nav>':'<nav aria-label="Seguir explorando"><a class="main" href="">Volver a intentar</a><a href="/guias">Guías para viajar a Loja</a><a href="/">Ir al inicio</a></nav>');
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('Retry-After','300');
 return res.status(503).send(html);
};
