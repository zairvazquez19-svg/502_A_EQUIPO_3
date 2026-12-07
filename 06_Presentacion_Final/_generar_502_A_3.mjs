// Genera 06_Presentacion_Final/502_A_3.pdf: el documento único de la presentación final
// (pruebas de aceptación contra el SRS v1.4, versión entregada, instrucciones de uso, pendientes y uso de IA).
//
// Uso (desde la raíz del repositorio), después de correr las dos suites sobre el tag final:
//   node 06_Presentacion_Final/_generar_502_A_3.mjs
// Lee evidencia/v3_resultados.json y evidencia/servidor_resultados.json (ver README de esta carpeta).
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

const REPO = 'https://github.com/zairvazquez19-svg/502_A_EQUIPO_3';
const APP = 'https://zairvazquez19-svg.github.io/502_A_EQUIPO_3/';
const FECHA_ENTREGA = '10 de diciembre de 2026';
// Actividades en las que se usó Figma AI. Si queda en null, el PDF lo marca como pendiente de confirmar.
const FIGMA_AI = 'la generación de las pantallas del prototipo en Figma';

/* ---------- Versión: las dos suites deben venir del mismo commit ---------- */
const vV3 = V3.version ?? {}, vSV = SV.version ?? {};
const mismaVersion = vV3.commit && vV3.commit === vSV.commit && !vV3.cambiosSinCommit;
if (!mismaVersion) console.warn('AVISO: las dos suites no se ejecutaron sobre el mismo commit limpio.', vV3, vSV);
const TAG = vSV.tag ?? vV3.tag ?? '(sin tag)';
const COMMIT = vSV.commit ?? vV3.commit ?? '';
const fechaMx = (iso) => new Date(iso).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long', timeStyle: 'short' });

/* ---------- Pruebas en un solo índice ---------- */
const PR = new Map(V3.resultados.map((r) => [r.id, r]));
const PS = new Map(SV.casos.map((c) => [c.id, c]));
const API = new Map(SV.regresion.map((c) => [`API ${c.id}`, c])); // regresión de E3 en la API: «API CA-11», «API CA-16», «API P-01»
const CAINT = new Map(V3.verificacionIntegrada.criterios.map((c) => [c.id, c]));
const pasa = (id) => (PR.get(id) ?? PS.get(id) ?? API.get(id))?.pasa;
const existe = (id) => PR.has(id) || PS.has(id) || API.has(id);
const E2E_BITACORA = 'e2e «la bitácora es de solo inserción»';

/* ---------- Requisitos del SRS v1.4 (secciones 4, 5 y 9) ---------- */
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
// CA de la verificación integrada que nombran el requisito (por su relación con el SRS §10).
const CA_REQ = { 'RF-AUD-02': ['CA-08'], 'RF-AUD-03': ['CA-08'], 'RF-ASG-04': ['CA-06', 'CA-07'], 'RNF-04': ['CA-14'], 'RF-REP-01': ['CA-14'], 'RF-ACU-04': ['CA-13'] };

const matriz = REQS.map(([id, texto]) => {
  const v3 = pruebasV3(id).filter(existe), api = (EN_API[id] ?? []).filter(existe), ca = CA_REQ[id] ?? [];
  let extra = id === 'RNF-03' ? [E2E_BITACORA] : [];
  const todas = [...v3, ...api];
  const okCA = ca.every((c) => CAINT.get(c)?.pass);
  const estado = !todas.length && !ca.length && !extra.length ? 'sin' : todas.every(pasa) && okCA ? 'ok' : 'falla';
  const donde = [v3.length || ca.length ? 'v3' : '', api.length || extra.length ? 'API' : ''].filter(Boolean).join(' y ');
  return { id, texto, v3, api, ca, extra, estado, donde };
});
const nOk = matriz.filter((m) => m.estado === 'ok').length, nFalla = matriz.filter((m) => m.estado === 'falla').length, sinProbar = matriz.filter((m) => m.estado === 'sin');

