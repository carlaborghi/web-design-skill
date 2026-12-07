---
name: web-design
description: Diseño estándar de Carla para páginas web responsive (desktop y mobile) con HTML, CSS y JS planos, modo claro/oscuro con switch y accesibilidad WCAG 2.2 AA. Usar SIEMPRE que se pida "diseño estándar" o "seguir el diseño estándar", y al crear o rediseñar cualquier página web, landing, dashboard, panel, login o formulario web, aunque no se nombre la skill. Incluye plantillas, componentes, scaffolding, validador de color de marca, auditoría automática y capturas.
---

# Diseño estándar (web-design)

Sistema visual para todas las páginas web. **Tokens + componentes + plantillas + scripts de verificación.**
Versión: ver `VERSION`. Rutas relativas a `~/.claude/skills/web-design/`.

## Flujo (seguir en orden)

1. **Config del proyecto.** Si existe `design.json`, leerlo y no preguntar. Si no existe, leer `references/intake.md`, hacer el cuestionario (una sola ronda) y correr `init`.
2. **Scaffolding.** No escribir CSS base a mano:
   ```bash
   S=~/.claude/skills/web-design/scripts
   node $S/new-page.mjs <dashboard|form-wizard|landing|login|styleguide|email> [--file x.html] [--title "..."]
   ```
   El comando copia los assets del sistema a `assets/`, genera `brand.css` y el favicon, y crea la página.
3. **Contenido.** Reemplazar los datos de ejemplo de la plantilla por los reales.
   - Para ver qué componentes hay, abrir `templates/styleguide.html` (o generarlo con `new-page.mjs styleguide`). Usar los componentes que ya existen antes de crear nuevos.
   - Leer `references/guidelines.md` antes de crear un componente nuevo o tomar una decisión de layout.
   - Para textos de la interfaz, usar `references/microcopy.md`.
   - Los estilos propios del proyecto van solo en `assets/app.css`, siempre con tokens.
4. **Verificación.** Seguir `references/checklist.md`:
   - `node $S/audit.mjs *.html`: tiene que terminar sin errores.
   - `node $S/screenshots.mjs *.html`: mirar las capturas de `.design-check/`.
5. **Entrega.** Abrir en Chrome (`open -a "Google Chrome" <archivo>`) y contar qué se supuso y el resultado de la auditoría.

## Reglas que no se negocian
- **Responsive mobile-first.** Breakpoints de 640 y 1024. Sin desborde en 390px. Barra inferior en mobile para las apps.
- **Switch claro/oscuro** (`[data-theme-toggle]`) en toda topbar. Los colores salen solo de tokens (`light-dark()`).
- **Marca:** solo `--brand` cambia por proyecto y tiene que pasar `check-brand.mjs`. Verde = positivo y rojo = negativo; nunca decorativos.
- **Accesibilidad:**
  - Áreas táctiles de 44px o más, foco visible y labels en todos los campos.
  - Errores conectados con `aria-describedby` (id terminado en `-err`).
  - Contraste AA en los dos modos.
- **Feedback:** sin `alert()` ni `confirm()`. Usar `UI.toast`, `UI.confirm` o `[data-confirm]`, con "Deshacer" en las acciones destructivas.
- **Compatible con CSP:** sin `style=""` ni scripts inline (los valores dinámicos van con `data-value`).
- **Íconos:** SVG del sprite (`#i-*`), sin emojis.
- **Formato es-AR:** `$&nbsp;1.234,56`, cifras tabulares a la derecha y textos en rioplatense con voseo.

## Archivos
| Ruta | Para qué |
|---|---|
| `assets/tokens.css` | Colores (claro/oscuro), tipografía, espaciado, radios y sombras |
| `assets/base.css` · `components.css` | Reset y accesibilidad · todos los componentes |
| `assets/ui.js` | Toasts, confirmación, tema, validación, wizard y modales (declarativo con `data-*`) |
| `assets/theme-init.js` | Aplica el tema guardado antes de pintar |
| `assets/icons.svg` | Sprite de íconos (lo inyecta `new-page.mjs`) |
| `assets/tokens.json` | Tokens en hex para PDF, gráficos y emails |
| `templates/*.html` | dashboard, form-wizard, landing, login, styleguide y email |
| `references/` | guidelines, checklist, intake y microcopy |
| `scripts/` | new-page, check-brand, audit y screenshots (Node + Chrome instalado) |

## Notas
- **Primera vez en una máquina:** `npm install --prefix ~/.claude/skills/web-design/scripts`. No descarga navegadores: usa Google Chrome.
- **Actualizar assets** de un proyecto a la versión actual de la skill: `node $S/new-page.mjs update`.
- **Proyectos con otro stack** (por ejemplo Next con Tailwind):
  - Respetar el stack del proyecto.
  - Aplicar los mismos tokens (copiar `tokens.css` y mapearlo en `@theme`), las reglas y la verificación.
  - No migrar de stack sin preguntar.
- **Cambios a la skill:** se hacen en una rama, con un `VERSION` nuevo (semver) y una entrada en `CHANGELOG.md`.
