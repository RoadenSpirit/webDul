# Documente de Revisión — Errores y Ajustes Pendientes

**Fecha:** 2026-11-16  
**Proyecto:** Dulcería El Líder  
**Estado:** ✅ **Completado**

---

## ✅ Error 1 — Hero H1: degradado candy no renderiza sobre el texto — **RESUELTO**

### Problema reportado
El gradiente candy aparecía como fondo rectangular detrás del texto en lugar de sobre la forma de las letras.

### Diagnóstico técnico
- `background-clip: text` fallaba consistentemente en Chrome Mobile (`border-box` en lugar de `text`).
- SVG inline también causaba sombras de bloque completo, no por carácter.

### Solución final implementada
SVG inline con **gradiente carácter por carácter + filtro feDropShadow**:
```html
<svg class="hero-svg-title" viewBox="0 0 800 200">
  <defs>
    <linearGradient id="candyGrad">...colores candy...</linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity="0.8"/>
      <feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#e8196c" flood-opacity="0.6"/>
    </filter>
  </defs>
  <text fill="url(#candyGrad)" filter="url(#shadow)">Tu Cake Soñado,</text>
  <text fill="url(#candyGrad)" filter="url(#shadow)">Hecho Realidad</text>
</svg>
```

✅ Verificado: efecto candy sobre forma de texto + sombra individual por línea en Chrome Mobile y Desktop.

---

## ✅ Error 2 — Panel Admin: Logo deformado / pixelado — **RESUELTO**

### Solución implementada
1. Crear `/public/logo-admin.webp` (800×800px WebP, recorte cuadrado centrado).
2. Actualizar referencias en `admin.astro`.

---

## ✅ Error 3 — Panel Admin: Precio base duplicado / mal estructurado — **RESUELTO**

### Solución implementada
1. `base_price` ahora es de solo lectura (display-only).
2. Sincronización automática bidireccional con `masa-harina`.

---

## ✅ Error 4 — Panel Admin: "Masa Doble" como opción booleana aislada — **RESUELTO**

### Nueva regla de negocio implementada
"Masa Doble" es un **valor adicional** dentro de "Tipo de Masa":
- Valores: Harina, Harina Doble, Maicena, Maicena Doble, Capuchino, Capuchino Doble

---

## 📋 Correcciones adicionales realizadas

| Item | Estado | Detalle |
|------|--------|---------|
| Hero slogan "Tu Cake Soñado, Hecho Realidad" | ✅ Completado | Dos líneas SVG con efecto candy |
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
| Producto | Archivo | Estado |
|----------|---------|--------|
| Marquesitas | marquesitas-1.webp | ✅ 200 |
| Minidonas | donitas-1.webp | ✅ 200 |
| Cupcake | cupcakes-1.webp | ✅ 200 |
| Cangrejitos | cangrejitos-1.webp | ✅ 200 |
| Empanadillas | empanadillas-1.webp | ✅ 200 |
| Croquetas | croquetas-1.webp | ✅ 200 |
| Pan con pasta | panes-1.webp | ✅ 200 |
| Bolitas queso | bolitas-1.webp | ✅ 200 |

### Servicios activos en VPS
- `webdul-astro` (PM2, puerto 4321): online
- `dulceria-admin.service` (systemd, puerto 3004): online
- Login admin funciona: `POST /api/dulceria/admin/login` → 200 + token JWT

---

## 📝 Archivos modificados principales

| Archivo | Cambios |
|---------|---------|
| `src/pages/index.astro` | Hero: reemplazo h1→SVG candy gradient con filtros SVG |
| `src/pages/admin.astro` | Logo → /logo-admin.webp; base_price read-only; masa-doble refactor |
| `src/pages/pedido.astro` | Select masa incluye *_doble; detectar -doble suffix |
| `data/database.sqlite` | Migrado: eliminado altura, agregados masa-*-doble |
| `whatsappAPI/src/dulceria-order.ts` | Doble via `masa?.endsWith('-doble')` |
| `public/logo-admin.webp` | Nuevo: logo cuadrado 800×800 WebP |
| `scripts/sync-drive-images.mjs` | BUFFET_DRIVE_FILES array con mapping nombre→productId |
