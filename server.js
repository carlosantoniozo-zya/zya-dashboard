const express = require('express');
const path = require('path');
const fs = require('fs');
const https = require('https');
const { execSync } = require('child_process');

const app = express();
// ZYA-NOINDEX (T534, S2023): sitio interno; que ningún buscador lo indexe (además del Disallow en robots).
app.use((req, res, next) => { res.setHeader("X-Robots-Tag", "noindex, nofollow"); next(); });
// ZYA-ASEG-HEADERS (S1683): anti-clickjacking
app.use((req, res, next) => { res.setHeader('X-Frame-Options', 'SAMEORIGIN'); next(); });

// Acceso humano solo con usuario de zya-auth (únicamente carlosantonio.zo@gmail.com). Las llamadas internas de la PC (sin Cloudflare) pasan.
const { crearGate } = require('../_zya-gate/gate');
app.use(crearGate({ app: 'ZYA Dashboard', publico: req => req.path === '/api/health' || req.path === '/health' }));
const PORT = parseInt(process.env.PORT) || 4600;
const START_TIME = Date.now();
const DASHBOARD_KEY = process.env.DASHBOARD_KEY;
if (!DASHBOARD_KEY) {
  console.error('FATAL: DASHBOARD_KEY no configurada');
  process.exit(1);
}

function requireKey(req, res, next) {
  // La sesión de zya-auth (gate, solo el correo permitido) ya identifica a la persona: no se pide además la clave.
  // La clave por cabecera sigue valiendo para scripts y llamadas internas.
  if (req.gateUser) return next();
  const k = req.headers['x-dashboard-key'];
  if (k !== DASHBOARD_KEY) return res.status(401).json({ error: 'Clave incorrecta' });
  next();
}

// ── Caché stats proyectos ────────────────────────────────────────────────────
let _proyectosCache = null;
let _proyectosCacheAt = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

