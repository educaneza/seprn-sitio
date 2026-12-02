# Arquitectura y Convenciones — SEPRN Sitio Web

Describe el modelo mental del proyecto: cómo está construido, cómo fluye la información y qué reglas seguir para mantener la consistencia visual y técnica.

Ver [`ROADMAP.md`](ROADMAP.md) para el plan de mejoras hacia la versión premium.

---

## 1. Arquitectura general

El sitio es **100% estático**: HTML + CSS + JS. No hay servidor, base de datos, ni proceso de build.

```
Browser
  └── Carga HTML (cualquiera de los 17 archivos)
        ├── Descarga styles.css (único, cacheado)
        ├── Descarga Montserrat desde Google Fonts (via <link rel="preconnect"> en cada página)
        ├── Ejecuta GA4 tag (en <head>)
        └── Ejecuta script.js (defer, al final del body)
              ├── Hamburger menu (nav-toggle)
              └── IntersectionObserver → .area-card.visible + .fade-item.visible
        └── Ejecuta JS inline del body (por página)
              ├── toggleSesion() + lazy load iframes (cte.html)
              ├── IntersectionObserver animaciones (nosotros.html)
              └── Tooltip del mapa SVG (index.html)
```

No hay estado global, ni localStorage, ni cookies propias. La única "persistencia" es la analítica de GA4.

---

## 2. Estructura de plantilla por página

Cada página sigue este esqueleto HTML:

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <!-- GA4 tag — debe ir DENTRO de <head>, como primera línea -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-7D68DB8ELW"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-7D68DB8ELW');
    </script>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="[Descripción única ~150 chars]">
    <title>[Nombre Sección] - SEPRN</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap">
    <link rel="icon" href="favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="styles.css">
    <!-- Estilos locales SOLO si son exclusivos de esta página -->
    <style> ... </style>
</head>
<body>
    <a href="#main-content" class="skip-link">Saltar al contenido principal</a>
    <!-- 1. Header/Nav (idéntico en todas las páginas) -->
    <header>
        <nav>
            <div class="logo">SEPRN</div>
            <button class="nav-toggle" aria-label="Abrir menú" aria-expanded="false">
                <span></span><span></span><span></span>
            </button>
            <ul>
                <li><a href="index.html">Inicio</a></li>
                <li><a href="nosotros.html">Nosotros</a></li>
                <li><a href="areas.html">Áreas</a></li>
                <li><a href="cte.html">CTE</a></li>
                <li><a href="contacto.html">Contacto</a></li>
            </ul>
        </nav>
    </header>

    <!-- 2. Contenido principal -->
    <section class="content-section" id="main-content" role="main"> ... </section>

    <!-- 3. Footer (idéntico en todas las páginas) -->
    <footer> ... </footer>

    <!-- 4. script.js (siempre al final del body) -->
    <script src="script.js" defer></script>

    <!-- 5. Scripts inline de página (si aplica, después de script.js) -->
    <script> ... </script>
</body>
</html>
```

**Reglas críticas:**
- GA4 siempre dentro de `<head>`, como primera línea.
- `script.js` siempre al final del `<body>`, antes de cualquier JS inline de página.
- Los 5 ítems de nav en este orden en TODAS las páginas.
- Al página actual: `class="active"` + `aria-current="page"` en el `<a>` correspondiente.

---

## 3. Sistema de estilos

### Archivo global: `styles.css`

Toca este archivo solo cuando el cambio aplica a **todas** las páginas.

| Bloque CSS | Qué define |
|---|---|
| `<link rel="preconnect">` Google Fonts | Montserrat 300–700 (en `<head>` de cada página) |
| `*` reset | `box-sizing`, `margin`, `padding` |
| `body` | Fuente base, `color: #333333`, line-height |
| `header` / `nav` | Barra de navegación sticky |
| `.logo` | Logotipo texto SEPRN |
| `nav a`, `nav a:hover`, `nav a.active` | Links del menú y sus estados |
| `.nav-toggle` | Botón hamburguesa mobile (3 spans → X) |
| `:focus-visible` | Outline de accesibilidad 2px guinda |
| `.hero` | Sección hero de la portada |
| `.area-card` | Tarjetas de áreas en portada |
| `.section-header` / `.section-eyebrow` / `.section-title` | Encabezados de sección con eyebrow y líneas |
| `.metrics-strip` / `.metric-item` / `.metric-number` / `.metric-label` | Strip de métricas animadas (`index.html`) |
| `.btn-primary-dark` / `.btn-secondary-dark` | Botones para fondos oscuros (hero) |
| `.hero-badge` | Pill de contexto institucional |
| `.fade-item` / `.fade-item.visible` | Fade-up genérico para tarjetas internas (IntersectionObserver) |
| `.skip-link` | Saltar al contenido principal (accesibilidad) |
| `.section-header-light` | Modificador de `.section-header` para fondos oscuros |
| `.ns-bloque` / `.ns-*` | Bandas de color alternantes en `nosotros.html` |
| `.ns-inner` / `.ns-inner.visible` | Fade-up de contenido en bandas nosotros |
| `.leadership` | Sección de equipo directivo (portada) |
| `footer` / `.footer-grid` / `.footer-col` / `.footer-bottom` | Pie de página multi-columna |
| `.content-section` | Contenedor de páginas internas |
| `.video-grid` / `.video-card` | Grid de videos |
| `@media (max-width: 768px)` | Breakpoint mobile principal |
| `@media (max-width: 480px)` | Breakpoint mobile pequeño |

### Estilos locales (en `<style>` dentro del `<head>` de cada página)

Úsalos **solo** para componentes que no existen en ninguna otra página:
- `.sesion-accordion` — exclusivo de `cte.html`
- `.ns-texto-lead` — única clase local de `nosotros.html` (las bandas `.ns-bloque` y estilos de valores/equipo están en `styles.css`)
- `.area-hero`, `.funciones-lista`, `.oficinas-grid` — exclusivo de páginas de área

**Nunca** redefinir clases que ya existen en `styles.css` (como `.area-card`) en estilos locales.

**Íconos de contacto:** usar SVG inline en `<span class="contacto-icon">`, no emojis. Ver patrón en cualquier página de área (persona, correo, teléfono).

> **Alerta — bug conocido:** No definir una CSS custom property con `var()` de sí misma (ej. `--midnight: var(--midnight)`). El browser descarta el valor y toda regla que use `var(--midnight)` queda inválida silenciosamente.

---

## 4. Sistema de diseño (Design Tokens)

### Paleta de colores

```css
/* Variables implementadas en styles.css */
:root {
    --guinda:          #56212f;   /* Identidad, títulos, footer bg */
    --guinda-acento:   #9F2241;   /* Énfasis, números, links activos */
    --arena:           #d6d1ca;   /* Fondos de tarjetas, separadores */
    --caramelo:        #c3b08f;
    --caramelo-hover:  #bc955b;
    --caramelo-oscuro: #6b5a44;   /* AA-compliant sobre blanco */
    --caramelo-claro:  #ddc8a4;
    --midnight:        #0C1A2E;   /* Hero oscuro, fondo de ancla */
    --off-white:       #F9F8F5;   /* Fondos cálidos, strip de métricas */
    --texto:           #333333;
    --texto-muted:     #555555;
}
```

### Tipografía

| Elemento | Tamaño desktop | Tamaño mobile | Peso | Tracking |
|---|---|---|---|---|
| Hero H1 | 64px | 40px | 700 | -2.5px |
| Sección H1 | 48px | 32px | 600 | -1px |
| H2 | 32–38px | — | 600–700 | -0.8px |
| H3 | 24px | — | 600 | — |
| Cuerpo | 16px | 16px | 400 | — |
| Hero párrafo | 19px | 16px | 400 | — |
| Label / eyebrow | 11px | — | 700 | +1.8px uppercase |
| Micro / copyright | 12px | — | 400 | — |

Reglas: letter-spacing negativo en headings. `line-height: 1.8` en cuerpos largos. **Sin `text-align: justify`**.

### Espaciado (múltiplos de 8px)

| Token propuesto | Valor | Uso típico |
|---|---|---|
| `--space-xs` | 8px | Gaps internos, padding micro |
| `--space-sm` | 16px | Padding de chips, separadores |
| `--space-md` | 24px | Gap entre elementos de un componente |
| `--space-lg` | 40px | Padding de secciones internas |
| `--space-xl` | 60px | Separación entre secciones |
| `--space-2xl` | 80px | Padding de páginas |
| `--space-3xl` | 100px | Márgenes de hero |

### Bordes y radios

| Elemento | Radio |
|---|---|
| Cards principales | `18px` |
| Cards secundarias | `12px` |
| Badges / chips | `20px` (pill) |
| Botones | `8–10px` |
| Inputs / campos | `8px` |

---

## 5. Componentes del sistema de diseño (actualizado 24 jun 2026)

Clases reutilizables en `styles.css`. Usar estas en lugar de estilos inline cuando sea posible.

### Hero oscuro — variante completa (`index.html`)

```html
<section class="hero">
    <div class="hero-inner">
        <div class="hero-badge">Etiqueta institucional</div>
        <h1>Título principal</h1>
        <p>Subtítulo</p>
        <div class="hero-actions">
            <a href="#" class="btn-primary-dark">CTA primario</a>
            <a href="#" class="btn-secondary-dark">CTA secundario</a>
        </div>
        <div class="hero-scroll" aria-hidden="true"></div>
    </div>
    <div class="hero-glow" aria-hidden="true"></div>
</section>
```

- Fondo: `#0C1A2E` (midnight), full-bleed
- Entrada: animaciones `hero-enter` escalonadas (stagger 150ms por elemento)
- Scroll indicator: dot pulsante animado en loop

### Métricas strip

```html
<div class="metrics-strip">
    <div class="metrics-inner">
        <div class="metric-item">
            <span class="metric-number" data-target="417">0</span>
            <span class="metric-label">Escuelas<br>oficiales</span>
        </div>
        <!-- repetir por cada métrica -->
    </div>
</div>
```

- Requiere el JS de `index.html` (IntersectionObserver + `animateCounter`)
- 4 columnas en desktop, 2×2 en mobile
- Separadores verticales automáticos con `::before`

### Section header

```html
<div class="section-header">
    <div class="section-eyebrow">Categoría · Subcategoría</div>
    <h2 class="section-title">Título de la sección</h2>
</div>
```

- Eyebrow: texto uppercase con líneas laterales (pseudo-elementos `::before` y `::after`)
- Centrado por defecto

### Botones

| Clase | Fondo | Uso |
|---|---|---|
| `btn-primary` | guinda sólido | Fondos claros |
| `btn-secondary` | transparente + borde guinda | Fondos claros |
| `btn-primary-dark` | `#F9F8F5` sólido | **Fondos oscuros (hero)** |
| `btn-secondary-dark` | transparente + borde blanco | **Fondos oscuros (hero)** |

### Hero oscuro — variante compacta (`hero-sm`, páginas internas)

```html
<section class="hero hero-sm">
    <div class="hero-inner">
        <span class="hero-badge">NOMBRE ÁREA · SEPRN</span>
        <h1>Título de la Página</h1>
        <p>Subtítulo descriptivo breve</p>
    </div>
    <div class="hero-glow" aria-hidden="true"></div>
</section>
```

- Idéntico al hero principal pero con `padding` reducido (via `.hero-sm`)
- Usado en `nosotros.html` y todas las páginas de área internas

### Fade-up genérico (`.fade-item`)

Para animar tarjetas en páginas internas, agregar la clase `fade-item` al elemento:

```html
<div class="oficina-card fade-item">...</div>
```

El `script.js` global observa todos los `.fade-item` y les agrega `.visible` al entrar al viewport. No requiere JS adicional por página.

### Skip to content (`.skip-link`)

Primera línea del `<body>` en todas las páginas:

```html
<body>
<a href="#main-content" class="skip-link">Saltar al contenido principal</a>
```

Y en la sección principal:

```html
<section class="content-section" id="main-content" role="main">
```

### Card de área con animación de entrada

Las `.area-card` requieren IntersectionObserver para activar la clase `.visible`:

```javascript
const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.area-card').forEach((c, i) => {
    c.style.transitionDelay = (i * 70) + 'ms';
    obs.observe(c);
});
```

---

## 6. Componentes documentados (originales)

### Header / Nav (estado actual)

```html
<header>
    <nav>
        <div class="logo">SEPRN</div>
        <button class="nav-toggle" aria-label="Abrir menú" aria-expanded="false">
            <span></span><span></span><span></span>
        </button>
        <ul>
            <li><a href="index.html">Inicio</a></li>
            <li><a href="nosotros.html">Nosotros</a></li>
            <li><a href="areas.html">Áreas</a></li>
            <li><a href="cte.html">CTE</a></li>
            <li><a href="contacto.html">Contacto</a></li>
        </ul>
    </nav>
</header>
```

El `script.js` global maneja el toggle del menú hamburguesa (clase `.open` en `nav-toggle` y `nav ul`).

Todas las páginas tienen `class="active"` + `aria-current="page"` en el `<a>` correspondiente.

### Footer

Bloque idéntico en todas las páginas. Si cambia la dirección o el horario, hay que actualizarlo en los ~16 archivos. **Deuda técnica**: considerar extraer a un componente via `fetch()` en el futuro.

### Acordeón CTE (`sesion-accordion`)

```html
<div class="sesion-accordion [active]">
    <button class="sesion-header" type="button" onclick="toggleSesion(this)" aria-expanded="[true|false]">
        <div class="sesion-header-text">
            <h2>[Nombre Sesión] [Ciclo escolar]</h2>
            <p>[Descripción breve]</p>
        </div>
        <div class="sesion-toggle">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"/>
            </svg>
        </div>
    </button>
    <div class="sesion-content">
        <div class="sesion-content-inner">
            <!-- videos (src en activa, data-src en colapsadas), materiales, link SEP -->
        </div>
    </div>
</div>
```

**Estado actual:**
- Solo la sesión más reciente lleva `class="active"` y `aria-expanded="true"`. Las demás tienen `aria-expanded="false"`.
- Los iframes de sesiones colapsadas usan `data-src` (lazy load al abrir el acordeón).
- El JS en `cte.html` cierra todas las demás al abrir una y carga los iframes.
- La animación usa `grid-template-rows: 0fr → 1fr` con `transition: 0.35s ease` (técnica sin `max-height`).

### Grid de materiales (CTE)

Cada material usa `.material-item` con un `.material-icon` SVG (PNG por tipo de archivo), `.material-info` y un `<a href>` con `download`.

- PDF → icono de documento con líneas
- DOCX → icono de documento con W
- PPTX → icono de presentación
- ZIP → icono de caja/archivo comprimido

Los paths de archivos con acentos o espacios deben estar URL-encoded (ej. `S%C3%A9ptima-sesion.zip`, `fase3%20segundo-1.pdf`).

### Mapa SVG (Cobertura)

Hardcodeado en `index.html`. Municipios como `<polygon>` con `data-nombre` y `data-sector`. El tooltip se maneja con JS inline. Soporte touch implementado (`touchstart { passive: false }`, tooltip centrado fijo, auto-cierre 2.8s).

---

## 6. Flujo de actualización de contenido

### Agregar nueva sesión CTE

1. Crear subcarpeta: `pdfs/cte/[nombre]-sesion/` (sin acentos en el nombre de la carpeta).
2. Subir archivos (DOCX, PPTX, PDF, ZIP). Usar nombres URL-friendly (guiones, sin espacios).
3. En `cte.html`:
   - En la sesión anterior: quitar `class="active"`, quitar badge "NUEVO", convertir `src=` → `data-src=` en los iframes.
   - Agregar nuevo bloque `sesion-accordion` con `class="active"` y badge "NUEVO".
4. Hacer commit y push.

### Actualizar equipo directivo

Editar `nosotros.html` (bloque "Equipo de Trabajo") y `areas.html` (campo `area-responsable` de cada tarjeta).

### Agregar nueva página de área

1. Copiar `juridico.html` como plantilla (es la más simple).
2. Actualizar `<title>`, meta description, header, contenido.
3. Marcar `class="active"` en el nav correspondiente.
4. Agregar tarjeta en `areas.html`.
5. Agregar enlace en `nosotros.html` (organigrama).
6. Verificar checklist de nueva página (ver Sección 9).

---

## 7. Integraciones externas

| Servicio | Propósito | Configuración |
|---|---|---|
| Google Analytics 4 | Analítica de visitas | ID: `G-7D68DB8ELW` — en `<head>` de cada página |
| Google Fonts | Tipografía Montserrat | `<link rel="preconnect">` + `<link>` en `<head>` de cada página |
| Google Maps Embed | Mapa en `contacto.html` | URL de embed en el `<iframe>` |
| YouTube Embed | Videos de sesiones CTE | `src` (sesión activa) / `data-src` (colapsadas, lazy load) |
| Portal SEP CTE | Link externo | `https://gestion.cte.sep.gob.mx/insumos/#!/` |
| Facebook | Redes sociales | `https://www.facebook.com/SubNeza` |
| YouTube Channel | Redes sociales | `https://www.youtube.com/channel/UCvDb2DPSJxFyhH3bCPd5D2Q` |
| Google Apps Script | 4 backends independientes | `conferencia-ia.gs` (evento IA), `cursos-coeee-2026.gs` (Jornada Verano), `soporte-remoto.gs` (Soporte OTDE), `formacion-docente.gs` (Centro de Formación Docente) — cada uno Web App con `doGet`/`doPost`, URL embebida como constante en su página correspondiente |
| GmailApp (Apps Script) | Correo de confirmación | Envía HTML con QR; remitente: "Oficina de Tecnología · Neza" (usado por `conferencia-ia.gs`) |
| api.qrserver.com | Generación de QR en correo | URL dinámica con folio codificado; solo en correos de confirmación |
| html5-qrcode v2.3.8 | Escáner QR en `asistencia.html` | CDN `unpkg.com`; modo cámara trasera `environment` |
| Bot de Telegram (API `sendMessage`) | Notificación push de solicitudes, un solo bot compartido por los 4 backends de trámite — el `TELEGRAM_CHAT_ID` de cada proyecto (Script Property, nunca hardcodeado) apunta al chat_id personal de quien la atiende: Alejandro (Mantenimiento/Soporte), Marcos (Cambio de Contraseña/Reset 2FA/Incidencias de Correo), Nancy (Asesorías) — sep 2026. `soporte-remoto.gs` incluye además un link `wa.me` al WhatsApp del solicitante |

---

## 8. Sistema de Registro de Eventos (Junio 2026)

Arquitectura del sistema implementado para la Conferencia IA 2026. Reutilizable para futuros eventos con ajustes mínimos en el Apps Script y la base CCT.

### Diagrama de flujo

```
Visitante
  └── conferencia-ia.html
        ├── js/cct-db.js (autocompletado CCT, 506 registros)
        ├── fetch ?action=cupo  ──────────────────────────────────────┐
        └── POST datos del formulario ─────────────────────────────── Apps Script Web App
                                                                        │   (conferencia-ia.gs)
                                                                        ├── Google Sheets (Registros_IA_2026)
                                                                        └── GmailApp → correo HTML + QR

Operador en puerta (retirado 14 oct 2026, ver CLAUDE.md "Páginas retiradas")
  └── asistencia.html
        ├── PIN local (sessionStorage) — sin red
        ├── html5-qrcode (cámara) o lector físico o tipeo manual
        └── fetch ?action=checkin&folio=...&pin=... ──────────────── Apps Script Web App
                                                                        └── Google Sheets (cols M + N)
```

### Estructura de la hoja `Registros_IA_2026`

| Col | Nombre | Tipo | Notas |
|---|---|---|---|
| A | Fecha | DateTime | `appendRow` inserta objeto `Date` |
| B | Folio | String | `CONF-{SECTOR}-{nn}` o `CONF-{SECTOR}-{nn}-LE` |
| C | Nombre | String | Validado: mín. 3 palabras de ≥ 2 letras |
| D | RFC | String | Regex `[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}` |
| E | Teléfono | String | Máscara `(55) 1234-5678` |
| F | Correo | String | Regex básica de email |
| G | Función | String | docente / director / supervisor / familiar / otro |
| H | CCT | String | Clave del Centro de Trabajo |
| I | Sector | String | De la CCT seleccionada |
| J | Zona | String | De la CCT seleccionada (puede ser vacío) |
| K | Escuela/Unidad | String | Nombre del plantel de la CCT |
| L | Estado | String | `ok` \| `lista_espera` |
| M | Asistencia | String | Vacío → `asistio` al hacer check-in |
| N | Hora_Checkin | String | `HH:mm` formateado; `@STRING@` para evitar reinterpretación |

### Constantes clave del Apps Script

```javascript
const HOJA_NOMBRE  = 'Registros_IA_2026'; // cambiar por evento
const CUPO_SECTOR  = 7;                    // cupo por sector (sin contar SEPRN)
const CORREO_ADMIN = 'adg0086n@dee.edu.mx';
const CHECKIN_PIN  = '2026IA';             // cambiar antes del evento
```

### Decisiones de diseño y limitaciones conocidas

- **PIN en dos capas**: `asistencia.html` valida el PIN localmente (sin red) para mostrar el scanner; el Apps Script también valida el PIN en `?action=checkin` como segunda línea de defensa.
- **Hora como texto**: Google Sheets convierte cadenas `HH:mm` a fracciones de día (float) si la celda tiene formato numérico. Forzar `@STRING@` en la columna N previene esta corrupción.
- **QR por email**: Se genera dinámicamente con `api.qrserver.com`. Requiere que el cliente de correo cargue imágenes externas. iCloud Mail las carga correctamente.
- **iCloud Mail y emojis**: Los clientes de correo de Apple no renderizan caracteres Unicode SMP (U+1F000+) aunque sean HTML entities. Solución: etiquetas de texto puro con estilo CSS.
- **Cupo sector SEPRN**: El sector "SEPRN" (personal interno) no tiene límite de cupo (`CUPO_SECTOR` no aplica).

---

## 9. Bugs y deuda técnica

### Bugs resueltos (Mayo 2026)

| # | Descripción | Archivo(s) | Estado |
|---|---|---|---|
| B1 | GA4 script fuera de `<head>` | Todos los HTML | ✅ Resuelto |
| B2 | `referrerpolicy="strict-origin-when-cross-cross"` (typo) | `cte.html` | ✅ Resuelto |
| B3 | Nav de `contacto.html` omitía "Nosotros" | `contacto.html` | ✅ Resuelto |
| B4 | No había regla CSS para `.active` en nav | `styles.css` | ✅ Resuelto |
| B5 | `target="_blank"` sin `rel="noopener noreferrer"` | Todos los HTML | ✅ Resuelto |
| B6 | Sin menú hamburguesa para móvil | `styles.css` + todos los HTML | ✅ Resuelto |
| B7 | `text-align: justify` en `nosotros.html` | `nosotros.html` | ✅ Resuelto |
| B8 | Color de texto `#000000` | `styles.css` | ✅ Resuelto |
| B9 | Sin `<meta name="description">` | Páginas clave | ✅ Resuelto |

### Resueltos en Fase 1 (junio 2026)

| # | Problema | Archivo(s) | Estado |
|---|---|---|---|
| P1 | Sin `class="active"` en nav de 14+ páginas | Todos los HTML | ✅ `fd707cf` |
| P2 | Sección cobertura rota en mobile (sin media query) | `index.html` | ✅ `9502c7f` |
| P3 | Google Fonts via `@import` (render-blocking) | `styles.css` + todos | ✅ `59086e9` |
| P4 | Contraste subtítulo hero: `#977e5b` (ratio 3.5:1, falla WCAG AA) | `styles.css` | ✅ `59086e9` |
| P5 | Accordion headers son `<div onclick>` (no semántico) | `cte.html` | ✅ `9502c7f` |
| P6 | Sin `aria-current="page"` en ninguna página | Todos los HTML | ✅ `fd707cf` |
| P7 | Touch targets insuficientes en nav mobile | `styles.css` | ✅ `59086e9` |
| P8 | Sin favicon en ninguna página | Todos los HTML | ✅ `fd707cf` |
| P9 | Toggles accordion con caracteres `▼▶` (no fluido) | `cte.html` | ✅ `9502c7f` |

### Resueltos en sesiones posteriores

| # | Problema | Archivo(s) | Estado |
|---|---|---|---|
| P10b | Acordeón `<div onclick>` → `<button>` semántico con `aria-expanded` | `cte.html` | ✅ Fase 1.5 |
| P10c | Toggles `▼▶` → SVG chevron animado con CSS `rotate` | `cte.html` | ✅ Fase 1.9 |
| P10d | Animación acordeón `max-height` → `grid-template-rows` | `cte.html` | ✅ Fase 2.3 |
| P10e | Hero midnight en páginas de área | `*.html` | ✅ jun 2026 |
| P10f | Section headers sistema de diseño en páginas internas | `*.html` | ✅ 24 jun 2026 |
| P10g | `.skip-link` + `role="main"` en páginas de área | `*.html` | ✅ 24 jun 2026 |
| P10h | Tokens `--midnight` y `--off-white` migrados a `:root` | `styles.css` | ✅ 24 jun 2026 |
| P11 | Footer multi-columna (3 cols + barra inferior) en las 13 páginas | Todos los HTML | ✅ 24 jun 2026 |
| P13 | ARIA tabs + `aria-expanded` en formularios de `otde.html` | `otde.html` | ✅ 24 jun 2026 |
| P14 | Mapa SVG sin soporte touch | `index.html` | ✅ 24 jun 2026 |
| P15 | Bug: `--midnight: var(--midnight)` (autorreferencia) dejaba heroes transparentes | `styles.css` | ✅ 24 jun 2026 |
| P16 | `areas.html` y `cte.html` sin hero midnight (inconsistencia visual) | `areas.html`, `cte.html`, `contacto.html` | ✅ 24 jun 2026 |
| P17 | Emojis en `otde.html` (tabs, headings, íconos decorativos) | `otde.html` | ✅ 24 jun 2026 |
| P18 | Emojis 👤/📧/📞 en secciones de contacto de páginas de área | 6 páginas de área | ✅ 24 jun 2026 |
| P19 | URLs portal SEP con `#!/` obsoleto y `www.` incorrecto en `cte.html` | `cte.html` | ✅ 24 jun 2026 |

### Pendientes

| # | Problema | Archivo(s) | Fase |
|---|---|---|---|
| P12 | Footer y nav duplicados en ~16 archivos (sin componente compartido) | Todos los HTML | Deuda técnica |

---

## 10. Checklist para nuevas páginas

Antes de hacer commit de una página nueva:

- [ ] `<html lang="es">`
- [ ] GA4 tag **dentro** de `<head>` (primera línea de `<head>`)
- [ ] `<meta charset="UTF-8">`, `<meta name="viewport" ...>`, `<meta name="description" content="...">`
- [ ] `<title>[Sección] - SEPRN</title>`
- [ ] `<link rel="preconnect">` × 2 + `<link>` de Montserrat
- [ ] `<link rel="icon" href="favicon.svg" type="image/svg+xml">` + `<link rel="icon" type="image/png" sizes="192x192" href="favicon-192.png">` (el PNG es obligatorio — WhatsApp y la mayoría de crawlers de redes sociales no rasterizan favicons SVG para la vista previa del link, ver §23)
- [ ] `<link rel="stylesheet" href="styles.css">`
- [ ] OG tags: `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:image` (usar siempre `https://educaneza.github.io/seprn-sitio/images/og-image.png` salvo que la página tenga una imagen propia más representativa)
- [ ] Primera línea de `<body>`: `<a href="#main-content" class="skip-link">Saltar al contenido principal</a>`
- [ ] Nav completo con los 5 ítems + `nav-toggle` + `class="active"` + `aria-current="page"` en el ítem actual
- [ ] Sección hero: `<section class="hero hero-sm">` con `.hero-badge`, `<h1>`, `<p>`, `.hero-glow`
- [ ] Contenido: `<section class="content-section" id="main-content" role="main">`
- [ ] Secciones internas con `.section-header` + `.section-eyebrow` + `.section-title` (no `.seccion-titulo`)
- [ ] Tarjetas con `class="oficina-card fade-item"` para animación al scroll
- [ ] Footer completo (copiar del template)
- [ ] `<script src="script.js" defer></script>` antes de `</body>`
- [ ] `rel="noopener noreferrer"` en todos los `target="_blank"`
- [ ] Sin `text-align: justify`; texto de cuerpo en `#333333`

---

## 11. Patrón: CCT con autocompletado + fallback manual (Julio 2026)

Implementado primero en `jornada-verano-2026.html`, reutilizado en el formulario de Soporte Técnico Remoto de `otde.html` y en `formacion-docente.html`. Si se necesita en una nueva página, replicar este patrón en vez de inventar uno nuevo.

**Piezas del patrón:**
- `js/cct-db.js` — 506 registros `{cct, nombre, sector, zona, tipo, municipio}`. Cargar con `<script src="js/cct-db.js"></script>` antes del script inline de la página. El campo `municipio` (agregado jul 2026 desde `Catalogo SEPRN direcciones.xlsx`) se autocompleta igual que sector/zona/escuela — **no** se deriva del sector, porque un mismo sector puede abarcar varios municipios (ver mapa SVG de `index.html`); en el fallback manual (CCT no encontrada) el municipio queda vacío, no se le pide al usuario.
- Input de texto con `<ul id="...-suggestions">` absoluto debajo, poblado en el evento `input` (mínimo 3 caracteres, máximo 10 resultados) y navegable con flechas/Enter/Escape.
- Al seleccionar una sugerencia: llenar inputs ocultos `sector-val` / `zona-val` / `escuela-val` y marcar una bandera `cctEncontrada = true`.
- Si el usuario escribe una CCT que no existe (evento `change` sin `cctEncontrada`): mostrar bloque `.manual-fields` con un `<select>` de **Tipo de CCT** primero (Escuela / Zona escolar-Supervisión / Sector educativo-Jefatura / SEPRN, función `*ActualizarTipoCct()`), que decide si se muestran Sector+Zona (escuela/supervision), solo Sector (jefatura) o ninguno de los dos (subdireccion/SEPRN) — reemplaza, desde agosto 2026, al diseño anterior donde `SEPRN` era una opción más dentro del `<select>` de Sector (ese diseño viejo tenía un bug real: una CCT de tipo `jefatura` quedaba forzada a contestar también "Zona", que no le aplica). El `<select>` de Zona sigue poblándose dinámicamente vía `actualizarZonas()` a partir de un mapa `sector → zonas[]` derivado de `CCT_DB`, e `<input>` de Escuela/Unidad sin cambios.
- **Validación por campo, no agrupada**: Tipo de CCT, Sector, Zona y Escuela deben validar y mostrar su propio mensaje de error. Agrupar todo bajo el mensaje del campo CCT es un anti-patrón ya corregido dos veces (`jornada-verano-2026.html` lo resolvió como "BUG 4/5 fix"; `otde.html` lo resolvió en jul 2026) — Sector es obligatorio salvo en SEPRN, Zona solo en escuela/zona escolar.
- El formulario que use este patrón debe llevar `novalidate` en el `<form>` y validación 100% en JS (`onchange`/`onsubmit`), porque los atributos `required`/`type="email"` nativos interceptan el `submit` antes de que corra la validación personalizada.
- **Función/Cargo ramificada por tipo de CCT (agosto 2026)**: `js/cct-db.js` ya traía un campo `tipo` por registro (`escuela|supervision|jefatura|subdireccion`) que antes solo alimentaba el cálculo de dominio de correo (ver §16). La función compartida `otdeOpcionesFuncion(tipo)` (en `cct-db.js`) devuelve la lista de roles válida para ese tipo — escuela: Director(a)/Subdirector(a)/Docente/Personal de apoyo (PAAE); zona: Supervisor(a) Escolar/ATP/PAAE; sector: Supervisor(a) General/ATP/PAAE; SEPRN: Encargado(a) del Despacho/Subjefe(a)/Jefe(a) de Oficina/ATP/Administrativo (PAAE); siempre con "Otro" al final — y el helper de DOM `otdePoblarFuncion(selectId, tipo)` en `otde.html` repuebla el `<select>` de Función conservando la selección previa si sigue siendo válida. Se llama tanto al encontrar la CCT por autocompletado (usa `m.tipo` de `CCT_DB`) como al elegir el Tipo de CCT manual — los 4 formularios que preguntan Función (Alta, Mantenimiento, Asesorías, Soporte) lo usan. No requirió cambios de backend: los `.gs` correspondientes solo validan que `funcion` no venga vacío.

---

## 12. Centro de Formación Docente (Julio 2026 — desplegado en producción)

Nace de sistematizar el flujo real de convocatorias CoEEE (webinars, seminarios, conferencias, cursos autogestivos, acciones formativas, diplomados, proyectos didácticos), antes resuelto con un Google Form distinto por curso y sin seguimiento del ciclo de vida del participante. Diseño discutido y validado con Jorge antes de implementar. Desplegado en el Spreadsheet real `Formacion_Docente_2026_2027`; `jornada-verano-2026.html` hizo cutover a este mismo backend (ver §14).

### Modelo de datos — 3 hojas relacionales en un solo Spreadsheet (no una hoja por curso)

```
Docentes                    Cursos (27 cols, por bloques — 28 sep 2026)       Inscripciones (23 cols, por bloques)
─────────                   ───────────────────────────────────────────       ────────────────────────────────────
RFC (llave, upsert)          1. El curso:  ID_Curso (llave) | Categoria        Registro:     Folio (OTDE-CAP-NNNN) | Fecha_registro
Nombre_completo                 | Nombre | Responsable | Modalidad            Participante: RFC_Docente ──┐FK | Nombre_Docente* | Correo* | Telefono* | Funcion*
Correo                          | Dirigido_a | Descripcion                    Centro:       CCT* | Escuela* | Sector* | Zona*
Telefono                        | Liga_convocatoria                           Curso:        ID_Curso ──┤FK | Nombre_Curso*
CCT                          2. Cuándo:    Fecha_inicio | Fecha_fin           Plataforma:   Registro_externo | Fecha_confirmacion_externa
Escuela                         | Hora_inicio | Hora_fin | Fechas_sesion                    Recordatorios_pendiente | Fecha_ultimo_recordatorio
Sector / Zona / Municipio    3. Inscripción: Visible_desde                     Constancia:   Constancia_recordatorios_enviados
Funcion                         | Fecha_limite_inscripcion                                  Fecha_ultimo_recordatorio_constancia | Constancia_recibida
Fecha_primer_registro           | Hora_limite_inscripcion                                   Fecha_recepcion_constancia | Liga_constancia_drive
Fecha_ultima_actualizacion      | Registro_previo_requerido | Cupo_agotado    Notas
                             4. Validez:   Valida_USICAMM | Valida_PROEEB     * columnas de vista VLOOKUP contra Docentes/Cursos —
                                | Liga_tutorial_constancia                      en vivo, nunca se escriben como valor fijo
                             5. Control:   Activo | Ocultar_historial | Notas
                             6. Automáticas (encabezado gris):
                                Recordatorio_{inicio,medio,webinar}_enviado
```

**`Cursos` e `Inscripciones` se leen por nombre de encabezado, nunca por posición.** `Inscripciones` desde sep 2026 (`indicesPorEncabezado_()`/`columnasInscripciones_()`); `Cursos` desde el 28 sep 2026: `valoresCursos_(hoja)` devuelve cada fila acomodada en el orden de `ENCABEZADOS_CURSOS` (acceso `row[CUR.Fecha_inicio]`, etc.; las constantes `COL_*` se derivan de `CUR`), y las escrituras (banderas `Recordatorio_*_enviado`, `ID_Curso`) buscan la columna real con `colCursos_(hoja, nombre)`. Mover o insertar columnas ya no rompe catálogo, registros ni recordatorios. `obtenerHojaCursos()` agrega al final, por nombre, cualquier encabezado que falte. (`Docentes` sigue leyéndose por posición: no se reordenó.)

Menús de reordenamiento, ambos corridos en producción el 28 sep 2026:
- **"Reordenar columnas de Cursos"** (`reordenarColumnasCursos_()`): mueve columnas completas **en la misma hoja** (`moveColumns`), para conservar formatos, dropdowns y notas, y para que `Cursos!A:C` de las fórmulas de `Inscripciones` siga apuntando bien (renombrar la hoja las habría redirigido al respaldo). Deja antes una copia `Cursos_respaldo_AAAAMMDD` y al final verifica columna por columna.
- **"Reordenar columnas de Inscripciones"**: arma una hoja nueva y la intercambia; la anterior queda como `Inscripciones_respaldo_AAAAMMDD`.

Columnas retiradas el 28 sep 2026 por no tener uso real: `Requiere_codigo_asistencia`, `Codigo_asistencia` y `Visible_hasta` en Cursos (`COLUMNAS_CURSOS_RETIRADAS`); `Estado`, `Codigo_asistencia_capturado` y `Fecha_actualizacion_estado` en Inscripciones. La validación de asistencia con código nunca se construyó. `fdAplicarValidacionCursos_()` pone dropdowns, notas de encabezado y protecciones por nombre de columna.