/* ---------- Criterios de aceptación ---------- */
const CA_API = { 'CA-01': ['PS-I01'], 'CA-02': ['PS-I02'], 'CA-03': ['PS-I06'], 'CA-04': ['PS-I06'], 'CA-05': ['PS-P02'], 'CA-06': ['PS-P02'], 'CA-11': ['API CA-11'], 'CA-16': ['API CA-16'] };
const criterios = V3.verificacionIntegrada.criterios.map((c) => {
  const v3 = V3.resultados.filter((r) => nombra(r.req, c.id)).map((r) => r.id), api = CA_API[c.id] ?? [];
  const ok = c.pass && [...v3, ...api].every(pasa);
  return { ...c, v3, api, ok };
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
  ['L-01', 'La interfaz web (v3) todavía no usa la API.', 'RNF-01 y RNF-05 en la interfaz; todo el proceso principal (T1 a T5) cuando se usa desde el navegador.',
    'En la interfaz, «Ver como» no es un inicio de sesión real y los datos se reinician al recargar. La clienta todavía no puede poner la interfaz en manos de usuarios reales. La seguridad y la persistencia ya existen y están probadas en la API (20 de 20).', 'Conectar el v3 a la API (inicio de sesión, lectura y escritura). Es el siguiente incremento.'],
  ['L-02', 'La API no tiene aún reportes, correcciones con bitácora, aportes del estudiante ni confirmación de cumplimiento.', 'RF-REP-01, RF-REP-02, RF-AUD-01, RF-AUD-02, RF-ACU-02, RF-ACU-03.',
    'Esas funciones existen y pasan sus pruebas en el v3 (PR-36, PR-42, PR-43, PR-47, PR-48, CA-07, CA-08, CA-13, CA-14), pero sus datos no se guardan en PostgreSQL ni se validan en el servidor.', 'Llevar esas reglas a la API con las mismas pruebas, como se hizo con la importación y la asignación.'],
  ['L-03', 'Los supuestos A a I no tienen confirmación por escrito de la clienta.', 'SRS v1.4 §3 (por ejemplo, periodos, fecha de referencia y reglas de cancelación).',
    'El sistema aplica la decisión ejecutiva registrada en el SRS. Si la clienta decide distinto en algún supuesto, habría que ajustar la regla y su prueba.', 'Pedir a la clienta que confirme o corrija los supuestos A a I.'],
  ['L-04', 'Las pruebas usan una fecha de referencia fija (3 nov 2026, 12:00).', 'RNF-08; reglas que dependen de «hoy» (RN-03, RN-04, RN-10, CA-16).',
    'Así los resultados se pueden repetir igual. En uso normal, la API toma la fecha vigente (sin la variable FECHA_REFERENCIA); el v3 siempre usa la fecha fija.', 'Ninguna para la API. Al conectar el v3, que tome la fecha de la API.'],
  ['L-05', 'La persistencia se probó con PostgreSQL 16 embebido (procesos locales), no con Docker.', 'RNF-05 (PS-D01, PS-D02).',
    'El resultado es válido: se reiniciaron procesos reales de PostgreSQL y de la API. La variante con docker compose existe en el repositorio, pero no se ejecutó en esta versión.', 'Ejecutar persistencia.mjs en una máquina con Docker antes de desplegar.'],
  ['L-06', 'La falla a mitad de la importación es simulada.', 'RNF-02 (PS-I03).',
    'La falla se provoca con una variable que solo funciona en modo de prueba. No se probó una caída real del servidor o de la red, aunque la transacción la revertiría igual.', 'Ninguna inmediata; se puede agregar una prueba que corte la conexión.'],
  ['L-07', 'La interfaz responsiva no tiene prueba automática.', 'RNF-07.',
    'Se revisa a mano en la demostración. Podría verse mal en algún tamaño de pantalla que no se haya revisado.', 'Agregar capturas automáticas en tamaño de teléfono y de escritorio.'],
  ['L-08', 'La API no está publicada en un servidor.', 'Acceso a la aplicación.',
    'La API se ejecuta localmente con las instrucciones de la sección 4. El enlace público solo abre el v3, que funciona sin servidor.', 'Publicarla cuando la interfaz la use (L-01).'],
  ['L-09', 'El volumen de 900 estudiantes solo se probó en el v3.', 'RNF-06 (PR-08).',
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
  ['Equipo', 'Equipo 3 · grupo 502 A · Líder: Zair de Jesus Vazquez Moreno'],
  ['Clienta', 'Elena Vargas'],
  ['Repositorio en GitHub', `<a href="${REPO}">${REPO}</a>`],
  ['Aplicación (v3, en el navegador)', `<a href="${APP}">${APP}</a>`],
  ['Versión entregada', `<i>tag</i> <code>${esc(TAG)}</code> · commit <code>${esc(COMMIT)}</code>`],
  ['Especificación vigente', 'SRS v1.4 (16 criterios de aceptación, CA-01 a CA-16)'],
  ['Fecha', FECHA_ENTREGA],
], 'portada')}

