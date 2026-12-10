// Apoyo a la revisión manual de RNF-07 (petición de la clienta, 9 dic 2026): toma capturas de la interfaz conectada a la API
// en pantalla estrecha (390 × 844, teléfono) y en escritorio (1440 × 900), con el mensaje de un archivo de importación con errores,
// y mide si la página se desborda a lo ancho. No sustituye la revisión manual: la deja preparada y documentada.
//
// Uso (desde la raíz del repositorio):  node 06_Presentacion_Final/revision_rnf07.mjs
// Resultado: evidencia/rnf07_resultados.json y evidencia/rnf07_*.png
import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SALIDA = join(AQUI, 'evidencia');
const git = (c) => { try { return execSync('git ' + c, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const SERVIDOR = join(RAIZ, '05_Incremento_Servidor', 'servidor');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const abierto = (p) => new Promise((r) => { const s = connect(p, '127.0.0.1'); s.once('connect', () => { s.end(); r(true); }); s.once('error', () => r(false)); });

let bd = null;
if (!(await abierto(5432))) {
  bd = spawn(process.execPath, ['db/local.mjs'], { cwd: SERVIDOR, stdio: 'ignore' });
  for (let i = 0; i < 120 && !(await abierto(5432)); i++) await espera(500);
}
const PUERTO = 3700 + Math.floor(Math.random() * 200);
const ENV = { ...process.env, DATABASE_URL: 'postgres://tutorias:tutorias@localhost:5432/tutorias_prueba', JWT_SECRETO: 'rnf07',
  FECHA_REFERENCIA: '2026-11-03T12:00', PUERTO: String(PUERTO), TZ: 'America/Mexico_City', NODE_ENV: 'production' };
execSync('npm run build', { cwd: SERVIDOR, stdio: 'ignore' });
execSync('node dist/db/migrar.js', { cwd: SERVIDOR, env: ENV, stdio: 'ignore' });
const api = spawn(process.execPath, ['dist/src/main.js'], { cwd: SERVIDOR, env: ENV, stdio: 'ignore' });
for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://localhost:${PUERTO}/salud`)).ok) break; } catch { } await espera(200); }

const pCdp = 9500 + Math.floor(Math.random() * 100);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${pCdp}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rnf07-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
let destinos = [];
for (let i = 0; i < 50 && !destinos.length; i++) { try { destinos = await (await fetch(`http://127.0.0.1:${pCdp}/json/list`)).json(); } catch { await espera(200); } }
const ws = new WebSocket(destinos.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++n; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const evalua = async (expr) => (await cdp('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true })).result?.result?.value;

const AYUDAS = `const dormir=ms=>new Promise(r=>setTimeout(r,ms));
async function esperar(f,ms=8000){const t=Date.now();for(;;){const v=f();if(v)return v;if(Date.now()-t>ms)throw new Error('espera');await dormir(50);}}
const boton=(t,i=0)=>[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()===t)[i];
async function clic(t,i=0){(await esperar(()=>boton(t,i))).click();await dormir(200);}
function poner(id,v){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}`;

const resultados = {};
for (const [nombre, ancho, alto, movil] of [['estrecha', 390, 844, true], ['escritorio', 1440, 900, false]]) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: movil ? 2 : 1, mobile: movil });
  await cdp('Page.navigate', { url: `http://localhost:${PUERTO}/app/` });
  await espera(1200); await evalua('sessionStorage.clear()');
  await cdp('Page.navigate', { url: `http://localhost:${PUERTO}/app/` });
  await espera(1500);
  await evalua("document.documentElement.dataset.theme='light'");
  const ini = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(SALIDA, `rnf07_${nombre}_inicio.png`), Buffer.from(ini.result.data, 'base64'));
  const r = await evalua(`${AYUDAS}
    document.documentElement.dataset.theme='light';
    await esperar(()=>document.getElementById('lc'));
    poner('lc','coord.oax@mixteca.edu.mx'); poner('lp','Prueba2026!'); document.getElementById('entrar').click();
    await esperar(()=>document.getElementById('salir')); await esperar(()=>document.querySelectorAll('tr.cl').length);
    await clic('Importar CSV'); await clic('Cargar estudiantes_oax_con_errores.csv'); await clic('Validar archivo',0);
    const msg = await esperar(()=>{const m=document.querySelector('.msg');return m&&m.textContent.includes('rechazado')?m.textContent:''});
    const errores=[...document.querySelectorAll('#app .card:first-child .tw tr')].slice(1,4).map(r=>r.textContent.replace(/\\s+/g,' ').trim());
    return { anchoVentana: innerWidth, anchoPagina: document.documentElement.scrollWidth, desbordaHorizontal: document.documentElement.scrollWidth > innerWidth + 1, mensaje: msg.trim(), primerosErrores: errores };`);
  resultados[nombre] = r;
  await evalua("const m=document.querySelector('.msg'); (m.closest('.card')||m).scrollIntoView({block:'start'})");
  await espera(300);
  const fe = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(SALIDA, `rnf07_${nombre}_error.png`), Buffer.from(fe.result.data, 'base64'));
  r.estudiantes = await evalua(`${AYUDAS} await clic('Estudiantes'); await dormir(400); window.scrollTo(0,0); return { anchoPagina: document.documentElement.scrollWidth, tablas: [...document.querySelectorAll('#app table')].map(t => ({ anchoTabla: t.scrollWidth, anchoDisponible: t.parentElement.clientWidth, desplazamientoPropio: getComputedStyle(t.parentElement).overflowX === 'auto' })) }`);
  await espera(300);
  const f = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(SALIDA, `rnf07_${nombre}_estudiantes.png`), Buffer.from(f.result.data, 'base64'));
}
const salida = { fecha: new Date().toISOString(), version: { tag: git('describe --tags --abbrev=0 HEAD'), commit: git('rev-parse HEAD'),
  codigoIgualAlTag: git('diff --quiet v8.0-final HEAD -- 02_Prototipos 05_Incremento_Servidor/servidor/src && echo si') === 'si' }, resultados };
writeFileSync(join(SALIDA, 'rnf07_resultados.json'), JSON.stringify(salida, null, 2) + '\n');
console.log(JSON.stringify(salida, null, 2));
ws.close(); chrome.kill(); api.kill(); if (bd) bd.kill();
process.exit(0);
