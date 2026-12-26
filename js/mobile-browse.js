(() => {
    'use strict';
    const main = document.getElementById('main-content');
    if (!main || document.documentElement.classList.contains('fiavl-program-page')) return;
    const media = matchMedia('(max-width: 767px)');
    const homeIds = new Set(['inicio', 'mobileExploreHub', 'registeredBrands', 'banco-de-loja-destacado', 'homeBrandsOverview']);
    let current = 'inicio';
    const roots = () => [
        ...main.querySelectorAll(':scope > section, :scope > #homeBrandsOverview, :scope > #latestVideoBanner'),
        ...document.querySelectorAll('body > #loja-en-imagenes, body > #loja-en-video')
    ];
    const hub = document.createElement('section');
    hub.id = 'mobileExploreHub';
    hub.className = 'vl-mobile-hub';
    hub.setAttribute('aria-labelledby', 'mobileExploreTitle');
    hub.innerHTML = "<div class=\"vl-mobile-hub-heading\"><div><p class=\"vl-mobile-eyebrow\">Loja, Ecuador</p><h2 id=\"mobileExploreTitle\">¿Qué se te antoja hoy?</h2></div><a href=\"#mapa\" class=\"vl-mobile-map-link\"><i class=\"fa-solid fa-map-location-dot\" aria-hidden=\"true\"></i> Ver mapa</a></div>\n<nav class=\"vl-mobile-intents\" aria-label=\"Elige qué descubrir\">\n<a href=\"#establecimientos\" data-mobile-category=\"food\"><i class=\"fa-solid fa-utensils\" aria-hidden=\"true\"></i><span>Comer</span></a>\n<a href=\"#establecimientos\" data-mobile-category=\"hotel\"><i class=\"fa-solid fa-bed\" aria-hidden=\"true\"></i><span>Hospedarse</span></a>\n<a href=\"#establecimientos\" data-mobile-category=\"turismo\"><i class=\"fa-solid fa-compass\" aria-hidden=\"true\"></i><span>Visitar</span></a>\n</nav>\n<div class=\"vl-mobile-stories\">\n<a href=\"#loja-en-imagenes\"><img src=\"assets/photos/responsive/jipiro-laguna-640.webp\" alt=\"Laguna del parque Jipiro\" loading=\"lazy\" decoding=\"async\"><span><strong>Loja en imágenes</strong><small>Lugares que dan ganas de ir</small></span><i class=\"fa-solid fa-arrow-up-right-from-square\" aria-hidden=\"true\"></i></a>\n<a href=\"#loja-en-video\"><img src=\"assets/photos/responsive/centro-loja-torre-reloj-640.webp\" alt=\"Centro histórico de Loja\" loading=\"lazy\" decoding=\"async\"><span><strong>Historias en video</strong><small>Mira lo que te espera</small></span><i class=\"fa-solid fa-circle-play\" aria-hidden=\"true\"></i></a>\n</div>\n<a class=\"vl-mobile-passport-link\" href=\"#pasaporte\"><i class=\"fa-solid fa-stamp\" aria-hidden=\"true\"></i><span><small>Cada visita cuenta</small><strong>Tu pasaporte de Loja</strong><span>Consulta tus sellos y recompensas</span></span><span aria-hidden=\"true\">→</span></a>\n<div class=\"vl-mobile-secondary-links\"><a href=\"#agenda\"><i class=\"fa-regular fa-calendar\" aria-hidden=\"true\"></i> Agenda de eventos</a><a href=\"#misiones\"><i class=\"fa-solid fa-compass\" aria-hidden=\"true\"></i> Misiones de Chabaquito</a></div>\n<details><summary>Más experiencias <span aria-hidden=\"true\">＋</span></summary><div class=\"vl-mobile-more\"><button type=\"button\" data-mobile-route>Planificar una ruta</button><button type=\"button\" data-mobile-guide>Hablar con Chabaquito</button><a href=\"#emprendedores\">Emprendedores</a><a href=\"#postales\">Crear una postal</a><a href=\"#loja-tiempo\">Loja en el tiempo</a><a href=\"#podcast\">Podcast</a><a href=\"#especias\">Sabores y tradiciones</a><a href=\"#fiavl\">Festival FIAVL</a><a href=\"cantones.html\">Cantones de Loja</a><a href=\"tienda.html\">Tienda</a></div></details>";
    const business = document.createElement('a');
    business.href = 'planes.html';
    business.className = 'vl-mobile-business';
    business.innerHTML = '<span class="vl-mobile-business-icon" aria-hidden="true"><i class="fa-solid fa-store"></i></span><span><small>PARA NEGOCIOS</small><strong>Haz que más personas te descubran</strong><span>Conoce los planes de VisitaLoja</span></span><b aria-hidden="true">→</b>';
    hub.querySelector('details').before(business);
    const more = hub.querySelector('.vl-mobile-more');
    const extraLinks = new Map();
    function syncExtraLinks() {
        const entries = [
            ['promociones', 'Promociones vigentes'],
            ['historias', 'Historias de Loja'],
            ['tendencia', 'En tendencia'],
            ['dia-turismo', null],
            ['festival-live', null],
            ['patrocinadores', 'Alianzas de VisitaLoja'],
            ...Array.from(main.querySelectorAll('[data-custom-campaign-id]'), section => [section.id, null])
        ];
        const available = new Set();
        for (const [id, label] of entries) {
            const section = document.getElementById(id);
            // Ignore the mobile navigation's own hiding attribute: inactive content
            // is controlled by the original publisher through hidden or .hidden.
            if (!section || section.hidden || section.classList.contains('hidden') || section.getAttribute('aria-hidden') === 'true') continue;
            const title = label || section.querySelector('h2,h3')?.textContent?.trim();
            if (!title) continue;
            available.add(id);
            let link = extraLinks.get(id);
            if (!link) {
                link = document.createElement('a');
                link.href = '#' + id;
                link.dataset.mobilePublishedLink = id;
                more.append(link);
                extraLinks.set(id, link);
            }
            if (link.textContent !== title) link.textContent = title;
        }
        for (const [id, link] of extraLinks) if (!available.has(id)) {
            link.remove();
            extraLinks.delete(id);
        }
    }
    const menuMore = document.querySelector('#mobileMenu .vl29-mobile-section:last-of-type .vl29-mobile-items');
    if (menuMore && !menuMore.querySelector('a[href="planes.html"]')) {
        const link = document.createElement('a');
        link.href = 'planes.html';
        link.textContent = 'Planes para mi negocio';
        menuMore.prepend(link);
    }
    hub.querySelectorAll('[data-mobile-category]').forEach(link => {
        link.addEventListener('click', () => window.openCategoryList?.(link.dataset.mobileCategory));
    });
    hub.querySelector('[data-mobile-route]').addEventListener('click', () => window.openSmartRoutePlanner?.());
    hub.querySelector('[data-mobile-guide]').addEventListener('click', () => window.ChabaquitoGuide?.open());
    const videoLink = hub.querySelector('a[href="#loja-en-video"]');
    const videoGallery = document.getElementById('loja-en-video');
    videoLink.hidden = !videoGallery || videoGallery.hidden;
    if (videoGallery) new MutationObserver(() => {
        videoLink.hidden = videoGallery.hidden;
    }).observe(videoGallery, { attributes: true, attributeFilter: ['hidden'] });
    document.getElementById('inicio')?.after(hub);
    const bar = document.createElement('nav');
    bar.className = 'vl-mobile-bottom';
    bar.setAttribute('aria-label', 'Navegación móvil');
    bar.innerHTML = [
        ['inicio', 'fa-house', 'Inicio'],
        ['categorias', 'fa-compass', 'Paradas'],
        ['mapa', 'fa-map-location-dot', 'Mapa']
    ].map(([id, icon, label]) => '<a href="#' + id + '"><i class="fa-solid ' + icon + '" aria-hidden="true"></i><span>' + label + '</span></a>').join('') +
        '<button type="button" aria-haspopup="dialog" aria-controls="accountModal"><i class="fa-solid fa-circle-user" aria-hidden="true"></i><span>Mi cuenta</span></button>';
    bar.querySelector('button').addEventListener('click', () => {
        // Keep the real mobile opener focused so closing the dialog returns here.
        if (typeof window.openAccountModal === 'function') window.openAccountModal();
        else document.getElementById('accountNavButton')?.click();
    });
    document.body.append(bar);
    const back = document.createElement('div');
    back.className = 'vl-mobile-section-back';
    back.innerHTML = '<a href="#inicio"><span aria-hidden="true">‹</span> Volver al inicio</a><span></span>';
    main.prepend(back);
    // La invitación vive en esta franja para no tapar el contenido; el título sigue siendo el último hijo.
    const invite = document.getElementById('accountFloatingInvite');
    if (invite) back.lastElementChild.before(invite);
    const controls = document.querySelector('#establecimientos .discovery-controls');
    let filters;
    if (controls) {
        filters = document.createElement('details');
        filters.className = 'vl-mobile-search-filters';
        filters.innerHTML = '<summary>Cantón y horario <span aria-hidden="true">⌄</span></summary>';
        controls.before(filters);
        filters.append(controls);
        filters.open = !media.matches;
    }
    function syncTyping() {
        const field = document.activeElement;
        const editing = field && (
            field.tagName === 'TEXTAREA' ||
            field.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit', 'range', 'file', 'color'].includes(field.type)
        );
        document.documentElement.classList.toggle('vl-mobile-typing', Boolean(media.matches && editing));
    }
    document.addEventListener('focusin', syncTyping);
    document.addEventListener('focusout', () => requestAnimationFrame(syncTyping));

    const mobileCopy = {
        '¿Qué se te antoja hoy?':'What are you in the mood for?', 'Ver mapa':'View map',
        'Comer':'Eat', 'Hospedarse':'Stay', 'Visitar':'Visit',
        'Loja en imágenes':'Loja in pictures', 'Lugares que dan ganas de ir':'Places worth heading out for',
        'Historias en video':'Video stories', 'Mira lo que te espera':'See what awaits you',
        'Cada visita cuenta':'Every visit counts', 'Tu pasaporte de Loja':'Your Loja passport',
        'Consulta tus sellos y recompensas':'Check your stamps and rewards',
        'Agenda de eventos':'Events agenda', 'Misiones de Chabaquito':'Chabaquito missions',
        'Más experiencias':'More experiences', 'Emprendedores':'Local ventures',
        'Crear una postal':'Create a postcard', 'Loja en el tiempo':'Loja through time',
        'Podcast':'Podcast', 'Sabores y tradiciones':'Flavours and traditions',
        'Festival FIAVL':'FIAVL festival', 'Cantones de Loja':'Cantons of Loja', 'Tienda':'Shop',
        'Planificar una ruta':'Plan a route', 'Hablar con Chabaquito':'Talk to Chabaquito',
        'PARA NEGOCIOS':'FOR BUSINESSES', 'Haz que más personas te descubran':'Help more people discover you',
        'Conoce los planes de VisitaLoja':'Discover VisitaLoja business plans',
        'Planes para mi negocio':'Plans for my business', 'Inicio':'Home', 'Paradas':'Places',
        'Mi cuenta':'My account', 'Mapa':'Map', 'Volver al inicio':'Back to home',
        'Promociones vigentes':'Current offers', 'Historias de Loja':'Stories of Loja',
        'En tendencia':'Trending', 'Alianzas de VisitaLoja':'VisitaLoja partners',
        'Cantón y horario':'Canton and opening hours'
    };
    const sourceCopy = new WeakMap();
    function translateMobile() {
        const english = document.getElementById('langSelector')?.value === 'en';
        const containers = [hub, bar, back, filters, menuMore?.querySelector('a[href="planes.html"]')].filter(Boolean);
        for (const container of containers) {
            const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) {
                const node = walker.currentNode;
                const original = sourceCopy.get(node) || node.textContent.trim();
                if (!mobileCopy[original]) continue;
                sourceCopy.set(node, original);
                const next = english ? mobileCopy[original] : original;
                if (node.textContent !== next) node.textContent = next;
            }
        }
    }
    window.addEventListener('languagechange', translateMobile);
    document.getElementById('langSelectorMobile')?.addEventListener('change', () => requestAnimationFrame(translateMobile));
    document.getElementById('langSelector')?.addEventListener('change', () => requestAnimationFrame(translateMobile));

    function rootFor(id) {
        const element = document.getElementById(id);
        return roots().find(root => root === element || root.contains(element));
    }
    // Reuse the real place cards in the directory; never maintain a second list.
    const placeGrid=document.getElementById('localesGrid');
    const directoryHost=document.getElementById('placesSpotlightGrid');
    const gridAnchor=document.createComment('Original place list position');
    let directoryCategory='all',directoryLimit=4;
    let placesReturn=null,restoringPlaces=false;
    const placePositions=new Map();
    let quickFilters,loadingCards,retryPlaces;
    function syncQuickFilters(en){
        if(!quickFilters)return;
        const near=document.getElementById('placesNearMeButton');
        for(const [key,id] of [['open','placeOpenFilter'],['saved','placeSavedFilter'],['near','placesNearMeButton']]){
            const button=quickFilters.querySelector('[data-quick-filter="'+key+'"]'),source=document.getElementById(id);
            const pressed=key==='near'?source?.getAttribute('aria-pressed')==='true':source?.checked===true;
            button.setAttribute('aria-pressed',String(pressed));button.disabled=!source||(key==='near'&&near.disabled);
            button.textContent=key==='open'?(en?'Open now':'Abierto ahora'):key==='saved'?(en?'Saved':'Guardados'):(near?.disabled?(en?'Locating…':'Buscando ubicación…'):(en?'Near me':'Cerca de mí'));
        }
        quickFilters.querySelector('[data-clear-quick]').textContent=en?'Clear filters':'Limpiar filtros';
    }
    function syncDirectoryCards(){
        if(!placeGrid||!directoryHost)return;
        const en=document.getElementById('langSelector')?.value==='en',buttons=[...document.querySelectorAll('#exploreCategoryGrid [data-category]')];
        for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.category===directoryCategory));
        const cards=[...placeGrid.children],matches=cards.filter(card=>!card.classList.contains('hidden-item'));
        let shown=0;
        for(const card of cards){const include=matches.includes(card)&&shown<directoryLimit&&!(directoryLimit===4&&directoryCategory==='all'&&card.classList.contains('aliado'));card.toggleAttribute('data-directory-extra',!include);if(include)shown++;}
        const sync=document.getElementById('dataSyncStatus')?.dataset.syncState||'loading',pending=sync==='loading'&&!cards.length,failed=['error','offline'].includes(sync)&&!cards.length;
        directoryHost.setAttribute('aria-busy',String(pending));
        if(loadingCards)loadingCards.hidden=!pending;
        if(retryPlaces){retryPlaces.hidden=!failed;retryPlaces.textContent=en?'Retry':'Reintentar';}
        syncQuickFilters(en);
        const category=buttons.find(button=>button.dataset.category===directoryCategory)?.querySelector('strong')?.textContent||(en?'All places':'Todas las paradas');
        const heading=document.getElementById('directoryResultsStatus');if(heading)heading.textContent=pending?(en?'Loading places…':'Cargando paradas…'):failed?'':`${category} · ${matches.length} ${en?(matches.length===1?'place':'places'):(matches.length===1?'lugar':'lugares')}${shown<matches.length?` · ${en?'showing':'mostrando'} ${shown}`:''}`;
        const empty=document.getElementById('placesSpotlightEmpty');if(empty){empty.hidden=shown>0||pending;empty.textContent=failed?(en?'We could not load places. Please reload.':'No pudimos cargar las paradas. Revisa tu conexión y vuelve a intentarlo.'):(en?'No places match. Try another category or search.':'No hay paradas con estos filtros. Prueba otra categoría o búsqueda.');}
        const more=document.getElementById('directoryLoadMore');if(more){more.hidden=shown>=matches.length||pending||failed;more.textContent=en?'Show more places':'Mostrar más paradas';}
    }
    if(placeGrid&&directoryHost){
        placeGrid.before(gridAnchor);
        quickFilters=document.createElement('div');quickFilters.className='vl-directory-quick';quickFilters.setAttribute('role','group');quickFilters.setAttribute('aria-label','Filtros rápidos de paradas');
        quickFilters.innerHTML='<button type="button" data-quick-filter="open" aria-pressed="false">Abierto ahora</button><button type="button" data-quick-filter="near" aria-pressed="false">Cerca de mí</button><button type="button" data-quick-filter="saved" aria-pressed="false">Guardados</button><button type="button" data-clear-quick>Limpiar filtros</button>';
        directoryHost.before(quickFilters);
        quickFilters.addEventListener('click',event=>{
            const button=event.target.closest('button');if(!button)return;
            if(button.hasAttribute('data-clear-quick')){window.VisitaLojaDirectory?.reset();return;}
            directoryLimit=8;
            if(button.dataset.quickFilter==='near')document.getElementById('placesNearMeButton')?.click();
            else {const source=document.getElementById(button.dataset.quickFilter==='open'?'placeOpenFilter':'placeSavedFilter');if(source){source.checked=!source.checked;source.dispatchEvent(new Event('change',{bubbles:true}));}}
            syncDirectoryCards();
        });
        const near=document.getElementById('placesNearMeButton');if(near)new MutationObserver(syncDirectoryCards).observe(near,{attributes:true,attributeFilter:['aria-pressed','aria-busy','disabled']});
        loadingCards=document.createElement('div');loadingCards.className='vl-directory-loading';loadingCards.setAttribute('aria-hidden','true');loadingCards.hidden=true;
        loadingCards.innerHTML=Array.from({length:4},()=>'<div><span></span><i></i><i></i></div>').join('');directoryHost.after(loadingCards);
        retryPlaces=document.createElement('button');retryPlaces.type='button';retryPlaces.className='vl-directory-retry';retryPlaces.hidden=true;retryPlaces.textContent='Reintentar';retryPlaces.addEventListener('click',()=>window.location.reload());loadingCards.after(retryPlaces);
        new MutationObserver(syncDirectoryCards).observe(placeGrid,{childList:true});
        const categoryGrid=document.getElementById('exploreCategoryGrid');if(categoryGrid)new MutationObserver(syncDirectoryCards).observe(categoryGrid,{childList:true});
        const sync=document.getElementById('dataSyncStatus');if(sync)new MutationObserver(syncDirectoryCards).observe(sync,{attributes:true,attributeFilter:['data-sync-state']});
        document.getElementById('directoryLoadMore')?.addEventListener('click',()=>{directoryLimit+=8;syncDirectoryCards();});
        window.VisitaLojaDirectory={
            choose(category){directoryCategory=category;directoryLimit=8;window.filterItems?.(category,null);syncDirectoryCards();},
            search(query){directoryLimit=8;const field=document.getElementById('searchInput');if(field)field.value=query;window.searchItems?.();syncDirectoryCards();},
            reset(){directoryCategory='all';directoryLimit=8;const field=document.getElementById('placesDirectoryQuery');if(field)field.value='';window.clearAllPlaceFilters?.();syncDirectoryCards();},
            refresh:syncDirectoryCards
        };
        syncDirectoryCards();window.addEventListener('languagechange',syncDirectoryCards);
    }
    function render() {
        syncExtraLinks();
        translateMobile();
        const active = media.matches || document.documentElement.classList.contains('vl-section-portal');
        document.documentElement.classList.toggle('vl-mobile-browse', active);
        if(placeGrid&&directoryHost){
            if(current==='categorias'&&placeGrid.parentElement!==directoryHost){directoryHost.append(placeGrid);if(!restoringPlaces){directoryCategory='all';directoryLimit=4;const field=document.getElementById('placesDirectoryQuery');if(field)field.value='';window.clearAllPlaceFilters?.();}syncDirectoryCards();}
            else if(current!=='categorias'&&placeGrid.parentElement===directoryHost){gridAnchor.parentNode?.insertBefore(placeGrid,gridAnchor.nextSibling);}
        }
        const selected = rootFor(current);
        const home = current === 'inicio' || !selected;
        document.documentElement.classList.toggle('vl-portal-home', home && document.documentElement.classList.contains('vl-section-portal'));
        for (const root of roots()) {
            const visible = home ? homeIds.has(root.id) : root === selected;
            root.toggleAttribute('data-mobile-away', !visible);
        }
        hub.hidden = !home;
        back.hidden = home;
        back.lastElementChild.textContent = selected?.querySelector('h2')?.textContent?.trim() || '';
        for (const link of bar.querySelectorAll('a')) {
            const selectedLink = link.hash === '#' + (home ? 'inicio' : selected?.id === 'establecimientos' ? 'categorias' : selected?.id);
            if (selectedLink) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        }
        if (active && !home) {
            selected?.classList.add('active');
            requestAnimationFrame(() => {
                // Leaflet measures its container only after the section becomes visible.
                if (selected?.id === 'mapa') window.dispatchEvent(new Event('resize'));
            });
        }
    }
    let sectionTransition;
    function animateSection(id) {
        sectionTransition?.cancel();
        const target = rootFor(id);
        if (!target || typeof target.animate !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        sectionTransition = target.animate([
            { opacity: 0 },
            { opacity: 1 }
        ], { duration: 240, easing: 'ease-out' });
    }
    let pageTransition;
    function open(id) {
        if ((!media.matches && !document.documentElement.classList.contains('vl-section-portal')) || !document.getElementById(id)) return;
        const previous = current;
        if (previous === id) return;
        if(['categorias','establecimientos'].includes(previous))placePositions.set(previous,window.scrollY||0);
        if(id==='mapa'&&['categorias','establecimientos'].includes(previous))placesReturn=previous;
        restoringPlaces=previous==='mapa'&&id===placesReturn;
        const returnButton=document.getElementById('previewReturnToPlaces');if(returnButton)returnButton.hidden=!placesReturn;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const supported = !reduced && typeof document.startViewTransition === 'function';
        pageTransition?.skipTransition();
        if (supported) sectionTransition?.cancel();
        const update = () => {
            window.VisitaLojaMobilePlaces?.beforeSectionChange(previous, id);
            current = id;
            render();
            window.VisitaLojaMobilePlaces?.afterSectionChange(previous, id);
            if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
            const scrollTarget = id === 'inicio' ? document.getElementById('inicio') : main;
            if(restoringPlaces){const top=placePositions.get(id)||0;requestAnimationFrame(()=>window.scrollTo({top,behavior:'instant'}));}
            else scrollTarget?.scrollIntoView({ block: 'start', behavior: 'instant' });
            if (!supported) animateSection(id);
        };
        if (supported) {
            document.documentElement.classList.add('vl-section-transition');
            const transition = document.startViewTransition(update);
            pageTransition = transition;
            transition.ready.catch(() => {});
            transition.finished.catch(() => {}).finally(() => {
                if (pageTransition === transition) {
                    document.documentElement.classList.remove('vl-section-transition');
                    pageTransition = null;
                }
            });
        } else update();
    }
    window.VisitaLojaMobileBrowse = { open, returnToPlaces(){if(placesReturn)open(placesReturn);} };
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
        let id;try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
        if (id === 'inicio' || rootFor(id)) { event.preventDefault(); open(id); }
    }, true);
    function fromHash() {
        const previous = current;
        let id;
        try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
        if (!id) current = 'inicio';
        else if (id === 'inicio' || rootFor(id)) current = id;
        else current = 'inicio';
        restoringPlaces=previous==='mapa'&&current===placesReturn;
        if (previous !== current) window.VisitaLojaMobilePlaces?.beforeSectionChange(previous, current);
        render();
        if (previous !== current) animateSection(current);
        if (previous !== current) window.VisitaLojaMobilePlaces?.afterSectionChange(previous, current);
        if ((media.matches || document.documentElement.classList.contains('vl-section-portal')) && id && rootFor(id)) {
            if(restoringPlaces)requestAnimationFrame(()=>window.scrollTo({top:placePositions.get(current)||0,behavior:'instant'}));
            else requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }));
        }
    }
    window.addEventListener('hashchange', fromHash);
    media.addEventListener('change', () => {
        if (filters) filters.open = !media.matches;
        syncTyping();
        render();
    });
    // Public sections can be inserted after Firestore settings arrive.
    new MutationObserver(render).observe(main, { childList: true });
    const publishedObserver = new MutationObserver(records => { if (records.every(record => hub.contains(record.target))) return; syncExtraLinks(); translateMobile(); });
    publishedObserver.observe(main, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'aria-hidden'], childList: true, characterData: true });
    fromHash();
})();