<div class="${mismaVersion ? 'hecho' : 'pide'}"><b>${mismaVersion ? 'La demostración y todas las pruebas corresponden a la misma versión' : 'AVISO: las pruebas no corresponden a un mismo commit limpio'}:</b> <code>${esc(TAG)}</code> (commit <code>${esc(COMMIT.slice(0, 7))}</code>). Pruebas ejecutadas el ${esc(fechaMx(V3.fecha))} (v3) y el ${esc(fechaMx(vSV.fecha))} (servidor), hora del centro de México</div>

<div class="cifras">
  <div><b>${caOk} / ${criterios.length}</b><span>criterios de aceptación cumplidos</span></div>
  <div><b>${nOk} / ${matriz.length}</b><span>requisitos con pruebas que pasan</span></div>
  <div><b>${v3Pasan} / ${v3Total}</b><span>casos del v3 (interfaz y reglas)</span></div>
  <div><b>${svPasan} / ${svTotal}</b><span>casos del servidor (API y PostgreSQL)</span></div>
  <div><b>${nFalla}</b><span>requisitos con fallas</span></div>
</div>

<h3>Contenido</h3>
${tabla(['Evidencia de la rúbrica', 'Dónde está'], [
  ['1. Demostración mediante escenarios', 'Sección 1 (escenarios y prueba que respalda cada uno). Guion detallado: <code>06_Presentacion_Final/GUION_DEMO.md</code>'],
  ['2. Pruebas de aceptación contra los requerimientos', 'Sección 2 (criterios, matriz de requisitos, casos con esperado, obtenido y evidencia; lo que quedó sin probar)'],
  ['3. Aplicación y código de la versión entregada', 'Sección 3'],
  ['4. Documentación y pendientes conocidos', 'Sección 4 (instrucciones de uso) y sección 5 (pendientes, requisito afectado e impacto)'],
  ['Declaración de uso de IA', 'Sección 6'],
])}

<h3>Qué parte del alcance quedó comprobada</h3>
<p>El proceso principal acordado, <b>«Alta y seguimiento de un estudiante»</b> (importar estudiantes, importar antecedentes, asignar tutor, registrar sesión y acuerdo, y consultar el expediente), funciona de principio a fin con sus cuatro roles. Se comprobó de dos formas:</p>
<ul>
<li><b>Aplicación v3 (interfaz en el navegador):</b> las reglas, los permisos y las pantallas de los 4 roles, incluidos los reportes. Cumple los <b>${caOk} de ${criterios.length}</b> criterios de aceptación del SRS v1.4.</li>
<li><b>API con PostgreSQL 16:</b> lo que el navegador no puede garantizar por sí solo, es decir, el inicio de sesión real, los permisos validados en el servidor, la persistencia tras reinicios y la importación en una sola transacción con reversión completa. Pasan <b>${svPasan} de ${svTotal}</b> casos.</li>
</ul>
<p><b>Lo que no quedó comprobado</b> se explica en la sección 5. Lo principal es que la interfaz todavía no usa la API y que la API no tiene aún reportes, correcciones, aportes ni confirmación de cumplimiento.</p>

