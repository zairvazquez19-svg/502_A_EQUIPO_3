// Genera los PDF para la clienta de la entrega E3 («Construir y validar»), revisión 4 (aceptación de E3 y del incremento en servidor):
//   1_Construir_y_validar_revision_clienta.pdf   acta (con el prototipo Figma como anexo)
//   3_Resultados_de_pruebas.pdf                  resultado actualizado de las pruebas
//
// Uso (desde la raíz del repositorio), después de ejecutar las pruebas:
//   node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs
//   node 04_Entrega_E3/_generar_pdf.mjs
//
// Requisitos: Node 22+, Google Chrome y pdfunite (poppler). Toma las cifras de pruebas/resultados.json
// y la captura del recorrido de Ana de pruebas/recorrido_ana_expediente.png.

import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS, esc, tabla, htmlAPdf, PIE } from './_pdf.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aqui, '..');
const ACTA = join(aqui, '1_Construir_y_validar_revision_clienta.pdf');
const RESULTADOS = join(aqui, '3_Resultados_de_pruebas.pdf');
const ANEXO = join(raiz, '02_Prototipos/figma_alta_fidelidad/Prototipo_alta_fidelidad.pdf');

const FIGMA_PROTO = 'https://www.figma.com/proto/yr6CiT60vetUCcyweKJ6Ee/Tutor%C3%ADas-%C2%B7-Proceso-principal-%C2%B7-Alta-fidelidad?node-id=8-937&starting-point-node-id=8%3A937&scaling=min-zoom&content-scaling=fixed&show-proto-sidebar=1';
const FIGMA_ARCHIVO = 'https://www.figma.com/design/yr6CiT60vetUCcyweKJ6Ee/Tutor%C3%ADas-%C2%B7-Proceso-principal-%C2%B7-Alta-fidelidad?node-id=0-1&t=js6OkWAEQn5ySnFp-1';
const REPO = 'https://github.com/zairvazquez19-svg/502_A_EQUIPO_3';

