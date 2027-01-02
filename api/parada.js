"use strict";
const PROJECT_ID="cultura-y-cuchara",BASE="https://www.visitaloja.com";
const notFound=require('node:fs').readFileSync(require.resolve('../404.html'),'utf8');
const template=require('node:fs').readFileSync(require.resolve('../negocio.html'),'utf8');
const {CANTONS}=require("../js/chabaquito-place-config.js");
const localMedia=require("../js/local-media.js");
const shareImage=require("../js/share-image.cjs");
const {writtenHours}=require("../js/place-discovery.js");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function val(v){if(!v)return"";if("stringValue"in v)return v.stringValue;if("integerValue"in v)return Number(v.integerValue);if("doubleValue"in v)return Number(v.doubleValue);if("booleanValue"in v)return v.booleanValue;if("timestampValue"in v)return v.timestampValue;if("arrayValue"in v)return(v.arrayValue.values||[]).map(val);if("mapValue"in v){const o={};for(const[k,x]of Object.entries(v.mapValue.fields||{}))o[k]=val(x);return o}return""}
// La lista completa se recuerda unos minutos: sirve para «Cerca de aquí» y para saber qué ficha corresponde al enlace.
// La ficha pedida se lee siempre de nuevo (1 lectura en vez de toda la lista): si el negocio se retiró, desaparece al instante.
const ENDPOINT=`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/locales`,KEEP=5*60*1000;
let memory=null;
const isWanted=(place,wanted)=>slug(place.slug||place.title||place.id)===slug(wanted);
function toPlace(d){if(!d?.name)return null;const x={id:decodeURIComponent(d.name.split("/").pop())};for(const[k,v]of Object.entries(d.fields||{}))if(k!=="id")x[k]=val(v);return require("./categoria-seo.js")._test.published(x)?localMedia.withPhotos(x):null}
async function findPlace(wanted){
 const known=memory?.all.find(x=>isWanted(x,wanted));
 try{
  if(known&&Date.now()-memory.at<KEEP){
   const r=await fetch(ENDPOINT+"/"+encodeURIComponent(known.id));if(!r.ok&&r.status!==404)throw new Error("Firestore "+r.status);
   const place=r.ok?toPlace(await r.json()):null;
   if(place&&isWanted(place,wanted))return{place,all:memory.all.map(x=>x.id===place.id?place:x)};
  }
  memory={all:await readPlaces(),at:Date.now()};
 }catch(error){if(!known)throw error;console.error("Firestore, copia anterior",error);return{place:known,all:memory.all}}
 const place=memory.all.find(x=>isWanted(x,wanted));return place&&{place,all:memory.all};
}
async function readPlaces(){let token="";const all=[];do{const u=new URL(ENDPOINT);u.searchParams.set("pageSize","300");if(token)u.searchParams.set("pageToken",token);const r=await fetch(u);if(!r.ok)throw new Error("Firestore "+r.status);const j=await r.json();for(const d of j.documents||[]){const place=toPlace(d);if(place)all.push(place)}token=j.nextPageToken||""}while(token);return all}
const thumbs=new Map(require("../assets/photos/responsive/manifest.json").filter(item=>item.width===640).map(item=>["/"+item.original,"/"+item.file]));
for(const name of ["hY6PInw","yerXQfl","xm4pFZp"])thumbs.set("/assets/photos/negocios/"+name+".webp","/assets/photos/negocios/mini/"+name+".webp");
// Miniatura liviana: la copia de 640 px del sitio o la que prepara Cloudinary.
function thumb(src){
 const path=src.startsWith(BASE+"/")?src.slice(BASE.length):"";
 return thumbs.get(path)||path||src.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/,"$1c_limit,f_auto,q_auto,w_640/");
}
const located=x=>Number.isFinite(x.lat)&&Number.isFinite(x.lng)&&Math.abs(x.lat)<=90&&Math.abs(x.lng)<=180&&!!(x.lat||x.lng);
// Distancia en línea recta; dentro de la provincia basta esta aproximación.
function distance(a,b){const r=Math.PI/180;return 6371*Math.hypot((b.lng-a.lng)*r*Math.cos((a.lat+b.lat)/2*r),(b.lat-a.lat)*r)}
const FOOD=/^(hueca|urbana|restaurante|cafe|cafeteria|heladeria|panaderia|bar)$/,kind=x=>FOOD.test(slug(x.category))?"comida":slug(x.category);
const NEARBY_KM=60;
// Los más cercanos con foto. En la ficha de un negocio no se recomienda a su competencia.
function nearby(place,all){
 if(!located(place))return[];
 return all.filter(x=>x.id!==place.id&&located(x)&&slug(x.category)!=="aliado"&&(place.category==="turismo"||kind(x)!==kind(place)))
 .map(x=>({x,km:distance(place,x)})).filter(item=>item.km<=NEARBY_KM).sort((a,b)=>a.km-b.km)
 .map(({x,km})=>{
  const photos=(Array.isArray(x.gallery)?x.gallery:[]).map(g=>safeImage(g?.img)).filter(Boolean);
  const {src,contain}=localMedia.hero({cover:safeImage(x.heroImage)||safeImage(x.image),gallery:photos});
  const title=clean(pick(x,"title"))||x.id,spot=x.category==="turismo",dish=clean(x.dish),dishEn=clean(x.dishEn);
  return{href:"/parada/"+encodeURIComponent(slug(x.slug||x.title||x.id)),img:src&&!contain?thumb(src):"",title,titleEn:clean(x.titleEn)||title,text:spot&&dish.length<=60?dish:clean(x.tag),textEn:spot&&dishEn.length<=60?dishEn:clean(x.tagEn)||"",km:Math.round(km*10)/10};
 }).filter(item=>item.img).slice(0,4);
}
function pick(x,k){return x[k+"_es"]||x[k]||""}

