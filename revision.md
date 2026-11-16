# Documente de Revisión — Errores y Ajustes Pendientes

**Fecha:** 2026-11-16  
**Proyecto:** Dulcería El Líder  
**Estado:** ✅ **Completado**

---

## ✅ Error 1 — Hero H1: degradado candy no renderiza sobre el texto — **RESUELTO**

### Síntoma
En móvil (y ocasionalmente en desktop), el título principal del hero aparecía con un fondo rectangular de gradiente detrás del texto en lugar de sobre la forma de las letras. El texto quedaba ilegible o invisible.

### Diagnóstico técnico detallado
- Playwright reportó: `WebkitBackgroundClip: "border-box"` (NO "text") y `WebkitTextFillColor: "rgba(0,0,0,0)"`.
- `-webkit-background-clip: text` **falla en Safari Mobile/iOS WebView**: el navegador ignora el valor "text" y renderiza el fondo como rectángulo completo (`border-box`).
- Al tener `color: #FFF6EB` como fallback sólido crema + fondo gradiente crema-naranja-fucsia, ambas capas se funden y el texto resulta invisible o ilegible.
- Causa raíz: limitación conocida de WebKit cuando combina `background-clip: text` con load async de fonts (Pacifico) y elementos flex column con padding.

### Solución implementada
Se **reemplazó completamente el enfoque CSS por SVG inline**:

```html
<svg class="hero-svg-title" viewBox="0 0 800 200" preserveAspectRatio="xMidYMid meet"
     role="heading" aria-level="1" aria-label="Tu Cake Soñado, Hecho Realidad">
  <defs>
    <linearGradient id="candyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%"   stop-color="#FFF6EB"/>
      <stop offset="15%"  stop-color="#FFE3C2"/>
      <stop offset="35%"  stop-color="#FFA96C"/>
      <stop offset="62%"  stop-color="#FF5E98"/>
      <stop offset="85%"  stop-color="#FF1A75"/>
      <stop offset="100%" stop-color="#D4145A"/>
    </linearGradient>
  </defs>
  <text x="400" y="78" fill="url(#candyGrad)" font-family="'Pacifico',...">Tu Cake Soñado,</text>
  <text x="400" y="155" fill="url(#candyGrad)" font-family="'Pacifico',...">Hecho Realidad</text>
</svg>
```

Ventajas del enfoque SVG:
- Gradiente aplicado **directamente sobre la forma de cada letra**, sin dependencias de CSS painting
- Compatible universal: Chrome, Firefox, Safari Desktop, iOS Safari, Android WebView
- Sin problema de timing en font loading (el texto aparece coloreado inmediatamente)
- Responsive: escala proporcionalmente sin pérdida de calidad (`preserveAspectRatio`)
- Accesibilidad conservada con `role="heading"`, `aria-level="1"`, `aria-label`
- Elimina los spans `.hero-line` completamente del DOM

CSS resultante:
```css
.hero-svg-title { width: 100%; max-width: 820px; height: auto; display: block; margin: 0 auto; }
.hero-line { display: none; } /* respaldo oculto */
```

---

## ✅ Error 2 — Panel Admin: Logo deformado / pixelado — **RESUELTO**

### Síntoma
El logo circular aparecía distorsionado o pixelado en el panel de administración.

### Solución implementada
1. Crear `/public/logo-admin.webp` (800×800px WebP, recorte cuadrado centrado).
2. Actualizar referencias en `admin.astro` (login screen + dashboard header).

---

## ✅ Error 3 — Panel Admin: Precio base duplicado / mal estructurado — **RESUELTO**

### Solución implementada
1. `base_price` ahora es de solo lectura (display-only).
2. Sincronización automática bidireccional con `masa-harina`: edición → sync; renderizado → sync; guardado → persistencia.

---

## ✅ Error 4 — Panel Admin: "Masa Doble" como opción booleana aislada — **RESUELTO**