// Definición de proyectos (metadatos estables — sin stats)
const PROYECTOS_DEF = [
  { nombre: 'almacenes-galindo',   dir: 'C:/Proyectos/almacenes-galindo', dominio: 'almacenesgalindo.com.mx',            puerto: 5484,  tipo: 'local',      stack: 'Node' },
  { nombre: 'zya-link',            dir: 'C:/Proyectos/zya-link',          dominio: 'l.zyaeti.mx',                    puerto: 5488,  tipo: 'local',      stack: 'Node' },
  { nombre: 'casa-galindo-redes',  dir: 'C:/Proyectos/casa-galindo/redes', dominio: 'cartelera.zyaeti.mx',            puerto: 5489,  tipo: 'local',      stack: 'Node' },
  { nombre: 'focus-group',         dir: 'C:/Proyectos/focus-group',       dominio: 'focus.zyaeti.mx',                puerto: 5490,  tipo: 'local',      stack: 'Node+Express' },
  { nombre: 'zya-focusgroup',      dir: 'C:/Proyectos/zya-focusgroup',    dominio: 'focusgroup.zyaeti.mx',           puerto: 5491,  tipo: 'local',      stack: 'Node+Express+SQLite' },
  { nombre: 'tienda-cosmeticos',   dir: 'C:/Proyectos/tienda-cosmeticos', dominio: 'entreamigas.zyaeti.mx',        puerto: 5494,  tipo: 'local',      stack: 'Node+HTML estático' },
  { nombre: 'anza-planner',       dir: 'C:/Proyectos/anza-planner',      dominio: 'anzaplanner.zyaeti.mx',          puerto: 3900,  tipo: 'local',      stack: 'Next.js' },
  { nombre: 'byrsa',              dir: 'C:/Proyectos/byrsa',             dominio: 'byrsa.zyaeti.mx',                puerto: 3001,  tipo: 'NAS',        stack: 'React+Express+SQLite' },
  { nombre: 'pricechecker',       dir: 'C:/Proyectos/pricechecker',      dominio: 'pricechecker.zyaeti.mx',         puerto: 3300,  tipo: 'local',      stack: 'Node+Express+PG' },
  { nombre: 'sanatorio-macias',   dir: 'C:/Proyectos/sanatorio-macias',  dominio: 'hospitalia.zyaeti.mx',            puerto: 3000,  tipo: 'local',      stack: 'Next.js' },
  { nombre: 'sesiona',            dir: 'C:/Proyectos/sesiona',           dominio: 'sesiona.zyaeti.mx',              puerto: 3400,  tipo: 'local',      stack: 'Next.js+PG' },
  { nombre: 'stockfs',            dir: 'C:/Proyectos/stockfs',           dominio: 'stockfs.zyaeti.mx',              puerto: 3500,  tipo: 'local',      stack: 'Next.js+PG' },
  { nombre: 'zya-changelog',      dir: 'C:/Proyectos/zya-changelog',     dominio: 'cambios.zyaeti.mx',              puerto: 3600,  tipo: 'local',      stack: 'Node' },
  { nombre: 'zya-landing',        dir: 'C:/Proyectos/zya-landing',       dominio: 'zyaeti.mx',                      puerto: 3800,  tipo: 'local',      stack: 'Node' },
  { nombre: 'zya-monitor',        dir: 'C:/Proyectos/zya-monitor',       dominio: 'monitor.zyaeti.mx',              puerto: 3700,  tipo: 'local',      stack: 'Node' },
  { nombre: 'luminn',             dir: 'C:/Proyectos/luminn',            dominio: 'luminn.zyaeti.mx',               puerto: 4100,  tipo: 'local',      stack: 'React+Express+PG' },
  { nombre: 'anonimastudio',      dir: 'C:/Proyectos/anonimastudio',     dominio: 'anonima.zyaeti.mx',              puerto: 4200,  tipo: 'local',      stack: 'Node+Express+SQLite' },
  { nombre: 'press',              dir: 'C:/Proyectos/press',             dominio: 'pressmagazzine.zyaeti.mx',             puerto: 4300,  tipo: 'local',      stack: 'React+Express+PG' },
  { nombre: 'psicpatriciaoliver', dir: 'C:/Proyectos/psicpatriciaoliver',dominio: 'psicpatriciaoliver.zyaeti.mx',   puerto: 4005,  tipo: 'local',      stack: 'Node+Express' },
  { nombre: 'zya-quieromiweb',    dir: 'C:/Proyectos/zya-quieromiweb',   dominio: 'quieromiweb.zyaeti.mx',          puerto: 5438,  tipo: 'local',      stack: 'React+Express+SQLite' },
  { nombre: 'zya-ecommerce',      dir: 'C:/Proyectos/zya-ecommerce',     dominio: 'commerce.zyaeti.mx',             puerto: 4000,  tipo: 'local',      stack: 'React+Express+SQLite' },
  { nombre: 'sanyos-app',         dir: 'C:/Proyectos/sanyos-app',        dominio: 'sanyos.zyaeti.mx',               puerto: 3001,  tipo: 'NAS',        stack: 'Node+Express' },
  { nombre: 'sanyos-ops',         dir: 'C:/Proyectos/sanyos-ops',        dominio: 'ops.zyaeti.mx',                  puerto: 3001,  tipo: 'NAS',        stack: 'React+Express+SQLite' },
  { nombre: 'usg-solano',         dir: 'C:/Proyectos/usg-solano',        dominio: 'usg.zyaeti.mx',                  puerto: 3030,  tipo: 'NAS',        stack: 'Node+Express' },
  { nombre: 'casa-galindo',      dir: 'C:/Proyectos/casa-galindo',     dominio: 'casagalindo.com.mx',             puerto: 5459,  tipo: 'NAS',        stack: 'Node+Express (sitio, intranet, tienda)' },
  { nombre: 'jod',               dir: 'C:/Proyectos/jod',              dominio: 'josefaortizdedominguez.org',     puerto: 5458,  tipo: 'NAS',        stack: 'React+Express (directorio, permisos)' },
  { nombre: '_playwright-zya',    dir: 'C:/Proyectos/_playwright-zya',   dominio: null,                             puerto: null,  tipo: 'herramienta',stack: 'Node' },
  { nombre: '_report-builder',    dir: 'C:/Proyectos/_report-builder',   dominio: null,                             puerto: null,  tipo: 'modulo',     stack: 'React+Node' },
  { nombre: '_zya-about',         dir: 'C:/Proyectos/_zya-about',        dominio: null,                             puerto: null,  tipo: 'modulo',     stack: 'JS vanilla' },
  { nombre: '_zya-theme',         dir: 'C:/Proyectos/_zya-theme',        dominio: null,                             puerto: null,  tipo: 'modulo',     stack: 'CSS' },
  { nombre: 'zya-soporte',        dir: 'C:/Proyectos/zya-soporte',       dominio: 'soporte.zyaeti.mx',              puerto: 5439,  tipo: 'local',      stack: 'React+Express+SQLite' },
  { nombre: 'optica-cha',         dir: 'C:/Proyectos/opticascha',        dominio: 'opticascha.com',                 puerto: 5441,  tipo: 'local',      stack: 'Next.js' },
  { nombre: 'sanyos-web',         dir: 'C:/Proyectos/sanyos-web',        dominio: 'sanyos.mx',                      puerto: 3850,  tipo: 'local',      stack: 'Node+Express' },
  { nombre: 'zya-notificaciones', dir: 'C:/Proyectos/zya-notificaciones', dominio: null,                            puerto: 5443,  tipo: 'local',      stack: 'Express+SQLite+Meta' },
  { nombre: 'zya-mail',           dir: 'C:/Proyectos/zya-mail',          dominio: 'webmail.zyaeti.mx',              puerto: null,  tipo: 'local',      stack: 'Mailcow+WSL2' },
  { nombre: 'markdown',           dir: 'C:/Proyectos/markdown',          dominio: 'markdown.zyaeti.mx',             puerto: 5444,  tipo: 'local',      stack: 'Express+SQLite+Tiptap' },
  { nombre: 'check',             dir: 'C:/Proyectos/check',             dominio: 'assistcheck.zyaeti.mx',                puerto: 5452,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'zya-auth',           dir: 'C:/Proyectos/zya-auth',          dominio: 'auth.zyaeti.mx',                 puerto: 5445,  tipo: 'local',      stack: 'Express+SQLite+JWT' },
  { nombre: 'zya-suite',          dir: 'C:/Proyectos/zya-suite',         dominio: 'suite.zyaeti.mx',                puerto: 5446,  tipo: 'local',      stack: 'React+Vite+Express' },
  { nombre: 'dashboard',          dir: 'C:/Proyectos/dashboard',         dominio: 'dashboard.zyaeti.mx',            puerto: 4600,  tipo: 'local',      stack: 'Node+Express' },
  { nombre: 'zya-launcher',       dir: 'C:/Proyectos/zya-launcher',      dominio: null,                             puerto: 5447,  tipo: 'local',      stack: 'Express+AHK' },
  { nombre: 'zya-consolidate',    dir: 'C:/Proyectos/zya-consolidate',   dominio: 'consolidate.zyaeti.mx',          puerto: 5449,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'zya-navigator',     dir: 'C:/Proyectos/zya-navigator',     dominio: 'navigator.zyaeti.mx',            puerto: 5451,  tipo: 'local',      stack: 'React+Vite+Express' },
  { nombre: 'unipay',           dir: 'C:/Proyectos/unipay',            dominio: 'unipay.zyaeti.mx',               puerto: 5454,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'conta-ia',         dir: 'C:/Proyectos/conta-ia',          dominio: 'contaia.zyaeti.mx',              puerto: 5456,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'zya-recv',         dir: 'C:/Proyectos/zya-recv',          dominio: 'upload.zyaeti.mx',               puerto: 5460,  tipo: 'local',      stack: 'Express+SQLite+JWT' },
  { nombre: 'zya-pdf',          dir: 'C:/Proyectos/zya-pdf',           dominio: 'pdf.zyaeti.mx',                  puerto: 5474,  tipo: 'local',      stack: 'Express+pdf-lib+sharp+SQLite+nodemailer' },
  { nombre: 'zya-empaque',     dir: 'C:/Proyectos/zya-empaque',       dominio: 'empaque.zyaeti.mx',              puerto: 5477,  tipo: 'local',      stack: 'Express+pdf-lib' },
  { nombre: 'zya-reclutamiento', dir: 'C:/Proyectos/zya-reclutamiento', dominio: 'reclutamiento.zyaeti.mx', puerto: 5487,  tipo: 'local',      stack: 'Express+SQLite' },
  { nombre: 'zya-ecosistema',   dir: 'C:/Proyectos/zya-ecosistema',     dominio: 'ecosistema.zyaeti.mx',           puerto: 5480,  tipo: 'local',      stack: 'Express' },
  { nombre: 'checador-precios', dir: 'C:/Proyectos/checador-precios', dominio: 'checador.zyaeti.mx',            puerto: 5481,  tipo: 'local',      stack: 'Node+PG (kiosko)' },
  { nombre: 'fidelia',          dir: 'C:/Proyectos/fidelia',            dominio: 'fidelia.zyaeti.mx',              puerto: 5482,  tipo: 'local',      stack: 'Express+PostgreSQL' },
  { nombre: 'catalogo',         dir: 'C:/Proyectos/catalogo',           dominio: 'catalogo.zyaeti.mx',             puerto: 5485,  tipo: 'local',      stack: 'Express+PostgreSQL+sharp' },
  { nombre: 'comicio360',       dir: 'C:/Proyectos/comicio360',        dominio: 'comicio360.org',                 puerto: 5461,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'jgy-landing',      dir: 'C:/Proyectos/josegalindoyamak-landing', dominio: 'josegalindoyamak.mx',      puerto: 5463,  tipo: 'local',      stack: 'Express (estático)' },
  { nombre: 'zya-radar',        dir: 'C:/Proyectos/zya-radar',         dominio: 'radar.zyaeti.mx',                puerto: 5464,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'yosoy',            dir: 'C:/Proyectos/yosoy',             dominio: 'yosoy.zyaeti.mx',                puerto: 5467,  tipo: 'local',      stack: 'Express+cookie-parser' },
  { nombre: 'facfs',            dir: 'C:/Proyectos/facfs',             dominio: 'facfs.zyaeti.mx',                puerto: 5470,  tipo: 'local',      stack: 'React+Vite+Express+PG' },
  { nombre: 'client',           dir: 'C:/Proyectos/client',            dominio: 'client.zyaeti.mx',               puerto: 5476,  tipo: 'local',      stack: 'Express+PG' },
];

