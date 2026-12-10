// Genera 06_Presentacion_Final/502_A_3.pdf: el documento único de la presentación final
// (pruebas de aceptación contra el SRS v1.5, versión entregada, instrucciones de uso, pendientes y uso de IA).
//
// Uso (desde la raíz del repositorio), después de correr las tres suites sobre el tag final:
//   node 06_Presentacion_Final/_generar_502_A_3.mjs
// Lee evidencia/v3_resultados.json, evidencia/servidor_resultados.json y evidencia/conectado_resultados.json
// (ver README de esta carpeta).
// Requisitos: Node 22+ y Google Chrome (ruta en la variable CHROME si no es la de macOS).

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CSS, PIE, esc, tabla, htmlAPdf } from '../04_Entrega_E3/_pdf.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const EVID = join(AQUI, 'evidencia');
const leer = (n) => JSON.parse(readFileSync(join(EVID, n), 'utf8'));
const V3 = leer('v3_resultados.json');
const SV = leer('servidor_resultados.json');
const RC = leer('conectado_resultados.json'); // recorrido de Ana en la interfaz conectada a la API
const R7 = leer('rnf07_resultados.json'); // capturas y medidas de apoyo a la revisión manual de RNF-07

// Revisión manual de RNF-07 en la presentación (la pidió la clienta el 9 dic 2026). Después de la presentación,
// anotar aquí lo observado y volver a generar el PDF. Mientras quede en null, el PDF lo muestra como «se anota en la presentación».
const RNF07_PRESENTACION = null; // p. ej. { fecha: '10 de diciembre de 2026', estrecha: '…', escritorio: '…', mensaje: '…', resultado: 'Cumple' }

// Integrantes del equipo (la evaluación de E3 pidió identificarlos a todos). Si queda en null, el PDF lo marca como pendiente.
const INTEGRANTES = ['Arias Mendoza Ángel Adrian', 'Juárez Jiménez Yarelli Sinai', 'Lorenzano Sánchez Leonardo Emanuel', 'Vázquez Moreno Zair de Jesús (líder)'];
if (!INTEGRANTES) console.warn('AVISO: falta la lista de integrantes del equipo (INTEGRANTES).');

const REPO = 'https://github.com/zairvazquez19-svg/502_A_EQUIPO_3';
const APP = 'https://zairvazquez19-svg.github.io/502_A_EQUIPO_3/';
const FECHA_ENTREGA = '10 de diciembre de 2026';
// Actividades en las que se usó Figma AI. Si queda en null, el PDF lo marca como pendiente de confirmar.
const FIGMA_AI = 'la generación de las pantallas del prototipo en Figma';

/* ---------- Versión: las tres suites deben venir del mismo commit ---------- */
const vV3 = V3.version ?? {}, vSV = SV.version ?? {}, vRC = RC.version ?? {};
const mismaVersion = vV3.commit && vV3.commit === vSV.commit && vV3.commit === vRC.commit && !vV3.cambiosSinCommit && !vRC.cambiosSinCommit;
if (!mismaVersion) console.warn('AVISO: las tres suites no se ejecutaron sobre el mismo commit limpio.', vV3, vSV, vRC);
const TAG = vSV.tag ?? vV3.tag ?? '(sin tag)';
const COMMIT = vSV.commit ?? vV3.commit ?? '';
const fechaMx = (iso) => new Date(iso).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long', timeStyle: 'short' });

/* ---------- Pruebas en un solo índice ---------- */
const PR = new Map(V3.resultados.map((r) => [r.id, r]));
const PS = new Map(SV.casos.map((c) => [c.id, c]));
const API = new Map(SV.regresion.map((c) => [`API ${c.id}`, c])); // regresión de E3 en la API: «API CA-11», «API CA-16», «API P-01»
const CAINT = new Map(V3.verificacionIntegrada.criterios.map((c) => [c.id, c]));
const RCM = new Map(RC.pasos.map((p) => [p.id, p]));
const pasa = (id) => (PR.get(id) ?? PS.get(id) ?? API.get(id) ?? RCM.get(id))?.pasa;
const existe = (id) => PR.has(id) || PS.has(id) || API.has(id) || RCM.has(id);
// Pruebas e2e de la API que solo se reportan como suite («N de N»): cuentan como cumplidas si la suite pasa completa.
const e2eOk = (() => { const m = /^(\d+) de (\d+)$/.exec(SV.suites?.e2e ?? ''); return !!m && m[1] === m[2]; })();
const E2E_BITACORA = 'e2e «la bitácora es de solo inserción»';
const E2E = {
  'RF-AUD-01': ['e2e PF-01'], 'RF-AUD-02': ['e2e PF-02'], 'RF-AUD-03': ['e2e PF-02'], 'RF-ACU-02': ['e2e PF-03'], 'RF-ACU-03': ['e2e PF-04'],
  'RF-REP-01': ['e2e PF-06', 'e2e PF-07'], 'RF-REP-02': ['e2e PF-06'], 'RNF-03': [E2E_BITACORA, 'e2e PF-05'], 'RNF-04': ['e2e PF-07'],
};

