# Checklist antes de entregar

Correr desde la raíz del proyecto (`S=~/.claude/skills/web-design/scripts`).

## Automático (obligatorio)
1. `node $S/audit.mjs <páginas.html>`. Tiene que terminar en **"Resultado: sin errores"**. Si hay avisos (⚠) de tamaño táctil, corregirlos salvo que haya un motivo.
2. `node $S/screenshots.mjs <páginas.html>`. **Mirar** las capturas de `.design-check/` (mobile y desktop × claro y oscuro) con la herramienta Read, buscando:
   - Textos cortados, superposiciones o elementos pegados al borde.
   - Jerarquía clara: un solo foco por pantalla y la acción principal visible.
   - Modo oscuro sin fondos blancos sueltos ni imágenes ilegibles.
3. `node $S/check-brand.mjs <hex>` si cambió el color de marca.

## Manual (rápido)
- [ ] Navegación con teclado (Tab, Shift+Tab, Enter, Esc): todo se alcanza, el foco se ve y los modales se cierran con Esc.
- [ ] El switch claro/oscuro funciona y la elección se mantiene al recargar.
- [ ] Formularios: enviar vacío muestra los errores y pone el foco en el primero; al corregir, el error desaparece.
- [ ] Las acciones destructivas piden confirmación u ofrecen "Deshacer".
- [ ] No hay `alert()`, `confirm()`, `style="..."`, colores hex ni emojis como íconos en el código del proyecto.
  Verificar con: `grep -nE 'alert\(|confirm\(|style="|#[0-9a-fA-F]{3,6}\b' *.html assets/app.css`
- [ ] Hay `<title>`, `description`, un solo `h1` y `lang="es"`.
- [ ] Los montos van con `$&nbsp;`, las cifras están alineadas a la derecha y el formato es es-AR.
- [ ] Los textos están en rioplatense, con el tono de `microcopy.md`.

## Al terminar
- Abrir la página en Chrome: `open -a "Google Chrome" <archivo o URL>`.
- Avisar qué se supuso, qué quedó con contenido de ejemplo y el resultado de la auditoría.