function contarArchivosPorExt(dir) {
  const counts = { js: 0, ts: 0, jsx: 0, tsx: 0, css: 0, md: 0 };
  if (!fs.existsSync(dir)) return counts;
  function walk(d) {
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist' || e.name === '.next') continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) { walk(full); }
      else {
        const ext = e.name.split('.').pop();
        if (counts.hasOwnProperty(ext)) counts[ext]++;
      }
    }
  }
  walk(dir);
  return counts;
}

function contarLineas(dir) {
  let total = 0;
  const exts = new Set(['js','ts','jsx','tsx','css','md']);
  if (!fs.existsSync(dir)) return 0;
  function walk(d) {
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist' || e.name === '.next') continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) { walk(full); }
      else {
        const ext = e.name.split('.').pop();
        if (exts.has(ext)) {
          try {
            const content = fs.readFileSync(full, 'utf8');
            total += content.split('\n').length;
          } catch { /* fallo silencioso al leer archivo — el caller recibe 0 */ }
        }
      }
    }
  }
  walk(dir);
  return total;
}

function contarArchivosTotal(dir) {
  let total = 0;
  if (!fs.existsSync(dir)) return 0;
  function walk(d) {
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist' || e.name === '.next') continue;
      const full = path.join(d, e.name);
      if (e.isDirectory()) walk(full);
      else total++;
    }
  }
  walk(dir);
  return total;
}

function getUltimoCommit(dir) {
  if (!fs.existsSync(dir)) return 'sin-git';
  try {
    const result = execSync('git -c safe.directory=* log --oneline -1', { cwd: dir, timeout: 3000, encoding: 'utf8', stdio: ['pipe','pipe','pipe'], windowsHide: true });
    return result.trim() || 'sin commits';
  } catch {
    return 'sin-git';
  }
}

function getRama(dir) {
  if (!fs.existsSync(dir)) return 'N/A';
  try {
    const result = execSync('git -c safe.directory=* rev-parse --abbrev-ref HEAD', { cwd: dir, timeout: 3000, encoding: 'utf8', stdio: ['pipe','pipe','pipe'], windowsHide: true });
    return result.trim() || 'N/A';
  } catch {
    return 'N/A';
  }
}

