# Cambios

## 1.0.1 — 2026-12-09
- Arreglo: los modales (`.dialog`) aparecían arriba a la izquierda en desktop porque el reset `* { margin: 0 }` les sacaba el centrado nativo. Ahora tienen `margin: auto` (en mobile siguen saliendo de abajo, como hoja).

## 1.0.0 — 2026-12-07
- Versión inicial del diseño estándar.
- Tokens con modo claro/oscuro (`light-dark()`) y marca configurable con `--brand`.
- Switch de tema obligatorio en la topbar, con la elección guardada y sincronizada entre pestañas.
- Componentes: botones, campos, segmentado, tarjetas, KPIs, badges, filtros, tabla que pasa a tarjetas en mobile, gráficos HTML, avisos, modal (hoja en mobile), toasts, stepper, estado vacío, skeleton, topbar, barra inferior, login y landing.
- `ui.js` declarativo: toasts, confirmación con "Deshacer", validación accesible, wizard, modales y contraseña.
- Plantillas: dashboard, form-wizard, landing, login, styleguide y email.
- Scripts: `new-page.mjs` (init, scaffolding y update), `check-brand.mjs`, `audit.mjs` (axe WCAG 2.2 AA + tamaño táctil + desborde) y `screenshots.mjs`.
- Referencias: guías, checklist, cuestionario inicial y microcopy rioplatense.
