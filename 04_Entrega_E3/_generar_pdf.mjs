// Genera el PDF para la clienta de la entrega E3 («Construir y validar»).
//
// Uso (desde la raíz del repositorio):
//   node 04_Entrega_E3/_generar_pdf.mjs
//
// Requisitos: Node 22+, Google Chrome y pdfunite (poppler). Toma las cifras de las pruebas de
// pruebas/resultados.json y agrega como anexo el PDF exportado de Figma.
// Resultado: 04_Entrega_E3/1_Construir_y_validar_revision_clienta.pdf

import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');
const SALIDA = join(aqui, '1_Construir_y_validar_revision_clienta.pdf');
const ANEXO = join(raiz, '02_Prototipos/figma_alta_fidelidad/Prototipo_alta_fidelidad.pdf');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const FIGMA_PROTO = 'https://www.figma.com/proto/yr6CiT60vetUCcyweKJ6Ee/Tutor%C3%ADas-%C2%B7-Proceso-principal-%C2%B7-Alta-fidelidad?node-id=8-937&starting-point-node-id=8%3A937&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=1';
const FIGMA_ARCHIVO = 'https://www.figma.com/design/yr6CiT60vetUCcyweKJ6Ee/Tutor%C3%ADas-%C2%B7-Proceso-principal-%C2%B7-Alta-fidelidad?node-id=0-1&t=js6OkWAEQn5ySnFp-1';
const REPO = 'https://github.com/zairvazquez19-svg/502_A_EQUIPO_3';