/* ---------- Requisitos del SRS v1.5 (secciones 4, 5 y 9; iguales a los de la v1.4) ---------- */
const REQS = [
  ['RF-IMP-01', 'La coordinación de campus importa los CSV de estudiantes y antecedentes de su sede.'],
  ['RF-IMP-02', 'Formato y encabezados de los CSV (UTF-8, coma como separador, campos entre comillas).'],
  ['RF-IMP-03', 'Matrícula como texto; campus y matrícula identifican al estudiante.'],
  ['RF-IMP-04', 'Se rechazan filas con campo vacío, campus desconocido, correo o periodo inválido, o valores fuera de rango.'],
  ['RF-IMP-05', 'Se rechazan duplicados dentro del archivo y antecedentes de estudiantes inexistentes.'],
  ['RF-IMP-06', 'Un registro que ya existe es un error; no hay sobrescritura.'],
  ['RF-IMP-07', 'Con cualquier error se rechaza el archivo completo; el reporte indica fila, campo y motivo.'],
  ['RF-IMP-08', 'El archivo válido se incorpora tras confirmar, en una sola transacción, y queda en la bitácora.'],
  ['RF-ASG-01', 'El estudiante activo sin tutor aparece como pendiente de asignación.'],
  ['RF-ASG-02', 'Un solo tutor activo a la vez.'],
  ['RF-ASG-03', 'La coordinación de campus asigna o cambia el tutor con motivo obligatorio y fecha del día.'],
  ['RF-ASG-04', 'El tutor anterior pierde el acceso; sus registros conservan su autoría.'],
  ['RF-SES-01', 'El tutor activo registra sesiones con fecha, hora, modalidad, tema, resultado y observaciones.'],
  ['RF-SES-02', 'Catálogo de resultados: programada, asistió, no asistió, cancelada por el tutor o por el estudiante.'],
  ['RF-SES-03', 'La cancelación guarda fecha, hora y motivo del aviso; la del estudiante solo vale con aviso previo.'],
  ['RF-SES-04', 'No se registra asistencia de una sesión futura ni una sesión pasada como programada.'],
  ['RF-SES-05', 'El tutor fija la próxima fecha de seguimiento; al vencer, el estudiante vuelve a pendiente de programación.'],
  ['RF-ACU-01', 'Acuerdos con descripción y fecha límite obligatoria, que debe ser hoy o posterior (CA-16).'],
  ['RF-ACU-02', 'Solo el tutor confirma el cumplimiento, con fecha y evidencia breve.'],
  ['RF-ACU-03', 'El estudiante aporta información a un acuerdo sin cambiar su estado.'],
  ['RF-ACU-04', 'Los acuerdos no se eliminan; «vencido» es un pendiente con fecha límite pasada.'],
  ['RF-AUD-01', 'El tutor activo corrige solo sus propios registros.'],
  ['RF-AUD-02', 'La coordinación de campus corrige registros de tutores anteriores, con justificación.'],
  ['RF-AUD-03', 'Toda corrección guarda autor original, responsable, fecha y hora, motivo, y valores anterior y nuevo.'],
  ['RF-ATN-01', 'Calcula «requiere atención» con RN-01 a RN-04 y muestra el motivo y el dato.'],
  ['RF-ATN-02', 'El estudiante ve sus motivos en lenguaje claro y respetuoso.'],
  ['RF-REP-01', 'Reporte de campus y resumen nacional, con filtros por campus, periodo y tutor.'],
  ['RF-REP-02', 'Los reportes separan la situación actual de la actividad del periodo seleccionado.'],
  ['RN-01', 'Promedio menor a 7 en el último periodo concluido.'],
  ['RN-02', '2 o más materias reprobadas en ese mismo periodo.'],
  ['RN-03', '2 o más «no asistió» en el periodo actual.'],
  ['RN-04', '1 o más acuerdos pendientes con fecha límite pasada.'],
  ['RN-05', 'Las cancelaciones (del tutor, o del estudiante con aviso previo) no cuentan como inasistencia.'],
  ['RN-06', 'Sin antecedente del último periodo concluido: evaluación incompleta.'],
  ['RN-07', 'Ingreso posterior al último periodo concluido: evaluación aún no aplicable.'],
  ['RN-08', 'En RN-06 y RN-07 se evalúan RN-03 y RN-04; no se muestra como «sin problemas».'],
  ['RN-09', 'Pendiente de asignación: activo sin tutor activo (no es motivo de atención).'],
  ['RN-10', 'Pendiente de programación: sin sesión futura ni fecha de seguimiento vigente.'],
  ['RNF-01', 'Autenticación con cuentas de prueba (hash) y permisos por perfil validados en cada endpoint.'],
  ['RNF-02', 'Importación en una sola transacción en PostgreSQL, con reversión completa ante cualquier falla.'],
  ['RNF-03', 'Bitácora de solo inserción.'],
  ['RNF-04', 'Agregados sin identificadores; sin diagnósticos ni CURP.'],
  ['RNF-05', 'Persistencia en PostgreSQL que sobrevive a reinicios.'],
  ['RNF-06', 'Funciona con 900 estudiantes y 45 tutores.'],
  ['RNF-07', 'Interfaz web responsiva en español; los errores dicen qué falló y cómo corregirlo.'],
  ['RNF-08', 'El periodo actual se calcula con la fecha vigente y el catálogo.'],
];

// Pruebas del servidor y de la regresión en la API que cubren cada requisito.
const EN_API = {
  'RF-IMP-01': ['PS-P03', 'PS-P04'], 'RF-IMP-03': ['PS-I02'], 'RF-IMP-04': ['PS-I01'], 'RF-IMP-05': ['PS-I06'],
  'RF-IMP-06': ['PS-I04'], 'RF-IMP-07': ['PS-I01', 'PS-I06'], 'RF-IMP-08': ['PS-I02', 'PS-I03', 'PS-I05'],
  'RF-ASG-02': ['PS-P02'], 'RF-ASG-03': ['PS-P02', 'PS-P06', 'PS-P07'], 'RF-ASG-04': ['PS-P02'],
  'RF-SES-01': ['PS-P05', 'PS-P08'], 'RF-SES-03': ['API CA-11'], 'RF-ACU-01': ['API CA-16'], 'RF-ACU-04': ['API CA-16'],
  'RN-05': ['API CA-11'], 'RN-06': ['API P-01'], 'RNF-08': ['API P-01'],
  'RNF-01': ['PS-A01', 'PS-A02', 'PS-A03', 'PS-A04', 'PS-P01', 'PS-P02', 'PS-P03', 'PS-P04', 'PS-P05', 'PS-P06', 'PS-P07', 'PS-P08'],
  'RNF-02': ['PS-I01', 'PS-I02', 'PS-I03', 'PS-I04', 'PS-I05', 'PS-I06'], 'RNF-05': ['PS-D01', 'PS-D02'],
};
// Casos del v3 que cubren un requisito sin nombrarlo en su campo «req».
const EXTRA_V3 = {
  'RF-SES-02': ['PR-22', 'PR-23', 'PR-24', 'PR-25', 'PR-26'], 'RN-09': ['PR-03'], 'RN-10': ['PR-29'],
  'RF-ATN-01': ['PR-32', 'PR-33', 'PR-34', 'PR-35'], 'RN-04': ['PR-41'],
};
const nombra = (req, id) => new RegExp(`(^|[^A-Z0-9-])${id.replace(/-/g, '\\-')}(?![0-9])`).test(req);
const pruebasV3 = (id) => [...new Set([...V3.resultados.filter((r) => nombra(r.req, id)).map((r) => r.id), ...(EXTRA_V3[id] ?? [])])];
// Pasos del recorrido conectado que cubren un requisito dentro de un rango («RF-IMP-01 a 07», «RF-ASG-01 a 03»).
const EXTRA_RC = {
  'RF-IMP-02': ['RC-03', 'RC-04'], 'RF-IMP-03': ['RC-03'], 'RF-IMP-04': ['RC-03', 'RC-04'], 'RF-IMP-05': ['RC-04'], 'RF-IMP-06': ['RC-03'],
  'RF-IMP-07': ['RC-03', 'RC-04'], 'RF-IMP-08': ['RC-03', 'RC-04'], 'RF-ASG-02': ['RC-05'], 'RF-ASG-03': ['RC-05'],
};
const pruebasRC = (id) => [...new Set([...RC.pasos.filter((p) => nombra(p.req, id)).map((p) => p.id), ...(EXTRA_RC[id] ?? [])])];
// CA de la verificación integrada que nombran el requisito (por su relación con el SRS §10).
const CA_REQ = { 'RF-AUD-02': ['CA-08'], 'RF-AUD-03': ['CA-08'], 'RF-ASG-04': ['CA-06', 'CA-07'], 'RNF-04': ['CA-14'], 'RF-REP-01': ['CA-14'], 'RF-ACU-04': ['CA-13'] };