- **Estados de inscripción por curso (sep 2026, 4 estados desde el 23 sep)**: `evaluarEstadoCurso_(row, ahora)` distingue el periodo de **inscripción** del periodo de **desarrollo** (`Fecha_inicio`/`Fecha_fin`) — un curso puede seguir en marcha con la inscripción ya cerrada. El cierre es un instante, no un día: `momentoCierreInscripcion_()` combina `Fecha_limite_inscripcion` (o `Fecha_inicio` si está vacía) con `Hora_limite_inscripcion` (`horaYMinutos_()` acepta celda de hora de Sheets o texto "14:00"; vacía o ilegible → 23:59, fail-open), y se compara contra la hora real. Estado **abierta** (normal). Estado **agotada**: `Cupo_agotado=TRUE` y aún no llega el cierre — sigue en el catálogo con chip "Cupo agotado", sin registros nuevos. Estado **cerrada**: ya pasó el cierre (gana sobre agotada) pero no `Fecha_fin` — sigue en el catálogo con "Inscripciones cerradas" y sin CTA. Estado **pasado** (`hoy > Fecha_fin`, por día): sale del catálogo vigente y entra al historial (ver abajo). **Del lado servidor**, `doPost()` rechaza un registro **nuevo** a un curso cerrado o agotado (antes solo rechazaba pasados, `docs/QA-NOTES.md #42`); la excepción es agotada + `Registro_externo=Confirmado por docente` (flujo "solo vengo a avisar": esa persona ya tiene lugar en la plataforma). Quien ya tiene folio sí puede volver a avisar. El rechazo ocurre antes de `upsertDocente()` — no escribe nada. El recordatorio a `Pendiente` solo sale en cursos con estado `abierta`. `doGet()` manda además `fecha_limite_inscripcion`, `hora_limite_inscripcion` y `cierre_inscripcion_iso` (instante exacto en UTC) para que la página muestre "Inscríbete hasta" y cierre sola la tarjeta si la hora llega con la página abierta (`estadoEfectivo()`/`vigilarCierres()` en el frontend, cada 30 s; también se revisa justo antes de enviar). `parseFechaSegura_()` hace el parseo fail-open (mismo criterio que `formatearFecha()` con `isNaN` — un dato incompleto o texto libre como "Por definir" nunca oculta ni bloquea un curso por error).
- **Historial "Cursos anteriores" (sep 2026)**: `doGet()` regresa además `cursos_pasados` — hasta `MAX_CURSOS_PASADOS` (6) cursos en estado "pasado", ordenados por `Fecha_fin` descendente. **No depende de `Activo`** (desde el 23 sep 2026): era costumbre apagar un curso al terminar y eso lo borraba también del historial; para excluir uno (prueba, cancelado) está `Ocultar_historial=TRUE`. El tope y el orden se calculan en el backend (no en el frontend) porque `fecha_fin` llega ya formateada como texto `dd/MM/yyyy` (no ordenable) — el backend todavía tiene el `Date` real antes de formatear. A diferencia del catálogo vigente, `cursos_pasados` **no** pasa por `dentroDeVentanaVisible()`: esa ventana controla la aparición/desaparición de cursos vigentes, no aplica a un curso que ya cerró su periodo de desarrollo. En el frontend, `renderCursosPasados()` pinta las mismas tarjetas de `CATEGORIA_STYLE` pero de solo lectura (`.curso-card-historial`, `filter: grayscale(85%)` + `pointer-events: none`, sin CTA ni "Leer más") en `#cursos-pasados-wrap`, que se muestra siempre que haya al menos un curso pasado — **coexiste** con `#catalogo-vacio` (no lo reemplaza) y aparece tanto si hay cursos vigentes como si no, a propósito, para que el docente vea qué se ha ofrecido antes.
- **Validez oficial USICAMM/PROEEB (sep 2026)**: `Valida_USICAMM`/`Valida_PROEEB` son dos banderas TRUE/FALSE independientes — un curso puede tener una, otra, ambas o ninguna. Se muestran como una sola etiqueta combinada (`.cc-valida-badge`, esquina superior derecha de la tarjeta, espejo de `.cc-sel-badge`): "USICAMM", "PROEEB" o "USICAMM · PROEEB" si ambas aplican. A diferencia de `.cc-sel-badge`, es siempre visible cuando aplica (no depende de si la tarjeta está seleccionada), y se conserva también en las tarjetas del historial — sigue siendo información útil como referencia pasada.
- **Rechazo server-side de registros a cursos pasados (sep 2026)**: la UI ya deja de ofrecer el clic en un curso pasado, pero eso no protege contra una llamada directa al endpoint. `doPost()` ahora busca la fila del curso con `obtenerFilaCurso_()` (antes `existeCurso()`, que solo regresaba un booleano) y, si `evaluarEstadoCurso_()` marca `esPasado`, rechaza el registro con un error explícito antes de tocar `Docentes`/`Inscripciones`.

- **Upsert en `Docentes`**: si el RFC ya existe, se actualizan sus datos y `Fecha_ultima_actualizacion`; si no existe, se agrega. **Un valor nuevo vacío nunca sobrescribe uno bueno que ya hubiera** (`valorOMantener()`) — importante para migraciones históricas incompletas (ej. la de Jornada Verano, que no capturaba Teléfono).
- **Catálogo dinámico + aparición programada**: `Cursos` la administra OTDE a mano. El `doGet` regresa las filas con `Activo=TRUE` **y**, si `Visible_desde` está llena, a partir de ese día (`dentroDeVentanaVisible()`, por año/mes/día vía `soloFecha()`, evaluado en cada visita, sin trigger). `Activo=FALSE` siempre gana. `Visible_hasta` se retiró el 28 sep 2026: escondía el curso por completo y se estaba usando por error para cerrar inscripciones (eso es `Fecha_limite_inscripcion`).
- **Orden del catálogo en la página (28 sep 2026)**: `ordenarCatalogo()` en `formacion-docente.html` pinta primero lo que acepta registro (abierta), luego cupo agotado y al final cerrada; dentro de cada grupo, el curso agregado más recientemente a la hoja va primero (el API entrega el orden de la hoja). Las ligas http(s) escritas en `Descripcion` se vuelven clicables y cortas (`pintarTextoConLigas()`), y `.cc-desc` usa `overflow-wrap: anywhere` para que una liga larga no se salga de la tarjeta.
- **Prueba social real**: `doGet` también manda `inscritos` (conteo de `Inscripciones` por `ID_Curso`, `contarInscritosPorCurso()`) — el frontend solo lo muestra si es mayor a 0, nunca un número inventado.
- **`Descripcion`/`Dirigido_a` (sep 2026, opcionales)**: propósito/objetivo del curso y público objetivo, texto libre, se muestran en la tarjeta del catálogo (`.cc-desc` y una pill con ícono de audiencia) solo si están llenas. `Fecha_inicio`/`Fecha_fin` admiten además texto libre (ej. "Por definir") para cursos sin fecha confirmada — `formatearFecha()` detecta con `isNaN` cuando el valor no es una fecha real y devuelve el texto tal cual en vez de una fecha falsa (ver `docs/QA-NOTES.md #27`).
- **Sin gestión de constancias**: los webinars/seminarios no las emiten (salvo conferencias UNETE) y en los demás programas la emite la plataforma de CoEEE. OTDE solo registra participación para estadística propia.
- **Deduplicación de inscripción**: antes de insertar en `Inscripciones`, se busca si ya existe la combinación (RFC, ID_Curso); si existe, se regresa el folio original con `duplicado:true`.

### Registro previo externo (paso condicional, no global)

A diferencia de `jornada-verano-2026.html` (que siempre manda a un solo portal CoEEE), aquí el catálogo mezcla categorías con y sin cupo real. `Registro_previo_requerido=TRUE` en un curso (más `Liga_convocatoria` llena) hace que el wizard inserte un paso intermedio — lista esa convocatoria, exige abrir el link y confirmar "ya me registré" antes de pasar al formulario de OTDE. Si ningún curso seleccionado lo requiere, no aparece ningún paso extra. Detalle de implementación en `docs/DESIGN_SYSTEM.md`.

### Doble registro: seguimiento de la inscripción real en la plataforma externa (sep 2026)

El paso anterior resuelve que el docente **llegue** a la plataforma externa; esta pieza resuelve
que OTDE sepa si de verdad **completó** su inscripción ahí — el hueco que Jorge señaló: muchos
docentes se registran en el formulario de OTDE pero nunca terminan su alta en Aula Digital (o al
revés, se inscriben directo en la plataforma sin pasar por OTDE, y OTDE nunca se entera).

- **Confirmación ligera, no verificación contra la plataforma**: cuando el curso tiene
  `Liga_convocatoria`, el wizard pregunta "¿Ya te llegó el correo de bienvenida del curso?" — esa
  confirmación de bienvenida de la plataforma externa es la señal acordada con Jorge (visual,
  sin subir archivos ni cruzar contra ninguna lista de inscritos real). "Todavía no" no bloquea
  el registro en OTDE, solo dispara el seguimiento de abajo.
- **`Registro_externo` en `Inscripciones`** (uno de 3 valores fijos, `REGISTRO_EXTERNO` en el
  `.gs`): `No aplica` (el curso no tiene `Liga_convocatoria`), `Pendiente` (el docente dijo
  "todavía no") o `Confirmado por docente` (dijo "sí" en el formulario, o confirmó después por el
  correo de recordatorio — ver abajo). `mejorarRegistroExterno_()` es la única función que
  escribe esta columna: un reenvío del mismo folio solo puede **mejorar** el estado (vacío/
  Pendiente → Confirmado), nunca degradarlo ni duplicar el folio.
- **Entrada directa para quien se inscribió primero en la plataforma**: `?curso=ID` en la URL
  precarga ese curso, y un enlace "¿Ya te inscribiste? Avísanos aquí" en el catálogo cubre a
  quien llegó a la plataforma por otro medio (oficio, WhatsApp, redes de CoEEE) sin pasar primero
  por OTDE.

**Recordatorio automático + confirmación de un toque, solo para `Pendiente`:** un correo
individual (agrupado por docente si tiene varios cursos pendientes, `MAX_RECORDATORIOS_PENDIENTE
= 2` por inscripción, nunca el mismo día del registro) sale al día siguiente del registro y de
nuevo a `DIAS_ANTES_CIERRE_RECORDATORIO` (2) días o menos del cierre de inscripción
(`decidirRecordatorioPendiente_()`), solo para cursos `Activo=TRUE` con inscripción abierta, con
la misma reserva de cuota que los avisos en lote (`reservaCuota_()`, ver "Recordatorios automáticos por correo" abajo). El correo trae
dos botones por curso: "Ir a inscribirme" (la `Liga_convocatoria`) y "Sí, ya me llegó", firmado
con `HMAC-SHA256` del folio (`tokenConfirmacion_()`, secreto propio del proyecto en Script
Properties, generado solo — la firma es lo único que impide confirmar el folio de otra persona
adivinándolo). Ese botón abre `formacion-docente.html?confirmar=<folio>&t=<firma>`, que
`doGet` enruta a `confirmarDesdeCorreo_()` — responde solo el nombre del curso (sin nombre, RFC
ni correo del docente), valida la firma, y llama a `mejorarRegistroExterno_()` bajo el mismo
`LockService` que `doPost`. Columnas `Recordatorios_pendiente`/`Fecha_ultimo_recordatorio`
llevan la cuenta para no reenviar de más.

### Candado contra folios duplicados (sep 2026)

`doPost()` toma `LockService.getScriptLock()` alrededor de **todo** el registro (lectura del
folio máximo, upsert en `Docentes`, inserción en `Inscripciones`) — antes la única protección era
que el propio cliente manda un `POST` por curso en serie, lo que no protege contra dos
*clientes* distintos registrándose casi al mismo tiempo. Ese hueco real produjo un folio
duplicado en producción antes de este fix — ver `docs/QA-NOTES.md #31`. El mismo candado protege
también "Reordenar columnas de Inscripciones" y `confirmarDesdeCorreo_()`, para que ninguno se
cruce con un registro a la mitad.

### Recordatorios automáticos por correo

Tres avisos calculados a partir de las propias fechas del curso, sin marcar nada a mano (reglas ajustadas con Jorge, ago 2026):

| Aviso | Se dispara | Requiere |
|---|---|---|
| "Empieza en 1 día" | 1 día antes de `Fecha_inicio`, cursos de varios días **siempre** + cursos de un solo día **sin** `Hora_inicio` (fallback) | — |
| "Vas a la mitad" | Al cruzar el punto medio `Fecha_inicio`/`Fecha_fin`, solo cursos de 30+ días | — |
| "Empieza en 30 minutos" | Entre 20 y 40 minutos antes del inicio exacto, cualquier curso (de uno o varios días) | `Hora_inicio` capturada |

Un curso de varios días con `Hora_inicio` capturada recibe el primero y el tercero — son avisos independientes, uno no sustituye al otro (aviso temprano + empujón el mismo día). Un curso de un solo día con `Hora_inicio` recibe **solo** el tercero (el primero se salta para no duplicar con un aviso tan cercano). Cada aviso se manda **en BCC a todos los inscritos, troceado en lotes de `MAX_DESTINATARIOS_POR_CORREO=45`** (límite de destinatarios por mensaje de Gmail), con una plantilla HTML propia (`construirCorreoHtml()`, con la paleta institucional — ver ejemplo en `docs/DESIGN_SYSTEM.md`). La cuota diaria de `MailApp` se cuenta **por destinatario** y la comparten TODOS los Apps Script de la cuenta de Google: antes de cada lote `enviarCorreoLote()` revisa que, tras mandarlo (`lote.length + 1`, por el `to` a la propia cuenta), siga libre la reserva de `reservaCuota_()`; si no cabe el lote completo, lo recorta a lo que quede (desde el 28 sep 2026; antes lo saltaba y desperdiciaba el sobrante). **Envío parcial sin duplicar** (sep 2026): cada aviso lleva una `claveSeguimiento` (`<idCurso>_INICIO`/`_MEDIO`/`_WEBINAR`) y los destinatarios que ya lo recibieron se anotan en la Script Property `LOTE_ENVIADOS_<clave>` (huella MD5 corta por correo, `huellaCorreo_()`); las corridas siguientes solo mandan a los que faltan, y la bandera `Recordatorio_*_enviado` se marca únicamente cuando llegó a todos. Tope ~630 destinatarios por aviso (`MAX_BYTES_SEGUIMIENTO_LOTE`): si no cabe, se detiene sin mandar lotes que no pueda anotar, se da por concluido y avisa a Jorge (`avisarSeguimientoLleno_()`). La propiedad se borra al completar o al resignarse (`limpiarSeguimientoLote_()`). `esEmailValido_()` descarta antes de trocear direcciones con formato inválido (incluido un dominio con punto final). Detalle en `docs/QA-NOTES.md #38`-`#40`.

**"A quien alcance" (decisión de Jorge, 28 sep 2026).** La cuota (~100 destinatarios/día) no alcanza para eventos grandes; el aviso seguro es el calendario del docente (ver "Calendario y comprobante" abajo) y el correo es respaldo:
- **Reserva**: `RESERVA_CUOTA_CORREO = 50` libres para Mantenimiento/Asesorías/Correo/Soporte (antes 30), así que Formación Docente usa como máximo ~50/día. Los días con un aviso de 30 min pendiente (`hayAvisoUrgentePendienteHoy_()`: curso con `Hora_inicio` que empieza hoy y aún sin enviar), todo lo demás de Formación Docente deja además `RESERVA_AVISO_30MIN = 20` para él (`reservaCuota_(esAvisoUrgente)`); el aviso de 30 min se manda con `esAvisoUrgente=true`. Aplica también a los envíos individuales (pendientes de registro externo, constancia).
- **Sin reintentos días después**: "empieza mañana" sale el día anterior y, a quien no alcanzó, el día de inicio como "empieza hoy"; después se da por cerrado (se quitó el "ya inició"). "Vas a la mitad" solo sale ese día. El de 30 min reintenta cada 15 min solo durante el día de inicio: en cursos de varios días se cierra al terminar ese día (antes, sin `Hora_fin`, seguía mandando "ya comenzó" diario hasta `Fecha_fin`, `docs/QA-NOTES.md #47`).
- **Sorteo + prioridad** (`ordenarParaEnvio_()`): los pendientes se revuelven en cada corrida (antes, orden de la hoja: siempre los mismos primeros inscritos) y el aviso de 30 min va primero a quien no recibió "empieza mañana" (`clavePrioridad = <idCurso>_INICIO`).

El aviso de "30 minutos" necesita precisión de minutos, así que su disparador corre **cada 15 minutos** (no cada hora como antes) — requiere volver a correr el menú "OTDE Formación → Instalar recordatorios automáticos" después de desplegar una nueva versión, porque `instalarRecordatoriosAutomaticos()` borra y recrea ambos activadores en cada corrida (antes solo los creaba si faltaban, así que un cambio de intervalo no se aplicaba solo). `enviarRecordatoriosDiarios()` además llama a `verificarActivadoresInstalados()` al inicio, que manda un correo de alerta a Jorge (máximo una vez al día, vía `PropertiesService`) si alguno de los dos activadores desapareció.

**Diseño del correo y protección de respuestas (ago 2026):** `construirCorreoHtml()` genera un correo con header midnight/guinda, chip de categoría, caja de detalle del curso, botón CTA a la convocatoria/acceso, y un footer con 3 íconos de redes (Facebook `facebook.com/SubNeza`, YouTube del canal institucional, Canal de WhatsApp de OTDE — mismas URLs reales que usa el footer del sitio, constante `REDES_SOCIALES`). Todo el HTML declara `<meta charset="utf-8">` explícito — sin eso los acentos se corrompen en clientes/visores que no respeten el charset de la cabecera MIME (ver `docs/QA-NOTES.md #7`). `enviarCorreoLote()` manda con `replyTo: CORREO_REPLY_TO_INSTITUCIONAL` (`otde.nezahualcoyotl@dee.edu.mx`) porque `Session.getEffectiveUser().getEmail()` — el remitente real — resuelve a esa dirección como *alias* de la cuenta de Gmail que en realidad es dueña del proyecto de Apps Script; sin `replyTo` explícito, un "Responder" del destinatario habría ido a esa cuenta de Gmail en vez de a la institucional. Mismo patrón de `replyTo` que ya usan `mantenimiento.gs`/`asesorias.gs`.

### Diagrama de flujo

```
Docente
  └── formacion-docente.html  ◄──────────────────────────  jornada-verano-2026.html (cutover, §14)
        ├── fetch doGet ────────────────────────────────────────── Apps Script Web App
        │     (catálogo Activo=TRUE + ventana de fecha + inscritos)  (formacion-docente.gs)
        ├── selecciona 1+ cursos (multi-select)
        ├── [paso condicional] registro previo externo si aplica
        └── POST secuencial por curso, uno a la vez  ──────────────►├── LockService (folio sin duplicados, §candado)
                                                                     ├── upsert en Docentes (valorOMantener)
                                                                     ├── dedupe + folio en Inscripciones
                                                                     └── Google Sheets

                                    Disparadores de tiempo (independientes de doGet/doPost)
                                    ├── enviarRecordatoriosDiarios() — 1x/día
                                    └── enviarRecordatoriosWebinar() — cada 15 min
```

### Calendario y comprobante en la confirmación (28 sep 2026)

Como la cuota de correo no alcanza para todos, la pantalla final del registro (`mostrarConfirmacion()` en `formacion-docente.html`) le da al docente su propio aviso, generado en el navegador y sin tocar la cuota:
- **Agregar a mi calendario**: liga de Google Calendar (`action=TEMPLATE`, un evento por liga) y un `.ics` (`construirIcs()`) con alarmas `VALARM` 1 día y 30 min antes, que respetan Outlook (`@dee.edu.mx`) y los calendarios de iPhone/Android. Hora en UTC con `ZONA_MX = -06:00` (sin horario de verano). `eventosCalendario()`:
  - Con `Hora_inicio`: un evento con hora; dura hasta `Hora_fin` o `DURACION_DEFAULT_MIN` (90) si no está capturada.
  - Sin hora: evento de día completo con aviso a las 9:00 del día anterior.
  - **Sin hora = autogestivo (12 oct 2026)**: `eventosSinHora()` agenda "Inicia", cada fecha de `Fechas_sesion` estrictamente entre inicio y fin como "Avance N de M: revisa tus actividades de…" (no "Sesión") y "Último día". Sin avances capturados y con `DIAS_MIN_AVISO_MITAD` (14) días o más de duración, agrega "Vas a la mitad" en el punto medio (`diaMitadIso()`), que reemplaza en el calendario al correo de mitad de curso. Se detecta por la falta de `Hora_inicio`, no por la categoría (`ACF-2627-002` es "Acción formativa" y es autogestivo). En la tarjeta, `textoCuandoCurso()` muestra el periodo en vez de la lista de fechas, y el texto de ayuda habla de avance y cierre.
  - Con `Fechas_sesion` y hora (`fechasSesion_()` en el `.gs` convierte "7/10, 14/10, 21/10" en fechas ISO, con cruce de año; el API las manda en `fechas_sesion`): un evento por sesión, un `.ics` con todas y un botón de Google por fecha.
  - Si `Fecha_fin` cae después de la última sesión (o no hay sesiones), se agrega un evento "Último día" con aviso una semana y un día antes.
  - **Botón recomendado según el dispositivo (29 sep 2026)**: `plataformaCalendario()` lee `navigator.userAgent` (`android` / `ios`, incluido iPadOS por `maxTouchPoints` / `escritorio`). En Android el `.ics` casi nunca se importa (Google Calendar no lo abre desde el celular, salvo Samsung), así que se marca Google y, con sesiones, sus botones por fecha van primero; en iPhone Safari abre el `.ics` directo en Calendario, así que se marca el `.ics`; en computadora no se marca ninguno y se agrega "¿Usas Gmail? … ¿Usas Outlook o tu correo @dee.edu.mx? …". Cada botón dice para quién es (`contenidoBotonCal()`: "Android · Gmail", "iPhone · Outlook · computadora"). Sin logotipos de marca a propósito (Apple no permite el suyo; sitio institucional).
  - **Varios cursos (29 sep 2026)**: con 2+ cursos con fechas, `crearBloqueTodosCalendario()` pone arriba de las tarjetas un solo `.ics` con los eventos de todos ("Todos mis cursos"); las tarjetas conservan sus botones individuales. No se muestra en Android (mismo motivo de arriba). También aplica a `?calendario=ID1,ID2`.
- **Folio** con botón "Copiar", fecha y hora (`textoCuandoCurso()`), **comprobante PNG** dibujado en canvas (`guardarComprobante()`; en celular abre "Compartir", en computadora se descarga) y **"Enviármelo por WhatsApp"** (`wa.me/?text=`).
- **Liga para quien ya se inscribió**: `formacion-docente.html?calendario=ID[,ID2]` (`mostrarSoloCalendario()`) muestra solo los botones de calendario del curso, sin folio ni registro. Pensada para compartirse por WhatsApp/oficio cuando se capturan sesiones después de que la gente se inscribió.

El API expone `hora_inicio`, `hora_fin` y `fechas_sesion` en `construirCursoApi_()`. Sin esos campos, la página agenda solo el día de inicio, como evento de día completo.

### Recordatorio y carga de constancia (conferencias UNETE, sep 2026)

Resuelve un caso puntual, no una regla general del catálogo: el "Ciclo de Conferencias
Virtuales de UNETE" se transmite por YouTube y UNETE emite constancia de participación si el
docente completa un trámite en su propio sitio — a diferencia del resto de Formación Docente
("Sin gestión de constancias" arriba), aquí OTDE sí necesita una copia digital de esa constancia.

- **Activación opt-in por curso, no un tipo nuevo**: la sola presencia de la columna nueva
  `Liga_tutorial_constancia` en `Cursos` (liga al tutorial de UNETE para tramitar la constancia)
  activa todo el mecanismo para ese curso — el resto del catálogo, con esa columna vacía, sigue
  igual que siempre. Columna nueva `Hora_fin` (opcional): hora en que termina la conferencia,
  usada para calcular el momento exacto del primer recordatorio; sin ella se asume que termina a
  las 23:59 de `Fecha_fin` (fail-open, mismo criterio que el resto de horas opcionales de esta
  hoja).
- **Doble liga en el correo de aviso ya existente**: `lineaTutorialConstancia_()` agrega el link
  al tutorial de UNETE al mismo correo de "empieza en 1 día"/"empieza en 30 minutos" (solo si
  `Liga_tutorial_constancia` está llena) — no es un correo aparte.
- **Recordatorio post-conferencia** (`enviarRecordatoriosConstancia_()`, llamado desde
  `enviarRecordatoriosWebinar()` — reusa esa cadencia de 15 min en vez de instalar un disparador
  nuevo): recordatorio 1 en cuanto `ahora >= finConferencia_()`; recordatorio 2 desde el día
  siguiente de terminada la conferencia, si aún no llega la constancia **y nunca el mismo día
  calendario que el recordatorio 1** (`Fecha_ultimo_recordatorio_constancia` < hoy). Si el 1 salió
  tarde por falta de cuota, el 2 espera al día siguiente de ese envío (`docs/QA-NOTES.md #41`).
  Un correo individual por folio. Cuando la cuota llega a `RESERVA_CUOTA_CORREO`, el recorrido ya
  no la vuelve a consultar y solo cuenta los pospuestos. Columnas nuevas en `Inscripciones`
  (`Constancia_recordatorios_enviados`, `Fecha_ultimo_recordatorio_constancia`), mismo patrón de
  conteo con tope (`MAX_RECORDATORIOS_CONSTANCIA=2`) que `Recordatorios_pendiente` del doble
  registro.
- **Ventana de carga**: abierta los días 0 a 6 desde `Fecha_fin`, cerrada a partir del día 7
  (`ventanaConstanciaAbierta_()`, `DIAS_LIMITE_CONSTANCIA=7` — era 2 hasta el 22 sep 2026; se
  amplió porque con la cuota compartida de `MailApp` los recordatorios de una conferencia grande
  tardan más de un día en salir completos) — se revalida tanto al mostrar el
  formulario (`constanciaInfo_()`) como al recibir el archivo (`subirConstancia_()`), nunca solo
  del lado del cliente.
- **Liga firmada distinta a la del doble registro**: `tokenConstancia_()`/`ligaConstancia_()`
  firman `'constancia:' + folio` (no solo el folio, como `tokenConfirmacion_()`) — a propósito,
  para que ninguna de las dos ligas sirva para la otra acción. Abre
  `formacion-docente.html?subirConstancia=<folio>&t=<firma>`, ruteado en `doGet`/`doPost` igual
  que la confirmación del doble registro.
- **Carga a Drive**: mismo patrón base64 → `Utilities.base64Decode` → `DriveApp.createFile()`
  que `mantenimiento.gs` (oficios) — carpeta propia "Constancias de Conferencias", compartida
  "cualquiera con el link, ver". `Inscripciones` se actualiza con `Constancia_recibida` (Sí/No),
  `Fecha_recepcion_constancia` y `Liga_constancia_drive`.
- **`formacion-docente.html`**: sección `#paso-subir-constancia` (`mostrarSubirConstancia()`/
  `enviarConstancia()`) — antes de mostrar el formulario, pide `constanciaInfo` para no ofrecer
  la carga si ya se recibió o si el plazo ya venció.
- **Gotcha de despliegue (encontrado en la prueba E2E real, sep 2026)**: el `.gs` y el `.html` se
  despliegan por caminos completamente distintos (Apps Script vs. `git push` a GitHub Pages) —
  redesplegar uno no implica que el otro esté publicado. Además, la primera vez que un proyecto
  de Apps Script toca un servicio nuevo (aquí, `DriveApp`), el redespliegue de una versión nueva
  **no** re-dispara el consentimiento de permisos por sí solo — hace falta correr una vez, desde
  el editor, una función que lo use (los nombres de función que terminan en `_` no aparecen en el
  selector de "Ejecutar" del editor, hay que exponer una envoltura temporal sin guion bajo) para
  que aparezca el enlace de "otorgar permisos".

### Alimentación de la Bitácora OTDE (`?action=cursosMes`, oct 2026)

`doGet ?action=cursosMes&mes=AAAA-MM&token=…` (`fdListarCursosMes_`, solo lectura) devuelve los
cursos cuyo desarrollo (`Fecha_inicio`–`Fecha_fin`) se cruza con el mes, para que
`apps-script/bitacora.gs` cree sus actividades (§26). Excluye `Ocultar_historial=TRUE` y cursos
con `Fecha_inicio` que no es fecha ("Por definir"); sin `Fecha_fin`, el curso se toma como de un
día (`sinFechaFin: true`). Por curso: datos de `Cursos`, `np` (columna `NP_planeacion`, opcional,
acepta "N.P. 13"), inscritos, `porSector`, `porFuncion` y, si tiene `Liga_tutorial_constancia`,
las constancias con `Constancia_recibida = Sí`. Usa el mismo `PANEL_TOKEN` que los demás
backends, configurado desde el menú "OTDE Formación → Configurar token del panel (Bitácora OTDE)"
(`fdConfigurarTokenPanel`, cuadro de diálogo, QA-NOTES #14/#25).

### Ciclo escolar y archivado

Un Spreadsheet por ciclo (`Formacion_Docente_2026_2027`), con el `.gs` bound a él vía `CICLO_ESCOLAR = '2627'` (afecta el prefijo del `ID_Curso`). Al cerrar el ciclo: duplicar el Spreadsheet completo, actualizar la constante y volver a desplegar.

### Fases futuras (no implementadas aún)

Las columnas `Requiere_codigo_asistencia` / `Codigo_asistencia` en `Cursos` y `Codigo_asistencia_capturado` en `Inscripciones` ya existen en el modelo para cuando se active:
- **Validación de asistencia en webinars** vía código de cierre anunciado al final de la transmisión.
- **Dashboards por sector/zona** vía Looker Studio conectado directo a la hoja (sin construir autenticación/login propios) — decisión previa a confirmar con Jorge si en algún momento se prefiere algo más custom.

**No es lo mismo que la validación de CCT en la pestaña "Licencias Office" de `otde.html`**: esa usa un CSV/Sheet publicado distinto (base de licenciamiento, no `cct-db.js`) y corre del lado del instalador `.bat`/`.exe`, no en el navegador.

## 13. Bugs reales corregidos (julio 2026) — ver también `docs/QA-NOTES.md`

Cinco bugs concretos detectados y corregidos en esta ronda, documentados con causa raíz en `docs/QA-NOTES.md` para no reintroducirlos: (1) `fetch()` sin timeout → botón congelado indefinidamente, presente en 4 archivos (`formacion-docente.html`, `jornada-verano-2026.html`, `otde.html`, `asistencia.html`) antes de corregirse en todos; (2) `appendRow([])` inválido en Apps Script, en 2 archivos; (3) `new Date('YYYY-MM-DD')` corre la fecha un día por interpretarse como UTC; (4) upsert que sobrescribía datos buenos con vacíos en migraciones; (5) cuota de `MailApp` compartida entre todos los Apps Script de la cuenta, no por proyecto.

## 14. Cutover de Jornada Verano 2026 a Formación Docente (julio 2026) — página retirada 13 jul 2026

**Nota (13 jul 2026):** `jornada-verano-2026.html` e `instructivo-jornada-verano-2026.html` se eliminaron del sitio porque cerró el periodo de inscripciones. Esta sección queda como registro histórico de la decisión de arquitectura (por qué compartía backend con Formación Docente); ya no describe una página en producción.

`jornada-verano-2026.html` dejó de usar su propio backend (`apps-script/cursos-coeee-2026.gs`, que queda desplegado pero congelado como archivo histórico) y pasó a reportar a `apps-script/formacion-docente.gs`, el mismo backend del Centro de Formación Docente. Los 5 cursos de la Jornada se dieron de alta en la hoja `Cursos` vía `asegurarCursosVerano()`/`migrarJornadaVerano()` (menú "OTDE Formación → Migrar Jornada Verano 2026", idempotente). Acoplamiento que existió mientras la página vivió: el wizard resolvía `id_curso` por **nombre exacto** contra el catálogo — editar el texto del `Nombre` de esos 5 cursos en Sheets, o poner `Activo=FALSE`, rompía el registro en silencio mientras la página siguiera publicada.

## 15. Mantenimiento y Asesorías: webform que complementa el oficio, no lo sustituye (agosto 2026)

Antes de estos dos entregables, ambos trámites llegaban por oficio en papel/PDF y alguien de
OTDE lo transcribía a mano a un control en Excel/Sheets. La decisión de arquitectura clave,
confirmada con Jorge en ambos casos: **el oficio sigue siendo el respaldo oficial** — el
webform no lo reemplaza, lo complementa (se adjunta como PDF/foto en vez de viajar solo en
papel) y digitaliza la captura de datos que antes se tecleaba a mano.

Mismo patrón en los dos (`apps-script/mantenimiento.gs`, `apps-script/asesorias.gs`), calcado
del ya probado `soporte-remoto.gs`:

- Sheet propio (no comparten spreadsheet con nada más), hoja `Solicitudes` con folio
  secuencial (`OTDE-MAN-####` / `OTDE-ASE-####`) y estatus inicial `Pendiente de validar` — no
  caen directo a producción, Jorge revisa el oficio adjunto antes de promover a mano al
  control real (`seguimiento` del sistema de Reportes de Visitas para Mantenimiento; el Excel
  de asesorías para Asesorías — ninguno de los dos sistemas de control real se tocó ni se
  integró automáticamente, es una decisión deliberada para no arriesgar sistemas en producción
  ajenos a este entregable).
- Hoja `Contactos_Zona_Sector` (Sector, Zona, Correo, Teléfono) que Jorge mantiene a mano —
  puede tener una fila de Zona específica y otra de Sector (de respaldo, sin Zona) para el
  mismo Sector; `manBuscarContactosZonaSector()`/`aseBuscarContactosZonaSector()` (agosto 2026,
  plural a propósito) busca ambas y las agrega en copia (CC) del correo al solicitante, no solo
  la primera que encuentra. Además del correo, avisa por Telegram y por correo a quien atiende
  el trámite (Alejandro en Mantenimiento, Nancy en Asesorías — sep 2026, ver §19).
- El oficio adjunto se sube en base64 desde el cliente (`FileReader.readAsDataURL`), se
  decodifica en `doPost` con `Utilities.base64Decode` y se guarda en una carpeta de Drive
  dedicada por trámite, compartida "cualquiera con el link, solo ver".
- Mismo patrón de CCT con autocompletado + fallback manual que el resto del sitio (§11),
  prefijos `man`/`ase` en los IDs para no chocar entre tabs.

Asesorías añade una validación de negocio propia: la asesoría de Banco de Materiales/Chuka
requiere que la escuela ya haya recibido mantenimiento con esos recursos instalados. No hay
forma de validarlo automáticamente sin integrar con el sistema de Reportes de Visitas (fuera de
alcance — y la mayoría de escuelas ya atendidas lo fueron antes de que existiera el webform de
Mantenimiento, así que cruzar contra datos parciales sería peor que no cruzar nada). En su
lugar, el formulario pide una casilla de confirmación obligatoria — pero **solo cuando el tipo
de asesoría es Banco de Materiales/Chuka**.

**El selector de "Tipo de asesoría" creció por primera vez (ago 2026)**: se agregó "Excel
básico para personal administrativo" como segundo tipo — a diferencia de Banco de
Materiales/Chuka (post-mantenimiento, requiere confirmación previa), es una solicitud
proactiva de ATP de zona/sector, directores, subdirectores y administrativos, sin ese
requisito. `aseToggleTipoAsesoria()` en `asesorias.html` muestra/oculta y activa/desactiva la
casilla de confirmación según el tipo elegido, con el mismo condicional replicado en
`aseValidarCampos()` del backend. Excel básico agrega en su lugar un checklist opcional de 6
temas sugeridos (guardados en la columna `Temas de Excel`, agregada al final del Sheet, mismo
criterio de no correr columnas existentes) y reusa el campo "Observaciones" ya existente como
texto libre para necesidades específicas. El oficio de solicitud sigue siendo obligatorio para
ambos tipos.

**Cierre automático del ticket (agosto 2026).** El hallazgo de QA "nadie le avisa al
solicitante cuando su ticket se resolvió" se cerró con un trigger `onEdit` **instalable** (no
un trigger simple — esos corren sin autorización y no pueden llamar `MailApp`) en cada
proyecto: `manOnEditCierre` / `aseOnEditCierre`. Se instala una sola vez por proyecto corriendo
`manInstalarTriggerCierre()` / `aseInstalarTriggerCierre()` desde el editor de Apps Script (o
desde el menú `OTDE Mantenimiento` / `OTDE Asesorías` que agrega `onOpen()`) — no se reinstala
solo al pegar una versión nueva del código.

- La columna `Estatus` pasó de texto libre a un dropdown con lista fija
  (`SpreadsheetApp.newDataValidation().requireValueInList(...)`): `Pendiente de validar` ·
  `Validado` · `En atención` · `Resuelto` · `Rechazado`. Sin esto el trigger no tendría un
  valor confiable contra el cual comparar.
- Al detectar que la columna editada incluye `Estatus` y el nuevo valor es exactamente
  `'Resuelto'`, envía un correo (`to` = solicitante, `cc` = Zona/Sector si hay contacto(s) —
  mismo patrón `to`/`cc` que el aviso de alta, ver arriba). Antes (ago 2026) eran 2 correos
  sueltos por evento (uno al solicitante, otro a un solo contacto de Zona/Sector); el rediseño
  de correo combinado reduce el conteo de envíos mientras aumenta el alcance de información.
  **`Rechazado` también notifica (sep 2026, solo en Mantenimiento por ahora — Asesorías sigue
  sin esta rama)**: el mismo trigger (`manOnEditCierre`) reacciona también a `'Rechazado'` y
  llama `manNotificarRechazo()` en vez de `manNotificarCierre()` — mismo `to`/`cc`, pero el
  correo trae además el motivo (tomado de `Notas de revisión`, sin agregar una columna nueva) y
  el CTA apunta a volver a llenar `mantenimiento.html` completo, no a consultar estatus.
- Una columna nueva `Notificación de cierre enviada` (auto-heal de encabezados, mismo patrón
  que ya usaba `aseObtenerHojaSolicitudes()`) evita reenviar si Jorge cambia el Estatus fuera de
  `Resuelto` y vuelve a `Resuelto`.
- Todo el envío está envuelto en try/catch silencioso, mismo criterio que el resto del
  archivo: un fallo de `MailApp` nunca debe impedir que la edición del Sheet se guarde.

Explícitamente fuera de alcance de esta ronda: migrar a webform el reporte de cierre que llena
el técnico al terminar un mantenimiento (es el mismo "Sistema Automatizado de Reportes de
Visitas" ya maduro, con generación de PDF y envío automático — reimplementar eso desde cero no
compensaba el beneficio, mayormente cosmético, para un flujo de uso interno) y el formulario de
feedback de Asesorías que redirige al Kit Digital (totalmente desconectado del Sheet de
`asesorias.gs`, es un loop pedagógico aparte que no bloqueaba el hallazgo de QA).

