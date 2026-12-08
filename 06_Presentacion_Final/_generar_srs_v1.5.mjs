// Genera el SRS v1.5 (tras la aceptación del incremento en servidor, 7 dic 2026).
//
// Uso (desde la raíz del repositorio):
//   node 06_Presentacion_Final/_generar_srs_v1.5.mjs
//
// El v1.4 se conserva sin cambios en 04_Entrega_E3/ (lo genera 04_Entrega_E3/_generar_srs.mjs). Este documento
// reproduce su contenido y marca en amarillo lo que cambia en la v1.5: el estado de RNF-01, RNF-02 y RNF-05
// (cumplidos y aceptados en v6.0-servidor), la precisión del supuesto I y la sección 12 con lo pendiente
// para la entrega final.
// Resultado: 06_Presentacion_Final/SRS_v1.5_Sistema_de_Seguimiento_de_Tutorias.pdf

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS, PIE, tabla, htmlAPdf } from '../04_Entrega_E3/_pdf.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const SALIDA = join(aqui, 'SRS_v1.5_Sistema_de_Seguimiento_de_Tutorias.pdf');
const N = (...celdas) => ({ cls: 'nuevo', celdas });   // fila nueva o modificada en la v1.5

const cuerpo = `
<h1>SRS: Sistema de Seguimiento de Tutorías</h1>
<p class="sub">Especificación de requisitos de software · Fase 1 · Versión 1.5</p>
<p class="meta">Líder de equipo: Zair de Jesus Vazquez Moreno · Fecha: 7 de diciembre de 2026 · Sustituye a la versión 1.4 (30 nov 2026)</p>

<p><b>Leyenda de origen:</b> C = confirmado por el cliente en las entrevistas (se indica P#). <b>C-E3</b> = confirmado por la clienta en la revisión de la entrega E3 (30 nov 2026). <b>C-SRV</b> = confirmado por la clienta en la revisión del incremento en servidor (7 dic 2026). S = supuesto adoptado por decisión ejecutiva del líder de equipo y su equipo ante falta de respuesta o de confirmación exacta. Se usa la estructura de SRS proporcionada para el curso.</p>
<div class="nota"><b>Qué cambia en la v1.5</b> (marcado en amarillo): la clienta aceptó el incremento en servidor (<b>v6.0-servidor</b>, commit ce3fdce, 7 dic 2026), así que <b>RNF-01, RNF-02 y RNF-05 pasan de «pendiente» a «cumplido»</b> (sección 9); el supuesto I se precisa con la tecnología que realmente se usó; y la sección 12 registra lo que la clienta pidió para la entrega final (la interfaz conectada a la API) y lo que todavía falta. <b>No cambia ningún requisito, regla ni criterio de aceptación</b>; los cambios de la v1.4 quedan como texto normal. El control de cambios está en la sección 11.</div>

<h2>1. Problema, objetivo y alcance</h2>
<p><b>Problema.</b> La red universitaria no cuenta con un mecanismo único para saber qué estudiantes están siendo atendidos por un tutor y cuáles requieren atención; el seguimiento depende de archivos y criterios dispersos.</p>
<p><b>Objetivo.</b> Especificar un sistema que permita dar seguimiento a la tutoría: importar datos con validación, asignar tutores, registrar sesiones y acuerdos, identificar con reglas acordadas a quien requiere atención y generar reportes por campus y un resumen nacional (C: P3, P10 a P13, P20).</p>
<p><b>Alcance de la fase 1.</b> Tres campus ficticios (OAX, PUE, VER) con 300 estudiantes y 15 tutores de referencia por campus (C: P1, P2); importación CSV de estudiantes y antecedentes; asignación; sesiones, acuerdos y fechas de seguimiento; atención; reportes. <b>Fuera de alcance:</b> calificaciones por materia, asistencia a clases, bachillerato, examen de admisión, CURP, notas restringidas y diagnósticos, actualización masiva, importadores por sede, roles adicionales, SSO e integración con sistemas escolares, cambios de tutor programados y niveles de gravedad (C: P6, P8, P9, P13, P14, P17; S: SSO y cambios programados).</p>

<h2>2. Prioridades (MoSCoW)</h2>
${tabla(['Prioridad', 'Requerimientos', 'Entrega'], [
  ['Debe (indispensable)', 'Importación validada y transaccional, cuentas de prueba y permisos en API, asignación con historial, sesiones, acuerdos, bitácora, reglas RN-01 a RN-11', 'E2, E3'],
  ['Debería (necesaria)', 'Reporte de campus, resumen nacional, bitácora consultable, pruebas de aceptación y documentación de uso', 'E4, E5'],
  ['No incluido', 'Elementos de la lista de fuera de alcance', 'Fase posterior'],
])}

<h2>3. Decisión ejecutiva ante la falta de respuesta del cliente</h2>
<p>Durante las entrevistas en Slack hubo puntos en los que el cliente no respondió y no se llegó a una confirmación exacta de los requerimientos. Para no detener el desarrollo ni dejar el SRS con vacíos, el líder de equipo (Zair de Jesus Vazquez Moreno) y su equipo tomaron una decisión ejecutiva: adoptar, para cada punto abierto, el supuesto más razonable y consistente con las respuestas ya confirmadas, documentarlo expresamente como supuesto (origen S) y someterlo a validación del cliente en la siguiente revisión. Criterios usados: coherencia con lo confirmado, menor alcance posible (sin ampliar funciones), protección de datos y reversibilidad mediante control de cambios.</p>
${tabla(['Punto', 'Supuesto adoptado por decisión ejecutiva', 'Justificación'], [
  ['A', 'Las alertas usan el último periodo concluido de la red; si falta el registro, se indica información incompleta y no se usa uno anterior. La evolución usa los dos últimos concluidos y consecutivos del estudiante.', 'P12 define el último periodo concluido pero no su alcance en red ni el caso de faltante'],
  ['B', 'Catálogo 2025-1 a 2026-2 con fechas propuestas; 2026-2 es el actual; fecha de prueba 3 nov 2026.', 'El cliente no entregó el catálogo de periodos'],
  ['C', 'Estados ACTIVO, BAJA y EGRESADO; solo ACTIVO entra en pendientes.', 'P5 menciona el campo estado sin valores'],
  ['D', 'Pendiente de programación: activo con tutor, sin sesión futura ni fecha de seguimiento vigente.', 'P20 pide ver pendientes de seguimiento sin definirlos'],
  ['E', 'Se agrega el resultado «cancelada por el estudiante»: con aviso previo se excluye de asistencia; sin aviso es inasistencia. Solo el tutor la registra.', 'P12 solo trata la cancelación del tutor'],
  ['F', 'Estudiante de nuevo ingreso: «evaluación académica aún no aplicable», separada de «evaluación incompleta».', 'P13 cubre falta de antecedentes sin distinguir el nuevo ingreso'],
  ['G', 'El tutor ve lista de asignados con motivos e indicadores, sin reporte de campus.', 'P16 limita al tutor a sus asignados'],
  ['H', 'Un registro existente en la importación es error y se rechaza el archivo completo.', 'P9 prohíbe sobrescribir en silencio'],
  N('I', 'Stack: NestJS, PostgreSQL 16 con node-postgres, Docker Compose local; cuentas de prueba; sin SSO ni servicios contratados. <b>Precisión v1.5: la interfaz web es la aplicación v3 (HTML, CSS y JavaScript, sin React); PostgreSQL también puede correr sin Docker (embedded-postgres) para las pruebas y la demostración.</b>', 'Sin indicación del cliente sobre tecnología'),
])}
<p><b>Estado de validación:</b> estos supuestos permanecen como tales hasta que el cliente los confirme por escrito; la minuta de alcance registra el resultado de la revisión. Si el cliente los modifica, se aplica control de cambios.</p>

<h2>4. Requisitos funcionales</h2>
${tabla(['ID', 'Requisito', 'Origen'], [
  ['RF-IMP-01', 'Coordinación de campus importa dos CSV de su sede: estudiantes y antecedentes, en ese orden.', 'C P6, P9'],
  ['RF-IMP-02', 'Estudiantes: campus, matricula, nombre_completo, correo_institucional, programa, periodo_ingreso, estado. Antecedentes: campus, matricula, periodo, promedio, materias_cursadas, materias_reprobadas. Todos obligatorios.', 'C P5, P9'],
  ['RF-IMP-03', 'Matrícula como texto; campus + matrícula identifica al estudiante.', 'C P7'],
  ['RF-IMP-04', 'Se rechaza la fila con campus desconocido, campo vacío, correo inválido, periodo fuera del catálogo, promedio fuera de 0 a 10 o con coma, materias no enteras, cursadas menores que 1, reprobadas fuera de 0..cursadas. Además: estado fuera del catálogo, campus de otra sede y número de columnas distinto.', 'C P6, P9; S (estado, otra sede, columnas)'],
  ['RF-IMP-05', 'Se rechazan duplicados dentro del archivo y antecedentes de estudiantes inexistentes.', 'C P9'],
  ['RF-IMP-06', 'Un registro ya existente es un error; no hay sobrescritura ni actualización masiva.', 'C P9 (no sobrescribir); S H'],
  ['RF-IMP-07', 'Con cualquier error se rechaza el archivo completo; el reporte indica fila, campo y motivo.', 'C P9'],
  ['RF-IMP-08', 'El archivo válido se incorpora tras confirmación, en una sola transacción, y queda en bitácora.', 'S'],
  ['RF-ASG-01', 'Todo estudiante activo debe tener tutor activo; quien no lo tenga aparece como pendiente de asignación.', 'C P3'],
  ['RF-ASG-02', 'Un solo tutor activo a la vez.', 'C P4'],
  ['RF-ASG-03', 'Coordinación de campus asigna o cambia el tutor con motivo obligatorio; fecha del día y efecto inmediato.', 'C P4 (motivo, fecha); S (inmediato, sin programar)'],
  ['RF-ASG-04', 'El tutor anterior pierde acceso al cambiar; sus registros conservan autor; el nuevo ve todo el historial.', 'C P4'],
  ['RF-SES-01', 'El tutor activo registra sesiones con fecha, hora, modalidad, tema, resultado y observaciones de seguimiento.', 'C P17; S (hora, modalidad)'],
  ['RF-SES-02', 'Resultados: programada, asistió, no asistió, cancelada por el tutor, cancelada por el estudiante.', 'C P12; S E'],
  ['RF-SES-03', 'La cancelación guarda fecha, hora y motivo del aviso; la del estudiante es válida solo si el aviso fue anterior al inicio.', 'S E'],
  ['RF-SES-04', 'No se registra asistencia de sesión futura ni sesión pasada como programada.', 'S'],
  ['RF-SES-05', 'El tutor fija la próxima fecha de seguimiento; al vencer sin atención, vuelve a pendiente de programación.', 'C P20 (seguimiento); S D'],
  ['RF-ACU-01', 'El tutor registra acuerdos con descripción y fecha límite obligatoria. Al registrar un acuerdo nuevo, la fecha límite debe ser la fecha vigente (hoy) o posterior; si es anterior, el acuerdo se rechaza con un mensaje que indica la fecha mínima.', 'C P12; C-E3 (P-03, opción B)'],
  ['RF-ACU-02', 'Solo el tutor confirma el cumplimiento, con fecha y evidencia breve.', 'C P19'],
  ['RF-ACU-03', 'El estudiante aporta información sobre un acuerdo, sin cambiar su estado.', 'C P10, P15'],
  ['RF-ACU-04', 'Los acuerdos no se eliminan; «vencido» es pendiente con fecha límite pasada. Los acuerdos registrados anteriormente que hayan vencido se conservan en el historial y siguen contando para RN-04.', 'C P19; C-E3 (P-03)'],
  ['RF-AUD-01', 'El tutor activo corrige solo sus propios registros.', 'C P19'],
  ['RF-AUD-02', 'Coordinación de campus corrige solo registros de tutores anteriores, con justificación.', 'C P19'],
  ['RF-AUD-03', 'Toda corrección guarda autor original, responsable, fecha y hora, motivo, valores anteriores y nuevos (bitácora de solo inserción).', 'C P19'],
  ['RF-ATN-01', 'Calcula «requiere atención: sí/no» con RN-01 a RN-04 y muestra motivo y dato.', 'C P13'],
  ['RF-ATN-02', 'El estudiante ve sus motivos en lenguaje claro y respetuoso.', 'C P15'],
  ['RF-REP-01', 'Reporte de campus y resumen nacional con filtros por campus, periodo y tutor según permisos.', 'C P20'],
  ['RF-REP-02', 'Los reportes separan situación actual de actividad del periodo seleccionado.', 'S'],
])}

<h2>5. Reglas de negocio</h2>
${tabla(['ID', 'Regla', 'Origen'], [
  ['RN-01', 'Promedio menor a 7 en el último periodo concluido de la red. Se muestra periodo y promedio.', 'C P12; S A'],
  ['RN-02', '2 o más materias reprobadas en ese mismo periodo. Se muestra periodo, reprobadas y cursadas.', 'C P12'],
  ['RN-03', '2 o más «no asistió» en el periodo actual, hasta la fecha vigente.', 'C P12'],
  ['RN-04', '1 o más acuerdos pendientes con fecha límite pasada.', 'C P12'],
  ['RN-05', 'Las cancelaciones (tutor, o estudiante con aviso previo) no cuentan como inasistencia.', 'C P12 (tutor); S E'],
  ['RN-06', 'Si falta el antecedente del último periodo concluido y el estudiante ingresó en ese periodo o antes: evaluación incompleta; RN-01 y RN-02 no se evalúan ni se sustituyen con periodo anterior.', 'C P13; S A'],
  ['RN-07', 'Si ingresó después del último periodo concluido: evaluación académica aún no aplicable (no es incompleta).', 'S F'],
  ['RN-08', 'En RN-06 y RN-07, RN-03 y RN-04 sí se evalúan; si no aplica ningún motivo no se muestra como «sin problemas».', 'C P13'],
  ['RN-09', 'Pendiente de asignación: activo sin tutor activo; no es motivo de atención.', 'C P11'],
  ['RN-10', 'Pendiente de programación: activo con tutor, sin sesión futura ni fecha de seguimiento igual o posterior a hoy.', 'S D'],
  ['RN-11', 'BAJA y EGRESADO no entran en pendientes ni alertas; conservan historial.', 'S C'],
])}
<p>No hay niveles de gravedad ni suma de situaciones (C: P13). Con RF-ACU-01 de la v1.4, RN-04 solo se activa por acuerdos que estuvieron vigentes y vencieron sin cumplirse, no por acuerdos registrados con una fecha ya pasada.</p>

<h3>Indicadores (C: P10)</h3>
${tabla(['ID', 'Cálculo', 'Sin datos'], [
  ['IND-01 Evolución del promedio', 'Diferencia entre los dos periodos concluidos y consecutivos más recientes del estudiante; siempre se muestran los periodos comparados.', '«Sin información suficiente», nunca cero'],
  ['IND-02 Evolución de reprobadas', 'Igual que IND-01 con materias reprobadas.', '«Sin información suficiente»'],
  ['IND-03 Asistencia', '«asistió» / («asistió» + «no asistió») ya ocurridas en el intervalo; excluye canceladas y futuras.', '«Sin sesiones celebradas»'],
  ['IND-04 Cumplimiento', 'Acuerdos cumplidos / total del conjunto con fecha límite en el intervalo y ya vencida; el numerador solo cuenta ese conjunto.', '«No aplica»'],
])}
<p>Los indicadores muestran evolución y seguimiento; no demuestran por sí solos que la tutoría causó una mejora.</p>

<h2>6. Modelo de datos</h2>
${tabla(['Entidad', 'Campos principales', 'Restricciones'], [
  ['Campus', 'código (OAX, PUE, VER), nombre, estado', 'Código único'],
  ['Periodo', 'id (AAAA-N), inicio, fin', 'Sin traslape'],
  ['Usuario', 'id, nombre, correo, rol, campus', 'Cuatro roles (C P14)'],
  ['Estudiante', 'campus, matrícula (texto), nombre, correo, programa, periodo de ingreso, estado', 'Único (campus, matrícula)'],
  ['Antecedente', 'estudiante, periodo, promedio, cursadas, reprobadas', 'Único (estudiante, periodo); 0 a 10; cursadas mayor o igual a 1; reprobadas entre 0 y cursadas'],
  ['Asignación', 'estudiante, tutor, inicio, fin, motivo, asignó', 'A lo más una sin fin por estudiante'],
  ['Sesión', 'estudiante, fecha y hora, modalidad, tema, resultado, observaciones, autor, aviso y motivo de cancelación', 'Aviso anterior al inicio si cancela el estudiante'],
  ['Acuerdo / Aporte', 'descripción, fecha límite, fecha de registro, estado, cumplimiento, evidencia, autor / texto del estudiante', 'Fecha límite obligatoria y mayor o igual a la fecha de registro; sin borrado'],
  ['Fecha de seguimiento, Importación, Bitácora', 'fechas con historial; sede, tipo, resultado, errores (fila, campo, motivo); acción, autor original, motivo, antes y después', 'Bitácora solo inserción'],
])}

<h2>7. Permisos</h2>
${tabla(['Información / acción', 'Estudiante', 'Tutor', 'Coord. campus', 'Coord. nacional'], [
  ['Datos y antecedentes', 'Propios, consulta', 'Asignados activos', 'Su sede', 'Toda la red (consulta)'],
  ['Importar CSV', 'No', 'No', 'Solo su sede', 'No'],
  ['Asignar o cambiar tutor', 'No', 'No', 'Sí, con motivo', 'No'],
  ['Registrar sesiones, acuerdos, seguimiento', 'No', 'Sí, asignados activos', 'No', 'No'],
  ['Corregir registros', 'No', 'Solo propios', 'Solo de tutores anteriores, con justificación', 'No'],
  ['Confirmar cumplimiento', 'No', 'Sí', 'No', 'No'],
  ['Aportar a un acuerdo', 'Propios', 'No', 'No', 'No'],
  ['Motivos de atención', 'Propios, lenguaje respetuoso', 'Asignados activos', 'Su sede', 'Toda la red'],
  ['Reportes', 'No', 'Lista de asignados con motivos e indicadores', 'Agregados y listas operativas con nombre y matrícula', 'Agregados sin identificadores; consulta individual separada'],
  ['Bitácora', 'No', 'No', 'Su sede', 'Toda la red'],
])}
<p>Origen: C (P14 a P19), salvo detalles de reportes y bitácora (S). Los permisos se aplican en el servidor en cada operación (RNF-01; <b class="nuevo">cumplido en v6.0-servidor para las operaciones de la API, sección 12</b>).</p>

<h2>8. Excepciones</h2>
<ul>
<li>Archivo con errores: se rechaza completo, sin filas incorporadas, con reporte de fila, campo y motivo (C P9).</li>
<li>Falta de antecedente del último periodo concluido: evaluación incompleta; no se usa periodo anterior (C P13; S A).</li>
<li>Nuevo ingreso sin periodo concluido: evaluación aún no aplicable (S F).</li>
<li>Cancelación del estudiante con aviso posterior al inicio: se rechaza y se registra «no asistió» (S E).</li>
<li>Sin datos para indicadores: se muestran leyendas, nunca cero (C P10).</li>
<li>Fecha de seguimiento vencida sin atención: regresa a pendiente de programación (S D).</li>
<li>Acuerdo nuevo con fecha límite anterior a hoy: se rechaza y se indica la fecha mínima. Los acuerdos ya registrados que vencieron se conservan en el historial (C-E3, P-03).</li>
<li>Falla durante la importación (por ejemplo, se cae la conexión o falla una restricción única de la base de datos): se revierte la transacción completa y no queda ninguna fila incorporada (RNF-02).</li>
</ul>

<h2>9. Requisitos no funcionales</h2>
${tabla(['ID', 'Requisito', 'Origen', 'Estado'], [
  N('RNF-01', 'Autenticación con cuentas de prueba (hash) y acceso según el perfil; cada endpoint valida rol y alcance en servidor.', 'C P16, P18; S técnica; <b>C-SRV</b>', '<b>Cumplido en v6.0-servidor</b> (PS-A01 a PS-A04, PS-P01 a PS-P08); aceptado el 7 dic'),
  N('RNF-02', 'Importación en una sola transacción en PostgreSQL, con restricciones únicas en base de datos e incluida la reversión completa (ROLLBACK) ante cualquier falla.', 'C P9; S; <b>C-SRV</b>', '<b>Cumplido en v6.0-servidor</b> (PS-I01 a PS-I06); aceptado el 7 dic'),
  ['RNF-03', 'Bitácora de solo inserción.', 'C P19', 'En la aplicación parcial'],
  ['RNF-04', 'Agregados sin identificadores; sin diagnósticos ni CURP.', 'C P7, P17, P18', 'En la aplicación parcial'],
  N('RNF-05', 'Persistencia en PostgreSQL que sobrevive a reinicios.', 'S; <b>C-SRV</b>', '<b>Cumplido en v6.0-servidor</b> (PS-D01, PS-D02); aceptado el 7 dic'),
  ['RNF-06', 'Funciona con 900 estudiantes y 45 tutores sin ser límite.', 'C P2', 'En la aplicación parcial (PR-08)'],
  ['RNF-07', 'Interfaz web responsiva en español; errores que indican qué falló y cómo corregirlo.', 'C P9 (reporte); S', 'En la aplicación parcial'],
  ['RNF-08', 'El periodo actual se calcula con la fecha vigente y el catálogo.', 'S B', 'En la aplicación parcial'],
])}

<h2>10. Criterios de aceptación</h2>
${tabla(['ID', 'Caso (datos ficticios)', 'Resultado esperado'], [
  ['CA-01', 'Validar estudiantes_oax_con_errores.csv', 'Rechazado con 7 errores (fila, campo, motivo); total sin cambio'],
  ['CA-02', 'Importar estudiantes_oax_corregido.csv', '4 estudiantes como pendientes de asignación; matrícula 00260105 conserva ceros'],
  ['CA-03', 'Validar antecedentes con errores', 'Rechazado con 7 errores; ninguna fila incorporada'],
  ['CA-04', 'Importar antecedentes corregidos', 'Mario Gil Reyes con evaluación incompleta (falta 2026-1)'],
  ['CA-05', 'Cambiar tutor de Carla Jiménez Ríos', 'Asignación con fecha del día y motivo en bitácora'],
  ['CA-06', 'Entrar como tutor anterior', 'Carla no aparece; expediente muestra «Sin acceso»'],
  ['CA-07', 'Entrar como nueva tutora', 'Ve historial con autor original; no puede editarlo'],
  ['CA-08', 'Coordinación abre expediente', 'Corrige registros del tutor anterior con justificación; no los de la tutora actual'],
  ['CA-09', 'Gabriela Ramos Torres (ingreso 2026-2)', 'Evaluación académica aún no aplicable'],
  ['CA-10', 'Diego Morales Sánchez (sin 2026-1)', 'Evaluación incompleta; evolución compara 2025-1 y 2025-2 indicándolos'],
  ['CA-11', 'Cancelada por estudiante con aviso posterior', 'Se rechaza e indica registrar «no asistió»'],
  ['CA-12', 'Héctor López Medina, fecha vencida', 'Pendiente de programación con fecha vencida'],
  ['CA-13', 'Acuerdo cumplido que aún no vence', 'No entra en numerador ni denominador'],
  ['CA-14', 'Resumen nacional', 'Sin nombres ni matrículas; varios motivos cuentan una vez'],
  ['CA-15', 'Paula Ortega Ruiz (ingreso 2026-1, sin antecedente 2026-1)', 'Evaluación incompleta (RN-06)'],
  ['CA-16', 'Registrar un acuerdo con fecha límite de ayer, de hoy y futura (fecha vigente: 3 nov 2026)', 'Ayer (2 nov): rechazado. Hoy (3 nov) y futura (17 nov): registrados como «Pendiente». Los acuerdos vencidos ya registrados se conservan. Casos de prueba asociados: PR-31a, PR-31b, PR-31c y PR-41.'],
])}
<p>Los CA son de redacción del equipo (S) y reflejan reglas confirmadas (P9, P10, P12, P13, P19, P20), supuestos A a H y la decisión de la revisión E3 (CA-16).</p>

<h2>11. Control de cambios</h2>
${tabla(['Versión', 'Fecha', 'Cambio'], [
  ['1.0', '3 nov 2026', 'Primera versión con decisiones A-H y observaciones del cliente'],
  ['1.1', '3 nov 2026', 'Precisiones editoriales (RN-06 y propuesta sustituida); primer incremento con servidor dentro de E2'],
  ['1.2', '3 nov 2026', 'Acceso a datos con node-postgres; se agrega CA-15'],
  ['1.3', '3 nov 2026', 'Se documenta la decisión ejecutiva del líder y el equipo ante la falta de respuesta del cliente; se agrega columna de origen (C/S) y prioridades'],
  ['1.4', '30 nov 2026', 'Revisión de E3 con la clienta. <b>P-03, opción B:</b> RF-ACU-01 exige que la fecha límite de un acuerdo nuevo sea hoy o posterior; RF-ACU-04 conserva los acuerdos vencidos ya registrados; se agregan la restricción en el modelo de datos, la excepción y el <b>CA-16</b> (pruebas PR-31a a PR-31c y PR-41). RNF-02 precisa la reversión ante una falla. Nueva sección 12: pendientes del incremento en servidor (RNF-01, RNF-02 y RNF-05).'],
  N('1.5', '7 dic 2026', 'La clienta aceptó el incremento en servidor (<b>v6.0-servidor</b>, commit ce3fdce): <b>RNF-01, RNF-02 y RNF-05 pasan a «cumplido»</b>. Se precisa el supuesto I. La sección 12 se reescribe: lo cumplido en el servidor y lo pendiente para la entrega final (interfaz conectada a la API). Sin cambios en requisitos, reglas ni criterios de aceptación.'),
])}

<h2 class="nuevo" style="padding:2pt 4pt">12. Estado de implementación y pendientes para la entrega final</h2>
<h3>12.1 Incremento en servidor: cumplido y aceptado</h3>
<p>La API (<b>v6.0-servidor</b>, commit ce3fdce; NestJS y PostgreSQL 16 con node-postgres) cubre los tres pendientes que la v1.4 dejó identificados. La clienta lo aceptó el 7 de diciembre de 2026, con la precisión de que <b>no es todavía la aceptación final del producto</b>.</p>
${tabla(['ID', 'Requisito', 'Cómo se comprobó en el servidor', 'Estado'], [
  ['RNF-01', 'Autenticación por perfil y permisos en cada operación', 'Inicio de sesión con las 7 cuentas de prueba (contraseñas con hash bcrypt); peticiones fuera de rol o de alcance rechazadas con 401, 403 o 404, incluida la regla de P-02 (tutor de la misma sede). PS-A01 a PS-A04 y PS-P01 a PS-P08.', '<span class="ok">Cumplido</span>'],
  ['RNF-05', 'Persistencia que sobrevive a reinicios', 'La huella de los datos es igual antes y después de reiniciar la API y PostgreSQL. PS-D01 y PS-D02.', '<span class="ok">Cumplido</span>'],
  ['RNF-02', 'Importación transaccional con reversión ante fallas', 'Con un error de validación, una restricción única violada o una falla provocada a mitad del proceso, el total no cambia. PS-I01 a PS-I06.', '<span class="ok">Cumplido</span>'],
])}
<h3 class="nuevo" style="padding:1pt 4pt">12.2 Pendiente para la entrega final (petición de la clienta, C-SRV)</h3>
<p>La clienta pidió que la entrega final demuestre <b>la aplicación integral, con la interfaz conectada a la API</b>. En v6.0-servidor la interfaz (v3) y la API funcionan por separado: el v3 aplica las reglas en el navegador y la API aplica la seguridad y la persistencia. Lo que falta:</p>
${tabla(['Pendiente', 'Requisitos', 'Situación en v6.0-servidor', 'Impacto para la clienta'], [
  ['Interfaz conectada a la API para el proceso principal (inicio de sesión, importación, asignación, sesiones, acuerdos, seguimiento y expediente)', 'RNF-01, RNF-05; RF-IMP, RF-ASG, RF-SES, RF-ACU-01', 'El v3 usa «Ver como» (sin autenticación) y sus datos se reinician al recargar.', 'Sin la conexión, lo que se hace en la interfaz no queda guardado ni protegido por la API.'],
  ['Reportes en la API', 'RF-REP-01, RF-REP-02, RNF-04', 'Solo en el v3.', 'Los reportes no salen de los datos guardados en PostgreSQL.'],
  ['Correcciones con bitácora en la API', 'RF-AUD-01, RF-AUD-02, RF-AUD-03, RNF-03', 'Solo en el v3.', 'Las correcciones no quedan guardadas en la bitácora del servidor.'],
  ['Confirmación de cumplimiento y aportes del estudiante en la API', 'RF-ACU-02, RF-ACU-03', 'Solo en el v3.', 'El cumplimiento y los aportes no quedan guardados.'],
], 'envolver pend')}
<p>El estado final de cada pendiente (atendido o no, con su prueba) se reporta en el documento de la presentación final, sobre la versión que se entregue.</p>
`;

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>SRS v1.5 · Seguimiento de Tutorías</title><style>${CSS} table.pend td:first-child{width:30%} table.pend td:nth-child(2){width:18%} table.pend td:nth-child(3){width:22%}</style></head><body>${cuerpo}</body></html>`;
await htmlAPdf(html, SALIDA, 'SRS v1.5 · Sistema de Seguimiento de Tutorías', PIE.replace('Noviembre 2026', 'Diciembre 2026'));
console.log('PDF generado:', SALIDA);
