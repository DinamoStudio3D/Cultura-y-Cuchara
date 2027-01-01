'use strict';
/* Guías de viaje: responden preguntas concretas de quien visita Loja. Los textos se escriben aquí;
   los lugares relacionados salen de las fichas publicadas y desaparecen si la ficha se oculta. */
const fs=require('node:fs'),photos=require('./responsive-photos.js'),ENGLISH=require('./travel-guides-english.cjs'),categories=require('./category-english.cjs'),{languageScript}=require('./tourist-routes.cjs');
const css=['category-guides','tourist-routes','travel-guides'].map(name=>fs.readFileSync(require.resolve('../css/'+name+'.css'),'utf8')).join('');
const BASE='https://www.visitaloja.com',UPDATED='2026-12-28';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slug=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const P=name=>'/assets/photos/'+name+'.webp';
// focus: parte de la foto que debe verse al recortarla. items: [título, texto]. steps: igual, numerados. rows: tabla de dos columnas.
const GUIDES=[
 {id:'que-comer-en-loja',short:'Qué comer',title:'Qué comer en Loja: platos y bebidas típicas',h1:'Qué comer en Loja',description:'Repe, cecina, tamales, humitas, gallina cuyada, horchata y café: qué es cada plato típico de Loja, con qué se sirve y dónde empezar a buscarlo.',
  photo:P('repe-lojano'),alt:'Plato de repe lojano',credit:'Repe lojano. Fotografía: Kevinmero, CC BY-SA 4.0',
  answer:'Si solo tienes una comida en Loja, pide un repe y una cecina. Si tienes una tarde, busca un tamal o una humita con café lojano.',
  sections:[
   {title:'Platos que debes conocer',items:[
    ['Repe lojano','Sopa cremosa de guineo verde con quesillo, leche y culantro. Suele servirse con aguacate. Es uno de los platos más conocidos de la ciudad.'],
    ['Arvejas con guineo','Pariente cercana del repe: lleva guineo verde y arvejas secas partidas. También se acompaña con aguacate.'],
    ['Cecina','Carne de cerdo en láminas finas, aliñada y asada a la brasa, con yuca y curtido de cebolla. Catamayo, a unos 36 km de la ciudad, tiene fama por ella.'],
    ['Gallina cuyada','Gallina aliñada con los condimentos del cuy y asada a la brasa. Se busca sobre todo en El Valle, una parroquia de la ciudad de Loja.']]},
   {title:'Para el café de la tarde',items:[
    ['Tamal lojano','Masa de maíz rellena de carne, envuelta en hoja y cocida al vapor.'],
    ['Humita','Masa de choclo tierno con queso, también envuelta en su hoja y cocida al vapor.'],
    ['Café lojano','Se cultiva en la provincia. Pregunta en la cafetería de qué zona viene y cómo lo preparan.']]},
   {title:'Para beber',items:[
    ['Horchata lojana','No es la horchata de arroz: es una infusión de hierbas y flores, de color rojo intenso.']]},
   {title:'Antes de pedir',items:[
    ['Pregunta por el plato del día','No todos los locales preparan los mismos platos, y algunos solo los tienen ciertos días.'],
    ['Avisa si tienes alergias','El repe, los tamales y las humitas pueden llevar lácteos. Pregunta siempre por los ingredientes.']]}],
  links:[['/restaurantes-en-loja','Restaurantes en Loja'],['/cafeterias-en-loja','Cafeterías en Loja'],['/canton/catamayo','Catamayo, tierra de cecina']],places:['loc_1788797820110'],
  sources:[['Delicias desde el sur · El Telégrafo','https://www.eltelegrafo.com.ec/noticias/larga-distancia/220/delicias-desde-el-sur'],['What to eat in Loja · Laylita','https://www.laylita.com/travel/360/what-to-eat-in-loja-ecuador/']]},
 {id:'como-llegar-a-loja',short:'Cómo llegar',title:'Cómo llegar a Loja, Ecuador: avión, bus y auto',h1:'Cómo llegar a Loja',description:'Cómo llegar a Loja desde Quito, Guayaquil y Cuenca en avión, bus o auto. Dónde queda el aeropuerto de Catamayo y cómo ir desde ahí a la ciudad.',
  photo:P('loja-puerta'),alt:'Puerta de la Ciudad de Loja',credit:'Puerta de la Ciudad, Loja. Fotografía: The lifted lorax',
  answer:'Desde Quito lo más rápido es el avión hasta Catamayo y luego unos 45 minutos por carretera. Desde Cuenca, el bus toma unas cuatro horas.',
  sections:[
   {title:'Tiempos de viaje aproximados',rows:[['Quito, en avión','Unos 50 minutos de vuelo, más 45 minutos por carretera'],['Quito, por carretera','Más de diez horas'],['Cuenca, en bus','Unas 4 horas'],['Guayaquil, en bus','Alrededor de 8 a 9 horas, según la ruta']],note:'Son referencias. El clima, las obras y los derrumbes pueden alargar el viaje, sobre todo en época de lluvias.'},
   {title:'En avión',items:[
    ['El aeropuerto está en Catamayo','El aeropuerto Ciudad de Catamayo (código LOH) sirve a Loja. Está en otro cantón, a unos 36 km de la ciudad.'],
    ['Del aeropuerto a Loja','El viaje por carretera toma unos 45 minutos. Acuerda el precio del taxi antes de subir o consulta con tu alojamiento si ofrece traslado.'],
    ['Si llegas con tiempo','Catamayo es un valle cálido conocido por su cecina: puede ser tu primera parada.']]},
   {title:'En bus',items:[
    ['Terminal terrestre','La terminal de Loja conecta con Cuenca, Guayaquil, Quito y los cantones de la provincia.'],
    ['Confirma antes de salir','Pide el horario y el precio directamente a la cooperativa: cambian en feriados y durante la romería de El Cisne, en agosto.']]},
   {title:'Ya en Loja',items:[
    ['El centro se recorre a pie','La Catedral, Santo Domingo y San Sebastián están a pocas cuadras entre sí.'],
    ['Vilcabamba está a una hora','Queda a unos 40 km al sur. Es la salida de un día más sencilla.']]}],
  links:[['/rutas/centro-historico','Recorrer el centro a pie'],['/hoteles-en-loja','Hoteles en Loja'],['/guias/vilcabamba','Seguir a Vilcabamba']],places:['puerta','catedral','villonaco'],
  sources:[['Vuelos directos Quito–Loja · FlightsFrom','https://www.flightsfrom.com/UIO-LOH'],['Cuenca–Loja en bus · Rome2Rio','https://www.rome2rio.com/s/Cuenca/Loja'],['Planning a trip to Loja · Frommer’s','https://www.frommers.com/destinations/loja/planning-a-trip/']]},
 {id:'cuando-viajar-a-loja',short:'Cuándo ir',title:'Cuándo viajar a Loja: clima, fiestas y festivales',h1:'Cuándo viajar a Loja',description:'El clima de Loja y sus fechas grandes: guayacanes en enero, Virgen de El Cisne en agosto, feria en septiembre y Artes Vivas en noviembre.',
  photo:P('guayacanes-mangahurco'),alt:'Guayacanes florecidos en Mangahurco, Zapotillo',credit:'Guayacanes de Mangahurco, Zapotillo',
  answer:'Para caminar con menos lluvia, elige de junio a septiembre. Para ver la ciudad llena de teatro y música, ven en noviembre.',
  sections:[
   {title:'El clima de la ciudad',items:[
    ['Templado todo el año','Loja está a unos 2.060 metros de altura y su temperatura media ronda los 16 °C. Los días son agradables y las noches, frescas.'],
    ['Cuándo llueve más','Los primeros meses del año suelen ser los más lluviosos, con febrero y marzo a la cabeza. Julio está entre los más secos.'],
    ['El clima cambia con el lugar','En Vilcabamba y Catamayo hace más calor. En el Podocarpus y el Villonaco necesitas abrigo.']]},
   {title:'Calendario de fechas grandes',rows:[
    ['Enero','Florecen los guayacanes en Mangahurco, Zapotillo. Dura pocos días y depende de la lluvia'],
    ['17 al 20 de agosto','Romería de la Virgen de El Cisne hasta Loja'],
    ['8 de septiembre','Día central de la feria de Loja'],
    ['Noviembre','Festival Internacional de Artes Vivas. En 2026 fue del 12 al 22'],
    ['18 de noviembre','Independencia de Loja'],
    ['8 de diciembre','Fundación de Loja']],note:'Las fechas del festival y de la floración cambian cada año. Confírmalas antes de comprar pasajes.'},
   {title:'Qué llevar',items:[
    ['Ropa por capas','Una chompa para la noche y algo ligero para el día.'],
    ['Sol y lluvia','Protector solar y un impermeable, en cualquier mes.'],
    ['Reserva con tiempo','En agosto, septiembre y noviembre llega más gente: busca hospedaje con anticipación.']]}],
  links:[['/#agenda','Agenda de eventos'],['/guias/el-cisne','La romería de El Cisne'],['/hoteles-en-loja','Hoteles en Loja']],places:['guayacanes','podocarpus','villonaco'],
  sources:[['Climatología del valle de Loja · Universidad Estatal de San Diego','https://ponce.sdsu.edu/loja_climatology.html'],['Normales de lluvia, estación La Argelia · Agencia Meteorológica de Japón','https://ds.data.jma.go.jp/gmd/tcc/tcc/products/climate/normal/parts/NrmMonth_e.php?stn=84270'],['Festival de Artes Vivas 2026 · Primicias','https://www.primicias.ec/entretenimiento/cultura/agenda-actividades-festival-internacional-artes-vivas-loja-feriado-noviembre-136925/'],['Floración de los guayacanes 2026 · Primicias','https://www.primicias.ec/entretenimiento/florecimiento-guayacanes-zapotillo-loja-2026-turismo-113978/']]},
 {id:'vilcabamba',short:'Vilcabamba',title:'Vilcabamba: qué hacer y cómo llegar desde Loja',h1:'Vilcabamba desde Loja',description:'Qué hacer en Vilcabamba, el Valle de la Longevidad: caminata al Mandango, parque central y cómo llegar desde Loja en bus o en auto.',
  photo:P('lugar-vilcabamba'),alt:'Iglesia y parque central de Vilcabamba',credit:'Vilcabamba. Fotografía: Burkhard Mücke, CC BY-SA 4.0',
  answer:'Vilcabamba está a unos 40 km al sur de Loja, cerca de una hora por carretera. Puedes ir y volver en el día, aunque quedarte una noche vale la pena.',
  sections:[
   {title:'Cómo llegar desde Loja',items:[
    ['En bus','Salen desde la terminal terrestre de Loja y tardan alrededor de una hora. Pregunta en ventanilla por la próxima salida y por el último regreso.'],
    ['En auto o taxi','Toma la vía Loja–Vilcabamba hacia el sur. En el camino está el desvío a Cajanuma, entrada al Parque Nacional Podocarpus.']]},
   {title:'Qué hacer',items:[
    ['Sentarte en el parque central','Está rodeado de cafés y frente a la iglesia. Es el mejor sitio para bajar el ritmo.'],
    ['Subir al Mandango','La montaña supera los 2.000 metros y la caminata toma entre tres y cuatro horas, ida y vuelta.'],
    ['Pasear a caballo','Desde el pueblo salen paseos y caminatas por el valle. Pregunta por la duración, el precio y el equipo de seguridad antes de contratar.']]},
   {title:'Si vas a subir al Mandango',items:[
    ['Ve con alguien','Hay tramos angostos y expuestos, y ya se han perdido visitantes que subieron sin guía.'],
    ['Sal temprano','Lleva agua, protector solar y calzado firme.'],
    ['No subas con lluvia','Consulta en el pueblo el estado del sendero ese mismo día.']]}],
  links:[['/rutas/escapada-vilcabamba','Ver la ruta de un día'],['/guias/como-llegar-a-loja','Cómo llegar a Loja'],['/hoteles-en-loja','Hospedaje en la provincia']],places:['vilcabamba','mandango','podocarpus'],
  sources:[['Vilcabamba · Wikivoyage','https://en.wikivoyage.org/wiki/Vilcabamba'],['Rescate en el cerro Mandango · Primicias','https://www.primicias.ec/noticias/sociedad/cerro-mandango-loja-alemanas-extraviadas']]},
 {id:'el-cisne',short:'El Cisne',title:'El Cisne, Loja: santuario, romería y cómo visitarlo',h1:'El Cisne y su romería',description:'Visita el santuario de la Virgen de El Cisne: a qué distancia está de Loja, cuándo es la romería, sus etapas y consejos para caminar o ir en familia.',
  photo:P('lugar-catedral-fachada'),alt:'Fachada de la Catedral de Loja',credit:'Catedral de Loja, donde la imagen pasa parte del año. Fotografía: Eccgp turistica, CC BY 3.0',
  answer:'El santuario está a unos 70 km de la ciudad. La romería sale el 17 de agosto y llega a Loja el 20. Desde ese día y hasta el 1 de noviembre, la imagen está en la Catedral de Loja.',
  sections:[
   {title:'Las etapas de la romería',rows:[['17 de agosto','De El Cisne a San Pedro de la Bendita, unos 21 km'],['18 de agosto','De San Pedro de la Bendita a Catamayo, unos 13 km'],['19 de agosto','La imagen permanece en Catamayo'],['20 de agosto','De Catamayo a Loja, unos 37 km']],note:'Distancias publicadas para la romería de 2026. Los horarios y los cierres de vías se anuncian cada año.'},
   {title:'La Churonita',items:[
    ['Una devoción de más de cuatro siglos','La imagen se atribuye al escultor Diego de Robles y es de finales del siglo XVI. La gente la llama «Churonita» por sus rizos.'],
    ['Una romería antigua','Un decreto de Simón Bolívar, de 1829, respaldó la celebración.']]},
   {title:'Visitar el santuario',items:[
    ['El templo','La basílica actual, de estilo neogótico, empezó a construirse en 1934. Es un lugar de culto: guarda silencio durante la misa.'],
    ['El museo','Está en la parte baja de la basílica y reúne ofrendas de los devotos. Dentro no se permite tomar fotos. Confirma el horario antes de ir.'],
    ['Si buscas ver la imagen','Entre el 20 de agosto y el 1 de noviembre está en Loja, no en El Cisne.']]},
   {title:'Si vas a caminar',items:[
    ['Prepárate para el calor','El tramo de Catamayo es cálido. Lleva agua, gorra, protector solar y calzado ya usado.'],
    ['Camina acompañado','Acuerda un punto de encuentro, porque hay mucha gente, y sigue las indicaciones de tránsito.'],
    ['No dejes basura','Lleva una funda y guarda en ella tus desechos.']]}],
  links:[['/canton/catamayo','Conoce Catamayo'],['/guias/cuando-viajar-a-loja','Otras fechas para viajar'],['/hoteles-en-loja','Hoteles en Loja']],places:['catedral','santo-domingo','san-sebastian'],
  sources:[['Origen de la caminata · Primicias','https://primicias.ec/sociedad/origen-caminata-virgen-cisne-loja-76481'],['Ruta y horarios 2026 · Expreso','https://www.expreso.ec/ecuador/romeria-virgen-cisne-2026-conozca-ruta-horarios-cierres-viales-291687.html'],['El museo de la Virgen de El Cisne · El Comercio','https://www.elcomercio.com/actualidad/ecuador/museo-virgen-cisne-guarda-promesas/']]},
 {id:'saraguro',short:'Saraguro',title:'Saraguro: qué hacer y cómo llegar desde Loja',h1:'Saraguro desde Loja',description:'Qué hacer en Saraguro: mercado del domingo, artesanías, comunidades y fiestas del pueblo kichwa, con consejos para llegar desde Loja y visitar con respeto.',
  photo:P('saraguro-sendero-roca'),focus:'12% 50%',alt:'Sendero de madera junto a una gran pared de roca, en Saraguro',credit:'Sendero en Saraguro. Fotografía usada con autorización de Visita Loja',
  answer:'Saraguro está a unos 62 km al norte de Loja, cerca de hora y media en bus. Si puedes elegir, ve un domingo: es el día de mercado.',
  sections:[
   {title:'Cómo llegar',items:[
    ['Desde Loja','Toma en la terminal terrestre un bus hacia Saraguro o Cuenca. El viaje dura alrededor de una hora y media. Pregunta también por el último regreso.'],
    ['Desde Cuenca','Los buses entre Cuenca y Loja pasan por Saraguro. Avisa al conductor que te bajas ahí.']]},
   {title:'Qué hacer',items:[
    ['Ir al mercado del domingo','Llegan familias de las comunidades con sus productos, y verás mucha gente con su vestimenta tradicional.'],
    ['Conocer el parque central','Es el corazón del pueblo, frente a la iglesia de San Pedro.'],
    ['Buscar artesanías','Los collares de mullos y los tejidos de lana se hacen a mano. Compra directamente a quien los elabora.'],
    ['Visitar una comunidad','Ñamarín, Las Lagunas e Ilincho están entre las comunidades conocidas por su turismo comunitario. Reserva antes: no siempre hay quien reciba sin aviso.'],
    ['Caminar al Baño del Inca','Es una zona de cuevas y cascada ligada al antiguo camino inca. Contrata un guía de la comunidad y pregunta por el estado del sendero.']]},
   {title:'Visitar con respeto',items:[
    ['Pide permiso para las fotos','Pregunta siempre antes de fotografiar a una persona o una ceremonia.'],
    ['Las fiestas son de la comunidad','El Inti Raymi, en junio, y el Kapak Raymi, en diciembre, son celebraciones vivas. Participa si te invitan y sigue sus indicaciones.']]},
   {title:'Antes de ir',items:[
    ['Lleva abrigo','Está a unos 2.500 metros de altura. Hace frío de noche y son frecuentes la neblina y la lluvia.'],
    ['Si buscas talleres, pregunta el día','El domingo hay mercado, pero algunos talleres pueden estar cerrados.']]}],
  links:[['/canton/saraguro','Historia, comida y fiestas de Saraguro'],['/guias/cuando-viajar-a-loja','Cuándo viajar a Loja'],['/guias/como-llegar-a-loja','Cómo llegar a Loja']],places:['saraguro'],
  sources:[['Loja–Saraguro en bus · Rome2Rio','https://www.rome2rio.com/s/Loja/Saraguro'],['Turismo cultural en Pakari Tampu · El Comercio','https://www.elcomercio.com/tendencias/intercultural/turismo-cultural-pakari-tampu-loja/'],['Saraguro · Guide du Routard','https://www.routard.com/fr/guide/ameriques/equateur/cordillere-des-andes/saraguro']]},
 {id:'parque-podocarpus',short:'Podocarpus',title:'Parque Podocarpus desde Loja: senderos de Cajanuma',h1:'Parque Nacional Podocarpus',description:'Cómo visitar el Podocarpus desde Loja: acceso por Cajanuma, senderos según tu tiempo, qué llevar y qué confirmar antes de salir.',
  photo:P('lugar-podocarpus'),focus:'50% 30%',alt:'Bromelia en el Parque Nacional Podocarpus',credit:'Bromelia en el Podocarpus. Fotografía: Arabsalam, CC BY-SA 4.0',
  answer:'Desde Loja se entra por Cajanuma, al sur de la ciudad. Con poco tiempo, haz el sendero Oso de Anteojos: son 400 metros. Con una mañana libre, sube a Los Miradores.',
  sections:[
   {title:'Cómo llegar a Cajanuma',items:[
    ['El desvío','Está a unos 13 km al sur de Loja, en la vía a Vilcabamba.'],
    ['Del desvío al refugio','Faltan entre 8 y 9 km de subida por un camino de tierra. Los senderos empiezan arriba, así que conviene ir en auto o taxi.'],
    ['Acuerda el regreso','Si vas en taxi, deja pactados el precio y la hora de recogida. Si bajas de un bus en el desvío, cuenta con unas dos horas de caminata de subida.']]},
   {title:'Elige tu sendero',rows:[
    ['Oso de Anteojos','400 metros en circuito. De 15 a 20 minutos, el más fácil'],
    ['Bosque Nublado','Unos 700 metros, dificultad media'],
    ['Los Miradores','Circuito de unos 5 km. De tres a cuatro horas, exigente'],
    ['Lagunas del Compadre','Ruta de unos 14,5 km, dificultad alta. Necesita coordinación previa con el parque']],note:'Son medidas publicadas por distintas fuentes y pueden variar un poco. El personal del parque te dirá qué senderos están abiertos.'},
   {title:'Qué puedes ver',items:[
    ['Bosque nublado','Árboles cubiertos de musgo, orquídeas y bromelias como la de la foto.'],
    ['Aves','Es uno de los destinos preferidos de los observadores de aves. Empieza temprano y camina en silencio.'],
    ['Un parque muy grande','Protege unas 146.000 hectáreas entre Loja y Zamora Chinchipe. Cajanuma es solo una de sus entradas.']]},
   {title:'Antes de salir',items:[
    ['Confirma el ingreso','Las publicaciones más recientes indican que la entrada es gratuita. Consulta con el parque el horario, el registro y el estado del camino.'],
    ['Vístete para frío y lluvia','Lleva abrigo, impermeable y calzado con buen agarre, aunque en la ciudad haga sol.'],
    ['Lleva agua y comida','No cuentes con comprar arriba. Regresa con tu basura.'],
    ['No camines solo','Sigue el sendero marcado y da la vuelta si se cierra la neblina.']]}],
  links:[['/rutas/bosque-y-atardecer','Del bosque nublado al atardecer'],['/guias/vilcabamba','Seguir a Vilcabamba'],['/guias/cuando-viajar-a-loja','El clima de Loja']],places:['podocarpus','villonaco','vilcabamba'],
  sources:[['Accesos gratuitos al Podocarpus · Radio Boquerón','https://radioboqueronfm.com/parque-nacional-podocarpus-abre-gratis-sus-accesos-en-loja-y-zamora/'],['Podocarpus National Park · Wikitravel','https://wikitravel.org/en/Podocarpus_National_Park'],['Podocarpus trail hike guide · Take Your Backpack','https://www.takeyourbackpack.com/backpacking-in-ecuador/hike-podocarpus-national-park-trail/']]},
 {id:'loja-con-ninos',short:'Con niños',title:'Loja con niños: parques, animales y planes en familia',h1:'Loja con niños',description:'Planes para ir con niños en Loja: el parque Jipiro, el zoológico, La Tebaida y paseos cortos de naturaleza, con horarios, precios y consejos.',
  photo:P('jipiro-pagoda-laguna'),focus:'92% 60%',alt:'Laguna del parque Jipiro con su pagoda y un bote en forma de cisne',credit:'Parque Jipiro, Loja. Fotografía: Geovanny Muñoz',
  answer:'Si solo tienes una mañana, combina el zoológico con el parque Jipiro: los dos están en el norte de la ciudad.',
  sections:[
   {title:'Los tres planes más fáciles',items:[
    ['Parque Jipiro','Tiene laguna, pagoda, juegos y una réplica de la Catedral de San Basilio con toboganes. Entrar a las áreas públicas es gratis; los botes y otras actividades pueden costar.'],
    ['Zoológico Orillas del Zamora','Cuida a más de treinta especies. Muchos de sus animales fueron rescatados o donados.'],
    ['Parque La Tebaida','En el sur de la ciudad, junto al río, con laguna y espacio para correr o hacer un pícnic.']]},
   {title:'Zoológico: horario y precios',rows:[
    ['Horario','De lunes a domingo y feriados, de 8:30 a 17:00'],
    ['Adultos','2 dólares'],
    ['Niños de 3 a 12 años','1 dólar'],
    ['Tercera edad y personas con discapacidad','1 dólar']],note:'Datos publicados por el Municipio de Loja y consultados en diciembre de 2026. Confírmalos antes de ir.'},
   {title:'Un poco más lejos',items:[
    ['Una caminata corta en el Podocarpus','El sendero Oso de Anteojos, en Cajanuma, mide 400 metros y toma unos 20 minutos. Lleva abrigo e impermeable.'],
    ['Una tarde en Vilcabamba','Está a una hora, con clima más cálido y un parque central tranquilo.']]},
   {title:'Para que salga bien',items:[
    ['Ve por la mañana','Los primeros meses del año son los más lluviosos. Ten un plan bajo techo por si acaso.'],
    ['Lleva ropa de cambio','En Loja puede hacer sol y llover el mismo día.'],
    ['Cuidado junto al agua','Jipiro y La Tebaida tienen laguna: no pierdas de vista a los más pequeños.'],
    ['No alimentes a los animales','Puede hacerles daño, tanto en el zoológico como en los parques.']]}],
  links:[['/rutas/loja-en-familia','Ver la ruta en familia'],['/guias/parque-podocarpus','Visitar el Podocarpus'],['/restaurantes-en-loja','Restaurantes en Loja']],places:['loc_parque-recreacional-jipiro_1798270217162','zoologico','tebaida'],
  sources:[['Centro de Conservación de Fauna Silvestre · Municipio de Loja','https://www.loja.gob.ec/contenido/centro-de-conservacion-de-fauna-silvestre-orillas-del-zamora'],['Zoológico Orillas del Zamora conserva 30 especies · Radio Boquerón','https://radioboqueronfm.com/zoologico-orillas-del-zamora-conserva-30-especies/']]}
];
const image=(src,alt,sizes,first,focus)=>`<img src="${esc(src)}"${focus?` style="object-position:${focus}"`:''}${photos.attrs(src,sizes)} alt="${esc(alt)}" ${first?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const LABELS={
 es:{code:'es',locale:'es-EC',base:'/guias',routes:'/rutas',other:'English',skip:'Ir al contenido',homeAria:'VisitaLoja.com, inicio',home:'Inicio',name:'Guías',all:'Todas las guías',crumbs:'Ruta de navegación',footer:'Hecho en Loja, con mucho talento.',credits:'Créditos de las fotos',index:'Guías para viajar a Loja',indexTitle:'Guías para viajar a Loja, Ecuador',indexLead:'Respuestas cortas para organizar tu viaje.',indexText:'Guías cortas para organizar tu viaje a Loja: qué comer, cómo llegar, cuándo venir, planes con niños, Vilcabamba, Saraguro, el Podocarpus y El Cisne.',next:'Sigue planificando',place:'Lugar de esta guía',places:'Lugares de esta guía',updated:'Actualizado el',date:'28 de diciembre de 2026',sources:'Fuentes',confirm:'Confirma horarios y precios antes de viajar.',more:'Más guías'},
 en:{code:'en',locale:'en-US',base:'/en/guides',routes:'/en/routes',other:'Español',skip:'Skip to content',homeAria:'VisitaLoja.com, home',home:'Home',name:'Guides',all:'All guides',crumbs:'Breadcrumb',footer:'Made in Loja, with plenty of talent.',credits:'Photo credits',index:'Travel guides to Loja',indexTitle:'Travel guides to Loja, Ecuador',indexLead:'Short answers to plan your trip.',indexText:'Short guides to plan your trip to Loja, Ecuador: what to eat, how to get there, when to visit, family plans, Vilcabamba, Saraguro, Podocarpus and El Cisne.',next:'Keep planning',place:'Place in this guide',places:'Places in this guide',updated:'Updated on',date:'December 28, 2026',sources:'Sources (in Spanish and English)',confirm:'Confirm opening hours and prices before you travel.',more:'More guides'}
};
const labels=lang=>LABELS[lang==='en'?'en':'es'];
const pathOf=(id,L)=>L.base+'/'+(L.code==='en'?ENGLISH[id].slug:id);
// Los enlaces se escriben una vez en español; aquí pasan a su página en inglés si existe.
function translate(href){
 const [,kind,id]=href.match(/^\/(guias|rutas)\/(.+)$/)||[];
 if(kind==='guias')return pathOf(id,LABELS.en);if(kind==='rutas')return LABELS.en.routes+'/'+id;
 return categories.GUIDES[href.slice(1)]?categories.path(href.slice(1)):href;
}
const localize=(guide,L)=>L.code==='es'?guide:{...guide,...ENGLISH[guide.id],links:guide.links.map(([href],i)=>[translate(href),ENGLISH[guide.id].links[i]])};
const card=(guide,L)=>`<a class="route-card" href="${pathOf(guide.id,L)}">${image(guide.photo,'','(max-width:699px) 170px, 610px',false,guide.focus)}<div class="route-copy"><h2>${esc(guide.h1)}</h2><p>${esc(guide.answer)}</p></div></a>`;
function shell({title,description,id,cover,schema,body,L}){
 const at=lang=>id?pathOf(id,lang):lang.base,url=BASE+at(L),other=L.code==='en'?LABELS.es:LABELS.en;
 return `<!doctype html><html lang="${L.code}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#082d51"><meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(title)} | VisitaLoja.com</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}"><link rel="alternate" hreflang="es" href="${BASE+at(LABELS.es)}"><link rel="alternate" hreflang="en" href="${BASE+at(LABELS.en)}"><link rel="alternate" hreflang="x-default" href="${BASE+at(LABELS.es)}">${languageScript(L)}<link rel="icon" href="/visita-loja-icon-512.png"><meta property="og:type" content="article"><meta property="og:site_name" content="VisitaLoja.com"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">${require('./share-image.cjs').tags(cover)}<meta name="twitter:card" content="summary_large_image"><style>${css}</style><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head><body class="routes-page"><a class="skip-link" href="#contenido">${L.skip}</a><header class="site-header"><div class="wrap header-inner"><a href="/" class="brand" aria-label="${L.homeAria}"><img src="/assets/brand/visitaloja-official-160.webp" alt="VisitaLoja.com" width="66" height="66"><span>VISITA LOJA<small>LOJA · ECUADOR</small></span></a><nav class="routes-nav"><a href="${at(other)}" hreflang="${other.code}" lang="${other.code}" onclick="try{localStorage.setItem('cyc_lang','${other.code}')}catch(_){}">${L.other}</a><a href="/" class="routes-home">${L.home}</a></nav></div></header><main id="contenido" class="wrap">${body}</main><footer><div class="wrap footer-inner"><a href="/" class="footer-brand">VisitaLoja.com</a><p>${L.footer}</p><a href="/creditos-fotos.html">${L.credits}</a></div></footer><script src="/js/offline-copies.js?v=1" defer></script></body></html>`;
}
const crumbs=names=>({'@type':'BreadcrumbList',itemListElement:names.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item:BASE+item}))});
function index(lang){
 const L=labels(lang),list=GUIDES.map(g=>localize(g,L));
 return shell({L,title:L.indexTitle,description:L.indexText,cover:GUIDES[1].photo,schema:{'@context':'https://schema.org','@graph':[{'@type':'CollectionPage',name:L.indexTitle,description:L.indexText,url:BASE+L.base,inLanguage:L.locale,mainEntity:{'@type':'ItemList',itemListElement:list.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.h1,url:BASE+pathOf(g.id,L)}))}},crumbs([['VisitaLoja.com','/'],[L.name,L.base]])]},
  body:`<div class="routes-heading"><h1>${L.index}</h1><p>${L.indexLead}</p></div><div class="routes-grid">${list.map(g=>card(g,L)).join('')}</div>`});
}
function section(part){
 const body=part.rows?`<table class="guide-table"><tbody>${part.rows.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>${part.note?`<p class="guide-note">${esc(part.note)}</p>`:''}`:`<dl class="guide-items">${part.items.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
 return `<section class="guide-section" aria-labelledby="${slug(part.title)}"><h2 id="${slug(part.title)}">${esc(part.title)}</h2>${body}</section>`;
}
const note=(place,L)=>L.code==='en'?place.dishEn:place.dish;
function detail(id,places=[],lang){
 const L=labels(lang),source=GUIDES.find(g=>g.id===id);if(!source)return null;const guide=localize(source,L);
 const near=guide.places.map(key=>places.find(p=>p.id===(key.startsWith('loc_')?key:'loc_turismo-'+key))).filter(Boolean),path=pathOf(id,L);
 return shell({L,id,title:guide.title,description:guide.description,cover:guide.photo,schema:{'@context':'https://schema.org','@graph':[{'@type':'Article',headline:guide.title,description:guide.description,image:BASE+guide.photo,url:BASE+path,mainEntityOfPage:BASE+path,inLanguage:L.locale,datePublished:UPDATED,dateModified:UPDATED,author:{'@type':'Organization',name:'VisitaLoja.com',url:BASE+'/'},publisher:{'@type':'Organization',name:'VisitaLoja.com',url:BASE+'/'},isBasedOn:guide.sources.map(s=>s[1])},crumbs([['VisitaLoja.com','/'],[L.name,L.base],[guide.h1,path]])]},
  body:`<nav class="route-crumbs" aria-label="${L.crumbs}"><a href="${L.base}">← ${L.all}</a></nav><div class="route-hero">${image(guide.photo,guide.alt,'100vw',true,guide.focus)}<div class="route-copy"><h1>${esc(guide.h1)}</h1><p>${esc(guide.answer)}</p></div></div><p class="guide-credit">${esc(guide.credit)}</p><div class="guide-layout"><div>${guide.sections.map(section).join('')}</div><aside><nav class="route-food" aria-labelledby="sigue"><h2 id="sigue">${L.next}</h2>${guide.links.map(([href,label])=>`<a href="${href}"><b>${esc(label)}</b></a>`).join('')}</nav>${near.length?`<nav class="route-food" aria-labelledby="lugares"><h2 id="lugares">${near.length>1?L.places:L.place}</h2>${near.map(p=>`<a href="/parada/${encodeURIComponent(slug(p.slug||p.title||p.id))}"><b>${esc(L.code==='en'&&p.titleEn||p.title)}</b>${note(p,L)?`<span>${esc(note(p,L))}</span>`:''}</a>`).join('')}</nav>`:''}</aside></div><p class="guide-sources">${L.updated} <time datetime="${UPDATED}">${L.date}</time>. ${L.sources}: ${guide.sources.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`).join('; ')}. ${L.confirm}</p><section class="route-more"><h2>${L.more}</h2><div class="routes-grid">${GUIDES.filter(g=>g.id!==id).map(g=>card(localize(g,L),L)).join('')}</div></section>`});
}
// La dirección en inglés tiene su propio nombre; devuelve el identificador en español.
const idOf=(asked,lang)=>(lang==='en'?GUIDES.find(g=>ENGLISH[g.id].slug===asked):GUIDES.find(g=>g.id===asked))?.id||'';
module.exports={GUIDES,ENGLISH,LABELS,pathOf,idOf,index,detail};