**"Equipos con falla" estructurado + correo obligatorio (agosto 2026).** El textarea libre de
Mantenimiento se reemplazó por un checklist (`man-equipo-aula`/`man-equipo-admin`/
`man-equipo-red`/`man-equipo-otro`, función `manToggleCantidad()`) que refleja lo que OTDE
realmente atiende — computadoras de aula de medios y administrativas (cada una con su propio
desplegable de cantidad aproximada, para estimar tiempo de atención), red/internet solo si ya
hay infraestructura instalada — y lo que no (impresoras, proyectores, instalación nueva de
red/eléctrica se canaliza a CoEEE), con marca/modelo opcional y estado de instalación
condicionales a marcar alguna categoría de cómputo. `ENCABEZADOS_MAN_SOLICITUDES` ganó 5
columnas nuevas (`Tipo de equipo`, `Cantidad (Aula de medios)`, `Cantidad
(Administrativas)`, `Marca/Modelo`, `Estado de instalación`) agregadas **al final** del arreglo
a propósito, para no correr los índices fijos `COL_MAN_ESTATUS`/`COL_MAN_NOTIFICACION_CIERRE`
que usa el trigger de cierre automático de arriba. El campo Correo, antes opcional en
Mantenimiento/Asesorías/Soporte, ahora es obligatorio en los tres (validado también
server-side en los 3 `.gs`) — es el medio principal de contacto, WhatsApp queda como
alternativo.

**Correo combinado a solicitante + Zona + Sector (11 ago 2026).** Jorge probó el flujo real y
encontró que la solicitante nunca recibía confirmación de que su solicitud llegó, y que Zona y
Sector nunca se enteraban ambos a la vez — la búsqueda de contacto se detenía en la primera
coincidencia (Zona exacta si existía, si no Sector). Rediseño en `mantenimiento.gs`/
`asesorias.gs`:

- `manBuscarContactosZonaSector()`/`aseBuscarContactosZonaSector()` (plural) recorre toda la
  hoja `Contactos_Zona_Sector` y devuelve un array con la fila de Zona **y** la fila de Sector
  si ambas existen (deduplicadas por correo), en vez de una sola.
- Al recibir la solicitud, `manNotificarSolicitudRecibida()`/`aseNotificarSolicitudRecibida()`
  (reemplaza a `manNotificarZonaSector()`/`aseNotificarZonaSector()`) manda un correo con
  `to` = solicitante (siempre, ya que Correo es obligatorio) y `cc` = Zona/Sector si hay
  contacto(s) — antes solo se avisaba a Zona/Sector, nunca al solicitante.
- Al cerrar, `manNotificarCierre()`/`aseNotificarCierre()` se consolidó en una sola función que
  manda un correo (`to` = solicitante, `cc` = Zona/Sector) en vez de los 2 correos sueltos que
  mandaba antes (`manNotificarCierreSolicitante`+`manNotificarCierreZonaSector`, eliminadas).
- Probado en vivo con modo de prueba (ver más abajo) usando Sector I/Zona 1 —confirmado que el
  correo llega con ambos contactos (`fiz0042v@dee.edu.mx` de Zona 1 y `fjs0015d@dee.edu.mx` de
  Sector I) en CC, tanto en apertura como en cierre.
- Redesplegado el mismo día: `mantenimiento.gs` versión 8, `asesorias.gs` versión 7.

**CC según jerarquía del solicitante (11 ago 2026, mismo día, ajuste sobre lo anterior).**
El correo combinado de arriba trataba a todo solicitante igual (siempre `cc` = Zona + Sector).
Jorge señaló que eso no es correcto si quien solicita **es** la Zona o el Sector: `js/cct-db.js`
ya distingue el `tipo` de cada CCT (`escuela` | `supervision` = Zona | `jefatura` = Sector |
`subdireccion` = SEPRN — 75 supervisiones y 13 jefaturas tienen su propio CCT, con `sector`/
`zona` propios), dato que ya se capturaba en un campo oculto (`man-tipo-cct-val`/
`ase-tipo-cct-val`, repuebla el `<select>` de Función) pero nunca viajaba al backend.

- `otde.html`: los payloads de Mantenimiento y Asesorías ahora incluyen `tipoCct` (mismo valor
  del campo oculto, tanto si el CCT vino del autocompletado como del fallback manual — ambos
  caminos ya lo llenaban).
