// Ejecuta los casos de prueba de casos.mjs sobre el prototipo v3 (aplicación parcial).
//
// Uso (desde la raíz del repositorio):
//   node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs
//
// Requisitos: Node 22 o superior (usa fetch y WebSocket nativos) y Google Chrome instalado.
// Cada caso se ejecuta en una página recién cargada, para que ningún caso dependa de otro.
// Resultado: resultados.json, resultados.md y recorrido_ana_expediente.png en esta misma carpeta.

import { spawn, execSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PRELUDIO, CASOS, RECORRIDO_ANA } from './casos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const app = resolve(aqui, '../../02_Prototipos/v3_actual/prototipo_v3.html');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const puerto = 9400 + Math.floor(Math.random() * 400);
const perfil = mkdtempSync(join(tmpdir(), 'pruebas-v3-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${perfil}`, '--no-first-run', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));

let destinos = [];
for (let i = 0; i < 50 && !destinos.length; i++) { try { destinos = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json(); } catch { await espera(200); } }
const ws = new WebSocket(destinos.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0; const pendientes = {}; const eventos = [];
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pendientes[m.id]) { pendientes[m.id](m); delete pendientes[m.id]; } else if (m.method) eventos.push(m.method); };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pendientes[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await cdp('Page.enable');

async function cargar() {
  eventos.length = 0;
  await cdp('Page.navigate', { url: pathToFileURL(app).href });
  for (let i = 0; i < 100 && !eventos.includes('Page.loadEventFired'); i++) await espera(50);
}

const inicio = new Date();
const resultados = [];
for (const c of CASOS) {
  await cargar();
  const r = await cdp('Runtime.evaluate', { expression: `(()=>{${PRELUDIO}\n${c.js}})()`, returnByValue: true });
  const v = r.result?.result?.value;
  const error = r.result?.exceptionDetails?.exception?.description;
  resultados.push({ id: c.id, tarea: c.tarea, tipo: c.tipo, req: c.req, caso: c.caso, esperado: c.esperado,
    obtenido: v ? v.obt : `ERROR: ${error || 'sin resultado'}`, pasa: v ? v.pass : false });
  process.stdout.write(`${v && v.pass ? 'PASA ' : 'FALLA'}  ${c.id}  ${c.caso}\n`);
}

// Verificación integrada del propio prototipo (pestaña «Verificación»: CA-01 a CA-16)
await cargar();
const ca = (await cdp('Runtime.evaluate', { expression: 'runCA()', returnByValue: true })).result?.result?.value || [];

// Evidencia del recorrido completo (PR-40): captura del expediente de Ana al cerrar la tarea 5
await cargar();
await cdp('Runtime.evaluate', { expression: `(()=>{${PRELUDIO}\n${RECORRIDO_ANA}\n})()` });
// Tema claro (para el PDF) y recorte del encabezado del expediente hasta la tabla de acuerdos
const caja = (await cdp('Runtime.evaluate', { expression: `(()=>{document.documentElement.dataset.theme='light';
  const a=document.getElementById('exp').getBoundingClientRect(), c=[...document.querySelectorAll('#app .card')].find(x=>/^Acuerdos/.test(x.innerText)).getBoundingClientRect();
  return {x:a.x+scrollX-8,y:a.y+scrollY-8,width:a.width+16,height:c.bottom-a.top+16}})()`, returnByValue: true })).result.result.value;
const foto = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...caja, scale: 1 } });
writeFileSync(join(aqui, 'recorrido_ana_expediente.png'), Buffer.from(foto.result.data, 'base64'));

ws.close(); chrome.kill();
try { rmSync(perfil, { recursive: true, force: true }); } catch { }

// Versión probada: commit y tag, y si había cambios sin commit en la aplicación o en las pruebas
// (los archivos que genera este mismo ejecutor no cuentan).
const git = c => { try { return execSync('git ' + c, { cwd: aqui, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const sinCommit = (git('status --porcelain -- ../../02_Prototipos/v3_actual .') || '').split('\n')
  .filter(l => l.trim() && !/pruebas\/(resultados\.(json|md)|recorrido_ana_expediente\.png)$/.test(l));
const version = { tag: git('describe --tags --exact-match HEAD'), commit: git('rev-parse HEAD'), cambiosSinCommit: sinCommit.length > 0 };

const pasan = resultados.filter(r => r.pasa).length;
const caPasan = ca.filter(r => r.pass).length;
const salida = { fecha: inicio.toISOString(), version, aplicacion: '02_Prototipos/v3_actual/prototipo_v3.html', total: resultados.length, pasan, fallan: resultados.length - pasan, resultados, verificacionIntegrada: { total: ca.length, pasan: caPasan, criterios: ca } };
writeFileSync(join(aqui, 'resultados.json'), JSON.stringify(salida, null, 2) + '\n');

const esc = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const fecha = inicio.toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long', timeStyle: 'short' });
let md = `# Resultados de la ejecución\n\nGenerado por \`ejecutar_pruebas.mjs\`. Fecha: ${fecha} (hora del centro de México).\n\n`;
md += `**Versión probada:** ${version.tag ? `\`${version.tag}\` · ` : ''}commit \`${version.commit ?? 'desconocido'}\`${version.cambiosSinCommit ? ' **con cambios sin commit**' : ''}.\n\n`;
md += `- **Casos de prueba:** ${pasan} de ${resultados.length} pasan.\n- **Verificación integrada del v3 (CA-01 a CA-16):** ${caPasan} de ${ca.length} pasan.\n\n`;
md += '| ID | Tarea | Tipo | Requisito | Caso | Esperado | Obtenido | Resultado |\n|---|---|---|---|---|---|---|---|\n';
for (const r of resultados) md += `| ${r.id} | ${r.tarea} | ${r.tipo} | ${esc(r.req)} | ${esc(r.caso)} | ${esc(r.esperado)} | ${esc(r.obtenido)} | ${r.pasa ? 'Pasa' : '**Falla**'} |\n`;
md += '\n## Verificación integrada (pestaña «Verificación» del v3)\n\n| CA | Caso | Esperado | Obtenido | Resultado |\n|---|---|---|---|---|\n';
for (const r of ca) md += `| ${r.id} | ${esc(r.caso)} | ${esc(r.esp)} | ${esc(r.obt)} | ${r.pass ? 'Pasa' : '**Falla**'} |\n`;
writeFileSync(join(aqui, 'resultados.md'), md);
console.log(`\n${pasan}/${resultados.length} casos pasan · verificación integrada ${caPasan}/${ca.length}`);
