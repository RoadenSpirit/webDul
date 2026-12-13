# Requisitos del Proyecto - Dulcería El Líder

En este archivo se lleva el control del estado de las características planificadas, aprobadas e implementadas en el proyecto.

## Características Recientes
- [x] Corrección crítica de bug en botón de checkout (`#confirm-whatsapp-checkout-btn`): eliminación de variable no definida `SHOP_PHONE` y descarte de API Key expuesta en frontend.
- [x] Creación de endpoint dedicado y público en Baileys (`/api/wa/order/dulceria`): validación contra catálogo oficial, rate-limiting por IP, recálculo seguro de totales en backend.
- [x] Doble despacho automático de WhatsApp: notificación estructurada a Ania ("Jefa") con datos de contacto directos (`wa.me`) y mensaje de confirmación al cliente ("En breve le contactaremos para agendar su pedido").
- [x] Manejo de imágenes pesadas e impresión comestible: ampliación del body-parser a 50MB (eliminando el HTTP 413) y soporte dual de adjuntos (referencia de decoración + diseño comestible) despachados como fotos nativas al WhatsApp de Ania.
- [x] Mejora de Usabilidad en `/pedido`:
  - Controles individuales de cantidad (+ / −) en cada ítem del resumen del encargo.
  - Botón papelera para eliminar por completo un producto del encargo.
  - Formateo de precios en miles (`1.000.000` / `$1.500 CUP`) en subtotales y total general.
  - Modal Pop-up interactivo durante el despacho con loader visual animado.
  - Notificación de éxito en el modal y cronómetro regresivo de 4 segundos que redirige al inicio (`/`).
- [x] Corrección visual de nombres de productos truncados: sustitución de `white-space: nowrap` por `line-clamp: 2` multilínea y `align-items: flex-start` en tarjetas de catálogo y drawer del carrito, garantizando lectura completa de tamaños como "Cake Redondo 22 cm" vs "Cake Redondo 30 cm".
- [x] Resumen del Encargo Orgánico (sin scroll interno forzado) y Miniatura de Foto 1 del producto incorporada en cada tarjeta de resumen en `/pedido`.
- [x] Ajuste fino de layout en `/pedido`:
  - En vistas de escritorio (pantallas grandes), redistribución de anchos de 12 columnas: columna de resumen/ticket ampliada a 5 columnas (~42% de ancho, un +9-10% más) y formulario ajustado a 7 columnas (~58%).
  - Eliminación de la etiqueta redundante superior "Cake por Encargo" para una estética limpia.
  - Reorganización ergonómica: primero el Subtotal a la izquierda, y a la derecha el selector numérico de cantidad junto al botón de eliminación (papelera).
- [x] Simplificación de placeholder de temática en personalizador de cakes: `"Ej: Rosa, temática de princesas..."`.
- [x] Rediseño del Hero con enfoque Candy:
  - Logo ampliado (`clamp(130px, 18vh, 180px)`) con animación suave de palpitación y brillo (`gentlePulse`).
  - Titular estilizado con tipografía curva cursiva (`Pacifico`), degradado Candy vibrante y estricto límite de 2 líneas con auto-escalado fluido que reduce tamaño para impedir saltos a 3 líneas incluso en pantallas angostas.
  - Eliminación de todo corte tipográfico (clipping de descendentes como la "g" y la "y") mediante padding contextual y overflow visible.
  - Distribución armónica vertical con `justify-content: space-between` aprovechando todo el viewport (`100dvh`) sin provocar scroll.
- [x] Mejora en interacciones del carrito:
  - El botón "← Seguir comprando" cierra limpiamente el drawer sin forzar saltos de scroll indeseados.
  - Al pulsar los botones de añadir al carrito (+1), ya no se abre el drawer de golpe; en su lugar, se anima el botón flotante con un pulso elástico (`cart-bump`) y el badge salta visualmente (`badge-pop`) para confirmar la acción de forma sutil.
- [x] Actualización y optimización de imágenes oficiales:
  - Decoración Infantil: `/decoracion-infantil-tematico.webp` con temática de personajes.
  - Decoración Clásica: `/decoracion-diseno-clasico.webp` con merengue tradicional y rosetones.
  - Medio Cake de Bandeja: sustitución completa de imágenes erróneas por la única foto oficial fija `/cake-media-bandeja-artesanal.webp` sin carrusel en `products.ts`, `data/catalog.json` y `data/database.sqlite`.