function calcularProyectos() {
  return PROYECTOS_DEF.map(p => {
    const exts = contarArchivosPorExt(p.dir);
    return {
      ...p,
      ...exts,
      total_archivos: contarArchivosTotal(p.dir),
      lineas: contarLineas(p.dir),
      ultimo_commit: getUltimoCommit(p.dir),
      rama: getRama(p.dir),
    };
  });
}

function getProyectos() {
  const now = Date.now();
  if (_proyectosCache && (now - _proyectosCacheAt) < CACHE_TTL) return _proyectosCache;
  _proyectosCache = calcularProyectos();
  _proyectosCacheAt = now;
  return _proyectosCache;
}

// ── Git sync dinámico (PC real, NAS no verificable desde aquí) ───────────────
const GIT_SYNC_PROYECTOS = [
  { proyecto: 'byrsa',      dir: 'C:/Proyectos/byrsa' },
  { proyecto: 'sanyos-ops', dir: 'C:/Proyectos/sanyos-ops' },
  { proyecto: 'sanyos-app', dir: 'C:/Proyectos/sanyos-app' },
  { proyecto: 'usg-solano', dir: 'C:/Proyectos/usg-solano' },
];

let _gitSyncCache = null;
let _gitSyncCacheAt = 0;
const GIT_SYNC_TTL = 2 * 60 * 1000;

function gitCmd(dir, args) {
  try { return execSync(`git -c safe.directory=* -C "${dir}" ${args}`, { timeout: 5000, encoding: 'utf8' }).trim(); }
  catch { return null; }
}

function calcularGitSync() {
  const now = Date.now();
  if (_gitSyncCache && (now - _gitSyncCacheAt) < GIT_SYNC_TTL) return _gitSyncCache;
  _gitSyncCache = GIT_SYNC_PROYECTOS.map(({ proyecto, dir }) => {
    const dirty  = gitCmd(dir, 'status --porcelain');
    const ahead  = gitCmd(dir, 'log @{upstream}..HEAD --oneline');
    const pc     = dirty === '' && ahead === '';
    return { proyecto, pc, github: pc, nas: null }; // nas = no verificable sin SSH
  });
  _gitSyncCacheAt = now;
  return _gitSyncCache;
}