const R = JSON.parse(readFileSync(join(aqui, 'pruebas/resultados.json'), 'utf8'));
const porTarea = t => { const x = R.resultados.filter(r => r.tarea.startsWith(t)); return `${x.filter(r => r.pasa).length} de ${x.length}`; };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tabla = (enc, filas, cls = '') => `<table class="${cls}"><thead><tr>${enc.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const CSS = `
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
.ok { color: #1f7a5a; font-weight: 700; }
.alta { color: #b3261e; font-weight: 700; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 8pt; font-size: 8.6pt; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: #14284b; color: #fff; text-align: left; padding: 4pt 5pt; font-weight: 700; }
td { border-bottom: 1px solid #d3dce1; padding: 4pt 5pt; vertical-align: top; }
tbody tr:nth-child(even) td { background: #f4f7f9; }
td:first-child { white-space: nowrap; }
.firmas { break-inside: avoid; }
.casillas p { margin: 3pt 0; }
.lineas { border-bottom: 1px solid #9aa8b2; height: 16pt; margin: 0 0 2pt; }
.firma { display: flex; gap: 40pt; margin-top: 34pt; }
.firma div { flex: 1; border-top: 1px solid #1f2a33; padding-top: 4pt; font-size: 9pt; }
.anexo { break-before: page; padding-top: 160pt; text-align: center; }
.anexo h2 { font-size: 18pt; }
`;

const cuerpo = `
<h1>Construcción y validación del proceso principal</h1>
<p class="sub">Prototipo en alta fidelidad, aplicación parcial, pruebas y problemas identificados</p>
<p class="meta">Líder de equipo: Zair de Jesus Vazquez Moreno · Fecha: 30 de noviembre de 2026 · Base: SRS v1.3</p>

<div class="nota">Documento para revisión de la clienta. Presenta lo que el equipo construyó y comprobó en este incremento: el prototipo navegable del proceso principal, la aplicación parcial que lo ejecuta, las pruebas realizadas y los problemas encontrados. <b>No agrega funciones fuera del SRS.</b> Todos los datos son ficticios.</div>

<h2>1. Qué necesitamos de usted</h2>
<div class="pide">
<p style="margin-bottom:4pt">Le pedimos <b>aprobar todo lo presentado en este documento</b>: el prototipo, la aplicación parcial, los resultados de las pruebas y las correcciones realizadas.</p>
<ol>
<li><b>Revisar</b> el prototipo navegable (sección 4) y, si lo desea, probar la aplicación parcial (sección 5).</li>
<li><b>Elegir una opción para P-03</b> (sección 7): ¿se permiten acuerdos cuya fecha límite ya pasó?</li>
<li><b>Responder en el hilo</b> con su aprobación y su opción para P-03, como se indica en la sección 10. No necesita firmar este documento.</li>
</ol>
</div>

<h2>2. Qué cambió desde la entrega E2</h2>
<p>El alcance acordado <b>no cambia</b>. Sí cambió cómo presentamos y construimos este incremento, y queremos decírselo con claridad:</p>
${tabla(['Tema', 'En E2 le dijimos', 'Lo que hicimos en E3', 'Por qué'], [
  ['Proceso principal', 'Cinco tareas: iniciar sesión, importar estudiantes, importar antecedentes, permisos por perfil y RN-06 / RN-07.', 'Cinco tareas que siguen a un estudiante de principio a fin: importar estudiantes, importar antecedentes, asignar tutor, registrar sesión y acuerdo, y consultar el expediente.', 'Así se comprueba un ciclo completo. Los permisos por perfil se siguen probando dentro de las tareas (CA-06 y 4 casos de prueba). El inicio de sesión pasa al incremento con servidor.'],
  ['Aplicación', 'Construir el servidor (NestJS y PostgreSQL) con cuentas de prueba.', 'La aplicación parcial es el prototipo v3: ejecuta las 5 tareas en el navegador, sin instalar nada.', 'El servidor no se alcanzó en este incremento. Inicio de sesión, persistencia y transacción en base de datos quedan pendientes (sección 7, L-01 a L-03).'],
  ['Prototipos', '13 pantallas en baja, media y alta fidelidad.', '15 pantallas en alta fidelidad y una portada, navegables. Cada una indica pantalla, rol, requisito y criterio de aceptación.', 'Facilita revisar cada pantalla contra el SRS.'],
  ['Nombre ficticio', 'Problema 2: una tutora ficticia se llamaba igual que usted.', 'La tutora ficticia de PUE ahora se llama «Marina Solís».', 'Evitar confusiones con una persona real.'],
])}

<h2>3. Proceso principal: «Alta y seguimiento de un estudiante»</h2>
${tabla(['Tarea', 'Rol', 'Qué permite comprobar', 'Pantallas', 'Requisitos', 'Criterios'], [
  ['1. Importar estudiantes desde CSV', 'Coordinación de campus', 'Archivo con errores rechazado completo; archivo válido importado de una vez', 'P1.1 a P1.4', 'RF-IMP-01 a 08', 'CA-01, CA-02'],
  ['2. Importar antecedentes académicos', 'Coordinación de campus', 'Mismo «todo o nada» para antecedentes; evaluación incompleta cuando falta el último periodo', 'P2.1, P2.2', 'RF-IMP-01 a 08, RN-06', 'CA-03, CA-04'],
  ['3. Asignar tutor', 'Coordinación de campus', 'Motivo obligatorio, un solo tutor activo, historial y bitácora; el tutor anterior pierde acceso', 'P3.1 a P3.3', 'RF-ASG-01 a 04', 'CA-05, CA-06'],
  ['4. Registrar sesión y acuerdo', 'Tutor', 'Reglas de asistencia y cancelación; acuerdo con fecha límite; próxima fecha de seguimiento', 'P4.1 a P4.3', 'RF-SES-01 a 05, RF-ACU-01, RN-05', 'CA-11, CA-12'],
  ['5. Consultar el expediente', 'Tutor y estudiante', '«Evaluación incompleta» frente a «aún no aplicable»; el estudiante aporta a un acuerdo', 'P5.1 a P5.3', 'RN-06 a 08, RF-ACU-03', 'CA-09, CA-10, CA-15'],
])}

<h2>4. Prototipo en alta fidelidad (Figma)</h2>
<p><b>Prototipo navegable:</b> <a href="${FIGMA_PROTO}">abrir el prototipo</a>. Se abre en el navegador. El recorrido empieza en la portada; se avanza con los botones y filas de cada pantalla, o haciendo clic en la banda morada superior.</p>
<p class="nota" style="font-style:normal">${esc(FIGMA_PROTO)}</p>
<p>Cada pantalla empieza con una <b>ficha</b> (banda morada) que indica el código, el nombre, la tarea, el rol, el requisito del SRS, el criterio de aceptación y qué valida. Las 16 páginas (portada y 15 pantallas) se incluyen en el <b>anexo</b> de este documento. Archivo de diseño: <a href="${FIGMA_ARCHIVO}">ver en Figma</a>.</p>

<h2>5. Aplicación parcial</h2>
<p>Es el archivo <b>prototipo_v3.html</b>: se abre con doble clic en el navegador, sin instalar nada. Arriba se elige el rol en «Ver como» y el usuario. <b>Los datos se reinician al recargar</b>, así que las tareas se recorren en orden, en la misma sesión. Se le compartirá por el mismo hilo; también está en el repositorio (sección 8).</p>
${tabla(['Tarea', 'Cómo recorrerla'], [
  ['1', '«Ver como»: <b>Coordinación de campus</b>, usuario <b>Campus OAX</b> → pestaña <b>Importar CSV</b> → Paso 1: «Cargar estudiantes_oax_con_errores.csv» → «Validar archivo» (7 errores). Después «Cargar estudiantes_oax_corregido.csv» → «Validar archivo» → «Confirmar e importar».'],
  ['2', 'En la misma pestaña, Paso 2: igual que el paso 1, con los archivos de antecedentes.'],
  ['3', 'Pestaña <b>Estudiantes</b> → clic en <b>Ana Cruz López</b> → «Asignar tutor»: elegir Lucía Herrera, escribir el motivo → «Guardar asignación».'],
  ['4', '«Ver como»: <b>Tutor</b>, usuario <b>Lucía Herrera (OAX)</b> → clic en Ana → «Registrar sesión» → «Guardar sesión». Luego «Nuevo acuerdo» con fecha límite → «Agregar acuerdo», y «Próxima fecha de seguimiento» → «Guardar fecha».'],
  ['5', 'Como la tutora, abrir a <b>Diego Morales</b> (evaluación incompleta) y a <b>Gabriela Ramos</b> (aún no aplicable). Después «Ver como»: <b>Estudiante</b>, usuario <b>00260101 · Carla Jiménez Ríos</b> → «Mi expediente» → «Aportar» en un acuerdo.'],
])}
<p>La pestaña <b>Verificación</b> ejecuta los 15 criterios de aceptación y muestra lo esperado frente a lo obtenido: hoy pasan <b>${R.verificacionIntegrada.pasan} de ${R.verificacionIntegrada.total}</b>.</p>

<h2>6. Pruebas realizadas</h2>
<p>Se escribieron <b>${R.total} casos de prueba automáticos</b> sobre la aplicación parcial. Cada caso se ejecuta en una página recién abierta y compara el resultado obtenido con el esperado. Hay tres tipos: <b>funcionales</b> (el camino principal con datos válidos), de <b>validación</b> (datos o acciones que el sistema debe rechazar) y <b>exploratorios</b> (casos límite que el SRS no detalla).</p>
${tabla(['Tarea', 'Primera ejecución', 'Después de corregir'], [
  ['1. Importar estudiantes', '7 de 8', porTarea('T1')],
  ['2. Importar antecedentes', '5 de 6', porTarea('T2')],
  ['3. Asignar tutor', '6 de 7', porTarea('T3')],
  ['4. Registrar sesión y acuerdo', '9 de 10', porTarea('T4') + ' (falta su decisión sobre P-03)'],
  ['5. Consultar el expediente', '6 de 6', porTarea('T5')],
  ['Bitácora (transversal)', '0 de 1', porTarea('Transversal')],
  ['<b>Total</b>', '<b>33 de 38</b>', `<b>${R.pasan} de ${R.total}</b>`],
])}
<p><b>Resultado:</b> el proceso principal funciona completo. Todos los caminos válidos terminan bien y todas las acciones inválidas que pide el SRS se rechazan con un mensaje que explica cómo corregirlas. Los problemas aparecieron solo en casos límite. En la segunda ejecución se agregó un caso (PR-39) para comprobar una corrección.</p>

<h2>7. Problemas identificados</h2>
${tabla(['#', 'Problema', 'Qué hicimos', '¿Requiere su decisión?'], [
  ['P-01<br><span class="alta">Alta</span>', 'Se aceptaba un antecedente académico de un periodo que aún no termina (2026-2). Al concluir el periodo, el dato real se rechazaría como «ya existe» y el dato prematuro quedaría fijo.', '<span class="ok">Corregido.</span> Solo se aceptan antecedentes de periodos concluidos.', 'No.'],
  ['P-02<br>Media', 'La regla «el tutor debe ser de la misma sede» solo estaba en la pantalla, no en la lógica.', '<span class="ok">Corregido.</span> La lógica la valida; también se aplicará en el servidor.', 'No.'],
  ['P-03<br>Baja', 'Se puede registrar un acuerdo con fecha límite ya pasada. Por RN-04, el estudiante pasa en ese momento a «Requiere atención» por un acuerdo que nunca estuvo vigente.', 'Pendiente de su decisión.', '<b>Sí.</b> Indique la opción A o B al responder (sección 10).'],
  ['P-04<br>Baja', 'Un nombre con coma entre comillas, como «"López, Ana María"» (así lo guarda Excel), se rechazaba.', '<span class="ok">Corregido.</span> El lector de CSV respeta las comillas.', 'No.'],
  ['P-05<br>Baja', 'La hora de la bitácora salía del reloj real y no de la fecha de prueba del sistema.', '<span class="ok">Corregido.</span>', 'No.'],
])}
<h3>Limitaciones conocidas de la aplicación parcial</h3>
<p>No son fallas: son partes del SRS que esta versión todavía no cubre, y que se atenderán con el servidor.</p>
${tabla(['#', 'Limitación', 'Requisito pendiente'], [
  ['L-01', '«Ver como» elige el rol sin autenticación.', 'RNF-01: cuentas de prueba y validación en servidor.'],
  ['L-02', 'Los datos se pierden al recargar la página.', 'RNF-05: persistencia en PostgreSQL.'],
  ['L-03', 'La importación en una sola transacción se simula en memoria.', 'RNF-02: transacción y restricciones únicas en base de datos.'],
])}

<h2>8. Código e historial de versiones</h2>
<p>Todo está en el repositorio del equipo: <a href="${REPO}">${REPO}</a>. Cada etapa quedó marcada como una versión:</p>
${tabla(['Versión', 'Fecha', 'Qué incluye'], [
  ['v1.0-E1', '12 nov', 'Requerimientos: SRS, minuta, entrevistas, plan y métricas.'],
  ['v2.0-prototipo', '25 nov', 'Prototipo v2, el que usted revisó.'],
  ['v3.0-prototipo', '26 nov', 'Prototipo v3: corrige sus observaciones y verifica los 15 criterios.'],
  ['v4.0-E2', '29 nov', 'Prototipos E2 y documento de procesos.'],
  ['v5.0-E3-figma', '29 nov', 'Prototipo en alta fidelidad de este documento.'],
])}

<h2>9. Siguiente paso</h2>
<p>Con su revisión y su decisión sobre P-03 actualizaremos el SRS a la versión 1.4 y el registro de cambios. Después se construirá el servidor (NestJS, PostgreSQL y node-postgres), que resuelve las limitaciones L-01 a L-03. Le avisaremos por el mismo hilo cuando esté listo para comprobarlo.</p>

<section class="firmas">
<h2>10. Aprobación y firma</h2>
<p>Con este documento solicitamos su <b>aprobación de todo lo presentado</b>: el prototipo en alta fidelidad, la aplicación parcial con el proceso principal completo, los resultados de las pruebas y las correcciones de los problemas P-01, P-02, P-04 y P-05.</p>
<div class="pide">
<p style="margin-bottom:4pt"><b>Para aprobar, responda en el hilo de seguimiento</b> con un mensaje como este:</p>
<p style="margin:0 0 4pt 10pt"><i>«Apruebo lo presentado en el documento de E3. Para P-03 elijo la opción ___.»</i></p>
<p style="margin:0">Su respuesta en el hilo queda como evidencia de la aprobación; no necesita firmar este documento. Si tiene observaciones, puede escribirlas en el mismo mensaje.</p>
</div>
<div class="casillas">
<p style="margin-top:8pt"><b>Opciones para P-03</b> (acuerdos con fecha límite ya pasada):</p>
<p>A. Se permiten, con un aviso al tutor (por ejemplo, para registrar acuerdos tomados antes).</p>
<p>B. No se permiten: la fecha límite debe ser hoy o posterior.</p>
</div>
<p style="margin-top:8pt">La firma del líder confirma que este documento describe lo construido y probado por el equipo.</p>
<div class="firma">
<div style="flex:0 0 46%"><b>Zair de Jesus Vazquez Moreno</b><br>Líder de equipo · Equipo 3<br><br>Fecha: 30 de noviembre de 2026</div>
</div>
</section>

<section class="anexo">
<h2>Anexo · Pantallas del prototipo</h2>
<p>Portada y 15 pantallas en alta fidelidad, una por página, en el orden del recorrido.</p>
<p class="meta">Nota: la portada dice «16 pantallas»; son 15 pantallas más la portada.</p>
</section>
`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Construcción y validación · E3</title><style>${CSS}</style></head><body>${cuerpo}</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'pdf-e3-'));
const htmlPath = join(tmp, 'doc.html'), docPdf = join(tmp, 'doc.pdf');
writeFileSync(htmlPath, html);

const puerto = 9800 + Math.floor(Math.random() * 150);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${puerto}`, `--user-data-dir=${join(tmp, 'perfil')}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const espera = ms => new Promise(r => setTimeout(r, ms));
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
const pie = '<div style="width:100%;font:7.5px Helvetica,Arial,sans-serif;color:#6b7a86;padding:0 0.85in;display:flex;justify-content:space-between"><span>Universidad Tecnológica de la Mixteca · Ingeniería de Software · Noviembre 2026</span><span>Página <span class="pageNumber"></span></span></div>';
const cab = '<div style="width:100%;font:bold 8.5px Helvetica,Arial,sans-serif;color:#14284b;padding:0 0.85in;border-bottom:2px solid #2a7f8f;padding-bottom:5px;margin:0 0.85in">Incremento E3 · Sistema de Seguimiento de Tutorías</div>';
const r = await cdp('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: cab, footerTemplate: pie });
writeFileSync(docPdf, Buffer.from(r.result.data, 'base64'));
ws.close(); chrome.kill();

execFileSync('pdfunite', [docPdf, ANEXO, SALIDA]);
rmSync(tmp, { recursive: true, force: true });
console.log('PDF generado:', SALIDA);