const matriz = REQS.map(([id, texto]) => {
  const v3 = pruebasV3(id).filter(existe), rc = pruebasRC(id).filter(existe), api = (EN_API[id] ?? []).filter(existe), ca = CA_REQ[id] ?? [];
  const extra = E2E[id] ?? [];
  const todas = [...v3, ...rc, ...api];
  const okCA = ca.every((c) => CAINT.get(c)?.pass);
  const estado = !todas.length && !ca.length && !extra.length ? 'sin' : todas.every(pasa) && okCA && (!extra.length || e2eOk) ? 'ok' : 'falla';
  const donde = [v3.length || ca.length ? 'v3' : '', rc.length ? 'interfaz conectada' : '', api.length || extra.length ? 'API' : ''].filter(Boolean).join(', ');
  return { id, texto, v3, rc, api, ca, extra, estado, donde };
});
const nOk = matriz.filter((m) => m.estado === 'ok').length, nFalla = matriz.filter((m) => m.estado === 'falla').length, sinProbar = matriz.filter((m) => m.estado === 'sin');

/* ---------- Criterios de aceptación ---------- */
const CA_API = { 'CA-01': ['PS-I01'], 'CA-02': ['PS-I02'], 'CA-03': ['PS-I06'], 'CA-04': ['PS-I06'], 'CA-05': ['PS-P02'], 'CA-06': ['PS-P02'], 'CA-11': ['API CA-11'], 'CA-16': ['API CA-16'] };
const criterios = V3.verificacionIntegrada.criterios.map((c) => {
  const v3 = V3.resultados.filter((r) => nombra(r.req, c.id)).map((r) => r.id), api = CA_API[c.id] ?? [];
  const rc = RC.pasos.filter((p) => nombra(p.req, c.id)).map((p) => p.id);
  const ok = c.pass && [...v3, ...rc, ...api].every(pasa);
  return { ...c, v3, rc, api, ok };
});
const caOk = criterios.filter((c) => c.ok).length;

/* ---------- Ayudas de presentación ---------- */
const est = (e) => ({ ok: '<span class="ok">Cumple</span>', falla: '<span class="alta">Falla</span>', sin: '<span class="sinp">Sin prueba automática</span>' }[e]);
const res = (p) => (p ? '<span class="ok">Pasa</span>' : '<span class="alta">No pasa</span>');
const ids = (l) => l.map((x) => (x === 'Verificación v3' ? 'Verificación v3' : `<code class="id">${esc(x)}</code>`)).join(' ');
// Une el texto observado sin dobles signos (p. ej. «“no asistió”.; sesiones» → «“no asistió”; sesiones»).
const limpio = (t) => String(t).replace(/\.;/g, ';').replace(/\.\./g, '.');
const v3Pasan = V3.pasan, v3Total = V3.total, svPasan = SV.pasan, svTotal = SV.total;
const regOk = SV.regresion.filter((c) => c.pasa).length;
const svPor = (v) => SV.casos.filter((c) => c.verificacion === v);
const filasSV = (cs) => cs.map((c) => [`<b>${c.id}</b>`, esc(c.caso), esc(c.esperado), esc(limpio(c.observado)), res(c.pasa)]);
const firma = join(RAIZ, 'recursos', 'firmas', 'firma_zair_vazquez.png');

const declaracionIA = `Para la elaboración de este trabajo se utilizaron Claude Code (Anthropic) y Figma AI (Figma, Inc.) como apoyo en `
  + `la programación y las pruebas automáticas del prototipo v3 y de la API, la redacción y revisión de la documentación y de este documento, `
  + `los scripts que generan los PDF${FIGMA_AI ? ` y ${esc(FIGMA_AI)}` : ' y <span class="falta">[FALTA: actividades realizadas con Figma AI]</span>'}. `
  + 'Quienes firman este trabajo han revisado y editado el contenido, verificado las fuentes y asumen plena responsabilidad por la versión final.';
if (!FIGMA_AI) console.warn('AVISO: falta indicar en FIGMA_AI para qué se usó Figma AI (declaración de uso de IA).');

/* ---------- Pendientes y limitaciones ---------- */
const PENDIENTES = [
  ['L-01', 'La API no está publicada en un servidor; el enlace público abre la interfaz en modo demostrativo.', 'Acceso a la aplicación; RNF-01 y RNF-05 desde el enlace público.',
    'La interfaz conectada (inicio de sesión real, datos en PostgreSQL) funciona cuando la API se ejecuta con las instrucciones de la sección 3, en http://localhost:3000/app/. El enlace de GitHub Pages abre la misma interfaz sin servidor: ahí «Ver como» no es un inicio de sesión y los datos se reinician al recargar. Ninguna de las cinco tareas queda afectada, pero la clienta todavía no puede dar a usuarios reales un enlace público.', 'Desplegar la API con PostgreSQL en un servidor de la universidad o en un servicio de alojamiento.'],
  ['L-02', 'La corrección de registros de un tutor anterior por la coordinación no está en el recorrido conectado automático.', 'RF-AUD-02 (y su bitácora, RF-AUD-03); CA-08.',
    'Está en la API y en la interfaz conectada, y la comprueban la prueba e2e PF-02 de la API y CA-08 en el v3; el recorrido RC no la ejecuta desde el navegador. No afecta las cinco tareas del proceso principal.', 'Agregar ese paso al recorrido conectado.'],
  ['L-03', 'Los supuestos A a I no tienen confirmación por escrito de la clienta.', 'SRS v1.5 §3 (por ejemplo, periodos, fecha de referencia y reglas de cancelación).',
    'El sistema aplica la decisión ejecutiva registrada en el SRS. Si la clienta decide distinto en algún supuesto, habría que ajustar la regla y su prueba.', 'Pedir a la clienta que confirme o corrija los supuestos A a I.'],
  ['L-04', 'Las pruebas y la interfaz usan una fecha de referencia fija (3 nov 2026, 12:00).', 'RNF-08; reglas que dependen de «hoy» (RN-03, RN-04, RN-10, CA-16).',
    'Así los resultados se pueden repetir igual. La API toma la fecha vigente si no se fija FECHA_REFERENCIA, pero la interfaz calcula los indicadores con la fecha fija; por eso la API se arranca con FECHA_REFERENCIA=2026-11-03T12:00, y la interfaz avisa si no coinciden.', 'Que la interfaz tome la fecha que informa la API antes de usarla con datos reales.'],
  ['L-05', 'La persistencia se probó con PostgreSQL 16 embebido (procesos locales), no con Docker.', 'RNF-05 (PS-D01, PS-D02, RC-12, RC-13).',
    'El resultado es válido: se reiniciaron procesos reales de PostgreSQL y de la API. La variante con docker compose existe en el repositorio, pero no se ejecutó en esta versión.', 'Ejecutar persistencia.mjs en una máquina con Docker antes de desplegar.'],
  ['L-06', 'La falla a mitad de la importación es simulada.', 'RNF-02 (PS-I03).',
    'La falla se provoca con una variable que solo funciona en modo de prueba. No se probó una caída real del servidor o de la red, aunque la transacción la revertiría igual.', 'Ninguna inmediata; se puede agregar una prueba que corte la conexión.'],
  ['L-07', 'RNF-07 no tiene prueba automática; se revisa a mano (sección 2.7). En un teléfono, la pantalla «Importar CSV» queda más ancha que la pantalla.', 'RNF-07.',
    'En la revisión previa, a 390 px de ancho la ayuda de importación muestra la lista de encabezados del CSV en una sola línea que no se divide; esa pantalla mide unos 700 px y hay que desplazarse a lo ancho para leer la línea completa. El mensaje de error y la tabla de errores sí se leen completos. En la lista de estudiantes, la columna «Situación» se ve desplazando la tabla. En escritorio no hay desbordes. No afecta ninguna de las cinco tareas.', 'Permitir que la línea de encabezados se divida (una regla de CSS) en la siguiente versión, y repetir la revisión.'],
  ['L-08', 'El volumen de 900 estudiantes solo se probó en el v3.', 'RNF-06 (PR-08).',
    'No se midió el tiempo de la API con 900 estudiantes. Con los datos de prueba, cada petición responde de inmediato.', 'Agregar una prueba de volumen a la API.'],
];