const groups=[
 ["CafeOrCoffeeShop","Cafetería","cafe cafeteria cafeterias coffee"],
 ["Restaurant","Restaurante","restaurante restaurantes restaurant urbana hueca asadero cevicheria picanteria comida-tipica"],
 ["Hotel","Hotel","hotel hoteles"],
 ["LodgingBusiness","Alojamiento","hostal hostales hospedaje alojamiento alojamientos"],
 ["Bakery","Panadería","panaderia"],
 ["IceCreamShop","Heladería","heladeria"],
 ["BarOrPub","Bar","bar bares"]
];
const clean=value=>typeof value==="string"?value.replace(/\s+/g," ").trim():"";
const capital=text=>text.charAt(0).toUpperCase()+text.slice(1);
const safeImage=src=>{try{const u=new URL(localMedia.url(clean(src)),BASE);return clean(src)&&["https:","http:"].includes(u.protocol)?u.href:""}catch{return""}};
const contactPhone=x=>String(x.businessProfile?.whatsapp||x.commerce?.whatsapp||x.subscription?.contactWhatsapp||"").replace(/\D/g,"");
function mapsUrl(x){
 try{const url=new URL(x.gps);if(["https:","http:"].includes(url.protocol))return url.href}catch{}
 const located=Number.isFinite(x.lat)&&Number.isFinite(x.lng)&&Math.abs(x.lat)<=90&&Math.abs(x.lng)<=180;
 return"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(located?x.lat+","+x.lng:[pick(x,"address"),pick(x,"title"),"Loja, Ecuador"].filter(Boolean).join(", "));
}
// Entrega la ficha ya escrita: buscadores y vistas previas no dependen de JavaScript.
// Sigue las mismas reglas que render() en negocio.html, que después la completa.
function content(html,x,title){
 const setText=(id,value)=>{html=html.replace(new RegExp('(<(\\w+) id="'+id+'"[^>]*>)[^<]*(</\\2>)'),(_,open,tag,close)=>open+esc(value)+close)};
 const setAttrs=(id,attrs)=>{html=html.replace(new RegExp('<[^>]*\\bid="'+id+'"[^>]*>'),tag=>{for(const[name,value]of Object.entries(attrs)){tag=tag.replace(new RegExp(' '+name+'="[^"]*"'),"");tag=tag.replace(/>$/,()=>" "+name+'="'+esc(value)+'">')}return tag})};
 const setHidden=(id,hidden)=>{html=html.replace(new RegExp('<[^>]*\\bid="'+id+'"[^>]*>'),tag=>tag.replace(/class="([^"]*)"|(?=>$)/,(m,list)=>'class="'+[...(list||"").split(" ").filter(c=>c&&c!=="hidden"),...(hidden?["hidden"]:[])].join(" ")+'"'))};
 const gallery=(Array.isArray(x.gallery)?x.gallery:[]).map(g=>safeImage(g?.img)).filter(Boolean);
 const customLogo=safeImage(x.customLogoUrl),isLogo=src=>src===customLogo||localMedia.isLogo(src);
 const cover=safeImage(x.heroImage)||safeImage(x.image),logo=customLogo||gallery.find(isLogo)||"";
 const {src:hero,contain}=localMedia.hero({cover,gallery,logo,isLogo});
 const dish=clean(pick(x,"dish")),phone=contactPhone(x),place=encodeURIComponent(x.id);
 const spot=x.category==="turismo";// Un lugar público no tiene tarjeta de fidelidad ni encargado.
 // Con el identificador, el navegador lee solo este lugar y no la lista entera.
 setAttrs("content",{"data-place":x.id});
 setText("title",title);
 setText("tag",clean(pick(x,"tag"))||"Parada Visita Loja");
 setText("story",String(pick(x,"history")||pick(x,"story")||pick(x,"desc")||"Descubre esta parada y vive una experiencia especial en Loja."));
 setText("hours",clean(pick(x,"hours"))||(spot?"Confirma antes de ir":"Consultar con el establecimiento"));
 setText("address",clean(pick(x,"address"))||"Loja");
 setText("dish",dish);setHidden("dishBox",!dish);
 setText("dishLabel",x.category==="hotel"?"Beneficio":x.category==="turismo"?"Experiencia":"Especialidad");
 setAttrs("directions",{href:mapsUrl(x)});
 setAttrs("visit",{href:"fidelidad.html?place="+place});setAttrs("loyalty",{href:"fidelidad.html?place="+place});
 if(spot){setHidden("visit",true);setHidden("loyalty",true)}
 setAttrs("reviews",{href:"opiniones.html?place="+place});
 const versions=hero&&!contain?require("../js/responsive-photos.js").sources(hero):"";
 if(hero)setAttrs("heroImage",{...(versions?{srcset:versions,sizes:require("../js/responsive-photos.js").HERO}:{}),src:hero,alt:title,...(spot?{style:"object-position:center 5%!important"}:{})});
 if(!hero||contain)html=html.replace('id="placeHero" data-vl-surface="dark" class="','id="placeHero" data-vl-surface="dark" class="'+(hero?"place-hero-logo ":"place-hero-without-photo "));
 if(logo){setAttrs("logo",{src:logo});setHidden("logo",false)}
 if(phone){setAttrs("whatsapp",{href:"https://wa.me/"+phone+"?text="+encodeURIComponent("Hola, deseo información sobre "+title)});setHidden("whatsapp",false)}
 setHidden("loading",true);setHidden("content",false);
 return html;
}
const WEEK=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
// Horario para Google, solo si el texto del negocio se entiende completo: nunca se adivina.
function openingHours(x){
 const time=h=>{const m=Math.round(h*60);return m>=1440?"23:59":String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
 return (writtenHours({hours:x.hours})||[]).map(({days,start,end})=>({"@type":"OpeningHoursSpecification",dayOfWeek:days.map(d=>WEEK[d]),opens:time(start),closes:time(end)}));
}
function metadata(x,all=[]){
 const title=clean(pick(x,"title"))||x.id;
 const category=slug(x.category);
 const [type,label]=groups.find(g=>g[2].split(" ").includes(category))||[category==="turismo"?"TouristAttraction":"LocalBusiness",capital(clean(pick(x,"tag")))||"Parada"];
 const town=clean(x.canton)||CANTONS.find(c=>c.id===x.cantonId)?.name||"Loja";
 const locality=slug(town)==="loja"?"Loja":town+", Loja";
 // Google corta los títulos largos: se acortan por partes sin perder el nombre.
 const headline=[title+" | "+label+" en "+locality+" | VisitaLoja.com",title+" | "+locality+" | VisitaLoja.com",title+" | VisitaLoja.com"].find((h,i,all)=>h.length<=65||i===all.length-1);
 const canonical=BASE+"/parada/"+encodeURIComponent(slug(x.slug||x.title||x.id));
 const address=clean(pick(x,"address"));
 const story=clean(pick(x,"desc")).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu," ").replace(/\s+/g," ").trim();
 const start=story.search(/\b(?:Descubre|Disfruta|Encuentra|Visita|Prueba|Conoce)\b/i);
 const intro=start>0&&start<120&&slug(story.slice(0,start)).includes(slug(title))?story.slice(start):story;
 const details=intro||[clean(pick(x,"dish")),address,clean(pick(x,"hours"))].filter(Boolean).join(" · ");
 const summary=title+" · "+label+" en "+locality+". "+(details||"Conoce esta parada y consulta cómo llegar en VisitaLoja.");
 const desc=summary.length>160?summary.slice(0,159).replace(/\s+\S*$/,"")+"…":summary;
 const images=[x.heroImage,x.image,...(Array.isArray(x.gallery)?x.gallery.map(g=>g?.img):[]),x.cover].map(safeImage).filter(Boolean);
 // Una foto del lugar invita más que su logo al compartir el enlace.
 const image=localMedia.hero({gallery:images}).src||BASE+"/visitaloja-compartir-v3.jpg",preview=shareImage.share(image);
 const structured={"@context":"https://schema.org","@type":type,"@id":canonical+"#business",name:title,url:canonical,description:desc,image,address:{"@type":"PostalAddress",...(address?{streetAddress:address}:{}),addressLocality:town,addressRegion:"Loja",addressCountry:"EC"}};
 if(Number.isFinite(x.lat)&&Number.isFinite(x.lng)&&Math.abs(x.lat)<=90&&Math.abs(x.lng)<=180&&(x.lat||x.lng))structured.geo={"@type":"GeoCoordinates",latitude:x.lat,longitude:x.lng};
 const phone=clean(x.phone)||clean(x.whatsapp)||(contactPhone(x)&&"+"+contactPhone(x));
 if(phone)structured.telephone=phone;
 const open=openingHours(x);if(open.length)structured.openingHoursSpecification=open;
 const values={seoCanonical:canonical,seoOgTitle:headline,seoOgDescription:desc,seoOgUrl:canonical,seoOgImage:preview.url,seoTwitterTitle:headline,seoTwitterDescription:desc,seoTwitterImage:preview.url};
 const html=template.replace(/<title>[^<]*<\/title>/,()=>"<title>"+esc(headline)+"</title>")
 .replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">')
 .replace(/<(?:link|meta) id="(seo\w+)"[^>]+>/g,(tag,key)=>values[key]?tag.replace(/(href|content)="[^"]*"/,(_,attr)=>attr+'="'+esc(values[key])+'"'):tag)
 .replace(/<meta id="seoOgImage"[^>]*>/,tag=>tag+shareImage.size(preview))
 .replace('<script id="seoStructuredData" type="application/ld+json">{}</script>',()=>'<script id="seoStructuredData" type="application/ld+json" data-rendered="true">'+JSON.stringify(structured).replace(/</g,"\\u003c")+'</script>');
 const near=nearby(x,all);
 const canton=CANTONS.find(c=>c.id===(x.cantonId||"loja"));
 return content(near.length?html.replace('<script src="/js/place-more.js',()=>'<script id="nearbyPlaces" type="application/json">'+JSON.stringify(near).replace(/</g,"\\u003c")+'</script><script src="/js/place-more.js'):html,x,title).replace(/<a href="\/cantones\.html" data-es="Los 16 cantones[^>]*>[^<]*<\/a>/,link=>canton?'<a href="/canton/'+canton.id+'" data-es="Más de '+esc(canton.name)+' →" data-en="More of '+esc(canton.name)+' →">Más de '+esc(canton.name)+' →</a>':link);
}
module.exports=async function handler(req,res){
 try{
  const found=await findPlace(String(req.query.slug||""));
  if(!found){res.setHeader("Content-Type","text/html; charset=utf-8");res.setHeader("Cache-Control","no-store");return res.status(404).send(notFound);}
  res.setHeader("Content-Type","text/html; charset=utf-8");
  // Sin copia en la red: un negocio retirado debe desaparecer al instante.
  res.setHeader("Cache-Control","no-store");
  res.status(200).send(metadata(found.place,found.all));
 }catch(e){
  console.error("business page",e);
  // Sin base de datos, los atractivos públicos abren con su copia del sitio; los negocios no, porque podrían estar retirados.
  const all=require("../js/places-backup.js").all().map(x=>localMedia.withPhotos(x)),place=all.find(x=>isWanted(x,String(req.query.slug||"")));
  if(!place)return require("../js/busy-page.cjs")(res);
  res.setHeader("Content-Type","text/html; charset=utf-8");res.setHeader("Cache-Control","no-store");
  return res.status(200).send(metadata(place,all).replace('<script src="/js/place-more.js',()=>'<script id="placeBackup" type="application/json">'+JSON.stringify(place).replace(/</g,"\\u003c")+'</script><script src="/js/place-more.js'));
 }
};
module.exports._test={nearby,thumb,distance,metadata};