<!-- ───────────── 1 ───────────── -->
<h2>1. Demostración mediante escenarios</h2>
<p>Cada escenario empieza con datos conocidos y termina en un resultado que se puede ver en pantalla. La última columna indica la prueba automática que comprueba el mismo resultado en la versión <code>${esc(TAG)}</code>.</p>
${tabla(['#', 'Escenario', 'Roles', 'Reglas que se muestran', 'Resultado verificable', 'Pruebas'], [
  ['1', '<b>Recorrido de Ana Cruz López</b>, tareas 1 a 5 del proceso principal, en el v3', 'Coordinación de campus OAX; tutora Lucía Herrera', 'Importación todo o nada; motivo obligatorio; tutor de la misma sede; fecha límite hoy o posterior', 'Total OAX 8 → 12 y antecedentes 13 → 17; expediente de Ana con tutora, sesión, acuerdo «Pendiente» y seguimiento al 17 nov', ids(['PR-40', 'CA-01', 'CA-02', 'CA-03', 'CA-04', 'CA-05', 'CA-16'])],
  ['2', '<b>Cambio de tutor</b> de Carla y pérdida de acceso del tutor anterior', 'Coordinación OAX; tutores Raúl Mendoza y Lucía Herrera', 'Un solo tutor activo; el anterior pierde el acceso; la autoría se conserva', 'Raúl ve «Sin acceso»; Lucía ve la sesión de Raúl sin poder editarla', ids(['CA-05', 'CA-06', 'CA-07', 'PS-P02'])],
  ['3', '<b>Quién requiere atención</b>', 'Coordinación OAX', 'RN-01 a RN-10', 'Sofía con 2 motivos; Diego y Paula con evaluación incompleta; Gabriela aún no aplicable; Héctor pendiente de programación', ids(['PR-44', 'CA-09', 'CA-10', 'CA-12', 'CA-15'])],
  ['4', '<b>Vista del estudiante</b>', 'Estudiantes Carla y Sofía', 'Solo ve lo suyo; aporta sin cambiar el estado; lenguaje respetuoso', 'Carla ve 1 expediente y su aporte queda guardado; Sofía lee sus motivos en lenguaje claro', ids(['PR-36', 'PR-37', 'PR-46'])],
  ['5', '<b>Reportes</b> de campus y resumen nacional', 'Coordinación OAX; coordinación nacional', 'Filtros; situación actual separada de la actividad; sin identificadores', 'Con el filtro de tutora solo aparecen sus estudiantes; el resumen nacional no muestra nombres ni matrículas', ids(['PR-47', 'PR-48', 'CA-14'])],
  ['6', '<b>Servidor:</b> inicio de sesión, permisos, importación transaccional y persistencia (<code>demo_api.mjs</code>)', 'Las 7 cuentas de prueba', 'Cada petición se valida en el servidor; una sola transacción', '401 sin sesión; 403 y 404 fuera de rol o de alcance; total 8 → 12; segunda confirmación 409; mismos datos después de reiniciar; reversión en PS-I03 y PS-I04', ids(['PS-A01', 'PS-A03', 'PS-P01', 'PS-P06', 'PS-I01', 'PS-I02', 'PS-I05', 'PS-D01', 'PS-I03', 'PS-I04'])],
])}

<!-- ───────────── 2 ───────────── -->
<h2 class="salto">2. Pruebas de aceptación contra los requerimientos</h2>
<p>Todas las pruebas son automáticas y se ejecutaron sobre <code>${esc(TAG)}</code>. Las del v3 cargan la aplicación en Chrome y usan las mismas funciones que los botones; las del servidor hacen peticiones HTTP a la API contra PostgreSQL 16. La <b>evidencia</b> de cada prueba es su registro de ejecución en el repositorio (<code>06_Presentacion_Final/evidencia/</code>), con lo esperado y lo obtenido, y se puede repetir con los comandos de la sección 3.</p>