- `mantenimiento.gs`/`asesorias.gs`: nueva columna `Tipo de solicitante` al final de
  `ENCABEZADOS_MAN_SOLICITUDES`/`ENCABEZADOS_ASE_SOLICITUDES` (mismo criterio de "agregar al
  final" que las demás). `manBuscarContactosZonaSector()`/`aseBuscarContactosZonaSector()` ahora
  etiqueta cada contacto con `nivel: 'zona'|'sector'`, y una función nueva
  `manFiltrarContactosPorTipo(contactos, tipoSolicitante)`/`aseFiltrarContactosPorTipo(...)`
  decide el `cc` final: `escuela` (o tipo vacío/desconocido — solicitudes previas a esta
  columna se tratan así, decisión de Jorge, es el comportamiento más seguro) → Zona + Sector;
  `supervision` (solicita la propia Zona) → solo Sector; `jefatura`/`subdireccion` (solicita el
  propio Sector o SEPRN) → nadie, no hay a quién notificar arriba en la jerarquía.
- Al recibir la solicitud usa `d.tipoCct` directo del payload; al cerrar lee la columna nueva de
  la fila (`COL_MAN_TIPO_SOLICITANTE_IDX`/`COL_ASE_TIPO_SOLICITANTE_IDX`).
- Verificado corriendo `manFiltrarContactosPorTipo`/`aseFiltrarContactosPorTipo` directo en el
  editor de Apps Script contra Sector I/Zona 1 (que tiene ambos contactos reales): escuela/vacío
  devuelve los 2 correos, `supervision` solo el de Sector, `jefatura` un arreglo vacío.
- Redesplegado el mismo día: `mantenimiento.gs` versión 9, `asesorias.gs` versión 8.

**Modo de prueba (11 ago 2026).** Ambos backends ganaron `manEnviarCorreo_()`/
`aseEnviarCorreo_()`, un wrapper alrededor de `MailApp.sendEmail()` que todos los envíos ya
pasaban a usar. Si la Script Property `MODO_PRUEBA_CORREO` está definida (activarla con
`manActivarModoPrueba('correo')`/`aseActivarModoPrueba('correo')` desde el editor de Apps
Script, desactivarla con `manDesactivarModoPrueba()`/`aseDesactivarModoPrueba()`), todo correo
saliente se redirige a ese correo con el asunto marcado `[PRUEBA]` y una nota indicando el
destino real (`to`/`cc` originales) — para poder probar el flujo completo de un trámite sin
avisar a escuelas/zonas/sectores reales ni gastar la cuota diaria de correo en pruebas. No
requiere redeploy para activar/desactivar, se lee en cada envío.

**Coordinación de fecha de visita — Fase 1 hacia retirar v8.5 (construida y desplegada 25 ago
2026).** El flujo real de Mantenimiento tenía un cuello de botella
100% manual entre "Validado" y la visita técnica: OTDE coordina la fecha con Sector, Sector con
Zona, Zona con la escuela, todo fuera de cualquier sistema — Jorge lo nombró explícitamente al
revisar el flujo completo (checkpoint 24 ago 2026). Es también la primera fase de la decisión
(revertida ese mismo día, ver `docs/ROADMAP.md` ítem 9) de retirar eventualmente el sistema
separado v8.5 ("Sistema Automatizado de Reportes de Visitas", sin repo local) y reconstruir su
funcionalidad dentro de este stack, en fases.

- Dos columnas nuevas **al final** de `ENCABEZADOS_MAN_SOLICITUDES`/`ENCABEZADOS_ASE_SOLICITUDES`
  (mismo criterio de siempre, para no correr `COL_MAN_ESTATUS`/`COL_MAN_NOTIFICACION_CIERRE` ni
  los demás índices fijos): `Fecha programada de visita` y `Notificación de fecha programada
  enviada`. El auto-heal de encabezados existente las completa solas en la hoja real la próxima
  vez que llegue una solicitud.
- Segundo trigger `onEdit` instalable, **independiente** del de cierre —
  `manOnEditProgramacion`/`aseOnEditProgramacion` — que detecta una edición en la columna nueva
  de fecha, evita doble aviso con su propia columna de control (mismo mecanismo que
  `COL_MAN_NOTIFICACION_CIERRE`), y llama a `manNotificarFechaProgramada()`/
  `aseNotificarFechaProgramada()`. Se instala aparte del trigger de cierre
  (`manInstalarTriggerProgramacion()`/`aseInstalarTriggerProgramacion()`, agregado al menú `OTDE
  Mantenimiento`/`OTDE Asesorías`) — no se tocó el trigger de cierre existente, que sigue
  funcionando en producción sin cambios.
- `manNotificarFechaProgramada()`/`aseNotificarFechaProgramada()` reutiliza el mismo patrón de
  correo combinado (`to` = solicitante, `cc` = Zona/Sector vía
  `manBuscarContactosZonaSector()`/`manFiltrarContactosPorTipo()` tal cual existen) que
  `manNotificarSolicitudRecibida()`/`manNotificarCierre()` — así, el cuello de botella (Sector
  coordina con Zona, Zona con la escuela, todo fuera de banda) se resuelve en: Jorge escribe la
  fecha en una celda del Sheet que ya usa a diario, y el propio sistema avisa a los tres.
- `fechaProgramada` expuesto en `?action=consulta`/`?action=pendientes` de ambos backends
  (mismo contrato de la Oficina Virtual OTDE, ver §20), sin necesidad de tocar
  `oficina-virtual.html`/`panel-otde.gs` para que puedan mostrarlo cuando se decida.
- **No se tocó `otde.html`** en esta fase — el cambio vive del lado de Jorge (columnas del Sheet
  + notificación), no de la captura del solicitante.
- **Desplegado y verificado (25 ago 2026)**: pegado en ambos proyectos de Apps Script real
  (mismos IDs de implementación, las URLs en `otde.html` no cambiaron) vía "Administrar
  implementaciones → Nueva versión", con "Instalar trigger de programación de visita" corrido
  desde el menú nuevo en cada Sheet — confirmado en la pestaña "Activadores" que ambos triggers
  quedaron registrados, no solo que la función corrió sin error (mismo problema real ya
  documentado con el trigger de cierre de Soporte, §20). Las columnas nuevas no aparecían solas
  en el Sheet hasta correr manualmente `manObtenerHojaSolicitudes()`/
  `aseObtenerHojaSolicitudes()` desde el editor — el auto-heal de encabezados solo corría antes
  dentro de un `doPost` real. Probado con `manActivarModoPrueba()`/`aseActivarModoPrueba()`
  (envueltas en una función temporal sin parámetros — mismo `docs/QA-NOTES.md #14` de siempre
  con ▶️ Ejecutar) y confirmado en ambos endpoints reales vía `curl`.

**Reporte técnico de la visita — Fase 2 hacia retirar v8.5, primer corte (construido 25 ago
2026, pendiente de probar/desplegar).** Verificado en vivo contra el v8.5 real (Sheet
"seguimiento" + editor de Apps Script) antes de diseñar esta fase — confirmó que v8.5 solo
notifica por correo a director+técnico al terminar el reporte (nunca a Zona/Sector), que su
"Estado del aula" es un semáforo con emoji + oración completa, y que arma su PDF como tabla HTML
en vez de una plantilla de Docs/Slides — mismo enfoque replicado aquí. Solo aplica a
`mantenimiento.gs` (Asesorías no tiene visita técnica en este sentido).

- Hoja nueva **"Reportes de visita"** (autocreada por `manAsegurarHojaReportes()`, llamada desde
  `manObtenerHojaSolicitudes()`, mismo patrón de auto-heal que las demás hojas): 20 columnas —
  Folio, Responsable de visita (dropdown de 2 técnicos, `MAN_TECNICOS`), Fecha/Inicio/Fin de
  visita, ~15 campos técnicos (mobiliario, equipos atendidos/funcionales/no funcionales,
  conectividad, actividades preventivas/correctivas, instalación realizada, equipos
  administrativos, Estado del aula con dropdown de 4 valores tipo semáforo
  `MAN_ESTADOS_AULA`, seguimiento requerido, observaciones), más el link del PDF y su columna de
  control de notificación. **Sin formulario de captura propio todavía** — el técnico o Jorge
  llenan la fila a mano; es el alcance deliberado de este primer corte.
- Acción de menú **"Generar y enviar reporte de visita"** (`manGenerarYEnviarReporteVisita`, en
  `onOpen()`), no un trigger `onEdit` automático como en la Fase 1 — a diferencia de la fecha
  programada (un solo campo), aquí el técnico llena ~15 campos en varios momentos, así que un
  trigger de una sola columna dispararía el correo con datos a medio llenar. Pide el folio,
  valida que la solicitud (`manBuscarSolicitudPorFolio_()`) y la fila del reporte
  (`manBuscarFilaReportePorFolio_()`) existan y tengan los campos mínimos (responsable, fecha de
  atención, estado del aula — `manValidarDatosReporte_()`), y confirma antes de reenviar si la
  fila ya estaba marcada como notificada.
- `manGenerarPDFReporte_()` arma el PDF como tabla HTML (mismo guinda `#9F2241` institucional) y
  lo convierte con `Utilities.newBlob(html,'text/html','reporte.html').getAs('application/pdf')`
  — técnica conocida de Apps Script pero **nunca antes usada en este proyecto**, es el riesgo
  técnico principal sin verificar de este corte. `manGuardarPDFReporte_()` lo sube a una carpeta
  de Drive nueva ("Reportes de Visita", autocreada, mismo sharing "cualquiera con el link, solo
  ver" que "Oficios de Mantenimiento") y guarda la URL en la hoja.
- `manEnviarReporteVisita_()` notifica **solo a escuela + técnico + OTDE** (`to` = correo de la
  escuela desde `Solicitudes`, `cc` = correo del técnico vía `MAN_TECNICOS` + la cuenta
  institucional de OTDE), con el PDF adjunto, reusando `manEnviarCorreo_()` (respeta el modo de
  prueba existente sin cambios). **Decisión explícita de Jorge (25 ago 2026): Zona/Sector no
  reciben este correo** — ya reciben apertura, fecha programada (Fase 1) y cierre; sumar un
  cuarto aviso por el reporte técnico se consideró demasiado. Se enteran de que la visita
  concluyó en el correo de cierre que ya existe (`manOnEditCierre`), sin tocar ese mecanismo.
- **Verificado en vivo (25 ago 2026)**: Jorge pegó y redesplegó el `.gs` real; con
  `manActivarModoPrueba('otde.nezahualcoyotl@gmail.com')` activo (vía la función temporal de
  siempre, `docs/QA-NOTES.md #14`) se creó una fila de prueba con folio `OTDE-MAN-TEST1` y se
  corrió el flujo completo contra el endpoint real. Confirmado: el PDF se genera legible (tabla
  HTML con el guinda institucional, todos los campos y fechas correctos, sin el bug de UTC), se
  sube a Drive y queda enlazado en la hoja, y el correo llega con el aviso de modo de prueba
  mostrando el destino real correcto (`to`=correo de la solicitud, `cc`=técnico real vía
  `MAN_TECNICOS` + OTDE institucional) — sin que ningún destinatario real recibiera nada. Fila de
  prueba, PDF de prueba en Drive y correo de prueba limpiados después. Era el riesgo técnico
  principal sin verificar desde el primer corte — ya no lo es.

**Formulario de captura del técnico — resto de la Fase 2 (construido 25 ago 2026, pendiente de
probar/desplegar junto con el primer corte de arriba).** Cierra el pendiente explícito del
primer corte ("sin formulario de captura propio todavía") reemplazando el llenado a mano de la
hoja "Reportes de visita" por una página pública que llena el técnico en campo. Confirmado con
Jorge antes de construirlo: lo llena el técnico (no Jorge), un solo envío ya dispara PDF +
correo (no queda como paso de menú aparte — a diferencia del primer corte, aquí se llena de una
sola sentada, así que no aplica el riesgo de "correo con datos a medio llenar" que sí motivó que
la acción de arriba fuera manual), y el folio se captura a mano (no hay lookup de solicitudes
pendientes).

- Página nueva `reporte-visita.html`, independiente de `otde.html` — la audiencia es el técnico
  de campo, no un solicitante con CCT que autocompletar, así que no encaja en el patrón de tabs
  de `otde.html`. Sin entrada en el nav ni el footer (mismo precedente que `asistencia.html`):
  se llega por link directo que Jorge comparte con Alejandro/Marcos. Estilo autocontenido (no
  importa `styles.css`), mismo criterio que `asistencia.html`, con la paleta institucional
  guinda en vez del teal específico de ese evento.
- Los 18 campos que llena el técnico van en el mismo orden que `ENCABEZADOS_MAN_REPORTES` — el
  esquema de columnas no se reabrió, solo se le dio una interfaz. Mismos 3 mínimos obligatorios
  que ya exigía `manValidarDatosReporte_()` server-side (Responsable, Fecha de atención, Estado
  del aula); el resto queda opcional igual que en la hoja.
- `doPost` gana una rama nueva al inicio: si `datos.accion === 'reporteVisita'`, delega a
  `manDoPostReporteVisita_(datos)` en vez de tratarlo como una solicitud nueva de intake — mismo
  criterio de branching por `accion` que ya usa `doGet`.
- `manDoPostReporteVisita_()` reusa sin cambios `manBuscarSolicitudPorFolio_()`,
  `manValidarDatosReporte_()`, `manGenerarPDFReporte_()`, `manGuardarPDFReporte_()` y
  `manEnviarReporteVisita_()` — la única función nueva de peso es esta, el resto del primer corte
  ya estaba listo para reutilizarse. Hace **upsert por folio**: si `manBuscarFilaReportePorFolio_()`
  ya encuentra una fila con ese folio, la sobreescribe (`setValues`) en vez de duplicar — cubre
  tanto una corrección real como un doble tap accidental del técnico en campo.
- **Fechas/horas**: el formulario manda `fechaAtencion` (`YYYY-MM-DD`) e `inicioVisita`/
  `finVisita` (`HH:mm`) como texto; `manFechaHoraLocal_()` construye el `Date` con componentes
  explícitos (`new Date(y, m-1, d, h, min)`) en vez de parsear el string directo — mismo bug ya
  documentado en `docs/QA-NOTES.md #3` (`new Date('YYYY-MM-DD')` se interpreta en UTC y el huso
  de México lo corre un día).
- Reusa la misma `MANTENIMIENTO_APPS_SCRIPT_URL` ya desplegada en `otde.html` — un solo proyecto
  de Apps Script, sin implementación nueva que crear.
- El respaldo manual de menú (`manGenerarYEnviarReporteVisita()`) se dejó sin cambios — sigue
  vivo para reenviar o para cuando el técnico no pueda usar el formulario.
- **Verificado end-to-end en vivo (25 ago 2026, sesión siguiente)**: contra el `.gs` real ya
  redesplegado por Jorge, con `manActivarModoPrueba(...)` activo. Se probó primero el camino de
  error (folio `OTDE-MAN-9999`, inexistente) directo contra el endpoint real: respondió el
  mensaje esperado sin escribir nada. Luego, con una fila de prueba real en `Solicitudes`
  (folio `OTDE-MAN-TEST1`, escuela claramente marcada como prueba), se envió el formulario
  completo desde `reporte-visita.html` contra la URL real: la hoja "Reportes de visita" se llenó
  correcta (upsert, fechas/horas sin el bug de UTC), el PDF se generó legible y el correo llegó
  con el aviso de modo de prueba mostrando el destino real correcto — ver el detalle exacto en la
  entrada de arriba ("Verificado en vivo"). Fila de prueba, PDF y correo de prueba limpiados
  después. Ya no queda pendiente de verificación técnica en ninguna de las dos piezas de Fase 2.

**Rediseño del PDF con identidad institucional real (25 ago 2026, sesión siguiente).** Jorge
compartió un reporte real ya generado por el sistema viejo v8.5 (formato oficial, con pleca de
logos, lema anual del Gobierno del Estado de México, secciones con acento guinda y firmas) y
pidió igualar/mejorar ese nivel de diseño en `manGenerarPDFReporte_()` — no una copia fiel, con
margen para ajustar, pero conservando encabezados, pie de página y firmas como elementos
institucionales. La tabla plana de dos columnas del primer corte se reemplazó por:

- **Pleca de logos** (`images/Pleca 4x.png` del propio sitio — Gobierno del Estado de México,
  Estado de México, EDUCACIÓN/SECTEI, SEIEM — el mismo asset que ya usa el reporte oficial de
  v8.5) embebida como **base64 directo en el HTML** (`MAN_LOGO_PLECA_B64`, constante nueva,
  imagen redimensionada a 1600px de ancho con `sips` antes de codificarla) — a propósito, no una
  URL externa: evita que la conversión HTML→PDF de Apps Script dependa de alcanzar
  `educaneza.github.io` en el momento de generar el PDF, mismo criterio que ya usa el sitio para
  no depender de servicios externos cuando se puede evitar (ver los QR generados localmente en
  `protocolos.html`). Si el logo oficial cambia, regenerar el base64 a partir del PNG actualizado
  y reemplazar la constante.
- Debajo, una barra guinda con el nombre de la oficina y una barra oscura con el lema anual
  vigente (`MAN_LEMA_ANUAL`, constante aparte — **actualizar cada año calendario**) — mismo
  patrón visual que ya usa `images/Firma_institucional_OTDE.png` (barra guinda con el nombre de
  la oficina debajo de la misma pleca), reutilizado aquí en vez de inventar un layout nuevo.
- Meta línea con folio/fecha/registro (borde guinda a la izquierda), y las mismas ~20 filas del
  primer corte pero agrupadas en secciones con encabezado guinda (Datos de la escuela, Visita
  técnica, Equipos atendidos, Actividades realizadas, Resultado de la intervención,
  Observaciones) en vez de una lista plana — mismo criterio de agrupación que el reporte de
  referencia de v8.5, adaptado a nuestro propio esquema de columnas (no se copiaron sus preguntas
  exactas).
- **Duración de la jornada** (nuevo, `manCalcularDuracion_()`) calculada a partir de
  inicio/fin de la visita — mejora sobre el primer corte, que solo mostraba las fechas/horas
  crudas sin derivar nada. **Hora en formato 12h con a.m./p.m.** (`manFormatearHora12_()`, ej.
  "7:58 a.m."), igual que el reporte de referencia, en vez del `dd/MM/yyyy HH:mm` del primer
  corte.
- **Firmas al pie** (3 columnas): Responsable de visita (dato real capturado), Jefe de la OTDE ·
  SEPRN (Mtro. Jorge Alberto Bonilla Torres, hardcoded — mismo firmante institucional que usa
  v8.5), y una tercera columna con `solicitud.nombre` etiquetada **"Recibió en la escuela"** en
  vez de "Director(a) de la escuela" — decisión deliberada: el sistema no captura el rol de quien
  solicitó (podría ser director, docente u otro personal), así que asumir "Director(a)" habría
  sido inventar un dato que no se tiene (mismo criterio de "no inventar" ya establecido en
  `MAN_TECNICOS` y otros correos del sitio).
- **Pie de página** con la dirección/teléfono/correo institucional — el teléfono se tomó del que
  ya usa el resto del sitio (`55 3300 2400 ext. 9065`, confirmado en `otde.html` y las demás
  páginas de área), **no** el que traía el PDF de referencia de v8.5 (`55 5583 6400 ext. 9065`,
  aparentemente desactualizado) — mismo criterio de no propagar un dato que ya se sabe
  incorrecto en el resto del sitio.
- `<meta charset="UTF-8">` agregado explícitamente en el `<head>` del HTML — el primer corte no
  lo tenía; no causó problemas ahí (probado sin acentos rotos), pero con más texto libre y el
  emoji del semáforo en el nuevo diseño es más seguro declararlo que confiar en que Apps Script
  adivine la codificación correcta.

**Verificación en navegador (previa al redespliegue)**: se extrajeron las funciones nuevas a un
arnés de Node con `Utilities`/`Utilities.newBlob` simulados para generar el mismo HTML que
produciría el `.gs` real con datos de prueba, y se abrió esa salida en Chrome forzando el ancho
de página carta (816px @ 96dpi) para revisar el diseño y medir que el contenido completo (926px)
cabe con margen dentro de una sola página (1056px).

**Verificado en vivo contra el PDF real de producción (25 ago 2026, mismo día, tras el
redespliegue)**: con modo de prueba activo, folio de prueba `OTDE-MAN-TEST2` — el PDF generado
por la conversión real de Apps Script (`Utilities.newBlob(html,'text/html').getAs(
'application/pdf')`) coincide exactamente con la previsualización: pleca de logos nítida, barras
guinda/lema, secciones, firmas de 3 columnas y pie de página, todo en **"Página 1 de 1"**
(confirmado en el visor de Google Drive) — la imagen en base64 y el `<style>` con selectores por
clase se interpretan igual que en un navegador normal, sin sorpresas. Correo confirmado con el
PDF nuevo adjunto. Fila de prueba y PDF limpiados después. Ya no queda ningún riesgo sin
verificar en el rediseño del PDF.

**Aviso al técnico asignado — cierra un cuello de botella real (25 ago 2026, sesión siguiente,
pendiente de desplegar).** Jorge pidió un corte de caja del flujo completo de Mantenimiento tras
cerrar la Fase 2: ¿un solo stack? ¿todo lo automatizable ya automatizado? El hallazgo: al
programar la fecha de visita (Fase 1), el sistema avisa a solicitante+Zona/Sector, pero **nunca
al técnico** que realmente va a hacer la visita — Jorge lo seguía coordinando por fuera del
sistema (WhatsApp/verbal), el mismo tipo de cuello de botella que Fase 1 resolvió para
Zona/Sector, sin resolver para quien de verdad atiende.

- Columna nueva **`Técnico asignado`** al final de `ENCABEZADOS_MAN_SOLICITUDES` (mismo criterio
  de siempre — no correr columnas existentes), con dropdown validado contra
  `Object.keys(MAN_TECNICOS)` (`manAplicarValidacionTecnico()`, mismo patrón que
  `manAplicarValidacionEstatus()`) — así el nombre capturado siempre resuelve a un correo real.
  Columna de control `Notificación a técnico enviada` junto a ella, mismo mecanismo anti-reenvío
  que el resto.
- `manOnEditProgramacion()` ahora escucha **dos** columnas en vez de una (`Fecha programada de
  visita` y `Técnico asignado`) y separa dos avisos independientes que pueden llenarse en
  cualquier orden: el aviso a solicitante+Zona/Sector sigue disparando con solo la fecha (sin
  cambios); el aviso nuevo al técnico (`manNotificarTecnicoAsignado()`) solo dispara cuando
  **ambas** columnas ya tienen valor — evita avisarle a medias antes de que Jorge sepa quién va.
  Si el nombre capturado no coincide con `MAN_TECNICOS` (dato corrupto o capturado a mano fuera
  del dropdown), no truena y no manda correo, pero sí marca la fila como notificada para no
  reintentar en cada edición subsecuente — mismo criterio defensivo que el resto del archivo.
- El correo al técnico incluye folio, escuela/CCT, sector/zona, fecha de visita, los equipos con
  falla ya reportados en la solicitud original, el contacto de quien solicitó (nombre + WhatsApp
  si existe), y un link directo a `reporte-visita.html` mencionando el folio — cierra el círculo
  completo: el técnico ya sabe qué visitar, cuándo, y qué llenar al terminar, sin que Jorge tenga
  que decírselo aparte.
- No requiere instalar ningún trigger nuevo — reutiliza `manOnEditProgramacion`, ya instalado
  desde Fase 1.
- **Verificado con una simulación local de la hoja** (arnés de Node, sin tocar Apps Script real):
  4 casos — solo fecha (avisa solicitante, no técnico), técnico asignado después (avisa técnico,
  sin repetir el de fecha), re-edición con todo ya notificado (no reenvía nada), y técnico que no
  coincide con `MAN_TECNICOS` (no truena, no manda correo, sí marca notificado). Los 4 pasaron.
- **Verificado en vivo contra producción real (25 ago 2026, mismo día, tras el redespliegue)**:
  con modo de prueba activo, fila de prueba con folio `OTDE-MAN-TEST3` — se capturó la fecha
  programada primero (disparó el aviso a solicitante, columna de control en "Sí") y el técnico
  asignado después, eligiéndolo del dropdown ya validado (disparó el aviso al técnico, columna de
  control en "Sí"). Los dos correos reales llegaron con el aviso de modo de prueba mostrando el
  destino real correcto (`alejandro.morales@dee.edu.mx` para el segundo) y el contenido completo
  — folio, fecha, escuela/CCT, sector/zona, equipos con falla reportados, contacto de la escuela
  y el link a `reporte-visita.html`. Fila de prueba limpiada después.
- **Incidente encontrado y corregido en el camino**: al preparar esta prueba se descubrió que una
  limpieza de fila de prueba de una sesión anterior (verificación del rediseño del PDF) había
  borrado por accidente la **fila de encabezados** de "Solicitudes" en vez de la fila de datos —
  el clic de "Eliminar fila" cayó una fila arriba de la esperada, sin verificación posterior que
  lo detectara. Efecto: encabezados ausentes, la validación de `Estatus` desplazada una fila
  (aplicada a N1:N991 en vez de N2:N1000), formato y fila congelada perdidos. Corregido
  manualmente: encabezados retecleados exactos (usando el cuadro de nombres para navegar, no
  coordenadas de píxel), formato guinda/blanco/negritas y fila congelada reaplicados, y las
  validaciones de `Estatus` y `Técnico asignado` reconstruidas vía Datos → Validación de datos.
  **Lección**: tras cualquier "Eliminar fila" por automatización de navegador, verificar con una
  captura de pantalla inmediata que la fila correcta desapareció — no asumirlo y seguir adelante.

**Rediseño de `reporte-visita.html`: todo obligatorio, campos enriquecidos y fotos de evidencia
(17 sep 2026, construido, desplegado por Jorge y verificado en vivo contra producción).** Jorge
comparó el webform contra el Google Form viejo que se usaba antes de digitalizar este trámite
(compartió el PDF de referencia) y encontró que la digitalización había perdido estructura:
solo 3 de ~18 campos eran obligatorios, todo el resto era texto libre sin ninguna carga de
fotos, y no existía un campo narrativo de "qué se hizo hoy". Pidió que todo sea obligatorio,
que el contenido sea más útil para OTDE, y que la captura siga siendo fácil y sin fricción.

- **Formulario: de 5 secciones/3 obligatorios a 8 secciones/~24 obligatorios.** Varios campos
  pasaron de textarea libre a datos estructurados — más rápidos de llenar y más útiles para
  reportes: Aula en uso al llegar y Mobiliario (select categórico, con descripción de ayuda),
  Conectividad (select), Equipos atendidos/funcionales/no funcionales (numéricos, con aviso no
  bloqueante si no cuadran), Actividades preventivas/correctivas (checkboxes de catálogo con un
  checkbox "Ninguna" exclusivo), Instalación realizada (select de 7 valores, mismo catálogo que
  el Form viejo). Campos nuevos: Modelo/marca del equipo, Toolwiz Time Freeze, ¿Requiere segunda
  visita?, ¿Atención sin solicitud previa registrada? (trazabilidad de casos urgentes/
  extraordinarios sin folio previo — ver más abajo), Descripción de la atención realizada (el
  campo narrativo que faltaba), y Fotografías de evidencia. Inicio/Fin de visita pasaron de
  opcional a obligatorio. Los campos genuinamente narrativos que a veces no tienen nada que
  decir (Seguimiento requerido, Observaciones) son obligatorios pero con un chip "Ninguna"/
  "Ninguno" que los llena con un toque, para no forzar fricción donde no la hay. `reporte-visita.html`
  ahora carga `js/tramites-shared.js` (antes tenía su propia copia de `fetchJsonConTimeout` sin
  el parámetro `timeoutMs`) para reutilizar `leerArchivoBase64()` y el timeout extendido.
- **¿Atención sin solicitud previa registrada?** nace de una pregunta de Jorge esa misma sesión:
  una escuela se atendió en calidad de urgente sin haber pasado por `mantenimiento.html`. Se
  confirmó que `manDoPostReporteVisita_()` exige que el folio ya exista en `Solicitudes` pero no
  valida el orden cronológico entre solicitud y atención — la solución operativa es llenar la
  solicitud (aunque sea después de la visita) antes del reporte. El campo nuevo no cambia esa
  regla, solo le da trazabilidad para que OTDE identifique estos casos en sus reportes.
- **Fotos de evidencia — mismo patrón que Ceremonias Cívicas, adaptado.** `manSubirFotosReporte_()`/
  `manObtenerCarpetaFotosReporte_()`/`manObtenerCarpetaFotosPorFolio_()` son un calco de
  `visSubirFotos_()`/`visObtenerCarpetaFotos_()` (`apps-script/visitas-jefes.gs`, §22 abajo):
  compresión en canvas en el navegador (1600px de ancho, JPEG calidad 0.8, hasta 20 fotos) antes
  de subir, carpeta Drive "Fotos de Reportes de Visita" compartida una sola vez por envío (no por
  foto — aplica desde el inicio el fix de rendimiento ya conocido de Ceremonias Cívicas, ver
  `docs/QA-NOTES.md #23`). Diferencia deliberada: subcarpeta **por folio**, no por semana — el
  folio ya identifica de forma única cada reporte, así que no hace falta agrupar por fecha.
- **Backend: 7 columnas nuevas al final de "Reportes de visita" (U-AA)** — Atención sin solicitud
  previa, Modelo/marca del equipo, ¿Se atendieron equipos administrativos?, ¿Se instaló Toolwiz
  Time Freeze?, ¿Requiere segunda visita?, Descripción de la atención realizada, Fotografías de
  evidencia (URLs, una por línea, mismo formato que `COL_VIS_EVIDENCIAS`). Mismo criterio que las
  columnas agregadas al final de `Solicitudes`: las 20 columnas existentes no se movieron, así
  que `COL_MAN_REP_PDF_URL`/`COL_MAN_REP_NOTIFICACION` no cambiaron de índice. `manValidarDatosReporte_()`
  ahora exige las ~24 columnas capturables (antes solo Responsable/Fecha de atención/Estado del
  aula). `manGenerarPDFReporte_()` ganó las secciones nuevas (con un aviso destacado si la
  atención fue sin solicitud previa) y sigue cabiendo en una sola página, confirmado contra el
  PDF real.
- **Verificado end-to-end en vivo contra producción**: con `manActivarModoPrueba(...)` activo
  (función temporal en el editor, mismo patrón de `docs/QA-NOTES.md #14`), se envió un reporte
  real desde una copia local de `reporte-visita.html` (servida por `python3 -m http.server`,
  apuntando al endpoint de producción real) usando el folio real más reciente de `Solicitudes`
  (`OTDE-MAN-0014`) y una foto de prueba. Confirmado: fila con las 27 columnas correctas en el
  Sheet, PDF en Drive con las secciones nuevas en una sola página, foto comprimida en
  `Fotos de Reportes de Visita/OTDE-MAN-0014`, correo con `[PRUEBA]` y PDF adjunto. A diferencia
  de rondas de prueba anteriores de este archivo, la fila/PDF/foto de prueba se dejaron sin
  limpiar a petición explícita de Jorge (quedan marcados "PRUEBA — ignorar").
- **Caso urgente sin folio: auto-alta de Solicitud, Conectividad "WiFi y Cable" e Instalación
  realizada a selección múltiple (17 sep 2026, cont.).** El campo "¿Atención sin solicitud previa
  registrada?" se movió al principio del formulario y el Folio pasó a condicional a su respuesta
  — obligatorio si "No" (comportamiento de siempre), oculto y no exigido si "Sí". El reto real:
  sin folio no hay de dónde leer CCT/escuela/sector/zona/correo (`manBuscarSolicitudPorFolio_()`
  depende de una fila ya existente en `Solicitudes`), así que un sub-bloque nuevo "Identificación
  de la escuela" (visible solo con "Sí") captura esos datos en el momento: CCT con autocomplete
  (`js/cct-db.js`, agregado a este archivo) replicando el patrón `manSeleccionarCct`/`manResetCct`/
  `manActualizarZonas`/`manActualizarTipoCct` de `mantenimiento.html` con prefijo `urg`, fallback
  manual de Tipo de CCT/Sector/Zona/Escuela, Turno, Función/Cargo (`otdePoblarFuncion()`), Nombre
  y Correo de contacto. `manCrearSolicitudUrgente_(datos)` (nueva, junto a `manGenerarFolio`/
  `manValidarCampos`) da de alta la fila en `Solicitudes` con folio autogenerado y
  `Estatus = 'Resuelto'` desde el inicio (la visita ya ocurrió) más una nota de que fue
  automática — deja en blanco WhatsApp/Equipos con falla/Oficio/Tipo de equipo, que no aplican
  retroactivamente. Devuelve el mismo shape que `manBuscarSolicitudPorFolio_()`, así que
  `manDoPostReporteVisita_()` no distingue el camino más allá de ese punto. Como el alta ocurre
  por script, no dispara `manOnEditCierre`/`manOnEditProgramacion` (los triggers `onEdit`
  instalables no reaccionan a ediciones hechas por Apps Script) — el único correo que sale es el
  propio `manEnviarReporteVisita_()` de siempre, sin riesgo de duplicado. Conectividad ganó la
  opción "Sí — WiFi y Cable" (columna `Conectividad` sigue siendo texto libre, sin cambio de
  backend). Instalación realizada pasó de `<select>` único a checkboxes (mismo patrón
  `check-list`/`check-item` de Actividades preventivas/correctivas, con "Otro" + texto libre),
  uniendo las opciones marcadas con `"; "` — igual que "Temas de Excel" en `asesorias.gs`; la
  columna N sigue siendo texto libre, sin cambio de backend tampoco. Probado en navegador contra
  un servidor local (sin tocar el backend real): reordenamiento, toggle folio↔identificación en
  ambas direcciones, autocomplete de CCT (encontrado y no encontrado, con fallback y zonas por
  sector), Función repoblada por tipo de CCT, checkboxes con selección múltiple, y el payload
  final inspeccionado directamente. Jorge desplegó el `.gs` a producción tras la prueba; falta
  correr `manActivarModoPrueba('correo')` contra producción real antes de confiar el flujo con
  datos reales. Bug real encontrado y corregido en la prueba: mensajes de error del fallback
  manual quedaban pegados en rojo al alternar la respuesta — ver `docs/QA-NOTES.md #32`.
- **Docentes y alumnos + lectura para la Bitácora OTDE (24 sep 2026).** "Reportes de visita" tiene
  2 columnas más al final (AB/AC, `COL_MAN_REP_DOCENTES`/`COL_MAN_REP_ALUMNOS`), obligatorias en
  `reporte-visita.html` y en `manValidarDatosReporte_()`. Aceptan 0, por eso no usan el
  `requerido()` genérico, que trataría el 0 como vacío. `doGet ?action=reportesMes&mes=AAAA-MM&token=…`
  (`manListarReportesMes_`) devuelve los reportes del mes cruzados con `Solicitudes`, con el mismo
  `PANEL_TOKEN` de `?action=pendientes`. Es solo lectura. Lo consume `apps-script/bitacora.gs`,
  ver §26.
- **Asesorías: Fecha de realización y Asistentes + lectura para la Bitácora OTDE (24 sep 2026).**
  `Solicitudes` de `asesorias.gs` tiene 2 columnas al final (X/Y,
  `COL_ASE_FECHA_REALIZACION`/`COL_ASE_ASISTENTES`) que Nancy llena al marcar "Resuelto". Tienen
  validación suave y las crea `aseConfigurarValidacionYSemaforo()`, que ahora pasa por
  `aseObtenerHojaSolicitudes()` para completar encabezados. `doGet ?action=asesoriasMes&mes=…&token=…`
  (`aseListarResueltasMes_`) devuelve las resueltas del mes. Si falta la fecha de realización,
  usa la programada y lo marca con `fechaFuente`.

## 16. Webform de Correo Institucional en paralelo al Google Form (agosto 2026)

`otde.html` reemplazó, en código, el `<iframe>` del Google Form que hasta ahora capturaba las
4 solicitudes de correo institucional (Alta, Cambio de Contraseña, Reset 2FA, Incidencias).
Decisión de arquitectura central: el backend nuevo vive en un **proyecto de Apps Script
separado y paralelo** — código fuente en `apps-script/correo/` de este repo (movido aquí el 31
ago 2026; nació en `Correos-institucionales/webform-2026-2027/`, repo aparte sin git, mientras
ese trámite todavía no era parte del ecosistema unificado) — pensado para una Spreadsheet nueva
del ciclo 2026-2027. El sistema en vivo que usa Marcos hoy (`Correos-institucionales/Code.gs` +
`OnFormSubmit.gs`/`OnEditTrigger.gs`, atado al Form actual, sigue en ese repo aparte sin git)
**no se tocó**, sigue corriendo en paralelo — retirarlo es decisión de Jorge, no automática.
**Desplegado (6 ago 2026)**:
Spreadsheet `Solicitudes_Correo_2026_2027`, proyecto "Webform Correo 2026-2027 - Backend"; las
4 constantes en `otde.html` (`ALTA_CORREO_APPS_SCRIPT_URL`, `CAMBIO_APPS_SCRIPT_URL`,
`RESET_APPS_SCRIPT_URL`, `INCIDENCIA_APPS_SCRIPT_URL`) ya no tienen el placeholder
`PENDIENTE_DE_DESPLEGAR` — las 4 apuntan a la misma URL real, porque `WebApp.gs` enruta los 4
tipos por `datos.tipo` en un solo despliegue.

Se aprovechó el rediseño para consolidar 6 tipos de solicitud del sistema viejo (Alta dee, Alta
aulamexiquense, Cambio Contr dee, Cambio Contr aulamexiquense, Reset 2FA, Incidencias) en 4
(Alta, Cambio de Contraseña, Reset 2FA, Incidencias) — el dominio ya no es una rama separada
del flujo, es un dato calculado.

**Regla de dominio, verificada en vivo contra SIGEE** (el sistema real de CoEEE donde se
aprovisionan las cuentas, no hay API — lógica en `altCalcularDominio()` dentro de
`correo.html`):
- CCT con `tipo` ∈ {supervision, jefatura, subdireccion} → dominio siempre `dee.edu.mx`.
- CCT con `tipo` = escuela y Función = Director(a)/Subdirector(a) → dominio de oficina
  `dee.edu.mx` (una por escuela, representa al CT/directivo). Para el resto de las funciones de
  escuela se fija en "personal" `aulamexiquense.mx`.
- CCT en fallback manual (no encontrado en `cct-db.js`) → no se puede derivar, se pide un
  selector explícito y queda marcado para revisión manual.

**"Tipo de cuenta" retirado del formulario (ago 2026)**: hasta entonces, el caso
escuela+Director(a)/Subdirector(a) mostraba un selector "Tipo de cuenta" (personal/oficina) y
el solicitante elegía cuál quería — `otdeDominioParaCCT(cct, tipoCuenta)` en `js/cct-db.js`
tomaba esa elección como parámetro. Jorge pidió simplificarlo: ese caso ahora siempre resuelve
a oficina automáticamente, sin preguntar. `otdeDominioParaCCT()` se eliminó del archivo (sin
otro llamador, confirmado por grep antes de borrar); el payload que viaja al backend
(`Alta.gs`, en `apps-script/correo/` de este repo) sigue mandando `tipoCuenta` — ya no
elegido por el usuario, sino calculado en el cliente con la misma regla — únicamente para no
romper la columna H del Sheet real.

Esto significa que el docente promedio **nunca ve la pregunta** "¿tu correo es @dee.edu.mx o
@aulamexiquense.mx?" — el formulario se la resuelve.

Cambio de Contraseña, Reset 2FA e Incidencias son más simples: el dominio no se deriva, se lee
directo del sufijo del correo institucional que la persona ya tiene (no hace falta cruzar
contra `cct-db.js` para una cuenta que ya existe).

Refactor notable de esta ronda: con 4 formularios en la misma tab usando CCT-autocompletado
(§11), se factorizó `crearCctAutocomplete(prefijo)` en `otde.html` como función compartida —
única vez en el sitio que se hizo esto (Soporte/Mantenimiento/Asesorías mantienen su propia
copia del patrón, es la convención normal del resto del sitio; aquí la 4ª repetición casi
idéntica en un mismo archivo cruzó el umbral).

**Quinto tipo: Cambio de Contraseña + Eliminar Autenticación (sep 2026)** — SIGEE
(`sigee.dee.edu.mx`) se modernizó (nuevo dominio con TLS, panel de solicitudes propio,
seguimiento en dos etapas, catálogo de cuentas exportable) y agregó este tipo como solicitud
combinada de primera clase en su propio formulario "Nueva solicitud", junto con "Actualización
de datos" y "Baja/eliminar cuenta" (estas dos, documentadas como pendiente en
`docs/ROADMAP.md`, no construidas). El webform propio se empató con la modalidad que Jorge
priorizó: `apps-script/correo/CambioYReset.gs` replica exactamente el patrón de
`CambioContrasena.gs` (mismos 6 campos requeridos, mismo mecanismo de dominio/CCT/notificación),
solo fusiona los dos correos de entrega (contraseña nueva + pasos de Authenticator) en uno. No
fue necesario un despliegue nuevo ni una constante de URL nueva — `WebApp.gs` sigue siendo un
único proyecto y el tipo nuevo (`cambioContrasenaYReset`, folio `OTDE-CYR-NNNN`) se agregó al
mismo `switch` de `doPost`, reusando `CAMBIO_APPS_SCRIPT_URL`. SIGEE sigue sin exponer ninguna
API — esto no cambia el mecanismo de correlación manual (`NP SIGEE` en `Alta.gs`) ni pretende
reemplazarlo.

## 17. `cte.html`: archivo de ciclo escolar dentro de la misma página (agosto 2026)

Hasta el ciclo 2025-2026, `cte.html` era una sola lista plana de `.sesion-accordion` (acordeón
único: abrir uno cierra los demás, vía `toggleSesion()`). Al cerrar ese ciclo y arrancar
2026-2027, se decidió con Jorge **no crear una página nueva por ciclo** — el histórico se
archiva dentro de la misma `cte.html`, agrupado y colapsado por default, para no perder
materiales viejos sin dejar crecer la página sin límite ciclo tras ciclo.

Estructura resultante, de arriba a abajo dentro de `<section class="content-section">`:
1. `.section-header` con eyebrow "CICLO ESCOLAR" — encabezado del ciclo actual (mismo patrón
   `.section-header`/`.section-eyebrow`/`.section-title` de las páginas de área, ver tabla de
   clases reutilizables en `CLAUDE.md`).
2. Las `.sesion-accordion` normales del ciclo actual (la más reciente `active` + badge NUEVO,
   igual que siempre).
3. `.ciclo-archivo` — contenedor nuevo, no es una sesión más: agrupa **todas** las
   `.sesion-accordion` del ciclo ya cerrado. Header propio `.ciclo-archivo-toggle` con estilo
   deliberadamente secundario (paleta de `.link-sep`, `rgba(159,34,65,0.08)` + borde
   `#9F2241`, no el guinda sólido de `.sesion-header`) para leerse como "menos prioritario" que
   las sesiones activas. Colapsado por default (`aria-expanded="false"`, sin clase `active` al
   cargar).
4. Dentro de `.ciclo-archivo-content-inner`: las `.sesion-accordion` del ciclo cerrado, tal
   cual — mismo HTML, mismos `data-src` de lazy-load, sin ningún cambio de comportamiento.

**Dos funciones de toggle independientes, sin interferencia entre sí:**
- `toggleSesion()` (ya existía) sigue operando sobre `document.querySelectorAll('.sesion-accordion')`
  — no le importa si una sesión está anidada dentro de `.ciclo-archivo` o no, el acordeón único
  sigue funcionando exactamente igual en toda la página.
- `toggleCicloArchivo(toggle)` (nueva) solo hace `toggle.parentElement.classList.toggle('active')`
  sobre el contenedor `.ciclo-archivo` — no toca el estado de las sesiones que agrupa. Misma
  animación `grid-template-rows: 0fr → 1fr` que ya usaba `.sesion-content`, aplicada a
  `.ciclo-archivo-content`.

**Al cerrar el ciclo actual y arrancar el siguiente** (repetir cada año): mover las
`.sesion-accordion` del ciclo saliente dentro de `.ciclo-archivo-content-inner` (o crear un
`.ciclo-archivo` nuevo si no existía), quitarles `active`/badge NUEVO/`aria-expanded="true"`, y
agregar la Fase Intensiva del ciclo entrante arriba como la nueva sesión abierta. El acordeón
de archivo de ciclos aún más viejos se puede anidar o dejar como bloques `.ciclo-archivo`
independientes uno debajo del otro — no se probó todavía con más de un ciclo archivado.

**Los PDFs se reorganizaron junto con el HTML**: `pdfs/cte/<sesion>/` pasó a
`pdfs/cte/cte-<ciclo>/<sesion>/` (ej. `pdfs/cte/cte-2025-2026/octava-sesion/`,
`pdfs/cte/cte-2026-2027/cte-fase-intensiva/`). La subcarpeta de sesión de 2026-2027 sí lleva
prefijo `cte-` (`cte-fase-intensiva`) mientras que las de 2025-2026 no (`octava-sesion`,
`sexta-sesion`...) — inconsistencia menor y conocida, no corregida a propósito (así los nombró
Jorge al reorganizar la carpeta a mano).

## 18. Logomark: ícono NE/ZA en nav y footer (agosto 2026)

`favicon.svg` (rect `rx="12"` guinda + dos líneas de texto "NE"/"ZA", iniciales de
Nezahualcóyotl) ya existía como favicon. En agosto 2026 se decidió no diseñar un símbolo nuevo
—una guía de identidad gráfica del Gobierno del Estado de México (ver pendiente en `CLAUDE.md`)
reserva el Escudo de Armas oficial para una "pleca de logos" fija y no permite que cada
dependencia interna tenga su propio escudo— así que la misma marca se promovió a ícono del
sitio, con un único cambio: `font-family` de `Georgia,serif` a
`'Montserrat','Helvetica Neue',Arial,sans-serif`, para dejar de ser la única pieza del sitio
fuera de la tipografía del wordmark.

**Dónde vive:** inline en cada página, no como componente compartido (misma convención que
nav/footer, regla 3 de `CLAUDE.md`) — no un `<img src="favicon.svg">`. Dos usos:
- `.logo` (header nav): ícono 34×34 tal cual — fondo guinda `#56212f`, texto arena `#d6d1ca`.
- `.footer-brand` (footer): ícono 30×30 con **colorway invertido** — fondo `#F9F8F5`, texto
  guinda `#56212f`. Necesario porque el footer del sitio ya es guinda; el colorway del favicon
  desaparecería sobre su propio fondo.

`logo.svg` (nuevo, raíz del repo) es el lockup horizontal completo (ícono + wordmark "SEPRN")
como asset de referencia — no se usa directamente en ninguna página, es para reutilizar fuera
del sitio (impresos, futuro og:image) sin tener que reconstruirlo desde cero.

**Alcance:** las 13 páginas que comparten `styles.css` (`.logo-icon` en `styles.css`, junto a
`.logo`/`.footer-brand`). Deliberadamente sin tocar: `asistencia.html`, `charla-ia.html`,
`formacion-docente.html`, `instructivo-formacion-docente.html` — tienen su propio header o
sistema de diseño aparte (ver sección 12 y CLAUDE.md). `otde.html` sí tiene el ícono aplicado en
el repo, pero no llegó a `origin/main` en el primer push por conflicto con las pestañas de
Mantenimiento/Asesorías/Correo que aún no están publicadas — ver `docs/BITACORA.md`.

## 19. Diagramas de flujo por trámite (Oficina Virtual OTDE) — agosto 2026

Jorge pidió un esquema visual del ciclo de vida de una solicitud (desde que se pide hasta que se
cierra) porque la información de los 5 trámites vive repartida entre §11/§12/§15/§16 de este
archivo, `CLAUDE.md` y varios checkpoints de `docs/BITACORA.md` — reconstruir el flujo completo
requería leer todo eso. Estos diagramas son el complemento visual de esa prosa ya existente, no
la reemplazan; para el detalle narrativo de cada decisión, seguir los enlaces "Ver también" de
cada sub-apartado. Hay también una versión interactiva de estos mismos esquemas publicada como
Artifact para consulta rápida sin entrar al repo (ver `docs/BITACORA.md` para el link si sigue
vigente — los Artifacts no se versionan en git).

Convención en los 5 diagramas: nodos con borde sólido ocurren **dentro** del sitio/backend
propio; nodos con borde punteado ocurren **fuera** del sitio (promoción manual a otro sistema,
coordinación fuera de banda) — es la representación visual del hallazgo más importante de esta
sección: el webform casi siempre solo captura la solicitud inicial, el resto del ciclo real pasa
en otro lado sin integración automática.

### 19.1 Mantenimiento (`OTDE-MAN-NNNN`)

```mermaid
flowchart TD
    subgraph Solicitante
        A[Llena formulario en otde.html<br/>adjunta oficio PDF firmado]
    end
    subgraph Backend["mantenimiento.gs"]
        B[doPost: genera folio,<br/>sube oficio a Drive,<br/>fila en Sheet]
        C[Estatus = Pendiente de validar]
        D{{Telegram + correo<br/>a Alejandro}}
        E[Correo to=solicitante<br/>cc=Zona/Sector según jerarquía]
    end
    subgraph OTDE["OTDE / Jorge (manual)"]
        F[Revisa oficio adjunto]
        G[Cambia Estatus a mano:<br/>Validado → En atención → Resuelto]
    end
    subgraph Externo["Fuera del sitio"]
        H[/Promoción manual a<br/>Reportes de Visitas v8.5/]
        I[/Visita técnica, atención,<br/>reporte técnico con PDF/]
    end
    J[Trigger onEdit: al llegar a<br/>Resuelto, correo de cierre<br/>to=solicitante cc=Zona/Sector]
    K[Usuario consulta folio<br/>en oficina-virtual.html]
    L["Jorge captura Fecha programada<br/>de visita en el Sheet"]
    M[Trigger onEdit: correo de<br/>fecha programada<br/>to=solicitante cc=Zona/Sector]

    A --> B --> C --> D
    C --> E
    C --> F --> H -.-> I
    F --> G --> J
    F --> L --> M -.-> I
    C -.-> K
    G -.-> K

    classDef externo stroke-dasharray: 5 5
    class H,I externo
```

**Nota de la Fase 1 (25 ago 2026):** el tramo "coordina fecha con Sector/Zona/escuela" que antes
ocurría 100% fuera del sitio ahora empieza dentro (nodos `L`/`M`, sólidos) — solo la visita
técnica en sí y su reporte con PDF siguen en v8.5 (nodo `I`, punteado). Ver §15 arriba para el
detalle de código.

**`Rechazado` sí notifica (sep 2026)** — hasta entonces estaba disponible en el dropdown de
Estatus pero no disparaba ninguna notificación (rama sin lógica implementada, deliberado). Ahora
`manOnEditCierre` reacciona a `Resuelto` **y** `Rechazado` (mismo trigger instalable, mismo guard
de "ya notificado"); al rechazar, `manNotificarRechazo()` manda un correo a solicitante (cc
Zona/Sector) con el motivo tomado de `Notas de revisión` — se reutiliza esa columna en vez de
agregar una "Motivo de rechazo" aparte — y un CTA a volver a llenar `mantenimiento.html` completo
(no hay edición parcial de una solicitud ya enviada, decisión de Jorge). Ver también: §11 (patrón
CCT), §15 (correo combinado, CC por jerarquía, modo de prueba).

### 19.2 Asesorías (`OTDE-ASE-NNNN`)

Mismo esqueleto que 19.1 (mismo backend compartido, mismo mecanismo de cierre y correo
combinado). Dos diferencias:

```mermaid
flowchart TD
    A[Llena formulario en otde.html<br/>adjunta oficio + casilla de<br/>confirmación de mantenimiento previo]
    B[asesorias.gs: doPost,<br/>folio OTDE-ASE-NNNN,<br/>Estatus = Pendiente de validar]
    F[Jorge revisa oficio]
    G[Cambia Estatus a mano]
    H[/Promoción manual a<br/>Excel aparte: SGA-OTDE Track 1<br/>hoy pausado/]
    J[Trigger onEdit cierre:<br/>correo a solicitante + Zona/Sector]

    A --> B --> F --> H
    F --> G --> J

    classDef externo stroke-dasharray: 5 5
    class H externo
```

La casilla de confirmación (Banco de Materiales/Chuka ya instalado) no se valida automáticamente
contra ningún sistema — es solo un registro de que el solicitante confirmó, revisado por Jorge
junto con el oficio. Ver también: §15.

### 19.3 Soporte Técnico Remoto (`OTDE-SOP-NNNN`)

```mermaid
flowchart TD
    A[Llena formulario en otde.html<br/>sin oficio adjunto]
    B[soporte-remoto.gs: doPost,<br/>folio OTDE-SOP-NNNN,<br/>Estatus = Pendiente de validar]
    C{{Telegram + correo a Alejandro<br/>— Telegram incluye link wa.me}}
    D[Jorge atiende vía TeamViewer]
    E[Cambia Estatus a mano:<br/>Validado → En atención → Resuelto]
    F[Trigger onEdit cierre:<br/>correo SOLO al solicitante<br/>— sin Zona/Sector, deliberado]
    G[Usuario consulta folio<br/>en oficina-virtual.html]

    A --> B --> C
    B --> D --> E --> F
    B -.-> G
    E -.-> G
```

Confirmado con Jorge: a diferencia de Mantenimiento/Asesorías, **no hay promoción a ningún
sistema externo** — la atención remota vía TeamViewer y el cierre del ticket ocurren completos
dentro del webform/Sheet. Tampoco tiene `Contactos_Zona_Sector` (decisión deliberada, no un
hueco). Ver también: `CLAUDE.md` → `apps-script/soporte-remoto.gs` (este trámite no tenía
sub-sección propia en este archivo hasta ahora).

### 19.4 Correo Institucional (`OTDE-ALT-`/`OTDE-CAM-`/`OTDE-2FA-`/`OTDE-INC-`)

```mermaid
flowchart TD
    A[Solicitante elige sub-tipo en otde.html:<br/>Alta / Cambio contraseña /<br/>Eliminar 2FA / Incidencia]
    B["WebApp.gs (apps-script/correo/)<br/>enruta por datos.tipo"]
    C[Fila en hoja del sub-tipo,<br/>Estado general = texto libre]
    D{{Telegram + correo a Marcos<br/>— Cambio contraseña/Reset 2FA/Incidencias<br/>NO Alta}}
    E[Marcos llena a mano<br/>columna NP SIGEE]
    F[/Aprovisionamiento real<br/>ocurre en SIGEE<br/>— sistema externo, sin API/]
    G[Marcos/Jorge actualizan<br/>Estado general a mano]
    H[Usuario consulta folio<br/>en oficina-virtual.html<br/>— muestra texto plano, sin badge]

    A --> B --> C
    C --> D
    C --> E --> F
    F -.-> G
    C -.-> H
    G -.-> H

    classDef externo stroke-dasharray: 5 5
    class F externo
```

Sin `stateDiagram` a propósito: a diferencia de Mantenimiento/Asesorías/Soporte, `Estado
general` es texto libre sin vocabulario cerrado — `ovRenderEstatus()` en `oficina-virtual.html`
no le aplica badge de color por esta misma razón. Ver también: §16.

### 19.5 Centro de Formación Docente (`OTDE-CAP-NNNN`)

```mermaid
flowchart TD
    A[Docente navega catálogo<br/>en formacion-docente.html<br/>doGet: Activo=TRUE + ventana de fechas]
    B{Curso requiere<br/>registro previo?}
    C[/Registro en plataforma externa/]
    D[Formulario único de datos,<br/>envío secuencial por curso]
    E["formacion-docente.gs: doPost<br/>upsert Docentes (por RFC)<br/>+ folio en Inscripciones"]
    F[Confirmación por correo<br/>— SIN folio consultable<br/>no aplica Oficina Virtual]
    G[Recordatorios automáticos:<br/>1 día antes / mitad de curso /<br/>30 min antes]

    A --> B
    B -->|sí| C -.-> D
    B -->|no| D
    D --> E --> F
    E --> G -.-> A

    classDef externo stroke-dasharray: 5 5
    class C externo
```

Nota explícita: este trámite **no es comparable 1:1** con los otros 4 — es un registro/
inscripción a oferta, no un ticket con ciclo de vida de estados, y no tiene folio consultable en
`oficina-virtual.html`. El catálogo de cursos (`Cursos`) lo administra Jorge a mano, no hay
"fuera del sitio" en el mismo sentido que los otros 4 trámites. Ver también: §12 (diagrama ASCII
existente, enfocado en arquitectura de datos/triggers — este §19.5 es el diagrama de flujo de
usuario, ambos se complementan sin duplicarse).

## 20. Panel único de solicitudes pendientes, y mejoras puntuales de automatización (agosto 2026)

Nace de la misma sesión que §19: entender el flujo completo (arriba) llevó a repasarlo trámite
por trámite buscando dónde reducir la dispersión operativa real de Jorge — tener que entrar a 4
Google Sheets distintos para saber qué falta atender, y pasos manuales que dependían de que
alguien se acordara de correrlos.

**Panel OTDE (`apps-script/panel-otde.gs`, nuevo).** Un Apps Script aparte, pegado en un Google
Sheet nuevo y propio (no en ninguno de los Sheets de los trámites), que junta en una sola hoja
("Pendientes") las solicitudes abiertas de los 4 trámites con folio:

- Llama por `UrlFetchApp` a `?action=pendientes&token=...` en las 3 URLs ya conocidas de
  `mantenimiento.gs`/`asesorias.gs`/`soporte-remoto.gs`, y a la misma URL de siempre del webform
  de Correo (`apps-script/correo/WebApp.gs`).
- **`?action=pendientes` es un endpoint nuevo en los 4 backends**, hermano de `?action=consulta`
  (§19 arriba) pero con una diferencia de exposición importante: `consulta` regresa una sola
  solicitud si ya sabes su folio + correo; `pendientes` regresa nombre/escuela/correo de **todas**
  las solicitudes abiertas de ese trámite — por eso exige un token (`PANEL_TOKEN`, Script Property
  por proyecto, mismo secreto configurado en los 4 backends y en el Panel) que `?action=consulta`
  nunca necesitó. Sin el token correcto, responde `{status:'no_autorizado'}`.
- Criterio de "abierta" por trámite: Mantenimiento/Asesorías/Soporte — Estatus distinto de
  `Resuelto`/`Rechazado` (mismo vocabulario cerrado de §19.1-19.3); Correo — `Estado general`
  todavía en `'Solicitud recibida'`, el mismo criterio exacto que ya usaba `resumenSemanal()` en
  `ResumenSemanal.gs` antes de que existiera este Panel.
- La hoja se ordena por días de espera (más antiguo arriba) y colorea el estatus con los mismos
  hex que `oficina-virtual.html` (`b-pendiente`/`b-atencion`/etc., ver §"Oficina Virtual OTDE" en
  `CLAUDE.md`). La columna "Días" se marca en rojo/negrita cuando una solicitud lleva
  `PANEL_UMBRAL_DIAS_ALERTA` (3 por default, ajustable en el propio archivo) o más sin moverse, y
  el aviso de arriba de la hoja resume cuántas están en ese caso.
- Menú "Panel OTDE": actualizar a mano, o instalar un trigger `timeBased` que refresca cada 30
  minutos (mismo patrón instalable/desinstalable que los triggers de cierre de §19).
- **Configurar el token requiere un paso intermedio, no obvio**: el botón ▶️ Ejecutar del editor
  de Apps Script llama a la función seleccionada sin argumentos, así que
  `manConfigurarTokenPanel('secreto')`/equivalentes no se pueden correr así directo — hay que
  envolverlos en una función temporal sin parámetros. Detalle completo y el error real que esto
  causó en `docs/QA-NOTES.md #14`.

**Dropdown protector en "Estado general" de Correo (`apps-script/correo/`,
`Alta.gs`/`CambioContrasena.gs`/`Reset2FA.gs`/`Incidencias.gs`).** No cambia ninguna lógica — esa
columna, aunque técnicamente texto libre (§19.4), en la práctica solo toma 2 valores por tipo
(`'Solicitud recibida'` y su estado final propio: `'Cuenta entregada'`/`'Reset notificado'`/
`'Incidencia resuelta'`), escritos siempre por `altaRevisarEdicion()`/`cambioRevisarEdicion()`/
`resetRevisarEdicion()`/`incidenciaRevisarEdicion()`, nunca a mano. El dropdown
(`requireValueInList`, mismo patrón que `aseAplicarValidacionEstatus()` en `asesorias.gs`) solo
protege contra un typo si alguien edita la celda directo. Se reaplica en cada `doPost` (mismo
criterio que `aseObtenerHojaSolicitudes()`), así que cubre también las 4 hojas ya desplegadas la
próxima vez que llegue una solicitud de cada tipo, sin migración manual.

**Auto-generación de ID de curso en Formación Docente (`apps-script/formacion-docente.gs`).**
"Generar ID de cursos faltantes" era una acción de menú manual — si Jorge daba de alta un curso
sin correrla antes de marcarlo `Activo`, el curso salía en el catálogo sin `ID_Curso`, y cualquier
inscripción a él quedaba con esa columna vacía en `Inscripciones`, silencioso hasta que alguien lo
notaba. `onEditCursos()` (instalable vía el menú "OTDE Formación", mismo patrón que
`manOnEditCierre()` en §19.1: no usa `e.value`, revisa si la columna `Categoria` cae dentro del
rango editado sin importar su tamaño) ahora corre la misma lógica sola en cuanto se escribe la
`Categoria` de una fila nueva — refactorizada a `generarIdsCursosFaltantes_()` para que el menú
manual y el disparador automático compartan un solo cálculo, sin duplicar la lógica.

**Fuera de alcance de esta ronda**: la promoción manual de Mantenimiento/Asesorías a sus sistemas
externos (Reportes de Visitas v8.5 / Excel "SGA-OTDE Track 1", ver §19.1-19.2) sigue siendo
manual — es la pieza de dispersión más grande que queda, marcada para una sesión futura que
revise primero el sistema v8.5 con cuidado antes de proponer cualquier integración directa.

## 21. Migración de trámites de tabs en `otde.html` a páginas propias (agosto 2026)

`docs/ROADMAP.md` ítem 7 (decidido 10 ago 2026) definió que los 4 trámites con formulario propio
de `otde.html` (Correo, Mantenimiento, Asesorías, Soporte) debían salir a páginas independientes,
mismo precedente que `formacion-docente.html`/`asistencia.html`, para no seguir creciendo un
archivo que ya llegaba a 4,186 líneas. El 27 ago 2026 se migraron las 4, en la misma sesión, en
orden de complejidad creciente: **Asesorías** (piloto de bajo riesgo, sin los 4 sub-formularios
anidados de Correo ni el checklist de equipos de Mantenimiento, para establecer el patrón),
**Mantenimiento**, **Soporte** y, al final, **Correo** (el más grande y complejo, con 4
sub-formularios anidados) — cada una repitiendo el mismo patrón ya piloteado. `otde.html` pasó
de 4,186 a 598 líneas.

**Decisión de diseño — header/nav/footer institucional, no minimalista**: a diferencia de
`formacion-docente.html`/`asistencia.html` (standalone, sin nav ni footer del sitio, con su
propio sistema visual), las páginas de trámite reusan `styles.css` y el header/nav/footer
completo de una página de área normal (mismo patrón que `otde.html`/`academica.html`). Mismo
razonamiento que ya usó `oficina-virtual.html` al desplegarse (§19, intro): son continuación de
un trámite ya iniciado, no una pieza de marketing/conversión aislada.

**Qué se compartió vs. qué se duplicó, y por qué.** Al leer el código real de Asesorías se
encontró una dependencia cruzada no documentada: `enviarSolicitudAsesoria()` llamaba a
`manLeerArchivoBase64()`/`MAN_TAMANO_MAX_BYTES`, ambos definidos dentro del bloque de
Mantenimiento en `otde.html` (no duplicados en el bloque de Asesorías, como sí ocurre con el
patrón de CCT autocomplete — ver §11). Migrar Asesorías sin resolver esto habría dejado el
acoplamiento invisible: funcionaría mientras Mantenimiento siguiera en `otde.html`, pero se
rompería en cuanto una sesión futura migrara Mantenimiento sin darse cuenta de que Asesorías
dependía de su código. Se resolvió extrayendo los helpers genéricos —
`toTitleCase()`, `fetchJsonConTimeout()`, `otdePoblarFuncion()`, y los dos renombrados
`leerArchivoBase64()`/`TAMANO_MAX_ARCHIVO_BYTES` (antes `manLeerArchivoBase64`/
`MAN_TAMANO_MAX_BYTES`, con nombre de Mantenimiento aunque ya no son solo suyos) — a un archivo
nuevo, `js/tramites-shared.js`, mismo patrón sin build-step que `js/cct-db.js`. Se carga con
`<script src="js/tramites-shared.js"></script>` en `otde.html` (después de `js/cct-db.js`, antes
del `<script>` inline) y en cada página propia de trámite.

El patrón de CCT autocomplete (§11) **no** se tocó ni se generalizó — sigue el mismo criterio ya
documentado ahí (cada tab/página mantiene su propia copia de `xxxSeleccionarCct`/`xxxResetCct`/
etc., prefijada); `crearCctAutocomplete()` (§16) sigue siendo la única excepción, porque los 4
sub-formularios de Correo comparten un mismo archivo. Al migrar Correo a su propia página en una
sesión futura, esa factorización seguirá teniendo sentido igual (los 4 sub-formularios seguirán
en el mismo archivo nuevo).

**CSS**: el CSS de estos formularios (`.servicio-header`, `.content-block`, `.form-button`,
`.form-container`, `.soporte-form-group` y sus hijos, `.sop-cct-wrapper`, `.sop-cct-status`,
`.sop-manual-fields`, `.soporte-submit-msg`) vivía solo en el `<style>` inline de `otde.html`,
aunque Mantenimiento y Soporte ya lo reusaban tal cual (nombres `soporte-*`/`sop-*` heredados de
cuando solo existía Soporte). Se movió a `styles.css` sin renombrar las clases — ese renombre es
un problema aparte, no se resolvió en esta migración para no ampliar el alcance. Lo que sí se
corrigió: el selector de la lista de sugerencias CCT era `#sop-cct-suggestions`, un ID que solo
existe en el formulario de Soporte — Mantenimiento (`#man-cct-suggestions`), Asesorías
(`#ase-cct-suggestions`) y los 4 de Correo (`#alt/cam/rst/inc-cct-suggestions`) nunca recibían
ese estilo (posicionamiento absoluto, fondo, scroll, hover) y mostraban la lista de sugerencias
como una lista sin estilo insertada en el flujo normal de la página — bug preexistente, no
introducido por esta migración, encontrado al mover el CSS. Se generalizó a
`ul[id$="-cct-suggestions"]`, que cubre cualquier ID con ese sufijo sin tocar ningún HTML.

**Mantenimiento (segunda migración, misma sesión).** Con el helper compartido ya resuelto por
Asesorías, esta migración no encontró ninguna dependencia cruzada nueva — `mantenimiento.html`
usa `leerArchivoBase64()`/`TAMANO_MAX_ARCHIVO_BYTES` de `js/tramites-shared.js` igual que ya
hacía dentro de `otde.html`. Lo que sí se encontró fue una segunda familia de CSS compartido no
detectada en la primera pasada: `.highlight-box`, `.benefit-list`, `.featured-box` y
`.download-button` — usadas por el contenido de Mantenimiento ("Mantenimiento al Hardware/
Software", la caja de Banco de Materiales) pero también, verificado con grep antes de mover
nada, por Correo, Soporte, Licencias Office, Chuka y Recursos (los 5 servicios que se quedan en
`otde.html`). Se movieron a `styles.css` igual que la primera familia de clases, sin renombrar.
De paso se corrigió un comentario ya obsoleto en el bloque de Correo (`otde.html`) que seguía
mencionando `manActualizarTipoCct`/`aseActualizarTipoCct` como funciones locales — ambas ya
viven en sus páginas propias, no en `otde.html`.

**Soporte (tercera migración, misma sesión).** Sin sorpresas — con los helpers y las 2 familias
de CSS ya resueltos por Asesorías y Mantenimiento, `soporte.html` no necesitó mover nada nuevo,
solo copiar el bloque `sop*` casi verbatim. La única pieza real de esta migración fue la
**referencia cruzada con Licencias Office**: Soporte y Office se recomiendan mutuamente cuando
el problema es de instalación (`otde.html` líneas ~799 y ~1035, antes de migrar), y ambos links
usaban `showServicio()` con `onclick` — funciona solo dentro de `otde.html`, entre tabs de la
misma página. Con Soporte fuera, ese mecanismo ya no aplica en ninguna de las 2 direcciones: se
reemplazó por links reales — `soporte.html` → `otde.html#office` (Office sigue siendo tab, así
que aprovecha el manejador de `location.hash` que `otde.html` ya tenía para deep-links desde
`oficina-virtual.html`) y `otde.html` (tab Office) → `soporte.html` directo, sin `onclick` ni
hash.

**Correo (cuarta y última migración, misma sesión).** El más grande con diferencia (HTML+JS
≈1,360 líneas, 4 sub-formularios anidados: Alta/Cambio de Contraseña/Eliminar Método de
Autenticación/Incidencias), pero mecánicamente fue la migración más simple de las 4 — todo lo
compartido ya estaba resuelto por las 3 anteriores (helpers en `js/tramites-shared.js`, las 2
familias de CSS en `styles.css`, el selector de sugerencias generalizado), así que fue extraer
el bloque completo verbatim sin encontrar dependencias cruzadas nuevas. `crearCctAutocomplete()`
(§16), la única función factorizada del sitio para CCT autocomplete (porque los 4 sub-
formularios de Correo comparten un mismo archivo), se quedó intacta — sigue teniendo sentido
ahora que los 4 sub-formularios siguen en el mismo archivo nuevo, `correo.html`.

Dos limpiezas de código muerto que solo tenían sentido hacerlas al migrar Correo, la última tab
con formulario que quedaba en `otde.html`:
- **`toggleForm(formId, btn)`** (helper genérico, definía un texto de botón hardcodeado para un
  flujo de Correo que ya no existía) estaba definido pero **nunca se llamaba desde ningún
  archivo del sitio** — verificado con grep antes de borrarlo. Se eliminó de `otde.html`, no se
  migró a `correo.html` (cada sub-formulario de Correo ya tiene su propio `toggleXxxForm()`
  real).
- **`<script src="js/cct-db.js">`/`<script src="js/tramites-shared.js">`** en `otde.html`: sin
  ningún formulario restante (Licencias Office/Chuka/Recursos son 100% informativos), ninguna
  de las dos librerías se usa ya ahí — verificado con grep (`CCT_DB`, `toTitleCase`,
  `fetchJsonConTimeout`, `otdePoblarFuncion`, etc., cero ocurrencias). Se quitaron los 2
  `<script>`.

**`otde.html` después de las 4 migraciones**: quedan 3 tabs, todas informativas, ninguna con
formulario (Licencias Office, Chuka, Recursos — Correo, Mantenimiento, Asesorías y Soporte
salieron), comentarios `<!-- SERVICIO N: ... -->` renumerados del 1 al 3. Licencias Office pasó
a ser la tab activa por default (antes lo era Correo, que ya no existe ahí). `otde.html` no
necesitó ganar ningún link nuevo hacia las páginas nuevas — se llega igual que a Formación
Docente, solo vía `oficina-virtual.html` (con la única excepción del link Office↔Soporte, que ya
existía como referencia cruzada antes de la migración).

**`oficina-virtual.html`**: los 4 links que apuntaban a estos trámites (`otde.html#asesorias`,
`otde.html#mantenimiento`, `otde.html#soporte`, `otde.html#correo`) se actualizaron a
`asesorias.html`/`mantenimiento.html`/`soporte.html`/`correo.html`. Los links de "Consultar
estatus →" no cambiaron — siguen siendo `#buscar-folio` contra las mismas URLs de Apps Script,
sin tocar ningún backend.

**`docs/ROADMAP.md` ítem 7 queda resuelto por completo** — las 4 páginas de trámite existen y
`otde.html` terminó con solo contenido informativo. Ningún pendiente nuevo de este ítem para
sesiones futuras.

## 22. Ceremonias Cívicas — reserva, ficha, cobertura y reporte PDF (agosto 2026)

Primer sistema del repo que no es un trámite de OTDE — lo usan ~20 jefes de área de toda la
Subdirección más docentes que se sumen, para reservar y reportar sus visitas de acompañamiento
al inicio de ciclo escolar y a las ceremonias cívicas semanales. Backend propio
(`apps-script/visitas-jefes.gs`, Sheet real `Seguimiento_Ceremonias_Cívicas_26-27`, tab
"Reservas") y dos páginas: `ceremonias-civicas.html` (reserva + histórico + cobertura) y
`ficha-ceremonias-civicas.html` (reporte post-visita).

**Por qué el folio sí hace trabajo real aquí, a diferencia de otros trámites.** En Correo/
Mantenimiento/Asesorías/Soporte el folio es solo un identificador de seguimiento. Aquí además
es la llave que permite (a) bloquear que dos personas reserven la misma escuela la misma semana
(`visExisteReservaActiva_()`, comparando CCT + lunes de la semana calculado con
`visLunesDeLaSemana_()`, dentro de un `LockService.getScriptLock()` para que dos reservas casi
simultáneas no pasen ambas la verificación) y (b) que la ficha post-visita **actualice la misma
fila** que creó la reserva en vez de crear una nueva (`visBuscarFilaPorFolio_()` + `setValues()`
sobre la fila encontrada) — mismo patrón que `manDoPostReporteVisita_()`/
`manBuscarFilaReportePorFolio_()` de `mantenimiento.gs`, aquí generalizado a
`visDoPostFicha_()`/`visBuscarFilaPorFolio_()`.

**Sin notificaciones, a propósito.** A diferencia de todos los demás backends de OTDE, este
proyecto no manda correo ni Telegram a nadie — decisión explícita de Jorge para no agregar
fricción a ~40 personas llenando un formulario rápido. El folio se muestra en pantalla al
reservar y en el mensaje de éxito con una liga directa a la ficha
(`ficha-ceremonias-civicas.html?folio=...`); no hay respaldo por correo si alguien lo pierde,
más allá de solicitarlo directamente a OTDE. Por esto mismo, el formulario de reserva no pide
correo ni teléfono — se quitaron del HTML y de `visValidarReserva_()` (antes eran campos
requeridos/opcionales respectivamente, como en el resto del sitio; aquí no tenía caso pedirlos).

**Esquema de la Sheet "Reservas" (24 columnas, `ENCABEZADOS_VIS_RESERVAS`).** A-D identifican la
reserva (Fecha, Folio, Nombre, Cargo/Área); E-F (Correo/Teléfono) quedan siempre vacías por la
decisión de arriba pero **no se quitaron del esquema**, mismo criterio de todo el sitio de no
correr columnas ya existentes; G-N son la escuela/semana/tipo/estatus de la reserva; O-R se
llenan al completar la ficha (fecha real, evidencias, observaciones de operatividad, fecha de
envío); S-W (agregadas en la misma sesión, no en una ronda posterior) son los campos pensados
para el Community Manager — Nombre de la actividad, Propósito, Convocados/Participantes,
Descripción general, Cantidad de asistentes; X es el Motivo de revisita (ver cobertura, abajo).

**Fotos comprimidas en el navegador antes de subir.** Hasta `VIS_MAX_FOTOS`=20 fotos por ficha
(antes 6, ampliado a pedido de Jorge). Para que 20 fotos de celular (4-8MB cada una típicamente)
no acerquen el envío al límite de payload de Apps Script ni se sientan pesadas de subir, cada
foto se redimensiona a `FICHA_COMPRESION_ANCHO_MAX`=1600px de ancho y se recodifica a JPEG
calidad `FICHA_COMPRESION_CALIDAD`=0.8 vía `<canvas>` (`comprimirImagen()` en
`ficha-ceremonias-civicas.html`) antes de convertir a base64 y enviar — típicamente deja cada
foto en unos cientos de KB. 1600px/calidad 0.8 es más que suficiente para publicaciones de
Facebook (Meta vuelve a comprimir cualquier imagen que se suba y rara vez muestra más de
~1200-2048px en el feed); si en el futuro se necesitara mayor resolución para impresos grandes
(pósters, lonas), esos dos valores son el único lugar a subir. El backend (`VIS_TAMANO_MAX_BYTES`
= 8MB por foto) queda como techo de seguridad, no como límite real esperado.

**Cobertura desigual — resuelto con avisos, no con un candado.** El bloqueo de arriba solo
impide duplicar escuela+semana; nada impedía que la misma escuela recibiera varias visitas en
semanas distintas mientras otras nunca se visitaban. Jorge confirmó que una revisita legítima
(seguimiento a compromisos acordados en una visita anterior) debe seguir siendo posible, así que
no cabía un bloqueo duro. En su lugar: un contador de cobertura en `ceremonias-civicas.html`
("N de \<total\> escuelas visitadas este ciclo", calculado en el cliente contra `CCT_DB`) y un
aviso al reservar con el motivo obligatorio (columna X, `datos.motivoRevisita`) para dejar
rastro de por qué se repitió sin impedirlo.

**Hueco encontrado y cerrado (10 sep 2026): los avisos solo miraban `estatus === 'Realizada'`,
así que una "Reservada" nunca completada era invisible.** Causa raíz completa y fix en
`docs/QA-NOTES.md #28`/`#29`. Resultado, todo en `ceremonias-civicas.html` sin tocar el `.gs`:
`visRevisarConflicto()` es ahora una cascada de 3 niveles al reservar — "Reservada" **vencida**
(misma escuela, +3 días después de su fecha planeada sin ficha, calculado en el cliente con
`visEsVencida()` — **no depende de que el trigger diario del backend esté corriendo**, es
defensa en profundidad) > "Reservada" **pendiente** (otra semana, dentro de su ventana) >
"Realizada" (rama original, sin cambios). Motivo de revisita pasó de opcional a obligatorio, y
se agregó un checkbox de confirmación explícita ("Leí el aviso... y decido continuar") que se
resetea cada vez que cambia el CCT o la fecha — ninguno de los dos es un candado duro, solo
fricción real en vez de una advertencia ignorable. `visEtiquetaCobertura()` unifica el mismo
criterio (con fecha y nombre de quien reservó) en dos lugares: la sugerencia del autocomplete de
CCT y, sobre todo, la caja de estatus verde que queda **persistente** después de seleccionar la
escuela (antes solo vivía en la sugerencia, que desaparece al elegir — ahí es donde más importa
verla). La tabla de historial marca "⚠ Sin ficha" en cualquier "Reservada" vencida, para
detectarla con solo ver la tabla. `enviarReserva()` ahora refresca `visReservasCache` justo
antes de validar, no solo al abrir la página. "Ceremonia cívica semanal" quedó preseleccionada
en Tipo de visita (es la única visita real que resta el ciclo), sin quitar "Inicio de ciclo
escolar" del `<select>` — se necesitará de nuevo en el ciclo 2027-2028.

**Panel de cobertura por persona/sector, protegido con clave — reactivado, y con una prueba
temporal sin clave (sep 2026).** Visitas realizadas por persona y escuelas visitadas por sector,
en barras CSS simples (sin librería nueva) dentro de `ceremonias-civicas.html`. Jorge planteó que,
aunque el link del sitio "es solo para gente de confianza", puede filtrarse — y como el sitio no
tiene login real (misma decisión ya tomada para todo el sitio, ver §19 sobre
`oficina-virtual.html`), la respuesta fue acotar el problema en vez de resolverlo por completo:
solo el panel de cobertura (que expone desempeño individual por docente) pide una clave — reservar
y la ficha se quedan abiertos, igual que el resto del sitio. Mismo patrón `PANEL_TOKEN` que ya usa
`panel-otde.gs`/`asesorias.gs`, aquí `DASHBOARD_TOKEN` (`visConfigurarTokenDashboard('clave')`,
endpoint `?action=dashboard&token=...` → `visObtenerDashboard_()`). **A diferencia del reporte PDF
(abajo), este endpoint sí es parte del `doGet` del Web App — cualquier cambio a
`visObtenerDashboard_()` necesita "Nueva implementación" al redesplegar, no basta con guardar en
el editor.** El bloque HTML estuvo comentado (no borrado) hasta el 6 sep 2026 a petición de
Jorge, para no mostrarlo en las primeras semanas del ciclo; con una semana de datos reales ya en
producción, se reactivó. Esa misma sesión Jorge pidió además probar unos días **sin** el candado
de clave, para ver si conviene dejarlo público: `visConfigurarDashboardPublico(activo)` nueva,
guarda `DASHBOARD_PUBLICO` (`'true'`/`'false'`) en las Propiedades del script, y
`visObtenerDashboard_()` revisa ese flag antes de exigir `DASHBOARD_TOKEN` — si está activo, deja
pasar cualquier request sin importar el token recibido. El frontend quitó el campo de clave del
HTML y dejó un botón directo "Ver panel". Revertir a acceso restringido es
`visConfigurarDashboardPublico(false)` en el editor (no requiere redeploy, es una Script Property)
más regresar el campo de clave al HTML si se quiere ocultar también la entrada visualmente.

**Reporte PDF para quien da seguimiento sin usar Sheets ni correo activamente.** Distinto del
panel de cobertura: aquí no hay manera digital razonable de darle acceso directo, así que la
solución fue que alguien más (Jorge u otra persona) le imprima o le platique un resumen
periódico. `visGenerarReporteSeguimiento_()`, en el menú "SEPRN Visitas" del Sheet (no en el Web
App — no necesita redeploy, basta con pegar el código y guardar), genera un PDF con tres
secciones: próximas visitas (tabla), realizadas en los últimos `VIS_REPORTE_DIAS_ATRAS`=14 días
(en tarjetas legibles, con la Operatividad completa en texto corrido — no una tabla apretada,
porque es el dato que más le importa a quien da seguimiento) y pendientes "No realizada". Misma
técnica HTML→PDF que `manGenerarPDFReporte_()` de `mantenimiento.gs`
(`Utilities.newBlob(html,'text/html').getAs('application/pdf')`), sin la pleca de logos
institucional (ese base64 vive solo en el proyecto de Mantenimiento, no se duplicó para un
documento de uso interno). Se guarda en Drive, carpeta "Reportes de Seguimiento — Ceremonias
Cívicas".

**Validación automática de "No realizada".** La ficha misma es la prueba de que la visita
ocurrió — si no llega, se asume que no se hizo. `visMarcarNoRealizadas_()` recorre las reservas
en estatus "Reservada" cuya fecha planeada tenga más de `VIS_DIAS_LIMITE_VALIDACION`=3 días y
las marca "No realizada"; se instala como trigger de tiempo diario
(`visInstalarTriggerValidacion()`, nunca llamado `onEdit` a secas, mismo criterio de triggers
instalables del resto del sitio) desde el menú del Sheet, no automáticamente al desplegar. **Este
trigger nunca se había instalado en el proyecto real** hasta el 10 sep 2026 — confirmado y
corregido en la misma sesión del hallazgo de arriba, junto con una limpieza retroactiva
(`visMarcarNoRealizadas_()` corrida una vez a mano). Al correrla, `visMarcarNoRealizadas_()` no
aparecía en el desplegable de funciones del editor por terminar en guion bajo — hubo que
envolverla en una función temporal sin guion bajo para poder seleccionarla (ver
`docs/QA-NOTES.md #29`).

**Decisión de arquitectura — Fase 2 (reporte general de actividad para el CM) queda separada,
sin construir.** Jorge notó que el folio de Ceremonias Cívicas no puede ser la llave de entrada
de un futuro reporte general para el Community Manager (Facebook), porque ese caso de uso no
tiene preselección: cualquier oficina de SEPRN reporta su propia actividad por su cuenta, sin
que exista una reserva previa que el folio pudiera desbloquear — exigirlo ahí sería un obstáculo
sin propósito. Resuelto con dos flujos independientes en vez de forzar uno a servir ambos casos:
Ceremonias Cívicas mantiene folio obligatorio (arriba, hace trabajo real); el reporte general
(`docs/ROADMAP.md` ítem 13, no construido) no pedirá folio de entrada — el folio se generaría al
final solo como referencia, clonando el patrón de campos de la ficha (nombre de actividad,
propósito, convocados, descripción, fotos comprimidas) sin el paso de reserva previa, mismo
criterio que `asesorias.gs` clonado de `mantenimiento.gs`, con Sheet propia (no comparte la de
Ceremonias Cívicas, mismo criterio de una-Sheet-por-trámite ya usado en OTDE). El nombre
`ficha-informativa-visita.html` (genérico, sin "ceremonias") quedó reservado para esa página
futura — la ficha actual se renombró a `ficha-ceremonias-civicas.html` para liberarlo.

**Ajustes de UI/UX encontrados en pruebas y corregidos en la misma sesión.** El link dentro de
la caja guinda de `ceremonias-civicas.html` (`.servicio-header p a`) no tenía color propio y
heredaba el azul/morado por defecto del navegador — es el primer `<a>` dentro de un
`.servicio-header` en todo el sitio, así que nunca se había estilizado; ahora usa un caramelo
claro inline. "Datos de la actividad" y "Operatividad de la escuela" en la ficha tenían el mismo
tratamiento visual pese a tener audiencias distintas (una va al CM, la otra es interna) — se
agregaron badges "Para difusión"/"Uso interno" junto a cada título. El bloque "Localiza tu
visita" se quedaba visible con el formulario completo aunque la precarga automática por
`?folio=...` ya hubiera funcionado — ahora se colapsa a una línea compacta
(`mostrarBuscadorFolio()`/`ficha-folio-encontrado`) en cuanto la búsqueda tiene éxito, manual o
automática. El aviso de qué fotografiar + protección de menores de edad, que antes solo vivía en
la ficha (después de la visita, cuando ya no sirve para planear), se agregó también al
formulario de reserva de `ceremonias-civicas.html`, antes del botón "Reservar visita".

**Ajustes puntuales de sesión siguiente (30 ago 2026).** El select "Subjefatura/Oficina" ganó
dos opciones nuevas — "Encargada del Despacho" (primera opción real, antes de las Subjefaturas) y
"Secretaría Particular" (entre Recursos y OTDE) — a pedido de Jorge, sin tocar la lógica de
`visToggleOtroCargo()`. Además, Jorge reportó que el campo "Fecha planeada" (`#vis-fecha`) se
desbordaba en móvil; no se logró reproducir en Chrome (probado a 371px de viewport real vía
iframe same-origin, sin overflow) ni en headless de este equipo (fuerza un mínimo de ventana de
500px, inútil para simular anchos de celular) — el patrón encaja con un bug conocido de Safari/
iOS donde `<input type="date">` ignora el `width` del contenedor. Se aplicó el fix estándar
(`max-width:100%; min-width:0; -webkit-appearance:none; appearance:none` en `#vis-fecha`) sin
poder confirmarlo contra Safari real; si el problema persiste, siguiente paso es revisar con
captura de pantalla real del teléfono de Jorge en vez de seguir adivinando.

**Fix de rendimiento en el envío de la ficha — timeout y subida de fotos (31 ago 2026).**
Jefes reportaban "el servidor tardó en responder" al enviar la ficha con varias fotos. Un
performance test en vivo contra el endpoint real (`curl`, con reservas y fichas de prueba
claramente marcadas y borradas después) confirmó la causa: el envío tardaba 20.2s con 5 fotos,
30.5s con 10 (ya por encima del timeout) y 68.7s con las 20 máximas — y en ese último caso el
servidor sí terminaba de guardar la ficha completa (Sheet + fotos en Drive), solo que el
navegador ya había abortado el `fetch()` y mostrado el error, dando a los jefes la falsa
impresión de que su información se perdió. Causa raíz: `visSubirFotos_()` hacía dos llamadas a
Drive por foto (`carpeta.createFile()` + `archivo.setSharing()`), en serie, sin ninguna
concurrencia posible en Apps Script. Dos cambios, verificados en vivo con el mismo test:

- **`visObtenerCarpetaFotos_()` comparte la carpeta completa** ("cualquiera con el link, ver")
  una sola vez por envío, en vez de compartir cada foto por separado — los archivos nuevos
  heredan ese permiso de la carpeta (comportamiento estándar de Drive). Repetir la llamada en
  cada invocación no falla aunque ya esté puesta. `visSubirFotos_()` ya no llama
  `archivo.setSharing()` por foto. Con esto, 20 fotos bajaron a 35.4s (de 68.7s) y 10 fotos a
  21.5s (de 30.5s) en la misma prueba. Verificado con `curl` sin sesión que el link de una foto
  real abre y descarga la imagen correcta.
- **`FICHA_TIMEOUT_ENVIO_MS`=120000** en `ficha-ceremonias-civicas.html`, solo para este envío
  (el resto del sitio sigue en el default de 30s) — vía un tercer parámetro opcional `timeoutMs`
  agregado a `fetchJsonConTimeout()` en `js/tramites-shared.js`, retrocompatible con las demás
  ~12 llamadas del sitio que no lo pasan. Con avisos progresivos en pantalla ("puede tardar un
  poco más" a los 10s, "esto está tardando más de lo usual, no cierres esta página" a los 30s —
  mismo patrón que `formacion-docente.html`), para que el envío largo no se sienta congelado.

Publicado directo a `origin/main` vía rama `publish-fix-fotos-ceremonias` (mismo mecanismo de
publicación aislada de siempre) — commit `7a0127d`. Ver `docs/QA-NOTES.md #23` para el detalle
en formato de bug cazado.

**Idempotencia de la ficha post-visita (sep 2026) — cierra el hueco que dejó el fix de arriba.**
El fix de rendimiento redujo cuánto tardaba el envío, pero no eliminó el escenario de que el
timeout de 120s venciera con el servidor todavía guardando de fondo — y cuando eso pasaba, el
mensaje de error invitaba a reintentar, y cada reintento repetía la subida completa de fotos
porque `visDoPostFicha_()` no tenía ningún control de duplicados (a diferencia de
`visDoPostReservar_()`, protegido desde su diseño original). Confirmado en producción: varios
jefes con datos y fotos duplicadas hasta 5 veces. Fix: `visDoPostFicha_()` ahora envuelve toda su
lógica en `LockService.getScriptLock()`, y antes de tocar Drive revisa si la fila ya tiene
`Estatus === 'Realizada'` — si es así, responde `{status:'ya_enviada', folio, fotos}` sin volver a
llamar `visSubirFotos_()`, y el frontend lo trata como éxito, no como error. De paso, la
validación de campos obligatorios (antes corría después de subir las fotos) se movió antes de
`visSubirFotos_()`, para que un envío con campos faltantes ya no deje fotos huérfanas en Drive.
Ver `docs/QA-NOTES.md #26` para el detalle en formato de bug cazado.

**Fotos organizadas por semana en Drive (sep 2026).** Todo caía antes en la raíz de la carpeta
"Fotos de Visitas Jefes" — cada vez más difícil de recorrer a mano conforme avanza el ciclo.
Nueva `visObtenerCarpetaSemana_(carpetaBase, fechaISO)`: crea o reutiliza una subcarpeta
`Semana YYYY-MM-DD` (el lunes de la semana de `fechaISO`, mismo criterio que ya usa
`visLunesDeLaSemana_()` para la columna "Semana (lunes)" de la hoja, así que el nombre de la
carpeta coincide con lo que ya se ve en el histórico) y la comparte "cualquiera con el link, ver"
una sola vez por envío — mismo criterio de rendimiento que `visObtenerCarpetaFotos_()`.
`visSubirFotos_()` sube ahí en vez de a la carpeta raíz. Las fotos subidas antes de este cambio se
quedan donde estaban; esto solo organiza los envíos nuevos, no migra el histórico.

**Ronda de UX tras una semana en producción (6 sep 2026) — feedback real, no hallazgo interno.**
Jorge trajo una lista de fricciones reportadas por los ~20 jefes usando el sistema:
- El botón "Reservar visita" (patrón `.form-button`/`.form-container` compartido con las páginas
  de trámite de OTDE, colapsado por defecto en esas páginas) no se leía como algo que había que
  abrir, y se confundía con el buscador de historial de más abajo. Fix: en esta página el
  formulario **empieza expandido** (`#form-reservar` con la clase `active` desde el HTML, el
  botón arranca en su estado "Ocultar formulario") — sigue siendo colapsable con el mismo
  `toggleReservarForm()` de siempre, solo cambió el estado inicial. El buscador (`#vis-buscar`)
  ganó una etiqueta ("Buscar en el historial de abajo") y una aclaración explícita de que no
  reserva nada.
- El historial crecía sin límite (`visRenderTabla()` volcaba todo `visReservasCache` de una sola
  vez). Se agregó paginación 100% cliente (`VIS_TABLA_PAGE_SIZE`=20, `visPaginaActual`, funciones
  `visBuscarCambio()`/`visPaginaAnterior()`/`visPaginaSiguiente()`) — los datos ya se cargaban
  completos en memoria, así que no hizo falta ningún cambio de backend ni de `?action=disponibilidad`.
  La búsqueda resetea a la página 1; un clamp defensivo dentro de `visRenderTabla()` corrige
  cualquier página fuera de rango aunque algo llame a las funciones de navegación directamente.
- Los mensajes de confirmación/error (`.soporte-submit-msg`, compartida con los 4 trámites de
  OTDE) eran un texto plano sin posición ni énfasis — parte del motivo por el que un jefe no
  sabía si su ficha ya se había enviado. Reforzados solo en estas dos páginas (selectores por ID,
  `#reservar-msg`/`#ficha-msg`, para no tocar la clase compartida): ícono circular (✓/!, vía
  `::before` con `content`), sombra, borde lateral grueso, y `scrollIntoView()` automático al
  mostrarse. **Oct 2026:** el éxito de la reserva ya no usa `#reservar-msg`. Lo reemplaza la
  tarjeta `#reservar-ok` (`pintarConfirmacion()`), que oculta el formulario hasta "Reservar otra
  visita" (`reservarOtra()`): folio destacado con "Copiar folio", resumen (escuela, CCT, sector,
  zona, fecha larga, tipo, responsable), comprobante PNG en canvas
  (`guardarComprobanteVisita()`: en celular abre `navigator.share`, en computadora se descarga) y
  WhatsApp (`textoWhatsAppVisita()`). Todo se genera en el navegador, sin cambios de backend: el
  `POST` sigue devolviendo solo `{status, folio}` y la tarjeta usa los `datos` que ya se
  enviaron. `#reservar-msg` queda solo para errores, con el texto dentro de un `<span>`
  (`docs/QA-NOTES.md #50`). Las esperas usan el componente de §29.
- Se agregó una guía "Cómo funciona, paso a paso" (4 pasos) antes del formulario. Se probó
  primero resumir el párrafo largo del `.servicio-header` (pendiente documentado en
  `docs/ROADMAP.md` ítem 14) a una sola oración, pero Jorge pidió restaurar el texto institucional
  completo — el problema de UI/UX de ese ítem terminó resolviéndose con el formulario expandido
  por defecto y la guía nueva, no con acortar el contenido.

**Cuatro mejoras por etapas, pedidas por Jorge tras una semana de uso real (20 sep 2026,
implementadas por etapas — cada una probada con un arnés de Node antes de entregarse — y
desplegadas por Jorge el mismo día).**

- **Etapa 1 — filtros de historial + sectores sin visitar, 100% frontend.** `visRenderTabla()`
  ganó chips de estatus (Todos/Reservada/Realizada/No realizada/Cancelada/**⚠ Vencida**, este
  último un pseudo-estatus — `estatus==='Reservada' && visEsVencida(fechaPlaneada)`, reutiliza la
  misma lógica del badge "⚠ Sin ficha" ya existente) y un rango de fechas Desde/Hasta sobre
  `fechaPlaneada`, combinados por AND con el buscador de texto ya existente. Panel de cobertura:
  `renderDashboard()` calculaba `totalPorSector` completo (iterando todo `CCT_DB`) pero solo
  pintaba `data.porSector` (backend, solo sectores con ≥1 visita "Realizada") — un sector en cero
  simplemente nunca aparecía aunque el dato para saberlo ya estaba en memoria. Fix: iterar sobre
  `Object.keys(totalPorSector)`, cruzando contra `data.porSector` (default 0), ordenado de menor a
  mayor cobertura para que los sectores en 0 —marcados "⚠ 0 / X", track rosa, texto
  guinda-acento— queden arriba, no al fondo de la lista.
- **Etapa 2 — reagendar/cancelar visita, backend + frontend.** Nueva sección "Reagendar o
  cancelar mi visita" en `ceremonias-civicas.html`, mismo patrón "folio manual → colapsa a una
  línea" que ya usa `ficha-ceremonias-civicas.html` (ids propios `vis-gestion-*`) — **decisión
  deliberada de no ofrecer un selector de la lista**: `visListarDisponibilidad()` no incluye
  folio a propósito (es el único "secreto" que autoriza actuar sobre una reserva ajena; listarlo
  en la tabla pública del historial le habría dado a cualquiera de los ~20 jefes la capacidad de
  reagendar/cancelar la reserva de otro). Backend: dos acciones nuevas en `doPost`
  (`accion:'reagendar'`/`'cancelar'` → `visDoPostReagendar_()`/`visDoPostCancelar_()`), mismo
  molde que `visDoPostFicha_()` (`LockService` + `visBuscarFilaPorFolio_()` + chequeo de estatus).
  `Realizada`/`Cancelada` quedan terminales; `Reservada`/`No realizada` son accionables a
  propósito — si el trigger diario ya marcó "No realizada" por falta de ficha, reagendar la
  regresa a "Reservada" en vez de obligar a crear una reserva nueva sin relación con la original.
  `visExisteReservaActiva_()` ganó un 4º parámetro opcional `excluirRowIndex` (retrocompatible)
  para que reagendar valide la semana destino sin chocar contra su propia fila. Columna nueva Y,
  `COL_VIS_HISTORIAL_CAMBIOS=25` ("Historial de cambios"), auto-heal vía el mecanismo ya existente
  de `visObtenerHojaReservas()` — bitácora de líneas unidas por `\n` (mismo patrón que
  "Evidencias"), escrita por el helper nuevo `visRegistrarCambio_()`.
- **Etapa 3 — fecha de referencia en el reporte PDF + segundo reporte resumido, 100% backend,
  acciones de menú (sin redeploy del Web App).** `visGenerarReporteSeguimiento_()` (el reporte ya
  existente) ahora arranca con `visPedirFechaReferencia_()` (`ui.prompt` dd/mm/aaaa, vacío=hoy,
  cancelar aborta sin generar nada) — la fecha elegida sustituye a `new Date()` para calcular
  `limiteAtras` y el nombre del archivo, mientras una variable `ahora` aparte guarda el momento
  real de generación para el pie del PDF ("Fecha de referencia" vs. "Generado el", ya no una sola
  fecha ambigua). **Bug real encontrado en pruebas, antes de llegar a producción**: los filtros de
  "recientes" solo tenían límite inferior (`f >= limiteAtras`); con `hoy` fijo a "ahora mismo"
  (diseño original) nunca importaba, pero en cuanto `hoy` puede ser una fecha pasada, una fila
  fechada *después* de esa referencia se colaba igual — el reporte mostraba visitas que "en ese
  momento" todavía no habían pasado. Corregido agregando `&& f <= hoy` a los tres filtros
  afectados. Ver `docs/QA-NOTES.md #33`. `visGenerarReporteResumen_()` es el segundo reporte
  (columnas C/D/G/H/I/J/O/Q/U/V/W, acotado a `Realizada` dentro de la misma ventana que la sección
  "Realizadas" del reporte 1) — llamado "resumido", no "de difusión": la columna Q (Observaciones
  de operatividad) está documentada en `ficha-ceremonias-civicas.html` como uso interno, mezclarla
  bajo el nombre "difusión" habría sugerido que el PDF está listo para reenviar tal cual afuera de
  OTDE. **Rediseñado el mismo día tras feedback de Jorge** ("difícil de leer"): la primera versión
  metía las 11 columnas en una sola fila de tabla a 8.5px; el rediseño usa tarjetas (mismo patrón
  visual que la sección "Realizadas" del reporte 1 — título con escuela+fecha, línea de metadatos,
  cada campo de contenido en su propia línea etiquetada a todo el ancho). Ambos reportes
  reutilizan `visObtenerCarpetaReportes_()` (mismo folder de Drive) y `visFechaLocal_()`/
  `visLunesDeLaSemana_()` ya existentes.
- **Etapa 4 — dashboard dentro de la propia hoja de cálculo, no en el sitio.** Corrección de
  rumbo real, no un simple ajuste: la pregunta de aclaración inicial solo ofrecía dos opciones de
  frontend ("ampliar el panel de cobertura del sitio" / "página nueva") — ninguna era lo que Jorge
  pedía desde el mensaje original. El "dashboard" siempre fue uno **dentro de la Sheet**, mismo
  espíritu que `apps-script/panel-otde.gs` pero sin su arquitectura de proyecto-aparte-con-
  `UrlFetchApp`-y-token (innecesaria aquí: los datos ya viven en la misma Sheet a la que
  `visitas-jefes.gs` ya está bound). Nueva pestaña "Dashboard" (`visObtenerHojaDashboard_()`,
  get-or-create), actualizada por `visActualizarDashboardHoja_()` desde el menú "SEPRN Visitas" →
  "Actualizar dashboard (hoja)": cuatro bloques apilados (mezcla de estatus con % y los mismos
  colores que `.vis-badge-*` del sitio; visitas realizadas por persona, sin el límite de
  `DASHBOARD_TOKEN` del panel del sitio porque aquí solo entra quien ya tiene acceso de edición a
  la Sheet; por sector; tendencia semanal agrupada por la semana de la **Fecha de visita real**,
  no la planeada, para que un reagendar no distorsione la lectura), escritos por el helper
  genérico `visEscribirBloqueDashboard_()` (título+encabezados+filas+color opcional). Sin
  cobertura 0/X en esta pestaña — deliberado, para no duplicar en el `.gs` el catálogo de
  escuelas-por-sector que hoy solo vive en `js/cct-db.js` (inaccesible desde Apps Script sin
  mantenerlo por partida doble); ese ángulo ya lo cubre el Panel de cobertura del sitio (Etapa 1).
  Presentación tabla-con-colores, no gráficas nativas de Sheets — decisión de Jorge.
- **Escuelas pendientes de visita (29 sep 2026, 100% frontend).** Sección `#vis-pendientes` en
  `ceremonias-civicas.html`: escuelas de `CCT_DB` (`tipo==='escuela'`) sin `Realizada` ni
  `Reservada` vigente en `visReservasCache` (`visEscuelaOcupada()`; una `Reservada` vencida según
  `visEsVencida()` no aparta). Filtros sector/zona/municipio/turno + buscador, tarjetas de 20 por
  página (`visPendRender()`), recalculadas al final de `cargarDisponibilidad()` (y por lo tanto
  tras reservar/reagendar/cancelar). "Elegir esta escuela" → `visElegirPendiente()` →
  `visSeleccionarCct()`, así que avisos y validaciones son los de siempre. El autocomplete de CCT
  usa `visCoincidenciasCct()` (libres primero), la misma función en la lista de sugerencias y en
  la tecla Enter para que el índice resaltado coincida. Turno/domicilio/colonia/localidad/C.P.
  viven en `js/escuelas-direcciones.js` (`ESCUELAS_DIRECCIONES`, llave CCT), generado desde
  `Catalogo SEPRN direcciones.xlsx` y cargado solo en esta página — no se agregó a
  `js/cct-db.js` porque lo cargan otras páginas que no lo necesitan.
- **Archivo de "No realizada"/"Cancelada" (29 sep 2026).** Pestaña `Archivo — No realizadas`
  (`HOJA_VIS_ARCHIVO`, mismos encabezados + `Fecha de archivado`, `visObtenerHojaArchivo_()`).
  `visArchivarNoRealizadas_()` mueve ahí esas filas a los `VIS_DIAS_ARCHIVO` (7) días de la fecha
  planeada — ~4 días visibles como "No realizada" para poder reagendar —; corre al final de
  `visMarcarNoRealizadas_()` (mismo trigger diario) y desde el menú
  (`visArchivarNoRealizadasAhora()`, sin guion bajo por el gotcha del editor; además quita folios
  repetidos del archivo con `visQuitarRepetidosArchivo_()`). Copia primero y borra después, de
  abajo hacia arriba, con `LockService`; no recopia un folio ya archivado, quita el filtro básico
  de la hoja durante el borrado y lo restaura (`visConFiltroQuitado_()`, ver
  `docs/QA-NOTES.md #48`) y al final comprueba que las filas salieron (error explícito si no).
  Efectos: `?action=disponibilidad` lee solo `Reservas`, así que lo archivado desaparece del
  sitio solo; `visGenerarFolio()` toma el máximo también del archivo (`visFilasArchivo_()`), o un
  folio archivado se reemitiría; `visConsultarFolio_()` busca en el archivo y responde
  `archivada: true` (el sitio y la ficha ya no ofrecen reagendar/cancelar/ficha); las acciones de
  `doPost` con un folio archivado responden con `visMensajeFolioNoEncontrado_()`; el reporte de
  seguimiento y el Dashboard de la hoja cuentan el archivo, y el Dashboard agrega "Reservas no
  realizadas por persona" — el registro que pidió la maestra de seguimiento.

---

## 23. Favicon PNG + `og:image` en las 26 páginas del sitio (agosto 2026)

Jorge reportó que al compartir el link del sitio por WhatsApp, solo la URL de `index.html`
mostraba un ícono en la vista previa — las demás páginas no. Causa raíz encontrada: ninguna
página tenía `og:image` (ni siquiera las 14 que ya traían el resto del bloque `og:` — `og:type`/
`og:site_name`/`og:title`/`og:description`/`og:url`, ver checklist en §10), y el único favicon
existente era `favicon.svg` — WhatsApp (igual que la mayoría de crawlers de redes sociales para
vistas previas de links) no rasteriza SVG para la miniatura, solo PNG/JPG. La vista previa de
`index.html` que Jorge veía casi seguro era una cacheada por WhatsApp de antes de que el sitio se
quedara solo con favicon SVG — no evidencia de que siguiera funcionando de verdad.

**Fix aplicado a las 26 páginas HTML del repo (`*.html` en la raíz):**
- `favicon-192.png` (nuevo, en la raíz junto a `favicon.svg`) — PNG 192×192 renderizado del mismo
  logomark NE/ZA de `favicon.svg` (guinda `#56212f` de fondo, texto NE/ZA en caramelo claro),
  referenciado con `<link rel="icon" type="image/png" sizes="192x192" href="favicon-192.png">`
  justo después del `<link>` del SVG existente — el SVG se conserva para los navegadores que sí
  lo soportan, el PNG es el que necesitan los crawlers de redes sociales.
- `images/og-image.png` (nuevo, 512×512, mismo logomark) — usado como `og:image` en las 26
  páginas. Es una imagen genérica de marca, no un banner por página; si en el futuro se quiere un
  `og:image` distinto por sección, sustituir solo esa línea en la página correspondiente.
- Las 14 páginas que ya tenían bloque `og:` (`index.html`, `otde.html`, `oficina-virtual.html`,
  `cte.html`, `nosotros.html`, `contacto.html`, `areas.html`, `academica.html`, `personal.html`,
  `planeacion.html`, `recursos.html`, `juridico.html`, `oeve.html`, `protocolos.html`) solo
  ganaron la línea `og:image` nueva, después de `og:url`.
- Las 12 páginas que no tenían ningún bloque `og:` (`ceremonias-civicas.html`,
  `ficha-ceremonias-civicas.html`, `soporte.html`, `mantenimiento.html`, `asesorias.html`,
  `correo.html`, `formacion-docente.html`, `instructivo-formacion-docente.html`,
  `reporte-visita.html`, `asistencia.html`, `charla-ia.html`, `404.html`) recibieron el bloque
  completo (`og:type`/`og:site_name`/`og:title`/`og:description`/`og:url`/`og:image`), insertado
  justo antes de `</head>` — mismo lugar donde ya vivía en las páginas que lo tenían. `og:title`
  se derivó del `<title>` de cada página quitándole el sufijo de marca (` - SEPRN`, `| OTDE NEZA`,
  etc.); `og:description` reusa el `<meta name="description">` existente tal cual. Cuatro páginas
  no tenían `meta description` (`404.html`, `asistencia.html`,
  `instructivo-formacion-docente.html`, `reporte-visita.html`) y se les redactó una descripción
  corta nueva para el `og:description`.
- Checklist de páginas nuevas (§10) actualizado para exigir el PNG del favicon y `og:image` de
  aquí en adelante — omitirlos en una página nueva reintroduce el mismo bug.

**No verificado con una vista previa real de WhatsApp en esta sesión** (no hay forma de probarlo
sin publicar a producción y compartir un link real) — pendiente que Jorge confirme viendo la
vista previa en su teléfono después del siguiente deploy. WhatsApp además cachea vistas previas
ya generadas, así que un link ya compartido antes puede tardar en reflejar el cambio.

## 24. "Planchado" de hojas de trámite: dropdowns + semáforo + protección de solo aviso (sep 2026)

Jorge pidió dejar las bases (hojas de Sheets) de los 5 trámites de Oficina Virtual "bien
planchadas" para el equipo — listas desplegables donde aplique y semaforización por color — más
un manual visual de qué mover, qué llenar y qué no tocar. Piloto completo en **Mantenimiento**,
repetido en **Asesorías** y **Correo** el mismo 1 sep 2026 (mismo patrón, sin sorpresas), y en
**Soporte** y **Formación Docente** el 3 sep 2026 — con los 5 trámites cubiertos,
`docs/ROADMAP.md` ítem 16 queda resuelto.

**Por qué Apps Script y no la API de Drive ni clics manuales en la UI**: los 5 sistemas ya se
operan así (`manConfigurarTokenPanel()`, `manInstalarTriggerCierre()`, etc. — funciones que Jorge
pega y corre una vez desde el editor) — seguir el mismo patrón deja todo versionado en el repo y
es más confiable que cientos de clics manuales repartidos en varias hojas/pestañas.

**`manConfigurarValidacionYSemaforo()` (`apps-script/mantenimiento.gs`)**, corrida una vez desde
el editor de Apps Script (o el menú "OTDE Mantenimiento" → "Aplicar validación y semáforo"),
idempotente:
- **Dropdowns "suaves" nuevos** (`requireValueInList(..., true).setAllowInvalid(true)` — marcan
  con triángulo de aviso un valor fuera de catálogo en vez de bloquear el guardado, a diferencia
  de `Estatus`/`Técnico asignado` que sí bloquean porque alimentan un trigger): `Turno`, `Estado
  de instalación` y `Tipo de solicitante` en `Solicitudes`, con los catálogos reales confirmados
  contra `mantenimiento.html` (no inventados).
- **Semáforo por color** (`setConditionalFormatRules`, coloreando por `whenTextEqualTo` sobre el
  valor exacto — quita cualquier regla previa de esa columna antes de reescribir, para poder
  correr la función varias veces sin acumular reglas duplicadas): `Estatus` en `Solicitudes` (5
  colores, uno por valor de `ESTADOS_MAN_VALIDOS`) y `Estado del aula` en `Reportes de visita`
  (los 4 valores de `MAN_ESTADOS_AULA` ya traen emoji semáforo en el texto — el color de fondo
  solo lo refuerza). No toca la validación de `Estatus`/`Técnico asignado` que ya existía.
- **Protección "solo aviso"** (`Range.protect().setWarningOnly(true)` — no bloquea a ningún
  editor, solo muestra un diálogo de confirmación antes de sobreescribir) en las columnas
  100% automáticas: `Fecha`, `Folio`, `Oficio (link Drive)` y las 3 columnas de
  `Notificación de ... enviada` en `Solicitudes`; `PDF del reporte (link Drive)` y
  `Notificación de reporte enviada` en `Reportes de visita`. Verificado en vivo: al intentar
  borrar una columna protegida aparece el diálogo nativo de Sheets ("Estás intentando editar una
  parte de la hoja que no debería modificarse de forma accidental").

**`aseConfigurarValidacionYSemaforo()` (`apps-script/asesorias.gs`)** — mismo patrón exacto,
adaptado a las columnas de Asesorías (sin `Reportes de visita` ni `Técnico asignado`, esos no
existen en este trámite): dropdowns suaves en `Tipo de Asesoría`, `Turno`, `Confirmó Mantenimiento
Previo` y `Tipo de solicitante` (catálogos confirmados contra `asesorias.html`); semáforo en
`Estatus` (mismos 5 colores); protección de solo aviso en `Fecha`/`Folio`/`Oficio (link Drive)`/
las 2 columnas de Notificación. Ejecutado desde el editor del proyecto "Asesorias - Backend
(asesorias.gs)" — **hallazgo operativo**: el `SpreadsheetApp.getUi().alert()` final de la función
se muestra en la pestaña del Sheet, no en la del editor de Apps Script — el "Registro de
ejecución" se queda mostrando el spinner de "Se inició la ejecución" (sin pasar a "completado")
hasta que alguien cierra ese diálogo en la hoja; si ambas pestañas están abiertas, hay que revisar
la del Sheet para no pensar que la ejecución quedó colgada.

**`configurarValidacionYSemaforo()` (`apps-script/correo/Config.gs`) — Correo Institucional
(Alta/Cambio de Contraseña/Reset 2FA/Incidencias).** Único caso de los tres hasta ahora con 4
hojas en un solo proyecto de Apps Script en vez de un proyecto por hoja — las utilidades
compartidas (`aplicarValidacionListaSuave_()`, `aplicarSemaforoPorValor_()`,
`protegerColumnaAutomatica_()`) viven una sola vez en `Config.gs`, y cada `Xxx.gs` solo define su
propia `xxxAplicarSemaforoYProteccion_()` con sus columnas. La función orquestadora corre las 4 de
una vez y también queda enganchada en cada `xxxObtenerHoja()`, mismo patrón que Mantenimiento/
Asesorías. **Nota importante para no repetir un error de esta sesión**: `Estado general` en las 4
hojas **ya tenía** su propio dropdown desde antes (`altaAplicarValidacionEstado()` y equivalentes,
documentado desde agosto en `§20` de este archivo) — esta sesión solo le agregó el semáforo de
color encima, no creó el dropdown. Un ítem del `docs/ROADMAP.md` (ítem 16) decía lo contrario
("Estado general es texto libre, no convertirlo en dropdown") basado en una nota vieja sobre cómo
se *muestra* en `oficina-virtual.html` (sin badge de color, por texto libre entre tipos), no sobre
si la *hoja* tiene dropdown — se corrigió ese ítem al tocar esta sección. Además del semáforo:
dropdowns suaves nuevos en `Tipo de Cuenta`/`¿Cuenta lista?` (Alta), `¿Cuenta lista?` (Cambio),
`¿Reset listo?` (Reset — el disparador real de este tipo, por eso va en amarillo en el manual, no
verde) y `¿Cuenta lista?` (Incidencias); protección de solo aviso en `Fecha`/`Folio`/`Usuario
enviado`/`Fecha de entrega`/`Estado general` de las 4, más `Dominio` en Alta/Cambio (se calcula
solo, nunca a mano). `Usuario asignado`/`Contraseña asignada` (Alta/Incidencias) y `Contraseña
asignada` (Cambio) — los campos que Marcos sí llena a mano para disparar el correo de
credenciales — se dejan sin dropdown ni protección a propósito. Verificado en vivo contra
`Solicitudes_Correo_2026_2027`: las 4 hojas confirmadas columna por columna antes de escribir
código; ejecutado desde el editor del proyecto "Webform Correo 2026-2027 - Backend" (mismo
hallazgo del diálogo de alert en la pestaña del Sheet que en Asesorías); semáforo confirmado en
vivo contra la única fila real que ya existía en Reset 2FA (`OTDE-2FA-0001`, `Estado general` =
"Solicitud recibida" pintado en gris) — no se creó ninguna fila de prueba.

**`sopConfigurarValidacionYSemaforo()` (`apps-script/soporte-remoto.gs`) — Soporte Técnico
Remoto.** Diferencia principal frente a Mantenimiento/Asesorías: `Estatus` ya tenía un dropdown
**duro** (`sopAplicarValidacionEstatus()`, bloqueante) desde ago 2026 — esta ronda no lo tocó,
solo le agregó el semáforo de color por encima, reusando los mismos 5 colores de
`MAN_COLORES_ESTATUS`/`ASE_COLORES_ESTATUS` (`ESTADOS_SOP_VALIDOS` es idéntico a los otros dos).
Dropdowns suaves nuevos en `Urgencia` (Alta/Media/Baja) y `Tipo de ayuda` (7 valores) — ambos
catálogos confirmados contra los `<select>` reales de `soporte.html`, no inventados. Protección
de solo aviso en `Fecha`/`Folio`/`Notificación de cierre enviada`. Sin `Contactos_Zona_Sector` ni
columna de Oficio en este trámite (decisión previa, no un hueco de esta ronda), así que no hay
nada más que proteger. Los helpers (`sopAplicarValidacionListaSuave_`,
`sopAplicarSemaforoPorValor_`, `sopProtegerColumnaAutomatica_`) no existían en este archivo antes
de esta sesión — se escribieron nuevos, calcados de los de Mantenimiento/Asesorías (no hay
`Config.gs` compartido aquí, es un proyecto de Apps Script propio). Nuevo item
`.addItem('Aplicar validación y semáforo', 'sopConfigurarValidacionYSemaforo')` en el menú "OTDE
Soporte".

**`fdConfigurarValidacionYSemaforo()` (`apps-script/formacion-docente.gs`) — Formación Docente.**
Alcance reducido a propósito: de las 3 pestañas del proyecto (`Docentes`/`Cursos`/
`Inscripciones`), solo `Cursos` es captura manual de OTDE — `Docentes` se actualiza por upsert de
RFC en cada `doPost` e `Inscripciones` tiene sus columnas de vista (I-O) calculadas por
`VLOOKUP` en vivo, ninguna de las dos es un catálogo que alguien edite a mano. Tampoco hay un
campo tipo "Estatus" en `Cursos` con semáforo de color — `Activo` ya cumple ese papel como
interruptor simple (`TRUE`/`FALSE`), así que no se le agregó formato condicional, solo lista
suave. Dropdowns suaves en `Categoria` (7 valores, mismo catálogo que `PREFIJOS_CATEGORIA`,
ya usado para el prefijo del ID de curso) y `Modalidad`, `Requiere_codigo_asistencia`, `Activo`,
`Registro_previo_requerido`. **Dos catálogos sin fuente de verdad en el código, confirmados
directamente con Jorge en vez de inferirse**: `Modalidad` no tiene ningún catálogo cerrado en
`formacion-docente.gs` ni en `formacion-docente.html` (es 100% captura manual, sin `<select>`
que la restrinja) — se usó Virtual/Presencial/Híbrido por indicación explícita; y si
`Requiere_codigo_asistencia`/`Activo`/`Registro_previo_requerido` ya eran checkbox nativo de
Sheets o texto TRUE/FALSE escrito a mano tampoco era deducible del código (`String(row[x]).trim()
.toUpperCase() === 'TRUE'` funciona igual con ambos) — Jorge confirmó que son texto a mano, así
que sí se les agregó la lista suave `['TRUE','FALSE']` (de haber sido checkbox nativo, agregarles
un dropdown de lista se lo habría quitado). Protección de solo aviso en `ID_Curso` (se genera
solo al escribir `Categoria`) y las 3 columnas `Recordatorio_*_enviado`. `Codigo_asistencia` no
se protege — lo asigna OTDE a mano antes del evento, no es automático. Nuevo item
`.addItem('Aplicar validación en Cursos', 'fdConfigurarValidacionYSemaforo')` en el menú "OTDE
Formación".

**Verificado en vivo contra las hojas reales en una sesión de seguimiento (3 sep 2026, mismo
día)**: Jorge pegó los dos `.gs` en sus proyectos reales pero no pudo correr las funciones ni
verificar visualmente; se completó por Chrome automatizado (extensión Claude in Chrome, con la
sesión de Google de Jorge ya autenticada). `sopConfigurarValidacionYSemaforo()` y
`fdConfigurarValidacionYSemaforo()` corridas desde el editor de Apps Script de cada proyecto —
"Se completó la ejecución" sin errores en ambas, confirmado también en "Descripción general" del
proyecto (última ejecución con hora exacta, sin errores en el resumen de 7 días). Verificado
visualmente contra las hojas reales: en `Solicitudes_Soporte_2026`, el dropdown de `Estatus`
abre la lista real de 5 valores (Pendiente de validar/Validado/En atención/Resuelto/Rechazado) y
una fila ya resuelta se pinta de verde — semáforo confirmado, no solo el dropdown —, más flechas
de dropdown visibles en `Urgencia`/`Tipo de ayuda`; en `Formacion_Docente_2026_2027`
(hoja `Cursos`), flechas de dropdown visibles en las 5 columnas esperadas
(`Categoria`/`Modalidad`/`Requiere_codigo_asistencia`/`Activo`/`Registro_previo_requerido`). No
se probó en esta ronda el diálogo de protección de solo aviso (`ID_Curso`/`Recordatorio_*`/
`Fecha`/`Folio`/`Notificación de cierre enviada`) — a diferencia de Mantenimiento, donde sí se
intentó borrar una columna protegida para confirmar el diálogo nativo de Sheets.

**Verificado en vivo contra la hoja real** (`Solicitudes_Mantenimiento_2026`, antes de escribir
código): headers exactos confirmados columna por columna, y los catálogos cerrados de
Turno/Estado de instalación/Tipo de solicitante confirmados contra los `<select>` reales de
`mantenimiento.html`, no inferidos de la documentación. La hoja `Solicitudes` seguía sin ninguna
fila real de datos al momento de esta sesión (`Contactos_Zona_Sector` sí tiene sus 88 filas
reales) — se probó con una fila temporal (los 5 valores de `Estatus`, confirmando el color de
cada uno) y se borró antes de cerrar la sesión. Mismo chequeo repetido contra
`Solicitudes_Asesorias_2026` en la sesión de Asesorías: headers y catálogos confirmados contra
`asesorias.html`, sin necesidad de fila de prueba (ya había 3 filas reales de un smoke test previo
que no se tocaron — Jorge las borrará él mismo cuando tenga tiempo, ver `docs/BITACORA.md`).

**Manual visual — `docs/manual-bases-tramites.html`**: página imprimible (salto de página por
sección al exportar a PDF vía Cmd+P), mismo lenguaje visual institucional guinda/midnight que el
resto del sitio. Leyenda de 3 colores (🟢 llenar libre / 🟡 tocar con cuidado, dispara
automatización / 🔴 no tocar, se llena solo) y una tabla columna-por-columna por cada uno de los 5
trámites (Mantenimiento, Asesorías, Soporte, Correo — con una sub-tabla por cada uno de sus 4
tipos —, Formación Docente), las 5 secciones completas desde el 3 sep 2026 — ya no quedan
placeholders "pendiente" en la tabla de contenido.

---

## 25. Documentos pesados en páginas de área: compresión de `.pptx` + vista previa sin convertirlo a PDF (sep 2026)

Jorge pidió publicar en `planeacion.html` un `.pptx` (Evaluación Institucional Final 2025-2026,
45 diapositivas) que pesaba **96.9 MB** — sin LibreOffice/`soffice` instalado localmente para
convertirlo a PDF, y rozando el límite de 100MB por archivo de GitHub (mismo límite que ya hizo
excluir del repo, vía `.gitignore`, un PDF de 248MB — ver `CLAUDE.md`). Dos problemas resueltos
sin ninguna herramienta externa, solo con `python-pptx` + Pillow (ya disponibles en el entorno):

**Compresión del `.pptx` (96.9MB → 13.9MB) editando el paquete ZIP directamente.** Un `.pptx` es
un ZIP OOXML: se inspeccionó `ppt/media/*` y 44 de sus 50 imágenes eran fotos guardadas como PNG
sin comprimir (RGB, sin canal alpha, ~2.3MB c/u — PNG usado donde JPEG basta). Esas 44 se
recodificaron a JPEG calidad 85 (`Pillow`, `im.convert('RGB').save(..., format='JPEG',
quality=85, optimize=True)`), renombrando el nombre interno de `imageN.png` a `imageN.jpeg`
(`[Content_Types].xml` ya traía declarado `Default Extension="jpeg"`, no hizo falta tocarlo) y
reemplazando ese nombre en **todos** los `.xml`/`.rels` del paquete con un string-replace exacto
— seguro porque se confirmó antes que el paquete no tiene ninguna otra extensión que pudiera
referenciar un nombre de imagen (`{'xml':70,'rels':62,'png':49,'jpeg':2}`, sin `.vml` ni otros
formatos de dibujo). Las 6 imágenes con transparencia real (íconos/logos, ya pequeñas) se dejaron
intactas. Verificado abriendo el resultado con `python-pptx` (conserva 45 slides, cada imagen
resuelve su blob sin excepción) y revisando visualmente una diapositiva extraída — sin artefactos
perceptibles a esa calidad/resolución.

**Vista previa sin PDF: cada diapositiva resultó ser una sola imagen a pantalla completa.**
Inspección con `python-pptx` (`shape.shape_type == 13` = `PICTURE`) mostró que las 45 diapositivas
tienen exactamente 1 shape de imagen cada una — los demás shapes presentes en algunas (`PLACEHOLDER`
de título/contenido) están vacíos (`shape.text_frame.text == ''`), sobras de layout sin contenido
visible. Es decir: el diseño de este documento en particular es "una imagen = una diapositiva",
así que **no hace falta un motor de renderizado de PowerPoint** para previsualizarlo — basta con
extraer el `.image.blob` de esa única imagen por diapositiva. Se generaron 45 JPEGs
(`im.convert` aplanando cualquier alpha sobre blanco, ancho máximo 1280px, calidad 80 → **7.1MB
totales**) en `images/planeacion/evaluacion-institucional-2025-2026/slide-01.jpg` …
`slide-45.jpg`. **Esta técnica no generaliza a cualquier `.pptx`** — solo funciona cuando el
conteo de `PICTURE` por diapositiva es 1 y los demás shapes están vacíos; antes de reusarla para
un documento nuevo, confirmar eso con el mismo chequeo de `python-pptx` en vez de asumirlo.

**UI nueva en `planeacion.html` — primera sección "Documentos" en una página de área simple**
(hasta ahora solo `protocolos.html`, un hub aparte, tenía tarjetas de documento). `.documento-card`
(CSS page-specific en el `<style>` inline, mismo criterio que `.protocolo-card` de
`protocolos.html` — no se movió a `styles.css`): miniatura clicable de la diapositiva 1 + botón
"Vista previa" (abre un lightbox vanilla-JS: `#lightbox-overlay`, flechas prev/next, contador
"N / 45", cierre con click-fuera/Escape/×, navegación con flechas del teclado) + botón "Descargar
presentación" (`.download-button` compartido de `styles.css`). El lightbox no precarga las 45
imágenes — solo pide la que se está mostrando (`slidePath(n)` arma la URL bajo demanda), así que
el costo inicial de página es solo la miniatura de la diapositiva 1.

**Convención de carpetas para este patrón**: el archivo descargable comprimido va en
`pdfs/<area>/` (aquí `pdfs/planeacion/`, mismo patrón plano que `pdfs/protocolos/`); las imágenes
de vista previa van en `images/<area>/<slug-del-documento>/slide-NN.jpg` (aquí
`images/planeacion/evaluacion-institucional-2025-2026/`) — carpeta dedicada por documento, no una
carpeta `images/planeacion/` plana, para que un segundo documento futuro no mezcle sus
diapositivas con las de este.

**Sin verificación visual en Chrome en esta sesión** (la extensión Claude in Chrome estaba
desconectada) — se verificó en su lugar: `tidy -e` sin errores estructurales reales (solo los
falsos positivos habituales de `<header>`/`<nav>`/`<svg>` no reconocidos por esa versión vieja de
`tidy`), `node --check` sobre el bloque `<script>` del lightbox (sintaxis limpia), conteo de
`<div>` balanceado, e IDs únicos. Publicado a pedido explícito de Jorge sin esperar esa
verificación visual — **queda pendiente que él mismo confirme en producción** que el lightbox
(flechas, teclado, cierre) funciona como se espera.


## 26. Bitácora única de actividades y reporte mensual de Planeación (sep 2026)

Fase 1 de `docs/PLAN-OPERACION-INTERNA.md`. Es un sistema interno de OTDE, no un trámite: Jorge y
Nancy capturan cada actividad una sola vez y el reporte mensual para la Oficina de Planeación sale
de esa captura. Backend `apps-script/bitacora.gs`, ligado al Sheet "Bitácora OTDE 2026-2027";
frontend `bitacora.html`.

**Formato de destino (verificado contra el Excel real, no supuesto).** El reporte es un Excel en
SharePoint, un archivo por mes, con una pestaña por meta. OTDE solo reporta en META 21
(mantenimiento) y META 23 (todo lo demás); hasta el 29 sep 2026 eran la 23 y la 25 (ver
"Renumeración de metas" abajo).
Cada pestaña tiene filas de actividad de la 14 a la 30 (`BIT_MAX_FILAS_POR_META = 17`) con celdas
combinadas A:B (tipo y nombre), C (fecha), D (responsable), E (lugar), F:I (descripción), J:K
(propósito) y L (beneficiarios). Apps Script no puede escribir en SharePoint, así que la salida es
una pestaña de Sheets, "Reporte AAAA-MM" (`bitGenerarReporteMensual`), que replica las mismas
columnas y combinaciones (`bitCombinarFila_`). Se copia desde Sheets y se pega en la fila 14 de
cada pestaña. Copiar desde Sheets, y no desde un cuadro de texto con TSV, conserva los saltos de
línea dentro de las celdas. Jorge lo validó pegándolo en el Excel real.

**Hojas.** `Planeacion` (las 13 acciones de la planeación revisada del 29 sep 2026 más las columnas "Nombre corto"
(`BIT_COL_NOMBRE_CORTO`) y "Propósito sugerido" (`BIT_COL_PROPOSITO`) al final, creadas y llenadas por
`bitAsegurarColumnaPlan_` sin pisar lo editado), `Actividades` (`ENCABEZADOS_ACTIVIDADES`, se lee y escribe por nombre de
encabezado, con auto-heal de columnas faltantes) y `Config` (catálogo de responsables). La hoja
manda: el reporte copia lo que diga `Actividades`, y un texto corregido a mano ahí sale corregido
en el reporte.

**Decisiones de diseño:**
- **Clave de captura** (`CLAVE_CAPTURA`): la URL del backend es visible en el código del sitio
  público, así que `doGet ?action=planeacion` y `doPost` la exigen. Se configura desde el menú con
  un cuadro de diálogo (`bitConfigurarClave`), no como argumento de función (`docs/QA-NOTES.md`
  #14/#25). `bitErrorDeClave_` distingue `sin_clave` (falta configurarla) de `no_autorizado`
  (clave distinta), para que la página diga qué corregir. La página guarda la clave en
  `localStorage`, una vez por dispositivo.
- **La meta la decide la planeación:** si la actividad trae N.P., `bitValidarActividad_` toma la
  meta de la hoja `Planeacion` e ignora la que mande el navegador. Las no planeadas eligen meta
  (21/23) y anotan su origen. El navegador manda además `esquemaMetas`
  (`BIT_ESQUEMA_METAS`); sin él, una no planeada se rechaza pidiendo recargar, para que una página en
  caché que todavía manda "23 = mantenimiento" no la guarde en la meta equivocada. No existe un rubro aparte de "no planeadas" porque el Excel no lo
  tiene.
- **Idempotencia:** cada envío lleva un `ID de envío` generado en el navegador, y `doPost` corre
  con `LockService`. Un reintento después de un timeout devuelve el mismo `BIT-NNNN` con la
  confirmación completa, en vez de duplicar (`docs/QA-NOTES.md` #26/#31). El formulario espera
  60 s (`BITACORA_TIMEOUT_ENVIO_MS`): en la primera captura real, dos respuestas tardaron más de
  30 s en llegar al navegador aunque Apps Script terminó en ~1 s.
- **Textos autogenerados pero editables:** la fecha sale al estilo del reporte (`bitFechaTexto_`,
  con la misma regla duplicada en la página para la vista previa); el lugar se arma desde la CCT
  o el medio virtual; propósito, beneficiarios y responsable se proponen como borrador desde la
  planeación y nunca pisan un texto que el usuario ya editó.
- **Fuera de alcance por ahora:** evidencia fotográfica (sigue un PDF por mes armado a mano) y el
  encabezado de cada pestaña del Excel (mes y fecha, a mano).

**Alimentación automática desde Mantenimiento (24 sep 2026).** Cada reporte de visita se vuelve
una actividad de META 21 / N.P. 7 sin recapturarla:
- **Pull, no push:** la bitácora pide los reportes a `mantenimiento.gs ?action=reportesMes` (§15)
  con `UrlFetchApp` (`bitImportarMantenimiento_`). El envío del técnico no cambia, y si la bitácora
  falla no se pierde ninguna visita. La URL y el `PANEL_TOKEN` viven en Script Properties
  (`MAN_URL`, `PANEL_TOKEN`) y se capturan en cuadros de diálogo
  (`bitConfigurarConexionMantenimiento`).
- **Cuándo corre:** con el menú "Traer visitas de Mantenimiento" (`bitTraerMantenimiento`) y
  siempre al inicio de `bitGenerarReporteMensual`. Si falla, el reporte se genera igual y el aviso
  final lo dice.
- **Una actividad por folio y mes** (`bitAgruparVisitasMan_`): dos días en la misma escuela
  quedan como rango de fechas y las cifras se suman. `ID de envío` = `MAN:<folio>:<AAAA-MM>`; si
  la fila ya existe no se toca, así lo corregido a mano no se pisa al volver a importar.
- **Textos:** la meta y el N.P. salen de `Planeacion` (`BIT_NP_MANTENIMIENTO`). El tipo es
  `BIT_TIPO_MAN_AULA` (se presenta como rehabilitación del Aula de Medios, decisión de Jorge) o
  `BIT_TIPO_MAN_ADMIN` si la visita fue solo administrativa. Qué cuenta como administrativa lo
  decide `bitManTipoCct_`: tipo de solicitante, o el prefijo de la CCT si viene vacío, más el
  tipo de equipo. Lugar (`bitManSede_`) y descripción (`bitManDescripcion_`) calcan el Excel real.
  El propósito es el "Propósito sugerido" del N.P. 7 (antes "Resultados esperados", ver abajo). Los beneficiarios (`bitManBeneficiarios_`)
  quedan como "1 Director Escolar\n12 docentes\n292 alumnos"; si el reporte no trae cifras, se
  usa el texto de la planeación. Capturó = `BIT_CAPTURO_MAN`.

**Asesorías resueltas (24 sep 2026), mismo patrón.** `bitImportarAsesorias_` pide
`?action=asesoriasMes` (§15) al backend guardado en `ASE_URL` y crea una actividad de META 23 /
N.P. 8 por folio (`ID de envío` `ASE:<folio>`). Tipo `BIT_TIPO_ASE_BANCO` o `BIT_TIPO_ASE_EXCEL`;
lugar con el mismo `bitManSede_`; descripción `bitAseDescripcion_` (Excel incluye los temas
elegidos); beneficiarios `bitAseBeneficiarios_` con los *Asistentes* o, si faltan, el número
solicitado. Si falta la fecha de realización o los asistentes, el aviso lista los folios que hay
que revisar. Las dos importaciones comparten `bitConfigurarConexion_` (el `PANEL_TOKEN` se pide una
sola vez), `bitConsultarBackend_` y `bitAgregarActividades_` (alta con `LockService`, sin tocar
filas existentes).

**Formación Docente (6 oct 2026), una fila por curso y mes.** `bitImportarFormacion_` pide
`?action=cursosMes` (§12) al backend guardado en `FD_URL` (menú "Configurar conexión con Formación
Docente") y crea una actividad por curso cuyo desarrollo (`Fecha_inicio`–`Fecha_fin`) se cruza con
el mes, con `ID de envío` `FD:<ID_Curso>:<AAAA-MM>`: un curso de varios meses aparece en cada uno,
con la fecha recortada al mes, y la descripción dice el periodo completo.
- **N.P.:** sale de la columna `NP_planeacion` de `Cursos`. Con N.P., meta y propósito vienen de
  `Planeacion`. Vacía (o con un N.P. que no existe, con aviso): no planeada en
  `BIT_META_NO_PLANEADA_FD` (23), origen "Convocatoria de <Responsable>", y propósito = la
  `Descripcion` del curso si empieza con verbo; si no, el de `BIT_NP_PROPOSITO_FD` (N.P. 10), con
  aviso.
- **Textos:** tipo "<Categoría>: <Nombre>"; modalidad con `bitFdModalidad_` ("Virtual Sincrónica"
  → Virtual, "Híbrido" → Híbrida); descripción `bitFdDescripcion_` (descripción del curso + "La OTDE
  difundió la convocatoria… y registró a N participantes de los sectores…", con `bitFdSectores_`
  en orden I…XIII y SEPRN como "la Subdirección"); beneficiarios `bitFdBeneficiarios_` (inscritos,
  desglose por función y, en cursos con constancia, las recibidas). Inscritos y constancias son
  del curso completo, no del mes. Capturó = `BIT_CAPTURO_FD`.
- **Avisos:** curso sin `Fecha_fin` (se toma como de un día), N.P. inexistente, propósito tomado
  del N.P. 10. "Generar reporte del mes" trae las tres fuentes (Mantenimiento, Asesorías,
  Formación Docente).

**Soporte (6 oct 2026), una fila de resumen por mes.** `soporte-remoto.gs` anota "Fecha de
atención" (columna R, `COL_SOP_FECHA_ATENCION`) la primera vez que `sopOnEditCierre` ve una
solicitud en Resuelto (no la pisa, y si la columna R ya tiene otro encabezado no escribe nada), y
expone `?action=soporteMes` (`sopListarResueltasMes_`, mismo `PANEL_TOKEN` del Panel OTDE): las
resueltas cuya fecha de atención (o, si falta, la de la solicitud, `fechaFuente: 'solicitud'`)
cae en el mes. `bitImportarSoporte_` (menús "Traer resumen de Soporte" / "Configurar conexión con
Soporte", `SOP_URL`) arma **una** actividad `SOP:<mes>` en META 21, no planeada
(`BIT_ORIGEN_SOP`; la planeación no tiene acción de soporte remoto), con `BIT_TIPO_SOP`,
`BIT_PROPOSITO_SOP`, rango de fechas de la primera a la última atención, descripción
`bitSopDescripcion_` (total, sectores con `bitSectoresTexto_` y desglose por tipo de ayuda con
`BIT_SOP_TIPOS_TEXTO`) y beneficiarios `bitSopBeneficiarios_` (por función). Avisa los folios
contados con la fecha de la solicitud.

**Resúmenes regenerables.** Un resumen mensual se puede traer antes de que acabe el mes, así que
`bitAgregarActividades_` acepta `regenerable: true`: guarda en Script Properties
(`BIT_PREFIJO_HUELLA` + ID de envío) una huella MD5 (`bitHuella_`) de lo que escribió, y en la
siguiente importación reescribe la fila solo si sigue idéntica a esa huella ("N resumen
actualizado"); si alguien la corrigió a mano, la respeta ("no se actualizó porque se corrigió a
mano"; para regenerarla se borra la fila). Mes y Meta quedan fuera de la huella
(`BIT_FUERA_DE_HUELLA`) porque Sheets puede convertirlos en fecha o número. Las demás fuentes
(Mantenimiento, Asesorías, Formación Docente) siguen sin reescribirse nunca.

**Correo institucional (6 oct 2026), una fila de resumen por mes, planeada.** `correo/WebApp.gs`
expone `?action=correoMes` (`listarAtendidasMesCorreo_`, mismo `PANEL_TOKEN` de `?action=pendientes`):
recorre las 5 hojas (Alta, Cambio de Contraseña, Reset 2FA, Cambio y Eliminar Autenticación,
Incidencias) por encabezado y devuelve las filas cuya "Fecha de entrega" cae en el mes, con su
tipo y sector. Esa fecha la anota la misma edición que pone el estado final de cada tipo, así que
no hizo falta columna nueva y el histórico ya está completo. Las hojas se arman dentro de la
función, no a nivel de módulo (orden de evaluación entre archivos, ver `manejarConsultaCorreo`).
`bitImportarCorreo_` (menús "Traer resumen de Correo institucional" / "Configurar conexión con
Correo institucional", `CORREO_URL`) crea una actividad `CORREO:<mes>`, **regenerable**, en el
N.P. 12 (`BIT_NP_CORREO`; meta y propósito de `Planeacion`), con `BIT_TIPO_CORREO`, descripción
`bitCorreoDescripcion_` (total, sectores y desglose por tipo con `BIT_CORREO_TIPOS_TEXTO`) y
beneficiarios "N figuras educativas atendidas" (solo Alta guarda la función, no hay desglose).
"Generar reporte del mes" trae las 5 fuentes.

**Sigue a mano:** la asesoría de IA (N.P. 9; el formulario de Asesorías no tiene ese tipo) y lo que
no pasa por un sistema (reuniones, visitas de programas, difusión). Ver `docs/ROADMAP.md` ítem 27.

**Editar la planeación.** `Planeacion` se puede editar en el Sheet y agregar acciones: se lee en cada
consulta y el formulario no la guarda en el navegador. `bitLeerPlaneacion_` lee por posición las
primeras 9 columnas (N.P., Acción, Resultados esperados, Beneficiarios, Responsables, Meta…) y busca
"Nombre corto" por encabezado. Por eso se pueden agregar filas y editar textos, pero no insertar ni
reordenar columnas antes. La meta debe ser 21 o 23. Los N.P. 7 y 8 no se renumeran: los buscan
`BIT_NP_MANTENIMIENTO` y `BIT_NP_ASESORIAS`.

**Captura asistida y "Va al reporte" (1 oct 2026).**
- **Propósito con verbo.** El Comunicado 001 de Planeación pide verbos observables. "Resultados
  esperados" es un sustantivo, así que el borrador del formulario y el de las importaciones salen
  de "Propósito sugerido" (`proposito` en `bitLeerPlaneacion_`; si está vacío, el texto de la
  Acción, que ya empieza con verbo). La página ofrece botones de verbos (`VERBOS`; "Dar
  seguimiento" agrega "a"/"al") y valida que la primera palabra sea un infinitivo
  (`iniciaConVerbo()`); `doPost` repite la regla (`bitIniciaConVerbo_`). Las importaciones no la
  validan: usan el texto de la hoja.
- **Medio virtual.** Además de Teams, Meet, Zoom, correo y WhatsApp: Canal oficial de YouTube y
  Página oficial de Facebook, con "¿De quién?" opcional (el dueño varía por actividad), y Otro,
  escrito a mano (`textoMedio()`, `atravesDe()` corrige "de el" → "del"). Solo cambia el texto de
  Lugar; el backend no guarda el medio.
- **Descripción.** "Sugerir descripción" arma un borrador con lo ya capturado según una palabra
  clave de "Tipo y nombre" (`PLANTILLAS_DESC`); deja `___` donde falta un dato y la página no
  guarda mientras quede alguno. `doGet ?action=planeacion` manda `anteriores`
  (`bitDescripcionesAnteriores_`): las últimas `BIT_ANTERIORES_POR_NP` descripciones distintas por
  N.P. (las no planeadas bajo `NP`), excluyendo las de Capturó "(auto)", para reusarlas con "Usar
  esta"; "Deshacer" regresa el texto previo.
- **"Va al reporte"** (`BIT_COL_VA_AL_REPORTE`, última columna de `Actividades`, lista Sí/No de
  `bitValidarVaAlReporte_`; vacío = Sí). `bitGenerarReporteMensual` omite las filas con "No" (ni
  bloque de meta ni avance de la planeación) y lo dice en el aviso final. Sirve para lo que se
  registró como control y no es una acción, como un oficio de solicitud. Cuando exista el control
  de oficios (Fase 2), el oficio vivirá allá y solo su acción llegará aquí.

**Renumeración de metas (29 sep 2026).** Planeación cambió la numeración: la 23 pasó a 21 y la
25 pasó a 23. Como "23" cambia de significado, no basta con cambiar `BIT_METAS`: una fila vieja
con 23 (mantenimiento) caería en la nueva META 23. `bitRenumerarMetas_()` cambia la columna
"Meta" de `Planeacion` y `Actividades` en una sola pasada (`BIT_METAS_ANTERIORES`, sin encadenar
25 → 23 → 21), con `LockService`, y deja la Script Property `BIT_METAS_RENUMERADAS` para no
repetirse. Si no encuentra ningún 25 (hoja nueva) no cambia nada. Se llama al inicio de `doGet`,
`doPost` (antes de su candado), `bitPrepararHojas`, `bitGenerarReporteMensual` y
`bitAccionPlaneacion_`. Ya corrió en producción; nunca renumerar a mano.

## 27. Altas de trámite a prueba de reintentos: `LockService` + "ID de envío" (sep 2026)

**Problema:** Apps Script contesta el POST con un 302 a `script.googleusercontent.com`. Si esa
segunda petición falla (señal débil, datos móviles, filtro de red escolar), el navegador muestra
error aunque `doPost` ya guardó la solicitud, y la persona vuelve a presionar Enviar. Sin forma de
reconocer el reintento, cada envío creaba otro folio con los mismos datos y repetía oficio,
Telegram y correos. Casos reales: `OTDE-MAN-0028`/`0029`, `OTDE-CAM-0008`/`0009`. Causa raíz y
evidencia en `docs/QA-NOTES.md #44`.

**Patrón**, igual en los 4 trámites con alta por `doPost` (Mantenimiento, Asesorías, Soporte,
Correo) y el mismo que ya usaba `bitacora.gs`:

1. **Navegador:** cada formulario genera un `idEnvio` (`crypto.randomUUID()`, con respaldo) la
   primera vez que se envía, lo conserva en los reintentos y lo descarta solo tras `status:'ok'`.
   `idEnvioMan`/`idEnvioAse`/`idEnvioSop` + `nuevoIdEnvio()` en cada página; en `correo.html`,
   `idEnvioCorreo_(tipo)` guarda uno por tipo. El mensaje de error ya no dice "intenta de nuevo"
   a secas: avisa que la solicitud pudo registrarse y que reenviar no duplica
   (`MSG_REINTENTO_SEGURO` en `correo.html`).
2. **Servidor:** `LockService.getScriptLock()` alrededor de *buscar envío previo → subir oficio
   (si aplica) → generar folio → `appendRow`*. Las notificaciones salen **fuera** del candado.
   Si el envío ya existe, se responde `{status:'ok', folio:<existente>, duplicado:true}` sin subir
   ni notificar nada; el navegador lo trata como éxito normal.
3. **Búsqueda del envío previo:** primero por la columna "ID de envío"; si no llega `idEnvio`
   (página vieja en caché), por los datos capturados, idénticos dentro de 10 minutos:
   - Mantenimiento (`manBuscarEnvioPrevio_`, `MAN_VENTANA_DUPLICADO_MIN`): CCT + correo +
     "Equipos con falla".
   - Asesorías (`aseBuscarEnvioPrevio_`, `ASE_VENTANA_DUPLICADO_MIN`): CCT + correo + tipo de
     asesoría + observaciones (dos tipos distintos de la misma escuela no se confunden).
   - Soporte (`sopBuscarEnvioPrevio_`, `SOP_VENTANA_DUPLICADO_MIN`): CCT + correo + descripción.
   - Correo (`registrarSolicitudSinDuplicar_` en `apps-script/correo/WebApp.gs`, compartida por
     los 5 tipos): todas las columnas que llena el solicitante, de CCT a Observaciones/Qué
     problema presentas; cada `manejar*()` le pasa cuántas son.

**Columna "ID de envío":** siempre al final, para no mover columnas que leen los triggers.
Mantenimiento (AA), Asesorías (Z) y Soporte (Q) la crean con el auto-heal de encabezados. Las
hojas de Correo no tienen auto-heal, así que `asegurarColumnaIdEnvio_()` la busca por encabezado
y, si no existe, la agrega después de la **última columna con datos**. En `Cambio de Contraseña`
quedó en S porque Marcos usa la R, sin encabezado, para notas a mano ("REPETIDA"). Si se quiere
una columna de notas en otra hoja de Correo, hay que ponerle encabezado **antes** de que llegue la
primera solicitud, para que el ID quede después.

**Folio sin carreras:** el candado también cierra el caso de dos altas simultáneas con el mismo
folio (`QA-NOTES #31`). En Mantenimiento cubre además `manCrearSolicitudUrgente_()`, el otro
camino que genera folios.

**Despliegue:** primero el `.gs` (compatible con la página vieja gracias al respaldo por datos),
después la página, que es la que promete "reenviar no duplica". Verificado en vivo en los 4
trámites cortando la primera respuesta a 1.5 s y reintentando con y sin `idEnvio`: mismo folio,
una sola fila, un solo oficio y un solo par de correos.

---

## 28. Estrategias Nacionales — selección de escuelas con bloqueo por ciclo (sep 2026)

**Qué resuelve:** la Oficina de Programas Educativos (Subjefatura Académica) coordina 4
estrategias nacionales, y cada mes varios responsables eligen escuelas para trabajarlas. Regla
de negocio: **una escuela trabaja una sola estrategia en todo el ciclo**. Al quedar
seleccionada, se congela para todas las estrategias y todos los meses.

**Piezas:**
- `apps-script/estrategias-nacionales.gs`: proyecto y Sheet propios
  (`Estrategias_Nacionales_26-27`, hoja `Selecciones`, 12 columnas A-L: Fecha de registro |
  Folio | Responsable | Estrategia | Mes | CCT | Escuela | Sector | Zona | Municipio | Estatus |
  Historial de cambios). Folio `SEPRN-EN-NNNN` **por escuela**, no por envío.
- `estrategias-nacionales.html`: header/nav/footer institucional (reusa `styles.css`; las clases
  `vis-*` de Ceremonias Cívicas van copiadas en su `<style>` inline), carga `js/cct-db.js` (solo `tipo === 'escuela'`),
  `js/escuelas-direcciones.js` (turno y domicilio) y `js/tramites-shared.js`
  (`fetchJsonConTimeout()`). Constante `ESTRATEGIAS_APPS_SCRIPT_URL`.
- Enlace desde la tarjeta de la oficina en `academica.html` (`.oficina-tramite-link`); sin
  entrada en nav/footer.

**Bloqueo duro en el servidor, no aviso.** A diferencia de Ceremonias Cívicas (§22), donde
revisitar una escuela puede ser legítimo y solo se avisa, aquí no hay caso válido para repetir.
`enDoPostSeleccionar_()` toma `LockService.getScriptLock()`, arma `enMapaOcupadas_()` (CCT →
selección con `Estatus = Seleccionada`, cualquier estrategia y mes) y recorre el lote: registra
las libres y devuelve las ocupadas en `rechazadas` con el motivo (estrategia, mes y quién la
eligió). Si dos responsables chocan, solo se pierde la escuela en conflicto, no el lote completo.
Un CCT repetido dentro del mismo envío también se rechaza. Tope `EN_MAX_LOTE = 60` por envío.

**El "por ciclo" sale de la Sheet, no del código.** No hay columna de ciclo: el congelado dura lo
que dura la Sheet. El ciclo siguiente usa una Sheet nueva (y `MESES_EN_CICLO` actualizado), y
todas las escuelas vuelven a quedar libres.

**Liberar una escuela:** solo cancelando su folio (`accion: 'cancelar'`, motivo obligatorio,
queda en `Historial de cambios`). Cancelar dos veces responde `status: 'ya_cancelada'`.

**Contrato:**
- `GET ?action=disponibilidad` → `{status:'ok', items:[{folio, responsable, estrategia, mes, cct,
  escuela, sector, zona, municipio, estatus, fechaRegistro}]}`. Es público y no incluye datos
  de contacto, porque el formulario no los pide.
- `POST {accion:'seleccionar', responsable, estrategia, mes:'yyyy-MM', escuelas:[{cct, escuela,
  sector, zona, municipio}]}` → `{status:'ok', registradas:[{cct, escuela, folio}],
  rechazadas:[{cct, escuela, motivo}]}`.
- `POST {accion:'cancelar', folio, motivo}` → `{status:'ok'|'ya_cancelada'|'error', ...}`.
- `Content-Type: text/plain` para evitar el preflight CORS, igual que el resto del sitio.

**Detalles:** el mes se escribe con formato de texto (`@`), porque si no Sheets convierte
"2026-10" en fecha; `enMesTexto_()` normaliza si alguien lo edita a mano. Sin correo ni Telegram
("solo registrar", decisión de Jorge). La hoja `Resumen` (estrategia × mes) se arma desde el
menú "SEPRN Estrategias" y no requiere redeploy.

## 29. Indicador de progreso compartido: "que se note que sigue trabajando" (oct 2026)

**Origen:** al enviar una ficha de Ceremonias Cívicas con fotos, la página parecía trabada medio
minuto. Los avisos de progreso existían, pero se escribían en un `.soporte-submit-msg` oculto
(`docs/QA-NOTES.md #51`). Jorge pidió que en todo lo que aplique se note que el sistema sigue
trabajando ("optimizando la experiencia").

**Piezas (en `js/tramites-shared.js` + `styles.css`, sin dependencias):**
- `botonOcupado(btn, texto)` / `botonLibre(btn)`: deshabilitan el botón, guardan su etiqueta
  original en `data-etiqueta-original`, ponen `.btn-spinner` + texto y `aria-busy`, y luego la
  restauran. Clase `.ocupado` (en `.form-button`, sin el efecto de hover).
- `mostrarProgreso(el, {texto, detalle, paso, total})`: convierte `el` en una caja
  `.estado-progreso` (`role="status"`, `aria-live="polite"`) con spinner, texto principal, detalle
  y barra. Con `paso`/`total` la barra avanza de verdad; sin ellos queda animada indefinida.
  `detalleProgreso(el, texto)` solo cambia el detalle; `ocultarProgreso(el, claseBase)` devuelve
  `el` a su clase base (por defecto `soporte-submit-msg`) y lo vacía.
- `esperaConProgreso(btn, msg, {boton, texto, detalle, claseBase})`: atajo para un envío completo.
  Une las dos piezas anteriores y agrega un contador de segundos (desde los 3 s) y avisos
  escalonados (10 s "seguimos trabajando", 25 s "no cierres ni vuelvas a enviar"). Devuelve
  `{etapa(texto), fin()}`. **`fin()` es idempotente:** se llama justo después de la respuesta (y
  al inicio del `catch`), *antes* de escribir el ok/error en `msg`. Volver a llamarlo en el
  `finally` solo libera el botón y no borra el resultado.
- Los textos de la caja usan doble clase (`.estado-progreso .ep-detalle`) porque reglas de página
  como `.content-block p` les ganaban el interlineado y los márgenes. Con
  `prefers-reduced-motion`, la barra indefinida queda fija.

**Patrón de uso en un formulario de trámite:**
```js
var espera = esperaConProgreso(btnSubmit, msg, { boton: 'Enviando…', texto: 'Enviando tu solicitud…' });
try {
    // (opcional) espera.etapa('…');
    const data = await fetchJsonConTimeout(URL, {...});
    espera.fin();
    if (data.status === 'ok') { msg.classList.add('ok'); ... }
} catch (err) {
    espera.fin();
    msg.classList.add('error'); ...
} finally {
    espera.fin();
}
```

**Dónde está aplicado:** `ceremonias-civicas.html` (reserva con dos etapas: verificar disponibilidad
y guardar; buscar folio, reagendar, cancelar, panel; spinner en "Cargando reservas/escuelas…"),
`ficha-ceremonias-civicas.html` (buscar folio; envío con etapa "Preparando fotos x de n" de barra
real y "Subiendo…" con contador propio), los 5 formularios de `correo.html`, `soporte.html`,
`mantenimiento.html`/`asesorias.html` (primera etapa "Preparando tu oficio" mientras
`leerArchivoBase64()` lee el PDF) y la consulta de folio de `oficina-virtual.html` (caja
`#ov-progreso`). `oficina-virtual.html` empezó a cargar `js/tramites-shared.js` y su copia local
de `fetchJsonConTimeout` se quitó. `bitacora.html` tiene su propio sistema visual: no usa la
caja, sino `#screen-cargando` al arrancar y `contadorEnBoton()` (contador en el botón) al
verificar la clave y guardar.

**Fuera de alcance:** `formacion-docente.html` y `reporte-visita.html` ya tenían spinner en el
botón y avisos de demora propios. `estrategias-nacionales.html` y `asistencia.html` siguen
pendientes (`docs/ROADMAP.md` ítem 31).


## 30. Excel fácil: herramienta de un solo archivo que funciona sin internet (oct 2026)

**Origen:** material práctico de la asesoría "Excel básico" (`asesorias.html`): sus 6 temas son
los 6 módulos. Requisitos de Jorge: página autónoma en el repo, solo link directo, ningún dato
sale del navegador y **debe funcionar sin internet** (descargada y abierta con doble clic).

**Decisiones:**
- **Librerías incrustadas, no por CDN.** Al final de `excel-facil.html` van, sin modificar y con
  comentario de origen, SheetJS `0.18.5` (`xlsx.full.min.js`), JSZip `2.6.1` y docxtemplater
  `3.71.0`, copiadas de cdnjs. Por eso pesa ~1.2 MB. Para actualizar una, reemplazar su bloque
  `<script>` completo. Se revisó que ninguna contenga `<script` ni `</script` (rompería el HTML).
- **JSZip 2.6.1 en lugar de PizZip.** PizZip no está en cdnjs; es un fork de JSZip 2 con la misma
  API síncrona, y docxtemplater 3.71 funciona con JSZip 2.6.1 (verificado generando `.docx`).
  No usar JSZip 3: su API es asíncrona.
- **Tipografía:** desde el 16 oct 2026 Montserrat de Google Fonts (identidad institucional, ver §34), con caída a `system-ui` sin conexión; es lo único que se pide a internet. Nada de `fetch` a archivos locales: el archivo de
  práctica (`descargarPractica()`) y la plantilla Word de ejemplo (`descargarPlantillaEjemplo()`)
  se generan en el navegador.
- **Separador de fórmulas:** las fórmulas se escriben con `§` y `F()` lo cambia por `,` (Excel de
  México) o `;` según el interruptor "Mi Excel usa punto y coma".
- **Sin `localStorage`**: todo vive en memoria.

**Archivo de práctica y asesoría (20 oct 2026):** además de `Personal` (59 registros con 13
errores de clave y 1 vacía sembrados, 4 grupos de duplicados), trae la hoja `Escuelas`
(`ESCUELAS_PRACTICA`, 6 escuelas) para practicar BUSCARV, y 7 retos en `Instrucciones`. Es el
material común de la asesoría "Excel básico"; la clave de respuestas vive en la carta descriptiva
(fuera del repo, `~/Proyectos/trabajo/Asesorias-OTDE/Excel-basico/`). "Aprende a hacerlo tú" muestra también la ruta de menú de Excel con
`pasosMenu()` (módulos 1, 2 y 3), no solo la fórmula. Si cambian los datos sembrados, actualizar
la clave de respuestas de la carta.

**Piezas compartidas (dentro del mismo archivo):** `crearCargador()` (pasos 1-2: carga, hoja con
más datos y fila de títulos autodetectada con vista previa; todo se lee como texto para conservar
ceros y no crear fechas), `porLotes()` (procesa en lotes de 2,000 cediendo el hilo, con barra),
`tablaPaginada()` (100 filas por página) y `descargarXlsx()` (todas las celdas como texto).

**Validación (`validarClave()`):** valida el valor tal como está en la celda; si solo le sobran
espacios o está en minúsculas cuenta como error, pero sugiere el valor corregido. Diagnóstico
por posición (letra O por cero, etc.), entidad de la CURP y fecha real (siglo de la CURP por su
posición 17; el RFC acepta 19xx o 20xx). `__autoprueba()` en la consola corre 28 casos.

**Un solo `.docx` con todos:** `plantillaCombinada()` envuelve el cuerpo de la plantilla en
`{#__registros}…{/__registros}` con salto de página dentro de `{^__ultimo}`. Los campos del
encabezado/pie de página quedan en blanco en ese modo (la página lo avisa).

**Combinar, ayudas para el docente (2 dic 2026):**
- **Vista previa:** los datos se marcan con ``/`` (uso privado) y se cambian por
  `<mark>` al pintar. Nunca caracteres de control: docxtemplater los rechaza
  (`docs/QA-NOTES.md #65`).
- **Fechas:** `hojaATexto()` pasa por `fechaEnEspanol()` el texto de las celdas numéricas que traen
  letras (meses y días que SheetJS escribe en inglés). Las celdas de texto no se tocan.
- **Formato por campo:** `FORMATOS_CAMPO` + `aplicarFormato()` dentro de `datosDe()`: como está,
  MAYÚSCULAS, `nombrePropio()` (partículas en minúscula, romanos y claves con número en
  mayúsculas) o `fechaConLetra()` (dd/mm/aaaa o aaaa-mm-dd; lo que no entiende o una fecha
  imposible se deja igual). Un campo cuyo nombre contiene "fecha" arranca en fecha con letra.
- **Campos para copiar:** el paso 3 pinta `camposParaCopiar()` con las columnas de
  `columnasUsables()`, y `descargarPlantillaEjemplo(columnas)` arma la plantilla con ellas; si son
  las del archivo de práctica, entrega el oficio de ejemplo de siempre
  (`plantilla_de_ejemplo.docx`, el que usa la carta descriptiva).

**Verificado (6 oct 2026, Playwright con la red externa bloqueada):** cero peticiones de red,
los 4 grupos de duplicados y los 13 errores sembrados en el archivo de práctica, 59 `.docx` en el
`.zip` y 58 saltos en el combinado, y 20,000 filas procesadas en menos de 1 s.

## 31. Control de oficios + "Tomar número" compartido (oct 2026)

**Origen:** paso 2A de la Fase 2 (`docs/PLAN-OPERACION-INTERNA.md`). Dos piezas en un mismo Sheet
("Control de oficios OTDE"), backend `apps-script/oficios.gs` y frontend `oficios.html` (con clave
`CLAVE_CAPTURA`, `noindex`, sin nav/footer, mismo lenguaje visual que `bitacora.html`). Proyecto de
Apps Script **separado de la bitácora**: el oficio no va al reporte mensual, la acción con que se
atiende sí (paso 2D, pendiente).

**1. Tomar número.** Los números de oficio (`228C0101110500T/<consecutivo>/<año>`,
`OF_PREFIJO_NUMERO`) no son de OTDE: la lista es de toda la Subdirección, que cada año asigna a
OTDE un **lote** (2026: 4501-5000) y otro cuando se agota, no necesariamente contiguo. Jorge,
Nancy, Alejandro y Marcos los usan para cualquier documento. Por eso el sistema no numera solo:
- `ofTomarNumero_()` reparte, bajo `LockService`, el siguiente libre de los lotes del año en curso
  en el orden en que se capturaron (`ofResumenLotes_()` / `ofSiguienteEnLote_()`). El siguiente
  libre es "después del mayor usado en el lote", **sin rellenar huecos** (un hueco puede ser un
  número tomado por fuera). Columna `Último usado antes del sistema` en `Lotes`: el lote semilla
  (`OF_LOTE_SEMILLA`) trae 4831, así que el primer número del sistema fue el 4832.
- Idempotente por `ID de envío` (patrón §27). Un número nunca se borra ni se vuelve a repartir:
  `ofCancelarNumero_()` solo pone `Estatus = Cancelado` y anota motivo, quién y cuándo en `Notas`.
  Desde el 12 oct 2026 un número **Asignado** que no salió se puede *reasignar* a otro documento
  (ver "Tipos de documento…" abajo); uno Cancelado ya no.
- El año se toma de la fecha actual: el 1 de enero responde `sin_lote` hasta que Jorge capture el
  lote nuevo (menú "Agregar lote de números", `ofAgregarLote()`, valida que no se encime).
- `ofAvisarSiQuedanPocos_()`: correo a la cuenta que corre el script cuando quedan
  `OF_UMBRAL_AVISO` (10) o menos, máx. 1 por día (Script Property `OF_AVISO_POCOS`).

**2. Control de oficios recibidos** (reemplaza al Excel "CONTROL DE OFICIOS 2026"). Todo oficio
pasa primero por **Oficialía de Partes**, que lo sella y le pone su propio número: el **Folio de
Oficialía de Partes** (en el Excel, "No. de folio recibido de particular"). Folio + año de
recepción es la llave que impide registrar dos veces el mismo oficio (`status: 'repetido'`).
"No. de oficio del remitente" es el que trae el oficio. `ofRegistrarOficio_()` asigna `OF-NNNN`
(continuo) y `N.P.` por ciclo (agosto abre ciclo), con `Dirección` (Baja/Sube), `Estatus`
(Recibido/En atención/Atendido/Solo conocimiento) y `Forma de atención`. Si un número se toma con
`vinculo = OF-NNNN`, `ofAnotarSalidaEnOficio_()` lo agrega a `Oficio(s) de salida` y pasa el
oficio de Recibido a En atención.
- **PDF:** se sube a Drive **antes** del candado (puede tardar), pero solo si
  `ofOficioYaExiste_()` confirma que no es un reintento ni un folio repetido (si no, quedaba un
  PDF huérfano). Carpeta `OF_CARPETA_PDF` ("Oficios OTDE") con subcarpeta por mes
  (`ofCarpetaMes_()`), compartida una sola vez "cualquiera con el link, ver" para que se abra
  desde el celular; el link solo aparece en el Sheet y detrás de la clave.
- **Importación del histórico** (`ofImportarHistorico_()`, menú): se pega la Hoja1 del Excel en la
  pestaña `Importar`. Detecta la fila separadora "CICLO ESCOLAR AAAA-AAAA" para el ciclo, marca en
  Observaciones las fechas imposibles (antes de 2020) sin corregirlas, salta filas sin folio, pone
  `Atendido` al ciclo cerrado y `Recibido` al actual, y deduce `Dirección` solo por el remitente
  (`ofDireccionProbable_()`: escuela/zona/sector = Sube). Es repetible: deduplica por folio + año
  y también por el `ID de envío` `IMPORT:<clave>` (una fila con fecha de recepción inválida se
  importó con la clave de su fecha de elaboración; sin esto se duplicaba al reimportar).

**Hojas** (todas leídas por encabezado, `ofIndices_()`, con auto-heal de columnas faltantes):
`Lotes`, `Numeros`, `Oficios`, `Config` (tres listas editables: Elabora, Destinos —Comisión,
Sectores, CoEEE, Comisión sindical, Otro—, y Tipos de oficio —los 18 de la Hoja2 del Excel—) e
`Importar`. Menú "OTDE Oficios": Agregar lote · Importar histórico · Preparar hojas · Aplicar
validación y semáforo (§24) · Configurar clave.

**Endpoints:** `doGet ?action=inicio&clave=` (config, resumen de lote, últimos 40 números y
últimos 400 oficios, en una sola llamada); `doPost {accion: 'tomarNumero' | 'cancelarNumero' |
'reasignarNumero' | 'generarComision' | 'registrarOficio' | 'atenderOficio' | 'anotarFolioOP', clave, ...}`.
La búsqueda es en el navegador sobre esos 400.

**Paso 2D: oficio atendido → bitácora (8 oct 2026).** El oficio no trae los datos que pide el
reporte (descripción, beneficiarios, lugar) y muchas acciones ya llegan solas a la bitácora
(§26), así que crear una fila por oficio atendido duplicaría el reporte. Diseño acordado con Jorge:
- `ofAnotarSalidaEnOficio_()`: tomar número con `vinculo = OF-NNNN` deja el oficio **Atendido**
  (Forma "Oficio de salida", `Fecha de atención`, nota en Observaciones). Es el caso más común.
- `doPost {accion: 'atenderOficio', id, modo, vinculo}` (`ofAtenderOficio_()`), con
  `OF_MODOS_ATENCION`: `llegaSola` (Atendido, sin fila nueva; vínculo opcional al folio que lo
  atendió), `bitacora` (exige `vinculo = BIT-NNNN`; lo llama la bitácora al guardar) y
  `conocimiento`. Idempotente: repetirlo con el mismo vínculo no cambia nada.
- Columna `Fecha de atención` en `Oficios` (auto-heal al final). En `Config`, columna
  `N.P. planeación` junto a cada tipo de oficio (`ofAsegurarColumnaNp_()` la agrega con la
  propuesta de `OF_NP_POR_TIPO` en la primera columna libre si la hoja es anterior). `doGet
  inicio` devuelve `npPorTipo` y `npLleganSolas` (`OF_NP_LLEGAN_SOLAS`: 7, 8, 12), que la página
  usa para sugerir "ya llega sola".

**Página única "Oficina interna OTDE" (8 oct 2026).** El primer 2D vivía en dos páginas (ir de
oficios.html a bitacora.html y volver, con dos claves) y agregaba pasos; Jorge lo cuestionó.
`oficios.html` quedó con tres pestañas (`PESTANAS`): **Tomar número**, **Oficios** (registro
plegado tras "+ Registrar un oficio que llegó" y lista que abre con "Solo los que faltan por
atender"; `estaPendiente()`, `abrirAtender()`) y **Actividad**, que es `bitacora.html?embed=1`
en un `<iframe>` del mismo sitio:
- **Una sola entrada:** `prepararSesionBitacora()` deja en `localStorage` (mismo origen) el
  capturista de la bitácora y, si no hay otra, la misma clave (`otdeBitacoraClave`). Si la
  bitácora tiene otra clave, la pide una vez dentro de la pestaña. La pestaña y la opción
  "capturar la actividad" solo aparecen para `CAPTURISTAS_BITACORA` (Jorge, Nancy), que son los
  que acepta `bitacora.gs`.
- **Modo integrado de `bitacora.html`** (`EMBEBIDA`): sin encabezado ni "cambiar"; `avisarPadre()`
  manda por `postMessage` (solo a `location.origin`) `alto` (la página ajusta el `<iframe>`),
  `pantalla`, `oficioAtendido` (la página recarga la lista con `refrescarDatos()`) e `irA` ("Ver
  la lista de oficios"). La página solo acepta mensajes de su propio marco y origen.
- **`?oficio=OF-NNNN&np=&nombre=&origen=`** (`paramsCapturaBitacora()` en oficios.html,
  `aplicarOficio()` en la bitácora): precarga N.P., nombre (asunto sin mayúsculas sostenidas) y
  origen; al guardar, `atenderOficio()` llama a `oficios.gs` con la clave de oficios guardada.
  Si no la hay o falla, la actividad queda guardada y se explica cómo ligarla a mano.
  `bitacora.gs` no cambió.

**Paso 2B: Oficina Virtual → control (8 oct 2026).** Mantenimiento y Asesorías exigen el oficio
en PDF, y OTDE está obligada a imprimir todo oficio digital y llevarlo a Oficialía de Partes. Por
eso:
- `mantenimiento.gs`/`asesorias.gs` exponen `?action=oficiosOV&token=PANEL_TOKEN&desde=AAAA-MM-DD`
  (`manListarOficiosOV_`/`aseListarOficiosOV_`, solo lectura, columnas por nombre).
- `ofSincronizarOV_()` (activador `ofSincronizarOVAutomatico` cada 30 min, instalado con
  `ofInstalarSincronizacionOV()`, y menú "Traer de la Oficina Virtual ahora") consulta las dos
  fuentes (`OF_FUENTES_OV`) **antes** de tomar el candado y luego escribe: cada solicitud nueva
  (`ID de envío` = `OV:<folio>`) entra con `Origen` = "Oficina Virtual", sin folio de Oficialía,
  `Vínculo` = folio de la solicitud, PDF, `Dirección` Sube, remitente armado por
  `ofRemitenteOV_()`. Si la solicitud queda Resuelto/Rechazado (`OF_OV_CERRADOS`), el oficio pasa
  a Atendido con nota (motivo, si se rechazó). Una fuente que falla no detiene a la otra; el
  mensaje distingue "la versión desplegada aún no tiene ?action=oficiosOV". Solo trae desde
  `OF_OV_DESDE` (se fija la primera vez que se configura la conexión, `ofConfigurarConexionOV()`,
  con `OV_MAN_URL`/`OV_ASE_URL`/`PANEL_TOKEN` en Script Properties). `ofEstadoOV_()` devuelve a la
  página si hay conexión y la hora de la última revisión (`OF_OV_ULTIMA`).
- `doPost {accion: 'anotarFolioOP', id, folioOP}` (`ofAnotarFolioOP_()`): pone el folio de
  Oficialía en el mismo registro (rechaza uno que ya tenga otro oficio). `ofClaveFolio_()`
  devuelve vacío sin folio, para que los oficios de la Oficina Virtual no choquen entre sí.
- En la página, "pendiente" = falta atender **o** falta folio (`faltaFolioOP()`); los de la
  Oficina Virtual no tienen "Marcar como atendido" (se cierran solos).

**Tipos de documento, tandas de comisión, Word y reasignar (12 oct 2026).** Nace del feedback del
equipo sobre "Tomar número" (hasta 5 oficios de comisión por tanda capturados uno por uno; números
de comisiones que no se realizaron y se perdían al cancelarlos).
- **Tipo de documento** (`OF_TIPOS_DOCUMENTO`): Comisión, Difusión de información, Oficio a
  Toluca / CoEEE, Otro documento. `ofNormalizarDocumento_()`/`ofValidarDocumento_()` piden los
  campos de cada tipo; un payload sin `tipo` (página anterior) es "Otro documento". En Comisión
  el motivo se guarda en `Asunto`. Difusión y Toluca/CoEEE: **un solo número por asunto**, aunque
  el oficio vaya a los 13 sectores (combinación de correspondencia en Word, como `MACHOTE.docx`).
- **Comisión = un oficio por persona y por día**, cada uno con su folio, aunque sea el mismo
  destino (regla de Jorge). La página arma la tanda personas × días (máx. `OF_MAX_TANDA` = 20,
  ordenada por persona y fecha) y la manda en `documentos: [...]`. `ofTomarNumero_()` valida todo,
  revisa que alcance el lote para **toda** la tanda (`sin_lote` con `quedan`/`pedidos` si no; no
  escribe ninguno) y escribe las filas con un solo `setValues`. Reintento: `ID de envío` =
  `<idEnvio>` para un documento o `<idEnvio>#1..N` para una tanda; `Tanda` = "4839-4842".
- **Destino:** `<datalist>` con los 506 de `js/cct-db.js` ("CCT — Nombre") o texto libre; la
  página carga además `js/escuelas-direcciones.js`. `destinoCompletoDe()` arma el texto del
  "Lugar de destino" como en el oficio real ("Escuela Primaria "15 de Septiembre", Jornada
  Ampliada, con C.C.T. … de la Zona Escolar No. 53, perteneciente al Sector Educativo XI, ubicada
  …, Colonia …, Municipio de … C.P. …, Estado de México."; Matutino/Vespertino van como "Turno …").
- **Kilometraje de ida y vuelta** (`ofCalcularKm_()`/`ofKmIdaVuelta_()`, antes del candado): el
  servicio **Maps** de Apps Script (sin clave ni cuenta de pago) calcula la ruta
  `OF_ORIGEN_COMISION` → destino como parada → `OF_ORIGEN_COMISION` y suma los dos tramos, igual
  que se hace a mano en Google Maps (el oficio real del 5 oct marca 23.9 km para el recorrido
  completo). Caché 6 h por dirección. Si Maps falla, el número se toma igual y el km queda vacío.
- **Config:** columna `Modalidades` (`ofAsegurarColumnaModalidades_()`, B3 por default) y
  catálogo de personal `Personal`/`RFC`/`Cargo`/`Iniciales`, alineado por renglón
  (`ofAsegurarColumnasPersonal_()`). **El RFC del catálogo nunca sale del Sheet**: `doGet inicio`
  manda solo nombre y cargo, y `ofCompletarPersonal_()` pone RFC y cargo al tomar el número. Una
  "Otra persona" captura nombre, RFC y cargo en la página. Columnas nuevas de `Numeros` al final
  (auto-heal): las de tipo/persona/lugar/fechas/resumen/tanda/historial, `CCT destino`,
  `Dirección destino`, `Modalidad`, `Km (ida y vuelta)`, `RFC`, `Cargo`, `Destino completo`,
  `Oficio generado`.
- **Oficio de comisión en Word** (`ofGenerarComision_()`, `doPost generarComision`, fuera del
  candado): se genera **.docx, no Google Doc**, porque el machote usa la fuente Gotham (Docs no la
  tiene) y cuadros de texto ("Cumplimiento de la comisión", "C.c.p.") que Docs mueve al
  convertir. La plantilla es el `MACHOTE-COMISION.docx` real con 14 `{{CAMPOS}}`
  (`OF_CAMPOS_PLANTILLA`), convertida con un script que solo cambió el texto de los runs
  (verificado: estructura idéntica salvo textos). Vive en Drive (Script Property
  `OF_PLANTILLA_COMISION_ID`, menú "Configurar plantilla de comisión", que valida los campos con
  `ofCamposFaltantesPlantilla_()`); la copia local está en `docs/insumos/Oficios/PLANTILLA-COMISION.docx`
  (`.gitignore`). Por tanda: `Utilities.unzip` → repite el cuerpo de `word/document.xml` una vez
  por oficio (renumera `wp:docPr`, quita `w14:paraId`/`textId`/`wp14:anchorId`), salto de página
  entre oficios → `Utilities.zip` → carpeta `OF_CARPETA_COMISIONES` por mes, compartida con liga.
  Pie de iniciales: `OF_FIRMA_INICIALES` + las de quien elabora (`ofIniciales_()`).
  `x.km = {numero: km}` corrige el kilometraje antes de generar (queda en el Sheet y en el oficio).
- **Hoja del mapa: NO se genera.** Se construyó una (Static Maps, sección sin membrete que imitaba
  la impresión del navegador) y se descartó el mismo día: Viáticos exige la impresión de Google
  Maps tal cual, y Apps Script no puede tomar capturas (y capturar Google Maps de forma
  automatizada va contra sus condiciones). En su lugar, la página (`pintarRutas()`) muestra una
  tarjeta por destino con **"Abrir la ruta en Google Maps"** (`urlRutaMaps()`: liga oficial
  `maps/dir/?api=1` con `origin` = `destination` = `ORIGEN_MAPS`, el nombre del lugar como sale
  en la impresión, y la escuela en `waypoints`), el km editable (`kmCorregidos()`) y "Lleva mapa"
  si pasa de `KM_CON_MAPA` (20). El equipo imprime la ruta como siempre. La misma liga está en
  cada número de comisión de la lista.
- **Reasignar** (`doPost reasignarNumero`, `ofReasignarNumero_()`): solo números Asignados.
  Conserva número y consecutivo; antes de sobrescribir agrega a `Historial` fecha, quién, motivo y
  "Antes: …". Un reintento idéntico no duplica la línea. La misma persona sin RFC nuevo conserva el
  registrado (la página no lo tiene). Si el número respondía un oficio,
  `ofDesanotarSalidaEnOficio_()` marca la salida "(reasignado)" y, si era la única, el oficio
  vuelve a Recibido. En la página es el mismo formulario precargado (`reasignarNumero()`), con
  una sola persona y un solo día.

**Simplificación de la pestaña Oficios (13-14 oct 2026).** Jorge pidió "simplificar / dar
claridad" tras el primer día de uso real.
- **Registrar:** "¿Cómo llegó?" — *Por Oficialía de Partes* (pide folio y tipo, como antes) o
  *Interno o comunicado* (`OF_ORIGEN_INTERNO = 'Interno'`, columna `Origen`): sin folio ni tipo,
  sin `Dirección` y con `Forma de atención` "Solo conocimiento" por default (casi siempre son
  avisos o invitaciones), así que queda cerrado al registrarlo. Dos internos el mismo día no se
  marcan como repetidos porque `ofClaveFolio_()` ya devolvía vacío sin folio.
- **"¿Baja o sube?" ya no se pregunta:** se deduce igual en la página (`direccionDeducida()`) y en
  el backend (`ofDeducirDireccion_()`): tipo que empieza con SOLICITUD = Sube; si no,
  `ofDireccionProbable_()` por remitente (escuela, zona, sector, CCT = Sube). La página lo muestra
  ("Se registra como Baja · cambiar") y manda la dirección elegida. Compatibilidad: un payload sin
  `origen` se trata como Oficialía, y una dirección explícita se respeta.
- "¿Qué hay que hacer con él?" pasó de `<select>` a opciones (incluye "Todavía no sé"). "No. de
  oficio del remitente", "Fecha del oficio" y "Observaciones" van en un bloque "Más datos
  (opcional)" **siempre visible**: primero fue un `<details>` plegado y Jorge pidió quitarlo
  porque abrirlo en cada registro quitaba tiempo.
- **Lista:** chips "Por atender" / "Falta folio de Oficialía" / "Todos" con su cuenta
  (`ponerFiltro()`, `pintarChips()`; abre en Por atender, o en Falta folio si no hay nada por
  atender) en lugar de la casilla "solo pendientes". Cada oficio dice su **"Siguiente paso"** y
  tiene un solo botón principal (`botonMini(texto, principal, fn)`): anotar folio, tomar número
  (si la forma es "Oficio de salida") o marcar como atendido; lo demás va como botón claro.
  Etiquetas de estatus para la vista (`ETIQUETA_ESTATUS`: Recibido → "Por atender", Solo
  conocimiento → "Informativo"); en la hoja los valores no cambian.
- **Marcar como atendido** (`abrirAtender()`): una sola sugerencia en una frase y un botón; las
  otras dos formas quedan detrás de "Se atendió de otra forma".
- Verificación: arnés de Node con el `.gs` real y Sheets simulado (12 casos) + 37 pruebas de
  navegador a 375 y 1280 px con la red desviada al arnés (0 errores, 0 llamadas a producción).
  En vivo: Jorge probó un interno y uno de Oficialía.

**Oficio de salida en Word (paso 2C, 19 oct 2026).** Para todo número que no es comisión:
"Redactar oficio (Word)" en la lista y en el resultado de Tomar número (`abrirRedactor()` en
`oficios.html`, `doPost generarOficio` → `ofGenerarOficio_()`, fuera del candado como la comisión).
- **Plantilla:** `PLANTILLA-OFICIO.docx`, hecha del `MACHOTE.docx` real cambiando solo textos por
  8 campos (`OF_CAMPOS_PLANTILLA_OFICIO`) y quitando la combinación de correspondencia (apuntaba
  a `SUPERVISORES.accdb` de otra computadora). Copia local en `docs/insumos/Oficios/` (`.gitignore`); en
  Drive, Script Property `OF_PLANTILLA_OFICIO_ID`, menú "Configurar plantilla de oficio de
  salida" (`ofConfigurarPlantilla_()`, la misma que usa la de comisión). La firma (Dra. Galindo),
  la despedida, el C.c.p. y el pie viven en la plantilla, no en el código.
- **Cuatro formas de dirigirlo** (`OF_MODOS_OFICIO`): todos los sectores o algunos, en un solo
  oficio ("SUPERVISORES GENERALES DE LOS SECTORES EDUCATIVOS" + "I, IV Y XI"; con un solo sector,
  su supervisor); un oficio por sector, con mismo número y asunto pero destinatario y cuerpo
  propios (una página por sector, porque cada uno cita sus escuelas o docentes); u otra persona.
  Toluca / CoEEE abre con el renglón "CoEEE" de `Config`.
- **Catálogo de destinatarios en `Config`:** "Sector / área" · "Supervisor" · "Cargo del
  supervisor" (`ofAsegurarColumnasSupervisores_()`, 13 sectores + CoEEE). Son nombres de
  funcionarios, se mandan a la página (a diferencia del RFC del personal).
- **Cuerpo completo desde la página:** párrafos separados por una línea en blanco; `**texto**` en
  negritas. `ofLlenarCuerpo_()` repite el párrafo de `{{CUERPO}}` por cada párrafo, con un renglón
  vacío entre ellos como el machote. Lo escrito no se sustituye (un `{{NUMERO}}` tecleado queda
  literal). Se guarda en JSON en `Numeros` → "Contenido del oficio", y "Editar y volver a generar"
  lo precarga. Salida en la carpeta de Drive `OF_CARPETA_OFICIOS_SALIDA`, por mes.
- **Armado compartido:** `ofArmarDocx_()` (Drive/zip) + `ofDocumentoXml_()` (solo texto, probado
  fuera del editor) sirven a comisión y oficio de salida; el Word de comisión salió idéntico byte
  por byte al de antes del cambio. `ofUnirCampos_()` vuelve a unir un campo que Word partió en
  varios runs al guardar la plantilla (`docs/QA-NOTES.md #54`).
- Verificación: Node con el `.gs` real (paridad de comisión, XML bien formado, negritas, saltos,
  `&`/`<`) + Playwright a 1280 y 375 px con el backend simulado (las 4 formas, errores por campo,
  reabrir lo guardado) + servidor local en que Jorge probó la página y abrió los Word generados por
  el `ofGenerarOficio_()` real con Sheet y Drive en memoria. Desplegado por Jorge el mismo día.

**Resumen diario por Telegram (paso 2D, 20 oct 2026).** Cierra los "recordatorios" del plan,
acotados por Jorge: los cursos en línea ya los cubre Formación Docente; el hueco eran las
actividades presenciales, que solo se avisaban por oficio.
- **Captura:** una Difusión con la casilla "Convoca a una actividad presencial" guarda fecha,
  horario y lugar en `Fecha del evento`/`Horario`/`Lugar / destino` de `Numeros` (las mismas de
  la comisión; `ofNormalizarDocumento_()` las acepta para los dos tipos y `ofValidarDocumento_()`
  exige horario y lugar si hay fecha). Presencial = Difusión con `Fecha del evento`. La "Fecha
  límite" se retiró de la página (la columna queda con lo capturado).
- **Envío:** activador diario `ofRecordatoriosAutomatico` (7-8 am, `ofInstalarRecordatorios()`).
  `ofRecordatoriosDelDia_()` junta lo que cae a `OF_DIAS_AVISO` (0, 1 y 3 días): presenciales,
  comisiones agrupadas por lugar/horario/motivo (un oficio por persona y día) y la agenda de
  Formación Docente (`?action=agendaCursos`, URL en `OF_FD_URL` + `PANEL_TOKEN`; la "mitad"
  solo el mismo día). Un mensaje-resumen y, aparte, uno por presencial con solo el texto de
  WhatsApp (`ofTextoWhatsApp_()`, con `*negritas*` de WhatsApp), para copiarlo de un toque.
  `ofMensajesRecordatorio_()` devuelve `[{texto, html}]`: el resumen va con `parse_mode: 'HTML'`
  (`<b>` día, personas y asunto; `<i>` secciones y cursos; `<code>` folios y oficios; todo dato
  de las hojas pasa por `ofHtml_()`, que escapa `&`, `<`, `>`); Markdown no, por
  `docs/QA-NOTES.md #24`. Si Telegram responde 400 al HTML, `ofEnviarTelegram_()` reenvía
  `ofSinHtml_(texto)` en texto plano y lo anota en Ejecuciones. Los textos de WhatsApp van sin
  `parse_mode`. Comisiones y visitas llevan "Sector / Zona" (`ofSectorZona_()`; en comisiones
  `ofSectorZonaDeDestino_()` lee el `Destino completo`, las visitas lo traen de
  `agendaVisitas`). Las comisiones de `OF_MAPS_PERSONAS` llevan `<a>` "Cómo llegar" (Google
  Maps con la `Dirección destino`). A cada chat de `TELEGRAM_CHAT_IDS` (Jorge y Nancy) con el bot de siempre; si falla Formación Docente, el resumen sale con una línea que lo dice.
  `OF_ULTIMO_RECORDATORIO` evita repetir el día; "Probar recordatorios de hoy" manda con
  "PRUEBA" sin tocarla. Sin nada que avisar no manda nada.
- **Agenda de Formación Docente:** `fdAgendaCursos_()` (cursos `Activo=TRUE` sin
  `Ocultar_historial`): `cierre` (solo con `Fecha_limite_inscripcion`), `inicio`, `sesion`
  (`fechasSesion_()`, sin repetir el inicio), `mitad` (cursos de `DIAS_MINIMOS_CURSO_LARGO` o
  más) y `fin` (si es otro día). Rango máximo de 62 días. Separado de `cursosMes`, que filtra por
  mes de desarrollo.
- **Visitas de Mantenimiento y Asesorías (20 oct 2026):** `ofAgendaVisitas_()` recorre
  `OF_FUENTES_OV` y pide `?action=agendaVisitas&desde&hasta` (`manAgendaVisitas_()` /
  `aseAgendaVisitas_()`: `{folio, fecha, cct, escuela, detalle, responsable}` de las solicitudes
  con `Fecha programada de visita` en el rango, sin Rechazadas). Para no avisar dos veces la
  misma salida, cada comisión agrupada guarda su `CCT destino`; una visita del mismo CCT y día
  se anota dentro de ella (`ofTextoVisita_()`, sin técnico porque ya salen las personas) y una
  sin comisión va a "Visitas sin oficio de comisión" (con técnico). Si una fuente falla, el
  resumen lleva una línea "No se pudieron consultar las visitas".

**Guía de uso:** `docs/manual-oficios.html` (18 capturas en `images/manual-oficios/`, generadas
con Playwright sobre la página real, con `oficios.gs` y `bitacora.gs` en una simulación de
Sheets y datos de ejemplo; enlazada desde `oficios.html`; la 16, de la Oficina Virtual, se agregó
con el 2B). **El script de capturas y las pruebas
no están en el repo** (vivieron en la carpeta temporal de la sesión): si cambia la interfaz, hay
que rehacerlos para regenerar las capturas.

**Verificación (8 oct 2026):** 22 pruebas en Node del `.gs` real con un Sheet simulado (lotes no
contiguos, `sin_lote`, reintentos, cancelados, vínculo, importación) + importación del Excel real
(52 oficios, 37 + 15, 3 avisos) + 13 pruebas de navegador con la red interceptada. En vivo:
`curl` sin clave y con clave falsa → `no_autorizado`. Página única + 2D (mismo día): 29 pruebas en Node + 11 de navegador con los dos backends
simulados (recorrido completo, usuario sin bitácora, bitácora con otra clave) + las 13 anteriores
adaptadas; 0 errores de consola y 0 peticiones externas.

**2E · Archivo y búsqueda (2 dic 2026):** los archivos viven por mes en tres carpetas de Drive
(`OF_CARPETA_PDF`, `OF_CARPETA_COMISIONES`, `OF_CARPETA_OFICIOS_SALIDA`, subcarpeta `yyyy-MM`); no
se reorganizan por ciclo (romperían las ligas guardadas en la hoja). La pestaña Oficios busca en
la página (últimos `OF_MAX_OFICIOS_PAGINA`); "Tomar número" busca en el servidor sobre toda la
hoja con `doPost` `{accion: 'buscarNumeros', q}` (`ofBuscarNumeros_()`, todas las palabras sin
acentos ni mayúsculas, incluido el mes en español; máximo `OF_MAX_RESULTADOS_BUSQUEDA`), porque
la página solo recibe los últimos `OF_MAX_NUMEROS_PAGINA`. Va antes del `LockService` (solo lee) y
reutiliza `ofNumeroParaPagina_()`, que no incluye el RFC.

## 32. Mejoras de operación: SIGEE, preparación de visita, atención administrativa y verificación cruzada (oct 2026)

Seis ideas de Jorge salidas de la operación diaria, resueltas con patrones que ya existían
(columnas al final, `PANEL_TOKEN`, compresión en el navegador, "no bloquear, señalar"). Las
páginas están en producción desde el 14 oct 2026; los `.gs`, desplegados por Jorge el 15 oct 2026 (ROADMAP 33).

**Correo — seguimiento de SIGEE (`apps-script/correo/Seguimiento.gs`).** Principio: quien
atiende no captura más de lo que ya captura; las fechas se anotan solas desde el `onEditWebform`
existente (`segRevisarEdicion_()`, llamado después de la revisión de cada tipo).
- Columnas al final de las 5 hojas, agregadas por encabezado (`segAsegurarColumna_()`, mismo
  criterio que `asegurarColumnaIdEnvio_()`; respeta la columna R sin encabezado de Cambio de
  Contraseña): `NP SIGEE`, `Fecha subida a SIGEE`, `Fecha respuesta SIGEE`, `Motivo de rechazo`,
  `Rechazo notificado`. Se crean en cada alta (`registrarSolicitudSinDuplicar_()` llama a
  `segPrepararColumnas_()`) o con el menú "Preparar columnas de seguimiento SIGEE".
- Disparadores: escribir el NP → fecha de subida; llenar usuario/contraseña (en Reset,
  "¿Reset listo?" = Sí) → fecha de respuesta, editable porque solo es tan exacta como el momento
  de la captura; elegir un motivo → `Estado general` = "Rechazada" y correo al solicitante. El
  rechazo no aplica a una solicitud ya entregada y no se repite (`Rechazo notificado`).
- "Rechazada" se agregó a los 5 dropdowns y semáforos de `Estado general`. Como no es "Solicitud
  recibida", sale sola de `?action=pendientes` y del conteo de pendientes; no tiene `Fecha de
  entrega`, así que no llega a `?action=correoMes`. `manejarConsultaCorreo()` devuelve el motivo
  en `notas` (escapado: Oficina Virtual lo pinta como HTML).
- `segResumenSemanal_()` agrega al resumen de los lunes: atoradas sin NP más de
  `SEG_DIAS_ALERTA_SIGEE` días, entregadas en la semana sin NP, tiempos promedio de los 3 tramos
  (nuestro, SIGEE, nuestro) en `SEG_DIAS_TIEMPOS` días, rechazos por motivo y causas de pérdida
  de acceso. El correo sale aunque no haya pendientes si hay atoradas.

**Correo — Authenticator.** `recuadroDosDispositivosHTML_()` (`Config.gs`) en los 3 correos que
piden configurar la app. Pregunta obligatoria en Eliminar autenticación y Cambio + Eliminar,
guardada con `segAnotarEnFolio_()` en `Motivo de pérdida de acceso` (opcional en el servidor).
Infografía estática `images/authenticator-2-celulares.png`, generada desde HTML con Playwright.

**Mantenimiento — "Prepárate para la visita".** El momento en que el solicitante presta atención
es cuando llega la fecha programada; ahí va `manBloquePreparacion_()`, que lista solo lo que
aplica (respaldo si hay equipo administrativo, aula lista si hay aula de medios, pilas CR2032 si
hay síntoma de CMOS o el modelo dice "mini"). Versión corta en el correo de solicitud recibida;
línea de pila CMOS y link de fotos en el aviso al técnico. Columnas al final de Solicitudes (AB-AD):
`Síntoma de pila CMOS`, `Confirmó respaldo`, `Fotos de equipos`; `manAgregarSolicitud_()` ya las
coloca por nombre de encabezado.

**Mantenimiento — fotos de equipos.** Hasta `MAN_MAX_FOTOS_EQUIPOS` (3), comprimidas con
`comprimirImagen()` (ahora en `js/tramites-shared.js`) y subidas por `manSubirFotosEquipos_()` a
"Fotos de equipos (solicitudes)/<folio>" dentro del candado, después de generar el folio. Un
fallo deja la solicitud sin fotos en vez de rechazarla.

**Reporte de visita — tipo de atención.** "Tipo de atención" es el primer campo. Los elementos
`.solo-aula` se ocultan con la clase `.oculto-tipo` (distinta de `.campo-oculto` para no chocar
con los otros toggles) y la validación salta lo oculto. En "Solo equipos administrativos" el
envío manda los campos del aula como "No aplica"/0, así `manValidarDatosReporte_()` no cambió.
Columnas AD-AH de "Reportes de visita" (`COL_MAN_REP_TIPO_ATENCION`…`COL_MAN_REP_PILA_CMOS`);
el PDF omite las filas del aula cuando `MAN_TIPO_ATENCION_ADMIN`. `MAN_ESTADOS_AULA` suma "⚫ No se
pudo trabajar" (condiciones del espacio) y "No aplica".

**Asesorías — verificación de mantenimiento previo.** Por CCT y no por folio (casi nadie guarda su
folio). `manMantenimientoPorCct_()` (`?action=mantenimientoPorCct`, `PANEL_TOKEN`, solo lectura,
sin datos personales): atendida = solicitud Resuelta o con reporte de visita; si no, la más
reciente en proceso; además consulta la hoja opcional `MAN_HOJA_HISTORICO` (`Historico_v8.5`, CCT
en columna A) para las aulas atendidas antes del sistema, y comprueba que el folio indicado sea
de ese CCT. `aseVerificarMantenimiento_()` la llama antes del candado (URL en `MAN_URL`, menú
"Configurar conexión con Mantenimiento") y escribe `Verificación de mantenimiento` + `Folio de
mantenimiento indicado` al final de Solicitudes. **No bloquea**: el semáforo (por prefijo:
Verificado / En proceso / Sin verificar) solo señala a Nancy qué revisar. La consulta no se hace
en vivo desde la página, para no exponer en un endpoint público qué escuelas fueron atendidas.

**Verificación (14 oct 2026):** simulaciones en Node con hojas falsas (Correo: fechas, rechazo,
resumen; Asesorías: 9 casos) y Playwright local con el `fetch` interceptado para los 4
formularios. Sin pruebas contra Apps Script real todavía.

## 33. Bases de trámites por nombre de encabezado y orden por bloques (oct 2026)

Tras las mejoras del 14 oct, las hojas de los trámites quedaron con columnas agregadas al final
"para no correr las existentes", porque los 4 backends leían y escribían **por posición**
(`COL_MAN_ESTATUS = 14`, `COL_ASE_ESTATUS = 16`, `COL_ALTA_ESTADO = 24`...). Mover una columna
habría mandado el estatus, los avisos de cierre y la Oficina Virtual a la columna equivocada.
Se adopta el patrón que Formación Docente ya usa en `Cursos`/`Inscripciones` (§12):

- **Un solo arreglo de encabezados, por bloques** en el orden en que se llena el trámite, y un
  mapa `{encabezado: índice}` derivado de él (en Asesorías, `ASE`).
- **Lectura canónica**: la fila real se reacomoda al orden del arreglo por nombre
  (`aseFilasCanonicas_()`, `aseFilaCanonica_()`); el código usa `fila[ASE['Estatus']]`. Una
  columna que falte llega vacía.
- **Escritura por nombre**: `aseCol_(hoja, 'Estatus')` da la columna real; la fila nueva se arma
  como objeto `{encabezado: valor}` y se acomoda en el orden de la fila 1 real, así que funciona
  antes y después de reordenar y deja en blanco las columnas agregadas a mano.
- **Auto-heal por nombre**: un encabezado que falte se agrega al final, sin mover nada.
- **Menú "Reordenar columnas"**: bajo el mismo `LockService` que `doPost`; copia completa
  `<Hoja>_respaldo_AAAAMMDD`; `moveColumns()` de izquierda a derecha (conserva dropdowns,
  semáforo y protecciones); verificación columna por columna (incluidas las columnas a mano);
  vuelve a aplicar validaciones por nombre. Las columnas que no son del sistema quedan al final.
- **Orden de despliegue**: primero el `.gs` (Nueva versión), después el menú. Al revés, la
  versión vieja escribiría por posición sobre la hoja ya reordenada. Ojo: los activadores
  instalables `onEdit` corren el código **guardado**, no la versión publicada.

**Piloto: Asesorías (15 oct 2026, versión 20).** Simulación local con las 2 filas reales (28
comprobaciones: alta antes y después de reordenar, duplicados con y sin ID, consulta, Panel,
`asesoriasMes`, `oficiosOV`, avisos de cierre y fecha programada, validaciones). En producción:
código pegado vía Chrome (hash comparado contra el repo antes y después), versión 20 en la misma
implementación, `curl` de solo lectura, "Reordenar" corrido ("2 solicitud(es) verificadas") y la
hoja releída con el conector de Drive. Respaldo: `Solicitudes_respaldo_20261015`.

**Mantenimiento (15 oct 2026, versión 27).** Dos hojas: `Solicitudes` (orden de
`mantenimiento.html`: registro → quién la pide → centro de trabajo → equipos y falla →
atención → automáticas) y "Reportes de visita" (orden de `reporte-visita.html`: identificación →
tipo de atención → al llegar → aula → administrativos → modelos y pila → actividades → resultado
→ evidencia → automáticas). Para no reescribir las ~40 lecturas del PDF y de
`manValidarDatosReporte_()`, las constantes `COL_MAN_*`/`COL_MAN_REP_*` se conservan pero se
**derivan del nombre** (`MR['Pila CMOS'] + 1`) y solo se usan sobre filas canónicas; todo lo que
toca la hoja usa `manCol_()`. El reporte del técnico se arma como objeto por nombre y, si
reescribe una fila del mismo folio y día, conserva las columnas a mano
(`manFilaRealDesdeObjeto_(hoja, valores, base)`). Simulación local con filas reales: 39
comprobaciones, incluido el PDF real (administrativo y de aula). En producción: hash del editor
igual al repo, versión 27, `curl` de solo lectura antes y después, "Reordenar" → 31 solicitudes y
12 reportes verificados; hojas releídas con el conector de Drive. Al reordenar se agregaron las
columnas del 14 oct que aún no existían (`Confirmó respaldo`, `Fotos de equipos`, `Síntoma de pila
CMOS`, `Tipo de atención`, `Área administrativa atendida`, `Equipos administrativos funcionales`,
`Información respaldada`, `Pila CMOS`). Respaldos: `Solicitudes_respaldo_20261015` y
`Reportes de visita_respaldo_20261015`.

**Soporte (15 oct 2026, versión 13).** Una sola hoja, 18 columnas en el orden de `soporte.html`
(registro → quién la pide → centro de trabajo → tipo de ayuda/urgencia/descripción → atención →
automáticas); se retiraron las `COL_SOP_*`. Simulación local con las 3 solicitudes reales: 17
comprobaciones. En producción: hash del editor igual al repo, versión 13, `curl` de solo lectura
antes y después, "Reordenar columnas" sin diferencias (respaldo
`Solicitudes_Soporte_2026_respaldo_20261015`) y captura con `Estatus` y sus dropdowns en su
lugar.

**Correo (15 oct 2026, versión 28).** 5 hojas en un solo proyecto (9 de 11 archivos tocados).
Ya leía casi todo por encabezado (`indexOfHeader`); por posición quedaban las altas, los folios y
las validaciones. `encabezadosCorreo_()` define el orden por bloques de cada hoja; los flujos de
Marcos (credenciales, reset, rechazo, fechas de SIGEE) ya eran por nombre y no cambiaron.
Particularidades: `indexOfHeader` no distingue mayúsculas, así que `idxEncabezado_()` busca primero
el nombre exacto (Alta tiene `Observaciones` del sistema y `OBSERVACIONES` de Marcos), y la
verificación del reordenamiento es **por posición** (sigue cada columna original con la misma
permutación de `moveColumns`) porque hay encabezados repetidos (`NOTAS` ×3). Una columna sin título
con datos recibe el título `NOTAS` antes de mover. `segAnotarEnFolio_()` ya no asume el folio en la
columna B. Simulación local: 47 comprobaciones en las 5 hojas (altas, duplicados, credenciales,
reset, rechazo, NP SIGEE, consulta, `correoMes`). En producción: los 11 archivos del editor iguales
al repo antes; los 9 pegados verificados uno por uno y el conjunto completo después; versión 28;
`curl` de solo lectura de los 5 tipos antes y después; "Reordenar" → Alta 62, Cambio 11, Reset 26,
Cambio y Eliminar 2 e Incidencias 6 filas verificadas, con 5 respaldos `*_respaldo_20261015`.

**Pendiente:** ninguno del reordenamiento. Borrar los 9 respaldos del 15 oct cuando ya no hagan
falta (Correo 5, Mantenimiento 2, Asesorías 1, Soporte 1).

## 34. Crea tu app educativa: generador de prompts y Banco de Materiales 2.0 (oct 2026)

**Origen:** proyecto de OTDE para talleres en los que los docentes crean apps educativas con IA
(HTML de un solo archivo, sin internet) y, con ellas, un Banco de Materiales nuevo que reemplace
al actual (recursos en Flash). `crea-tu-app.html` es la herramienta del taller;
`apps-educativas/` guarda las apps publicadas (hoy, 3 de muestra).

**El generador no llama a ninguna IA.** Solo arma texto en el navegador (`construir()`), que el
docente copia y pega en Arena, Gemini, ChatGPT o Claude. Costo cero, sin claves ni backend. El
prompt siempre agrega las reglas técnicas (un solo archivo, sin CDN ni fuentes externas, sin
datos de alumnos ni `localStorage`, botones ≥48 px, Pointer Events para arrastrar, crédito al
pie con licencia) y pide a la IA la lista del contenido usado para que el docente lo revise.
Cada tipo de app (`TIPOS`) aporta su párrafo de mecánica y su unidad (preguntas, parejas, retos…).
Si el docente edita el prompt a mano, el formulario deja de sobrescribirlo hasta "Volver a
generarlo".

**Catálogo SEP incrustado (`CATALOGO_SEP`).** 246 contenidos y 1,339 PDA de las Fases 3-5, en
formato compacto `{fase: {campo: [[contenido, [PDA grado impar], [PDA grado par]]]}}` (~268 KB).
Se generó desde `programa_sintetico_unificado.json` del proyecto personal `programa-sintetico-nem`
(texto oficial de los programas sintéticos; nació como proyecto de OTDE) sin los colores ni la
estructura original. `sincronizarCatalogo()` reconstruye la lista solo cuando cambian fase o
campo (para no perder lo marcado) y vuelve a pintar los PDA cuando cambia el grado o el contenido
(`pintarPDA()`). El buscador (`filtrarContenidos()`) ignora acentos y busca también dentro de los
PDA. Para actualizar el catálogo a otra versión del programa, regenerar el literal con el mismo
formato.

**Identidad institucional, copiada dentro del archivo.** `crea-tu-app.html` y `excel-facil.html`
llevan el encabezado, el hero midnight y el pie del sitio como un bloque CSS con prefijo `inst-`
(`.inst-header`, `.inst-hero`, `.inst-footer`, más el script del menú móvil) en vez de ligar
`styles.css`, para seguir funcionando solas y sin internet. Los enlaces usan la URL absoluta del
sitio para que sirvan desde una copia guardada. Si cambia el encabezado o el pie del sitio, hay
que actualizar estas dos copias. En Excel fácil el hero solo se muestra en `#inicio`
(`heroInst` en `mostrarVista()`), porque cada cambio de módulo regresa al inicio de la página.

**Apps educativas: sin estilo institucional.** Son para niños y son obra de cada docente: diseño
libre, solo el sello de crédito al pie (autor, escuela, "Banco de Materiales OTDE
Nezahualcóyotl", licencia). Las 3 de muestra comparten un patrón mínimo: pantallas
inicio/juego/final con `hidden`, sonido con Web Audio y botón para silenciar, voz con
`speechSynthesis` (el botón se oculta si no hay), y "Volver a empezar" siempre visible.

## 35. Despliegue de Apps Script desde la terminal con clasp (oct 2026)

**Origen:** desplegar era copiar el `.gs`, pegarlo en el editor (a veces vía Chrome, con hash
antes/después) y crear la Nueva versión a mano. Correo exigía pegar cada archivo modificado y
una sola versión. `apps-script/desplegar.sh` lo hace con [clasp](https://github.com/google/clasp)
3.4.1, corrido con `npx` en versión fija (sin instalación global ni `package.json` en el repo).

**Uso:**
```
apps-script/desplegar.sh <proyecto>                       # vista previa: diff contra lo publicado
apps-script/desplegar.sh <proyecto> --publicar "motivo"   # push + Nueva versión en la misma URL
```

**Configuración (`apps-script/proyectos-clasp.json`):** por proyecto, `archivos` (rutas dentro de
`apps-script/`), `scriptId` (Configuración del proyecto o la URL `/projects/<id>/edit` del
editor), `deploymentId` (el `AKfycb...` de la URL `/exec` que usa el sitio, no cambia al
publicar) y `nombresRemotos`: el código de cada backend se pegó desde siempre en el `Código.gs`
por defecto, así que `mantenimiento.gs` del repo es `Código.gs` en Apps Script. Correo conserva
sus 11 nombres. Los congelados/apagados (`conferencia-ia`, `cursos-coeee-2026`, `panel-otde`)
no están a propósito. Los proyectos están ligados a sus Sheets, por eso `clasp list-scripts` no
los muestra (solo lista proyectos sueltos): los IDs se sacaron de script.google.com/home/all.
Los IDs viven en el repo público a propósito: sin una sesión de Google con permiso de edición no
dan acceso, y las URLs `/exec` ya son públicas en el HTML.

**Protecciones (todas abortan sin tocar nada):**
- El proyecto remoto tiene un `.gs`/`.html` que no está en `archivos` → `clasp push` lo borraría.
- `appsscript.json` sin `webapp.access = ANYONE_ANONYMOUS` (`docs/QA-NOTES.md #49`). El manifest
  remoto se sube intacto, nunca se edita desde el repo.
- Un archivo no pasa `node --check`.
- Tras publicar, vuelve a bajar el proyecto y compara byte a byte contra el repo.

**Cosas que siguen igual:** pasos posteriores al redeploy que pide cada backend (p. ej. Formación
Docente: "Instalar recordatorios automáticos" desde el menú de la hoja). Los activadores `onEdit`
instalables corren el código guardado, y `clasp push` sí lo actualiza. Si el código se cambió a
mano en el editor, la vista previa lo muestra como diff: decidir antes de publicar, porque
`--publicar` lo pisa con el repo.

**Requisitos (una vez por máquina):** API de Apps Script activada en
script.google.com/home/usersettings y `npx -y @google/clasp@3.4.1 login` con
otde.nezahualcoyotl@gmail.com (credenciales en `~/.clasprc.json`, fuera del repo).

**Primer uso real (19 oct 2026):** la vista previa de los 9 proyectos encontró 8 idénticos al
repo y Oficios con una línea sin publicar (cargo del Dr. Pacheco: "Computación **y**
Electrónica"); se publicó como versión 10 y la verificación confirmó código idéntico.


## 36. Bitácora: periodos de reporte con fecha de corte (nov 2026)

Planeación pide el reporte mensual en fechas fijas (noviembre el 24 nov; diciembre el 11 dic, que
incluye lo del 25 al 30 nov), así que en `apps-script/bitacora.gs` la columna `Mes` de
`Actividades` es el **periodo de reporte** (mismo formato AAAA-MM), no el mes calendario.

- **Tabla de periodos**: `Config`, columnas E:G (`Periodo | Fecha de corte | Entregado`), creada
  por `bitAsegurarTablaPeriodos_()` desde "Preparar hojas" y llenada por Jorge. La columna A
  sigue siendo Responsables. `bitLeerPeriodos_()` la lee como `{ 'AAAA-MM': {corte, entregado} }`.
- **Rango** (`bitRangoPeriodo_()`): del día siguiente al corte del periodo anterior hasta su
  propio corte; sin corte, el mes completo, y el reporte lo avisa. `bitPeriodoDeFecha_()` dice a
  qué periodo pertenece un día. Funciones puras (solo cadenas AAAA-MM-DD), probables en Node.
- **Backends sin cambios**: todos responden por mes calendario con un registro por item y su
  fecha. `bitConsultarRango_()` pide cada mes que toca el rango y filtra con
  `bitClasificarFecha_()`.
- **Regla 3 (congelar)**: un periodo marcado "Entregado" no se regenera (`bitPedirPeriodo_()` se
  niega). Al generar P se consulta desde el inicio del periodo anterior si ese ya se entregó; lo
  que no estaba traído entra en P con `Nota de periodo` (columna interna, no va al Excel). El
  `ID de envío` usa el periodo **natural** (el de la fecha), por eso no duplica lo traído antes.
  Los resúmenes de Soporte y Correo guardan sus folios por periodo en Script Properties
  (`BIT_FOLIOS_SOP_<P>`, `BIT_FOLIOS_CORREO_<P>`) para distinguir lo tardío. La captura manual
  (`doPost`) con fecha de un periodo entregado cae en el siguiente abierto.
- **Formación Docente** recorta cada curso al periodo (`FD:<idCurso>:<periodo>`), sin Regla 3.
- **Formulario** (`bitacora.html`): `?action=planeacion` manda `periodos` y `periodoDeFecha()`
  replica el cálculo para la vista previa.
- **Correo N.P. 12** (`correo/ConcentradoMensual.gs`): pide su propio corte
  (`CONC_CORTE_AAAA-MM`); debe coincidir con el de la Bitácora.
- **Límites**: solo se revisa el periodo inmediato anterior; los periodos traídos antes del
  20 nov 2026 no tienen lista de folios de Soporte/Correo.

## 37. Concentrados de evidencias con membrete (nov 2026)

Evidencias del reporte mensual de Planeación, sin datos personales: el concentrado de Correo
(N.P. 12, `correo/ConcentradoMensual.gs`, uno por periodo) y los de Formación Docente
(`fdGenerarConcentrados` en `formacion-docente.gs`, **uno por curso**). Los dos siguen el mismo
flujo:

1. Arman una pestaña temporal con cifras, tablas y gráficas (respaldo y fuente de las gráficas);
   se borra en cuanto el archivo queda en Drive, en los dos sistemas desde el 24 nov 2026. El corte del periodo se pide en el menú y se guarda en Script Properties
   (`CONC_CORTE_*`, `FDC_CORTE_*`); debe coincidir con el de la Bitácora (§36).
2. Con los mismos datos arman un `spec` (`concSpec_`, `fdcSpec_`) y llaman a
   `mbtGenerarPdf_(spec, carpeta)`: copia la plantilla de Google Docs (`MBT_PLANTILLA_ID`), limpia
   el cuerpo, lo llena (bloques `seccion`, `pares`, `cifras`, `dosTablas`, `graficas`, `tabla`),
   agrega las firmas `MBT_FIRMAS` (VALIDÓ jefe de la OTDE, Vo. Bo. Encargada del Despacho) y
   guarda **solo el Google Doc** en la carpeta de evidencias (decisión de Jorge, 24 nov 2026: de
   ahí se imprime o se descarga en PDF, y se corrige a mano si hace falta). La propiedad `pdf` del
   resultado se quedó con ese nombre, pero ahora es el Doc. Desde el 24 nov 2026 ninguno de los
   dos concentrados lleva la tabla de detalle por folio; el bloque `tabla` sigue disponible.
   Todo texto pasa por `mbtTxt_()`: Docs no acepta párrafos ni celdas vacías (`docs/QA-NOTES.md #61`). Carta vertical, ancho útil 504 pt (las imágenes
   se miden en px, las columnas en pt).
3. Si no hay plantilla o algo falla, se exporta la pestaña a PDF como antes y el diálogo avisa
   "Salió SIN membrete". Nunca se queda sin evidencia.

- **Un archivo, dos proyectos:** `apps-script/membrete/Membrete.gs` está en la lista `archivos`
  de `correo` y `formacion-docente` en `proyectos-clasp.json`; `desplegar.sh` lo sube con su
  nombre (`Membrete.gs`). Un cambio de formato se publica en **los dos** proyectos.
- **Plantilla:** `mbtCrearPlantilla` la arma con `DocumentApp` (encabezado: logos, `MBT_LEYENDA`,
  `MBT_DEPENDENCIA`; pie: greca y `MBT_DIRECCION`) a partir de tres PNG en Drive con nombre fijo
  (`MBT_IMAGENES`). Las imágenes **no van en el repo** (logos del Gobierno, repo público); viven
  en `docs/insumos/Oficios/membrete-2026/` (ignorada por git). La marca de agua (colibrí) se pone
  a mano en Docs: `DocumentApp` no puede crear marcas de agua ni imágenes detrás del texto. El otro
  proyecto guarda la misma liga con `mbtConfigurarPlantilla`. Cada año: cambiar `MBT_LEYENDA` y
  rehacer o editar la plantilla.
- **Permisos:** `UrlFetchApp` (exportar la pestaña) y `DocumentApp` son servicios nuevos en esos
  proyectos: se autorizan desde el editor, no desde el menú (`docs/QA-NOTES.md #56`).
- **Firmas partidas:** si la tabla de firmas cae al final de una hoja, Docs la parte (pasó con
  `ACF-2627-002` el 24 nov 2026). Por ahora se corrige a mano en el Doc con un salto de página.
  Arreglo de fondo en `docs/ROADMAP.md` ítem 43.
- **Fuera del reporte:** `FD_CATEGORIAS_FUERA_DEL_REPORTE` (Webinar, Seminario, Conferencia) no
  lleva concentrado y `?action=cursosMes` lo manda con `vaAlReporte: false`; la Bitácora lo
  importa con `Va al reporte = No`.

## 38. Bitácora: revisar qué falta del periodo (nov 2026)

Cada fuente de la Bitácora deja fuera del reporte, sin aviso, lo que no cumple su filtro. El menú
"Revisar qué falta del periodo" (`bitRevisarPeriodo()` en `apps-script/bitacora.gs`) lo junta en la
pestaña `Revisión AAAA-MM` antes de entregar. **Solo lee**: no escribe en las fuentes ni en
`Actividades`; se corrige en cada sistema y se repite.

- **Consultas en paralelo**: `bitConsultarEnParalelo_()` arma todos los GET (con `PANEL_TOKEN`) y
  los manda con `UrlFetchApp.fetchAll`; si `fetchAll` truena completo, repite uno por uno. Cada
  clave junta los items de sus meses; un error marca solo esa sección (en rojo) y las demás se
  revisan. Los pedidos de varios meses del mismo endpoint se deduplican por folio.
- **Fuentes y cruces** (todos endpoints que ya existían, salvo Oficios):

  | Sección | Endpoints | Qué marca |
  |---|---|---|
  | Mantenimiento | `agendaVisitas` + `reportesMes` | Visita programada (hasta hoy) sin reporte de visita en el periodo |
  | Asesorías | `agendaVisitas` + `asesoriasMes` | Programada sin "Resuelto"; resuelta sin Fecha de realización o Asistentes |
  | Soporte | `pendientes` + `soporteMes` | Sin resolver; resuelta sin Fecha de atención |
  | Correo | `pendientes` | Sigue en "Solicitud recibida" |
  | Formación Docente | `cursosMes` | Sin `NP_planeacion` o con un N.P. que no existe (omite los `vaAlReporte: false`) |
  | Oficios | `comisionesPeriodo` (oficios.gs) | Comisión (hasta hoy) sin actividad ese día, o con actividad solo en otras escuelas |
  | Bitácora | hoja `Actividades` | Filas del periodo que van al reporte con campos vacíos |

- **Comisiones**: se agrupan por fecha + CCT + lugar. `bitActividadesPorDia_()` marca los días con
  actividad (filas de `Actividades` que van al reporte, recorriendo Fecha inicio → Fecha fin, más
  los reportes de Mantenimiento y las asesorías resueltas aunque aún no se hayan traído). Si la
  comisión tiene CCT, cuenta solo una actividad en ese CCT. Se omiten las marcadas
  `Solo justificar inasistencia` en la columna `Para qué es la comisión` de `Numeros`
  (pregunta obligatoria en `oficios.html` desde el 27 nov 2026; el `.gs` no la exige para no
  romper una página vieja en caché).
- **Fechas**: lo programado después de hoy no cuenta como faltante. Sin fecha de corte en
  `Config`, se revisa el mes completo y se avisa (ventana y pestaña).
- **Presupuesto de tiempo en "Generar reporte del mes"**: `BIT_PRESUPUESTO_IMPORTAR_MS` (4 min);
  las fuentes que no se alcanzan se saltan con aviso y el reporte sale con lo que ya hay.
- **Conexión con Oficios**: Script Property `OF_URL` (menú "Configurar conexión con Oficios").

## 39. Cierre automático de Mantenimiento y Asesorías (nov 2026)

Antes las dos solicitudes se cerraban a mano: alguien cambiaba `Estatus` a Resuelto y el
`onEdit` de cierre mandaba el correo. Si se olvidaba, la solicitud se quedaba "En atención"
con la visita ya hecha y la revisión de la Bitácora la marcaba. Ahora cada una se cierra con
la evidencia que ya llega sola.

- **Mantenimiento: con el reporte de visita.** En `manDoPostReporteVisita_()`, si
  `¿Requiere segunda visita?` = No y la solicitud no está Resuelta ni Rechazada
  (`manSePuedeCerrarConReporte_()`), se marca Resuelto. El aviso va en el mismo correo del
  reporte (`manEnviarReporteVisita_(…, cierraSola)`), con Zona/Sector en copia por
  `manFiltrarContactosPorTipo`: un solo correo, no dos. Para lo reportado antes de esto, el
  menú `manCerrarConReporte()` usa el último reporte de cada folio y manda el correo de cierre
  normal.
- **Asesorías: con los tickets de salida.** Solo `Banco de Materiales y Chuka` (Excel no usa
  ticket). `aseCerrarConTickets_()` (menú y activador diario, 20:00) pide a
  `ticket-asesoria.gs` `?action=ticketsPorCct&desde&hasta` (conteos por CCT y sesión, con
  `PANEL_TOKEN`, sin datos personales) y cierra las que ya pasaron su `Fecha programada de
  visita` y tienen tickets de su CCT para ese día: `Fecha de realización`, `Asistentes` (=
  tickets, solo si estaba vacío) y Resuelto. Asistentes es una cota inferior: Telegram a Nancy
  para corregirlo con la lista.
- **Escribir el Estatus desde el script no dispara `onEdit`.** Por eso cada cierre automático
  manda su propio correo y pone `Notificación de cierre enviada` = Sí; así, si después alguien
  edita la fila, el `onEdit` no repite el aviso. El "Sí" solo se pone si el correo salió: las
  funciones de aviso regresan `true`/`false` (sin correo del solicitante = `true`), y quien llama
  marca solo con `true`.
- **Aviso emergente cuando un correo no sale** (2 dic 2026, Asesorías, Mantenimiento, Soporte y
  Correo): cada `onEdit` junta los folios que fallaron y al final muestra un solo
  `toast(…, 'OTDE · No salió el correo', -1)` con cómo reintentar (`xxxAvisarCorreoNoEnviado_()`;
  en Correo, `correoAnotarNoEnviado_()` + `correoAvisarNoEnviados_()` con una global `var` que
  `onEditWebform` reinicia). Para reintentar un cierre: borrar la celda de Estatus y volver a
  elegir el valor. Los activadores por horario no tienen hoja abierta: ahí el aviso es Telegram.
- **La fecha programada puede venir como texto** (`docs/QA-NOTES.md #64`): los dos backends la
  leen con `manFechaProgramadaComoDate_()` / `aseFechaProgramadaComoDate_()`, nunca solo con
  `instanceof Date`.
- **Asesorías: dos folios abiertos del mismo CCT y día no se cierran solos**: los tickets no
  dicen de cuál son; se listan para que Nancy los cierre a mano.
- **Contrato entre proyectos**: Asesorías es cliente de Ticket como ya lo era de Mantenimiento
  (`aseVerificarMantenimiento_()`): `UrlFetchApp` + `PANEL_TOKEN` compartido, sin servicios
  nuevos. Un `PANEL_TOKEN` nuevo (ROADMAP 36) también va en el proyecto del Ticket.
- Prueba en Node: `.claude/skills/probar-gs/ejemplos/cierres-27nov.js`,
  `fechas-asesorias-2dic.js`, `avisos-si-2dic.js` y `avisos-hoja-2dic.js`.
