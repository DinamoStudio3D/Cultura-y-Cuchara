"use strict";
const PROJECT_ID="cultura-y-cuchara",BASE="https://www.visitaloja.com";
const notFound=require('node:fs').readFileSync(require.resolve('../404.html'),'utf8');
const template=require('node:fs').readFileSync(require.resolve('../negocio.html'),'utf8');
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
function val(v){if(!v)return"";if("stringValue"in v)return v.stringValue;if("integerValue"in v)return Number(v.integerValue);if("doubleValue"in v)return Number(v.doubleValue);if("booleanValue"in v)return v.booleanValue;if("timestampValue"in v)return v.timestampValue;if("arrayValue"in v)return(v.arrayValue.values||[]).map(val);if("mapValue"in v){const o={};for(const[k,x]of Object.entries(v.mapValue.fields||{}))o[k]=val(x);return o}return""}
async function findPlace(wanted){let token="";do{const u=new URL(`https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/locales`);u.searchParams.set("pageSize","300");if(token)u.searchParams.set("pageToken",token);const r=await fetch(u);if(!r.ok)throw new Error("Firestore "+r.status);const j=await r.json();for(const d of j.documents||[]){const x={id:decodeURIComponent(d.name.split("/").pop())};for(const[k,v]of Object.entries(d.fields||{}))if(k!=="id")x[k]=val(v);if(!require("./categoria-seo.js")._test.published(x))continue;if(slug(x.slug||x.title||x.id)===slug(wanted))return x}token=j.nextPageToken||""}while(token);return null}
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
function metadata(x){
 const title=clean(pick(x,"title"))||x.id;
 const category=slug(x.category);
 const [type,label]=groups.find(g=>g[2].split(" ").includes(category))||["LocalBusiness",clean(pick(x,"tag"))||"Parada"];
 const town=clean(x.canton)||"Loja";
 const locality=slug(town)==="loja"?"Loja":town+", Loja";
 const headline=title+" | "+label+" en "+locality+" | VisitaLoja.com";
 const canonical=BASE+"/parada/"+encodeURIComponent(slug(x.slug||x.title||x.id));
 const address=clean(pick(x,"address"));
 const story=clean(pick(x,"desc")).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu," ").replace(/\s+/g," ").trim();
 const start=story.search(/\b(?:Descubre|Disfruta|Encuentra|Visita|Prueba|Conoce)\b/i);
 const intro=start>0&&start<120&&slug(story.slice(0,start)).includes(slug(title))?story.slice(start):story;
 const details=intro||[clean(pick(x,"dish")),address,clean(pick(x,"hours"))].filter(Boolean).join(" · ");
 const summary=title+" · "+label+" en "+locality+". "+(details||"Conoce esta parada y consulta cómo llegar en VisitaLoja.");
 const desc=summary.length>160?summary.slice(0,159).replace(/\s+\S*$/,"")+"…":summary;
 let image=BASE+"/visita-loja-compartir.png";
 for(const src of [x.heroImage,x.image,...(Array.isArray(x.gallery)?x.gallery.map(g=>g?.img):[]),x.cover]){
  if(!clean(src))continue;
  try{const u=new URL(require('../js/local-media.js').url(src),BASE);if(["https:","http:"].includes(u.protocol)){image=u.href;break}}catch{}
 }
 const structured={"@context":"https://schema.org","@type":type,"@id":canonical+"#business",name:title,url:canonical,description:desc,image,address:{"@type":"PostalAddress",...(address?{streetAddress:address}:{}),addressLocality:town,addressRegion:"Loja",addressCountry:"EC"}};
 if(Number.isFinite(x.lat)&&Number.isFinite(x.lng)&&Math.abs(x.lat)<=90&&Math.abs(x.lng)<=180&&(x.lat||x.lng))structured.geo={"@type":"GeoCoordinates",latitude:x.lat,longitude:x.lng};
 const phone=clean(x.phone)||clean(x.whatsapp);
 if(phone)structured.telephone=phone;
 const values={seoCanonical:canonical,seoOgTitle:headline,seoOgDescription:desc,seoOgUrl:canonical,seoOgImage:image,seoTwitterTitle:headline,seoTwitterDescription:desc,seoTwitterImage:image};
 return template.replace(/<title>[^<]*<\/title>/,()=>"<title>"+esc(headline)+"</title>")
 .replace(/<meta name="description" content="[^"]*">/,()=>'<meta name="description" content="'+esc(desc)+'">')
 .replace(/<(?:link|meta) id="(seo\w+)"[^>]+>/g,(tag,key)=>values[key]?tag.replace(/(href|content)="[^"]*"/,(_,attr)=>attr+'="'+esc(values[key])+'"'):tag)
 .replace('<script id="seoStructuredData" type="application/ld+json">{}</script>',()=>'<script id="seoStructuredData" type="application/ld+json" data-rendered="true">'+JSON.stringify(structured).replace(/</g,"\\u003c")+'</script>')
 .replace(/<h1 id="title"[^>]*>/,tag=>tag+esc(title));
}
module.exports=async function handler(req,res){
 try{
  const x=await findPlace(String(req.query.slug||""));
  if(!x){res.setHeader("Content-Type","text/html; charset=utf-8");res.setHeader("Cache-Control","no-store");return res.status(404).send(notFound);}
  res.setHeader("Content-Type","text/html; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.status(200).send(metadata(x));
 }catch(e){console.error("business page",e);res.status(500).send("No se pudo cargar la parada.")}
};
