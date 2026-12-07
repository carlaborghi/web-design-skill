#!/usr/bin/env node
/* Auditoría de accesibilidad y responsive.
   Uso: node audit.mjs <archivo.html | url> [más páginas...] [--json]
   Revisa en mobile/desktop × claro/oscuro:
     - axe-core con reglas WCAG 2.0/2.1/2.2 A y AA (contraste, labels, roles, etc.)
     - Tamaño táctil: error si < 24px (WCAG 2.5.8 AA), aviso si < 44px en mobile
     - Desborde horizontal y errores de JavaScript
   Sale con código 1 si hay errores. */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { VIEWPORTS, SCHEMES, resolveTargets, launch, openPage } from './lib.mjs';

const require = createRequire(import.meta.url);
let axeSource;
try {
  axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
} catch {
  console.error('✘ Faltan dependencias. Corré una vez: npm install --prefix ~/.claude/skills/web-design/scripts');
  process.exit(2);
}

const argv = process.argv.slice(2);
const asJson = argv.includes('--json');
const targets = argv.filter((a) => !a.startsWith('--'));
if (!targets.length) { console.error('Uso: node audit.mjs <archivo.html | url> [--json]'); process.exit(2); }

// Corre dentro de la página: busca controles con área táctil chica
function tapTargets() {
  const sel = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=switch], [role=tab], [tabindex]:not([tabindex="-1"])';
  const out = [];
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest('[hidden], dialog:not([open])')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    // Excepción WCAG: links dentro de un texto
    if (el.tagName === 'A' && cs.display === 'inline' && el.parentElement.closest('p, li, span, dd, label')) continue;
    // Inputs nativos chicos dentro de un <label> clickeable: cuenta el label
    let rect = r;
    let hit = el;
    if ((el.type === 'checkbox' || el.type === 'radio') && el.closest('label')) { hit = el.closest('label'); rect = hit.getBoundingClientRect(); }
    // Área táctil extendida con ::after (por ejemplo, .pill y .segmented)
    const after = getComputedStyle(hit, '::after');
    let extra = 0;
    if (after.content !== 'none' && after.position === 'absolute') extra = Math.max(0, -parseFloat(after.top) || 0) * 2;
    const w = rect.width, h = rect.height + extra;
    const size = Math.min(w, h);
    if (size < 44) {
      const name = (el.getAttribute('aria-label') || el.textContent || el.name || el.id || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      const id = el.id ? '#' + el.id : el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '';
      out.push({ el: `${el.tagName.toLowerCase()}${id}`, name, size: `${Math.round(w)}×${Math.round(h)}`, level: size < 24 ? 'error' : 'warn' });
    }
  }
  return out;
}

const served = await resolveTargets(targets);
const browser = await launch();
const report = [];
let errorCount = 0;

for (const [i, target] of targets.entries()) {
  const url = served.urls[i];
  const page_ = { target, violations: new Map(), tap: new Map(), overflow: [], jsErrors: new Set() };
  for (const vp of Object.keys(VIEWPORTS)) {
    for (const scheme of SCHEMES) {
      const where = `${vp}/${scheme === 'light' ? 'claro' : 'oscuro'}`;
      const { context, page, errors } = await openPage(browser, url, vp, scheme);
      await page.addScriptTag({ content: axeSource });
      const res = await page.evaluate(() => window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      }));
      for (const v of res.violations) {
        const key = v.id;
        const prev = page_.violations.get(key) || { id: v.id, impact: v.impact, help: v.help, where: new Set(), nodes: new Set() };
        prev.where.add(where);
        v.nodes.slice(0, 5).forEach((n) => prev.nodes.add(n.target.join(' ')));
        page_.violations.set(key, prev);
      }
      if (vp === 'mobile') {
        for (const t of await page.evaluate(tapTargets)) {
          const key = t.el + t.name;
          if (!page_.tap.has(key)) page_.tap.set(key, t);
        }
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) page_.overflow.push(`${where}: ${overflow}px`);
      errors.forEach((e) => page_.jsErrors.add(e));
      await context.close();
    }
  }
  const tapErrors = [...page_.tap.values()].filter((t) => t.level === 'error');
  errorCount += page_.violations.size + tapErrors.length + page_.overflow.length + page_.jsErrors.size;
  report.push(page_);
}
await browser.close();
await served.close();

if (asJson) {
  console.log(JSON.stringify(report.map((p) => ({
    target: p.target,
    violations: [...p.violations.values()].map((v) => ({ ...v, where: [...v.where], nodes: [...v.nodes] })),
    tapTargets: [...p.tap.values()],
    overflow: p.overflow,
    jsErrors: [...p.jsErrors],
  })), null, 2));
} else {
  for (const p of report) {
    console.log(`\n■ ${p.target}`);
    if (!p.violations.size) console.log('  ✔ axe (WCAG 2.2 AA): sin errores');
    for (const v of p.violations.values()) {
      console.log(`  ✘ [${v.impact}] ${v.id}: ${v.help} (${[...v.where].join(', ')})`);
      [...v.nodes].forEach((n) => console.log(`      → ${n}`));
    }
    const taps = [...p.tap.values()];
    if (!taps.length) console.log('  ✔ Tamaño táctil: todos ≥ 44px en mobile');
    for (const t of taps) console.log(`  ${t.level === 'error' ? '✘' : '⚠'} Tamaño táctil ${t.size} < ${t.level === 'error' ? 24 : 44}px: ${t.el} "${t.name}"`);
    if (p.overflow.length) console.log(`  ✘ Desborde horizontal: ${p.overflow.join(', ')}`);
    else console.log('  ✔ Sin desborde horizontal');
    for (const e of p.jsErrors) console.log(`  ✘ Error de JS: ${e}`);
  }
  console.log(errorCount ? `\nResultado: ${errorCount} error(es) para corregir.` : '\nResultado: sin errores.');
}
process.exit(errorCount ? 1 : 0);
