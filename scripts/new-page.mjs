#!/usr/bin/env node
/* Scaffolding del diseño estándar.

   1) Crear la config del proyecto (resultado del cuestionario inicial):
      node new-page.mjs init --name "Mis finanzas" --brand "#1d4f91" [--types dashboard,landing] [--audience "..."] [--dir .]

   2) Crear una página desde una plantilla:
      node new-page.mjs <plantilla> [--dir .] [--file nombre.html] [--title "Título"] [--force]
      Plantillas: dashboard, form-wizard, landing, login, styleguide, email

   3) Actualizar solo los assets del sistema (después de subir de versión la skill):
      node new-page.mjs update [--dir .]

   Copia los assets del sistema a <dir>/assets/, genera assets/brand.css con el color de
   design.json y crea assets/app.css (estilos propios del proyecto) si no existe. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = fs.readFileSync(path.join(SKILL, 'VERSION'), 'utf8').trim();
const TEMPLATES = {
  dashboard: { title: 'Inicio', description: 'Resumen y actividad reciente.' },
  'form-wizard': { title: 'Formulario', description: 'Completá el trámite en pocos pasos.' },
  landing: { title: 'Inicio', description: 'Presentación del producto.' },
  login: { title: 'Ingresar', description: 'Ingresá a tu cuenta.' },
  styleguide: { title: 'Catálogo', description: 'Catálogo de componentes del diseño estándar.' },
  email: { title: 'Email' },
};
const CORE_ASSETS = ['tokens.css', 'base.css', 'components.css', 'ui.js', 'theme-init.js'];

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

const fail = (msg) => { console.error('✘ ' + msg); process.exit(1); };
const say = (msg) => console.log(msg);
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0];
const dir = path.resolve(args.dir || '.');
const configPath = path.join(dir, 'design.json');

if (!cmd || cmd === 'help' || args.help) {
  say(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace('/*', '').trim());
  process.exit(0);
}

function checkBrand(brand) {
  try {
    execFileSync(process.execPath, [path.join(SKILL, 'scripts/check-brand.mjs'), brand], { stdio: 'pipe' });
    return { ok: true };
  } catch (e) {
    return { ok: false, output: e.stdout?.toString() || '' };
  }
}

/* ---------- init ---------- */
if (cmd === 'init') {
  if (!args.name || !args.brand) fail('Faltan --name y --brand. Ej.: init --name "Mi app" --brand "#1d4f91"');
  if (!/^#[0-9a-f]{6}$/i.test(args.brand)) fail('--brand tiene que ser un hex de 6 dígitos, ej. #1d4f91');
  if (fs.existsSync(configPath) && !args.force) fail(`Ya existe ${configPath}. Usá --force para pisarlo.`);
  const check = checkBrand(args.brand);
  if (!check.ok) {
    say(check.output);
    if (!args.force) fail('El color de marca no cumple contraste AA. Usá el tono sugerido o --force para guardarlo igual.');
  }
  const config = {
    name: args.name,
    brand: args.brand.toLowerCase(),
    logo: args.logo || null,
    pageTypes: (args.types ? String(args.types) : 'dashboard').split(',').map((s) => s.trim()).filter(Boolean),
    audience: args.audience || null,
    lang: 'es-AR',
    skillVersion: VERSION,
  };
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  say(`✔ Creado ${path.relative(process.cwd(), configPath) || 'design.json'} (skill v${VERSION})`);
  process.exit(0);
}

/* ---------- comandos que necesitan design.json ---------- */
if (!fs.existsSync(configPath)) fail(`No encontré ${configPath}. Primero corré: node new-page.mjs init --name "..." --brand "#......" --dir ${dir}`);
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
if (!config.brand || !config.name) fail('design.json necesita "name" y "brand".');

function writeAssets(extra = []) {
  const assetsDir = path.join(dir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });
  for (const file of [...CORE_ASSETS, ...extra]) {
    fs.copyFileSync(path.join(SKILL, 'assets', file), path.join(assetsDir, file));
  }
  fs.writeFileSync(path.join(assetsDir, 'brand.css'),
    `/* Generado por la skill web-design v${VERSION} desde design.json. No editar a mano. */\n:root { --brand: ${config.brand}; }\n`);
  const tokens = JSON.parse(fs.readFileSync(path.join(SKILL, 'assets/tokens.json'), 'utf8'));
  tokens.brand = config.brand;
  fs.writeFileSync(path.join(assetsDir, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');
  // Favicon con el color de marca (se puede reemplazar por el logo real)
  const initial = escapeHtml((config.name.trim()[0] || '·').toUpperCase());
  fs.writeFileSync(path.join(assetsDir, 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${config.brand}"/>` +
    `<text x="32" y="43" text-anchor="middle" font-family="system-ui,sans-serif" font-size="32" font-weight="700" fill="#fff">${initial}</text></svg>\n`);
  const appCss = path.join(assetsDir, 'app.css');
  if (!fs.existsSync(appCss)) {
    fs.writeFileSync(appCss, '/* Estilos propios del proyecto. Usá siempre los tokens (var(--...)); no repitas valores sueltos. */\n');
  }
  // Las capturas y auditorías no van al repo
  const gitignore = path.join(dir, '.gitignore');
  if (fs.existsSync(gitignore)) {
    const gi = fs.readFileSync(gitignore, 'utf8');
    if (!gi.includes('.design-check')) fs.appendFileSync(gitignore, (gi.endsWith('\n') ? '' : '\n') + '.design-check/\n');
  }
  config.skillVersion = VERSION;
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
  say(`✔ Assets del sistema actualizados en ${path.relative(process.cwd(), assetsDir) || 'assets'} (v${VERSION})`);
}

if (cmd === 'update') {
  writeAssets(fs.existsSync(path.join(dir, 'assets/styleguide.js')) ? ['styleguide.js'] : []);
  process.exit(0);
}

const template = TEMPLATES[cmd];
if (!template) fail(`Plantilla desconocida "${cmd}". Opciones: ${Object.keys(TEMPLATES).join(', ')}`);

const check = checkBrand(config.brand);
if (!check.ok) say('⚠ El color de marca de design.json no cumple AA:\n' + check.output);

let html = fs.readFileSync(path.join(SKILL, 'templates', `${cmd}.html`), 'utf8');

if (cmd === 'email') {
  html = html.replaceAll('{{APP_NAME}}', escapeHtml(config.name)).replaceAll('{{BRAND}}', config.brand);
  const outFile = path.join(dir, 'emails', args.file || 'email.html');
  if (fs.existsSync(outFile) && !args.force) fail(`Ya existe ${outFile}. Usá --file otro.html o --force.`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  say(`✔ Creado ${path.relative(process.cwd(), outFile)}. Completá los {{PLACEHOLDERS}} que quedan.`);
  process.exit(0);
}

const icons = fs.readFileSync(path.join(SKILL, 'assets/icons.svg'), 'utf8').trim();
html = html
  .replace('<!-- @icons -->', icons)
  .replaceAll('{{APP_NAME}}', escapeHtml(config.name))
  .replaceAll('{{PAGE_TITLE}}', escapeHtml(args.title || template.title))
  .replaceAll('{{DESCRIPTION}}', escapeHtml(args.description || template.description));

const outFile = path.join(dir, args.file || (cmd === 'styleguide' ? 'styleguide.html' : cmd === 'landing' || cmd === 'dashboard' ? 'index.html' : `${cmd}.html`));
if (fs.existsSync(outFile) && !args.force) fail(`Ya existe ${outFile}. Usá --file otro.html o --force.`);

writeAssets(cmd === 'styleguide' ? ['styleguide.js'] : []);
fs.writeFileSync(outFile, html);
say(`✔ Creado ${path.relative(process.cwd(), outFile)} desde la plantilla "${cmd}"`);
say('  Siguiente: reemplazá el contenido de ejemplo, después corré audit.mjs y screenshots.mjs.');
