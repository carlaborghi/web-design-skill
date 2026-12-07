# Guías del diseño estándar

Reglas que toda página tiene que cumplir. Si una regla choca con un pedido explícito, gana el pedido y se avisa.

## 1. Base técnica
- **HTML + CSS + JS planos.** Sin frameworks de CSS ni librerías de componentes.
- **Orden de carga:** `theme-init.js` (sin defer) → `tokens.css` → `brand.css` → `base.css` → `components.css` → `app.css` → `ui.js` (defer).
- **Assets del sistema:** `tokens.css`, `base.css`, `components.css`, `ui.js` y `theme-init.js` no se editan en el proyecto. Se actualizan con `new-page.mjs update`. Lo propio del proyecto va en `assets/app.css`.
- **Compatible con CSP:**
  - Sin `style="..."` ni `<script>` inline.
  - Los valores dinámicos (barras, progreso) se pasan con `data-value` y `ui.js` los convierte en `--value`.
  - Excepción: los emails.
- **Tokens:** usar siempre `var(--token)`. Nunca hex, px de color ni sombras sueltas en `app.css`. Si falta un token, se agrega a la skill (nueva versión), no al proyecto.

## 2. Responsive (mobile-first)
- **Breakpoints:** `640px` (mobile ↔ tablet) y `1024px` (desktop). No inventar otros salvo que el contenido lo pida.
- **Grillas fluidas:** `repeat(auto-fit, minmax(min(Npx, 100%), 1fr))`. En grids anidadas usar `minmax(0, 1fr)` para evitar desbordes.
- **Navegación:**
  - **Apps:** topbar con pestañas en desktop. En mobile, barra inferior fija de hasta 5 ítems; si hay una acción principal, va al centro como botón flotante.
  - **Landings:** links en la topbar en desktop. En mobile se ocultan y queda solo el CTA.
- **Tablas:** usar `.table.stack-mobile` con `data-mobile="main|meta|amount|end|hide"`. En mobile se convierten en tarjetas. Nunca forzar scroll horizontal de toda la página.
- **Modales:** en mobile salen desde abajo, como una hoja.
- **Campos:** en mobile van a `16px` para que iOS no haga zoom (ya está en `base.css`).
- **Safe areas:** respetar `env(safe-area-inset-*)` en elementos fijos (ya está en la barra inferior).
- **Verificación:** sin desborde horizontal en 390px.

## 3. Claro / oscuro (obligatorio)
- **Switch en la topbar:** toda página con topbar lleva el switch `[data-theme-toggle]`. En el login va arriba a la derecha.
- **Comportamiento:** sin elección guardada, sigue al dispositivo. La elección se guarda en `localStorage` y se sincroniza entre pestañas.
- **Colores:** se definen con `light-dark()` en `tokens.css`. No usar `@media (prefers-color-scheme)` en el proyecto.
- **Contraste:** las imágenes y gráficos tienen que verse bien en los dos modos. Para texto de marca sobre fondos oscuros usar `--brand-text`.

## 4. Color
- **Marca:**
  - Lo único que cambia por proyecto es `--brand`, que se define en `design.json`.
  - Tiene que pasar `check-brand.mjs` (AA en claro y oscuro).
  - Se usa en: botón primario, pestaña activa, KPI destacado, foco y links.
  - No usarla para decorar.
- **Variantes de marca:**
  - `--brand-soft`: fondos suaves.
  - `--brand-on-soft`: texto sobre `--brand-soft`.
  - `--brand-text`: marca usada como texto o borde.
  - `--brand-strong`: hover.
- **Semántica fija:**
  - **Verde (`--ok`):** solo positivos (ingresos, éxito, pagado).
  - **Rojo (`--bad`):** solo negativos (gastos, error, vencido).
  - **Ámbar (`--warn`):** atención o pendiente.
  - **`--info`:** informativo.
  - Nunca usar estos colores para decorar.
- **No depender solo del color:** acompañar con texto, signo (+/−) o ícono.
- **Contraste:** AA (4,5:1 para texto, 3:1 para elementos grandes y bordes de controles).
- **Opacidad:** no usar opacidad sobre el texto; usar los tokens `--muted` o `--on-brand`.

