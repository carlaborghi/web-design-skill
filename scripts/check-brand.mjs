#!/usr/bin/env node
/* Verifica que un color de marca cumpla contraste WCAG AA en claro y oscuro.
   Uso: node check-brand.mjs "#c2410c" [--json]
   Si no pasa, propone el tono más cercano (misma tonalidad) que sí cumple.
   Sale con código 1 si falla. */

const LIGHT_BG = '#f5f5f3';
const LIGHT_SURFACE = '#ffffff';
const DARK_BG = '#111110';
const DARK_SURFACE = '#1a1a19';
const ON_BRAND = '#ffffff';
const AA = 4.5;

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
};
const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// OKLab (para reproducir color-mix(in oklab, ...) de tokens.css)
function toOklab(hex) {
  const [r, g, b] = hexToRgb(hex).map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function fromOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return rgbToHex([
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(fromLinear));
}
function mix(hexA, hexB, weightA) {
  const A = toOklab(hexA), B = toOklab(hexB);
  return fromOklab(A.map((v, i) => v * weightA + B[i] * (1 - weightA)));
}

// Igual que tokens.css: --brand-text en oscuro = color-mix(in oklab, brand 45%, white)
const brandTextDark = (brand) => mix(brand, '#ffffff', 0.45);

function evaluate(brand) {
  const checks = [
    { id: 'on-brand', what: 'Texto blanco sobre botón de marca', ratio: contrast(ON_BRAND, brand) },
    { id: 'text-light', what: 'Marca como texto/link sobre fondo claro', ratio: Math.min(contrast(brand, LIGHT_BG), contrast(brand, LIGHT_SURFACE)) },
    { id: 'text-dark', what: 'Marca (aclarada) como texto sobre fondo oscuro', ratio: Math.min(contrast(brandTextDark(brand), DARK_BG), contrast(brandTextDark(brand), DARK_SURFACE)) },
  ];
  checks.forEach((c) => { c.ratio = Math.round(c.ratio * 100) / 100; c.pass = c.ratio >= AA; });
  return checks;
}

// Busca el tono más cercano que pase todo: oscurece (o aclara) en OKLab sin cambiar la tonalidad
function suggest(brand) {
  const [L, a, b] = toOklab(brand);
  for (let step = 1; step <= 60; step++) {
    for (const dir of [-1, 1]) {
      const candidate = fromOklab([L + dir * step * 0.01, a, b]);
      if (evaluate(candidate).every((c) => c.pass)) return candidate;
    }
  }
  return null;
}

const args = process.argv.slice(2);
const brand = args.find((a) => /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(a));
if (!brand) {
  console.error('Uso: node check-brand.mjs "#1d4f91" [--json]');
  process.exit(2);
}
const hex = brand.startsWith('#') ? brand.toLowerCase() : '#' + brand.toLowerCase();
const checks = evaluate(hex);
const ok = checks.every((c) => c.pass);
const suggestion = ok ? null : suggest(hex);

if (args.includes('--json')) {
  console.log(JSON.stringify({ brand: hex, ok, checks, suggestion, brandTextDark: brandTextDark(hex) }, null, 2));
} else {
  console.log(`Color de marca ${hex} — mínimo AA ${AA}:1`);
  for (const c of checks) console.log(`  ${c.pass ? '✔' : '✘'} ${c.what}: ${c.ratio}:1`);
  if (ok) console.log('Resultado: cumple AA en claro y oscuro.');
  else if (suggestion) {
    console.log(`Resultado: NO cumple. Tono sugerido más cercano: ${suggestion}`);
    for (const c of evaluate(suggestion)) console.log(`  ✔ ${c.what}: ${c.ratio}:1`);
  } else console.log('Resultado: NO cumple y no hay un tono cercano que sirva. Elegí otro color.');
}
process.exit(ok ? 0 : 1);
