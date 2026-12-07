/* Utilidades compartidas por audit.mjs y screenshots.mjs */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';

export const VIEWPORTS = {
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true },
  desktop: { width: 1280, height: 800, isMobile: false, hasTouch: false },
};
export const SCHEMES = ['light', 'dark'];

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

/* Sirve los archivos locales por HTTP en 127.0.0.1 (file:// rompe CORS, localStorage y axe).
   La raíz es la carpeta común de los archivos pedidos. Devuelve { urls, close }. */
export async function resolveTargets(targets) {
  const local = targets.filter((t) => !/^https?:\/\//.test(t)).map((t) => path.resolve(t.replace(/^file:\/\//, '')));
  for (const f of local) if (!fs.existsSync(f)) throw new Error(`No existe ${f}`);
  if (!local.length) return { urls: targets, close: async () => {} };

  let root = path.dirname(local[0]);
  for (const f of local) while (!f.startsWith(root + path.sep)) root = path.dirname(root);

  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = path.join(root, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const urls = targets.map((t) => /^https?:\/\//.test(t) ? t
    : base + '/' + path.relative(root, path.resolve(t.replace(/^file:\/\//, ''))).split(path.sep).map(encodeURIComponent).join('/'));
  return { urls, close: () => new Promise((r) => server.close(r)) };
}

export function slug(target) {
  const base = /^https?:/.test(target) ? new URL(target).pathname : path.basename(target);
  return (base.replace(/\.html?$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'index').toLowerCase();
}

export async function launch() {
  let chromium;
  try {
    ({ chromium } = await import('playwright-core'));
  } catch {
    console.error('✘ Faltan dependencias. Corré una vez: npm install --prefix ~/.claude/skills/web-design/scripts');
    process.exit(2);
  }
  // Usa el Google Chrome instalado: no descarga navegadores
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch (e) {
    console.error('✘ No pude abrir Google Chrome. ¿Está instalado?\n' + e.message);
    process.exit(2);
  }
}

export async function openPage(browser, url, viewport, colorScheme) {
  const { width, height, isMobile, hasTouch } = VIEWPORTS[viewport];
  const context = await browser.newContext({ viewport: { width, height }, isMobile, hasTouch, colorScheme, locale: 'es-AR' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  return { context, page, errors };
}