// ── Parser pendientes.md ──────────────────────────────────────────────────────
function parsePendientes() {
  const pendientesPath = 'C:/Proyectos/deseimp/pendientes.md';
  if (!fs.existsSync(pendientesPath)) return [];
  const content = fs.readFileSync(pendientesPath, 'utf8');
  const items = [];
  let actual = null;
  for (const line of content.split('\n')) {
    if (line.startsWith('#') && !line.startsWith('##')) continue; // título principal
    const encabezado = line.match(/^## ([^\s—]+) — (.+)/);
    if (encabezado) {
      if (actual) items.push(actual);
      actual = { id: encabezado[1], descripcion: encabezado[2], tipo: '', responsable: '', proyecto: '' };
    } else if (actual) {
      const tipo = line.match(/\*\*Tipo:\*\* (.+)/);
      if (tipo) actual.tipo = tipo[1].trim();
      const resp = line.match(/\*\*Responsable:\*\* (.+)/);
      if (resp) actual.responsable = resp[1].trim();
      const proy = line.match(/\*\*Proyecto:\*\* (.+)/);
      if (proy) actual.proyecto = proy[1].trim();
    }
  }
  if (actual) items.push(actual);
  return items.filter(i => i.id);
}

// ── Tasks state (checkboxes) ──────────────────────────────────────────────────
const STATE_PATH = path.join(__dirname, 'tasks-state.json');

function loadTasksState() {
  if (!fs.existsSync(STATE_PATH)) return { pendientes: {}, hilos: {} };
  try { return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8')); }
  catch { return { pendientes: {}, hilos: {} }; }
}

function saveTasksState(state) {
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

// SSE — lista de clientes conectados
const sseClients = [];

function broadcastState(state) {
  const msg = `data: ${JSON.stringify({ type: 'update', state })}\n\n`;
  sseClients.forEach(c => c.write(msg));
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());

// No-cache para HTML
const noCacheHeaders = (res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
};

// ── Rutas ────────────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  noCacheHeaders(res);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// /health responde 200 directo (ESTANDARES-ZYA §2); antes redirigía (302) a /api/health
function healthHandler(req, res) {
  res.json({
    status: 'ok',
    service: 'dashboard',
    version: '1.0.0',
    uptime: Math.floor((Date.now() - START_TIME) / 1000),
    timestamp: new Date().toISOString()
  });
}
app.get('/api/health', healthHandler);
app.get('/health', healthHandler);

app.get('/api/stats', (req, res) => {
  const proyectos = getProyectos();
  const totalLineas = proyectos.reduce((s, p) => s + p.lineas, 0);
  const totalArchivos = proyectos.reduce((s, p) => s + p.total_archivos, 0);
  const serviciosActivos = proyectos.filter(p => p.dominio !== null).length;

  const hoy = hoyLocal();
  res.json({
    resumen: {
      total_proyectos: proyectos.length,
      total_lineas: totalLineas,
      total_archivos: totalArchivos,
      servicios_activos: serviciosActivos,
      actualizado: hoy
    },
    proyectos,
    git_sync: calcularGitSync(),
    pendientes: parsePendientes()
  });
});

app.get('/api/pendientes', (req, res) => {
  res.json({ pendientes: parsePendientes() });
});

// ── Hilos abiertos (parsea deseimp/hilos-abiertos.md) ───────────────────────
function parseHilosAbiertos() {
  const hilosPath = 'C:/Proyectos/deseimp/hilos-abiertos.md';
  if (!fs.existsSync(hilosPath)) return [];
  const content = fs.readFileSync(hilosPath, 'utf8');
  const hilos = [];
  let proyectoActual = 'General';
  let hiloActual = null;
  for (const line of content.split('\n')) {
    if (line.startsWith('## ') && !line.startsWith('### ')) {
      proyectoActual = line.replace('## ', '').trim();
    } else if (line.startsWith('### ')) {
      if (hiloActual) hilos.push(hiloActual);
      const m = line.match(/### (HI-\d+) — (.+)/);
      if (m) {
        hiloActual = { id: m[1], titulo: m[2], proyecto: proyectoActual, estado: '', proximo: '' };
      } else {
        hiloActual = null; // subsección auxiliar (### P1, ### F2, etc.), ignorar
      }
    } else if (hiloActual) {
      const est = line.match(/\*\*Estado:\*\* (.+)/);
      if (est) hiloActual.estado = est[1];
      const prox = line.match(/\*\*Próximo paso:\*\* (.+)/);
      if (prox) hiloActual.proximo = prox[1];
    }
  }
  if (hiloActual) hilos.push(hiloActual);
  return hilos.filter(h => h.id); // solo entradas válidas
}

app.get('/api/hilos', (req, res) => {
  res.json({ hilos: parseHilosAbiertos() });
});

// ── Tareas backlog (parsea deseimp/backlog.md) ───────────────────────────────
function parseTareas() {
  const backlogPath = 'C:/Proyectos/deseimp/backlog.md';
  if (!fs.existsSync(backlogPath)) return [];
  const content = fs.readFileSync(backlogPath, 'utf8');
  const tareas = [];
  let tareaActual = null;
  let bodyLines = [];
  for (const line of content.split('\n')) {
    // Cualquier encabezado ## X123 — cierra el bloque anterior (evita que tareas
    // no-T como ## C19 — se lean como parte del cuerpo/estado de la última tarea T)
    const encabezado = line.match(/^## ([A-Za-z]+\d+[a-z]?) — (.+)/);
    if (encabezado) {
      if (tareaActual) { tareaActual.cuerpo = bodyLines.join('\n').trim(); tareas.push(tareaActual); }
      tareaActual = encabezado[1].startsWith('T')
        ? { id: encabezado[1], titulo: encabezado[2], estado: '', proyecto: '', cuerpo: '' }
        : null;
      bodyLines = [];
    } else if (tareaActual) {
      const est = line.match(/\*\*Estado:\*\* (.+)/);
      if (est) tareaActual.estado = est[1];
      const proy = line.match(/\*\*Proyecto:\*\* (.+)/);
      if (proy) tareaActual.proyecto = proy[1].replace(/\s*\(.*\)/, '').trim();
      bodyLines.push(line);
    }
  }
  if (tareaActual) { tareaActual.cuerpo = bodyLines.join('\n').trim(); tareas.push(tareaActual); }
  return tareas.filter(t => t.id);
}

function clasificarEstado(estado) {
  const e = estado.toLowerCase();
  const negado = /\b(no|sin|tampoco)\s+(corregid|resuelt)/.test(e);
  // Verificar inicio del estado primero para evitar falsos positivos
  if (e.startsWith('en proceso') || e.startsWith('en progreso') || e.startsWith('en desarrollo') || e.startsWith('montado en') || e.startsWith('activo')) return 'en-proceso';
  if (e.includes('completad') || e.includes('completo') || (!negado && (e.includes('resuelto') || e.includes('corregid')))) return 'completada';
  if (e.includes('cancelad'))                               return 'cancelada';
  if (e.includes('en espera') || e.includes('bloqueado'))   return 'espera';
  if (e.includes('en proceso') || e.includes('en progreso') || e.includes('en desarrollo') || e.includes('en curso')) return 'en-proceso';
  if (e.includes('planificada'))                            return 'planificada';
  return 'pendiente';
}

app.get('/api/tareas', requireKey, (req, res) => {
  const tareas = parseTareas().map(t => ({ ...t, clase: clasificarEstado(t.estado) }));
  const resumen = {
    total: tareas.length,
    completadas: tareas.filter(t => t.clase === 'completada').length,
    abiertas: tareas.filter(t => ['en-proceso','pendiente','planificada'].includes(t.clase)).length,
    espera: tareas.filter(t => t.clase === 'espera').length,
    canceladas: tareas.filter(t => t.clase === 'cancelada').length,
  };
  res.json({ tareas, resumen });
});

app.put('/api/tareas/:id', requireKey, (req, res) => {
  const { id } = req.params;
  const { estado, cuerpo } = req.body;
  if (!estado || cuerpo === undefined) return res.status(400).json({ error: 'Faltan parámetros' });

  const backlogPath = 'C:/Proyectos/deseimp/backlog.md';
  if (!fs.existsSync(backlogPath)) return res.status(404).json({ error: 'backlog.md no encontrado' });

  const content = fs.readFileSync(backlogPath, 'utf8');
  const lines = content.split('\n');

  let startIdx = -1, endIdx = lines.length;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].match(new RegExp(`^## ${id} — `))) {
      startIdx = i;
    } else if (startIdx !== -1 && lines[i].match(/^## [A-Za-z]+\d+[a-z]? — /) && i > startIdx) {
      endIdx = i;
      break;
    }
  }

  if (startIdx === -1) return res.status(404).json({ error: `Tarea ${id} no encontrada` });

  const titulo = lines[startIdx].replace(new RegExp(`^## ${id} — `), '').trim();

  // Actualizar la línea **Estado:** dentro del cuerpo
  let newCuerpo = cuerpo;
  if (/\*\*Estado:\*\*/.test(newCuerpo)) {
    newCuerpo = newCuerpo.replace(/\*\*Estado:\*\* [^\n]+/, `**Estado:** ${estado}`);
  }

  const newBlockLines = [`## ${id} — ${titulo}`, ...newCuerpo.split('\n')];

  // Preservar la línea en blanco que precede al siguiente bloque
  const newLines = [
    ...lines.slice(0, startIdx),
    ...newBlockLines,
    ...lines.slice(endIdx)
  ];

  fs.writeFileSync(backlogPath, newLines.join('\n'), 'utf8');
  res.json({ ok: true, titulo });
});

// T372 (S2023): «hoy» en hora de México; con toISOString() (UTC) después de las 18:00 contaba la fecha de mañana.
const hoyLocal = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });

// ── Sesiones de hoy (parsea conversaciones.md) ──────────────────────────────
function parseSesionesHoy() {
  const convPath = 'C:/Proyectos/deseimp/conversaciones.md';
  if (!fs.existsSync(convPath)) return [];
  const content = fs.readFileSync(convPath, 'utf8');
  const hoy = hoyLocal();

  const sesiones = [];
  let actual = null;

  for (const line of content.split('\n')) {
    const m = line.match(/^## (\d{4}-\d{2}-\d{2}) — Sesi[oó]n S?(\d+)/);
    if (m) {
      if (actual) sesiones.push(actual);
      actual = { fecha: m[1], numero: parseInt(m[2]), tema: '', resumen: '', cambios: '' };
    } else if (actual) {
      const tema     = line.match(/\*\*Tema:\*\* (.+)/);
      if (tema)    actual.tema    = tema[1].trim();
      const resumen  = line.match(/\*\*Resumen:\*\* (.+)/);
      if (resumen) actual.resumen = resumen[1].trim();
      const cambios  = line.match(/\*\*Cambios:\*\* (.+)/);
      if (cambios) actual.cambios = cambios[1].trim();
    }
  }
  if (actual) sesiones.push(actual);

  return sesiones.filter(s => s.fecha === hoy).sort((a, b) => b.numero - a.numero);
}

app.get('/api/sesiones-hoy', (req, res) => {
  res.json({ sesiones: parseSesionesHoy(), fecha: hoyLocal() });
});

// ── Documentación viva (auto-discovery) ──────────────────────────────────────
const DESEIMP_DIR = 'C:/Proyectos/deseimp';

// Metadatos conocidos: label legible + categoría. Cualquier archivo nuevo en
// deseimp/ aparece automáticamente con fallback de nombre + categoría 'otros'.
const DOC_META = {
  'backlog':                { label: 'Backlog',                    categoria: 'operativo'    },
  'hilos-abiertos':         { label: 'Hilos abiertos',             categoria: 'operativo'    },
  'conversaciones':         { label: 'Conversaciones',             categoria: 'operativo'    },
  'preguntas':              { label: 'Preguntas pendientes',       categoria: 'operativo'    },
  'auditorias':             { label: 'Auditorías',                 categoria: 'operativo'    },
  'control-auditorias':     { label: 'Control de auditorías',      categoria: 'operativo'    },
  'pendientes':             { label: 'Pendientes',                 categoria: 'operativo'    },
  'credenciales':           { label: 'Credenciales',               categoria: 'operativo'    },
  'ECOSISTEMA':             { label: 'Ecosistema',                 categoria: 'arquitectura' },
  'ESTANDARES-ZYA':         { label: 'Estándares ZYA',             categoria: 'arquitectura' },
  'manual-procedimientos':  { label: 'Manual de procedimientos',   categoria: 'arquitectura' },
  'FLUJO-PRODUCCION':       { label: 'Flujo de producción',        categoria: 'arquitectura' },
  'checklist-proyectos':    { label: 'Checklist proyectos nuevos', categoria: 'arquitectura' },
  'catalogo-proyectos':     { label: 'Catálogo de proyectos',      categoria: 'arquitectura' },
  'instruccion-auditoria-A':{ label: 'Instrucción auditoría A',    categoria: 'arquitectura' },
  'instruccion-auditoria-B':{ label: 'Instrucción auditoría B',    categoria: 'arquitectura' },
  'instruccion-auditoria-C':{ label: 'Instrucción auditoría C',    categoria: 'arquitectura' },
  'CHANGELOG':              { label: 'Changelog deseimp',          categoria: 'historial'    },
  'conversaciones-historico':{ label: 'Conversaciones (histórico)',  categoria: 'historial'    },
};

// Archivos que se omiten en el listado (muy grandes, parseo propio, o sin valor como texto crudo)
const DOC_OMITIR = new Set(['conversaciones-historico']);

function labelFromFilename(name) {
  const meta = DOC_META[name];
  if (meta) return meta.label;
  return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function categoriaFromFilename(name) {
  return (DOC_META[name] || {}).categoria || 'otros';
}

function listDocs() {
  const docs = [];

  // Escanear deseimp/ raíz — cualquier .md nuevo aparece automáticamente
  if (fs.existsSync(DESEIMP_DIR)) {
    const archivos = fs.readdirSync(DESEIMP_DIR)
      .filter(f => f.endsWith('.md'))
      .sort((a, b) => a.localeCompare(b, 'es'));

    for (const archivo of archivos) {
      const name = archivo.slice(0, -3); // quitar .md
      if (DOC_OMITIR.has(name)) continue;
      docs.push({
        id:        name,
        label:     labelFromFilename(name),
        path:      path.join(DESEIMP_DIR, archivo).replace(/\\/g, '/'),
        categoria: categoriaFromFilename(name),
      });
    }
  }

  // deseimp/conversaciones/decisiones.md (única entrada útil del subdirectorio)
  const decisionesPath = 'C:/Proyectos/deseimp/conversaciones/decisiones.md';
  if (fs.existsSync(decisionesPath)) {
    docs.push({ id: 'decisiones', label: 'Decisiones', path: decisionesPath, categoria: 'historial' });
  }

  // MEMORY.md — fuera de deseimp
  const memoryPath = 'C:/Users/Carlos Antonio/.claude/projects/C--Proyectos/memory/MEMORY.md';
  if (fs.existsSync(memoryPath)) {
    docs.push({ id: 'memory', label: 'Memoria (MEMORY.md)', path: memoryPath, categoria: 'memoria' });
  }

  return docs;
}

app.get('/api/docs', requireKey, (req, res) => {
  const docs = listDocs();
  res.json(docs.map(d => ({ id: d.id, label: d.label, categoria: d.categoria })));
});

app.get('/api/docs/:id', requireKey, (req, res) => {
  const doc = listDocs().find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'doc no encontrado' });
  if (!fs.existsSync(doc.path)) return res.status(404).json({ error: 'archivo no encontrado', path: doc.path });
  const content = fs.readFileSync(doc.path, 'utf8');
  // Archivos largos: mostrar solo las últimas 15000 chars
  const trimmed = content.length > 15000
    ? '… (mostrando últimas entradas)\n\n' + content.slice(-15000)
    : content;
  res.json({ id: doc.id, label: doc.label, content: trimmed });
});

// ── SSE ───────────────────────────────────────────────────────────────────────
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const state = loadTasksState();
  res.write(`data: ${JSON.stringify({ type: 'init', state })}\n\n`);

  sseClients.push(res);
  req.on('close', () => {
    const i = sseClients.indexOf(res);
    if (i > -1) sseClients.splice(i, 1);
  });
});

