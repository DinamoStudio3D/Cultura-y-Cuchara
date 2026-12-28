# Edición de contenido público — V71

## Panel

En **Apariencia y Marca → Contenido de la portada**, el administrador puede editar y publicar:

- Portada móvil: título y descripción en español e inglés, visibilidad.
- Tu próxima experiencia: foto, descripción accesible, crédito, textos y etiqueta en ambos idiomas, dos botones y sus destinos, visibilidad.
- Hecho en Loja: foto, descripción accesible, crédito, textos y etiqueta en ambos idiomas, botón y destino, visibilidad del encabezado editorial.
- Secretos de la cocina lojana: foto, descripción accesible, crédito, título, descripción y etiqueta en ambos idiomas, visibilidad del encabezado editorial.
- Correo de contacto del pie de página.

La vista previa es local y **Publicar contenido de portada** guarda únicamente `homepageContent` en `settings/main`, mediante `merge:true`. No sobrescribe carrusel, negocios, campañas, misiones ni configuración de pasaporte. El formulario general existente ahora incorpora título y descripción de escritorio en inglés. Cambiar estos datos no requiere despliegue. El listener público de `settings/main` aplica los cambios en una página abierta.

Las fotos pueden subirse desde el dispositivo (JPG, PNG, WebP, hasta 15 MB), sustituirse mediante URL HTTPS o retirarse. Retirar una foto muestra el marcador neutro. Se reutilizan la compresión y la subida firmada de Cloudinary existentes, con un endpoint exclusivo `api/sign-homepage-image` y carpeta fija `visitaloja/homepage`. Los permisos de administrador y las reglas de Firestore no cambian. Subir un archivo no publica la portada: debe pulsarse Publicar. Quitar una foto de la portada no borra el archivo del proveedor.

## Auditoría y alcance

| Área | Administración existente | Pendiente después de V67 |
| --- | --- | --- |
| Carrusel, logotipo, vídeo, música y patrocinadores | Apariencia y Marca | Algunos mensajes auxiliares y navegación |
| Encabezados editoriales del rediseño | Editor V67 | Orden global de secciones y otros encabezados |
| Negocios, categorías y emprendimientos | Módulos Paradas y Emprendedores | Algunas introducciones estáticas |
| Eventos, FIAVL y campañas | Eventos y Centro de campañas | Algunos textos de presentación |
| Pasaporte, beneficios y misiones | Pasaporte y premios; Misiones Chabaquito | Algunas etiquetas y explicaciones visuales |
| Postales, historias, comparación histórica y podcast | Módulos existentes | Algunos encabezados y llamadas de interfaz |
| Tarjetas de ingredientes ILE | Código | Edición de las tres tarjetas |
| SEO y estructura global | Código/SEO dinámico de fichas | Editor de metadatos generales y orden global |

No se afirma que toda la página sea editable. La seguridad, autenticación, QR y lógica de rutas permanecen fuera del editor. La verificación de publicación, rechazo de permisos y carga de imágenes se realiza con un almacén aislado: no se escriben datos de prueba en Firestore ni en Cloudinary reales. La subida real depende de las variables Cloudinary existentes y de una sesión de administrador.

## Ampliación V68: ajustes junto a cada módulo

Se agregan diez bloques editables de presentación:

- **Paradas**: título y ayuda de categorías, encabezado de paradas y título/descripción del mapa.
- **Eventos**: título y descripción de la agenda.
- **Postales**: título e introducción.
- **Loja en el Tiempo**: título e introducción.
- **Podcast**: título e introducción.
- **Apariencia y Marca → Ingredientes y sabores de ILE**: título, descripción y etiqueta de cada una de las tres tarjetas, en ambos idiomas, y visibilidad individual.

Cada formulario publica solamente sus propios bloques mediante una escritura parcial con `merge:true`. Los campos de contacto pertenecen exclusivamente al editor de portada. No se duplican editores de eventos, fotografías históricas, audios, categorías ni establecimientos. Los textos originales conservan su presentación hasta que el administrador publique una personalización. Los encabezados de mapa y módulos funcionales no incorporan un control de ocultación: las opciones existentes del módulo conservan autoridad sobre la funcionalidad.

La portada móvil comparte las fotografías del carrusel configurado en Portada e identidad; no tiene un carrusel independiente. Continúan pendientes los restantes mensajes auxiliares, tarjetas de FIAVL, navegación, metadatos generales y orden global de secciones. Se verifica cada publicación con datos aislados, en cuatro anchos de pantalla y ambos idiomas; publicar desde la sesión real del propietario sigue pendiente.

## Ampliación V69: presentación de FIAVL

Eventos incorpora la presentación del festival (distintivo, título, subtítulo, descripción y etiquetas de sus dos botones) y las cuatro tarjetas (título, etiqueta y descripción), en español e inglés. Se conservan los destinos y acciones de los botones, eventos, campañas, QR y validaciones del pasaporte. No se añaden controles de ocultación. Cada bloque mantiene su diseño original hasta publicar una personalización. La publicación parcial del formulario Eventos incluye estos textos y la introducción de la agenda; no modifica registros del festival.

Verificación con almacén aislado, cuatro tamaños y ambos idiomas. La publicación desde una sesión real del propietario sigue pendiente.

## Ampliación V70: pasaporte y presentación dinámica de misiones

Pasaporte incorpora la presentación pública y los textos de los tres pasos, en español e inglés. Misiones Chabaquito incorpora nueve textos editoriales: cabecera, botón, nota del personaje y encabezados de progreso y lista. Las reglas de ambos modos, contadores, XP, metas, recompensas y validación QR mantienen sus editores y lógica existentes. No se duplican los textos de campañas ni los de cada misión. Los bloques no pueden ocultar funciones. Chabaquito vuelve a aplicar el contenido publicado después de cada render dinámico, incluido el cambio de idioma.

Verificación con almacén aislado; publicación real con la sesión del propietario pendiente.

La prueba end-to-end detectó un error de sintaxis preexistente en el separador de IDs del editor de misiones V2: un salto de línea literal rompía la expresión regular e impedía cargar el script. Se corrige para admitir comas, LF y CRLF; la carga incluye versión para renovar caché.

## Ampliación V71: bienvenida y enlaces de revisión

Contenido de la portada incorpora siete bloques: cuatro accesos rápidos, mensaje sobre la fotografía, antetítulo y botones de bienvenida, y presentación del contacto del pie de página. Todos permiten español e inglés y conservan sus acciones. El correo continúa en su campo existente. Cada bloque del editor ahora incluye un enlace a su sección pública en una pestaña nueva del mismo despliegue; muestra el contenido publicado, no el borrador local. No se añaden opciones para ocultar navegación.

Pruebas con almacén aislado en cuatro anchos, cambio de idioma, destinos de enlaces y escrituras parciales. La publicación con una sesión real sigue pendiente.