- [x] Optimización responsive y corrección de desbordamientos en pantallas ultra-estrechas (320px - 414px):
  - Botón "Encargar Ahora" en tarjetas de Buffet (`.btn-buy-now-buffet`): font-size adaptable con `clamp(0.7rem, 2.2vw, 0.82rem)`, `white-space: nowrap` y elipsis para evitar roturas o desbordamientos del recuadro.
  - Selector de archivo en `/pedido` (fotos de referencia e impresión comestible): ocultamiento estricto del texto nativo del navegador ("Sin archivo seleccionado") mediante `font-size: 0`, `opacity: 0`, `inset: 0` y contenedor con `overflow: hidden` y `truncate`.
- [x] Jerarquía visual y escala tipográfica dominante en el Hero:
  - Titular principal (`Los Mejores Cakes de Camagüey`): aumentado a `clamp(2.2rem, 7.5vw, 4.5rem)` (~35.2px en móvil), colocándolo un **+89.6% por encima del subtítulo** (superando con holgura el mínimo de 20%).
  - Subtítulo explicativo: incrementado de tamaño a `clamp(1.05rem, 2.2vh, 1.25rem)` con peso `font-weight: 500` y sombra sutil para máxima legibilidad e impacto inmediato sin sensación de párrafo plano.
  - Ajuste de contención del logo a `clamp(105px, 14vh, 150px)` para equilibrar la composición vertical en 100dvh sin provocar scroll.
- [x] Refinamiento de diseño y catálogo:
  - Hero: Eliminación total de cortes en las puntas y descendentes de las letras mediante padding ampliado (`padding: 0.15em 0.55em 0.28em; line-height: 1.38`), reducción del tamaño del titular en un 10% y aumento del logo en un 10% (`clamp(116px, 15.5vh, 165px)`).
  - Catálogo: Título actualizado a **"Elige tu cake ideal"** y eliminación completa del párrafo explicativo inferior redundante.
  - Buffet: Desagrupación del ítem combinado en 3 productos individuales con tarjeta, precio ($40 CUP) y foto propia: **Cangrejitos**, **Empanadillas** y **Croqueticas** en `products.ts`, `data/catalog.json` y `data/database.sqlite`.
- [x] Actualización oficial de Carta y Catálogo:
  - Eliminación de la palabra "redondo" en los nombres de cakes simples (ej: "Cake de 25 cm").
  - Incorporación de 3 nuevos pasteles de gran formato: **Cake de 3 pisos (36, 25, 15) a $36.000**, **Cake de 3 pisos (36, 30, 25) a $42.000** y **Cake de 4 pisos (30, 25, 22, 15) a $43.000**.
  - Nuevos precios oficiales: Impresión comestible a $1100, Minidonas a $60, Cupcake a $160/$170, Cangrejitos/Empanadillas/Croqueticas a $45, Pan con pasta a $60, Bolitas de queso a $55 y ajustes en masas/pisos.
  - Sincronización en `products.ts`, `data/catalog.json`, base de datos SQLite y backend de Baileys (`dulceria-order.ts`).
  - Hero: Logo ampliado un +20% para que el nombre de la dulcería se lea con total claridad, con balance vertical en 100dvh.
- [x] Unificación y optimización de Cake de 3 pisos y 4 pisos:
  - Descarga y conversión con Sharp a WebP de fotos reales desde Google Drive: `cake-3-pisos-1.webp`, `cake-3-pisos-2.webp` y `cake-4-pisos.webp`.
  - Unificación de 'Cake de 3 pisos' en un solo producto con selector de dimensiones de panetelas (36, 25, 15 cm a $36.000 vs 36, 30, 25 cm a $42.000) con texto explicativo.
  - Sincronización en `products.ts`, `data/catalog.json`, base de datos SQLite y microservicio Baileys.
- [x] Actualización de Slogan Principal en el Hero:
  - Nuevo titular en 2 líneas: **"Tu Cake Soñado,\nHecho Realidad"**, con tipografía cursiva *Pacifico*, efecto candy glaseado y ajuste vertical en 100dvh.
- [x] Despliegue obligatorio y verificación en vivo en producción (`https://dulceria-el-lider.vercel.app`).