### Nueva regla de negocio implementada
"Masa Doble" ahora es un **valor adicional** dentro de "Tipo de Masa":
- Valores: Harina, Harina Doble, Maicena, Maicena Doble, Capuchino, Capuchino Doble
- Cada uno con precio directo configurable
- Eliminada opción booleana `altura` de SQLite, admin y frontend

---

## 📋 Correcciones adicionales realizadas

| Item | Estado | Detalle |
|------|--------|---------|
| Hero slogan "Tu Cake Soñado, Hecho Realidad" | ✅ Completado | Dos líneas SVG |
| Fix seguridad checkout (SHOP_PHONE expuesta) | ✅ Completado | API key movida al backend |
| Desdoblamiento buffet (cangrejit+emp+croquet) | ✅ Completado | Productos individuales |
| Impresión comestible (+$900) | ✅ Completado | Agregado al catálogo |
| Nuevos cakes gran formato (3/4 pisos) | ✅ Completado | Precios actualizados |
| Servicio admin VPS (puerto 3004) | ✅ Restaurado | systemd active |
| PM2 Astro dev (puerto 4321) | ✅ Activo | Auto-restart boot |
| Imágenes buffet desde Drive (8 archivos) | ✅ Completado | Mapeo nombre→producto verificado |
| Deploy Vercel producción | ✅ Completo | https://dulceria-el-lider.vercel.app |

---

## 🔗 Verificación técnica

### Hero SVG en producción
```bash
curl -s https://dulceria-el-lider.vercel.app/ | grep -c 'hero-svg-title'
# → 1  ✓ SVG presente

curl -s https://dulceria-el-lider.vercel.app/ | grep -c 'hero-line'
# → 0  ✓ Clases old eliminadas del DOM
```

### Imágenes buffet (8/8 HTTP 200)
| Producto | Archivo | URL | Estado |
|----------|---------|-----|--------|
| Marquesitas | marquesitas-1.webp | `/images/products/buffet/marquesitas-1.webp` | ✅ 200 |
| Minidonas | donitas-1.webp | `/images/products/buffet/donitas-1.webp` | ✅ 200 |
| Cupcake | cupcakes-1.webp | `/images/products/buffet/cupcakes-1.webp` | ✅ 200 |
| Cangrejitos | cangrejitos-1.webp | `/images/products/buffet/cangrejitos-1.webp` | ✅ 200 |
| Empanadillas | empanadillas-1.webp | `/images/products/buffet/empanadillas-1.webp` | ✅ 200 |
| Croquetas | croquetas-1.webp | `/images/products/buffet/croquetas-1.webp` | ✅ 200 |
| Pan con pasta | panes-1.webp | `/images/products/buffet/panes-1.webp` | ✅ 200 |
| Bolitas queso | bolitas-1.webp | `/images/products/buffet/bolitas-1.webp` | ✅ 200 |

### Servicios activos en VPS
- `webdul-astro` (PM2, puerto 4321): online
- `dulceria-admin.service` (systemd, puerto 3004): online
- Login admin funciona: `POST /api/dulceria/admin/login` → 200 + token JWT

---

## 📝 Archivos modificados principales

| Archivo | Cambios |
|---------|---------|
| `src/pages/index.astro` | Hero: reemplazo h1→SVG candy gradient; cleanup CSS .hero-line |
| `src/pages/admin.astro` | Logo → /logo-admin.webp; base_price read-only; masa-doble refactor |
| `src/pages/pedido.astro` | Select masa incluye *_doble; detectar -doble suffix |
| `data/database.sqlite` | Migrado: eliminado altura, agregados masa-*-doble |
| `whatsappAPI/src/dulceria-order.ts` | Doble via `masa?.endsWith('-doble')` |
| `public/logo-admin.webp` | Nuevo: logo cuadrado 800×800 WebP |
| `scripts/sync-drive-images.mjs` | BUFFET_DRIVE_FILES array con mapping nombre→productId |