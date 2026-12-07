# Cuestionario inicial

Se usa **solo si el proyecto no tiene `design.json`**. Si ya existe, leerlo y no preguntar de nuevo.

Hacer **una sola ronda** con AskUserQuestion: hasta 4 preguntas, con opciones concretas. Lo que se pueda deducir del pedido o del código no se pregunta.

| # | Pregunta | Opciones sugeridas |
|---|----------|--------------------|
| 1 | ¿Cómo se llama la app o el sitio? | Texto libre (si el pedido ya lo dice, no preguntar) |
| 2 | ¿Qué color de marca usamos? | Azul `#1d4f91` · Naranja `#c2410c` · Verde azulado `#0f766e` · Violeta `#6d28d9` · Otro (hex) |
| 3 | ¿Qué páginas necesitás? (multiselect) | Dashboard/app · Formulario en pasos · Landing · Login |
| 4 | ¿Quién la usa principalmente? | Solo yo · Mi equipo/clientes · Público general |

La pregunta 4 define la densidad y el tono:
- **Solo yo / equipo:** más densidad, menos explicaciones.
- **Público general:** más aire, textos más guiados y una landing más vendedora.

## Después de responder
```bash
S=~/.claude/skills/web-design/scripts
node $S/new-page.mjs init --name "<nombre>" --brand "<hex>" --types dashboard,login --audience "<respuesta 4>"
```
Si `init` avisa que el color no cumple AA, ofrecer el tono sugerido antes de seguir (no usar `--force` sin preguntar).

## design.json (referencia)
```json
{
  "name": "Mis finanzas",
  "brand": "#1d4f91",
  "logo": null,
  "pageTypes": ["dashboard", "login"],
  "audience": "Solo yo",
  "lang": "es-AR",
  "skillVersion": "1.0.0"
}
```
- `logo`: ruta a un SVG o PNG propio. Si es `null`, se usa el ícono dentro del cuadrado de marca.
- `skillVersion`: indica con qué versión de la skill se generaron los assets. Si es menor que `VERSION` de la skill, proponer `new-page.mjs update`.