## Características Completadas
- [x] Rediseño del Checkout con Tailwind CSS y selectores premium de fecha/hora.
- [x] Corrección de colisión del Hero de DaisyUI usando clases nativas de Tailwind CSS.
- [x] Corrección del script de capturas para soportar reintentos y evitar rate-limits.
- [x] Optimización de `take-screenshots.cjs` para capturar selectores específicos mediante el parámetro `--element`.
- [x] Eliminación del botón "Hacer Encargo" del Navbar y centrado del menú de navegación.
- [x] Rediseño completo del catálogo simplificando a 4 categorías principales: Mini Cakes, Cakes Redondos, Cakes de Bandeja y Cakes de Varios Pisos.
- [x] Soporte para selección de tamaño en el personalizador de pedidos (Cakes Redondos: 20, 25, 30 cm; Cakes de Bandeja: Media Bandeja, Bandeja Completa; Mini Cakes: Precio fijo sin variación; Varios Pisos: Nota informativa indicando cotización a negociar vía WhatsApp).
- [x] Opción de Cake Doble (doble masa/altura con +80% de incremento) para Cakes Redondos y Mini Cakes.
- [x] Eliminación de todas las notas e indicaciones de incremento de costo en la Landing Page (incluyendo el banner de advertencia y los textos explicativos "+650").
- [x] Formulario de pedido reorganizado situando la personalización de cakes al principio y los detalles de entrega al final.
- [x] Remoción de los campos Nombre y Teléfono en el checkout para simplificar y usar la identidad de WhatsApp del cliente.
- [x] Inclusión de avisos detallados de incremento de precio (+1500, +7200, +5400, +80%, +150, +300, +650) directamente en el formulario de la página de pedido para mayor claridad en el paso final.
- [x] Agregar la imagen de la paleta de colores de diseño "Eliza" (`palette.jpg` / `eliza_palette.jpg`) en la carpeta `public/` para uso como referencia visual (2026-07-08).
- [x] **Rediseño Radical de Paleta de Colores** (2026-07-10): Nueva paleta fucsia→naranja→crema basada en imagen de referencia SunCat Creative. Sustitución completa de variables CSS en `global.css`, rediseño de Header, Footer, Hero (gradiente fucsia-naranja), Catálogo (fondo crema), Decoraciones, Carrito, Customizer. El rojo/dorado se reserva exclusivamente para el logo.
- [x] Documento de especificación de rediseño `diseno_radical.md` con paleta exacta, tokens CSS, lógica por sección y verificación de contraste WCAG.
- [x] Creación de `AGENTS.md` en la raíz del repositorio con guía compacta y de alto impacto para futuros agentes.
- [x] Actualizar estilos de la página de checkout (`/pedido`) alineando tipografía, badges, SVGs y focos a la paleta fucsia-naranja-crema.
- [x] Corrección de la estructura HTML y etiquetas de cierre en `src/pages/pedido.astro`.
- [x] **MVP Simplificado** (2026-10-16): header sin nav links (solo logo + pill `Mi Pedido`), eliminación total de `#personalizador` (Canvas 2D + CSS + ~450 líneas JS), checkout con Nombre + WhatsApp + ticket `EL-YYYYMMDD-###`, y envío automático vía Baileys `POST https://ia.carmayn8n.cloud/api/wa/send` con respaldo `wa.me`.
- [x] `AGENTS.md` actualizado al flujo MVP (sin Canvas, con flujo de pedido Baileys documentado).

- [x] **Reconstrucción Radical y Destilación Impeccable (5 Secciones)** (2026-10-16):
  1. Header removido para inmersión total del Hero.
  2. Hero minimalista con flecha interactiva hacia `#catalogo` sin botones redundantes.
  3. Ofertas de Cakes en Grid directo de 4 categorías (Mini Cakes, Redondos, Bandeja, Varios Pisos).
  4. Buffet y Postres en Grid de acompañamiento rápido.
  5. Galería fotográfica estática de Decoraciones Temáticas.
  6. Flujo de Encargo en 3 pasos iconográficos.
  7. Footer simplificado con contacto oficial `+53 5139 4921` y cero menciones de mensajería.
  8. Botón flotante `#floating-cart-btn` siempre accesible para abrir el drawer del carrito.
  9. Enrutamiento Baileys configurado al bot `5352122630@s.whatsapp.net` y soporte cliente a `+53 5139 4921`.
