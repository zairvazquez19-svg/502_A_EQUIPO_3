// Recorrido de Ana Cruz López en la interfaz conectada a la API (petición de la clienta para la entrega final).
//
// Uso (desde la raíz del repositorio; el árbol de trabajo debe estar limpio):
//   node 06_Presentacion_Final/recorrido_conectado.mjs
//
// Qué hace: levanta PostgreSQL (sin Docker si hace falta), prepara una base limpia, compila y arranca la API
// (que sirve la interfaz en /app/), y maneja Google Chrome sin ventana como lo haría una persona:
// inicia sesión con cada perfil, importa, asigna, registra sesión, acuerdo y seguimiento, intenta una
// consulta sin permiso, REINICIA la API, vuelve a iniciar sesión y comprueba que el expediente se conserva.
// Resultado: evidencia/conectado_resultados.json, evidencia/conectado_RESULTADOS.md y capturas PNG.

import { execSync, spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SERVIDOR = join(RAIZ, '05_Incremento_Servidor', 'servidor');
const EVID = join(AQUI, 'evidencia');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const git = (c) => { try { return execSync('git ' + c, { cwd: RAIZ, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };

/* ---------- 1. Versión probada ---------- */
const GENERADOS = /06_Presentacion_Final\/evidencia\/conectado_/;
const sucio = (git('status --porcelain') || '').split('\n').filter((l) => l.trim() && !GENERADOS.test(l));
if (sucio.length && !process.argv.includes('--permitir-cambios')) {
  console.error('El árbol de trabajo tiene cambios sin commit. La versión probada debe ser exactamente un commit:\n' + sucio.join('\n'));
  process.exit(1);
}
const version = { tag: git('describe --tags --exact-match HEAD'), commit: git('rev-parse HEAD'), cambiosSinCommit: sucio.length > 0 };
console.log(`Versión probada: ${version.tag ?? '(sin tag)'} · ${version.commit}${version.cambiosSinCommit ? ' (con cambios sin commit)' : ''}`);

/* ---------- 2. PostgreSQL, base limpia y API ---------- */
const abierto = (p) => new Promise((r) => { const s = connect(p, '127.0.0.1'); s.once('connect', () => { s.end(); r(true); }); s.once('error', () => r(false)); });
let bd = null;
if (!(await abierto(5432))) {
  bd = spawn(process.execPath, ['db/local.mjs'], { cwd: SERVIDOR, stdio: 'ignore' });
  for (let i = 0; i < 120 && !(await abierto(5432)); i++) await espera(500);
}
const PUERTO = 3300 + Math.floor(Math.random() * 300);
const ENV = { ...process.env, DATABASE_URL: 'postgres://tutorias:tutorias@localhost:5432/tutorias_prueba', JWT_SECRETO: 'recorrido-conectado',
  FECHA_REFERENCIA: '2026-11-03T12:00', PUERTO: String(PUERTO), TZ: 'America/Mexico_City', NODE_ENV: 'production' };
execSync('npm run build', { cwd: SERVIDOR, stdio: 'ignore' });
execSync('node dist/db/migrar.js', { cwd: SERVIDOR, env: ENV, stdio: 'ignore' });
let api = null;
async function arrancarApi() {
  api = spawn(process.execPath, ['dist/src/main.js'], { cwd: SERVIDOR, env: ENV, stdio: 'ignore' });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://localhost:${PUERTO}/salud`)).ok) return; } catch { } await espera(200); }
  throw new Error('La API no arrancó');
}
async function detenerApi() { const p = api; await new Promise((r) => { p.once('exit', r); p.kill('SIGTERM'); }); }
await arrancarApi();
const URL_APP = `http://localhost:${PUERTO}/app/`;

/* ---------- 3. Chrome por CDP ---------- */
const pCdp = 9700 + Math.floor(Math.random() * 200);
const perfil = mkdtempSync(join(tmpdir(), 'recorrido-conectado-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${pCdp}`, `--user-data-dir=${perfil}`, '--no-first-run', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
let destinos = [];
for (let i = 0; i < 50 && !destinos.length; i++) { try { destinos = await (await fetch(`http://127.0.0.1:${pCdp}/json/list`)).json(); } catch { await espera(200); } }
const ws = new WebSocket(destinos.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let nId = 0; const pend = {}; const eventos = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } else if (m.method) eventos.push(m.method); };
const cdp = (method, params = {}) => new Promise((r) => { const i = ++nId; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await cdp('Page.enable');
async function abrir() {
  eventos.length = 0;
  await cdp('Page.navigate', { url: URL_APP });
  for (let i = 0; i < 100 && !eventos.includes('Page.loadEventFired'); i++) await espera(50);
}

// Ayudas que se inyectan en la página: escribir, hacer clic y esperar a que algo aparezca, como una persona.
const AYUDAS = `
const dormir = ms => new Promise(r => setTimeout(r, ms));
async function esperar(f, ms = 8000) { const t0 = Date.now(); for (;;) { const v = f(); if (v) return v; if (Date.now() - t0 > ms) throw new Error('Tiempo agotado esperando: ' + f); await dormir(50); } }
const boton = (t, i = 0) => [...document.querySelectorAll('button')].filter(b => b.textContent.trim() === t)[i];
async function clic(t, i = 0) { const b = await esperar(() => boton(t, i)); b.click(); await dormir(150); }
function poner(id, v) { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }
const mensaje = () => (document.querySelector('.msg') || {}).textContent || '';
async function nuevoMensaje(antes) { return esperar(() => { const m = mensaje(); return m && m !== antes ? m : ''; }); }
async function entrar(correo, contrasena = 'Prueba2026!') { await esperar(() => document.getElementById('lc')); poner('lc', correo); poner('lp', contrasena); document.getElementById('entrar').click(); }
async function salir() { await clic('Cerrar sesión'); await esperar(() => document.getElementById('lc')); }
async function pestana(t) { await clic(t); await dormir(200); }
async function abrirEstudiante(nombre) { const tr = await esperar(() => [...document.querySelectorAll('tr.cl')].find(r => r.textContent.includes(nombre))); tr.click(); await esperar(() => document.querySelector('#exp h2')); }
const sesionActual = () => (document.querySelector('#barra') || {}).textContent || '';
const celdas = tr => tr ? [...tr.children].map(td => { const c = td.cloneNode(true); c.querySelectorAll('button,input').forEach(b => b.remove()); return c.textContent.trim(); }).filter(Boolean).join(' · ') : '';
const fila = (tabla, texto) => [...document.querySelectorAll('#app .card')].filter(c => c.querySelector('h3') && c.querySelector('h3').textContent.startsWith(tabla)).flatMap(c => [...c.querySelectorAll('tr')]).find(r => r.textContent.includes(texto));
`;
async function enPagina(cuerpo) {
  const r = await cdp('Runtime.evaluate', { expression: `(async()=>{${AYUDAS}\n${cuerpo}})()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
  return r.result?.result?.value;
}
async function captura(nombre, selector) {
  const caja = await enPagina(`document.documentElement.dataset.theme='light'; const a=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    const c=[...document.querySelectorAll('#app .card')].filter(x=>x.getBoundingClientRect().top>=a.top).slice(0,3).pop().getBoundingClientRect();
    return {x:a.x+scrollX-8,y:a.y+scrollY-8,width:a.width+16,height:Math.max(a.height,c.bottom-a.top)+16}`);
  const f = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...caja, scale: 1 } });
  writeFileSync(join(EVID, nombre), Buffer.from(f.result.data, 'base64'));
  return nombre;
}

/* ---------- 4. El recorrido ---------- */
const pasos = [];
async function paso(id, perfil, accion, req, esperado, fn) {
  let obtenido, pasa = false;
  try { ({ obtenido, pasa } = await fn()); } catch (e) { obtenido = 'ERROR: ' + e.message; }
  pasos.push({ id, perfil, accion, req, esperado, obtenido, pasa: !!pasa });
  console.log(`${pasa ? 'PASA ' : 'FALLA'}  ${id}  ${accion}`);
}
const inicio = new Date();
await abrir();

await paso('RC-01', 'Sin sesión', 'Abrir la aplicación y pedir la lista de estudiantes sin iniciar sesión', 'RNF-01',
  'La interfaz pide iniciar sesión; la API responde 401 a una petición sin token', async () => {
    const v = await enPagina(`await esperar(() => document.getElementById('lc'));
      const r = await fetch('/estudiantes'); const d = await r.json();
      return { pantalla: !!document.getElementById('lc'), status: r.status, mensaje: d.mensaje, filas: document.querySelectorAll('tr.cl').length }`);
    return { obtenido: `pantalla de inicio de sesión: ${v.pantalla ? 'sí' : 'no'}; estudiantes visibles: ${v.filas}; GET /estudiantes sin token: ${v.status} «${v.mensaje}»`, pasa: v.pantalla && v.filas === 0 && v.status === 401 };
  });

await paso('RC-02', 'Coordinación OAX', 'Entrar con contraseña incorrecta y después con la correcta (coord.oax)', 'RNF-01',
  'Contraseña incorrecta: «Correo o contraseña incorrectos». Correcta: sesión de Coordinación de campus OAX con sus 8 estudiantes', async () => {
    const v = await enPagina(`await entrar('coord.oax@mixteca.edu.mx', 'otra'); const malo = await nuevoMensaje('');
      await entrar('coord.oax@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await esperar(() => document.querySelectorAll('tr.cl').length);
      const filas = [...document.querySelectorAll('tr.cl')];
      return { malo, sesion: sesionActual(), n: filas.length, campus: [...new Set(filas.map(r => r.children[2].textContent))].join(',') }`);
    return { obtenido: `incorrecta: «${v.malo}»; correcta: «${v.sesion.replace('Cerrar sesión', '').trim()}»; ${v.n} estudiantes, campus ${v.campus}`, pasa: v.malo.includes('Correo o contraseña incorrectos') && v.sesion.includes('Coordinación de campus') && v.n === 8 && v.campus === 'OAX' };
  });

await paso('RC-03', 'Coordinación OAX', 'Tarea 1 · Importar estudiantes_oax_con_errores.csv y luego estudiantes_oax_corregido.csv', 'RF-IMP-01 a 07, RNF-02, CA-01, CA-02',
  'Con errores: rechazado con 7 errores y el total no cambia (8). Corregido: total 8 → 12; Ana Cruz López pendiente de asignación', async () => {
    const v = await enPagina(`await pestana('Importar CSV');
      await clic('Cargar estudiantes_oax_con_errores.csv'); await clic('Validar archivo', 0); const malo = await nuevoMensaje('');
      const errores = document.querySelectorAll('#app .card:first-child .tw tr').length - 1;
      await clic('Cargar estudiantes_oax_corregido.csv'); await clic('Validar archivo', 0); const valido = await nuevoMensaje(malo);
      await clic('Confirmar e importar'); const ok = await nuevoMensaje(valido);
      await pestana('Estudiantes'); const ana = await esperar(() => [...document.querySelectorAll('tr.cl')].find(r => r.textContent.includes('Ana Cruz López')));
      return { malo, errores, ok, ana: ana.textContent }`);
    return { obtenido: `con errores: «${v.malo.trim()}» (${v.errores} filas de error) · corregido: «${v.ok.trim()}» · lista: ${v.ana.includes('Pendiente de asignación') ? 'Ana Cruz López, Pendiente de asignación' : v.ana}`,
      pasa: v.errores === 7 && /Total antes: 8; total después del intento: 8/.test(v.malo) && /Total: 8 → 12/.test(v.ok) && v.ana.includes('00260105') && v.ana.includes('Pendiente de asignación') };
  });

await paso('RC-04', 'Coordinación OAX', 'Tarea 2 · Importar antecedentes con errores y luego corregidos', 'RF-IMP-01 a 07, RNF-02, CA-03, CA-04',
  'Con errores: rechazado con 7 errores, ninguna fila incorporada. Corregido: antecedentes 13 → 17', async () => {
    const v = await enPagina(`await pestana('Importar CSV');
      await clic('Cargar antecedentes_oax_con_errores.csv'); await clic('Validar archivo', 1); const malo = await esperar(() => [...document.querySelectorAll('.msg')].map(m => m.textContent).find(t => t.includes('rechazado')));
      const errores = [...document.querySelectorAll('#app .card')][1].querySelectorAll('.tw tr').length - 1;
      await clic('Cargar antecedentes_oax_corregido.csv'); await clic('Validar archivo', 1); await clic('Confirmar e importar');
      const ok = await esperar(() => [...document.querySelectorAll('.msg')].map(m => m.textContent).find(t => t.includes('antecedentes en una sola transacción')));
      return { malo, errores, ok }`);
    return { obtenido: `con errores: «${v.malo.trim()}» (${v.errores} filas de error) · corregido: «${v.ok.trim()}»`, pasa: v.errores === 7 && /Total antes: 13; total después del intento: 13/.test(v.malo) && /Total: 13 → 17/.test(v.ok) };
  });

await paso('RC-05', 'Coordinación OAX', 'Tarea 3 · Asignar tutora a Ana: primero sin motivo, después Lucía Herrera con motivo «Asignación inicial»', 'RF-ASG-01 a 03, CA-05',
  'Sin motivo: «El motivo es obligatorio.». Con motivo: tutora Lucía Herrera desde 2026-11-03, registrada en el historial y en la bitácora', async () => {
    const v = await enPagina(`await pestana('Estudiantes'); await abrirEstudiante('Ana Cruz López');
      poner('nt', 'Lucía Herrera'); poner('mt', ''); await clic('Guardar asignación'); const sin = await nuevoMensaje('');
      poner('nt', 'Lucía Herrera'); poner('mt', 'Asignación inicial'); await clic('Guardar asignación'); const ok = await nuevoMensaje(sin);
      const cab = document.querySelector('#exp p').textContent, hist = celdas(fila('Historial de asignaciones', 'Lucía Herrera'));
      await pestana('Bitácora'); const bit = celdas(fila('Bitácora', 'tutor de Ana Cruz López'));
      return { sin, ok, cab, hist, bit }`);
    return { obtenido: `sin motivo: «${v.sin}» · con motivo: «${v.ok}» · expediente: «${v.cab}» · historial: ${v.hist} · bitácora: ${v.bit}`,
      pasa: v.sin === 'El motivo es obligatorio.' && v.cab.includes('tutor: Lucía Herrera') && v.hist.includes('2026-11-03') && v.hist.includes('Asignación inicial') && v.bit.includes('Coordinación OAX') && v.bit.includes('Asignación inicial') };
  });

await paso('RC-06', 'Tutor: Lucía Herrera', 'Cerrar la sesión de la coordinación y entrar como lucia.herrera', 'RNF-01, RF-ASG-04',
  'Sesión de Tutor; Ana aparece entre sus estudiantes; no ve las pestañas de la coordinación', async () => {
    const v = await enPagina(`await salir(); await entrar('lucia.herrera@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      const ana = await esperar(() => [...document.querySelectorAll('tr.cl')].find(r => r.textContent.includes('Ana Cruz López')));
      return { sesion: sesionActual(), tabs: [...document.querySelectorAll('#nav button')].map(b => b.textContent).join(', '), ana: !!ana }`);
    return { obtenido: `«${v.sesion.replace('Cerrar sesión', '').trim()}»; pestañas: ${v.tabs}; Ana en su lista: ${v.ana ? 'sí' : 'no'}`, pasa: v.sesion.includes('Lucía Herrera') && v.sesion.includes('Tutor') && v.ana && !v.tabs.includes('Importar') };
  });

await paso('RC-07', 'Tutor: Lucía Herrera', 'Tarea 4 · Registrar la sesión del 2026-11-03 a las 10:00, «asistió», tema «Primera sesión»', 'RF-SES-01, RF-SES-02',
  'Sesión guardada en el servidor, con Lucía Herrera como autora', async () => {
    const v = await enPagina(`await abrirEstudiante('Ana Cruz López');
      poner('sf', '2026-11-03'); poner('sh', '10:00'); poner('sr', 'asistió'); poner('sm', 'Presencial'); poner('st', 'Primera sesión'); poner('so', '');
      await clic('Guardar sesión'); const m = await nuevoMensaje('');
      return { m, f: celdas(fila('Sesiones', '2026-11-03 10:00')) }`);
    return { obtenido: `«${v.m}» · fila: ${v.f}`, pasa: v.m === 'Sesión guardada.' && v.f.includes('asistió') && v.f.includes('Primera sesión') && v.f.includes('Lucía Herrera') };
  });

await paso('RC-08', 'Tutor: Lucía Herrera', 'Tarea 4 · Acuerdo «Entregar plan de estudio semanal»: primero con límite 2026-11-02, después 2026-11-17', 'RF-ACU-01, CA-16',
  'Límite de ayer: rechazado con la fecha mínima. Límite 2026-11-17: registrado como «Pendiente»', async () => {
    const v = await enPagina(`const antes = mensaje();
      poner('ax', 'Entregar plan de estudio semanal'); poner('al', '2026-11-02'); await clic('Agregar acuerdo'); const ayer = await nuevoMensaje(antes);
      poner('ax', 'Entregar plan de estudio semanal'); poner('al', '2026-11-17'); await clic('Agregar acuerdo'); const ok = await nuevoMensaje(ayer);
      return { ayer, ok, f: celdas(fila('Acuerdos', 'Entregar plan de estudio semanal')) }`);
    return { obtenido: `2026-11-02: «${v.ayer}» · 2026-11-17: «${v.ok}» · fila: ${v.f}`, pasa: v.ayer.startsWith('La fecha límite debe ser hoy (2026-11-03) o posterior') && v.ok === 'Acuerdo registrado.' && v.f.includes('2026-11-17') && v.f.includes('Pendiente') };
  });

await paso('RC-09', 'Tutor: Lucía Herrera', 'Tarea 4 · Fijar la próxima fecha de seguimiento: 2026-11-17', 'RF-SES-05, RN-10',
  'Fecha guardada; el expediente muestra «Próximo seguimiento: 2026-11-17»', async () => {
    const v = await enPagina(`const antes = mensaje(); poner('ff', '2026-11-17'); await clic('Guardar fecha'); const m = await nuevoMensaje(antes);
      return { m, t: document.getElementById('exp').textContent }`);
    return { obtenido: `«${v.m}» · ${v.t.includes('Próximo seguimiento: 2026-11-17') ? 'Próximo seguimiento: 2026-11-17' : 'sin la fecha'}`, pasa: v.m === 'Fecha de seguimiento guardada.' && v.t.includes('Próximo seguimiento: 2026-11-17') };
  });

await paso('RC-10', 'Tutor: Raúl Mendoza (sin permiso)', 'Entrar como raul.mendoza y abrir por matrícula el expediente de Ana (00260105)', 'RNF-01, RF-ASG-04, CA-06',
  'Ana no está en su lista; el servidor rechaza la consulta con 404 «Sin acceso» y no se muestra ningún dato de Ana', async () => {
    const v = await enPagina(`await salir(); await entrar('raul.mendoza@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await esperar(() => document.getElementById('om'));
      const enLista = [...document.querySelectorAll('tr.cl')].some(r => r.textContent.includes('Ana Cruz López'));
      poner('om', '00260105'); await clic('Abrir'); const c = await esperar(() => document.querySelector('#exp[data-status]'));
      return { sesion: sesionActual(), enLista, status: c.dataset.status, texto: c.textContent, fuga: c.textContent.includes('Primera sesión') || c.textContent.includes('plan de estudio') }`);
    return { obtenido: `«${v.sesion.replace('Cerrar sesión', '').trim()}»; Ana en su lista: ${v.enLista ? 'sí' : 'no'}; pantalla: «${v.texto.slice(0, 120)}…»; datos de Ana visibles: ${v.fuga ? 'sí' : 'no'}`, pasa: !v.enLista && v.status === '404' && v.texto.includes('Sin acceso') && !v.fuga };
  });
const capSinAcceso = await captura('conectado_sin_acceso.png', '#exp');

await paso('RC-11', 'Coordinación PUE y Estudiante (sin permiso)', 'Con las cuentas coord.pue y carla.jimenez, pedir a la API el expediente de Ana y registrar una sesión', 'RNF-01, SRS §7',
  'Coordinación PUE: 404 «Sin acceso» (otra sede). Estudiante Carla: 404 al consultar y 403 al registrar una sesión', async () => {
    const v = await enPagina(`await salir();
      const tok = async c => (await (await fetch('/auth/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo: c, contrasena: 'Prueba2026!' }) })).json()).token;
      const ver = async (c, metodo = 'GET', ruta = '/estudiantes/OAX/00260105', cuerpo) => { const r = await fetch(ruta, { method: metodo, headers: { Authorization: 'Bearer ' + await tok(c), 'Content-Type': 'application/json' }, body: cuerpo && JSON.stringify(cuerpo) }); return r.status + ' «' + (await r.json()).mensaje + '»'; };
      return { pue: await ver('coord.pue@mixteca.edu.mx'), carla: await ver('carla.jimenez@mixteca.edu.mx'),
        carlaSes: await ver('carla.jimenez@mixteca.edu.mx', 'POST', '/estudiantes/OAX/00260105/sesiones', { fecha: '2026-11-03', hora: '11:00', resultado: 'asistió', modalidad: 'Presencial', tema: 'x', observaciones: '' }) }`);
    return { obtenido: `coord.pue consulta: ${v.pue} · carla consulta: ${v.carla} · carla registra sesión: ${v.carlaSes}`, pasa: v.pue === '404 «Sin acceso»' && v.carla === '404 «Sin acceso»' && v.carlaSes.startsWith('403') };
  });

// Reinicio del servidor: se detiene el proceso de la API y se vuelve a arrancar; PostgreSQL conserva los datos.
await detenerApi();
await arrancarApi();
await abrir();

await paso('RC-12', 'Tutor: Lucía Herrera', 'Tarea 5 · Tras reiniciar la API, volver a iniciar sesión como lucia.herrera y abrir el expediente de Ana', 'RNF-05, RF-ATN-01, CA-04',
  'El expediente conserva la tutora, la sesión del 2026-11-03, el acuerdo «Pendiente» con límite 2026-11-17 y el seguimiento del 2026-11-17', async () => {
    const v = await enPagina(`await entrar('lucia.herrera@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await abrirEstudiante('Ana Cruz López'); const t = document.getElementById('exp').textContent;
      return { cab: document.querySelector('#exp p').textContent, ses: celdas(fila('Sesiones', '2026-11-03 10:00')), acu: celdas(fila('Acuerdos', 'Entregar plan de estudio semanal')), seg: t.includes('Próximo seguimiento: 2026-11-17'), ant: t }`);
    return { obtenido: `expediente: «${v.cab}» · sesión: ${v.ses} · acuerdo: ${v.acu} · seguimiento 2026-11-17: ${v.seg ? 'sí' : 'no'}`,
      pasa: v.cab.includes('tutor: Lucía Herrera') && v.ses.includes('asistió') && v.ses.includes('Primera sesión') && v.acu.includes('2026-11-17') && v.acu.includes('Pendiente') && v.seg };
  });
const capExpediente = await captura('conectado_expediente_ana.png', '#exp');

await paso('RC-13', 'Coordinación OAX', 'Tras el reinicio, entrar como coord.oax: expediente de Ana, historial y bitácora', 'RNF-05, RF-ASG-03, RNF-03',
  'Ana con tutora Lucía Herrera e historial «Asignación inicial»; la bitácora conserva las importaciones, la asignación, la sesión, el acuerdo y el seguimiento', async () => {
    const v = await enPagina(`await salir(); await entrar('coord.oax@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await abrirEstudiante('Ana Cruz López'); const hist = celdas(fila('Historial de asignaciones', 'Lucía Herrera'));
      await pestana('Bitácora'); const filas = [...document.querySelectorAll('#app tr')].map(r => r.textContent);
      const busca = t => filas.some(f => f.includes(t));
      return { hist, imp: busca('Importación de 4 estudiantes') && busca('Importación de 4 antecedentes'), asg: busca('Asignación de tutor de Ana Cruz López'), ses: busca('Sesión «asistió» de Ana Cruz López'), acu: busca('Acuerdo registrado para Ana Cruz López'), seg: busca('Fecha de seguimiento de Ana Cruz López') }`);
    return { obtenido: `historial: ${v.hist} · bitácora: importaciones ${v.imp ? 'sí' : 'no'}, asignación ${v.asg ? 'sí' : 'no'}, sesión ${v.ses ? 'sí' : 'no'}, acuerdo ${v.acu ? 'sí' : 'no'}, seguimiento ${v.seg ? 'sí' : 'no'}`,
      pasa: v.hist.includes('Asignación inicial') && v.imp && v.asg && v.ses && v.acu && v.seg };
  });

/* ---------- Funciones de alcance en la misma interfaz conectada (después del recorrido de Ana) ---------- */
await paso('RC-14', 'Coordinación OAX', 'Reportes: situación actual de OAX y filtro por la tutora Lucía Herrera', 'RF-REP-01, RF-REP-02',
  'Cifras calculadas por la API: 11 activos, 3 sin tutor (Ana ya no está en «Pendientes de asignación»); con el filtro de Lucía solo aparecen sus estudiantes', async () => {
    const v = await enPagina(`await pestana('Reportes'); await esperar(() => document.querySelector('#app .kp'));
      const kp = t => [...document.querySelectorAll('#app .kp')][0].querySelectorAll('div')[t].querySelector('b').textContent;
      const lista = t => { const h = [...document.querySelectorAll('#app h3')].find(x => x.textContent.startsWith(t)); const tb = h && h.nextElementSibling && h.nextElementSibling.querySelector('table'); return tb ? [...tb.querySelectorAll('tr')].slice(1).map(r => r.children[1].textContent + ' (' + r.children[2].textContent + ')') : []; };
      const activos = kp(0), sinTutor = kp(2), pend = lista('Pendientes de asignación');
      const sel = document.querySelector('#app select'); sel.value = 'Lucía Herrera'; sel.dispatchEvent(new Event('change'));
      await dormir(300); await esperar(() => document.querySelector('#app .kp') && document.querySelector('#app h3') && [...document.querySelectorAll('#app h3')].some(h => h.textContent.includes('Lucía Herrera')));
      const atencion = lista('Requieren atención'), insuf = lista('Información insuficiente');
      return { activos, sinTutor, pend, atencion, insuf }`);
    const soloLucia = [...v.atencion, ...v.insuf].every((x) => x.endsWith('(Lucía Herrera)'));
    return { obtenido: `activos ${v.activos}; sin tutor ${v.sinTutor}; pendientes de asignación: ${v.pend.join(', ')} · filtro Lucía: requieren atención ${v.atencion.join(', ') || 'ninguno'}; información insuficiente ${v.insuf.join(', ') || 'ninguno'}`,
      pasa: v.activos === '11' && v.sinTutor === '3' && v.pend.length === 3 && !v.pend.some((x) => x.includes('Ana')) && soloLucia && v.atencion.length + v.insuf.length > 0 };
  });

await paso('RC-15', 'Tutor: Lucía Herrera', 'Confirmar el cumplimiento del acuerdo de Ana (sin evidencia y con evidencia) y corregir sus propias observaciones de la sesión', 'RF-ACU-02, RF-AUD-01, RF-AUD-03',
  'Sin evidencia: «La evidencia breve es obligatoria.». Con evidencia: «Cumplido 2026-11-03». La corrección propia se guarda en la bitácora', async () => {
    const v = await enPagina(`await salir(); await entrar('lucia.herrera@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await abrirEstudiante('Ana Cruz López');
      await clic('Confirmar cumplimiento'); poner('ce', ''); await clic('Confirmar'); const sin = await nuevoMensaje('');
      poner('ce', 'Plan de estudio entregado'); await clic('Confirmar'); const ok = await nuevoMensaje(sin);
      const acu = celdas(fila('Acuerdos', 'Entregar plan de estudio semanal'));
      await clic('Corregir'); poner('co', 'Llegó puntual; plan acordado'); await clic('Guardar corrección'); const cor = await nuevoMensaje(ok);
      return { sin, ok, acu, cor, ses: celdas(fila('Sesiones', '2026-11-03 10:00')) }`);
    return { obtenido: `sin evidencia: «${v.sin}» · con evidencia: «${v.ok}»; acuerdo: ${v.acu} · corrección: «${v.cor}»; sesión: ${v.ses}`,
      pasa: v.sin === 'La evidencia breve es obligatoria.' && v.acu.includes('Cumplido 2026-11-03') && v.acu.includes('Plan de estudio entregado') && v.cor.startsWith('Corrección guardada') && v.ses.includes('Llegó puntual; plan acordado') && v.ses.includes('Corrección propia del tutor') };
  });

await paso('RC-16', 'Estudiante: Carla Jiménez', 'Entrar como carla.jimenez y aportar información a su acuerdo', 'RF-ACU-03, RF-ATN-02',
  'Solo ve su expediente; el aporte se guarda y el estado del acuerdo no cambia', async () => {
    const v = await enPagina(`await salir(); await entrar('carla.jimenez@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await esperar(() => document.querySelector('#exp h2')); const antes = celdas(fila('Acuerdos', 'Entregar horario de estudio'));
      poner('ap0', 'Ya subí mi horario actualizado'); await clic('Aportar'); const m = await nuevoMensaje('');
      return { nombre: document.querySelector('#exp h2').textContent, tabs: [...document.querySelectorAll('#nav button')].map(b => b.textContent).join(', '), antes, m, despues: celdas(fila('Acuerdos', 'Entregar horario de estudio')) }`);
    const estado = (t) => (t.match(/Cumplido \d{4}-\d{2}-\d{2}|Pendiente|Vencido/) || [''])[0];
    return { obtenido: `expediente: ${v.nombre}; pestañas: ${v.tabs} · «${v.m}» · acuerdo: ${v.despues}`,
      pasa: v.nombre === 'Carla Jiménez Ríos' && v.m.startsWith('Aporte enviado') && v.despues.includes('Ya subí mi horario actualizado') && estado(v.antes) === estado(v.despues) && estado(v.despues) !== '' };
  });

await paso('RC-17', 'Coordinación nacional', 'Resumen nacional y bitácora de la red', 'RF-REP-01, RNF-04, RNF-03, CA-14',
  'El resumen no muestra nombres ni matrículas; la bitácora conserva la corrección con su autor original y el cumplimiento', async () => {
    const v = await enPagina(`await salir(); await entrar('coord.nacional@mixteca.edu.mx'); await esperar(() => document.getElementById('salir'));
      await pestana('Resumen nacional'); await esperar(() => document.querySelector('#app table'));
      const t = document.getElementById('app').textContent;
      const fugas = ['Ana Cruz López', '00260105', 'Carla Jiménez', '00260101', 'Sofía Cruz', 'Iker Domínguez'].filter(x => t.includes(x));
      const red = [...document.querySelectorAll('#app tr')].map(r => r.textContent).find(x => x.startsWith('Red')) || '';
      await pestana('Bitácora'); const corr = celdas(fila('Bitácora', 'Corrección de sesión')), cum = celdas(fila('Bitácora', 'Cumplimiento confirmado'));
      return { fugas, red: celdas([...document.querySelectorAll('#app tr')].find(r => r.textContent.startsWith('Red')) || null) || red, corr, cum }`);
    return { obtenido: `identificadores en el resumen: ${v.fugas.length}${v.fugas.length ? ' (' + v.fugas.join(', ') + ')' : ''} · bitácora: ${v.corr} | ${v.cum}`,
      pasa: v.fugas.length === 0 && v.corr.includes('Lucía Herrera') && v.corr.includes('Corrección propia del tutor') && v.cum.includes('Plan de estudio entregado') };
  });

/* ---------- 5. Cierre y evidencia ---------- */
ws.close(); chrome.kill(); await detenerApi(); if (bd) bd.kill();
try { rmSync(perfil, { recursive: true, force: true }); } catch { }
const pasan = pasos.filter((p) => p.pasa).length;
const salida = { fecha: inicio.toISOString(), version, fechaReferencia: ENV.FECHA_REFERENCIA, total: pasos.length, pasan, fallan: pasos.length - pasan, pasos, capturas: [capSinAcceso, capExpediente] };
writeFileSync(join(EVID, 'conectado_resultados.json'), JSON.stringify(salida, null, 2) + '\n');
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const fecha = inicio.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long', timeStyle: 'short' });
let md = `# Recorrido de Ana Cruz López en la interfaz conectada a la API\n\nGenerado por \`recorrido_conectado.mjs\`. Fecha: ${fecha} (hora del centro de México). Fecha de referencia del servidor: ${ENV.FECHA_REFERENCIA}.\n\n`;
md += `**Versión probada:** ${version.tag ? `\`${version.tag}\` · ` : ''}commit \`${version.commit}\`${version.cambiosSinCommit ? ' **con cambios sin commit**' : ''}.\n\n**Resultado:** ${pasan} de ${pasos.length} pasos cumplen lo esperado. Entre RC-11 y RC-12 se detuvo y se volvió a arrancar la API.\n\n`;
md += '| Paso | Perfil | Acción | Requisito | Esperado | Obtenido | Resultado |\n|---|---|---|---|---|---|---|\n';
for (const p of pasos) md += `| ${p.id} | ${esc(p.perfil)} | ${esc(p.accion)} | ${esc(p.req)} | ${esc(p.esperado)} | ${esc(p.obtenido)} | ${p.pasa ? 'Pasa' : '**Falla**'} |\n`;
md += `\nCapturas: \`${capSinAcceso}\` (RC-10) y \`${capExpediente}\` (RC-12).\n`;
writeFileSync(join(EVID, 'conectado_RESULTADOS.md'), md);
console.log(`\n${pasan}/${pasos.length} pasos del recorrido conectado pasan`);
process.exit(pasan === pasos.length ? 0 : 1);
