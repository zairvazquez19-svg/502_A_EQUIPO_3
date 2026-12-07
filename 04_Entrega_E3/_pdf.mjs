// Ayuda compartida por los generadores de PDF de la entrega E3: imprime un HTML con Chrome sin interfaz.
// Requisitos: Node 22+ y Google Chrome (ruta en la variable CHROME si no es la de macOS).

import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

export const PIE = '<div style="width:100%;font:7.5px Helvetica,Arial,sans-serif;color:#6b7a86;padding:0 0.85in;display:flex;justify-content:space-between"><span>Universidad Tecnológica de la Mixteca · Ingeniería de Software · Noviembre 2026</span><span>Página <span class="pageNumber"></span></span></div>';
export const cabecera = t => `<div style="width:100%;font:bold 8.5px Helvetica,Arial,sans-serif;color:#14284b;padding:0 0.85in;border-bottom:2px solid #2a7f8f;padding-bottom:5px;margin:0 0.85in">${t}</div>`;

// Estilo común de los documentos (carta, tablas con encabezado oscuro, notas y avisos).
export const CSS = `
@page { size: letter; margin: 0.95in 0.85in 0.8in 0.85in; }
html { font: 10pt/1.45 Helvetica, Arial, sans-serif; color: #1f2a33; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; }
h1 { color: #14284b; font-size: 21pt; margin: 0 0 4pt; line-height: 1.15; }
.sub { color: #5b6b78; font-size: 11pt; margin: 0 0 2pt; }
.meta { color: #5b6b78; font-size: 9pt; margin: 6pt 0 12pt; }
h2 { color: #14284b; font-size: 13.5pt; margin: 16pt 0 6pt; break-after: avoid; }
h3 { color: #14284b; font-size: 10.5pt; margin: 10pt 0 4pt; break-after: avoid; }
p { margin: 0 0 6pt; }
ul, ol { margin: 0 0 6pt; padding-left: 16pt; }
li { margin: 0 0 2pt; }
a { color: #1d5f8a; word-break: break-all; }
.nota { background: #eaf0f3; padding: 8pt 10pt; color: #3d4d59; margin: 8pt 0; }
.pide { background: #fdf3e1; border-left: 4px solid #c98a1b; padding: 8pt 10pt; margin: 8pt 0; }
.hecho { background: #e3f2ec; border-left: 4px solid #1f7a5a; padding: 8pt 10pt; margin: 8pt 0; }
.ok { color: #1f7a5a; font-weight: 700; }
.alta { color: #b3261e; font-weight: 700; }
.nuevo { background: #fff4c2; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 8pt; font-size: 8.6pt; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: #14284b; color: #fff; text-align: left; padding: 4pt 5pt; font-weight: 700; }
td { border-bottom: 1px solid #d3dce1; padding: 4pt 5pt; vertical-align: top; }
tbody tr:nth-child(even) td { background: #f4f7f9; }
tbody tr.nuevo td { background: #fff4c2; }
td:first-child { white-space: nowrap; }
table.envolver td:first-child { white-space: normal; width: 34%; }
figure { margin: 6pt 0 10pt; break-inside: avoid; }
figure img { width: 100%; border: 1px solid #d3dce1; }
figcaption { font-size: 8.5pt; color: #5b6b78; margin-top: 3pt; }
`;

export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const tabla = (enc, filas, cls = '') => `<table class="${cls}"><thead><tr>${enc.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${filas.map(f => Array.isArray(f) ? `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>` : `<tr class="${f.cls || ''}">${f.celdas.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

// Imprime `html` (documento completo) en `salida`. `encabezado` es el texto de la cabecera de cada página; `pie`, el pie (por omisión, PIE).
export async function htmlAPdf(html, salida, encabezado, pie = PIE) {
  const tmp = mkdtempSync(join(tmpdir(), 'pdf-e3-'));
  const htmlPath = join(tmp, 'doc.html');
  writeFileSync(htmlPath, html);
  const puerto = 9800 + Math.floor(Math.random() * 150);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${join(tmp, 'perfil')}`, '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  const espera = ms => new Promise(r => setTimeout(r, ms));
  try {
    let destinos = [];
    for (let i = 0; i < 50 && !destinos.length; i++) { try { destinos = await (await fetch(`http://127.0.0.1:${puerto}/json/list`)).json(); } catch { await espera(200); } }
    const ws = new WebSocket(destinos.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise(r => (ws.onopen = r));
    let id = 0; const pend = {};
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
    const cdp = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
    await cdp('Page.enable');
    await cdp('Page.navigate', { url: pathToFileURL(htmlPath).href });
    await espera(1200);
    const r = await cdp('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: cabecera(encabezado), footerTemplate: pie });
    writeFileSync(salida, Buffer.from(r.result.data, 'base64'));
    ws.close();
  } finally {
    const cerrado = new Promise(r => chrome.once('exit', r));
    chrome.kill();
    await Promise.race([cerrado, espera(3000)]);
    try { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* carpeta temporal: el sistema la limpia */ }
  }
}