- [x] **Refinamiento de UX y Pedidos Unificados** (2026-10-16):
  1. Hero a 100vw y 100vh exactos con scroll suave automático al catálogo.
  2. Logo aumentado de tamaño (150px) para máximo protagonismo.
  3. Tarjetas con dos botones: icono de carrito (+1) y botón directo "Comprar Ahora" (carga directa a `/pedido`).
  4. Ticket eliminado visualmente; total unificado sin recargos desagregados confusos.
  5. Jerarquía en `/pedido`: títulos centrados, tipografía bold ampliada, productos ordenados (cakes primero, buffets después).
  6. Selector de masa adaptado solo a cakes válidos (excluidos cupcakes, salados y buffets).
- [x] **Panel `/admin` con Matriz Dinámica SQLite y Precios Exactos** (2026-10-16):
  1. Base de datos SQLite creada en `data/database.sqlite` con tablas relacionales (`products`, `attributes`, `attribute_options`, `product_variations`).
  2. Sembrados todos los precios oficiales exactos (MiniCake 15cm $2500, Cake 22cm $3800/doble $6500/capuchino $6900/capuchino doble $9700, 20cm maicena $3900/doble $6700, 25cm $6500/capuchino $12500, 30cm $14000, 36cm $18000, medio bandeja $6700, bandeja $13500/maicena $14000/capuchino $20000, 2 pisos bandeja $17000, 2 pisos redondo $18000, buffet y adicionales).
  3. Panel `/admin` interactivo protegido con usuario `riveron` y contraseña `alvaroesmihijofavorito`.
  4. Diseño de 2 columnas: lista de productos y matriz interactiva de atributos (switches on/off, precio obligatorio y creador de atributos).
  5. Catálogo (`src/data/products.ts`) y checkout (`src/pages/pedido.astro`) conectados con reglas de precios exactas e impresiones a +$900 CUP.
  6. Desplegado y verificado en producción: `https://dulceria-el-lider.vercel.app/admin`.
- [x] **Reestructuración Completa del Modelo de Datos (v1_opciones_unicas)** (2026-10-17):
  1. Eliminación de categoría "Capuchino Doble" - ahora es combinación de Masa=Capuchino + Altura=Doble.
  2. Cambio de terminología: "Atributos" → "Opciones", "Variaciones" → "Product Options".
  3. Nuevo modelo de datos: products, options, option_values, product_options (con precios directos cerrados).
  4. Distinción Cakes vs Buffet: tipos de producto unificados, sin categorías inventadas.
  5. Notificación de pruebas dirigida a número del desarrollador `5350000000` (5350000000@s.whatsapp.net).
  6. Campos obligatorios en checkout: Nombre, WhatsApp, Fecha requerida.
  7. Cálculo de precios por combinación: cada opción tiene su precio directo, sin sumas ambiguas.
  8. Panel `/admin` reconstruido con terminología correcta, botones con lápiz ✏️ y disquete 💾.

