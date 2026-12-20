# Roadmap de Mejoras — SEPRN Sitio Web

Documento generado a partir de la auditoría UX/UI completa del 26 de mayo de 2026.
Objetivo: elevar el sitio de un nivel **5/10** (funcional-institucional 2019) a un **8.5/10** (producto digital premium institucional) sin cambiar el stack tecnológico (HTML/CSS/JS puro).

**Este documento es solo para lo pendiente/futuro** (consolidación del 5 ago 2026) — el
historial de qué ya se completó y cuándo vive en `docs/BITACORA.md`. Las secciones de FASE 1 y
FASE 2 de abajo se conservan como referencia técnica de patrones de implementación ya en uso
(la mayoría de sus ítems ya están hechos, marcados `✅`), no como trabajo pendiente.

---

## Estado actual — Scores de auditoría

| Dimensión | Score original (may 2026) | Post Fase 1 (jun 2026) | Post rediseño (16 jun 2026) | Post páginas internas (24 jun 2026) | Post bug-fixes (24 jun 2026) | Post smoke test (10 ago 2026) | Objetivo |
|-----------|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| UI | 5/10 | 6/10 | **8.5/10** | **8.5/10** | **9/10** | **9/10** | 8/10 ✅ |
| UX | 5/10 | 6.5/10 | **8/10** | **8.5/10** | **8.5/10** | **8.5/10** | 8/10 ✅ |
| Branding | 3/10 | 3.5/10 | **7.5/10** | **8/10** | **8/10** | **8.5/10** (tras logomark) | 7/10 ✅ |
| Profesionalismo | 5/10 | 6/10 | **8/10** | **8.5/10** | **9/10** | **9/10** (tras fix de banner) | 9/10 ✅ |
| Claridad | 6/10 | 6/10 | **7.5/10** | **8/10** | **8/10** | **8/10** | 9/10 |
| Conversión / Retención | 3/10 | 3/10 | **5/10** | **5/10** | **5/10** | **5/10** | 7/10 |
| Diseño móvil | 4/10 | 6/10 | **7.5/10** | **7.5/10** | **7.5/10** | **8/10** | 8/10 ✅ |
| Performance percibida | 6/10 | 7/10 | **8/10** | **8/10** | **8/10** | **7.5/10** | 8/10 |
| Accesibilidad | 3/10 | 6/10 | **7/10** | **7.5/10** | **8/10** | **8/10** | 8/10 ✅ |

**Promedio 10 ago 2026: ~7.9/10.** Detalle completo del smoke test que produjo esta columna
(qué se probó en vivo, qué se descartó como falso positivo, y por qué Performance percibida
bajó medio punto) en `docs/BITACORA.md`. Meta de 9.5/10 en todas las dimensiones planteada por
Jorge el 10 ago 2026: realista en UI/UX/Diseño móvil/Performance con solo código; Branding y
Conversión/Retención necesitan un logomark real y decisiones de producto respectivamente antes
de poder cruzar 9 — ver "Pendientes vigentes" abajo.

---


## FASE 1 — Quick Wins *(referencia histórica)*
**Objetivo:** Corregir lo que está roto sin tocar la estructura visual. Todo debería quedar en un sprint de 1–2 horas de trabajo.

### 1.1 Bug crítico: nav activo en 14 páginas
**Problema:** `class="active"` en el link del nav correspondiente falta en `index.html`, `cte.html`, `nosotros.html`, y todas las páginas de área.
**Archivos:** Los 16 HTML.
**Tarea:** Agregar `class="active"` al `<a>` correcto en cada página.
**Resultado:** El usuario sabe dónde está en todo momento.

### 1.2 Bug crítico: layout roto de cobertura en mobile
**Problema:** La sección "Nuestra Cobertura" en `index.html` usa `grid-template-columns: 1fr 1fr` sin media query. En móvil, el mapa SVG se comprime a ~150px (inutilizable) y la lista de 18 municipios en 2 columnas queda ilegible.
**Archivo:** `index.html` (inline styles del bloque cobertura, líneas ~110–265).
**Tarea:**
- Añadir `@media (max-width: 768px)` que cambie el grid a `grid-template-columns: 1fr` (columna única, mapa arriba).
- En mobile, ocultar el mapa SVG o reemplazarlo por un placeholder con texto informativo.
- El grid de municipios (`grid-template-columns: 1fr 1fr`) también necesita colapsar a 1 columna en < 480px.

### 1.3 Performance: Google Fonts bloqueante
**Problema:** `@import url(...)` en `styles.css` bloquea el render del CSS hasta que la fuente descarga (~300–600ms en móvil 3G).
**Archivo:** `styles.css` línea 1 + `<head>` de todos los HTML.
**Tarea:**
1. Eliminar el `@import` de `styles.css`.
2. Agregar en el `<head>` de todos los HTML (antes de `styles.css`):
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700&display=swap">
```

### 1.4 Accesibilidad: contraste del subtítulo hero
**Problema:** `color: #977e5b` sobre fondo blanco = ratio 3.5:1 (mínimo WCAG AA: 4.5:1). Ilegible para usuarios con baja visión.
**Archivo:** `styles.css`
**Tarea:** Cambiar `.hero p { color: #977e5b }` → `color: #6b5a44` (ratio ~4.8:1, pasa AA).

### 1.5 Accesibilidad: accordion como `<button>` con `aria-expanded`
**Problema:** Los headers del acordeón CTE son `<div onclick>`. No son semánticamente interactivos ni accesibles para screen readers.
**Archivo:** `cte.html`
**Tarea:**
- Cambiar `<div class="sesion-header" onclick="toggleSesion(this)">` → `<button class="sesion-header" onclick="toggleSesion(this)" aria-expanded="true/false">`.
- Actualizar CSS: resetear estilos de `<button>` (`background: none; border: none; width: 100%; text-align: left; cursor: pointer; font: inherit`).
- Actualizar `toggleSesion()` para que sincronice `aria-expanded`.

### 1.6 Accesibilidad: `aria-current` en nav
**Archivo:** Todos los HTML.
**Tarea:** Al mismo tiempo que se agrega `class="active"`, agregar `aria-current="page"` al mismo `<a>`.

### 1.7 UX mobile: touch targets insuficientes
**Problema:** Los links del menú mobile tienen `padding: 12px 4px`. El padding lateral de `4px` produce un área táctil de ~165px de ancho pero solo visualmente — el área de clic real puede ser menor. Además, 44px de altura mínima recomendada por Apple/Google.
**Archivo:** `styles.css`
**Tarea:** En el bloque `@media (max-width: 768px)`, cambiar `nav ul li a { padding: 12px 4px }` → `padding: 14px 12px`.

### 1.8 Branding: favicon
**Problema:** Sin favicon. Todas las pestañas muestran el icono genérico del navegador.
**Archivo:** Todos los HTML + crear `favicon.svg`.
**Tarea:**
- Crear `favicon.svg` minimalista (las letras "SP" estilizadas o un escudo simplificado en guinda `#56212f`).
- Agregar `<link rel="icon" href="favicon.svg" type="image/svg+xml">` en el `<head>` de todos los HTML.

### 1.9 Reemplazar `▼ ▶` por chevrons SVG
**Problema:** Los toggles del acordeón CTE usan caracteres Unicode crudos. Se ven como 1999 y no tienen animación fluida.
**Archivo:** `cte.html` + CSS del acordeón.
**Tarea:**
- Reemplazar el `<div class="sesion-toggle">▼</div>` por un SVG inline de chevron.
- CSS: `transform: rotate(0deg)` en reposo, `rotate(180deg)` en `.active` con `transition: transform 0.3s`.
- Eliminar el JS que cambia el texto del toggle a `▶`/`▼`.

```html
<!-- Reemplazar -->
<div class="sesion-toggle">▼</div>

<!-- Con -->
<div class="sesion-toggle">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"/>
    </svg>
</div>
```

```css
.sesion-toggle {
    transition: transform 0.3s ease;
    display: flex;
    align-items: center;
}
.sesion-accordion.active .sesion-toggle {
    transform: rotate(180deg);
}
```

---

## FASE 2 — Elevación visual
**Objetivo:** Elevar la calidad percibida. Modernizar los componentes que más dañan la percepción premium.

Items 2.2, 2.3 y 2.4 completados en sesiones anteriores. Items 2.5 pendiente; 2.1, 2.6, 2.7 completados el 24 jun 2026.

### ~~2.1 Rediseñar las tarjetas de áreas del index~~ ✅
Íconos SVG y badge Subjefatura/Oficina agregados a las 7 tarjetas. Fondo de la sección cambiado a `var(--off-white)` para que las tarjetas blancas destaquen. Descripciones mejoradas.

### ~~2.2 Eliminar gradientes en CTE~~ ✅
**Problema:** `linear-gradient(135deg, #56212f 0%, #9F2241 100%)` en los headers del acordeón. Los dos colores son tan similares que el gradiente se ve plano y sucio. Estética 2015.
**Archivo:** `cte.html` (bloque `<style>`)
**Tarea:**
- Cambiar a `background: #56212f` (color sólido).
- Agregar `border-left: 4px solid #9F2241` al header para dar el acento visual sin el gradiente.
- Hover: `background: #6d2a3d`.

### ~~2.3 Arreglar la animación del acordeón CTE~~ ✅
**Problema:** `max-height: 0 → 2500px` con `ease-out` produce una animación no lineal percibida: el contenido aparece bruscamente y luego la transición se "extiende" en el vacío.
**Archivo:** `cte.html`
**Tarea — Reemplazar con la técnica `grid-template-rows`:**
```css
/* Reemplazar */
.sesion-content {
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.4s ease-out;
    padding: 0 35px;
}
.sesion-accordion.active .sesion-content {
    max-height: 2500px;
    padding: 35px;
}

/* Con */
.sesion-content-wrapper {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.35s ease;
}
.sesion-accordion.active .sesion-content-wrapper {
    grid-template-rows: 1fr;
}
.sesion-content {
    overflow: hidden;
    padding: 0 35px;
}
.sesion-accordion.active .sesion-content {
    padding: 35px;
}
```
> Nota: Requiere envolver `.sesion-content` en un `<div class="sesion-content-wrapper">` en el HTML.

### ~~2.4 Agregar CTAs al hero del index~~ ✅
**Problema:** El hero termina sin ninguna acción. El usuario no tiene dirección.
**Archivo:** `index.html`
**Tarea:** Agregar después del `<p>` del hero:
```html
<div class="hero-ctas">
    <a href="cte.html" class="btn-primary">Ver materiales CTE</a>
    <a href="areas.html" class="btn-secondary">Conocer áreas</a>
</div>
```
**Estilos en `styles.css`:**
```css
.hero-ctas {
    display: flex;
    gap: 16px;
    justify-content: center;
    margin-top: 40px;
    flex-wrap: wrap;
}
.btn-primary {
    display: inline-flex;
    align-items: center;
    padding: 14px 28px;
    background: #56212f;
    color: white;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 600;
    text-decoration: none;
    transition: background 0.2s, transform 0.2s;
}
.btn-primary:hover {
    background: #9F2241;
    transform: translateY(-2px);
}
.btn-secondary {
    display: inline-flex;
    align-items: center;
    padding: 14px 28px;
    background: transparent;
    color: #56212f;
    border: 2px solid #d6d1ca;
    border-radius: 10px;
    font-size: 15px;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 0.2s, transform 0.2s;
}
.btn-secondary:hover {
    border-color: #9F2241;
    transform: translateY(-2px);
}
```

### 2.5 Señales de legitimidad institucional *(parcialmente hecho)*
**Problema:** No hay ninguna señal de que este sea el sitio oficial. Sin escudo, sin referencia a SEIEM/SEEMx, sin código de la subdirección.
**Archivos:** Footer en todos los HTML.
**Estado:** El footer ya incluye "Órgano desconcentrado de SEIEM · Gobierno del Estado de México". Pendiente: agregar escudo/logo de SEIEM si se tiene el archivo oficial, y reforzar la mención de forma más visible.

### ~~2.6 Romper la monotonía visual en nosotros.html~~ ✅
7 bandas de color completo alternantes (off-white, blanco, midnight, off-white, arena, blanco, guinda). Section-headers con eyebrows por sección. Tarjetas de valores y equipo adaptadas a fondo oscuro.

### ~~2.7 CSS Custom Properties (Design Tokens — parcial)~~ ✅
`--midnight` y `--off-white` agregados a `:root`. Todos los `#0C1A2E` y `#F9F8F5` hardcodeados en `styles.css` migrados a variables.


---

## FASE 3 — Premium / Identidad
**Objetivo:** Convertir el sitio en un producto institucional de referencia. Requiere decisiones de diseño y activos gráficos.

### 3.1 Logomark SEPRN
**Problema:** "SEPRN" en Montserrat 22px no es un logo. Sin símbolo, sin identidad visual propia.
**Entregable requerido:** Un archivo `logo.svg` con:
- Símbolo/ícono (escudo simplificado, libro, o glifo geométrico en guinda).
- Wordmark "SEPRN" en Montserrat 600.
- Versión horizontal (nav) y cuadrada (favicon, redes).
**Dónde usar:** Header nav, footer, favicon, meta og:image.

### 3.2 Rediseño del hero
**Problema:** Hero puramente textual. Sin ancla visual. Sin composición.
**Dirección de diseño:**
```
[Logo grande / símbolo SEPRN]
[Headline principal 56px]
[Subtítulo 18px]
[CTA primario] [CTA secundario]
[Badge de confianza: "121,332 alumnos | 18 municipios | 13 sectores"]
```
Alternativa con split layout:
- Columna izquierda: texto + CTAs.
- Columna derecha: mapa SVG estilizado o datos estadísticos visuales.

### ~~3.3 Mapa SVG responsive con touch~~ ✅
`touchstart` con `{ passive: false }` + tooltip centrado fijo al tocar (`top: 8px; left: 50%; transform: translateX(-50%)`). Auto-cierre a los 2.8s. Implementado en `index.html`.