<h3>2.1 Resumen: qué se cumplió, qué falló y qué quedó sin probar</h3>
${tabla(['Qué se midió', 'Cumple', 'Falla', 'Sin prueba automática'], [
  ['Criterios de aceptación del SRS v1.4 (CA-01 a CA-16)', `<span class="ok">${caOk}</span>`, `${criterios.length - caOk}`, '0'],
  [`Requisitos del SRS v1.4 (${matriz.filter((m) => m.id.startsWith('RF')).length} RF, ${matriz.filter((m) => m.id.startsWith('RN-')).length} RN y ${matriz.filter((m) => m.id.startsWith('RNF')).length} RNF)`, `<span class="ok">${nOk}</span>`, `${nFalla}`, `${sinProbar.length}${sinProbar.length ? ': ' + sinProbar.map((m) => m.id).join(', ') : ''}`],
  ['Casos del v3', `<span class="ok">${v3Pasan}</span>`, `${v3Total - v3Pasan}`, '—'],
  ['Casos del servidor (tres verificaciones) y regresión de E3 en la API', `<span class="ok">${svPasan + regOk}</span>`, `${svTotal - svPasan + SV.regresion.length - regOk}`, '—'],
])}
<p><b>Sin prueba automática:</b> ${sinProbar.length ? sinProbar.map((m) => `<code>${m.id}</code> (${esc(m.texto)})`).join('; ') + '. Se revisa a mano durante la demostración y queda como pendiente L-07.' : 'ninguno.'} Además, varios requisitos se cumplen en el v3 pero todavía no en la API; se indica en la columna «Dónde» y en los pendientes L-01 y L-02.</p>

<h3>2.2 Criterios de aceptación del SRS v1.4</h3>
${tabla(['CA', 'Caso', 'Resultado esperado (SRS)', 'Resultado obtenido', 'Evidencia (pruebas)', 'Estado'],
  criterios.map((c) => [`<b>${c.id}</b>`, esc(c.caso), esc(c.esp), esc(limpio(c.obt)), ids(['Verificación v3', ...c.v3, ...c.api]), c.ok ? '<span class="ok">Cumple</span>' : '<span class="alta">Falla</span>']), 'chica')}

<h3 class="salto">2.3 Matriz de requisitos</h3>
<p>Cada requisito del SRS v1.4 con las pruebas que lo verifican. «Cumple» significa que todas sus pruebas pasan. «Dónde» indica si se comprobó en la interfaz (v3), en la API o en ambas.</p>
${tabla(['ID', 'Requisito', 'Pruebas', 'Dónde', 'Estado'],
  matriz.map((m) => [`<b>${m.id}</b>`, esc(m.texto), ids([...m.v3, ...m.ca, ...m.api]) + (m.extra.length ? ' ' + m.extra.map(esc).join(' ') : '') || '—', m.donde || '—', est(m.estado)]), 'chica')}

<h3 class="salto">2.4 Casos del v3: esperado, obtenido y resultado</h3>
<p>Fuente: <code>evidencia/v3_resultados.json</code>. Los casos PR-42 a PR-48 se agregaron para la presentación final y cubren requisitos que antes no tenían una prueba directa.</p>
${tabla(['ID', 'Requisito', 'Caso', 'Esperado', 'Obtenido', 'Resultado'],
  V3.resultados.map((r) => [`<b>${r.id}</b>`, esc(r.req), esc(r.caso), esc(r.esperado), esc(limpio(r.obtenido)), res(r.pasa)]), 'chica')}

<figure><img src="${pathToFileURL(join(EVID, 'recorrido_ana_expediente.png')).href}" alt="Expediente de Ana al terminar el recorrido">
<figcaption>Evidencia de PR-40: expediente de Ana Cruz López al cerrar la tarea 5, capturado por el ejecutor de pruebas en la versión ${esc(TAG)}.</figcaption></figure>