/* ---------- Documento ---------- */
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${CSS}
code { font-size: 8.3pt; background: #eef2f5; padding: 0 2pt; }
code.id { white-space: nowrap; font-size: 7.6pt; }
.sinp { color: #9a5b00; font-weight: 700; }
.falta { background: #ffe08a; font-weight: 700; }
.portada td:first-child { width: 28%; font-weight: 700; white-space: normal; }
.cifras { display: flex; gap: 8pt; margin: 10pt 0; }
.cifras div { flex: 1; border: 1px solid #d3dce1; padding: 6pt; text-align: center; }
.cifras b { display: block; font-size: 15pt; color: #14284b; }
.cifras span { font-size: 8pt; color: #5b6b78; }
.salto { break-before: page; }
table.chica { font-size: 7.8pt; }
table.chica td:nth-child(4), table.chica td:nth-child(5) { font-size: 7.6pt; }
.firma { margin-top: 18pt; width: 45%; font-size: 9pt; break-inside: avoid; }
.firma img { height: 52pt; display: block; margin: 0 0 -4pt 20pt; }
.firma .linea { border-top: 1px solid #1f2a33; padding-top: 4pt; }
.decl { border: 1px solid #14284b; padding: 10pt 12pt; font-style: italic; }
pre { background: #f4f7f9; padding: 6pt 8pt; font-size: 8pt; white-space: pre-wrap; margin: 4pt 0 8pt; break-inside: avoid; }
</style></head><body>

<h1>Sistema de Seguimiento de Tutorías</h1>
<p class="sub">Presentación final · Pruebas de aceptación, versión entregada, instrucciones de uso y pendientes conocidos</p>
<p class="meta">Universidad Tecnológica de la Mixteca · Ingeniería de Software · Todos los datos son ficticios</p>

${tabla(['Dato', 'Valor'], [
  ['Proyecto', 'Sistema de Seguimiento de Tutorías (campus OAX, PUE y VER)'],
  ['Equipo', 'Equipo 3 · grupo 502 A'],
  ['Integrantes', INTEGRANTES ? INTEGRANTES.map(esc).join('<br>') : 'Zair de Jesus Vazquez Moreno (líder) · <span class="falta">[FALTA: nombres de los demás integrantes]</span>'],
  ['Clienta', 'Elena Vargas'],
  ['Repositorio en GitHub', `<a href="${REPO}">${REPO}</a>`],
  ['Aplicación conectada a la API', '<code>http://localhost:3000/app/</code> al ejecutar la API (sección 3)'],
  ['Aplicación en línea (modo demostrativo)', `<a href="${APP}">${APP}</a>`],
  ['Versión entregada', `<i>tag</i> <code>${esc(TAG)}</code> · commit <code>${esc(COMMIT)}</code>`],
  ['Especificación vigente', 'SRS v1.5 (mismos requisitos y 16 criterios de aceptación, CA-01 a CA-16, que la v1.4)'],
  ['Fecha', FECHA_ENTREGA],
], 'portada')}

<div class="${mismaVersion ? 'hecho' : 'pide'}"><b>${mismaVersion ? 'La demostración y todas las pruebas corresponden a la misma versión' : 'AVISO: las pruebas no corresponden a un mismo commit limpio'}:</b> <code>${esc(TAG)}</code> (commit <code>${esc(COMMIT.slice(0, 7))}</code>). Pruebas ejecutadas el ${esc(fechaMx(RC.fecha))} (interfaz conectada), el ${esc(fechaMx(V3.fecha))} (v3) y el ${esc(fechaMx(vSV.fecha))} (servidor), hora del centro de México</div>

<div class="cifras">
  <div><b>${RC.pasan} / ${RC.total}</b><span>pasos del recorrido de Ana en la interfaz conectada</span></div>
  <div><b>${caOk} / ${criterios.length}</b><span>criterios de aceptación cumplidos</span></div>
  <div><b>${nOk} / ${matriz.length}</b><span>requisitos con pruebas que pasan</span></div>
  <div><b>${v3Pasan} / ${v3Total}</b><span>casos del v3 (interfaz y reglas)</span></div>
  <div><b>${svPasan} / ${svTotal}</b><span>casos del servidor (API y PostgreSQL)</span></div>
</div>

<h3>Contenido</h3>
${tabla(['Evidencia de la rúbrica', 'Dónde está'], [
  ['1. Demostración mediante escenarios', 'Sección 1 (escenarios y prueba que respalda cada uno). Guion detallado: <code>06_Presentacion_Final/GUION_DEMO.md</code>'],
  ['2. Pruebas de aceptación contra los requerimientos', 'Sección 2 (criterios, matriz de requisitos, casos con esperado, obtenido y evidencia; lo que quedó sin probar; revisión manual de RNF-07 en 2.7)'],
  ['3. Aplicación y código de la versión entregada', 'Sección 3'],
  ['4. Documentación y pendientes conocidos', 'Sección 4 (instrucciones de uso) y sección 5 (pendientes, requisito afectado e impacto)'],
  ['Declaración de uso de IA', 'Sección 6'],
])}

<h3>Qué parte del alcance quedó comprobada</h3>
<p>El proceso principal acordado, <b>«Alta y seguimiento de un estudiante»</b> (importar estudiantes, importar antecedentes, asignar tutor, registrar sesión y acuerdo, y consultar el expediente), funciona de principio a fin con sus cuatro roles <b>en la interfaz conectada a la API</b>. Se comprobó de tres formas, todas sobre la misma versión:</p>
<ul>
<li><b>Recorrido de Ana Cruz López en la interfaz conectada a la API:</b> Chrome maneja la interfaz como una persona. Cada perfil inicia sesión con su cuenta; se sigue el mismo expediente desde la importación y la asignación hasta la sesión, el acuerdo y el seguimiento; perfiles sin permiso intentan consultarlo y el servidor los rechaza; se reinicia la API, se vuelve a iniciar sesión y el expediente conserva lo registrado. Incluye reportes, resumen nacional, correcciones con bitácora, confirmación de cumplimiento y aportes del estudiante. Pasan <b>${RC.pasan} de ${RC.total}</b> pasos.</li>
<li><b>API con PostgreSQL 16:</b> inicio de sesión, permisos validados en el servidor, persistencia tras reinicios e importación en una sola transacción con reversión completa. Pasan <b>${svPasan} de ${svTotal}</b> casos, más ${esc(SV.suites.e2e)} pruebas e2e.</li>
<li><b>Reglas de la interfaz (v3):</b> las reglas de atención, los permisos y las pantallas de los 4 roles. Cumple los <b>${caOk} de ${criterios.length}</b> criterios de aceptación del SRS v1.5.</li>
</ul>
<p><b>Lo que no quedó comprobado</b> se explica en la sección 5, con el requisito y la tarea que afecta. Ninguno de esos pendientes impide las cinco tareas del proceso principal.</p>

<!-- ───────────── 1 ───────────── -->
<h2>1. Demostración mediante escenarios</h2>
<p>Cada escenario empieza con datos conocidos y termina en un resultado que se puede ver en pantalla. La última columna indica la prueba automática que comprueba el mismo resultado en la versión <code>${esc(TAG)}</code>.</p>
<p>El escenario 1 es el que pidió la clienta para la entrega final y se presenta en la interfaz conectada a la API (<code>http://localhost:3000/app/</code>). Los escenarios 2 a 5 muestran reglas que el recorrido de Ana no ejercita por completo.</p>
${tabla(['#', 'Escenario', 'Roles (cuentas)', 'Reglas que se muestran', 'Resultado verificable', 'Pruebas'], [
  ['1', '<b>Recorrido de Ana Cruz López en la interfaz conectada a la API</b>: tareas 1 a 5, perfiles sin permiso, reinicio y seguimiento', 'Coordinación OAX (<code>coord.oax</code>); tutora Lucía Herrera (<code>lucia.herrera</code>); sin permiso: <code>raul.mendoza</code>, <code>coord.pue</code>, <code>carla.jimenez</code>; estudiante <code>carla.jimenez</code>; <code>coord.nacional</code>', 'Inicio de sesión real; importación todo o nada; motivo obligatorio; fecha límite hoy o posterior; permisos validados en el servidor; persistencia en PostgreSQL', 'Total OAX 8 → 12; expediente de Ana con tutora, sesión, acuerdo y seguimiento al 17 nov; 404 «Sin acceso» y 403 a los perfiles sin permiso; tras reiniciar la API y volver a entrar, el expediente, el historial y la bitácora se conservan; reportes, cumplimiento, corrección y aporte guardados', ids(RC.pasos.map((p) => p.id))],
  ['2', '<b>Cambio de tutor</b> de Carla y pérdida de acceso del tutor anterior', 'Coordinación OAX; tutores Raúl Mendoza y Lucía Herrera', 'Un solo tutor activo; el anterior pierde el acceso; la autoría se conserva', 'Raúl ve «Sin acceso»; Lucía ve la sesión de Raúl sin poder editarla', ids(['CA-05', 'CA-06', 'CA-07', 'PS-P02'])],
  ['3', '<b>Quién requiere atención</b>', 'Coordinación OAX', 'RN-01 a RN-10', 'Sofía con 2 motivos; Diego y Paula con evaluación incompleta; Gabriela aún no aplicable; Héctor pendiente de programación', ids(['PR-44', 'CA-09', 'CA-10', 'CA-12', 'CA-15'])],
  ['4', '<b>Corrección de un registro de un tutor anterior</b>', 'Coordinación OAX', 'Justificación obligatoria; bitácora con autor original, valor anterior y nuevo', 'La corrección queda en la bitácora con su justificación; sin justificación se rechaza', ids(['CA-08', 'e2e PF-02'])],
  ['5', '<b>Servidor sin interfaz:</b> importación con falla a mitad del proceso (<code>demo_api.mjs</code>)', 'Coordinación de campus', 'Una sola transacción con reversión completa', 'Ninguna fila queda guardada tras la falla; segunda confirmación 409', ids(['PS-I03', 'PS-I04', 'PS-I05'])],
])}

<!-- ───────────── 2 ───────────── -->
<h2 class="salto">2. Pruebas de aceptación contra los requerimientos</h2>
<p>Todas las pruebas son automáticas y se ejecutaron sobre <code>${esc(TAG)}</code>. El recorrido conectado (RC) maneja la interfaz servida por la API en Chrome, escribiendo y pulsando botones como una persona; las del v3 cargan la aplicación en Chrome y usan las mismas funciones que los botones; las del servidor hacen peticiones HTTP a la API contra PostgreSQL 16. La <b>evidencia</b> de cada prueba es su registro de ejecución en el repositorio (<code>06_Presentacion_Final/evidencia/</code>), con lo esperado y lo obtenido, y se puede repetir con los comandos de la sección 3.</p>

<h3>2.1 Resumen: qué se cumplió, qué falló y qué quedó sin probar</h3>
${tabla(['Qué se midió', 'Cumple', 'Falla', 'Sin prueba automática'], [
  ['Recorrido de Ana en la interfaz conectada a la API', `<span class="ok">${RC.pasan}</span>`, `${RC.total - RC.pasan}`, '—'],
  ['Criterios de aceptación del SRS v1.5 (CA-01 a CA-16)', `<span class="ok">${caOk}</span>`, `${criterios.length - caOk}`, '0'],
  [`Requisitos del SRS v1.5 (${matriz.filter((m) => m.id.startsWith('RF')).length} RF, ${matriz.filter((m) => m.id.startsWith('RN-')).length} RN y ${matriz.filter((m) => m.id.startsWith('RNF')).length} RNF)`, `<span class="ok">${nOk}</span>`, `${nFalla}`, `${sinProbar.length}${sinProbar.length ? ': ' + sinProbar.map((m) => m.id).join(', ') : ''}`],
  ['Casos del v3', `<span class="ok">${v3Pasan}</span>`, `${v3Total - v3Pasan}`, '—'],
  ['Casos del servidor (tres verificaciones) y regresión de E3 en la API', `<span class="ok">${svPasan + regOk}</span>`, `${svTotal - svPasan + SV.regresion.length - regOk}`, '—'],
])}
<p><b>Sin prueba automática:</b> ${sinProbar.length ? sinProbar.map((m) => `<code>${m.id}</code> (${esc(m.texto)})`).join('; ') + '. Tiene una revisión manual en la sección 2.7 y queda como pendiente L-07.' : 'ninguno.'} La columna «Dónde» de la matriz indica si cada requisito se comprobó en las reglas de la interfaz (v3), en la interfaz conectada a la API o directamente en la API.</p>

<h3>2.2 Criterios de aceptación del SRS v1.5</h3>
${tabla(['CA', 'Caso', 'Resultado esperado (SRS)', 'Resultado obtenido', 'Evidencia (pruebas)', 'Estado'],
  criterios.map((c) => [`<b>${c.id}</b>`, esc(c.caso), esc(c.esp), esc(limpio(c.obt)), ids(['Verificación v3', ...c.v3, ...c.rc, ...c.api]), c.ok ? '<span class="ok">Cumple</span>' : '<span class="alta">Falla</span>']), 'chica')}

<h3 class="salto">2.3 Matriz de requisitos</h3>
<p>Cada requisito del SRS v1.5 con las pruebas que lo verifican. «Cumple» significa que todas sus pruebas pasan. Las pruebas «e2e PF-…» son de la suite e2e de la API (${esc(SV.suites.e2e)}).</p>
${tabla(['ID', 'Requisito', 'Pruebas', 'Dónde', 'Estado'],
  matriz.map((m) => [`<b>${m.id}</b>`, esc(m.texto), ids([...m.rc, ...m.v3, ...m.ca, ...m.api, ...m.extra]) || '—', m.donde || '—', est(m.estado)]), 'chica')}

<h3 class="salto">2.4 Recorrido de Ana Cruz López en la interfaz conectada a la API</h3>
<p>Fuente: <code>evidencia/conectado_resultados.json</code>, generado por <code>06_Presentacion_Final/recorrido_conectado.mjs</code> sobre <code>${esc(TAG)}</code>. Base de datos limpia; fecha de referencia del servidor ${esc(String(RC.fechaReferencia).replace('T', ' '))}. <b>Entre RC-11 y RC-12 se detuvo y se volvió a arrancar la API</b>, y cada perfil volvió a iniciar sesión.</p>
${tabla(['ID', 'Perfil', 'Acción', 'Requisito', 'Esperado', 'Obtenido', 'Resultado'],
  RC.pasos.map((p) => [`<b>${p.id}</b>`, esc(p.perfil), esc(p.accion), esc(p.req), esc(p.esperado), esc(limpio(p.obtenido)), res(p.pasa)]), 'chica')}

<figure><img src="${pathToFileURL(join(EVID, 'conectado_sin_acceso.png')).href}" alt="El servidor rechaza la consulta del tutor sin permiso">
<figcaption>Evidencia de RC-10: el tutor Raúl Mendoza abre el expediente de Ana y la interfaz muestra el rechazo del servidor (404 «Sin acceso»).</figcaption></figure>
<figure><img src="${pathToFileURL(join(EVID, 'conectado_expediente_ana.png')).href}" alt="Expediente de Ana después de reiniciar la API">
<figcaption>Evidencia de RC-12: expediente de Ana Cruz López después de reiniciar la API y volver a iniciar sesión como Lucía Herrera.</figcaption></figure>

<h3 class="salto">2.5 Casos del v3: esperado, obtenido y resultado</h3>
<p>Fuente: <code>evidencia/v3_resultados.json</code>. Los casos PR-42 a PR-48 se agregaron para la presentación final y cubren requisitos que antes no tenían una prueba directa.</p>
${tabla(['ID', 'Requisito', 'Caso', 'Esperado', 'Obtenido', 'Resultado'],
  V3.resultados.map((r) => [`<b>${r.id}</b>`, esc(r.req), esc(r.caso), esc(r.esperado), esc(limpio(r.obtenido)), res(r.pasa)]), 'chica')}

<figure><img src="${pathToFileURL(join(EVID, 'recorrido_ana_expediente.png')).href}" alt="Expediente de Ana al terminar el recorrido">
<figcaption>Evidencia de PR-40: expediente de Ana Cruz López al cerrar la tarea 5, capturado por el ejecutor de pruebas en la versión ${esc(TAG)}.</figcaption></figure>

<h3 class="salto">2.6 Casos del servidor: las tres verificaciones</h3>
<p>Fuente: <code>evidencia/servidor_resultados.json</code>. Suites completas: unitarias ${esc(SV.suites.unitarias)}; e2e ${esc(SV.suites.e2e)}. Persistencia probada con: ${esc(SV.entornoPersistencia)}.</p>
<h3>Autenticación (RNF-01)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Autenticación')), 'chica')}
<h3>Permisos por perfil (RNF-01, SRS §7)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Permisos')), 'chica')}
<h3>Persistencia (RNF-05)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Persistencia')), 'chica')}
<h3>Importación transaccional con reversión (RNF-02, RF-IMP)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Importación')), 'chica')}
<h3>Regresión de E3 en la API</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], SV.regresion.map((c) => [`<b>API ${c.id}</b>`, esc(c.caso), esc(c.esperado), esc(limpio(c.observado)), res(c.pasa)]), 'chica')}

<h3 class="salto">2.7 Revisión manual de RNF-07 (interfaz responsiva y mensajes de error)</h3>
<p>RNF-07 pide una interfaz web responsiva en español, con errores que indiquen qué falló y cómo corregirlo. No tiene prueba automática. La clienta pidió (9 dic 2026) mostrar en la presentación la interfaz en una pantalla estrecha y en escritorio, y un mensaje de importación que indique qué falló y cómo corregirlo, y anotar aquí el resultado observado.</p>
<h3>Revisión previa</h3>
<p>Para preparar la revisión, el ${esc(fechaMx(R7.fecha))} se abrió la interfaz conectada a la API en Chrome con el código de <code>${esc(TAG)}</code>${R7.version?.codigoIgualAlTag ? '' : ' <span class="alta">(el código no coincide con el tag)</span>'}, como coordinación OAX, en tamaño de teléfono (390 × 844) y de escritorio (1440 × 900), y se validó el archivo <code>estudiantes_oax_con_errores.csv</code>. Se repite con <code>node 06_Presentacion_Final/revision_rnf07.mjs</code>.</p>
${tabla(['Qué se revisó', 'Esperado (RNF-07)', 'Observado', 'Resultado'], [
  ['Pantalla estrecha (390 px)', 'La interfaz se adapta al ancho; se puede usar sin perder información', `Inicio de sesión, encabezado y pestañas se ajustan (las pestañas pasan a dos renglones). La lista de estudiantes mide ${R7.resultados.estrecha.estudiantes.anchoPagina} px, sin desborde; la columna «Situación» se ve desplazando la tabla (${R7.resultados.estrecha.estudiantes.tablas[0].anchoTabla} px en ${R7.resultados.estrecha.estudiantes.tablas[0].anchoDisponible} px). En «Importar CSV», la línea de encabezados del CSV no se divide y la pantalla mide ${R7.resultados.estrecha.anchoPagina} px: hay que desplazarse a lo ancho para leerla completa.`, '<span class="sinp">Cumple con observaciones</span> (L-07)'],
  ['Escritorio (1440 px)', 'Todo el contenido cabe y se lee', `Sin desbordes: la página mide ${R7.resultados.escritorio.anchoPagina} px y la lista de estudiantes cabe completa.`, '<span class="ok">Cumple</span>'],
  ['Mensaje de importación con errores', 'Dice qué falló y cómo corregirlo, en español', `«${esc(R7.resultados.estrecha.mensaje)}», seguido de una tabla con la fila, el campo y el motivo de cada error (por ejemplo: fila 3, campus, «Campus desconocido»). Se lee completo en las dos pantallas.`, '<span class="ok">Cumple</span>'],
], 'chica')}
<div style="display:flex;gap:10pt;align-items:flex-start;margin:8pt 0">
<figure style="flex:1;margin:0"><img src="${pathToFileURL(join(EVID, 'rnf07_estrecha_estudiantes.png')).href}" alt="Lista de estudiantes en pantalla estrecha"><figcaption>Teléfono (390 px): lista de estudiantes de la coordinación OAX.</figcaption></figure>
<figure style="flex:1;margin:0"><img src="${pathToFileURL(join(EVID, 'rnf07_estrecha_error.png')).href}" alt="Mensaje de importación con errores en pantalla estrecha"><figcaption>Teléfono (390 px): mensaje de importación con errores y tabla de errores. Arriba se ve la línea de encabezados cortada en el borde.</figcaption></figure>
</div>
<figure><img src="${pathToFileURL(join(EVID, 'rnf07_escritorio_error.png')).href}" alt="Mensaje de importación con errores en escritorio">
<figcaption>Escritorio (1440 px): el mismo mensaje de importación con errores.</figcaption></figure>
<h3>Resultado observado en la presentación</h3>
${RNF07_PRESENTACION ? tabla(['Qué se revisó', 'Observado en la presentación'], [
  ['Pantalla estrecha', esc(RNF07_PRESENTACION.estrecha)],
  ['Escritorio', esc(RNF07_PRESENTACION.escritorio)],
  ['Mensaje de importación', esc(RNF07_PRESENTACION.mensaje)],
  ['<b>Resultado</b>', `<b>${esc(RNF07_PRESENTACION.resultado)}</b>`],
]) + `<p>Revisión hecha el ${esc(RNF07_PRESENTACION.fecha)}, frente a la clienta, con la versión <code>${esc(TAG)}</code>.</p>`
  : '<p class="sinp">Se anota después de la revisión en la presentación del 10 de diciembre de 2026, con la versión ' + esc(TAG) + '.</p>'}

<!-- ───────────── 3 ───────────── -->
<h2 class="salto">3. Aplicación y código de la versión entregada</h2>
${tabla(['Dato', 'Valor'], [
  ['Repositorio', `<a href="${REPO}">${REPO}</a> (público)`],
  ['Versión presentada', `<i>tag</i> <code>${esc(TAG)}</code> · commit <code>${esc(COMMIT)}</code>`],
  ['Ver esa versión en GitHub', `<a href="${REPO}/tree/${esc(TAG)}">${REPO}/tree/${esc(TAG)}</a>`],
  ['Aplicación conectada a la API', '<code>http://localhost:3000/app/</code>, al ejecutar la API como se indica abajo'],
  ['Aplicación en línea (modo demostrativo, sin servidor)', `<a href="${APP}">${APP}</a>`],
  ['Interfaz (código)', '<code>02_Prototipos/v3_actual/</code>: <code>prototipo_v3.html</code>, <code>.css</code>, <code>.js</code> y <code>conectado.js</code> (modo conectado a la API)'],
  ['API (código)', '<code>05_Incremento_Servidor/servidor/</code>: NestJS 11, TypeScript, PostgreSQL 16 con node-postgres'],
  ['Pruebas', '<code>04_Entrega_E3/pruebas/</code> (v3) y <code>05_Incremento_Servidor/servidor/test/</code> (API)'],
])}
<h3>Cómo obtener la versión exacta</h3>
<pre>git clone ${REPO}.git
cd 502_A_EQUIPO_3
git checkout ${esc(TAG)}</pre>
<h3>Cómo ejecutar la aplicación conectada a la API</h3>
<p>Requiere Node 22 o superior. No requiere Docker: si no hay PostgreSQL, el proyecto descarga un PostgreSQL 16 embebido. Con Docker también se puede usar <code>docker compose up -d db</code> en <code>05_Incremento_Servidor</code>.</p>
<pre># Terminal 1 (base de datos)
cd 05_Incremento_Servidor/servidor
npm ci
npm run db:local

# Terminal 2 (API en http://localhost:3000)
cd 05_Incremento_Servidor/servidor
export DATABASE_URL=postgres://tutorias:tutorias@localhost:5432/tutorias JWT_SECRETO=demo FECHA_REFERENCIA=2026-11-03T12:00
npm run db:preparar      # crea las tablas, las 7 cuentas de prueba y los datos ficticios
npm run build && npm start</pre>
<p>Después abre <code>http://localhost:3000/app/</code> en el navegador e inicia sesión con una de las cuentas de la sección 4.2.</p>
<h3>Cómo abrir la interfaz sin servidor (modo demostrativo)</h3>
<p>No requiere instalar nada. Abre el enlace en línea, o haz doble clic en <code>02_Prototipos/v3_actual/prototipo_v3.html</code> (deben estar junto a él <code>prototipo_v3.css</code> y <code>prototipo_v3.js</code>). En este modo no hay inicio de sesión real y los datos se reinician al recargar.</p>
<h3>Cómo repetir las pruebas</h3>
<pre># Recorrido de Ana en la interfaz conectada: ${RC.total} pasos (requiere Google Chrome; el árbol de trabajo debe estar limpio)
node 06_Presentacion_Final/recorrido_conectado.mjs

# v3: ${v3Total} casos y 16 criterios (requiere Google Chrome)
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs

# Servidor: ${svTotal} casos, pruebas unitarias, e2e y persistencia (el árbol de trabajo debe estar limpio)
node 05_Incremento_Servidor/pruebas/ejecutar.mjs</pre>

<!-- ───────────── 4 ───────────── -->
<h2>4. Instrucciones básicas de uso</h2>
<h3>4.1 Interfaz en el navegador</h3>
<p><b>Conectada a la API</b> (<code>http://localhost:3000/app/</code>): se inicia sesión con correo y contraseña (cuentas en la sección 4.2). La pantalla muestra solo lo que el servidor permite ver a ese perfil, y cada acción la valida y la guarda el servidor en PostgreSQL; lo registrado se conserva al cerrar sesión, al recargar y al reiniciar la API. Para cambiar de perfil se usa el botón <b>Cerrar sesión</b>.</p>
<p><b>Sin servidor</b> (enlace en línea o archivo local): arriba se elige <b>«Ver como»</b> (el rol) y <b>«Usuario»</b>. No es un inicio de sesión y todo regresa al estado inicial al recargar. En los dos modos los datos son ficticios, la fecha del sistema es el 3 de noviembre de 2026 y las pantallas son las mismas:</p>
${tabla(['Rol', 'Qué puede hacer', 'Cómo'], [
  ['Coordinación de campus', 'Importar estudiantes y antecedentes de su sede; asignar o cambiar tutor; corregir registros de tutores anteriores; reportes y bitácora de su sede', '<b>Importar CSV:</b> cargar o pegar el archivo → <b>Validar archivo</b> → si no hay errores, <b>Confirmar e importar</b>. Primero estudiantes y después antecedentes. <b>Estudiantes:</b> elegir a alguien → <b>Asignar tutor</b> o <b>Cambiar tutor</b>, con el motivo. <b>Reportes:</b> filtros de tutor y de periodo.'],
  ['Tutor', 'Ver solo a sus estudiantes activos; registrar sesiones, acuerdos y la próxima fecha de seguimiento; confirmar cumplimientos; corregir sus propios registros', '<b>Mis estudiantes:</b> elegir a alguien → <b>Registrar sesión</b> (fecha, hora, resultado, modalidad, tema). <b>Agregar acuerdo</b> con una fecha límite de hoy en adelante. <b>Guardar fecha</b> de seguimiento. <b>Confirmar cumplimiento</b> con evidencia breve.'],
  ['Estudiante', 'Ver solo su expediente y sus motivos de atención; aportar información a sus acuerdos', '<b>Mi expediente</b> → en un acuerdo, escribir en «Tu aporte» → <b>Aportar</b>. El estado del acuerdo no cambia: lo confirma el tutor.'],
  ['Coordinación nacional', 'Ver el resumen de la red sin nombres ni matrículas; consultar un expediente (sin modificarlo); bitácora de la red', '<b>Resumen nacional:</b> filtros de campus y periodo. <b>Consulta individual:</b> elegir a alguien.'],
  ['Todos', 'Comprobar los criterios de aceptación y ver los supuestos', 'Pestañas <b>Verificación</b> (ejecuta CA-01 a CA-16) y <b>Supuestos</b>.'],
])}
<h3>4.2 API</h3>
<p>Todas las cuentas de prueba usan la contraseña <code>Prueba2026!</code>: <code>carla.jimenez</code> (estudiante, OAX), <code>lucia.herrera</code> y <code>raul.mendoza</code> (tutores, OAX), <code>marina.solis</code> (tutora, PUE), <code>coord.oax</code> y <code>coord.pue</code> (coordinación de campus) y <code>coord.nacional</code>, todas con <code>@mixteca.edu.mx</code>.</p>
${tabla(['Petición', 'Para qué', 'Quién'], [
  ['<code>POST /auth/entrar</code> <code>{correo, contrasena}</code>', 'Iniciar sesión; devuelve el token (vence en 8 h)', 'Todos'],
  ['<code>GET /estudiantes</code>', 'Lista de estudiantes dentro de su alcance', 'Todos (cada uno ve lo suyo)'],
  ['<code>GET /estudiantes/:campus/:matricula</code>', 'Expediente; fuera de alcance responde 404 «Sin acceso»', 'Todos (según alcance)'],
  ['<code>POST /importaciones/:tipo/validar</code> (cuerpo <code>text/csv</code>)', 'Validar un CSV de <code>estudiantes</code> o <code>antecedentes</code>', 'Coordinación de campus'],
  ['<code>POST /importaciones/:validacionId/confirmar</code>', 'Importar lo validado en una sola transacción', 'Coordinación de campus'],
  ['<code>GET /tutores</code> y <code>POST /estudiantes/:campus/:matricula/asignacion</code>', 'Tutores disponibles y asignación con motivo', 'Coordinación de campus'],
  ['<code>POST …/sesiones</code>, <code>POST …/acuerdos</code>, <code>PUT …/seguimiento</code>', 'Seguimiento del estudiante', 'Tutor activo'],
  ['<code>PUT …/sesiones/:id/observaciones</code> <code>{observaciones, justificacion}</code>', 'Corregir un registro; queda en la bitácora con valores anterior y nuevo', 'Tutor activo (lo suyo); coordinación de campus (tutores anteriores, con justificación)'],
  ['<code>POST …/acuerdos/:id/cumplimiento</code> <code>{evidencia}</code>', 'Confirmar el cumplimiento de un acuerdo', 'Tutor activo'],
  ['<code>POST …/acuerdos/:id/aportes</code> <code>{texto}</code>', 'Aportar información a un acuerdo sin cambiar su estado', 'Estudiante'],
  ['<code>GET /reportes/campus</code> y <code>GET /reportes/nacional</code>', 'Reporte de campus (filtros de tutor y periodo) y resumen nacional sin identificadores', 'Coordinación de campus; coordinación nacional'],
  ['<code>GET /bitacora</code>', 'Bitácora según el alcance', 'Coordinación de campus y nacional'],
  ['<code>GET /salud</code>', 'Comprobar que la API y PostgreSQL responden', 'Público'],
])}
<p>Envía el token en el encabezado <code>Authorization: Bearer &lt;token&gt;</code>. Para un recorrido completo sin escribir peticiones: <code>node 06_Presentacion_Final/demo_api.mjs</code>.</p>

<!-- ───────────── 5 ───────────── -->
<h2 class="salto">5. Limitaciones y pendientes conocidos</h2>
<p>Para cada pendiente se indica el requisito o el proceso que afecta, el impacto para la clienta y lo que se propone. Las funciones del alcance acordado (proceso principal, reportes de campus y resumen nacional, correcciones con bitácora, confirmación de cumplimiento y aportes del estudiante) están implementadas en la API y en la interfaz conectada, y ningún pendiente impide las cinco tareas. El pendiente L-01 es el que separa esta versión de un sistema listo para usuarios reales.</p>
${tabla(['ID', 'Pendiente o limitación', 'Requisito o proceso que afecta', 'Impacto para la clienta', 'Qué se propone'],
  PENDIENTES.map(([id, p, r, i, q]) => [`<b>${id}</b>`, esc(p), esc(r), esc(i), esc(q)]), 'chica')}

<!-- ───────────── 6 ───────────── -->
<h2>6. Declaración de uso de IA</h2>
<p class="decl">${declaracionIA}</p>
<p>Varios commits hechos con ayuda de la IA llevan la línea <code>Co-Authored-By: Claude</code>. En otros esa línea se perdió cuando se reorganizó el historial del repositorio el 7 de diciembre, así que el historial de Git no muestra todo el uso de IA: la referencia completa es esta declaración. Las decisiones del proyecto (supuestos, alcance y aceptación) son del equipo y de la clienta, y ningún resultado de prueba de este documento se escribió a mano: todos salen de la ejecución de las pruebas.</p>

<div class="firma">${existsSync(firma) ? `<img src="${pathToFileURL(firma).href}" alt="Firma">` : ''}<div class="linea"><b>Zair de Jesus Vazquez Moreno</b><br>Líder del equipo 3 · grupo 502 A</div></div>

</body></html>`;

const salida = join(AQUI, '502_A_3.pdf');
await htmlAPdf(html, salida, `Sistema de Seguimiento de Tutorías · Presentación final · Equipo 3 (502 A) · ${TAG}`, PIE.replace('Noviembre 2026', 'Diciembre 2026'));
console.log(`PDF generado: ${salida}`);
console.log(`CA ${caOk}/${criterios.length} · requisitos ${nOk}/${matriz.length} (fallan ${nFalla}, sin prueba ${sinProbar.map((m) => m.id).join(', ') || 'ninguno'}) · v3 ${v3Pasan}/${v3Total} · servidor ${svPasan}/${svTotal}`);