// ── Toggle checkbox ───────────────────────────────────────────────────────────
// body: { tipo: 'pendientes'|'hilos', id: string, quien: 'Carlos'|'CC' }
app.post('/api/toggle', (req, res) => {
  const { tipo, id, quien } = req.body;
  if (!tipo || !id || !quien) return res.status(400).json({ error: 'Faltan parámetros' });
  if (!['pendientes', 'hilos'].includes(tipo)) return res.status(400).json({ error: 'tipo inválido' });

  const state = loadTasksState();
  if (!state[tipo]) state[tipo] = {};

  const actual = state[tipo][id];
  if (actual && actual.completado) {
    state[tipo][id] = { completado: false, quien: null, cuando: null };
  } else {
    state[tipo][id] = { completado: true, quien, cuando: new Date().toISOString() };
  }

  saveTasksState(state);
  broadcastState(state);
  res.json({ ok: true, item: state[tipo][id] });
});

// ── Estado actual de tasks ────────────────────────────────────────────────────
app.get('/api/tasks-state', (req, res) => {
  res.json(loadTasksState());
});

// ── Correo (Mailcow) ──────────────────────────────────────────────────────────
const MAILCOW_API = process.env.MAILCOW_API || 'https://webmail.zyaeti.mx/api/v1/get/mailbox/all';
const MAILCOW_KEY = process.env.MAILCOW_KEY;
let _correoCache = null;
let _correoCacheAt = 0;
const CORREO_TTL = 2 * 60 * 1000;