## Características Completadas
- [x] Optimización de navegación: Prefetch en segundo plano de `/pedido` y micro-interacción con feedback inmediato de carga al pulsar "Comprar Ahora".
- [x] Fix: Flujo Comprar Ahora inicializando opciones base dinámicas para que /pedido cargue el producto exacto seleccionado.
- [x] Rediseño del carrito: Botón "← Seguir comprando" funcional, items con miniaturas y selector de cantidad tipo cápsula.
- [x] Reestructuración estilizada del carrito: Estilo de lista de ordenación con miniaturas, iconos vectoriales SVG para sumar (+), restar (-) y eliminar papelera (trash), junto a línea compacta de subtotal.
- [x] Lista estructurada del carrito con cuadrícula geométrica (Grid 4 columnas), líneas divisorias nítidas, caja de cantidad compartimentada con bordes verticales y celda de subtotal/papelera delimitada.
- [x] Sección de Decoraciones: Transformación a 3 pilares de gran formato (Infantiles/Temáticas, Diseños Clásicos, Eventos Sociales/15 Años) con animación de escritura pastelera e imagen oficial de 15 años.
- [x] Limpieza y estilización en Decoraciones: Eliminación de párrafos descriptivos sobre las fotos y rediseño de alta pastelería para el título de la sección (gradiente fucsia/naranja, brillo y divisor multicolor neón).
- [x] Erradicación de hover en elementos estáticos: Eliminación de pseudo-clases `:hover` en elementos no clicables (logo del Hero, tarjetas informativas de pasos y contenedor de cards).
- [x] Animación ágil de carrusel: Intervalo de rotación configurado a 1.5 segundos con transición de 500ms.
- [x] Atenuación de sombras en decoraciones: Viñeta transparente en el 55% superior y gradiente suave del 40%-75% en la base para máxima visibilidad de los pasteles.
- [x] Formato premium del contacto: Chip flotante de WhatsApp con icono oficial, número destacado y badge "Online/Disponible ahora".
- [x] Fix Crítico de Usabilidad en Personalización: Altura Doble modelada estrictamente como checkbox booleano opcional (desmarcado por defecto), y Masa con Harina por defecto.
- [x] Regla Inviolable de Masa Base: Al asignar la opción "Tipo de Masa" a cualquier producto, "Harina" queda automáticamente preasignada y fijada al precio base del producto (ej: Cake 20cm Harina $3900 base, con Maicena $3900 como alternativa).
- [x] Selectores de Opciones Claros con Flecha: Título con formato "Elige [nombre de opción]" e icono de flecha descendente (chevron) en cada selector para indicar interactividad inmediata.
- [x] Precios Únicos y Cerrados en Doble Masa: Eliminación de precios aditivos (+diff CUP) para mostrar estrictamente el precio final total del producto configurado (ej: Cake 22cm Doble Masa $6500 CUP).
- [x] Erradicación de Emojis Genéricos por SVGs Inline: Reemplazo completo de emojis por iconos vectoriales SVG limpios y consistentes en checkout y badges.
- [x] Máximo Contraste en Botón de Pedido: Botón `#confirm-whatsapp-checkout-btn` optimizado con verde esmeralda y tipografía de alto contraste legible bajo norma WCAG AA.
- [x] Hero Enfocado en Conversión Directa (Calidad-Precio): Título "La Mejor Calidad al Mejor Precio", badge sin emojis y enlace directo interactivo al producto más popular ("a un solo clic").
- [x] Sección Catálogo de Cakes Pulida: Bajada directa ("Desde $2500 CUP. Escoge el tamaño que necesitas y personaliza los detalles a tu gusto en el siguiente paso") y botón directo "Encargar Ahora".
- [x] Sección Buffet Pulida: Badge "Ofertas de Buffet", título "Buffet y Bocaditos por Encargo", bajada directa con productos reales de la mesa de fiesta, y botón estandarizado "Encargar Ahora".
- [x] Sección Decoraciones Pulida: eliminado badge "Alta Pastelería", bajada directa sin poeticismo, y pilares simplificados a "Infantiles y Temáticos", "Diseños Clásicos", "Bodas y Quince Años".
- [x] Sección Flujo de Encargo Pulida: badge "Así Funciona", título "¿Cómo encargar tu cake?", pasos con textos directos sin lenguaje técnico ("flujo", "ticket", "formulario").
- [x] Footer Pulido: eliminado emoji 🎂, quitada la palabra "finos" y "artesanal", badge "Online" removido, label directo "Pedidos por WhatsApp".
- [x] Drawer del Carrito Unificado: título "Tu Encargo", estado vacío "Tu encargo está vacío", botón de checkout directo "Continúa y Personaliza tu Encargo →", botón volver "← Volver a la carta".
- [x] Eliminación del chip redundante de WhatsApp en el Paso 3 de la sección "¿Cómo es el flujo de encargo?" para preservar la simetría visual de las tarjetas.
- [x] Configuración del servidor MCP de Playwright (`@playwright/mcp`) canalizado vía `n8n-app` con capacidades de visión (`--caps vision`) e inspección visual automatizada.
- [x] Restauración del botón "Comprar Ahora" al volver atrás mediante evento `pageshow`.
- [x] Fix: Precarga de imágenes y erradicación del flash final en la animación del carrusel con cross-fade continuo y una sola card a la vez.
- [x] Suite de pruebas automatizadas con verificación del flujo de checkout y carrusel (`tests/certify-flow.mjs`).