### ~~3.4 Barra de "Última actualización CTE"~~ ✅
**Objetivo:** Retención. Los usuarios frecuentes (docentes, directores) vuelven al sitio principalmente para materiales CTE.
**Tarea:** Agregar en `index.html`, debajo del nav, una barra de notificación:
```html
<div class="update-banner">
    <span>Nuevo</span>
    Octava Sesión Ordinaria 2025-2026 disponible
    <a href="cte.html">Ver materiales →</a>
</div>
```
Esta barra debe actualizarse manualmente cada vez que se agrega una sesión. **Texto actual a usar:** "Octava Sesión Ordinaria 2025-2026".

### ~~3.5 Footer multi-columna~~ ✅
3 columnas (SEPRN/contacto, Sitio, Áreas) + barra inferior con redes y copyright. Aplicado en las 13 páginas del sitio mediante script Python.

### 3.6 Página 404 personalizada
**Problema:** Si un usuario llega a una URL inválida en GitHub Pages, ve la página 404 genérica de GitHub.
**Tarea:** Crear `404.html` con el mismo diseño del sitio, mensaje amigable y CTA hacia el inicio.

### 3.7 Rediseño de `nosotros.html` con variedad visual
**Ver detalle en Fase 2.6.** Esta es la versión avanzada con el bloque de valores en fondo oscuro, las estadísticas como tarjetas destacadas, y el equipo en grid con avatars con iniciales.

### 3.8 Animaciones de entrada mejoradas
**Problema:** El `IntersectionObserver` artesanal en `nosotros.html` crea N observadores independientes para cada grupo de elementos. Además, `opacity: 0; transform: translateY(30px)` en el HTML causa FOIC (flash of invisible content) si JS tarda.
**Tarea:**
- Consolidar en 1 solo `IntersectionObserver` con atributo `data-animate`.
- Usar `animation-delay` escalonado por CSS, no por `setTimeout`.
- Fallback: los elementos deben ser visibles si JS no carga (no `opacity: 0` en el CSS estático, sino añadido via JS).

---

## Priorización visual (matriz impacto / esfuerzo)

```
ALTO IMPACTO / BAJO ESFUERZO          ALTO IMPACTO / ALTO ESFUERZO
─────────────────────────────         ──────────────────────────────
✓ Nav active states (14 páginas)      → Logomark SEPRN
✓ Contraste hero subtitle             → Hero split layout con visual
✓ Cobertura mobile fix                → Mapa responsive con touch
✓ Google Fonts → <link>               → Rediseño nosotros.html
✓ Favicon SVG                         → Footer multi-columna
✓ Chevrons SVG en accordion
✓ Touch targets mobile nav
✓ CTAs en hero
✓ Tokens CSS (:root variables)
✓ Gradientes CTE → sólido
✓ Señales de legitimidad
✓ Animación accordion (grid-rows)

BAJO IMPACTO / BAJO ESFUERZO         BAJO IMPACTO / ALTO ESFUERZO
─────────────────────────────         ──────────────────────────────
→ aria-current en nav                 → Precisión geográfica del mapa SVG
→ button semántico en accordion       → Dark mode
→ Variación fondos nosotros.html      → Personalización por audiencia
→ Update banner CTE                   → Sistema de animaciones GSAP
→ 404.html
```

---

## Deuda técnica documentada

| # | Problema | Archivo(s) | Severidad |
|---|----------|-----------|-----------|
| ~~1~~ | ~~Estilos inline masivos en `index.html` (sección cobertura)~~ — resuelto 19 oct 2026: los 67 `style=""` pasaron a clases en el `<style>` de la página (`.cobertura-*`, `.mapa-*`, `.municipio-*`); capturas antes/después idénticas a 1280, 768 y 375 px | `index.html` | ✅ |
| 2 | Estilos de página en `<style>` bloques locales vs `styles.css` — **aceptado**: es la regla 2 de `CLAUDE.md` (global → `styles.css`, de página → `<style>` inline) | Múltiples | Aceptado |
| 3 | Footer duplicado en 24 archivos — **aceptado** (19 oct 2026): sin build step, la única forma de compartirlo es inyectarlo por JS, lo que lo rompe sin JS, para buscadores y en las herramientas que funcionan sin internet. Regla 3 de `CLAUDE.md` | Todos | Aceptado |
| 4 | Nav duplicado en 24 archivos — **aceptado**, mismo motivo que la fila 3 | Todos | Aceptado |
| 5 | `script.js` tiene solo la lógica de hamburger; JS de páginas sigue inline — **aceptado**: misma convención que la fila 2 | Múltiples | Aceptado |
| 6 | Archivos PDF con acentos en el nombre (19 al 19 oct 2026) — **aceptado**: la regla 6 de `CLAUDE.md` los pide así (href con `%C3%B3`) y GitHub Pages los sirve bien | `pdfs/cte/` | Aceptado |
| ~~7~~ | ~~Sección cobertura sin breakpoint mobile~~ — ya resuelto (Fase 1, ítem 1.2): `@media` 768 y 480 px en el `<style>` de `index.html`; tachado el 19 oct 2026 | `index.html` | ✅ |
| ~~8~~ | ~~`<div onclick>` en acordeones~~ — ya resuelto (Fase 1, ítem 1.5): los 16 encabezados son `<button type="button" aria-expanded>`; tachado el 19 oct 2026 | `cte.html` | ✅ |
| ~~9~~ | ~~Sin `aria-current` en ninguna página~~ — resuelto Fase 1, ver `docs/ARCHITECTURE.md` (P6, `fd707cf`) | Todos | ✅ |
| ~~10~~ | ~~Sin favicon en ninguna página~~ — resuelto Fase 1, ver `docs/ARCHITECTURE.md` (P8, `fd707cf`) | Todos | ✅ |

---

## Notas para la próxima sesión

Al iniciar la siguiente sesión de trabajo, ejecutar primero:

```bash
git log --oneline -5
git status
# Verificar: https://educaneza.github.io/seprn-sitio/
```

**Pendientes vigentes** (la lista fechada "al 6 jul 2026" que vivía aquí ya se resolvió o se
movió — ver `docs/BITACORA.md` para el historial; esto es solo lo que sigue abierto):

1. **Recrear páginas eliminadas** cuando haya contenido validado con la Dra. Avelina Galindo Celix: `gestion-escolar.html`, `investigacion-educativa.html`, `programas-educativos.html`, `servicio-profesional.html`.
2. ~~**Logomark SEPRN (3.1)**~~ — resuelto 10 ago 2026, con matices. Antes de construir nada se
   revisó la *Guía para la Elaboración de Materiales Gráficos en Redes Sociales* del Gobierno
   del Estado de México (`Guía de Contenidos Digitales.pdf` en la raíz del repo): el Escudo de
   Armas es único y oficial, dentro de una "pleca de logos" fija — ninguna dependencia interna
   inventa su propio escudo, así que las direcciones con escudo propio quedaron descartadas. En
   cambio, el manual sí contempla un "logo de organismo interno" simple, que es justo lo que ya
   era el favicon (`favicon.svg`, iniciales "NE"/"ZA" de Nezahualcóyotl). Se mantuvo esa idea
   intacta y solo se corrigió que estaba en Georgia (serif) mientras el wordmark "SEPRN" del nav
   está en Montserrat — mismatch que se notaba justo donde ambos conviven. Ahora el mismo ícono
   (Montserrat, mismos colores guinda/arena ya alineados con la paleta oficial del manual) se
   agregó en el nav y el footer (con colorway invertido en el footer, porque el original
   desaparecería sobre el fondo guinda) de las 13 páginas que comparten `styles.css`
   (`asistencia.html`, `charla-ia.html`, `formacion-docente.html` e
   `instructivo-formacion-docente.html` quedaron fuera a propósito — tienen su propio sistema de
   diseño o un header distinto). Nuevo archivo `logo.svg` en la raíz con el lockup horizontal
   completo (ícono + wordmark) como asset de referencia. **Pendiente real que sí sigue abierto**:
   el hallazgo de que las 3 tipografías oficiales del manual son Gotham/BW Modelica/Corporative
   Sans Alt — ninguna es Montserrat, y BW Modelica no debe usarse con palabras con "ñ" ni
   Corporative con palabras con "z" (ambas letras están en "Nezahualcóyotl") — se dejó fuera a
   propósito, es una decisión más grande que toca tipografía de todo el sitio, no solo el logo.
   Tampoco se confirmó si la página necesita mostrar el Escudo de Armas/logo Gobierno del Estado
   de México reales en algún lugar (hoy el footer solo los menciona en texto) — el documento
   revisado es de redes sociales, no el manual de identidad gráfica completo.
   **Cerrado el 19 oct 2026 (decisión de Jorge): se descartan las dos cosas.** El sitio se queda
   en Montserrat (las 3 tipografías de la guía son de pago y 2 no sirven para "Nezahualcóyotl") y
   no se agrega el Escudo ni la pleca de logos del Gobierno del Estado de México.
3. ~~**Barra CTE desactualizada**~~ — resuelto 10 ago 2026: `.update-banner` de `index.html`
   ahora dice "Fase Intensiva 2026-2027 ya disponible" (antes decía "Octava Sesión Ordinaria
   2025-2026 ya disponible", el ciclo cerrado).
4. ~~**Fase Intensiva 2026-2027 sin video**~~ — resuelto 21 sep 2026: se publicó el Opening de
   Fase Intensiva (`bXq_TtMf_pc`) y, junto con él, el Opening y los 5 materiales de la nueva
   Primera Sesión Ordinaria 2026-2027 (`vhuipmEOEuY`), que pasó a ser el acordeón activo/NUEVO
   del ciclo. Ver `docs/BITACORA.md` y `CLAUDE.md` (tabla de sesiones CTE).
5. ~~**Mensaje de error duplicado en CCT no encontrada**~~ — resuelto 10 ago 2026: en los 6
   formularios que comparten el patrón (`otde.html`: Mantenimiento, Asesorías, Soporte, y los 4
   sub-formularios de Correo vía `crearCctAutocomplete()`; y `formacion-docente.html`), el
   `change` handler que activa el fallback manual ahora también limpia `error`/`visible` del
   campo y mensaje de CCT — ya no quedan el aviso ámbar y el error rojo mostrados a la vez.
   Verificado en vivo reproduciendo el repro original (submit vacío → CCT inexistente).
6. ~~**Catálogo de Formación Docente sin feedback de espera larga**~~ — resuelto 10 ago 2026:
   `cargarCatalogo()` en `formacion-docente.html` ahora tiene un segundo aviso a los 10s
   ("Esto está tardando más de lo usual — seguimos esperando la respuesta del servidor"),
   además del ya existente a los 3s. El texto del loader también se resetea al reintentar
   (antes podía quedarse en el mensaje de "tardando más de lo usual" de un intento previo).
   Verificado simulando una respuesta lenta de Apps Script (12s) en el navegador: el mensaje
   escala correctamente y el loader se limpia sin quedar en un estado inconsistente cuando la
   respuesta por fin llega.
7. ~~**Migrar los 4 trámites de `otde.html` a páginas propias**~~ (destino decidido 10 ago 2026)
   — **resuelto el 27 ago 2026, las 4 en una sola sesión**: ~~`mantenimiento.html`~~,
   ~~`asesorias.html`~~, ~~`soporte.html`~~, ~~`correo.html`~~, mismo precedente que
   `formacion-docente.html`/`asistencia.html` — no como tabs dentro de `oficina-virtual.html`,
   para no trasladar el problema de "archivo gigante" de un archivo a otro. Orden de migración:
   Asesorías primero (piloto de bajo riesgo, sin los 4 sub-formularios de Correo ni el checklist
   de Mantenimiento), luego Mantenimiento, Soporte y Correo al final (el más grande y complejo,
   con 4 sub-formularios anidados) — cada una repitiendo el patrón ya piloteado, sin sorpresas
   nuevas desde la segunda en adelante. `otde.html` pasó de 4,186 a 598 líneas, quedó con 3 tabs
   informativas (Licencias Office, Chuka, Recursos), sin ningún formulario, y dejó de cargar
   `js/cct-db.js`/`js/tramites-shared.js` (ya no los usa). Helpers realmente compartidos
   extraídos a `js/tramites-shared.js` (`toTitleCase`, `fetchJsonConTimeout`,
   `otdePoblarFuncion`, y los renombrados `leerArchivoBase64`/`TAMANO_MAX_ARCHIVO_BYTES` — se
   encontró que Asesorías ya dependía de código de Mantenimiento sin documentar), CSS de
   formularios/contenido institucional movido a `styles.css` en 2 rondas (formularios con
   Asesorías; `.highlight-box`/`.benefit-list`/`.featured-box`/`.download-button` con
   Mantenimiento), la referencia cruzada Soporte↔Licencias Office (antes same-page vía
   `showServicio()`) convertida a links reales, y código muerto eliminado al migrar Correo
   (`toggleForm()`, sin ninguna llamada en todo el sitio). Detalle completo de la decisión
   original en `docs/BITACORA.md`, checkpoint 10 ago 2026 (noche, cont.); detalle de las 4
   migraciones en `docs/ARCHITECTURE.md §21`.
   **Pendiente real que queda** (no de esta migración, un "de paso" que se anotó pero no se hizo
   para no ampliar el alcance): Licencias Office (hoy 100% estático, sin backend ni folio)
   podría entrar a la grid de `oficina-virtual.html` como card tipo "Recurso", no "Trámite" —
   sin el buscador de seguimiento.
8. ~~**Coordinación de fecha de visita en Mantenimiento/Asesorías**~~ (planteado 11 ago 2026,
   diseño confirmado y ampliado 24 ago 2026) — **resuelto y desplegado 25 ago 2026**: hasta
   ahora, tras "Validado", OTDE coordinaba la fecha de atención con Sector (que coordinaba con
   Zona, que coordinaba con la escuela) totalmente fuera del sistema. El sistema viejo v8.5 ya
   resolvía un problema parecido con su hoja "Despacho" (acuse de recibo + notificar fecha
   programada al sector), pero corre sobre su propio Sheet, desconectado del webform nuevo — se
   replicó ese mismo propósito directamente en `mantenimiento.gs`/`asesorias.gs`, sin tocar
   v8.5 ni duplicar captura: columnas nuevas "Fecha programada de visita"/"Notificación de fecha
   programada enviada" al final de cada hoja `Solicitudes` (auto-heal existente las completa
   solas), trigger `onEdit` instalable nuevo (`manOnEditProgramacion`/`aseOnEditProgramacion`,
   independiente del de cierre) que notifica al solicitante+Zona/Sector al capturar la fecha, y
   el campo `fechaProgramada` expuesto en `?action=consulta`/`?action=pendientes`. Desplegado por
   Jorge en ambos proyectos de Apps Script real y verificado en vivo: columnas visibles en el
   Sheet, trigger registrado en "Activadores", correo de prueba disparado una sola vez al
   capturar la fecha (no al editar otras columnas), y ambos endpoints confirmados por `curl`
   contra producción. Es además la **Fase 1** de la ruta hacia retirar v8.5 (ver ítem 9 abajo).
   Detalle de la decisión y el despliegue en `docs/BITACORA.md`, checkpoints 11 ago 2026, 24 ago
   2026 (plan) y 25 ago 2026 (construcción y despliegue).