function fetchMailboxes() {
  return new Promise((resolve, reject) => {
    const req = https.get(MAILCOW_API, { headers: { 'X-API-Key': MAILCOW_KEY } }, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => {
        try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.setTimeout(8000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

const CORREO_PWD_FILE = path.join(__dirname, 'correo-buzones.json');
function loadCorreoPwds() {
  try { return JSON.parse(fs.readFileSync(CORREO_PWD_FILE, 'utf8')); } catch { return {}; }
}

app.get('/api/correo', requireKey, async (req, res) => {
  if (_correoCache && (Date.now() - _correoCacheAt) < CORREO_TTL) {
    return res.json({ buzones: _correoCache, cached: true });
  }
  try {
    const [data, pwds] = await Promise.all([fetchMailboxes(), Promise.resolve(loadCorreoPwds())]);
    const buzones = data.map(m => ({
      username:        m.username,
      local_part:      m.local_part,
      domain:          m.domain,
      name:            m.name,
      active:          m.active === 1,
      quota_total_mb:  Math.round(m.quota / 1048576),
      quota_used_mb:   Math.round((m.quota_used || 0) / 1048576),
      percent:         m.percent_in_use,
      messages:        m.messages,
      created:         m.created,
      last_imap:       m.last_imap_login,
      last_smtp:       m.last_smtp_login,
      password:        pwds[m.username] || null,
    }));
    _correoCache = buzones;
    _correoCacheAt = Date.now();
    res.json({ buzones, cached: false });
  } catch (e) {
    if (_correoCache) return res.json({ buzones: _correoCache, cached: true, error: e.message });
    res.status(503).json({ error: e.message });
  }
});

// ── Bandeja de correo unificada (T257) ──────────────────────────────────────
const imapSimple = require('imap-simple');
const { simpleParser } = require('mailparser');
const net = require('net');

const INBOX_HOST = process.env.INBOX_HOST || '127.0.0.1';
const INBOX_PORT = parseInt(process.env.INBOX_PORT || '993');
let INBOX_MAILBOXES = [];
try { INBOX_MAILBOXES = JSON.parse(process.env.INBOX_MAILBOXES || '[]'); } catch { INBOX_MAILBOXES = []; }

function probePort(host, port, timeoutMs = 3000) {
  return new Promise(resolve => {
    const s = new net.Socket();
    s.setTimeout(timeoutMs);
    s.once('connect', () => { s.destroy(); resolve(true); });
    s.once('error',   () => { s.destroy(); resolve(false); });
    s.once('timeout', () => { s.destroy(); resolve(false); });
    s.connect(port, host);
  });
}

function imapConfig(mailbox) {
  return {
    imap: {
      user:        mailbox.user,
      password:    mailbox.pass,
      host:        INBOX_HOST,
      port:        INBOX_PORT,
      tls:         INBOX_PORT === 993,
      tlsOptions:  { rejectUnauthorized: false },
      authTimeout: 10000,
      connTimeout: 15000,
    }
  };
}

async function fetchInboxHeaders(mailbox, limit = 20) {
  const conn = await imapSimple.connect(imapConfig(mailbox));
  try {
    await conn.openBox('INBOX');
    const all = await conn.search(['ALL'], { bodies: [], markSeen: false });
    if (!all.length) return [];
    const uids = all.map(m => m.attributes.uid).sort((a, b) => a - b).slice(-limit);
    const detailed = await conn.search([['UID', uids.join(',')]], {
      bodies: ['HEADER.FIELDS (FROM SUBJECT DATE)'],
      markSeen: false,
    });
    return detailed.map(msg => {
      const header = msg.parts.find(p => p.which.startsWith('HEADER'))?.body || {};
      const flags = msg.attributes.flags || [];
      return {
        buzon:   mailbox.user,
        uid:     msg.attributes.uid,
        from:    (header.from || [''])[0] || '(desconocido)',
        subject: (header.subject || [''])[0] || '(sin asunto)',
        date:    (header.date || [''])[0] || '',
        seen:    flags.includes('\\Seen'),
      };
    });
  } finally {
    conn.end();
  }
}

let _inboxCache = null;
let _inboxCacheAt = 0;
const INBOX_TTL = 2 * 60 * 1000;

app.get('/api/inbox', requireKey, async (req, res) => {
  if (_inboxCache && (Date.now() - _inboxCacheAt) < INBOX_TTL) {
    return res.json({ mensajes: _inboxCache.mensajes, errores: _inboxCache.errores, cached: true });
  }
  if (!INBOX_MAILBOXES.length) {
    return res.status(503).json({ error: 'INBOX_MAILBOXES no configurado' });
  }
  const ready = await probePort(INBOX_HOST, INBOX_PORT);
  if (!ready) {
    if (_inboxCache) return res.json({ mensajes: _inboxCache.mensajes, errores: _inboxCache.errores, cached: true, error: 'IMAP no disponible' });
    return res.status(503).json({ error: `IMAP ${INBOX_HOST}:${INBOX_PORT} no disponible` });
  }
  try {
    const resultados = await Promise.allSettled(INBOX_MAILBOXES.map(m => fetchInboxHeaders(m)));
    const mensajes = [];
    const errores = [];
    resultados.forEach((r, i) => {
      if (r.status === 'fulfilled') mensajes.push(...r.value);
      else errores.push({ buzon: INBOX_MAILBOXES[i].user, error: r.reason.message });
    });
    mensajes.sort((a, b) => new Date(b.date) - new Date(a.date));
    _inboxCache = { mensajes, errores };
    _inboxCacheAt = Date.now();
    res.json({ mensajes, errores, cached: false });
  } catch (e) {
    if (_inboxCache) return res.json({ mensajes: _inboxCache.mensajes, errores: _inboxCache.errores, cached: true, error: e.message });
    res.status(503).json({ error: e.message });
  }
});

app.get('/api/inbox/body', requireKey, async (req, res) => {
  const { buzon, uid } = req.query;
  const mailbox = INBOX_MAILBOXES.find(m => m.user === buzon);
  if (!mailbox || !uid) return res.status(400).json({ error: 'buzon/uid requeridos' });
  const ready = await probePort(INBOX_HOST, INBOX_PORT);
  if (!ready) return res.status(503).json({ error: `IMAP ${INBOX_HOST}:${INBOX_PORT} no disponible` });
  let conn;
  try {
    conn = await imapSimple.connect(imapConfig(mailbox));
    await conn.openBox('INBOX');
    const results = await conn.search([['UID', String(uid)]], { bodies: [''], markSeen: false });
    if (!results.length) return res.status(404).json({ error: 'mensaje no encontrado' });
    const raw = results[0].parts.find(p => p.which === '')?.body || '';
    const parsed = await simpleParser(raw);
    res.json({
      from:    parsed.from?.text || '',
      subject: parsed.subject || '(sin asunto)',
      date:    parsed.date || null,
      html:    parsed.html || null,
      text:    parsed.text || null,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  } finally {
    if (conn) conn.end();
  }
});

app.get('/zya-about.js', (req, res) => {
  const aboutPath = path.resolve(__dirname, '..', '_zya-about', 'about.js');
  if (fs.existsSync(aboutPath)) {
    res.setHeader('Content-Type', 'application/javascript');
    res.sendFile(path.resolve(aboutPath));
  } else {
    res.status(404).send('// about.js no encontrado');
  }
});

// ── Static ────────────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`ZYA Dashboard corriendo en http://localhost:${PORT}`);
});
