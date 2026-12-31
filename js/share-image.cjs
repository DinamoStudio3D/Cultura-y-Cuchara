'use strict';
// Imagen que sale al pegar un enlace en WhatsApp o Facebook: apaisada, JPG y liviana.
// Las del sitio se crean con scripts/build-share-images.py; las del panel las prepara Cloudinary.
const BASE='https://www.visitaloja.com',ready=require('../assets/photos/compartir/manifest.json');
const LOGO={url:BASE+'/visitaloja-compartir-v3.jpg',width:1254,height:1254};
function share(src){
 const value=String(src||''),path=value.startsWith(BASE+'/')?value.slice(BASE.length):value;
 if(!value||path==='/visita-loja-compartir.png'||path==='/visitaloja-compartir-v3.jpg')return LOGO;
 if(Object.hasOwn(ready,path)){const [file,width,height]=ready[path];return{url:BASE+file,width,height};}
 const cloud=value.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/[^?#]+)$/);
 if(cloud)return{url:cloud[1]+'c_fill,g_auto,h_630,w_1200/f_jpg/q_auto/'+cloud[2],width:1200,height:630};
 return{url:path.startsWith('/')?BASE+path:value};
}
const escape=value=>String(value).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
// Con las medidas escritas, la foto sale desde la primera vez que alguien comparte el enlace.
const size=image=>image.width?`<meta property="og:image:width" content="${image.width}"><meta property="og:image:height" content="${image.height}">`:'';
const tags=src=>{const image=share(src),url=escape(image.url);return `<meta property="og:image" content="${url}">${size(image)}<meta name="twitter:image" content="${url}">`;};
module.exports={share,size,tags,LOGO};