- [x] Hero con efecto degradado Candy (crema→naranja→fucsia) restaurado en título principal, con `background-clip: text` y soporte fallback sólido para máxima compatibilidad móvil. Verificado en producción desktop y mobile.
- [x] Importación de imágenes de buffet desde Google Drive (`carpeta buffs/17wt2HFOMUl7a4upH4n-j4-rsYLpy0bXx`): 8 productos con WebP originales <80KB cada uno. Corregido bug de imagen compartida: **Croqueticas** ahora usa `/images/products/buffet/croquetas-1.webp` y **Bolitas de queso** usa `/images/products/buffet/bolitas-1.webp` (antes ambas usaban las mismas fotos que Cangrejitos y Donitas respectivamente). Actualizado `scripts/sync-drive-images.mjs` con la nueva sección `BUFFET_DRIVE_FILES`.

- [x] Unificación de `data/database.sqlite` como única fuente de verdad (Single Source of Truth):
  - Limpieza de archivos y tablas obsoletas (`src/data/products.ts`, `src/data/rules.ts`, `src/lib/db.ts`, `scripts/sync-server.mjs`, `RULES` hardcodeado en `pedido.astro`, y tablas legacy `attributes`, `attribute_options`, `product_variations`).
  - Sincronización transaccional completa (`BEGIN TRANSACTION` ... `COMMIT`) en `scripts/dulceria-admin-server.mjs` para altas, bajas y modificaciones de `products`, `options`, `option_values`, `product_options`, `product_combinations` y `settings`, exportando espejo canónico a `data/catalog.json` y `whatsappAPI/dulceria-catalog.json`.
  - Conexión del validador de pedidos de WhatsApp (`whatsappAPI/src/dulceria-order.ts`) al catálogo dinámico derivado de SQLite (eliminando precios e `if/else` hardcodeados).
  - Corrección de errores de TypeScript en `playwright.config.ts` y `tests/cart-interaction.spec.ts`.
- [x] Eliminación de bordes artificiales en la 2da foto de Decoraciones ("Diseños Clásicos"): removida la regla `.theme-cream .pillar-photo` (`transform: scale(0.88)`) en `src/pages/index.astro` para mostrar la imagen limpia ocupando el 100% de la tarjeta.
- [x] Corrección integral de lógica de opciones y precios:
  - Eliminación de filas legacy obsoletas en `product_combinations` y asignación obligatoria de `Tipo de Masa: Harina` en cakes de 2, 3 y 4 pisos.
  - En `/admin`: precio base editable directamente para productos sin opciones (buffets) y sincronización real con la opción base para productos con variantes; eliminación total de precios inventados (`1.5x`) en `Masa Doble` (derivación dinámica desde masas activas con placeholder "Sin definir").
  - En `/` y `/pedido`: soporte para buffets con opciones (ej. Marquesitas, Cupcake) sin pedir extras exclusivos de cakes; regla estricta `direct_price > 0` para no mostrar opciones sin precio; derivación dinámica de `masa-doble` para cualquier masa y prioridad de opciones multi-valor (ej. `panetela` sobre `masa` única informativa).
  - Mismas reglas aplicadas en el validador backend de WhatsApp (`whatsappAPI/src/dulceria-order.ts`).
- [x] Actualización oficial de precios de la carta en `data/database.sqlite`, `data/catalog.json` y `whatsappAPI/dulceria-catalog.json` (MiniCake desde $3200, Cake 22cm desde $4800, 25cm desde $8000, 30cm desde $16200, 36cm $21000, Bandeja desde $16500, Media Bandeja desde $8000, 2 Pisos Bandeja $23500, 2 Pisos Redondo $23500/$24500, 3 Pisos $41000/$50000, 4 Pisos $47000/$60000, Marquesitas $6700/$12500, Minidonas $70, Cupcake $190/$200, Salados $50, Pan con pasta $60, Impresión comestible $1300).
- [x] Corrección de nombres y tallas truncadas en resoluciones muy pequeñas (`<= 520px`): eliminados `-webkit-line-clamp: 2` y `overflow: hidden` en `.cake-name`, `.buffet-name` y `.ci-item-title`, y apilamiento vertical de `.cake-head` / `.buffet-head` en móviles estrechos para mostrar siempre la talla completa.

## Características Pendientes
*(Sin características pendientes actualmente; el sitio mantiene generación estática SSG sincronizada desde `data/database.sqlite` en cada actualización de precios).*