<h3 class="salto">2.5 Casos del servidor: las tres verificaciones</h3>
<p>Fuente: <code>evidencia/servidor_resultados.json</code>. Suites completas: unitarias ${esc(SV.suites.unitarias)}; e2e ${esc(SV.suites.e2e)}. Persistencia probada con: ${esc(SV.entornoPersistencia)}.</p>
<h3>Autenticación (RNF-01)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Autenticación')), 'chica')}
<h3>Permisos por perfil (RNF-01, SRS §7)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Permisos')), 'chica')}
<h3>Persistencia (RNF-05)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Persistencia')), 'chica')}
<h3>Importación transaccional con reversión (RNF-02, RF-IMP)</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], filasSV(svPor('Importación')), 'chica')}
<h3>Regresión de E3 en la API</h3>${tabla(['ID', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], SV.regresion.map((c) => [`<b>API ${c.id}</b>`, esc(c.caso), esc(c.esperado), esc(limpio(c.observado)), res(c.pasa)]), 'chica')}

<!-- ───────────── 3 ───────────── -->
<h2 class="salto">3. Aplicación y código de la versión entregada</h2>
${tabla(['Dato', 'Valor'], [
  ['Repositorio', `<a href="${REPO}">${REPO}</a> (público)`],
  ['Versión presentada', `<i>tag</i> <code>${esc(TAG)}</code> · commit <code>${esc(COMMIT)}</code>`],
  ['Ver esa versión en GitHub', `<a href="${REPO}/tree/${esc(TAG)}">${REPO}/tree/${esc(TAG)}</a>`],
  ['Aplicación en línea (v3)', `<a href="${APP}">${APP}</a>`],
  ['Aplicación v3 (código)', '<code>02_Prototipos/v3_actual/</code>: <code>prototipo_v3.html</code>, <code>.css</code> y <code>.js</code>'],
  ['API (código)', '<code>05_Incremento_Servidor/servidor/</code>: NestJS 11, TypeScript, PostgreSQL 16 con node-postgres'],
  ['Pruebas', '<code>04_Entrega_E3/pruebas/</code> (v3) y <code>05_Incremento_Servidor/servidor/test/</code> (API)'],
])}
<h3>Cómo obtener la versión exacta</h3>
<pre>git clone ${REPO}.git
cd 502_A_EQUIPO_3
git checkout ${esc(TAG)}</pre>
<h3>Cómo ejecutar la aplicación v3</h3>
<p>No requiere instalar nada. Abre el enlace en línea, o haz doble clic en <code>02_Prototipos/v3_actual/prototipo_v3.html</code> (deben estar junto a él <code>prototipo_v3.css</code> y <code>prototipo_v3.js</code>). Funciona en Chrome, Edge, Firefox y Safari recientes.</p>
<h3>Cómo ejecutar la API</h3>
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
<h3>Cómo repetir las pruebas</h3>
<pre># v3: ${v3Total} casos y 16 criterios (requiere Google Chrome)
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs

# Servidor: ${svTotal} casos, pruebas unitarias, e2e y persistencia (el árbol de trabajo debe estar limpio)
node 05_Incremento_Servidor/pruebas/ejecutar.mjs</pre>

<!-- ───────────── 4 ───────────── -->
<h2>4. Instrucciones básicas de uso</h2>
<h3>4.1 Aplicación v3 (en el navegador)</h3>
<p>Arriba de la pantalla se elige <b>«Ver como»</b> (el rol) y <b>«Usuario»</b> (la persona o el campus). En el v3 esto no es un inicio de sesión: sirve para revisar cada perfil. Los datos son ficticios, la fecha del sistema es el 3 de noviembre de 2026 y todo regresa al estado inicial al recargar la página.</p>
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
  ['<code>GET /salud</code>', 'Comprobar que la API y PostgreSQL responden', 'Público'],
])}
<p>Envía el token en el encabezado <code>Authorization: Bearer &lt;token&gt;</code>. Para un recorrido completo sin escribir peticiones: <code>node 06_Presentacion_Final/demo_api.mjs</code>.</p>

<!-- ───────────── 5 ───────────── -->
<h2 class="salto">5. Limitaciones y pendientes conocidos</h2>
<p>Para cada pendiente se indica el requisito o el proceso que afecta, el impacto para la clienta y lo que se propone. Ninguno impide el proceso principal acordado en la aplicación v3. Los pendientes L-01 y L-02 son los que separan esta versión de un sistema listo para usuarios reales.</p>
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