## 5. Tipografía
- **Fuente:** `system-ui` (carga instantánea).
- **Escala:** `--text-xs` 12 · `sm` 13 · `base` 15 · `md` 18 · `lg` 22 · `xl` 28 · `2xl` 36 · `display` 56 (fluidas con `clamp`). No usar tamaños sueltos.
- **Pesos:** 400, 500, 600 y 700. No usar otros (nada de 650).
- **Números:** cifras tabulares (ya está en `body`), alineados a la derecha en tablas (`.num`).
- **Montos:** espacio duro entre el signo y el número (`$&nbsp;1.234`). Formato es-AR: punto de miles y coma decimal.
- **Fechas:** `dd/mm` o `dd/mm/aaaa`; "5 de diciembre" en textos.
- **Títulos:** `text-wrap: balance` (ya está). Largo de línea de 45 a 75 caracteres en textos corridos.

## 6. Espaciado, forma y profundidad
- **Espaciado:** base de 4px (`--space-1` a `--space-16`).
- **Radios:** `--radius-sm` 10 (controles), `--radius-md` 14 (tarjetas) y `--radius-lg` 20 (modales y hero).
- **Sombras:** `--shadow-sm`, `--shadow-md` (tarjetas) y `--shadow-lg` (menús, modales y toasts).
- **Contenedores:** `--container` de 1160px para apps y landings; `--container-narrow` de 720px para formularios y textos.

## 7. Interacción y accesibilidad (WCAG 2.2 AA)
- **Área táctil:** mínimo `44×44px` (`--tap-min`). Si se ve más chica, extender el área con `::after`, como en `.pill`.
- **Foco:** todo control tiene foco visible (`:focus-visible` ya resuelto). No sacar el outline sin reemplazarlo.
- **Formularios:**
  - Cada campo tiene `<label>` visible.
  - Ayuda y error van conectados con `aria-describedby`; el id del error termina en `-err`.
  - Se valida al enviar, con foco en el primer error y un mensaje que explique cómo corregirlo.
  - Usar `autocomplete` e `inputmode` correctos.
- **Feedback:**
  - Nunca `alert()` ni `confirm()`: usar `UI.toast()` y `UI.confirm()` o `[data-confirm]`.
  - Las acciones destructivas piden confirmación u ofrecen "Deshacer".
- **Íconos:** SVG de trazo del sprite (`<svg class="icon"><use href="#i-..."/></svg>`). Sin emojis como íconos. Los botones con solo ícono llevan `aria-label`.
- **Gráficos:** `role="img"` con un `aria-label` que diga la conclusión, no solo "gráfico".
- **Movimiento:** se respeta `prefers-reduced-motion` (ya está en `base.css`). Animaciones cortas (120 a 200ms) y nunca necesarias para entender algo.
- **Idioma y textos:** `lang="es"` y textos en español rioplatense con voseo (ver `microcopy.md`).

## 8. Performance y SEO básico
- **Imágenes:**
  - `loading="lazy"` debajo del primer pantallazo, `width` y `height` declarados, y `srcset` y `sizes` cuando corresponda.
  - Formatos AVIF o WebP.
  - Atributo `alt` descriptivo, o `alt=""` si la imagen es decorativa.
- **Fuentes:** no agregar fuentes web salvo pedido explícito (y en ese caso, `font-display: swap` y solo los pesos usados).
- **JS:** el mínimo necesario y siempre con `defer`.
- **En cada página:**
  - `<title>` único, `<meta name="description">`, `meta viewport` y `lang`.
  - Un solo `h1`.
  - Jerarquía de encabezados sin saltos.
  - Landmarks: `header`, `nav`, `main` y `footer`.
- **Para landings:** agregar Open Graph (`og:title`, `og:description`, `og:image`).

## 9. Emails y PDF
- **Emails:** plantilla `email.html`, con tablas y estilos inline. Mismos colores y marca que la web.
- **PDF y gráficos:** usar los valores de `assets/tokens.json`. No copiar colores a mano.
