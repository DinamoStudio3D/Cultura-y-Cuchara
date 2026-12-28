/* Historias de Loja preparadas para revisar y publicar desde el panel. Nunca cambia ni borra una historia existente. */
(function (root) {
  'use strict';
  const photo = name => '/assets/photos/' + name + '.webp';
  const stories = [
    {
      id: 'historia-virgen-del-cisne', category: 'tradicion', era: '1829', cover: photo('lugar-catedral-fachada'),
      source: 'El Mercurio, Primicias y UTPL. Foto de la Catedral de Loja: Eccgp turistica, CC BY 3.0',
      relatedPlaceIds: ['loc_turismo-catedral', 'loc_turismo-puerta'],
      title: 'La Churonita: la caminata que une a Loja', titleEn: 'La Churonita: the walk that brings Loja together',
      intro: 'Cada agosto, miles de personas acompañan a pie a la Virgen de El Cisne hasta la Catedral de Loja.',
      introEn: 'Every August, thousands of people walk with the Virgin of El Cisne all the way to Loja Cathedral.',
      body: 'La devoción nació a finales del siglo XVI en la parroquia El Cisne. La imagen se atribuye al escultor Diego de Robles, quien la talló a pedido de los habitantes del lugar. Con cariño, la gente la llama «La Churonita».\n\nEn 1829, después de las guerras de Independencia, Simón Bolívar decretó que la imagen viajara cada año a Loja y que la ciudad celebrara una feria para reanimar su economía.\n\nLa tradición sigue viva. El 17 de agosto la imagen sale de su santuario y pasa por San Pedro de la Bendita y Catamayo. Son más de 70 kilómetros en total. El 20 de agosto entra a Loja y se queda en la Catedral hasta comienzos de noviembre, cuando regresa a El Cisne.\n\nSi quieres vivirla, revisa antes el cronograma oficial de ese año: los horarios y los cierres de vías pueden cambiar.',
      bodyEn: 'The devotion began in the late 16th century in the parish of El Cisne. The image is attributed to the sculptor Diego de Robles, who carved it at the request of the local people. They lovingly call her “La Churonita”.\n\nIn 1829, after the wars of Independence, Simón Bolívar decreed that the image should travel to Loja every year and that the city should hold a fair to revive its economy.\n\nThe tradition is still alive. On August 17 the image leaves its sanctuary and passes through San Pedro de la Bendita and Catamayo. The whole route is more than 70 kilometers long. On August 20 it enters Loja, and it stays in the Cathedral until early November, when it returns to El Cisne.\n\nIf you want to experience it, check that year’s official schedule first: times and road closures can change.'
    },
    {
      id: 'historia-luz-electrica', category: 'historia', era: '1899', cover: photo('sol-eolicas'),
      source: 'Banco Interamericano de Desarrollo y archivo histórico del IEEE (ETHW). Foto del Villonaco: Geovanny Muñoz',
      relatedPlaceIds: ['loc_turismo-villonaco'],
      title: 'La noche en que Loja se encendió', titleEn: 'The night Loja lit up',
      intro: 'El 1 de abril de 1899, Loja vio sus calles iluminadas con electricidad. Es reconocida como pionera en el Ecuador.',
      introEn: 'On April 1, 1899, Loja saw its streets lit by electricity. It is recognized as a pioneer in Ecuador.',
      body: 'A finales del siglo XIX, un grupo de lojanos decidió traer la luz eléctrica a su ciudad. El 23 de abril de 1897 formaron la Sociedad Luz Eléctrica, con Ramón Eguiguren como gerente y el ingeniero francés Alberto Rhor como asesor técnico.\n\nLa energía salió del agua: las máquinas se instalaron junto a una caída del río Malacatos.\n\nEl 1 de abril de 1899 empezó el alumbrado eléctrico y la ciudad se vio iluminada de noche por primera vez.\n\nMás de un siglo después, Loja sigue produciendo energía con la naturaleza. Desde la ciudad se ven los aerogeneradores del cerro Villonaco, que ahora trabajan con el viento.',
      bodyEn: 'In the late 19th century, a group of people from Loja decided to bring electric light to their city. On April 23, 1897 they formed the Electric Light Society, with Ramón Eguiguren as manager and the French engineer Alberto Rhor as technical adviser.\n\nThe power came from water: the machines were installed next to a waterfall on the Malacatos River.\n\nOn April 1, 1899 the electric lighting began, and the city was lit at night for the first time.\n\nMore than a century later, Loja still produces energy from nature. From the city you can see the wind turbines on Villonaco hill, which now work with the wind.'
    },
    {
      id: 'historia-cascarilla', category: 'naturaleza', era: '1737', cover: photo('lugar-podocarpus'),
      source: 'CDC, Universidad Central del Ecuador y NYBG. Foto del Podocarpus: Arabsalam, CC BY-SA 4.0',
      relatedPlaceIds: ['loc_turismo-podocarpus'],
      title: 'La cascarilla: el árbol lojano que cruzó el mundo', titleEn: 'Cascarilla: the Loja tree that crossed the world',
      intro: 'De la corteza de un árbol de estas montañas salió uno de los remedios más buscados contra la malaria.',
      introEn: 'The bark of a tree from these mountains became one of the most sought-after remedies for malaria.',
      body: 'La cascarilla, o quina, crece en las montañas de Loja. Su corteza se usó durante siglos contra las fiebres de la malaria.\n\nCuenta la tradición que en Malacatos, en el siglo XVII, el cacique Pedro Leiva curó con ella a un misionero jesuita. También se cuenta que sanó a la condesa de Chinchón, en Lima. Los historiadores ponen en duda esa parte, pero el nombre se quedó: la ciencia llama Cinchona a este grupo de árboles.\n\nEn 1737, el científico francés Charles Marie de La Condamine llegó a Loja para estudiarla y observó los árboles de Cajanuma. Publicó su descripción en 1738.\n\nLa gran demanda tuvo un costo: la tala sin control redujo los bosques de cascarilla. Hoy, Cajanuma es una de las entradas al Parque Nacional Podocarpus. Si lo visitas, no arranques plantas ni corteza.',
      bodyEn: 'Cascarilla, also called quina, grows in the mountains of Loja. Its bark was used for centuries against malaria fevers.\n\nTradition says that in Malacatos, in the 17th century, the chief Pedro Leiva used it to cure a Jesuit missionary. It is also said to have cured the Countess of Chinchón in Lima. Historians question that part, but the name stayed: science calls this group of trees Cinchona.\n\nIn 1737, the French scientist Charles Marie de La Condamine came to Loja to study it and observed the trees of Cajanuma. He published his description in 1738.\n\nThe great demand had a cost: uncontrolled logging reduced the cascarilla forests. Today, Cajanuma is one of the entrances to Podocarpus National Park. If you visit, please don’t take plants or bark.'
    },
    {
      id: 'historia-capital-musical', category: 'personaje', era: '1876', cover: photo('loja-centro'),
      source: 'Universidad Nacional de Loja y El Universo. Foto de la calle 10 de Agosto: Jaimalalatete, CC BY-SA 4.0',
      relatedPlaceIds: ['loc_turismo-museo-musica', 'loc_turismo-san-sebastian'],
      title: 'Por qué a Loja la llaman Capital Musical', titleEn: 'Why Loja is called the Musical Capital',
      intro: 'Compositores, coros y un conservatorio formaron la ciudad que muchos llaman Capital Musical del Ecuador.',
      introEn: 'Composers, choirs and a conservatory shaped the city many call the Musical Capital of Ecuador.',
      body: 'En Loja la música se aprende en casa. Muchas familias tienen a alguien que toca, canta o compone.\n\nUno de los nombres más queridos es Salvador Bustamante Celi, nacido en Loja el 1 de marzo de 1876 e hijo del compositor Teodosio Bustamante. El conservatorio de la ciudad lleva su nombre. Otro es Segundo Cueva Celi, también compositor lojano.\n\nPor esa tradición, la ciudad se ganó con el tiempo el apodo de Capital Musical del Ecuador.\n\nPara conocerla de cerca, visita el Museo de la Música, que guarda obras y recuerdos de compositores lojanos. Confirma el horario antes de ir.',
      bodyEn: 'In Loja, music is learned at home. Many families have someone who plays, sings or composes.\n\nOne of the best-loved names is Salvador Bustamante Celi, born in Loja on March 1, 1876, the son of composer Teodosio Bustamante. The city’s conservatory is named after him. Another is Segundo Cueva Celi, also a composer from Loja.\n\nThanks to that tradition, the city earned its nickname over time: the Musical Capital of Ecuador.\n\nTo see it up close, visit the Museum of Music, which keeps works and mementos of Loja’s composers. Check the opening hours before you go.'
    },
    {
      id: 'historia-fundacion', category: 'historia', era: '1548', cover: photo('loja-puerta'),
      source: 'El Universo y El Telégrafo. Foto de la Puerta de la Ciudad: The lifted lorax, dominio público',
      relatedPlaceIds: ['loc_turismo-puerta', 'loc_turismo-san-sebastian'],
      title: 'La ciudad que se fundó dos veces', titleEn: 'The city that was founded twice',
      intro: 'Antes de estar entre sus dos ríos, Loja tuvo un primer intento en otro valle.',
      introEn: 'Before settling between its two rivers, Loja had a first attempt in another valley.',
      body: 'La primera fundación fue en 1546 y se llamó La Zarza. Varias fuentes la ubican en el valle de Garrochamba, en la zona de Catamayo, aunque el sitio exacto se discute hasta hoy. El lugar era caluroso y poco sano, y no prosperó.\n\nEl 8 de diciembre de 1548, el capitán español Alonso de Mercadillo fundó la ciudad definitiva en el valle de Cuxibamba. Le dio el nombre de su ciudad natal: Loja, en Granada, España.\n\nAhí sigue, entre los ríos Zamora y Malacatos. Por eso cada 8 de diciembre la ciudad celebra su fundación.\n\nPara empezar a recorrer su historia, camina desde la Puerta de la Ciudad hacia el centro.',
      bodyEn: 'The first founding was in 1546, and it was called La Zarza. Several sources place it in the Garrochamba valley, in the Catamayo area, although the exact site is still debated. The place was hot and unhealthy, and it didn’t prosper.\n\nOn December 8, 1548, the Spanish captain Alonso de Mercadillo founded the definitive city in the Cuxibamba valley. He gave it the name of his hometown: Loja, in Granada, Spain.\n\nIt is still there, between the Zamora and Malacatos rivers. That is why the city celebrates its founding every December 8.\n\nTo start exploring its history, walk from the City Gate toward the center.'
    },
    {
      id: 'historia-sabores', category: 'gastronomia', era: '', cover: photo('repe-lojano'),
      source: 'Teleamazonas, El Telégrafo y Atlas Obscura. Foto del repe: Kevinmero, CC BY-SA 4.0',
      relatedPlaceIds: [],
      title: 'Repe, cecina y horchata: Loja en la mesa', titleEn: 'Repe, cecina and horchata: Loja at the table',
      intro: 'Tres sabores para entender la cocina lojana, desde la sopa de guineo verde hasta la infusión de hierbas.',
      introEn: 'Three flavors to understand Loja’s cooking, from green banana soup to herbal tea.',
      body: 'El repe es una sopa espesa de guineo verde con leche y quesillo, y lleva culantro. Es sencilla, llena y sabe a casa.\n\nLa cecina es carne de cerdo curada y asada. Se sirve con yuca y curtido, y es uno de los platos más pedidos de la región.\n\nLa horchata lojana no se parece a la de arroz de otros países. Es una infusión de muchas hierbas y flores, de color rojizo. Se toma caliente o fría, y cada familia tiene su mezcla.\n\nCuando visites Loja, pregunta en los mercados y en las huecas de barrio: ahí la receta suele venir de los abuelos.',
      bodyEn: 'Repe is a thick green banana soup with milk and fresh cheese, finished with coriander. It is simple, filling and tastes like home.\n\nCecina is cured, grilled pork. It is served with cassava and pickled onion, and it is one of the most popular dishes in the region.\n\nHorchata from Loja is nothing like the rice drink of other countries. It is a reddish infusion of many herbs and flowers. People drink it hot or cold, and every family has its own blend.\n\nWhen you visit Loja, ask in the markets and the small neighborhood eateries: the recipe there often comes from the grandparents.'
    }
  ];
  const record = story => ({ status: 'published', publishAt: '', gallery: [], audioUrl: '', audioUrlEn: '', videoUrl: '', lat: null, lng: null, ...story, relatedPlaceIds: [...story.relatedPlaceIds] });
  const pending = current => stories.filter(story => !current.some(item => item.id === story.id));
  const api = { stories, record, pending };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.VisitaLojaPreparedStories = api;

  let busy = false, notice = '';
  function render(current, publish) {
    const list = document.getElementById('storiesList');
    if (!list) return;
    const left = pending(current);
    let host = document.getElementById('preparedStories');
    if (!host) {
      host = document.createElement('section');
      host.id = 'preparedStories';
      host.setAttribute('aria-labelledby', 'preparedStoriesTitle');
      document.querySelector('.admin-story-directory').before(host);
    }
    host.hidden = !left.length && !notice;
    host.replaceChildren();
    const add = (parent, tag, text, name) => { const node = document.createElement(tag); if (text) node.textContent = text; if (name) node.className = name; parent.append(node); return node; };
    if (left.length) {
      add(host, 'h3', left.length === 1 ? '1 historia lista para publicar' : left.length + ' historias listas para publicar').id = 'preparedStoriesTitle';
      add(host, 'p', 'Están en español e inglés. Toca cada una para leerla. Después de publicarlas puedes editarlas u ocultarlas aquí abajo.');
      for (const story of left) {
        const box = add(host, 'details');
        add(box, 'summary', story.title);
        const image = add(box, 'img');
        image.src = story.cover; image.alt = ''; image.loading = 'lazy';
        add(box, 'p', story.body, 'prepared-story-body');
        add(box, 'small', 'Fuentes: ' + story.source);
      }
      const button = add(host, 'button', busy ? 'Publicando…' : left.length === 1 ? 'Publicar la historia' : 'Publicar las ' + left.length + ' historias');
      button.type = 'button';
      button.id = 'publishPreparedStories';
      button.disabled = busy;
      button.onclick = async () => {
        if (busy || !confirm('¿Publicar ' + (left.length === 1 ? 'esta historia' : 'estas ' + left.length + ' historias') + ' en la web?')) return;
        busy = true; notice = ''; render(current, publish);
        try { await publish(left.map(record)); notice = 'Historias publicadas.'; }
        catch (_) { notice = 'No se pudieron publicar. Revisa tu conexión y vuelve a intentarlo.'; }
        busy = false; publish.refresh();
      };
    } else add(host, 'h3', 'Historias preparadas').id = 'preparedStoriesTitle';
    const status = add(host, 'p', notice, 'prepared-story-notice');
    status.setAttribute('role', 'status');
  }
  api.render = render;
})(typeof window === 'object' ? window : globalThis);