const R = JSON.parse(readFileSync(join(aqui, 'pruebas/resultados.json'), 'utf8'));
const caso = id => R.resultados.find(r => r.id === id);
const porTarea = t => { const x = R.resultados.filter(r => r.tarea.startsWith(t)); return `${x.filter(r => r.pasa).length} de ${x.length}`; };
const estado = r => r.pasa ? '<span class="ok">Pasa</span>' : '<span class="alta">Falla</span>';
const FOTO = `data:image/png;base64,${readFileSync(join(aqui, 'pruebas/recorrido_ana_expediente.png')).toString('base64')}`;
const fechaEjec = new Date(R.fecha).toLocaleString('es-MX', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Mexico_City' });
const VI = R.verificacionIntegrada;
const FIRMA_LIDER = `data:image/png;base64,${readFileSync(join(raiz, 'recursos/firmas/firma_zair_vazquez.png')).toString('base64')}`;

// Pasos del recorrido de Ana (PR-40), tal como los reporta la prueba
const pasosAna = caso('PR-40').obtenido.split('; ').map(p => { const i = p.lastIndexOf(': '); return [esc(p.slice(0, i)), p.slice(i + 2) === 'sí' ? '<span class="ok">Sí</span>' : '<span class="alta">No</span>']; });

const tablaP03 = tabla(['Caso', 'Fecha límite', 'Esperado', 'Obtenido', 'Resultado'], [
  ['PR-31a', '<b>Ayer</b> · 2 nov 2026', 'Rechazado; no se agrega', esc(caso('PR-31a').obtenido), estado(caso('PR-31a'))],
  ['PR-31b', '<b>Hoy</b> · 3 nov 2026', 'Registrado como «Pendiente»', esc(caso('PR-31b').obtenido), estado(caso('PR-31b'))],
  ['PR-31c', '<b>Futura</b> · 17 nov 2026', 'Registrado como «Pendiente»', esc(caso('PR-31c').obtenido), estado(caso('PR-31c'))],
  ['PR-41', 'Acuerdo vencido ya registrado (15 oct 2026)', 'Se conserva como «Vencido» y sigue contando para RN-04', esc(caso('PR-41').obtenido), estado(caso('PR-41'))],
]);

const figura = n => `<figure><img src="${FOTO}" alt="Expediente de Ana Cruz López al cerrar el recorrido"><figcaption>Figura ${n}. Expediente de Ana Cruz López en la vista de la tutora Lucía Herrera al cerrar la tarea 5. Muestra la sesión, el acuerdo y la próxima fecha de seguimiento registrados en la tarea 4. Captura tomada automáticamente por el ejecutor de pruebas al terminar el recorrido PR-40 (${fechaEjec}).</figcaption></figure>`;

const pendientesServidor = tabla(['#', 'Pendiente del incremento en servidor', 'Hoy, en la aplicación parcial', 'Requisito (SRS v1.4)'], [
  ['L-01', '<b>Autenticación por perfil</b>: cuentas de prueba con contraseña con hash; cada petición valida rol y alcance en el servidor.', '«Ver como» elige el rol sin autenticación.', 'RNF-01'],
  ['L-02', '<b>Persistencia</b> en PostgreSQL que sobrevive a reinicios.', 'Los datos se reinician al recargar la página.', 'RNF-05'],
  ['L-03', '<b>Importación transaccional en PostgreSQL</b>, con restricciones únicas e <b>incluida la reversión ante una falla</b>: si algo falla a mitad de la importación, no queda ninguna fila incorporada.', 'El «todo o nada» se simula en memoria.', 'RNF-02'],
]);

// ─────────────────────────────── Acta (revisión 2) ───────────────────────────────
const acta = `
<h1>Construcción y validación del proceso principal</h1>
<p class="sub">Prototipo en alta fidelidad, aplicación parcial, pruebas y problemas identificados</p>
<p class="meta">Líder de equipo: Zair de Jesus Vazquez Moreno · <b>Revisión 4: aceptación del incremento en servidor registrada</b> · 7 de diciembre de 2026 · Base: <b>SRS v1.4</b></p>

<div class="hecho"><b>E3 aceptada funcionalmente por la clienta</b>, Elena Vargas, el 30 de noviembre de 2026, para el alcance de la <b>aplicación parcial local</b> (prototipo_v3 en HTML). La aceptación queda registrada en la sección 10 y vinculada al <b>SRS v1.4</b>, al recorrido de Ana (<b>PR-40</b>) y a las pruebas de <b>CA-16</b> (PR-31a, PR-31b, PR-31c y PR-41).</div>
<div class="hecho"><b>Incremento en servidor aceptado por la clienta</b> el 7 de diciembre de 2026: versión <b>v6.0-servidor</b>, commit <b>ce3fdce</b>. Quedan atendidas las tres verificaciones pendientes de la sección 10.2. La aceptación se registra en la sección 11 y no constituye todavía la aceptación final del producto.</div>
<div class="nota">La revisión 2 de esta acta atendió las observaciones de la clienta a la primera versión, la revisión 3 registró su aceptación de E3 y esta revisión 4 registra su aceptación del incremento en servidor (sección 11). No agrega funciones fuera del SRS. Todos los datos son ficticios. Documentos relacionados: la aplicación parcial (<b>prototipo_v3.html</b>, <b>.css</b> y <b>.js</b>), <b>3_Resultados_de_pruebas.pdf</b> y el <b>SRS v1.4</b>.</div>

<h2>1. Observaciones de la primera revisión y cómo se atendieron</h2>
${tabla(['Su observación', 'Qué hicimos', 'Dónde verlo'], [
  ['Acepta con observaciones el diseño documentado del recorrido.', 'Registramos la aceptación del diseño con observaciones. La observación sobre la continuidad del recorrido se atiende abajo.', 'Esta sección'],
  ['La aceptación funcional sigue pendiente: necesita revisar el archivo ejecutable.', `Compartimos por el hilo <b>prototipo_v3.html</b> y el resultado actualizado de las pruebas: <b>${R.pasan} de ${R.total} casos</b> y <b>${VI.pasan} de ${VI.total} criterios de aceptación</b>.`, 'Secciones 5 y 6; 3_Resultados_de_pruebas.pdf'],
  ['Continuidad: cerrar el recorrido con el expediente de Ana y dejar los otros expedientes como casos separados.', 'La tarea 5 termina en el expediente de Ana Cruz López, con la sesión, el acuerdo y el seguimiento de la tarea 4. Diego, Gabriela y Carla pasan a «casos complementarios». El recorrido completo se prueba como un solo caso (PR-40).', 'Secciones 3 y 5; figura 1'],
  ['P-03: opción B. Incorporarla al SRS v1.4, identificar el caso de prueba y reportar ayer, hoy y futura.', 'Implementada en la aplicación. En el SRS v1.4: RF-ACU-01, RF-ACU-04, excepción y nuevo <b>CA-16</b>. Caso de prueba asociado: <b>PR-31</b>, con tres fechas (PR-31a, PR-31b y PR-31c), más PR-41 para los acuerdos vencidos ya registrados.', 'Sección 6.2; SRS v1.4'],
  ['Dejar identificados como pendientes del servidor la autenticación por perfil, la persistencia y la importación transaccional con reversión.', 'Quedan identificados como pendientes del incremento en servidor en esta acta y en el SRS v1.4 (nueva sección 12).', 'Sección 7; SRS v1.4 §9 y §12'],
], 'envolver')}

<h2>2. Historial de la revisión</h2>
${tabla(['Paso', 'Resultado'], [
  ['Revisión 1 del acta', 'La clienta aceptó con observaciones el diseño documentado del recorrido. Dejó pendiente la aceptación funcional hasta revisar el HTML y eligió la opción B para P-03.'],
  ['Revisión 2 del acta', 'Se atendieron las observaciones (sección 1). Se compartieron por el hilo la aplicación parcial, el informe de pruebas y el SRS v1.4.'],
  ['Revisión 3 del acta', 'La clienta aceptó funcionalmente E3 para la aplicación parcial local y confirmó que sus dos observaciones quedaron atendidas (sección 10).'],
  ['<b>Revisión 4 del acta</b>', '<b>La clienta aceptó el incremento en servidor</b> (v6.0-servidor, commit ce3fdce) y dio por atendidas las tres verificaciones de la sección 10.2. Esta acta registra su respuesta (sección 11).'],
], 'envolver')}

<h2>3. Proceso principal: «Alta y seguimiento de un estudiante»</h2>
<p>Las cinco tareas siguen a <b>una misma estudiante, Ana Cruz López</b>, desde que se importa hasta que su expediente muestra el seguimiento registrado.</p>
${tabla(['Tarea', 'Rol', 'Qué permite comprobar', 'Pantallas', 'Requisitos', 'Criterios'], [
  ['1. Importar estudiantes desde CSV', 'Coordinación de campus', 'Archivo con errores rechazado completo; archivo válido importado de una vez (Ana entra como pendiente de asignación)', 'P1.1 a P1.4', 'RF-IMP-01 a 08', 'CA-01, CA-02'],
  ['2. Importar antecedentes académicos', 'Coordinación de campus', 'Mismo «todo o nada» para antecedentes (incluido el 2026-1 de Ana)', 'P2.1, P2.2', 'RF-IMP-01 a 08, RN-06', 'CA-03, CA-04'],
  ['3. Asignar tutor', 'Coordinación de campus', 'Ana queda con Lucía Herrera: motivo obligatorio, un solo tutor activo, historial y bitácora', 'P3.1 a P3.3', 'RF-ASG-01 a 04', 'CA-05, CA-06'],
  ['4. Registrar sesión y acuerdo', 'Tutora', 'Sesión de Ana, acuerdo con fecha límite hoy o posterior y próxima fecha de seguimiento', 'P4.1 a P4.3', 'RF-SES-01 a 05, RF-ACU-01, RN-05', 'CA-11, CA-12, CA-16'],
  ['<b>5. Consultar el expediente de Ana</b>', 'Tutora', 'El expediente de Ana muestra la sesión, el acuerdo y el seguimiento de la tarea 4; Ana ya no está pendiente de asignación ni de programación', 'P4.3 en el diseño; figura 1 en la aplicación', 'RF-SES-05, RF-ACU-04, IND-03', 'PR-40'],
])}
<h3>Casos complementarios (separados del recorrido principal)</h3>
${tabla(['Caso', 'Expediente', 'Qué permite revisar', 'Pantalla', 'Requisitos', 'Criterios'], [
  ['C-1', 'Diego Morales Sánchez', '«Evaluación incompleta»: falta el antecedente 2026-1', 'P5.1', 'RN-06, RN-08, IND-01', 'CA-10'],
  ['C-2', 'Gabriela Ramos Torres', '«Evaluación académica aún no aplicable» (ingreso 2026-2)', 'P5.2', 'RN-07, RN-08', 'CA-09'],
  ['C-3', 'Carla Jiménez Ríos (estudiante)', 'Permisos del estudiante: ve solo su expediente y aporta a un acuerdo sin cambiar su estado', 'P5.3', 'RF-ACU-03, SRS §7', 'PR-36, PR-37'],
])}

<h2>4. Prototipo en alta fidelidad (Figma)</h2>
<p><b>Prototipo navegable:</b> <a href="${FIGMA_PROTO}">abrir el prototipo</a>. El recorrido empieza en la portada; se avanza con los botones y filas de cada pantalla, o haciendo clic en la banda morada superior.</p>
<p class="nota" style="font-style:normal">${esc(FIGMA_PROTO)}</p>
<p>Cada pantalla empieza con una <b>ficha</b> que indica el código, el nombre, la tarea, el rol, el requisito del SRS, el criterio de aceptación y qué valida. Las 16 páginas (portada y 15 pantallas) están en el <b>anexo</b>. Archivo de diseño: <a href="${FIGMA_ARCHIVO}">ver en Figma</a>.</p>
<p>Usted aceptó este diseño con observaciones. En él, la pantalla <b>P4.3</b> muestra el expediente de Ana con la sesión, el acuerdo y el seguimiento guardados, y las pantallas <b>P5.1 a P5.3</b> corresponden a los casos complementarios C-1 a C-3. El cierre del recorrido con el expediente de Ana se comprueba en la aplicación parcial (figura 1).</p>

<h2>5. Aplicación parcial: guion del recorrido de Ana</h2>
<p>Se comparte por el hilo en la carpeta <b>prototipo_v3</b>, con tres archivos separados por capas: <b>prototipo_v3.html</b> (estructura), <b>prototipo_v3.css</b> (estilos) y <b>prototipo_v3.js</b> (lógica). Los tres deben quedar en la misma carpeta; se abre <b>prototipo_v3.html</b> con doble clic en el navegador, sin instalar nada. Arriba se elige el rol en «Ver como» y el usuario. La fecha del sistema es el <b>3 nov 2026</b>. <b>Los datos se reinician al recargar</b>, así que las cinco tareas se recorren en orden, en la misma sesión y sin recargar.</p>
${tabla(['Tarea', 'Cómo recorrerla'], [
  ['1', '«Ver como»: <b>Coordinación de campus</b>, usuario <b>Campus OAX</b> → pestaña <b>Importar CSV</b> → Paso 1: «Cargar estudiantes_oax_con_errores.csv» → «Validar archivo» (rechazado con 7 errores). Después «Cargar estudiantes_oax_corregido.csv» → «Validar archivo» → «Confirmar e importar» (8 → 12).'],
  ['2', 'En la misma pestaña, Paso 2: lo mismo con los archivos de antecedentes (rechazado con 7 errores; después 13 → 17).'],
  ['3', 'Pestaña <b>Estudiantes</b> → clic en <b>Ana Cruz López</b> → «Asignar tutor»: Tutor <b>Lucía Herrera</b>, Motivo «Asignación inicial» → «Guardar asignación».'],
  ['4', '«Ver como»: <b>Tutor</b>, usuario <b>Lucía Herrera (OAX)</b> → clic en <b>Ana Cruz López</b>. En «Registrar sesión»: Fecha 03/11/2026, Hora 10:00, Resultado <b>asistió</b>, Tema «Primera sesión» → «Guardar sesión». En «Nuevo acuerdo»: «Entregar plan de estudio semanal», Fecha límite <b>17/11/2026</b> → «Agregar acuerdo» (con una fecha anterior al 3 nov, el acuerdo se rechaza: P-03, opción B). En «Próxima fecha de seguimiento»: <b>17/11/2026</b> → «Guardar fecha».'],
  ['<b>5</b>', 'Como la tutora, en <b>Mis estudiantes</b> → clic en <b>Ana Cruz López</b>. Su expediente muestra: tutora Lucía Herrera; la sesión «asistió · Primera sesión»; el acuerdo «Pendiente» con límite 17 nov; «Próximo seguimiento: 2026-11-17»; asistencia 1 de 1; y ya no aparece como pendiente de asignación ni de programación (figura 1).'],
])}
${figura(1)}
<p><b>Casos complementarios</b> (se revisan aparte, después del recorrido): como la tutora Lucía Herrera, abrir a <b>Diego Morales</b> (C-1) y a <b>Gabriela Ramos</b> (C-2). Después «Ver como»: <b>Estudiante</b>, usuario <b>00260101 · Carla Jiménez Ríos</b> → «Mi expediente» → «Aportar» en su acuerdo (C-3).</p>
<p>La pestaña <b>Verificación</b> ejecuta los criterios de aceptación y muestra lo esperado frente a lo obtenido: hoy pasan <b>${VI.pasan} de ${VI.total}</b> (CA-01 a CA-16).</p>

<h2>6. Pruebas realizadas</h2>
<p>Las pruebas son <b>automáticas y repetibles</b>: cada caso se ejecuta sobre prototipo_v3.html en una página recién abierta y compara lo obtenido con lo esperado. Última ejecución: ${fechaEjec}. El detalle de los ${R.total} casos está en <b>3_Resultados_de_pruebas.pdf</b>.</p>
<h3>6.1 Resumen</h3>
${tabla(['Tarea', '1.ª ejecución', 'Tras corregir P-01, P-02, P-04 y P-05', '<b>Revisión 2</b> (P-03 y recorrido de Ana)'], [
  ['1. Importar estudiantes', '7 de 8', '9 de 9', porTarea('T1')],
  ['2. Importar antecedentes', '5 de 6', '6 de 6', porTarea('T2')],
  ['3. Asignar tutor', '6 de 7', '7 de 7', porTarea('T3')],
  ['4. Registrar sesión y acuerdo', '9 de 10', '9 de 10', porTarea('T4') + ' (PR-31 con tres fechas y PR-41)'],
  ['5. Consultar el expediente', '6 de 6', '6 de 6', porTarea('T5')],
  ['Recorrido completo de Ana (T1 → T5)', '—', '—', porTarea('Recorrido') + ' (PR-40)'],
  ['Bitácora (transversal)', '0 de 1', '1 de 1', porTarea('Transversal')],
  ['<b>Total</b>', '<b>33 de 38</b>', '<b>38 de 39</b>', `<b>${R.pasan} de ${R.total}</b>`],
  ['Verificación integrada (criterios de aceptación)', '15 de 15', '15 de 15', `<b>${VI.pasan} de ${VI.total}</b>`],
])}
<h3>6.2 P-03: fecha límite de un acuerdo nuevo (opción B)</h3>
<p>Caso de prueba asociado: <b>PR-31</b>, que se ejecuta con tres fechas desde la interfaz (la fecha vigente del sistema es el 3 nov 2026). Criterio del SRS v1.4: <b>CA-16</b>.</p>
${tablaP03}
<h3>6.3 Recorrido completo de Ana (PR-40)</h3>
<p>Un solo caso recorre las cinco tareas en la misma página, escribiendo en los campos de la interfaz como lo haría una persona. Resultado: <b>${caso('PR-40').pasa ? 'pasa' : 'falla'}</b>; cada paso se detalla en 3_Resultados_de_pruebas.pdf.</p>

<h2>7. Problemas identificados y pendientes</h2>
${tabla(['#', 'Problema', 'Qué hicimos', 'Estado'], [
  ['P-01<br><span class="alta">Alta</span>', 'Se aceptaba un antecedente académico de un periodo que aún no termina (2026-2).', 'Solo se aceptan antecedentes de periodos concluidos.', '<span class="ok">Corregido</span> (PR-14)'],
  ['P-02<br>Media', 'La regla «el tutor debe ser de la misma sede» solo estaba en la pantalla.', 'La lógica la valida; también se aplicará en el servidor.', '<span class="ok">Corregido</span> (PR-21)'],
  ['P-03<br>Baja', 'Se podía registrar un acuerdo con fecha límite ya pasada.', '<b>Su decisión: opción B.</b> La fecha límite de un acuerdo nuevo debe ser hoy o posterior; los acuerdos vencidos ya registrados se conservan. Incorporado al SRS v1.4 (RF-ACU-01, RF-ACU-04, CA-16).', '<span class="ok">Corregido</span> (PR-31a a PR-31c, PR-41)'],
  ['P-04<br>Baja', 'Un nombre con coma entre comillas (como lo guarda Excel) se rechazaba.', 'El lector de CSV respeta las comillas.', '<span class="ok">Corregido</span> (PR-07, PR-39)'],
  ['P-05<br>Baja', 'La hora de la bitácora salía del reloj real y no de la fecha del sistema.', 'La bitácora usa la fecha y hora del sistema.', '<span class="ok">Corregido</span> (PR-38)'],
])}
<h3>Pendientes del incremento en servidor</h3>
<p>No son fallas de esta versión: son requisitos del SRS que la aplicación parcial no cubre y que quedan <b>pendientes del incremento en servidor</b> (NestJS y PostgreSQL). También están identificados en el SRS v1.4 (secciones 9 y 12).</p>
${pendientesServidor}

<h2>8. Código e historial de versiones</h2>
<p>Todo está en el repositorio del equipo: <a href="${REPO}">${REPO}</a>. Cada etapa quedó marcada como una versión:</p>
${tabla(['Versión', 'Fecha', 'Qué incluye'], [
  ['v1.0-E1', '12 nov', 'Requerimientos: SRS, minuta, entrevistas, plan y métricas.'],
  ['v2.0-prototipo', '25 nov', 'Prototipo v2, el que usted revisó.'],
  ['v3.0-prototipo', '26 nov', 'Prototipo v3: corrige sus observaciones y verifica los criterios de aceptación.'],
  ['v4.0-E2', '29 nov', 'Prototipos E2 y documento de procesos.'],
  ['v5.0-E3-figma', '29 nov', 'Prototipo en alta fidelidad de este documento.'],
  ['v5.0-E3', '30 nov', 'Entrega E3 aceptada por la clienta: esta acta (revisión 3), el SRS v1.4, la aplicación parcial y el informe de pruebas.'],
  ['<b>v6.0-servidor</b>', '30 nov', 'Incremento en servidor (API en NestJS y PostgreSQL 16), commit <b>ce3fdce</b>. Aceptado por la clienta el 7 dic (sección 11).'],
])}

<h2>9. Siguiente paso</h2>
<p>Con la aceptación de la clienta se cierra E3 y se marca la versión v5.0-E3. La clienta autorizó avanzar con el <b>incremento en servidor</b> (NestJS, PostgreSQL y node-postgres). Ahí se verificarán los tres pendientes de la sección 7 y sus resultados se compartirán por el mismo hilo para su revisión.</p>
<p><b>Actualización (revisión 4):</b> el incremento en servidor se entregó como <b>v6.0-servidor</b> (commit ce3fdce) y la clienta lo aceptó el 7 de diciembre de 2026 (sección 11). El siguiente paso es la entrega final, con la interfaz conectada a la API (sección 11.2).</p>

<h2>10. Registro de la aceptación de la clienta</h2>
${tabla(['Dato', 'Registro'], [
  ['Resultado', '<span class="ok">Aceptada funcionalmente</span>'],
  ['Alcance', 'Entrega E3 · aplicación parcial local (prototipo_v3: HTML, CSS y JavaScript que se ejecutan en el navegador). No incluye el servidor.'],
  ['Aceptó', 'Elena Vargas, clienta'],
  ['Fecha y medio', '30 de noviembre de 2026 · respuesta en el hilo de seguimiento'],
  ['Documentos revisados', 'Acta firmada por el líder (revisión 2), SRS v1.4, informe de pruebas (3_Resultados_de_pruebas.pdf) y la aplicación parcial'],
  ['Fecha de referencia del prototipo', '<b>3 de noviembre de 2026</b>. Las pruebas usan esa fecha como «hoy» para que se puedan reproducir.'],
], 'envolver')}

<h3>10.1 Qué se aceptó y con qué se vincula</h3>
${tabla(['Elemento aceptado', 'SRS v1.4', 'Casos de prueba', 'Resultado'], [
  ['<b>Recorrido de Ana</b>: las cinco tareas. La consulta final muestra en el expediente de Ana la sesión, el acuerdo y el seguimiento registrados en la tarea 4.', 'Proceso principal (sección 3 de esta acta): RF-IMP-01 a 08, RF-ASG-01 a 04, RF-SES-01 a 05, RF-ACU-01 y 04; CA-01 a CA-05, CA-11, CA-12', '<b>PR-40</b>', estado(caso('PR-40'))],
  ['<b>P-03, opción B</b>: un acuerdo nuevo debe tener fecha límite de hoy o posterior, y los acuerdos registrados antes que ya vencieron se conservan en el historial.', 'RF-ACU-01, RF-ACU-04, modelo de datos (Acuerdo), excepciones y <b>CA-16</b>', '<b>PR-31a</b> (fecha anterior: 2 nov) · <b>PR-31b</b> (fecha de referencia: 3 nov) · <b>PR-31c</b> (futura: 17 nov) · <b>PR-41</b> (vencidos conservados)', ['PR-31a', 'PR-31b', 'PR-31c', 'PR-41'].every(i => caso(i).pasa) ? '<span class="ok">Pasan los 4</span>' : '<span class="alta">Falla alguno</span>'],
  ['Casos separados del recorrido: Diego, Gabriela y Carla', 'RN-06, RN-07, RN-08, RF-ACU-03, permisos (sección 7); CA-09, CA-10', 'PR-32, PR-33, PR-36, PR-37', ['PR-32', 'PR-33', 'PR-36', 'PR-37'].every(i => caso(i).pasa) ? '<span class="ok">Pasan los 4</span>' : '<span class="alta">Falla alguno</span>'],
  ['Informe de la aplicación parcial', 'CA-01 a CA-16', `${R.total} casos · verificación integrada`, `<b>${R.pasan} de ${R.total}</b> casos · <b>${VI.pasan} de ${VI.total}</b> criterios`],
], 'envolver')}

<h3>10.2 Pendiente de verificar en el incremento en servidor</h3>
<p>La aceptación no cubre estos puntos. Se verificarán en el servidor y sus resultados se compartirán por el hilo para revisión de la clienta.</p>
${tabla(['#', 'Verificación pendiente', 'SRS v1.4', 'Estado'], [
  ['1', 'Autenticación y aplicación de los permisos de cada perfil', 'RNF-01; sección 7; sección 12', '<span class="ok">Aceptado</span> (sección 11)'],
  ['2', 'Persistencia de los datos en PostgreSQL', 'RNF-05; sección 12', '<span class="ok">Aceptado</span> (sección 11)'],
  ['3', 'Importación transaccional y reversión completa si se produce una falla a mitad del proceso', 'RNF-02; excepciones; sección 12', '<span class="ok">Aceptado</span> (sección 11)'],
])}

<section style="break-inside:avoid">
<h3>10.3 Texto de la respuesta de la clienta (hilo de seguimiento, 30 nov 2026)</h3>
<div class="nota" style="font-size:9pt">
<p><b>Aceptado en E3 · Aplicación parcial local</b></p>
<p>Recorrido de Ana (PR-40). Acepto las cinco tareas del recorrido. La consulta final muestra en el expediente de Ana la sesión, el acuerdo y el seguimiento registrados en la tarea anterior.</p>
<p>P-03, opción B (CA-16). Acepto la regla incorporada al SRS v1.4. Un acuerdo nuevo debe tener fecha límite de hoy o posterior. Los acuerdos registrados previamente que ya vencieron se conservan en el historial. El informe documenta las pruebas con una fecha anterior, la fecha de referencia y una futura.</p>
<p>El informe de la aplicación parcial registra 43 de 43 casos y 16 de 16 criterios aprobados. Asienten en el acta la aceptación funcional de E3 para el HTML local y vincúlenla al SRS v1.4 y a los casos de prueba correspondientes.</p>
<p><b>Pendiente de verificar en el incremento de servidor:</b> autenticación y aplicación de los permisos de cada perfil; persistencia de los datos en PostgreSQL; importación transaccional y reversión completa si se produce una falla a mitad del proceso. Pueden avanzar con el servidor. Cuando tengan los resultados de esas tres verificaciones, compártanlos por este hilo para mi revisión.</p>
<p style="margin:0">— Elena Vargas</p>
</div>
</section>

<h2 style="break-before:page">11. Registro de la aceptación del incremento en servidor</h2>
${tabla(['Dato', 'Registro'], [
  ['Resultado', '<span class="ok">Aceptado</span>'],
  ['Alcance', 'Incremento en servidor: API en NestJS sobre PostgreSQL 16. Las tres verificaciones pendientes de la sección 10.2.'],
  ['Versión evaluada', '<i>tag</i> <b>v6.0-servidor</b> · commit <b>ce3fdcefd7f906a4091f90cf9c7c11d459a1838c</b>'],
  ['Repositorio', `<a href="${REPO}/tree/v6.0-servidor">${REPO}/tree/v6.0-servidor</a>`],
  ['Aceptó', 'Elena Vargas, clienta'],
  ['Fecha y medio', '7 de diciembre de 2026 · respuesta en el hilo de seguimiento'],
  ['Documento revisado', 'Resultados_incremento_servidor.pdf: 20 de 20 casos (autenticación 4 de 4, permisos 8 de 8, persistencia 2 de 2, importación 6 de 6) y regresión de E3 en la API 3 de 3'],
  ['Límite de la aceptación', 'Corresponde exclusivamente al incremento en servidor. <b>No constituye todavía la aceptación final del producto.</b>'],
], 'envolver')}

<h3>11.1 Verificaciones atendidas</h3>
${tabla(['#', 'Verificación (sección 10.2)', 'SRS v1.4', 'Casos', 'Estado'], [
  ['1', 'Autenticación y permisos por perfil', 'RNF-01; sección 7', 'PS-A01 a PS-A04 · PS-P01 a PS-P08', '<span class="ok">Aceptado</span>'],
  ['2', 'Persistencia de datos en PostgreSQL', 'RNF-05', 'PS-D01, PS-D02', '<span class="ok">Aceptado</span>'],
  ['3', 'Importación con reversión completa ante fallas', 'RNF-02', 'PS-I01 a PS-I06', '<span class="ok">Aceptado</span>'],
])}

<h3>11.2 Lo que la clienta pide para la entrega final</h3>
${tabla(['Solicitud', 'Cómo se atenderá'], [
  ['Demostrar el funcionamiento integral de la aplicación, con la interfaz conectada a la API y el cumplimiento de los requerimientos acordados.', 'La interfaz se conectará a la API para el proceso principal y se agregarán a la API las funciones que hoy solo existen en la aplicación parcial (reportes, correcciones con bitácora, aportes del estudiante y confirmación de cumplimiento), con sus pruebas.'],
  ['Confirmar qué funcionalidades siguen pendientes y si estarán disponibles para la demostración final.', 'Se responde por el mismo hilo, con la lista de pendientes y su disponibilidad.'],
], 'envolver')}

<section style="break-inside:avoid">
<h3>11.3 Texto de la respuesta de la clienta (hilo de seguimiento, 7 dic 2026)</h3>
<div class="nota" style="font-size:9pt">
<p>He revisado el documento de resultados del incremento en servidor y considero satisfactorias las evidencias presentadas.</p>
<p style="margin-bottom:2pt">Por este medio confirmo formalmente la aceptación del incremento en servidor, correspondiente a la versión v6.0-servidor, y doy por atendidas las tres verificaciones pendientes establecidas en la sección 10.2 del acta de E3:</p>
<ul style="margin-top:0"><li>Autenticación y permisos por perfil.</li><li>Persistencia de datos en PostgreSQL.</li><li>Importación con reversión completa ante fallas.</li></ul>
<p>Aprecio particularmente la trazabilidad de las pruebas, la posibilidad de reproducir los resultados y la transparencia con la que han documentado las limitaciones de esta versión.</p>
<p>Les solicito registrar esta aceptación en el acta correspondiente, identificando la versión y el commit evaluados.</p>
<p>Quiero precisar, sin embargo, que esta aceptación corresponde exclusivamente al incremento en servidor y no constituye todavía la aceptación final del producto.</p>
<p>Para la entrega final, espero que puedan demostrar el funcionamiento integral de la aplicación, con la interfaz conectada a la API y el cumplimiento de los requerimientos acordados.</p>
<p>Asimismo, les solicito confirmar cuáles son las funcionalidades que aún se encuentran pendientes y si estarán disponibles para la demostración final.</p>
<p>Buen trabajo, equipo.</p>
<p style="margin:0">Saludos,<br>Elena</p>
</div>
</section>

<section class="firmas" style="break-inside:avoid">
<p style="margin-top:8pt">La firma del líder confirma que esta acta describe lo construido y probado por el equipo, y que registra fielmente las respuestas de la clienta.</p>
<div style="display:flex;gap:40pt;margin-top:10pt;align-items:flex-start">
<div style="flex:1"><img src="${FIRMA_LIDER}" alt="Firma de Zair de Jesus Vazquez Moreno" style="display:block;height:62pt;margin:0 0 -4pt 40pt"><div style="border-top:1px solid #1f2a33;padding-top:4pt;font-size:9pt"><b>Zair de Jesus Vazquez Moreno</b><br>Líder de equipo · Equipo 3<br><br>Fecha: 7 de diciembre de 2026 (revisión 4)</div></div>
<div style="flex:1;margin-top:58pt;border-top:1px solid #1f2a33;padding-top:4pt;font-size:9pt"><b>Elena Vargas</b><br>Clienta<br><br>Aceptaciones por respuesta en el hilo: E3, 30 de noviembre de 2026 (sección 10.3); incremento en servidor, 7 de diciembre de 2026 (sección 11.3)</div>
</div>
</section>

<section style="break-before:page;padding-top:160pt;text-align:center">
<h2 style="font-size:18pt">Anexo · Pantallas del prototipo</h2>
<p>Portada y 15 pantallas en alta fidelidad, una por página, en el orden del recorrido.</p>
<p class="meta">Nota: la portada dice «16 pantallas»; son 15 pantallas más la portada. P5.1 a P5.3 son los casos complementarios C-1 a C-3.</p>
</section>
`;

// ─────────────────────────────── Resultados de pruebas ───────────────────────────────
const resultados = `
<h1>Resultados de las pruebas</h1>
<p class="sub">Aplicación parcial prototipo_v3.html · proceso principal «Alta y seguimiento de un estudiante»</p>
<p class="meta">Equipo 3 (502 A) · Entrega E3, revisión 2 · Ejecución: ${fechaEjec} · Base: SRS v1.4</p>

<div class="hecho"><b>${R.pasan} de ${R.total} casos pasan</b> y la verificación integrada cumple <b>${VI.pasan} de ${VI.total} criterios de aceptación</b> (CA-01 a CA-16). Recorrido completo de Ana: <b>PR-40</b>. P-03 (opción B): <b>PR-31a, PR-31b y PR-31c</b>, más PR-41.</div>

<h2>1. Cómo se ejecutan</h2>
<p>Un ejecutor abre prototipo_v3.html en Google Chrome sin interfaz, carga una página nueva para cada caso (ningún caso depende de otro), ejecuta los pasos y compara lo obtenido con lo esperado. La fecha del sistema es el 3 nov 2026 a las 12:00. Se repite con <code>node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs</code> en el repositorio. Tipos de caso: <b>funcional</b> (camino principal con datos válidos), <b>validación</b> (datos o acciones que se deben rechazar) y <b>exploratoria</b> (casos límite que el SRS no detalla).</p>
${tabla(['Tarea', 'Casos que pasan'], [
  ['T1 · Importar estudiantes', porTarea('T1')], ['T2 · Importar antecedentes', porTarea('T2')], ['T3 · Asignar tutor', porTarea('T3')],
  ['T4 · Registrar sesión y acuerdo', porTarea('T4')], ['T5 · Consultar expediente (casos complementarios)', porTarea('T5')],
  ['Recorrido completo de Ana (PR-40)', porTarea('Recorrido')], ['Transversal (bitácora)', porTarea('Transversal')],
  ['<b>Total</b>', `<b>${R.pasan} de ${R.total}</b>`],
])}

<h2>2. Recorrido completo de Ana Cruz López (PR-40)</h2>
<p>Recorre las cinco tareas en una sola página, en el mismo orden del guion del acta y solo desde la interfaz: importar estudiantes y antecedentes como Coordinación OAX, asignar a Lucía Herrera, registrar como tutora la sesión, el acuerdo (límite 17 nov) y el seguimiento (17 nov), y terminar en el expediente de Ana.</p>
${tabla(['Paso comprobado', '¿Se cumple?'], pasosAna)}
${figura(1)}

<h2>3. P-03 · Fecha límite de un acuerdo nuevo (opción B, CA-16)</h2>
<p>Fecha vigente del sistema: <b>3 nov 2026</b>. Ayer = 2 nov, hoy = 3 nov, futura = 17 nov.</p>
${tablaP03}

<h2>4. Todos los casos</h2>
${tabla(['ID', 'Tarea', 'Tipo', 'Requisito', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], R.resultados.map(r => [r.id, esc(r.tarea), r.tipo, esc(r.req), esc(r.caso), esc(r.esperado), esc(r.obtenido), estado(r)]))}

<h2>5. Verificación integrada (pestaña «Verificación» del prototipo)</h2>
${tabla(['CA', 'Caso', 'Esperado', 'Obtenido', 'Resultado'], VI.criterios.map(c => [c.id, esc(c.caso), esc(c.esp), esc(c.obt), estado({ pasa: c.pass })]))}
`;

const doc = (titulo, cuerpo, extra = '') => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title><style>${CSS}${extra}</style></head><body>${cuerpo}</body></html>`;

const tmp = mkdtempSync(join(tmpdir(), 'acta-e3-'));
try {
  const actaSola = join(tmp, 'acta.pdf');
  await htmlAPdf(doc('Construcción y validación · E3', acta), actaSola, 'Incremento E3 · Sistema de Seguimiento de Tutorías · Revisión 4 · E3 y servidor aceptados', PIE.replace('Noviembre 2026', 'Diciembre 2026'));
  execFileSync('pdfunite', [actaSola, ANEXO, ACTA]);
  console.log('PDF generado:', ACTA);
  // Tabla de casos ancha: letra más chica para que quepan las 8 columnas
  await htmlAPdf(doc('Resultados de las pruebas · E3', resultados, 'table{font-size:7.6pt} td{padding:3pt 4pt}'), RESULTADOS, 'Incremento E3 · Resultados de las pruebas · Revisión 2');
  console.log('PDF generado:', RESULTADOS);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