9. **Conexión con el sistema v8.5 ("Sistema Automatizado de Reportes de Visitas")** — **decisión
   revertida el 24 ago 2026**: la evaluación anterior (11 ago 2026) había descartado el
   reemplazo por "beneficio mayormente cosmético" frente al costo. Jorge confirmó que quiere
   retirar v8.5 y unificar todo en un solo stack mantenible (v8.5 no tiene repo ni control de
   versiones) — no es una necesidad puntual nueva de v8.5, es preferencia de arquitectura.
   Camino elegido: **reemplazo eventual, en fases**:
   - ~~**Fase 1**~~ (resuelta y desplegada 25 ago 2026): coordinación de fecha de visita — ver
     ítem 8 arriba.
   - ~~**Fase 2**~~ (construida y **verificada en vivo 25 ago 2026**, 2 piezas): reporte técnico
     de la visita + PDF (nueva hoja "Reportes de visita" en `mantenimiento.gs`, ligada a
     `Solicitudes` por folio), notificado por correo a **escuela + técnico + OTDE**. Verificado
     en vivo contra el v8.5 real (Sheet + Apps Script) antes de construirlo: confirmó que v8.5
     solo notifica a director+técnico (nunca Zona/Sector) — extenderlo a Zona/Sector aquí habría
     sumado un 4º correo por solicitud sobre los ya existentes (apertura, fecha programada,
     cierre), así que Jorge decidió dejarlos fuera de este correo: se enteran en el correo de
     cierre que ya existe (`manOnEditCierre`) cuando se marca Estatus = Resuelto. Primer corte:
     acción de menú manual ("Generar y enviar reporte de visita") sobre una fila llenada a mano.
     Segunda pieza (mismo día): `reporte-visita.html`, el formulario de captura del técnico
     (reemplazo del Form de 24 preguntas de v8.5) — el técnico llena el reporte en campo y un
     solo envío ya dispara PDF + correo, sin paso de menú aparte. Jorge redesplegó y probó ambas
     piezas juntas contra producción con modo de prueba activo: PDF legible, correo con
     destinatarios correctos, sin fugas — detalle en `docs/ARCHITECTURE.md §15`. **Rediseñado y
     probado en vivo dos veces más el 17 sep 2026** (mismo día): (a) todos los campos obligatorios,
     enriquecidos, y fotos de evidencia obligatorias (mismo patrón de `visitas-jefes.gs`,
     carpeta por folio); (b) caso urgente sin folio — `manCrearSolicitudUrgente_()` da de alta la
     Solicitud automáticamente cuando la visita se atendió sin registro previo. Los 2 escenarios
     (folio normal + caso urgente) se probaron contra producción real ese mismo día con modo de
     prueba, sin bugs encontrados. Fuera de esta fase, a construir después: el reporte mensual
     (ver Fase 3 — el trigger nocturno de fotos que originalmente iba aquí resultó no ser
     necesario, ver abajo).
   - ~~**Aviso al técnico asignado**~~ (construido y **verificado en vivo 25 ago 2026**, sesión
     siguiente) — cierra un hueco de la Fase 1: al programar la fecha de visita, el sistema
     avisaba a solicitante+Zona/Sector pero nunca al técnico, que se seguía coordinando por fuera
     del sistema. Columna nueva "Técnico asignado" en `Solicitudes`; `manOnEditProgramacion()`
     avisa al técnico (folio, escuela, fecha, equipos con falla, link a `reporte-visita.html`) en
     cuanto fecha + técnico ya tienen valor, sin importar el orden. Jorge redesplegó y se probó
     contra producción real con modo de prueba activo: ambos avisos (solicitante y técnico)
     dispararon correctamente. Detalle en `docs/ARCHITECTURE.md §15`.
   - **Fase 3 — reducida a un solo pendiente (17 sep 2026)**: originalmente incluía replicar la
     organización nocturna de fotos de v8.5 (`organizarFotosNocturno()`, trigger de las 11pm) y el
     reporte mensual. Al leer el código real de v8.5, se confirmó que ese trigger nocturno **no
     aplica a la arquitectura nueva** — existe solo para compensar una limitación de Google Forms:
     las fotos subidas por un Form caen todas en una sola carpeta plana (`CARPETA_FOTOS_FORMS_ID`),
     sin poder enrutarlas por CCT/folio al momento del envío, así que v8.5 necesita un barrido
     nocturno que las empareja por fecha de creación contra las carpetas de reporte del día y las
     mueve. `reporte-visita.html`/`manSubirFotosReporte_()` no tienen ese problema: cada foto se
     escribe directo a su subcarpeta por folio (`Fotos de Reportes de Visita/<folio>`) en el mismo
     envío del formulario — ya queda organizada por escuela desde el primer momento, sin trigger ni
     barrido posterior. **Único pendiente real de esta fase**: el reporte mensual (formato
     Planeación, cruce contra el catálogo de direcciones) — menor prioridad, sigue viviendo solo en
     v8.5 mientras no se construya.
   - **14 oct 2026:** el Form de campo de v8.5 ("Rehabilitación de Aulas de Medios — Reporte de
     Visita Técnica") ya no acepta respuestas (18 en total): los técnicos solo usan
     `reporte-visita.html`. Lo único que sostiene a v8.5 es el reporte mensual; Jorge no está
     seguro de si ya lo saca completo de la Bitácora OTDE (`?action=reportesMes`, META 21/N.P. 7).
     Si al armar el próximo reporte mensual no abre v8.5, se puede apagar (Fase 4).
   - **15 oct 2026:** se borraron los activadores del proyecto "OTDE Reportes" (`onFormSubmit`,
     `onEditDespacho`, `organizarFotosNocturno`, ninguno se había ejecutado). v8.5 ya no corre nada
     automático; el proyecto y sus datos siguen ahí.
   - **Fase 4 — no iniciada**: el histórico de v8.5 (380 aulas) **no** se migra ni se carga a
     `Historico_v8.5` (Jorge, 15 oct 2026: se arranca de cero; queda como archivo de solo
     lectura). Falta solo el corte real.
   Detalle completo del diseño de la Fase 1 y de la verificación en vivo de v8.5 que precedió la
   Fase 2 en `docs/BITACORA.md`, checkpoints 24 ago 2026 y 25 ago 2026.
10. **Tamaño del repo — riesgo de timeout en el deploy y de tocar el límite de 1 GB de GitHub
    Pages** (detectado 27 ago 2026, revisado y actualizado 21 sep 2026 — decisión pospuesta las
    dos veces, sin atacarlo todavía):
    - **Origen (27 ago 2026)**: un deploy real de `pages build and deployment` falló con
      "Timeout reached, aborting!" subiendo el artifact (run #119); el run inmediato anterior,
      mismo tamaño, había tardado solo 14s — se concluyó que fue lentitud puntual de
      infraestructura, no un límite duro, y se resolvió reintentando sin tocar código. En ese
      momento el repo trackeaba 354 MB.
    - **Estado actual (21 sep 2026, tras publicar Primera Sesión Ordinaria 2026-2027)**:
      contenido publicado (lo que Git trackea y GitHub Pages sirve, sin `.git`) subió a
      **514 MB**; el historial `.git` ya pesa **491 MB** (crece con cada archivo nuevo, nunca
      baja — no hay reescritura de historia). Un solo commit de esta sesión agregó ~145 MB
      (incluyendo un ZIP de 80 MB, ya por encima de los 50 MB que GitHub recomienda como máximo
      por archivo — advertencia real recibida en el push, aunque no bloqueante porque el límite
      duro es 100 MB por archivo).
    - **Git LFS descartado como opción viable (confirmado 21 sep 2026)**: GitHub Pages **no
      resuelve punteros de Git LFS al desplegar** — serviría el archivo de puntero (texto) en
      vez del PDF/ZIP real a quien lo descargue desde `cte.html`. Es una limitación documentada
      de GitHub Pages, no algo configurable. Con el sitio sirviendo estos materiales
      directamente desde Pages (sin build step ni CDN propio), LFS no funciona tal como está
      armado el proyecto — la única ruta real que queda es mover el material pesado fuera del
      repo (enlace externo, Drive) y dejar solo el link en `cte.html`.
    - **Umbrales para retomar esto sin esperar a que colapse** (Jorge pidió que se le avise
      proactivamente al acercarse, en vez de descubrirlo con un fallo real):
      - Contenido publicado (sin `.git`) ≥ **800 MB** (80% del límite recomendado de 1 GB de
        GitHub Pages) — hoy en 640 MB (~64%, 23 nov 2026, tras la 3ra Sesión
        2026-2027). A este ritmo (~35-70 MB por sesión CTE) el aviso de 800 MB llega en 3-4 sesiones más.
      - Cualquier archivo nuevo ≥ **80 MB** (se acerca al límite duro de 100 MB por archivo).
      - Un deploy de GitHub Pages falla por timeout una segunda vez (la primera, ago 2026, se
        resolvió solo con un reintento — la segunda ya no se trataría como ruido).
      Cualquier sesión que agregue material pesado a `pdfs/` (especialmente ZIPs/PPTX de
      sesiones CTE) debe revisar contenido publicado total (`git ls-files` + tamaño en disco) y
      el tamaño del archivo más grande del commit contra estos umbrales, y avisar a Jorge de
      inmediato si se cruzan — no esperar al cierre de sesión ni a que el deploy falle.
11. ~~**Soporte Técnico Remoto sin correo de confirmación al enviar**~~ (detectado 28 ago 2026,
    resuelto 31 ago 2026) — se agregó `sopNotificarSolicitudRecibida()` a
    `apps-script/soporte-remoto.gs`, llamada desde `doPost` junto a `notificarTelegram`. Soporte
    ya confirma de inmediato al solicitante, igual que Mantenimiento/Asesorías/Correo.
12. ~~**Unificar diseño de los correos electrónicos institucionales**~~ (anotado 28 ago 2026,
    resuelto 31 ago 2026) — los 5 backends (`mantenimiento.gs`, `asesorias.gs`,
    `soporte-remoto.gs`, `formacion-docente.gs`, y los 4 tipos de `apps-script/correo/`) ya
    comparten el mismo lenguaje visual, inspirado en el sistema real de
    `Correos-institucionales` que Jorge ya reconocía como institucional: header guinda con
    eyebrow y barra de acento, caja de resumen en `<table>` (no `<div>`, sobrevive en Outlook),
    firma completa (nombre/cargo/teléfono/dirección/correo) y redes sociales — mismo color de
    marca en todos, sin variación por trámite (siguiendo el precedente real, no la idea
    original de "color de acento por trámite"). De paso se agregó un botón "Consultar estatus de
    tu solicitud" hacia `oficina-virtual.html#buscar-folio` en los correos de los 4 trámites con
    folio. Pendiente de que Jorge confirme en un cliente de correo real (Outlook/Gmail/iCloud) —
    no verificable desde aquí. Detalle completo pendiente de documentar en `docs/BITACORA.md`.

13. **Reporte General de Actividad para el Community Manager — Fase 2 de Ceremonias Cívicas**
    (decisión de arquitectura tomada 30 ago 2026, construcción pospuesta a propósito hasta
    después del 1 sep — ver `docs/ARCHITECTURE.md §22`): hoy solo existe el flujo de Ceremonias
    Cívicas, con folio obligatorio porque hay una reserva previa que desbloquear. Este reporte
    general es para cualquier oficina de SEPRN que quiera reportar una actividad al CM (Facebook)
    **sin preselección** — no habría folio de entrada, se generaría al final solo como
    referencia. Clonaría el patrón de campos de `ficha-ceremonias-civicas.html` (nombre de
    actividad, propósito, convocados, descripción, fotos comprimidas) sin el paso de reserva,
    Sheet y backend propios (no comparte los de Ceremonias Cívicas). Nombre de archivo ya
    reservado: `ficha-informativa-visita.html`. Campo "Sede" pensado con buscador de CCT + texto
    libre de respaldo (no toda actividad ocurre en una escuela).
14. ~~**Párrafo largo del `.servicio-header` de `ceremonias-civicas.html`**~~ (hallazgo de UI/UX,
    30 ago 2026 — **decidido 6 sep 2026**): Jorge confirmó mantener el texto institucional
    completo, sin acortarlo. El problema real (el botón "Reservar visita" quedaba empujado hacia
    abajo, y no se leía como algo clicable) se resolvió por otra vía: el formulario ahora empieza
    expandido por defecto y se agregó una guía "paso a paso" antes del formulario — ver
    `docs/ARCHITECTURE.md §22`.
15. ~~**Dos fixes de la sesión del 30 ago 2026 (cont.) sin verificar en dispositivo real**~~ —
    **resuelto el 19 oct 2026: Jorge confirmó los dos en dispositivo real** (la fecha ya no se
    desborda en iPhone y WhatsApp muestra ícono y vista previa). Ese día se agregó además el
    bloque `og:*` y el favicon PNG a `excel-facil.html` y `crea-tu-app.html`, que no los tenían. (ver
    `docs/ARCHITECTURE.md §22`-`§23`): (a) el fix de "Fecha planeada" desbordada en móvil
    (`#vis-fecha` en `ceremonias-civicas.html`) se aplicó a ciegas — no se pudo reproducir el bug
    en Chrome ni en headless de este equipo, así que sigue pendiente que Jorge confirme en un
    iPhone real si se corrigió; (b) el fix de favicon/`og:image` en las 26 páginas (para que
    WhatsApp muestre ícono y vista previa al compartir cualquier link, no solo el de `index.html`)
    tampoco se probó contra una vista previa real — pendiente confirmar después del siguiente
    deploy, considerando que WhatsApp cachea vistas previas ya generadas.
16. ~~**Extender el "planchado" (dropdowns + semáforo + protección de solo aviso) y el manual
    visual a Soporte y Formación Docente**~~ (piloto en Mantenimiento 1 sep 2026, repetido en
    Asesorías y Correo la misma sesión — **resuelto el 3 sep 2026 con los dos trámites que
    faltaban**, ver `docs/ARCHITECTURE.md §24` y `docs/manual-bases-tramites.html`): mismo patrón
    ya probado tres veces, `sopConfigurarValidacionYSemaforo()`/`fdConfigurarValidacionYSemaforo()`
    nuevos en cada `.gs`, más las secciones §3/§5 del manual visual completadas (ya no quedan
    placeholders "pendiente"). Con Soporte, `Estatus` ya tenía dropdown duro desde antes — solo se
    le agregó el semáforo de color. Con Formación Docente, el alcance quedó reducido a la hoja
    `Cursos` (única captura manual de las 3 pestañas del proyecto) y dos catálogos se confirmaron
    directamente con Jorge por no existir fuente de verdad en el código: `Modalidad`
    (Virtual/Presencial/Híbrido) y si `Requiere_codigo_asistencia`/`Activo`/
    `Registro_previo_requerido` son texto TRUE/FALSE (sí) o checkbox nativo de Sheets (en cuyo
    caso no se les habría podido agregar dropdown sin quitarles el checkbox). **Pegado, corrido y
    verificado en vivo el mismo 3 sep 2026** (sesión de seguimiento, vía Chrome automatizado):
    Jorge pegó ambos `.gs` en sus proyectos reales pero no pudo correr las funciones ni
    verificarlas visualmente; se completó con la extensión Claude in Chrome sobre su sesión de
    Google ya autenticada — ambas ejecuciones sin errores, dropdown+semáforo de `Estatus`
    confirmados en vivo en `Solicitudes_Soporte_2026` y dropdowns confirmados en
    `Formacion_Docente_2026_2027` (hoja `Cursos`). Sin probar el diálogo de protección de solo
    aviso en ninguna de las dos hojas en esta ronda.
17. **Feedback de una semana en producción de Ceremonias Cívicas (6 sep 2026) — desplegado;
    panel público decidido (14 oct 2026)** (ver `docs/BITACORA.md` y `docs/ARCHITECTURE.md §22` para el
    detalle completo): `apps-script/visitas-jefes.gs` con el fix de fichas duplicadas
    (`LockService` + idempotencia por folio) y la organización de fotos por semana ya se pegó y
    redesplegó en el proyecto real de Apps Script (6 sep 2026). El panel de cobertura ya quedó en
    modo público confirmado en vivo — `DASHBOARD_PUBLICO=true` se fijó directo en Propiedades del
    script (Configuración del proyecto ⚙️ → Propiedades del script) en vez de ejecutar
    `visConfigurarDashboardPublico(true)` desde el dropdown ▶️ Ejecutar (esa función necesita un
    argumento — correrla así la deja sin argumentos y guarda `'false'`, mismo gotcha que ya
    advierte `docs/QA-NOTES.md #14`); verificado con un GET de solo lectura a
    `?action=dashboard&token=` devolviendo datos reales sin token. **(a) Resuelto el 14 oct 2026: el panel se queda público, sin clave (decisión de Jorge).**
    Antes: (a) que Jorge
    decida, tras unos días de prueba, si el panel se queda público o se revierte a pedir clave
    (`visConfigurarDashboardPublico(false)` o borrar la Script Property); (b) confirmar que el
    reenvío de una ficha ya enviada responde `ya_enviada` sin duplicar fotos en Drive — decisión
    de Jorge (6 sep 2026): sin prueba dirigida con folio de prueba, se valida orgánicamente
    cuando algún jefe reenvíe una ficha real en los próximos días de uso normal.

18. ~~**Validez USICAMM/PROEEB + historial "Cursos anteriores" en Formación Docente**~~ —
    resuelto: **confirmado desplegado en producción vía `curl` al `doGet` real el 17 sep 2026**
    (el JSON ya trae `valida_usicamm`/`valida_proeeb`/`estado_inscripcion`/`cursos_pasados`,
    campos que solo existen con este código). 3 columnas nuevas en `Cursos`
    (`Fecha_limite_inscripcion`, `Valida_USICAMM`, `Valida_PROEEB`), modelo de 3 estados de
    inscripción, historial de hasta 6 cursos pasados (siempre visible, con o sin cursos vigentes)
    y rechazo server-side en `doPost()` para registros a cursos ya concluidos — detalle completo
    en `docs/ARCHITECTURE.md §12` y `docs/DESIGN_SYSTEM.md`. En producción al momento de
    verificar: 2 cursos vigentes (`ACF-2627-002`/`ACF-2627-003`, ambos con
    `Valida_USICAMM`/`Valida_PROEEB=TRUE`) y 5 en el historial de pasados
    (`AUT-2627-001`…`005`, ninguno válido para USICAMM/PROEEB). **Pendiente real, no de
    despliegue**: el curso original `ACF-2627-001` ("Formación Docente en Inteligencia
    Artificial") ya no aparece ni en vigentes ni en el historial de esta respuesta — sin
    diagnosticar si Jorge lo dio de baja a propósito (`Activo=FALSE`) o si hay algo que revisar;
    confirmar con él antes de asumir cualquiera de las dos. Ver `docs/BITACORA.md`, checkpoint
    17 sep 2026. **Resuelto 23 sep 2026 (leído en la hoja real)**: `ACF-2627-001` sigue con
    `Activo=TRUE`, pero `Visible_hasta` = 11/09/2026 lo esconde del catálogo y, sin `Fecha_fin`,
    nunca cuenta como pasado. Lo mismo con `ACF-2627-002`/`003` (`Visible_hasta` 16 y 28 sep,
    terminan 3 y 4 nov): `Visible_hasta` se estaba usando como cierre de inscripción. Se le
    recomendó a Jorge cerrar con `Fecha_limite_inscripcion` (+ `Hora_limite_inscripcion`) y dejar
    `Visible_hasta` vacía, y llenar el `Fecha_fin` de `ACF-2627-001`.

19. **Doble registro OTDE + plataforma externa en Formación Docente** (construido, desplegado y
    verificado en producción 16 sep 2026 — ver `docs/ARCHITECTURE.md` §"Doble registro" y
    `docs/BITACORA.md`, checkpoint 16 sep 2026 cont. 3): flujo guiado de 3 pasos, `Registro_externo`
    persistido en `Inscripciones`, `LockService` en `doPost` y recordatorio automático con
    confirmación de un toque. Pendiente, en orden: ~~(a) decidir si se renumera una de las dos
    filas del folio duplicado `OTDE-CAP-0089`~~ — resuelto 15 oct 2026: la fila registrada 1 s
    después (fila 189, Diogenes Mendez Lopez) pasó a `OTDE-CAP-0626` (el máximo era 0625), con
    nota en `Notas`; su curso (`ACF-2627-001`) no tiene registro externo ni constancia, así que no
    quedaron ligas firmadas apuntando a la otra fila; (b)
    Paso 5 — reconciliar `Registro_externo` con la lista real de inscritos de Aula Digital cuando
    CoEEE la tenga disponible (hoy esa lista solo es obtenible *a veces*); (c) borrar las hojas
    de respaldo cuando ya no se necesiten: `Inscripciones_respaldo_20260916`/`..._2318` y, del
    reordenamiento por bloques del 28 sep 2026, `Cursos_respaldo_20260928` e
    `Inscripciones_respaldo_20260928` (esos dos ya se compararon celda por celda contra las hojas
    nuevas, sin diferencias de datos).

20. ~~**Ceremonias Cívicas — 4 etapas + rediseño de reporte, desplegadas 20 sep 2026, falta
    verificación en vivo contra datos reales**~~ — **resuelto 14 oct 2026: Jorge confirmó que las
    mejoras ya se probaron en vivo y todo funciona bien.** Historia (ver `docs/ARCHITECTURE.md` §22 para el detalle
    completo de cada etapa, `docs/QA-NOTES.md #33` para el bug de ventana de fecha encontrado y
    corregido antes de desplegar): filtros de historial + sectores 0/X en el Panel de cobertura
    (frontend, ya en `origin/main`); reagendar/cancelar visita (columna `Historial de cambios`
    nueva, dos acciones nuevas en `doPost`); fecha de referencia en el reporte de seguimiento +
    segundo reporte resumido (rediseñado de tabla a tarjetas el mismo día, tras que Jorge lo
    probara y reportara que la tabla original era difícil de leer); dashboard nuevo **dentro de
    la propia Sheet** (pestaña "Dashboard", no en el sitio — corrección de rumbo real sobre lo que
    Jorge había pedido desde el mensaje original). Jorge ya pegó y redesplegó `visitas-jefes.gs`
    (confirmado) y probó el reporte resumido. **Pendiente**: probar en vivo, con una reserva real,
    reagendar/cancelar (conflicto de semana al reagendar, liberación del cupo CCT+semana al
    cancelar, los 4 mensajes según estatus) y el reporte de seguimiento con una fecha de
    referencia pasada. "Actualizar dashboard (hoja)" ya corrió contra los datos reales el 29 sep
    2026 (junto con el archivo de no realizadas, ver `docs/BITACORA.md`); falta volver a
    correrlo tras la limpieza de ese día, que dejó conteos dobles.

21. **Mantenimiento — decidir si "¿Requiere segunda visita? = No" debe auto-marcar `Estatus =
    Resuelto`** (planteado 21 sep 2026, explícitamente pospuesto por Jorge para decidir después
    — ver `docs/BITACORA.md`, checkpoint 21 sep 2026): el diseño explorado usaría el mismo
    precedente que `manCrearSolicitudUrgente_()` (escritura por script no dispara
    `manOnEditCierre`, así que no habría un segundo correo de cierre — el correo del reporte ya
    cubre el aviso). Punto abierto que motivó la pausa: `manCrearSolicitudUrgente_()` ya fuerza
    `Estatus=Resuelto` en un caso urgente sin folio sin mirar esta respuesta — si ese caso urgente
    sí requiere una segunda visita, hoy quedaría marcado `Resuelto` de todas formas, y no está
    decidido si eso también debe cambiar. No implementado.
22. **Mantenimiento — verificación en vivo pendiente de los 2 fixes del 21 sep 2026** (ver
    `docs/BITACORA.md` para el detalle): Jorge ya redesplegó `mantenimiento.gs` y los 3 backends
    con el fix del botón CTA, confirmado por `curl` que los 3 endpoints siguen respondiendo bien
    tras el redespliegue — pero eso solo confirma que el despliegue no se rompió, no las 3
    conductas nuevas en sí. Falta probar contra producción real (modo de prueba): que el correo
    de rechazo efectivamente llegue con el motivo de "Notas de revisión"; que un segundo reporte
    del mismo folio en otro día agregue una fila nueva en vez de sobrescribir la del día anterior;
    y revisar visualmente en un cliente de correo real que el botón CTA ya se lea en blanco.
    **19 oct 2026: pospuesta a propósito para fuera de horario laboral** (Jorge: mientras el modo de
    prueba está activo, una solicitud real que llegara mandaría sus correos al buzón de prueba).
    Plan listo: fila `OTDE-MAN-TEST4`, Rechazado a mano en el Sheet (así sí corre `manOnEditCierre`)
    y dos reportes desde `reporte-visita.html` con distinta fecha de atención; al final, limpiar
    filas, fotos y PDF de Drive y `manDesactivarModoPrueba()`.

23. **SIGEE se modernizó — dos modalidades de Correo Institucional quedan pendientes de empatar**
    (investigado en vivo 21 sep 2026, ver `docs/ARCHITECTURE.md` §16 y `docs/BITACORA.md`):
    SIGEE (`sigee.dee.edu.mx`, v7.1 — migró de la URL vieja por IP `189.206.211.185/sigid`) ahora
    ofrece 6 tipos de solicitud en su propio formulario "Nueva solicitud"; el webform de OTDE ya
    empata 5 (el 5º, "Cambio de Contraseña + Eliminar Autenticación", se agregó esta misma
    sesión — ver `apps-script/correo/CambioYReset.gs`). Quedan sin construir, documentados para
    cuando Jorge las priorice:
    - **Actualización de datos**: en SIGEE, "Validar cuenta existente" (buscador de correo
      institucional dentro de la estructura autorizada) + los mismos campos de Alta (Tipo de
      cuenta, RFC, CCT, Nombre/Apellidos, CURP, Función) para corregir datos de una cuenta ya
      creada.
    - **Baja / eliminar cuenta**: en SIGEE, "Validar cuenta existente" + solo Observaciones — el
      trámite más simple de los 6.
    También quedaron descartadas explícitamente por Jorge (no reconsiderar sin que él lo pida):
    reconciliación automática contra "Consultar cuentas" de SIGEE por CURP (prefiere mantener la
    trazabilidad manual actual, columna "NP SIGEE" en `Alta.gs`), y cualquier automatización tipo
    RPA/browser automation que llene el formulario de SIGEE por él — SIGEE sigue sin exponer
    ninguna API.
    - ~~**Falta además la prueba de extremo a extremo del 5º tipo ya construido**~~ — cubierta
      con uso real (revisado el 15 oct 2026 en el Sheet): `OTDE-CYR-0002` (8 oct 2026) tiene fila,
      contraseña asignada, "¿Cuenta lista?" = Sí, "Usuario enviado" = Sí y "Cuenta entregada".
      Historia: se verificó por
      `curl` que el despliegue enruta correctamente y valida los campos en el orden esperado (sin
      escribir en el Sheet ni disparar correos/Telegram, a propósito), pero no se probó el flujo
      completo con datos reales (fila nueva en "Cambio y Eliminar Autenticación", correo
      combinado de entrega, aviso a Marcos) — ver `docs/ARCHITECTURE.md` §16 para el detalle de
      las pruebas ya corridas.
24. ~~**Fix de correos inválidos en `enviarCorreoLote()`**~~ — resuelto 22 sep 2026, mismo día:
    pegado y redesplegado en Apps Script (Versión 20), verificado en vivo con una corrida manual
    de `enviarRecordatoriosWebinar()` (el aislamiento por lote sí funcionó — un lote con
    `vero_130171@hotmail.com` falló sin tumbar los otros dos). Detalle completo en
    `docs/QA-NOTES.md` #38. Dato pendiente de revisar a mano: `vero_130171@hotmail.com` en la
    hoja `Docentes` sigue sin corregirse — confirmado después (mismo día, ver ítem 25) que tiene
    un punto extra al final (`...hotmail.com.`), no un carácter invisible.
25. ~~**Migración de `MailApp` a Brevo**~~ — descartada por completo (22 sep 2026, decisión de
    Jorge): nunca se desplegó, y sin dominio propio Brevo no entrega bien a Hotmail/Outlook. El
    código se retiró del repo (commit de esta sesión); el envío sigue en `MailApp` con envío
    parcial sin duplicar (ver `docs/QA-NOTES.md #40`); la reserva de cuota pasó de 30 a 50 (+20
    para el aviso de 30 min) el 28 sep 2026, ver ítem 26. `BREVO_API_KEY` ya se
    borró de Script Properties; si se quiere, queda cerrar la cuenta de Brevo.
26. **Google Workspace Business Starter — prueba de 14 días activada, resultado de cuota sin
    confirmar** (22 sep 2026, mismo día que el ítem 25, ver `docs/BITACORA.md` checkpoint "cont.
    2"): en vez de perseguir el dominio dedicado para Brevo, se evaluó y activó la prueba
    gratuita de Google Workspace Business Starter directamente sobre
    `otde.nezahualcoyotl@gmail.com`, sin comprar dominio (camino "Actualizar esta cuenta", no
    "Obtener un nuevo dominio" — se ignoró a propósito el paso opcional de correo personalizado
    que sí pide dominio). Confirmado activo en la Consola del administrador ("Tu servicio pagado
    comienza el 6 oct 2026"). Registrado como "Persona física" con el RFC de Jorge, no el de
    SEIEM — pagado con tarjeta personal, así que mezclar el RFC institucional habría sido
    incorrecto sin autorización formal (mismo principio que descartó el dominio personal en el ítem 25).
    **Hallazgo posterior (22 sep 2026, noche)**: la documentación oficial de cuotas de Apps
    Script dice: "Additional limits apply for trial accounts" — el límite de cuentas Workspace
    solo aplica cuando el dominio ya pagó USD $100 acumulados y pasaron 60 días desde entonces.
    A ~MXN $151/mes eso es más de un año, así que lo de abajo probablemente no se cumpla pronto.
    **Pendiente de verificar**: una corrida de prueba de `MailApp.getRemainingDailyQuota()`
    después de activar el plan siguió reportando 20 (el mismo número de antes), no el 1,500/día
    documentado para cuentas Workspace — falta repetir la prueba después del reinicio de cuota
    de mañana (~1am hora de México) para confirmar si ya aplicó. **Si se confirma el salto a
    1,500/día**, la migración a Brevo del ítem 25 dejaría de ser necesaria — el envío podría
    seguir usando `MailApp`/`GmailApp` directo, sin tercero de por medio, y sin el problema de
    DKIM/DMARC con Hotmail/Outlook (el correo ya sale autenticado por Google mismo). Queda
    pendiente también decidir si mantener la prueba más allá de los 14 días (~$151.20 MXN/mes
    con el plan flexible) o cancelarla antes del 6 oct 2026 para evitar el cobro.
    **Actualización 28 sep 2026 — la cuota ya no depende de Workspace:** Jorge decidió dejar los
    recordatorios masivos como respaldo "a quien alcance" (reserva 50 + 20, sorteo y prioridad,
    sin reintentos días después) y poner el aviso principal en el calendario del propio docente
    (botones de calendario y comprobante en la confirmación, ver `docs/ARCHITECTURE.md §12`).
    Además, los Apps Script corren en la cuenta personal de Gmail: la prueba de Workspace no les
    sube la cuota salvo que se muevan todos los proyectos y activadores a la cuenta Workspace.
    **Recomendación: cancelar la prueba antes del 6 oct** si no hay otro motivo para conservarla.
    **Resuelto (12 oct 2026):** Jorge canceló la prueba de Workspace.

27. **Operación interna OTDE — Fase 1 en producción; alimentación desde Mantenimiento, Asesorías, Formación Docente, Soporte y Correo en producción (6 oct 2026); Fase 2A y 2D en producción como página única (8 oct 2026)** (23-24 sep 2026, ver
    `docs/PLAN-OPERACION-INTERNA.md` y `docs/BITACORA.md` checkpoint "cont. 2"): bitácora única
    con reporte mensual automático, control de oficios con recordatorios, padrón de programas por
    CCT con consulta móvil, `.ics` mensual para Outlook y tablero, este último ampliando el
    `apps-script/panel-otde.gs` existente. **Fase 1 (24 sep 2026):** `apps-script/bitacora.gs` +
    `bitacora.html` escritos y probados localmente (Node con hoja simulada + Playwright con backend
    interceptado). El reporte resultó ser un Excel en SharePoint (no Word), una pestaña por meta
    (OTDE solo usa 23 y 25): la salida es una pestaña "Reporte AAAA-MM" con las mismas celdas
    combinadas, para copiar y pegar. **Desplegada el 24 sep 2026** (Jorge creó el Sheet y desplegó; URL ya en
    `BITACORA_APPS_SCRIPT_URL`; `doGet` verificado con `curl`, rechaza clave inválida). **Validada el mismo
    día:** las 5 actividades reales de septiembre (BIT-0001 a 0005) se capturaron, el reporte se
    generó y Jorge lo pegó en el Excel real de SharePoint sin problemas con las celdas combinadas.
    Mismo día: nombres cortos para las acciones en el formulario (columna "Nombre corto" en
    `Planeacion`). **Alimentación desde Mantenimiento en producción (24 sep 2026, cont.):** la
    bitácora trae los reportes de visita como actividades de META 21 (antes 23), N.P. 7 (menú "Traer visitas
    de Mantenimiento", y también al generar el reporte). Verificado: 4 visitas de septiembre y 0
    duplicados en la segunda corrida. Ver `docs/ARCHITECTURE.md §26`. **Asesorías resueltas → N.P. 8
    (24 sep 2026, cont. 2):** desplegado; Nancy llena *Fecha de realización* y *Asistentes* al
    cerrar. Conexión verificada (0 nuevas, sin error); **falta importar el primer caso real**
    cuando haya una asesoría en "Resuelto". **Captura asistida (1 oct 2026, en producción y probada en
    vivo):** medios YouTube/Facebook/Otro, propósito con verbo ("Propósito sugerido"), sugerir y reusar
    descripciones, y columna "Va al reporte" (ver `docs/ARCHITECTURE.md §26`). Pendiente de Jorge:
    marcar "No" en los oficios de solicitud ya capturados y revisar los 13 propósitos sugeridos.
    **Paso A, Formación Docente → bitácora (6 oct 2026, en producción, probado por Jorge):**
    columna `NP_planeacion` en `Cursos`, `?action=cursosMes` y una actividad por curso y mes.
    **Paso B, Soporte → bitácora (6 oct 2026, en producción, probado por Jorge):** "Fecha de
    atención" en Soporte, `?action=soporteMes` y un resumen mensual regenerable en META 21.
    **Paso C, Correo → bitácora (6 oct 2026, en producción, probado por Jorge):**
    `?action=correoMes` (por "Fecha de entrega" de las 5 hojas) y un resumen mensual regenerable en
    el N.P. 12. **Con esto el plan de alimentación del 24 sep queda completo.**
    **Siguiente** (Jorge decide si (b) se adelanta a (a); "Va al reporte" ya resolvió la duda del
    oficio en el reporte):
    (a) **alimentación desde Formación Docente, Soporte y Correo** (plan aprobado el 24 sep,
    `docs/PLAN-OPERACION-INTERNA.md` §"Alimentación desde Formación Docente, Soporte y Correo"):
    ~~Formación Docente (paso A), Soporte (paso B) y Correo (paso C)~~ hechos el 6 oct 2026; la
    asesoría de IA (N.P. 9) sigue a mano por ahora. **Sigue (b):** Fase 2, ampliada el 1 oct 2026 a **gestor de oficios** con una sola puerta de
    entrada (control con las 10 columnas del Excel actual, solicitudes de la Oficina Virtual que
    entran solas, redacción del oficio de salida con consecutivo, acción atendida → bitácora y
    archivo digital; pasos 2A-2E en `docs/PLAN-OPERACION-INTERNA.md`). **2A en producción (8 oct
    2026):** "Tomar número" compartido por lotes + control de oficios recibidos
    (`apps-script/oficios.gs` + `oficios.html`, guía `docs/manual-oficios.html`, ver
    `docs/ARCHITECTURE.md §31`). Pendiente del 2A: que Jorge corra "Importar histórico" con el Excel
    real (si no lo hizo) y revise los avisos (folios 3102 y 3622, fechas imposibles), que el equipo
    deje la lista de papel y haga los retos de la guía, y comprobar el primer número real (4832).
    **2D y página única en producción (8 oct 2026, cont.):** `oficios.html` pasó a ser la Oficina
    interna OTDE (Tomar número · Oficios · Actividad, con la bitácora integrada) y los oficios se
    atienden ahí (responder con número = atendido; si no, "Marcar como atendido" con 3 opciones).
    Nació de una pregunta de Jorge: el primer 2D, en dos páginas, agregaba pasos en vez de
    quitarlos. Pendientes del arranque: confirmar el último número de papel (corregir `Lotes` si
    pasó del 4831), revisar "N.P. planeación" en `Config`, una prueba real con un documento, misma
    clave en los dos Sheets y fecha de arranque; reevaluar tras 1-2 semanas de uso si de verdad
    simplifica. Los **recordatorios** salieron el 20 oct 2026 (ver abajo).
    **2B en producción (8 oct 2026, cont. 2):** las solicitudes nuevas de Mantenimiento y
    Asesorías entran solas a Oficios (con su PDF y "Falta folio de Oficialía", porque OTDE debe
    imprimirlas y llevarlas a Oficialía), se completan con "Anotar folio de Oficialía" y se cierran
    solas al quedar Resuelto/Rechazado (`docs/ARCHITECTURE.md §31`). Falta verlo con la primera
    solicitud real.
    **Arranque real (12 oct 2026):** Jorge arrancó. `Lotes` con 4831 como último de papel; números
    4832-4838 tomados; histórico importado (`OF-0001`-`0052`); la primera solicitud de la Oficina
    Virtual ya entró sola (`OF-0053` = `OTDE-MAN-0031`, solo le falta el folio de Oficialía, que
    es lo esperado); Nancy capturó 8 de papel (`OF-0054`-`0061`). Afinación, sin urgencia: cerrar
    los 14 importados del ciclo 2026-2027 que siguen "Recibido"; corregir fechas de `OF-0041`
    (recepción 1904) y `OF-0052` (elaboración 1900); revisar si `OF-0057` repite a `OF-0031`
    (misma escuela y fecha de elaboración); fecha de recepción de `OF-0059`; "Forma de atención"
    vacía en `OF-0060`; dar de alta en Mantenimiento/Asesorías los oficios de papel para que
    tengan folio y se cierren solos; escanear los PDF; ligar números a su oficio con "para
    responder". Jorge pidió **simplificar**: el flujo le resultó confuso el primer día.
    **Afinación hecha (30 oct 2026, datos en el Sheet):** importados del ciclo cerrados, fechas de
    `OF-0041`/`0050`/`0052`/`0059` y forma de `OF-0060` corregidas; `OF-0057` no repetía a
    `OF-0031` (reuso del oficio 193). Los oficios de papel previos al arranque se ligaron a su
    folio MAN/ASE en Vínculo (13 ya resueltos → Atendido; los demás se cierran a mano con "ya
    llega sola", porque `ofSincronizarOV_()` solo cierra los que entraron por la conexión).
    Duplicados `OF-0048`/`0068` y `OF-0079`/`0081` cerrados. "N.P. planeación" de `Config`
    revisado con Jorge (nuevo tipo para el N.P. 2). ~~Queda: escanear los PDF.~~ Descartado el 2 dic: no se escanea el rezago de oficios de papel ni el PDF es obligatorio (decisión de Jorge, 2 dic 2026: el archivo oficial es el papel con su folio de Oficialía; el PDF se adjunta al registrar cuando el oficio ya llega en digital).
    **Simplificación en producción (13-14 oct 2026):** origen "Interno" sin folio, baja/sube
    deducido, chips Por atender / Falta folio / Todos y un "Siguiente paso" con un solo botón por
    oficio (`docs/ARCHITECTURE.md §31`). Jorge lo probó en vivo. Reevaluar con el equipo tras unos
    días de uso.
    **Feedback del equipo en "Tomar número" (12 oct 2026, cont. 2, en producción):** tipo de
    documento (Comisión / Difusión / Toluca-CoEEE / Otro), comisión = un folio por persona y por
    día con tandas de hasta 20, kilometraje de ida y vuelta con Maps, catálogo de personal en
    `Config`, **oficio de comisión generado en Word** con el machote real (es el primer pedazo del
    2C) y "Reasignar / corregir" con historial (`docs/ARCHITECTURE.md §31`). Jorge lo probó con una
    comisión real y "funciona bien". La hoja del mapa no se genera (Viáticos pide la impresión de
    Google Maps): botón "Abrir la ruta en Google Maps" + km editable. Pendiente: confirmar con la
    primera ruta real que Google Maps ubica bien la SEPRN (`ORIGEN_MAPS`) y la escuela; rehacer las
    capturas 02-06, 10 y 13 de `images/manual-oficios/` (cambiaron Tomar número, el registro, la
    lista y "Marcar como atendido"; `07-registrar-b.png` ya no se usa; el script de capturas no
    está en el repo); en reasignar, la "Otra persona" conserva su RFC solo si no cambia de nombre.
    **2C en producción (19 oct 2026):** "Redactar oficio (Word)" para todo número que no es
    comisión (ver `docs/ARCHITECTURE.md §31`). Supervisores ya capturados en `Config` (Jorge,
    21 oct 2026). Falta la primera prueba con un oficio real. (El cargo del CoEEE con "y" ya se publicó en `oficios.gs` el 19 oct 2026, v10.)
    **Recordatorios del 2D en producción (20 oct 2026):** resumen diario por Telegram a Jorge y
    Nancy (hoy, mañana y en 3 días) con las actividades presenciales convocadas por oficio (casilla
    nueva en Difusión, con el texto de WhatsApp aparte), las comisiones y las fechas de Formación
    Docente (`?action=agendaCursos`); "Fecha límite" se quitó (`docs/ARCHITECTURE.md §31`).
    Configurado y probado por Jorge. Falta: confirmar la primera corrida automática (21 oct, 7-8 am,
    en "Ejecuciones"), que Nancy confirme que le llega y la primera actividad presencial real.
    **2E en producción (2 dic 2026, `oficios.gs` v17):** el archivo por mes en Drive y la búsqueda
    de oficios recibidos ya existían; se agregó "Buscar en todos los números" en Tomar número
    (acción `buscarNumeros`, `docs/ARCHITECTURE.md §31`). Además, no se escanea el rezago de oficios de papel ni el PDF es obligatorio (decisión de Jorge, 2 dic 2026: el archivo oficial es el papel con su folio de Oficialía; el PDF se adjunta al registrar cuando el oficio ya llega en digital). Falta que Jorge lo
    pruebe con la clave real y confirmar que nadie exige archivo digital de los recibidos.
    Sigue sin verificar si la licencia M365 de `@dee.edu.mx`
    incluye Power Automate.

28. **Formación Docente — calendario y cuota "a quien alcance": verificación en uso real**
    (construido, desplegado y verificado en vivo el 28 sep 2026, ver `docs/ARCHITECTURE.md §12` y
    `docs/BITACORA.md`). Falta:
    (a) **14 oct 2026: Jorge confirmó que los botones de calendario funcionan en iPhone y en
    computadora. Android sigue sin probar (no tiene cómo).** Original: importar un `.ics` real en
    Outlook (`@dee.edu.mx`), iPhone y Android y confirmar que la
    alarma de 30 min suena (probado solo en Chrome headless). Desde el 29 sep, confirmar también
    que el botón marcado "Recomendado" en cada celular es el que sí agrega el evento (Google en
    Android, `.ics` en iPhone) y que "Todos mis cursos" importa todos los eventos en iPhone.
    (b) Revisar en "Ejecuciones" los primeros días con cuota real: 6 y 7 oct (inicio de
    `ACF-2627-001`/`003`), incluidos los logs "N enviado(s), M pospuesto(s)". `CNF-2627-002`
    (1 oct) ya se revisó el 2 oct: aviso de 30 min a ~46 de 130, recordatorio de constancia a 50,
    0 constancias (ver `docs/BITACORA.md`). **Resuelto (12 oct 2026):** del 6 y 7 oct solo salió
    el aviso de 30 min de `003` a 20 de 77; "empieza mañana", "empieza hoy" y el de 30 min de
    `001` salieron en 0 (cuota ya consumida: el recordatorio de constancia de `CNF-2627-002`
    tomó 32 a las 9:15 del 6 oct, y la reserva 50 + 20 dejó el resto sin cupo). Jorge decidió no
    cambiar nada: el calendario de la confirmación es el aviso principal (ver `docs/BITACORA.md`).
    (c) Que Jorge comparta la liga `formacion-docente.html?calendario=ACF-2627-001` con los
    inscritos previos. Más importante desde la revisión de (b): los correos casi no llegan en
    cursos grandes.
    (d) Opcional: página "Mi inscripción" con liga firmada por folio, para que un cambio de liga
    u hora llegue aunque el `.ics` ya se haya descargado, y para subir la constancia desde ahí.
    (c2) **12 oct 2026:** `003` ya tiene sus 5 sesiones en `Fechas_sesion` y los autogestivos
    agendan avances / "Vas a la mitad" (ver `docs/ARCHITECTURE.md §12`). Ligas listas para
    compartir: `?calendario=ACF-2627-001`, `-002` y `-003`. A `001` le falta `Liga_convocatoria`
    (el evento llega sin enlace de acceso). La nota de ayuda de `Fechas_sesion` en
    `formacion-docente.gs` (`'Opcional. Días de sesión…'`) aún no menciona los avances; ajustarla
    en el próximo redespliegue.
    (e) Opcional: aviso de 30 min por correo para cada sesión (hoy solo la primera; las demás las
    avisa el calendario).
    (f) **Recordatorio de constancia en el calendario** (plan del 2 oct 2026, sin código aún,
    `~/.claude/plans/en-formacion-docente-recuerdame-frolicking-dragon.md`): para cursos con
    `Liga_tutorial_constancia`, `construirCursoApi_()` expone `liga_tutorial_constancia` y
    `cierre_constancia`; `doPost()` devuelve `ligaConstancia_(folio)` solo en registros nuevos
    (no en duplicados, para que conocer un RFC no baste para obtener la liga); `eventosCalendario()`
    agrega "Sube tu constancia" al terminar y "Último día para subir tu constancia"; botón de
    Google extra y la liga en `textoWhatsApp()`. Los correos de constancia siguen como respaldo.
    Hacerlo antes de la próxima conferencia UNETE.
    (g) **Urgente, antes del 7 oct:** mensaje de WhatsApp de difusión para los inscritos de
    `CNF-2627-002` (prometido a Jorge el 2 oct). La liga de carga es personal; decidir entre
    mensaje general con tutorial, lista folio → liga para envío individual, u otra vía.
    **Resuelto:** Jorge confirmó el 12 oct 2026 que el mensaje ya se envió.
    (h) `enviarRecordatoriosConstancia_()` recorre en orden de hoja: con cuota corta, las últimas
    filas siempre quedan al final. Valorar usar `ordenarParaEnvio_()` como en los avisos por lote.
29. **Estrategias Nacionales — pendientes tras el despliegue** (en producción desde el 29 sep
    2026, ver `docs/ARCHITECTURE.md §28` y `docs/BITACORA.md`). Falta:
    ~~(a) Revisar `estrategias-nacionales.html` en celular~~ — resuelto el 19 oct 2026: aviso
    "Desliza la tabla", primera columna fija y lista que ya no se desborda a 320 px; Jorge lo
    confirmó en su celular.
    (b) Correr una vez el menú "SEPRN Estrategias → Actualizar resumen por estrategia y mes" con
    datos reales; no se
    probó.
    (c) Al arrancar el ciclo 2027-2028: Sheet nueva (`Estrategias_Nacionales_27-28`) y
    `MESES_EN_CICLO` actualizado; con eso todas las escuelas vuelven a quedar libres.
30. **Instalador de Office — retirar la v3 y lo que queda.** La v4 y la v4.1 se publicaron el
    24 nov 2026 (licencias por equipo, "Solicitar una licencia más" con Telegram; detalle en
    `docs/SISTEMAS.md`, Licencias Office, y `docs/BITACORA.md`). Falta:
    - ~~**4 dic 2026:** apagar la v3 dejando de publicar `Hoja 1` en la web~~ — **hecho el 7 dic
      2026**: el CSV responde 401 con `curl`; archivos de la v3 en `_archivo/`.
    - Segunda vuelta de avisos: en espera de cómo reaccionan los sectores. Si se hace, por
      supervisiones de zona, no escuela por escuela (398 de 417 escuelas todavía pueden instalar).
    - Ideas sin fecha, todas solo de servidor (no hay que redistribuir el EXE):
      - resumen por Telegram de los equipos con error o sin cerrar, para llamar a la escuela;
      - archivo con el formato del Excel de CoEEE para los equipos por cargar (falta ver el formato);
      - éxito por versión en `Control OTDE`, para saber si la v4 bajó el error `-1`.
    - **v4.2 publicada el 24 nov 2026** (Windows de 32 bits → 2019 de 32 bits, aviso de versión
      nueva, "Datos del equipo" aparte; detalle en `docs/SISTEMAS.md`). La rama 2016 en 32 bits
      sigue rota: ver ítem 44.
    - **Frenar v4.0/v4.1 (sin construir, a decidir por Jorge):** no mandan su versión, así que el
      aviso no les llega. Opción: interruptor "Bloquear instaladores sin versión" que responda
      `TOKEN_INVALIDO` (la v4.x ya muestra "Versión no autorizada, descargue la actualizada");
      es la ventana gris, sin liga. Bloquearía también la copia de Luis.
    - Descartado: que el EXE baje su código de internet (corre como administrador; los antivirus
      lo marcan). El aviso de versión nueva sí se hizo porque solo es un mensaje del servidor.
    - Sonido en las ventanas OTDE: P10 del ROADMAP del instalador, para la próxima compilación.
31. ~~**"Que se note que sigue trabajando" — extender al resto de formularios.**~~ — **resuelto el
    19 oct 2026**: `estrategias-nacionales.html` (Registrar y Cancelar) ya usa `esperaConProgreso()`;
    `asistencia.html` se retiró. El 5 oct 2026
    nació en `js/tramites-shared.js` + `styles.css` el componente `botonOcupado()/botonLibre()`
    (spinner en el botón) y `mostrarProgreso()/detalleProgreso()/ocultarProgreso()` (caja de
    estado con barra y texto vivo). Origen: al enviar una ficha de Ceremonias Cívicas con fotos
    la página parecía trabada medio minuto — los avisos de progreso se escribían en un
    `.soporte-submit-msg`, que tiene `display:none` sin clase `ok`/`error`. Ya aplicado en
    `ceremonias-civicas.html` (reserva, buscar folio, reagendar, cancelar, panel) y
    `ficha-ceremonias-civicas.html` (buscar folio, envío con etapas y contador). **5 oct 2026,
    OTDE:** atajo `esperaConProgreso(btn, msg, {boton, texto, detalle})` (botón + caja +
    contador + avisos a los 10/25 s; `.etapa()` y `.fin()` idempotente) aplicado a los 5
    formularios de `correo.html`, `mantenimiento.html`/`asesorias.html` (etapa "Preparando tu
    oficio") y `soporte.html`; `oficina-virtual.html` ahora carga `js/tramites-shared.js` (se
    quitó su copia de `fetchJsonConTimeout`) y la consulta de folio usa el mismo atajo;
    `bitacora.html` tiene pantalla de carga al abrir con clave guardada (antes se veía en
    blanco) y contador en "Verificando…"/"Guardando…". `formacion-docente.html` y
    `reporte-visita.html` ya tenían spinner y avisos de demora — no se tocaron. Falta:
    `estrategias-nacionales.html` y `asistencia.html` (fuera de OTDE).
32. **Excel fácil — pendientes tras publicarlo (6 oct 2026).** `excel-facil.html` está en
    producción, solo con link directo. Falta: (a) que Jorge pruebe a mano en Excel 2019 en
    español una muestra de las fórmulas del módulo 5 (no se pudo automatizar); (b) abrir en Word
    real un `.docx` generado (solo se revisó con `python-docx` y unzip); (c) decidir si se enlaza
    desde `asesorias.html` (tipo "Excel básico") o desde una tarjeta de `oficina-virtual.html`
    (hoy no, por decisión de Jorge); (d) la lista de detalles que Jorge quiere pulir (20 oct
    2026); (e) materiales de la asesoría "Excel básico" en `~/Proyectos/trabajo/Asesorias-OTDE/Excel-basico/`
    (fuera del repo desde el 2 dic 2026; ver su `LEEME.md`): el 2 dic Claude revisó las 3
    presentaciones y la carta (la carta y su clave están bien; 4 textos corregidos en copias
    `-revisado`) y las imágenes en inglés se quedan (decisión de Jorge). Falta que Jorge abra las
    `-revisado` en PowerPoint. Siguientes mejoras de la herramienta: ítem 50. Ver
    `docs/ARCHITECTURE.md §30`.
33. **Mejoras de operación del 14 oct 2026 — desplegadas (15 oct 2026), pruebas pospuestas.**
    (a) ~~desplegar los 3 `.gs`~~ — hecho por Jorge el 15 oct 2026; Mantenimiento confirmado con
    `curl` (`?action=mantenimientoPorCct` con token falso responde `no_autorizado`; la versión
    anterior respondía `status: ok`). Correo y Asesorías confirmados el mismo día leyendo sus
    Sheets con el conector de Drive (ya vinculado a la cuenta de OTDE): las 5 hojas de Correo
    tienen `Fecha subida a SIGEE`/`Fecha respuesta SIGEE`/`Motivo de rechazo`/`Rechazo notificado`,
    y `Solicitudes` de Asesorías tiene AA `Verificación de mantenimiento` y AB `Folio de
    mantenimiento indicado`. `Motivo de pérdida de acceso` aún no existe en "Cambio y Eliminar
    Autenticación": `segAsegurarColumna_()` la crea con el primer envío que la traiga. (b) **pruebas con modo de
    prueba: pospuestas a propósito** — Jorge prefiere esperar el feedback de los usuarios; mientras
    tanto, revisar "Ejecuciones" de cada proyecto (los cambios están hechos para no bloquear: si
    falla la verificación o la subida de fotos, la solicitud entra igual, así que un error puede
    pasar en silencio). Los 2 activadores de Asesorías (`aseOnEditCierre`/`aseOnEditProgramacion`)
    no se habían ejecutado nunca al 15 oct; ~~confirmar cuando Nancy cierre la próxima~~ — confirmado el 27 nov 2026 (ASE-0003 con las dos notificaciones en Sí). (c) ~~pila
    CR2032~~ — confirmado (en general; puede variar). (d) ~~destinatario extra del resumen
    semanal~~ — se queda solo `otde.nezahualcoyotl@dee.edu.mx`. (e) ~~`Historico_v8.5`~~ —
    descartado: se arranca de cero (la hoja sigue siendo opcional en el código). (f) opcional:
    correo de seguimiento a los 3 días con botón "Ya vinculé un segundo dispositivo" (patrón HMAC
    del doble registro), cuando haya datos de "Motivo de pérdida de acceso". Ver
    `docs/ARCHITECTURE.md §32`.

34. ~~**Bases de trámites: columnas por nombre y orden por bloques**~~ — **completo el 15 oct 2026**
    (Asesorías v20, Mantenimiento v27, Soporte v13, Correo v28; todas verificadas en vivo). Solo
    queda borrar los 9 respaldos `*_respaldo_20261015` cuando ya no hagan falta. Historia:
    Asesorías ya está (versión 20, hoja reordenada y verificada en vivo; ver
    `docs/ARCHITECTURE.md §33`). Falta, uno por sesión y con el mismo procedimiento (simulación
    con las filas reales → pegar y Nueva versión → menú "Reordenar" → releer la hoja):
    ~~(a) **Mantenimiento**~~ — hecho el 15 oct 2026 (versión 27, 31 solicitudes y 12 reportes
    verificados en vivo);
    ~~(b) **Soporte**~~ — hecho el 15 oct 2026 (versión 13); (c) **Correo** — 5 hojas en un solo proyecto, `Seguimiento.gs` ya escribe por
    nombre; conservar al final las columnas a mano (`NOTAS` ×3 en Incidencias, `OBSERVACIONES`/
    `NOTAS` en Alta, la columna sin título de Marcos) poniéndole título a la que no tiene.
    Borrar los respaldos `*_respaldo_20261015` (Asesorías: 1; Mantenimiento: 2; Soporte: 1) cuando
    ya no se necesiten.

35. **Crea tu app educativa / Banco de Materiales 2.0** (abierto 16 oct 2026). Ya en producción:
    `crea-tu-app.html` (generador con catálogo SEP) y 3 apps de muestra en `apps-educativas/`;
    propuesta en Claude Docs (https://claude.ai/code/artifact/4393629e-a5b8-4e58-901c-10851079defc).
    Pendiente de Jorge: (a) comparar 10-15 PDA del catálogo contra el PDF oficial de la SEP y
    confirmar que es la versión vigente; (b) revisar el contenido de las 3 apps, sobre todo
    `derechos-de-la-ninez.html`; (c) decidir la licencia (hoy CC BY-NC-SA 4.0 en todo); (d)
    validar la propuesta con la Dra. Galindo y elegir la zona piloto (revisar `Conectividad` en
    "Reportes de visita" para la sede). Siguiente construcción: (e) carta descriptiva del taller
    (3 sesiones); (f) ficha técnica por app; (g) catálogo del Banco 2.0 en el sitio y paquete ZIP
    para instalar en las aulas dentro de la imagen congelada (Time Freeze); (h) inventario de los
    recursos del banco actual que sí se usan. Mejora menor: en `plato-del-bien-comer.html`, en
    celular los grupos quedan abajo y hay que desplazarse. Ver `docs/ARCHITECTURE.md §34`.
    **Propuesta de modalidad de los talleres (19 oct 2026, para la carta descriptiva y para
    validar con la Dra. Galindo en (d)):** mixta según la herramienta, no presencial bajo
    solicitud como única vía (OTDE son 4 personas para más de 400 escuelas, y en el aula de
    medios la conectividad suele fallar).
    - **Crea tu app:** primero un piloto pequeño (1-2 escuelas, presencial o virtual síncrono)
      para ver dónde se atoran; después cohortes virtuales síncronas de 3 sesiones, cuya tarea
      final es entregar una app para revisión (es la evidencia de que terminó el taller y lo que
      alimenta el Banco); el autogestivo va al final, con las grabaciones de las cohortes. No
      empezar en autogestivo: sin acompañamiento muchos abandonan en la primera app que falla, y
      sin revisión el Banco se llenaría de apps sin validar (PDA, errores, datos de alumnos).
    - **Excel fácil** (también aplica a ROADMAP 32): autogestivo (la herramienta ya explica cada
      módulo y funciona sin internet) más una sesión virtual de dudas al mes, de 45-60 min,
      registrada en `formacion-docente.html`; lo presencial sigue por el tipo "Excel básico" de
      `asesorias.html`.
    - Por resolver: si un autogestivo puede dar constancia (hoy solo los cursos con
      `Liga_tutorial_constancia` de UNETE la tienen); sin ella la participación suele ser baja.

36. **Cambiar `PANEL_TOKEN` por uno largo** (conocido desde el 1 sep 2026, `docs/QA-NOTES.md #25`;
    vuelto a ver el 20 oct 2026). Es de 4 caracteres y fácil de adivinar en los proyectos revisados
    (Asesorías, Formación Docente, Oficios) y las URL `/exec` están en el repo público.
    Protege solo endpoints de lectura (`oficiosOV`, `cursosMes`, `agendaCursos`, `reportesMes`…),
    pero cualquiera con la URL puede leer nombres de escuelas, folios y cursos. Cambiarlo en
    **todos** los proyectos que lo usan a la vez (backends y quienes los consultan: Bitácora y
    Oficios), porque es el mismo en todos; con uno distinto, la Bitácora y Oficios dejan de traer
    datos. Después, `curl` de lectura con el token nuevo y con el viejo (debe dar `no_autorizado`).
    Desde el 27 nov 2026 también lo usa el proyecto del Ticket de salida (`?action=ticketsPorCct`,
    lo consulta Asesorías para cerrar asesorías): incluirlo en el cambio.

37. **Agenda SEPRN: sustituir el calendario de Outlook de Planeación** (abierto 21 oct 2026).
    Prototipo sin backend publicado en `agenda-prototipo.html` para validarlo con la Subjefatura
    de Planeación. Falta su respuesta sobre campos (incluidos modalidad y alcance, que se
    agregaron), catálogos de oficinas/figuras/sedes, quién captura y fecha límite de corte.
    Versión real acordada con Jorge: Sheet + Apps Script (`agenda-seprn.gs`) en el patrón de
    Ceremonias Cívicas, clave por oficina (Planeación ve y edita todo), tablero público sin datos
    personales, `LockService` + `idEnvio`, columnas por nombre, suscripción `.ics`
    (`ContentService.MimeType.ICAL`) para quien siga en Outlook. Fase 2: ligar cada actividad a
    una meta del reporte mensual y llenar sola la agenda de OTDE con comisiones y visitas
    (`?action=agendaVisitas`). Al tener la versión real, retirar o reemplazar el prototipo.
38. **Evidencias de actividades y difusión en redes** (abierto 21 oct 2026). Idea de Jorge, nadie
    la ha pedido. Etapa de diagnóstico en `docs/DIAGNOSTICO-DIFUSION.md`: validar la plantilla de
    criterios mínimos con el community manager, entrevistar a las 4 personas del grupo de
    WhatsApp de la Dra. Galindo y decidir con la regla del documento (plataforma solo si 2 de 4
    repiten trabajo o pierden información; si no, basta la plantilla para las áreas).
39. ~~**Bitácora: revisar qué falta del mes antes de entregar el reporte**~~ — **construido y
    desplegado el 27 nov 2026** (Bitácora v18-v21, Oficios v15-v16; detalle en `docs/BITACORA.md`
    y `docs/ARCHITECTURE.md §38`). **Probado en vivo el 27 nov** con el periodo 2026-12: revisó
    las 7 fuentes y marcó 8 cosas. Menú "Revisar qué falta del periodo" → pestaña
    "Revisión AAAA-MM", solo lectura. Cambio al diseño: no hicieron falta endpoints nuevos en
    Mantenimiento, Asesorías, Soporte ni Correo (se usan `agendaVisitas`, `reportesMes`,
    `asesoriasMes`, `pendientes`, `soporteMes`, `cursosMes`); solo `?action=comisionesPeriodo` en
    Oficios. Las fuentes se piden en paralelo (`UrlFetchApp.fetchAll`) y cada una falla sola;
    "Generar reporte del mes" salta las fuentes que no alcanza en 4 min. La pregunta "¿Para qué
    es esta comisión?" ya está en `oficios.html` (columna `Para qué es la comisión` de `Numeros`).
    **Queda abierto, sin prisa:**
    - Un reporte de visita con folio que no existe sigue invisible (`reportesMes` lo descarta);
      si la visita estaba programada sale como "sin reporte". Detectarlo pide un cambio chico en
      `mantenimiento.gs`.
    - Correo solo marca las que siguen en "Solicitud recibida", no otros estados intermedios.
    - Las comisiones anteriores al 27 nov no tienen respuesta: se marcan a mano en `Numeros`.
40. ~~**Bitácora: periodos de reporte con fecha de corte en vez de meses de calendario**~~ —
    **construido y desplegado el 20 nov 2026** (Bitácora v15, Correo v31, commit `278a066`;
    detalle en `docs/BITACORA.md` y `docs/ARCHITECTURE.md §36`). **Probado en vivo el 23 nov
    2026** con el reporte de noviembre (1-24 nov, un tardío de octubre entró con nota) y el
    concentrado de Correo con corte. Corrección al diseño: Soporte y Correo
    **no** cambiaron, la bitácora pide los meses calendario del rango y filtra. Diseño original
    (abierto 4 nov 2026): Planeación
    pide el reporte en fechas fijas: noviembre el 24 nov; diciembre el 11 dic, e incluye lo del 25
    al 30 nov. Las de 2027 aún no las tiene Jorge. Diseño acordado:
    - Tabla `Periodo | Fecha de corte | Entregado` en `Config` de la Bitácora, llenada por Jorge.
      Cada periodo empieza el día siguiente al corte anterior. Sin corte registrado se usa el mes
      de calendario y el reporte avisa que falta capturarlo.
    - Cada actividad cae en su periodo por su fecha de inicio; la columna `Mes` pasa a significar
      "periodo de reporte" (mismo formato AAAA-MM).
    - **Regla 3 (confirmada por Jorge):** un periodo marcado "Entregado" se congela; lo que llegue
      tarde (p. ej. un reporte de visita capturado después del corte) entra al siguiente periodo
      abierto con nota.
    - Mantenimiento y Asesorías mandan la fecha de cada visita: la bitácora pide los meses que
      toca el periodo y filtra (sin cambiar esos backends). Formación recorta cada curso al
      periodo en vez del mes. **Soporte y Correo** sí cambian: hoy mandan el resumen ya sumado por
      mes, necesitan `desde`/`hasta`; el concentrado mensual de Correo (N.P. 12) debe seguir el
      periodo.
    - Si no se alcanza: para el 11 dic, generar 2026-11 y 2026-12 y mover a mano las filas del 25
      al 30 nov.

41. **Aulas de medios: mantenimiento por semáforo de equipo** (abierto 4 nov 2026). Escuelas
    reportan equipos más lentos tras el mantenimiento. Ya hecho: `docs/guia-aulas-de-medios.html`,
    `descargas/diagnostico-equipo.bat/.ps1` y documento para la Dra. (detalle en BITACORA, 4 nov).
    Falta:
    - ~~Probar `diagnostico-equipo.bat` en Windows~~ — probado el 5 nov 2026 en una PC real
      (Jorge) y en la VM de pruebas (semáforo VERDE y fila completa en el CSV). Falta ligarlo
      desde algún lugar visible para los técnicos.
    - Rehacer las imágenes de disco por modelo desde una instalación limpia (guía §6).
    - Probar Ruffle con el Banco de Materiales: 231 materiales AS1/2 deberían funcionar, 216 AS3
      hay que probarlos. Si funciona, quitar Flash Player y el Firefox viejo de la receta.
    - Cambiar Toolwiz Time Freeze por Reboot Restore Rx en las imágenes nuevas.
    - Segunda fase: campos nuevos en `reporte-visita.html` + `mantenimiento.gs` (equipos por
      semáforo, RAM, tipo de disco, sistema instalado, congelado sí/no, tiempo de arranque).
      Columnas en su bloque de `ENCABEZADOS_MAN_REPORTES`; publicar `.html` antes que `.gs`.
    - Seguimiento del kit de mantenimiento: fuera del repo, en
      `~/Proyectos/trabajo/aulas-medios-incidente/NOTAS.md`.

42. **Correo: función de quien pide en los 5 trámites** (abierto 23 nov 2026). Planeación quiere
    que el concentrado del N.P. 12 diga la función de cada persona (docente, director,
    supervisor…), no "figuras educativas". Hoy solo Alta de cuenta pide `Función`. Propuesta,
    pendiente de que Jorge decida:
    - Hacia adelante: campo `Función` en Cambio de contraseña, Eliminar método de autenticación,
      Cambio + eliminación e Incidencias de `correo.html` (`otdePoblarFuncion()`), columna en el
      bloque del solicitante de `encabezadosCorreo_()` (Config.gs); publicar `.html` antes que
      `.gs`.
    - Hacia atrás (folios ya atendidos): cruzar `Correo Institucional` contra la hoja de Alta;
      deducir del CCT cuando es supervisión o Subdirección; lo demás lo llena Marcos o sale como
      "Función no registrada". Nunca inventarla.
    - Después: concentrado con tabla/gráfica por función y "Beneficiarios" de la fila
      `CORREO:<periodo>` de la Bitácora desglosado por función.
    - **Salida del compromiso (24 nov 2026, decisión de Jorge):** en vez de la función, la columna
      "Beneficiarios" de `CORREO:<periodo>` se describe por centro de trabajo
      (`bitCorreoBeneficiarios_` en `bitacora.gs`, con el `cct` y la `zona` que ahora manda
      `?action=correoMes`): "15 solicitudes atendidas / 12 escuelas / 1 supervisión escolar / 1
      jefatura de sector / 1 Subdirección / 13 zonas escolares de 9 sectores". "Docentes" para
      todos se descartó porque sería falso. Lo de arriba (campo `Función` en los 4 trámites) queda
      abierto por si Planeación insiste en la función.

43. **Membrete: que la tabla de firmas no se parta entre hojas** (abierto 24 nov 2026). En
    `ACF-2627-002` la tabla de `MBT_FIRMAS` cayó al final de la página 2 y la última línea del
    cargo y el pie se fueron a una hoja 3. `DocumentApp` no puede impedirlo; la API de Docs sí
    (`updateTableRowStyle` con `preventOverflow: true` en la fila de firmas). Eso exige el
    servicio avanzado Docs en el manifiesto de `correo` y `formacion-docente`, y `desplegar.sh`
    no toca el manifiesto remoto. Mientras, como el concentrado ya es un Doc, se corrige a mano
    con un salto de página antes de "VALIDÓ".
44. **Instalador de Office: Office 2016 no arranca en Windows de 32 bits** (abierto 24 nov 2026).
    El paquete `Office2016_OTDE.7z` sí es de 32 bits (`office32.es-es`, `office32ww.msi`), pero el
    lanzador que lleva el EXE (`setup_2016.exe` y `setup.dll`, iguales a los de
    `Instalador_Office_2016/`) es de 64 bits: en Windows de 32 bits Windows lo rechaza con código
    216, **después** de bajar 830 MB y desinstalar el Office previo. Confirmado en `15FIZ0226B`
    el 24 nov. Windows 10 de 32 bits ya tiene salida (2019 de 32 bits en la v4.2, ítem 30);
    **Windows 7 y 8/8.1 de 32 bits no tienen ninguna**, porque el instalador los manda a 2016.
    Arreglo: conseguir `setup.exe` y `setup.dll` de 32 bits del medio original de Office 2016 por
    volumen (carpeta x86 del ISO de VLSC, o el medio que haya dado SEIEM), empaquetarlos aparte
    y elegirlos según `WIN64`. Mientras, una v4.x podría revisar la arquitectura antes de
    descargar y cortar con un aviso claro en vez de desinstalar y fallar. Antes, contar en
    `Registro_Instalaciones` cuántos equipos hay con Windows 7/8 de 32 bits (desde la v4.2 la
    columna "Datos del equipo" lo dice) para ver si vale la pena.

45. ~~**Asesorías: aceptar la fecha programada escrita como texto**~~ — **desplegado el 2 dic 2026**
    (Asesorías v24, `aseFechaProgramadaComoDate_()`, también en `asesoriasMes`; los dos riesgos
    menores de abajo también quedaron resueltos; prueba `ejemplos/fechas-asesorias-2dic.js`).
    Falta que Jorge corra "Aplicar validación y semáforo" en la hoja. Historia: (abierto 27 nov
    2026, revisor de Apps Script). `aseAgendaVisitas_()` y `aseCerrarConTickets_()` exigen que `Fecha programada de
    visita` sea `Date`, y la columna no tiene `requireDate`. Hoy Nancy captura fechas reales, pero
    una escrita como texto haría que la asesoría no se cierre con los tickets y desaparezca del
    resumen de Oficios y de la revisión de la Bitácora (lo que pasó en Mantenimiento,
    `docs/QA-NOTES.md #64`). Arreglo: copiar `manFechaProgramadaComoDate_()` como
    `aseFechaProgramadaComoDate_()`, usarla en los dos lugares y agregar `requireDate` con aviso a
    la columna en `aseConfigurarValidacionYSemaforo_()`; probar con `/probar-gs`. De paso, riesgos
    menores del mismo revisor: en los dos cierres automáticos el "Sí" de la notificación se pone
    aunque el correo falle en silencio (QA #8/#40), y dos folios del mismo CCT y día se cerrarían
    los dos con todos los tickets.

46. **Identidad visual sin fotos: silueta real de la región, animación y glifos** (abierto 27 nov
    2026, Jorge). Prototipo en `academica.html`: clase `.hero-region` + `images/region-trazo.svg`,
    sacado del mapa esquemático de `index.html` (polígonos aproximados con huecos). Orden acordado:
    1) trazar la silueta con límites municipales reales (INEGI) y regenerar `region-trazo.svg` y el
    mapa de la portada con ella; 2) animarla con CSS/SVG sin librerías (trazo que se dibuja,
    municipios que se encienden, enlace mapa ↔ lista en la portada, respetar
    `prefers-reduced-motion`); 3) extender `.hero-region` a los demás heroes; 4) glifos
    toponímicos de los códices por municipio (dominio público; Neza con el coyote del tlatoani),
    cuidando que no parezcan emblema municipal (decisión del 19 oct: sin marcas de gobierno).
    Monumentos (Coyote, Guerrero Chimalli) quedan para después: necesitan fotos o ilustrador,
    validar cuál representa a cada municipio con la Dra. Galindo y confirmar con Jurídico la
    reproducción de obras de autores vivos.

47. **Instalador de Office: firma digital para que SmartScreen no lo bloquee** (abierto 30 nov
    2026, reporte de un usuario con video). Edge mostraba "no se descarga habitualmente… Editor:
    Desconocido" con "Eliminar" como botón principal; el usuario lo bajó 5 veces. No es virus: es
    reputación. El `.exe` no lleva firma y cada versión nueva (v4.2, 24 nov) arranca sin
    reputación. Hecho: la guía de `otde.html` explica los dos avisos (descarga y apertura).
    Pendiente: 1) Jorge sube el `.exe` al portal de envíos de Microsoft (WDSI, "Submit a file" como
    desarrollador de software, falso positivo de SmartScreen); 2) evaluar con costo real un
    certificado de firma de código a nombre de la institución o el servicio de firma en la nube de
    Microsoft (confirmar si acepta organizaciones de México). Mientras no haya firma: no cambiar el
    `.exe` sin necesidad, porque cada cambio reinicia la reputación.

48. ~~**Asesorías: el aviso de fecha programada marca "Sí" aunque el correo falle**~~ — **desplegado
    el 2 dic 2026** (Asesorías v25-v26; Mantenimiento v34-v35 tenía lo mismo en cierre, rechazo,
    fecha y técnico; Soporte v14 en el cierre). Además, aviso emergente en la hoja cuando un correo
    no sale (los 3 y Correo v39). Falta confirmar que el aviso le aparece a quien edita (no solo a
    Jorge). Historia: (abierto 2 dic 2026, revisor de Apps Script). `aseOnEditProgramacion` pone `Notificación de fecha programada
    enviada` = Sí después de `aseNotificarFechaProgramada()`, que se traga el error. Mismo defecto
    de `docs/QA-NOTES.md #8` que v24 corrigió en el cierre: que la función regrese `true`/`false`
    como `aseNotificarCierre()` y solo marcar si salió. Revisar si Mantenimiento tiene lo mismo.
49. **SIIPEO: claves de acceso de las escuelas** (abierto 2 dic 2026). Programa nuevo asignado a
    OTDE. Hoy: los sectores piden por WhatsApp, Jorge sube el CCT al Excel compartido de CoEEE y ahí
    CoEEE contesta la clave nueva o avisa que la contraseña ya va al correo institucional de la
    escuela. **Decisión de Jorge: no construir nada ni agregar formatos hasta que CoEEE precise el
    proceso** (el Excel de CoEEE ya guarda CCT, fecha y respuesta). Siguiente paso: mandar a CoEEE
    las 6 preguntas redactadas el 2 dic (quién puede pedir, qué datos, si la contraseña siempre va al
    correo institucional y qué pasa si la escuela no tiene acceso, tiempos de respuesta, si el Excel
    sigue siendo el canal, si cuenta para el reporte de Planeación). Con la respuesta, evaluar un
    trámite tipo `correo.html` (folio, Oficina Virtual, Bitácora).
50. **Excel fácil: siguientes mejoras** (abierto 2 dic 2026, después de las del módulo 4). Por
    utilidad: (a) módulo nuevo "Comparar dos listas" (quién está en una y no en otra, traer datos
    de una a otra sin BUSCARV: inscritos contra asistentes, plantilla contra SIGEE); (b) módulo 3,
    botón "Corregir lo seguro" que entregue el archivo con los valores corregidos sugeridos
    (mayúsculas, espacios, invisibles, guiones); (c) pasar el resultado de un módulo al siguiente
    sin descargar y volver a cargar (filtrar la zona → combinar oficios); (d) decir en pantalla
    cómo sacar PDF (un solo documento → Word → Guardar como PDF). En celular la columna "Cómo se
    escribe" del módulo 4 queda fuera de vista (hay que deslizar la tabla). Antes de (a), escuchar
    en la asesoría qué tareas les quitan tiempo.
51. **Correo: altas de quien ya tiene cuenta e incidencias que son cambio de contraseña** (idea
    de Jorge, 7 dic 2026, sin construir). Dos problemas: (1) muchos docentes que ya tienen cuenta
    (la olvidaron) piden Alta y SIGEE la rechaza; (2) muchos llenan Incidencia cuando es un
    Cambio de contraseña. Jorge pensaba quitar Incidencia, pero hace falta una salida para las
    credenciales que fallan de origen. Propuesta:
    - **(A) Buscador "¿Ya tengo cuenta?" con el padrón.** Sí hay padrón: las cuentas se crearon en
      la Subdirección y SIGEE las exporta a Excel (solo faltan quienes llegaron de otra región,
      p. ej. de Ecatepec: pocos). El export va a una hoja privada (`Padron_Correo`: RFC, CURP,
      correo, fecha) del Sheet de Correo, actualizada cada mes; **nunca en el repo**. Endpoint
      `?action=buscarCuenta&rfc=` que regresa solo `{tiene, correoParcial}` (`jo***@dominio`),
      nunca el correo completo ni contraseña. Primer paso de `correo.html`: RFC → si tiene cuenta,
      ve el parcial y pasa a Cambio de contraseña / Eliminar autenticación; si no, a Alta con el
      RFC ya escrito. **El docente no escribe su correo**: en Cambio/Reset/CYR, si el RFC está en
      el padrón, el campo "Correo institucional (el que ya tienes)" (`correo.html:303`, `:393`,
      `:496`) se oculta y el backend escribe el correo completo en la hoja para Marcos; si no está,
      el campo vuelve a pedirse. Una Alta con RFC del padrón se marca "Ya tiene cuenta" para
      Marcos, sin rechazarse sola (el padrón puede estar desfasado).
    - **(B) Motivo de rechazo "Ya tiene cuenta"** en `SEG_MOTIVOS`
      (`apps-script/correo/Seguimiento.gs`), con correo que liga a Cambio de contraseña; ajustar
      el texto "Repetidas, de otro nivel…" de `ConcentradoMensual.gs`. Preguntar a Marcos si SIGEE
      deja convertir la alta en cambio con los mismos datos, sin otro formulario.
    - **(C) Incidencia: no quitarla, acotarla** a "la cuenta que te acabamos de entregar no
      funciona": pide el folio `OTDE-ALT-`/`OTDE-CAM-`/`OTDE-CYR-` y el backend valida que esté
      entregado; sin folio → Cambio de contraseña. Reescribir su descripción (`correo.html:590`,
      hoy "¿Ya tienes cuenta pero el usuario o la contraseña que te dimos no funcionan?", que suena
      a cambio de contraseña). Preguntar a Marcos qué incidencias de origen ve de verdad.

Los 3 backends de Correo/Mantenimiento/Asesorías ya se desplegaron (6 ago 2026) — ver
`docs/BITACORA.md` para el detalle. Ver `CLAUDE.md` §"Pendientes vigentes" para lo que sigue
abierto de esa entrega (decisión de notificación de cierre de ticket, limpieza de función
temporal en Apps Script).

**Nota de caché:** tras un push a `main`, GitHub Pages tarda 5-10 min en propagar el CSS. Hacer Cmd+Shift+R para invalidar caché del navegador.

**Nota de pruebas locales:** el sandbox de este asistente tiene salida real a internet (confirmado — `script.google.com` responde de verdad), así que probar endpoints de Apps Script con `curl` o desde un navegador headless ejecuta `doPost` en producción de verdad. Para pruebas de UI sin riesgo, interceptar la llamada de red (`page.route()` en Playwright) en vez de dejarla llegar al backend real.
