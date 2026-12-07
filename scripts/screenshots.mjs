#!/usr/bin/env node
/* Capturas de página completa en mobile (390) y desktop (1280), en claro y oscuro.
   Uso: node screenshots.mjs <archivo.html | url> [más páginas...] [--out .design-check]
   Guarda <out>/<pagina>-<mobile|desktop>-<light|dark>.png */
import fs from 'node:fs';
import path from 'node:path';
import { VIEWPORTS, SCHEMES, resolveTargets, slug, launch, openPage } from './lib.mjs';

const argv = process.argv.slice(2);
let outDir = path.resolve('.design-check');
const targets = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--out') outDir = path.resolve(argv[++i]);
  else targets.push(argv[i]);
}
if (!targets.length) { console.error('Uso: node screenshots.mjs <archivo.html | url> [--out dir]'); process.exit(2); }

fs.mkdirSync(outDir, { recursive: true });
const served = await resolveTargets(targets);
const browser = await launch();
for (const [i, target] of targets.entries()) {
  const url = served.urls[i];
  for (const vp of Object.keys(VIEWPORTS)) {
    for (const scheme of SCHEMES) {
      const { context, page, errors } = await openPage(browser, url, vp, scheme);
      const file = path.join(outDir, `${slug(target)}-${vp}-${scheme}.png`);
      await page.screenshot({ path: file, fullPage: true });
      // Desborde horizontal: el error de responsive más común
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      console.log(`✔ ${path.relative(process.cwd(), file)}${overflow > 0 ? `  ⚠ desborde horizontal de ${overflow}px` : ''}`);
      errors.forEach((e) => console.log(`  ⚠ error de JS: ${e}`));
      await context.close();
    }
  }
}
await browser.close();
await served.close();
