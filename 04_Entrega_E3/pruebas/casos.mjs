// Casos de prueba del proceso principal «Alta y seguimiento de un estudiante».
//
// Cada caso se ejecuta dentro de prototipo_v3.html, en una página recién cargada, y devuelve
// R(obtenido, pasa). Los cuerpos usan concatenación en lugar de ${…} porque este archivo
// es un módulo de JavaScript y la interpolación se haría aquí, no en la página.
//
// Tipos:
//   Funcional    camino principal de la tarea, con datos válidos.
//   Validación   datos inválidos o acciones no permitidas que el sistema debe rechazar.
//   Exploratoria casos límite que el SRS no detalla; el «esperado» explica el criterio usado.

// Ayudas disponibles en cada caso.
export const PRELUDIO = `
const R = (obt, pass) => ({ obt: String(obt), pass: !!pass });
const comoCC = (c) => { $('role').value = 'cc'; setRole(); ctx = c || 'OAX'; render(); };
const comoTutor = (k) => { $('role').value = 'tut'; setRole(); ctx = k; render(); };
const comoEst = (m) => { $('role').value = 'est'; setRole(); ctx = m; sel = m; render(); };
const app = () => $('app').innerText;
const importarEstudiantes = () => { comoCC('OAX'); importStu(validateStu(OK, 'OAX').rows); };
const importarAntecedentes = () => { importarEstudiantes(); importAnt(validateAnt(OKA, 'OAX').rows); };
const filas = (E) => [...new Set(E.map(e => e[0]))].join(', ');
`;

// Recorrido completo de Ana Cruz López (PR-40), con los mismos pasos que el guion del acta y solo
// desde la interfaz: escribe en los campos y usa las mismas funciones que los botones. Deja abierto
// el expediente de Ana en la vista de la tutora (el ejecutor lo captura) y define r con cada paso.
export const RECORRIDO_ANA = `
comoCC('OAX'); go(1);
$('csvE').value = BAD; uVal('E'); const t1e = /Archivo rechazado con 7 errores/.test(app()) && cntE('OAX') === 8;
$('csvE').value = OK; uVal('E'); uImp('E'); const t1 = cntE('OAX') === 12 && !!F('00260105') && pAsg(F('00260105'));
$('csvA').value = BADA; uVal('A'); const t2e = /Archivo rechazado con 7 errores/.test(app()) && cntA('OAX') === 13;
$('csvA').value = OKA; uVal('A'); uImp('A'); const t2 = cntA('OAX') === 17 && !!F('00260105').h['2026-1'];
go(0); pick('00260105'); $('nt').value = 't1'; $('mt').value = 'Asignación inicial'; u(doAssign(F(sel), $('nt').value, $('mt').value), 'Tutor asignado.');
const t3 = F('00260105').t === 't1' && !pAsg(F('00260105'));
comoTutor('t1'); pick('00260105');
$('sf').value = '2026-11-03'; $('sh').value = '10:00'; $('sr').value = 'asistió'; $('sm').value = 'Presencial'; $('st').value = 'Primera sesión'; $('so').value = 'Plan de estudio semanal'; uSes();
const t4s = F('00260105').s.length === 1;
$('ax').value = 'Entregar plan de estudio semanal'; $('al').value = '2026-11-17'; u(doAcu(F(sel), $('ax').value, $('al').value), 'Acuerdo registrado.');
const t4a = F('00260105').a.length === 1;
$('ff').value = '2026-11-17'; u(doF(F(sel), $('ff').value), 'Fecha de seguimiento guardada.');
const t4f = F('00260105').f === '2026-11-17';
go(0); pick('00260105');
const x = $('exp') ? $('app').innerText : '', fa = [...document.querySelectorAll('#app tr')].find(t => t.innerText.includes('Entregar plan de estudio semanal'));
const r = {
  'T1 archivo con errores rechazado': t1e, 'T1 importado (8 → 12)': t1, 'T2 archivo con errores rechazado': t2e, 'T2 importado (13 → 17)': t2,
  'T3 Ana asignada a Lucía Herrera': t3, 'T4 sesión': t4s, 'T4 acuerdo': t4a, 'T4 seguimiento': t4f,
  'T5 expediente de Ana con tutora Lucía Herrera': /tutor: Lucía Herrera/.test(x),
  'T5 sesión «asistió · Primera sesión»': /asistió/.test(x) && /Primera sesión/.test(x),
  'T5 acuerdo «Pendiente» al 17 nov': !!fa && /Pendiente/.test(fa.innerText) && /2026-11-17/.test(fa.innerText),
  'T5 próximo seguimiento 2026-11-17': /Próximo seguimiento: 2026-11-17/.test(x),
  'T5 asistencia 1 de 1': /1 de 1 sesiones/.test(x),
  'T5 sin pendientes de asignación ni de programación': !/Pendiente de asignación|Pendiente de programación/.test(x)
};`;

const T1 = 'T1 · Importar estudiantes', T2 = 'T2 · Importar antecedentes', T3 = 'T3 · Asignar tutor',
  T4 = 'T4 · Registrar sesión y acuerdo', T5 = 'T5 · Consultar expediente';

export const CASOS = [
  // ───────────── Tarea 1 · Importar estudiantes ─────────────
  { id: 'PR-01', tarea: T1, tipo: 'Validación', req: 'RF-IMP-04, RF-IMP-07 · CA-01',
    caso: 'Validar estudiantes_oax_con_errores.csv desde la interfaz',
    esperado: 'Rechazado con 7 errores en las filas 3 a 9 (fila, campo y motivo); el total sigue en 8',
    js: `comoCC('OAX'); go(1); $('csvE').value = BAD; uVal('E');
      const v = validateStu(BAD, 'OAX'), t = app();
      return R(v.E.length + ' errores en filas ' + filas(v.E) + '; mensaje: «' + (t.match(/Archivo rechazado[^.]*\\./) || ['—'])[0] + '»; total ' + cntE('OAX'),
        v.E.length === 7 && filas(v.E) === '3, 4, 5, 6, 7, 8, 9' && cntE('OAX') === 8 && /Archivo rechazado con 7 errores/.test(t));` },

  { id: 'PR-02', tarea: T1, tipo: 'Funcional', req: 'RF-IMP-08',
    caso: 'Validar estudiantes_oax_corregido.csv (sin confirmar)',
    esperado: 'Archivo válido con 4 estudiantes; no se guarda nada hasta confirmar (total 8)',
    js: `comoCC('OAX'); go(1); $('csvE').value = OK; uVal('E');
      return R((app().match(/Archivo válido[^.]*\\./) || ['—'])[0] + ' Total ahora: ' + cntE('OAX'), /Archivo válido: 4 estudiantes/.test(app()) && cntE('OAX') === 8);` },

  { id: 'PR-03', tarea: T1, tipo: 'Funcional', req: 'RF-IMP-03, RF-IMP-08, RF-ASG-01 · CA-02',
    caso: 'Confirmar e importar el archivo corregido',
    esperado: 'Total 8 → 12 en una transacción; los 4 quedan «Pendiente de asignación»; la matrícula 00260105 conserva los ceros',
    js: `comoCC('OAX'); go(1); $('csvE').value = OK; uVal('E'); uImp('E');
      const nv = ['00260105','00260108','00260109','00260110'].map(F), pend = nv.filter(x => x && pAsg(x)).length;
      return R('total ' + cntE('OAX') + '; pendientes de asignación: ' + pend + '; matrícula «' + F('00260105').m + '»; bitácora: «' + LOG[0].x + '»',
        cntE('OAX') === 12 && pend === 4 && F('00260105').m === '00260105' && /una sola transacción/.test(LOG[0].x));` },

  { id: 'PR-04', tarea: T1, tipo: 'Validación', req: 'RF-IMP-06',
    caso: 'Volver a importar el mismo archivo ya importado',
    esperado: 'Rechazado: los 4 estudiantes ya existen y no se sobrescriben; el total sigue en 12',
    js: `importarEstudiantes(); const v = validateStu(OK, 'OAX');
      return R(v.E.length + ' errores: «' + (v.E[0] || [,,'—'])[2] + '»; total ' + cntE('OAX'), v.E.length === 4 && v.E.every(e => /ya existe/.test(e[2])) && cntE('OAX') === 12);` },

  { id: 'PR-05', tarea: T1, tipo: 'Validación', req: 'RF-IMP-02, RF-IMP-04',
    caso: 'Archivo vacío y archivo con encabezados distintos',
    esperado: 'Ambos rechazados con un mensaje que indica el problema',
    js: `const a = validateStu('', 'OAX'), b = validateStu('campus;matricula\\nOAX;1', 'OAX');
      return R('vacío: «' + a.E[0][2] + '»; encabezado: «' + b.E[0][2].slice(0, 45) + '…»', a.E.length === 1 && b.E.some(e => e[1] === 'encabezado'));` },

  { id: 'PR-06', tarea: T1, tipo: 'Exploratoria', req: 'RF-IMP-02 (CSV UTF-8)',
    caso: 'Archivo guardado desde Excel: con BOM y fin de línea Windows (CRLF)',
    esperado: 'Se acepta igual que el archivo corregido (4 filas válidas)',
    js: `const t = '\\uFEFF' + OK.replace(/\\n/g, '\\r\\n'), v = validateStu(t, 'OAX');
      return R(v.E.length + ' errores; ' + v.rows.length + ' filas', v.E.length === 0 && v.rows.length === 4);` },

  { id: 'PR-07', tarea: T1, tipo: 'Exploratoria', req: 'RF-IMP-02 (formato CSV)',
    caso: 'Nombre con coma entre comillas, como lo exporta Excel: "López, Ana María"',
    esperado: 'Según el estándar CSV (RFC 4180), las comillas protegen la coma: la fila debería aceptarse con 7 columnas',
    js: `const t = HE + '\\nOAX,00260150,"López, Ana María",ana.lopez@mixteca.edu.mx,Computación,2026-1,ACTIVO', v = validateStu(t, 'OAX');
      return R(v.E.length ? 'rechazada: «' + v.E[0][2] + '»' : 'aceptada; nombre «' + v.rows[0].n + '»', v.E.length === 0 && v.rows[0].n === 'López, Ana María');` },

  { id: 'PR-39', tarea: T1, tipo: 'Validación', req: 'RF-IMP-02, RF-IMP-04 (formato CSV)',
    caso: 'Comillas escapadas ("") y campo vacío entre comillas',
    esperado: 'Se acepta el nombre con comillas internas; el campo vacío entre comillas se rechaza como «Campo vacío»',
    js: `const t = HE + '\\nOAX,00260151,"Ana ""La Güera"" Ruiz",ana.r@mixteca.edu.mx,Computación,2026-1,ACTIVO\\nOAX,00260152,"",x@mixteca.edu.mx,Computación,2026-1,ACTIVO', v = validateStu(t, 'OAX');
      return R('nombre fila 2: «' + v.rows[0].n + '»; errores: ' + v.E.map(e => 'fila ' + e[0] + ' ' + e[1] + ': ' + e[2]).join('; '),
        v.rows[0].n === 'Ana "La Güera" Ruiz' && v.E.length === 1 && v.E[0][0] === 3 && v.E[0][1] === 'nombre_completo' && v.E[0][2] === 'Campo vacío');` },

  { id: 'PR-08', tarea: T1, tipo: 'Exploratoria', req: 'RNF-06 (900 estudiantes)',
    caso: 'Validar e importar 900 estudiantes y mostrar la lista',
    esperado: 'Se importan los 900 y la lista se muestra en menos de 2 segundos',
    js: `comoCC('OAX'); let t = HE; for (let i = 1; i <= 900; i++) t += '\\nOAX,0027' + String(i).padStart(4, '0') + ',Estudiante ' + i + ',e' + i + '@mixteca.edu.mx,Computación,2026-1,ACTIVO';
      const t0 = performance.now(), v = validateStu(t, 'OAX'); if (!v.E.length) importStu(v.rows); go(0); const ms = Math.round(performance.now() - t0), n = document.querySelectorAll('#app tr.cl').length;
      return R(v.E.length + ' errores; ' + n + ' filas en la lista; ' + ms + ' ms', !v.E.length && n === 908 && ms < 2000);` },

  // ───────────── Tarea 2 · Importar antecedentes ─────────────
  { id: 'PR-09', tarea: T2, tipo: 'Validación', req: 'RF-IMP-04, RF-IMP-05, RF-IMP-07 · CA-03',
    caso: 'Validar antecedentes_oax_con_errores.csv (después de importar estudiantes)',
    esperado: 'Rechazado con 7 errores en las filas 3 a 9; antecedentes 13 → 13',
    js: `importarEstudiantes(); go(1); $('csvA').value = BADA; uVal('A'); const v = validateAnt(BADA, 'OAX');
      return R(v.E.length + ' errores en filas ' + filas(v.E) + '; antecedentes ' + cntA('OAX'), v.E.length === 7 && filas(v.E) === '3, 4, 5, 6, 7, 8, 9' && cntA('OAX') === 13 && /Archivo rechazado con 7 errores/.test(app()));` },

  { id: 'PR-10', tarea: T2, tipo: 'Funcional', req: 'RF-IMP-08, RN-06 · CA-04',
    caso: 'Importar antecedentes_oax_corregido.csv',
    esperado: 'Antecedentes 13 → 17; Mario Gil Reyes queda con «Evaluación incompleta» (falta 2026-1)',
    js: `importarEstudiantes(); go(1); $('csvA').value = OKA; uVal('A'); uImp('A'); const mg = ev(F('00260107'));
      return R('antecedentes ' + cntA('OAX') + '; Mario: ' + (mg.inc ? 'evaluación incompleta' : 'otra'), cntA('OAX') === 17 && mg.inc);` },

  { id: 'PR-11', tarea: T2, tipo: 'Validación', req: 'RF-IMP-05',
    caso: 'Importar antecedentes antes que los estudiantes',
    esperado: 'Rechazado: 4 antecedentes de estudiantes inexistentes',
    js: `comoCC('OAX'); const v = validateAnt(OKA, 'OAX');
      return R(v.E.length + ' errores: «' + (v.E[0] || [,,'—'])[2] + '»', v.E.length === 4 && v.E.every(e => /inexistente/.test(e[2])));` },

  { id: 'PR-12', tarea: T2, tipo: 'Validación', req: 'RF-IMP-06',
    caso: 'Volver a importar los mismos antecedentes',
    esperado: 'Rechazado: los 4 antecedentes ya existen; antecedentes sigue en 17',
    js: `importarAntecedentes(); const v = validateAnt(OKA, 'OAX');
      return R(v.E.length + ' errores: «' + (v.E[0] || [,,'—'])[2] + '»; antecedentes ' + cntA('OAX'), v.E.length === 4 && cntA('OAX') === 17);` },

  { id: 'PR-13', tarea: T2, tipo: 'Exploratoria', req: 'RF-IMP-04',
    caso: 'Valores en el límite: promedio 0 y 10, reprobadas = cursadas',
    esperado: 'Se aceptan (los rangos del SRS son cerrados: 0 a 10 y 0..cursadas)',
    js: `importarEstudiantes(); const t = HA + '\\nOAX,00260105,2025-2,0,6,6\\nOAX,00260108,2025-2,10,6,0', v = validateAnt(t, 'OAX');
      return R(v.E.length ? v.E.length + ' errores: «' + v.E[0][2] + '»' : 'aceptado (2 filas)', v.E.length === 0);` },

  { id: 'PR-14', tarea: T2, tipo: 'Exploratoria', req: 'RN-06 (último periodo concluido)',
    caso: 'Antecedente del periodo en curso (2026-2), que todavía no termina',
    esperado: 'Rechazado: un antecedente académico solo puede ser de un periodo concluido',
    js: `importarEstudiantes(); const v = validateAnt(HA + '\\nOAX,00260105,2026-2,9,6,0', 'OAX');
      return R(v.E.length ? 'rechazado: «' + v.E[0][2] + '»' : 'aceptado (periodo actual: ' + CUR + ')', v.E.length > 0);` },

  // ───────────── Tarea 3 · Asignar tutor ─────────────
  { id: 'PR-15', tarea: T3, tipo: 'Validación', req: 'RF-ASG-03',
    caso: 'Asignar tutor a Ana Cruz López sin motivo (desde la interfaz)',
    esperado: 'Rechazado con «El motivo es obligatorio.»; Ana sigue sin tutor',
    js: `importarEstudiantes(); go(0); pick('00260105'); $('nt').value = 't1'; $('mt').value = ''; u(doAssign(F(sel), $('nt').value, $('mt').value), 'ok');
      return R('mensaje: «' + (document.querySelector('.msg') || {}).innerText + '»; tutor: ' + tn(F('00260105').t), /El motivo es obligatorio/.test(app()) && !F('00260105').t);` },

  { id: 'PR-16', tarea: T3, tipo: 'Validación', req: 'RF-ASG-03',
    caso: 'Motivo escrito solo con espacios',
    esperado: 'Rechazado igual que un motivo vacío',
    js: `importarEstudiantes(); const e = doAssign(F('00260105'), 't1', '    ');
      return R(e || 'aceptado', /motivo es obligatorio/.test(e));` },

  { id: 'PR-17', tarea: T3, tipo: 'Funcional', req: 'RF-ASG-02, RF-ASG-03',
    caso: 'Asignar a Lucía Herrera con motivo',
    esperado: 'Una asignación activa con inicio 2026-11-03, motivo en el historial y en la bitácora; pasa a «Pendiente de programación»',
    js: `importarEstudiantes(); const a = F('00260105'), e = doAssign(a, 't1', 'Asignación inicial tras importación'), h = a.hist[0];
      return R((e || 'guardado') + '; activas: ' + a.hist.filter(x => !x.fin).length + '; inicio ' + h.ini + '; bitácora: «' + LOG[0].mot + '»; pendiente de programación: ' + (pProg(a) ? 'sí' : 'no'),
        !e && a.hist.filter(x => !x.fin).length === 1 && h.ini === T && LOG[0].mot === 'Asignación inicial tras importación' && pProg(a));` },

  { id: 'PR-18', tarea: T3, tipo: 'Funcional', req: 'RF-ASG-02, RF-ASG-03 · CA-05',
    caso: 'Cambiar el tutor de Carla Jiménez (Raúl Mendoza → Lucía Herrera)',
    esperado: 'La asignación anterior se cierra con fecha del día; queda una sola activa',
    js: `comoCC('OAX'); const c = F('00260101'), e = doAssign(c, 't1', 'Reequilibrio de carga');
      return R((e || 'guardado') + '; historial: ' + c.hist.map(h => tn(h.t) + ' ' + h.ini + '→' + (h.fin || 'activo')).join(' | '),
        !e && c.hist.filter(x => !x.fin).length === 1 && c.hist.some(x => x.t === 't2' && x.fin === T));` },

  { id: 'PR-19', tarea: T3, tipo: 'Validación', req: 'RF-ASG-04 · CA-06',
    caso: 'Tras el cambio, el tutor anterior (Raúl) intenta abrir el expediente de Carla',
    esperado: 'Carla no aparece en su lista y el expediente muestra «Sin acceso»',
    js: `comoCC('OAX'); doAssign(F('00260101'), 't1', 'Reequilibrio de carga'); comoTutor('t2'); const enLista = vis().some(x => x.m === '00260101'); pick('00260101');
      return R('en su lista: ' + (enLista ? 'sí' : 'no') + '; expediente: ' + (/Sin acceso/.test(app()) ? '«Sin acceso»' : 'visible'), !enLista && /Sin acceso/.test(app()));` },

  { id: 'PR-20', tarea: T3, tipo: 'Validación', req: 'RF-ASG-03 (permisos)',
    caso: 'Un tutor intenta asignar tutor',
    esperado: 'Rechazado: solo la coordinación de la sede asigna',
    js: `comoTutor('t1'); const e = doAssign(F('00260103'), 't2', 'prueba');
      return R(e || 'aceptado', /Solo la coordinación/.test(e));` },

  { id: 'PR-21', tarea: T3, tipo: 'Exploratoria', req: 'RF-ASG-03, SRS §7 (alcance por sede)',
    caso: 'Asignar a un estudiante de OAX un tutor de PUE (Marina Solís), llamando directamente a la función',
    esperado: 'Rechazado: el tutor debe ser de la misma sede (la interfaz solo ofrece tutores de OAX, pero la regla también debe estar en la lógica)',
    js: `importarEstudiantes(); const e = doAssign(F('00260105'), 't3', 'prueba de otra sede');
      return R(e ? 'rechazado: «' + e + '»' : 'aceptado: tutor ' + tn(F('00260105').t) + ' (' + TUT.t3[1] + ')', !!e);` },

  // ───────────── Tarea 4 · Registrar sesión y acuerdo ─────────────
  { id: 'PR-22', tarea: T4, tipo: 'Validación', req: 'RF-SES-03, RN-05 · CA-11',
    caso: 'Cancelada por el estudiante con aviso posterior al inicio (desde la interfaz)',
    esperado: 'Rechazada; el mensaje indica registrar «no asistió»; no se agrega la sesión',
    js: `comoTutor('t1'); pick('00260103'); const n = F('00260103').s.length;
      $('sf').value = '2026-11-03'; $('sh').value = '10:00'; $('sr').value = 'cancelada por el estudiante'; $('st').value = 'Seguimiento'; $('so').value = 'Avisó tarde'; $('af').value = '2026-11-03'; $('ah').value = '10:30'; uSes();
      return R('«' + (document.querySelector('.msg') || {}).innerText + '»; sesiones ' + n + ' → ' + F('00260103').s.length, /no asistió/.test(app()) && F('00260103').s.length === n);` },

  { id: 'PR-23', tarea: T4, tipo: 'Funcional', req: 'RF-SES-03',
    caso: 'Cancelada por el estudiante con aviso anterior al inicio',
    esperado: 'Se guarda con la fecha y hora del aviso',
    js: `comoTutor('t1'); const d = F('00260103'), e = doSes(d, { f: '2026-11-03', h: '10:00', r: 'cancelada por el estudiante', m: 'Presencial', tm: 'Seguimiento', o: 'Avisó con tiempo', af: '2026-11-02', ah: '18:00' });
      return R((e || 'guardada') + '; aviso ' + (d.s[d.s.length - 1] || {}).av, !e && d.s.some(x => x.av === '2026-11-02T18:00'));` },

  { id: 'PR-24', tarea: T4, tipo: 'Validación', req: 'RF-SES-04',
    caso: 'Registrar «asistió» en una sesión futura (10 nov)',
    esperado: 'Rechazado: no se registra asistencia de una sesión futura',
    js: `comoTutor('t1'); const e = doSes(F('00260103'), { f: '2026-11-10', h: '10:00', r: 'asistió', m: 'Presencial', tm: 'x', o: '', af: '', ah: '' });
      return R(e || 'aceptado', /sesión futura/.test(e));` },

  { id: 'PR-25', tarea: T4, tipo: 'Validación', req: 'RF-SES-04',
    caso: 'Registrar como «programada» una sesión pasada (1 nov)',
    esperado: 'Rechazado: una sesión pasada no puede quedar como programada',
    js: `comoTutor('t1'); const e = doSes(F('00260103'), { f: '2026-11-01', h: '10:00', r: 'programada', m: 'Presencial', tm: 'x', o: '', af: '', ah: '' });
      return R(e || 'aceptado', /no puede quedar como programada/.test(e));` },

  { id: 'PR-26', tarea: T4, tipo: 'Funcional', req: 'RF-SES-01',
    caso: 'Sesión válida de Ana con su nueva tutora (asistió, presencial)',
    esperado: 'Se guarda con la tutora como autora; asistencia del periodo 1 de 1',
    js: `importarEstudiantes(); doAssign(F('00260105'), 't1', 'Asignación inicial'); comoTutor('t1'); const a = F('00260105'),
      e = doSes(a, { f: '2026-11-03', h: '10:00', r: 'asistió', m: 'Presencial', tm: 'Primera sesión', o: 'Plan de estudio', af: '', ah: '' });
      return R((e || 'guardada') + '; autor ' + tn(a.s[0] && a.s[0].a) + '; asistencia: ' + ind(a).as, !e && a.s[0].a === 't1' && ind(a).as === '1 de 1 sesiones');` },

  { id: 'PR-27', tarea: T4, tipo: 'Validación', req: 'RF-ACU-01',
    caso: 'Registrar un acuerdo sin fecha límite',
    esperado: 'Rechazado: la fecha límite es obligatoria',
    js: `comoTutor('t1'); const e = doAcu(F('00260103'), 'Entregar plan de estudio', '');
      return R(e || 'aceptado', /fecha límite/.test(e) && F('00260103').a.length === 0);` },

  { id: 'PR-28', tarea: T4, tipo: 'Funcional', req: 'RF-ACU-01, RF-ACU-04, RF-SES-05',
    caso: 'Registrar un acuerdo con fecha límite y fijar la próxima fecha de seguimiento',
    esperado: 'El acuerdo queda «Pendiente»; con fecha de seguimiento futura deja de estar pendiente de programación',
    js: `importarEstudiantes(); doAssign(F('00260105'), 't1', 'Asignación inicial'); comoTutor('t1'); const a = F('00260105');
      const e1 = doAcu(a, 'Entregar plan de estudio semanal', '2026-11-17'), e2 = doF(a, '2026-11-17');
      return R((e1 || 'acuerdo guardado') + ', ' + (e2 || 'seguimiento guardado') + '; acuerdo cumplido: ' + (a.a[0].done ? 'sí' : 'no') + '; pendiente de programación: ' + (pProg(a) ? 'sí' : 'no'),
        !e1 && !e2 && !a.a[0].done && a.a[0].lim > T && !pProg(a));` },

  { id: 'PR-29', tarea: T4, tipo: 'Funcional', req: 'RF-SES-05 · CA-12',
    caso: 'Héctor López Medina con fecha de seguimiento vencida',
    esperado: 'Vuelve a «Pendiente de programación»',
    js: `const h = F('00260104');
      return R((pProg(h) ? 'Pendiente de programación' : 'no pendiente') + '; fecha ' + h.f, pProg(h) && h.f < T);` },

  { id: 'PR-30', tarea: T4, tipo: 'Validación', req: 'RF-SES-01 (permisos)',
    caso: 'Lucía Herrera intenta registrar una sesión de Carla (tutor activo: Raúl)',
    esperado: 'Rechazado: solo el tutor activo registra sesiones',
    js: `comoTutor('t1'); const e = doSes(F('00260101'), { f: '2026-11-03', h: '09:00', r: 'asistió', m: 'Presencial', tm: 'x', o: '', af: '', ah: '' });
      return R(e || 'aceptado', /Solo el tutor activo/.test(e));` },

  // P-03 · decisión de la clienta (opción B): la fecha límite de un acuerdo nuevo es hoy o posterior.
  // Caso asociado: PR-31, con tres fechas (ayer, hoy y futura). Fecha vigente del sistema: 3 nov 2026.
  { id: 'PR-31a', tarea: T4, tipo: 'Validación', req: 'RF-ACU-01 (SRS v1.4) · CA-16 · P-03',
    caso: 'Acuerdo con fecha límite de AYER (2 nov 2026), desde la interfaz',
    esperado: 'Rechazado: «La fecha límite debe ser hoy (2026-11-03) o posterior»; no se agrega y la situación del estudiante no cambia',
    js: `comoTutor('t1'); pick('00260103'); const d = F('00260103'), n = d.a.length, antes = ev(d).att;
      $('ax').value = 'Entregar plan de estudio'; $('al').value = '2026-11-02'; u(doAcu(F(sel), $('ax').value, $('al').value), 'Acuerdo registrado.');
      const m = (document.querySelector('.msg') || {}).innerText || '';
      return R('«' + m + '»; acuerdos ' + n + ' → ' + d.a.length + '; requiere atención: ' + (antes ? 'sí' : 'no') + ' → ' + (ev(d).att ? 'sí' : 'no'),
        /debe ser hoy \\(2026-11-03\\) o posterior/.test(m) && d.a.length === n && ev(d).att === antes);` },

  { id: 'PR-31b', tarea: T4, tipo: 'Validación', req: 'RF-ACU-01 (SRS v1.4) · CA-16 · P-03',
    caso: 'Acuerdo con fecha límite de HOY (3 nov 2026), desde la interfaz',
    esperado: 'Registrado como «Pendiente» (no «Vencido»): hoy todavía está vigente',
    js: `comoTutor('t1'); pick('00260103'); const d = F('00260103'), n = d.a.length;
      $('ax').value = 'Entregar plan de estudio'; $('al').value = '2026-11-03'; u(doAcu(F(sel), $('ax').value, $('al').value), 'Acuerdo registrado.');
      const m = (document.querySelector('.msg') || {}).innerText || '', a = d.a[d.a.length - 1], fila = [...document.querySelectorAll('#app tr')].find(t => t.innerText.includes('Entregar plan de estudio'));
      return R('«' + m + '»; acuerdos ' + n + ' → ' + d.a.length + '; límite ' + (a && a.lim) + '; estado en pantalla: ' + (fila && /Vencido/.test(fila.innerText) ? 'Vencido' : fila && /Pendiente/.test(fila.innerText) ? 'Pendiente' : '—'),
        /Acuerdo registrado/.test(m) && d.a.length === n + 1 && a.lim === '2026-11-03' && fila && /Pendiente/.test(fila.innerText));` },

  { id: 'PR-31c', tarea: T4, tipo: 'Validación', req: 'RF-ACU-01 (SRS v1.4) · CA-16 · P-03',
    caso: 'Acuerdo con fecha límite FUTURA (17 nov 2026), desde la interfaz',
    esperado: 'Registrado como «Pendiente»',
    js: `comoTutor('t1'); pick('00260103'); const d = F('00260103'), n = d.a.length;
      $('ax').value = 'Entregar plan de estudio'; $('al').value = '2026-11-17'; u(doAcu(F(sel), $('ax').value, $('al').value), 'Acuerdo registrado.');
      const m = (document.querySelector('.msg') || {}).innerText || '', a = d.a[d.a.length - 1];
      return R('«' + m + '»; acuerdos ' + n + ' → ' + d.a.length + '; límite ' + (a && a.lim) + '; estado: ' + (a && !a.done && a.lim >= T ? 'Pendiente' : '—'),
        /Acuerdo registrado/.test(m) && d.a.length === n + 1 && a.lim === '2026-11-17' && !a.done);` },

  { id: 'PR-41', tarea: T4, tipo: 'Validación', req: 'RF-ACU-04, RN-04 · P-03',
    caso: 'Acuerdos ya registrados que vencieron (Mario Gil Reyes, límite 15 oct 2026) tras aplicar la regla de P-03',
    esperado: 'El acuerdo vencido se conserva en el historial como «Vencido» y sigue contando para RN-04; un acuerdo nuevo con fecha pasada se rechaza sin tocarlo',
    js: `comoTutor('t2'); pick('00260107'); const m = F('00260107'), n = m.a.length, e = doAcu(m, 'Acuerdo retroactivo', '2026-10-01'); pick('00260107');
      const fila = [...document.querySelectorAll('#app tr')].find(t => t.innerText.includes('Asistir a asesoría de cálculo')), r = ev(m).r.find(x => /vencido/.test(x));
      return R('nuevo con fecha pasada: ' + (e ? 'rechazado' : 'registrado') + '; acuerdos ' + n + ' → ' + m.a.length + '; «Asistir a asesoría de cálculo» (2026-10-15): ' + (fila ? (/Vencido/.test(fila.innerText) ? 'Vencido, en el historial' : 'otro estado') : 'no está') + '; motivo de atención: ' + (r || 'ninguno'),
        !!e && m.a.length === n && fila && /Vencido/.test(fila.innerText) && !!r);` },

  // ───────────── Tarea 5 · Consultar el expediente ─────────────
  { id: 'PR-32', tarea: T5, tipo: 'Funcional', req: 'RN-06, IND-01 · CA-10',
    caso: 'Expediente de Diego Morales (sin antecedente 2026-1)',
    esperado: '«Evaluación incompleta»; la evolución compara 2025-1 → 2025-2 (+0.6) y la nota aclara que no significa «sin problemas»',
    js: `comoTutor('t1'); pick('00260103'); const t = app();
      return R((/Evaluación incompleta/.test(t) ? 'Evaluación incompleta' : '—') + '; ' + ind(F('00260103')).prom + '; nota: ' + (/no significa «sin problemas»/.test(t) ? 'sí' : 'no'),
        /Evaluación incompleta/.test(t) && ind(F('00260103')).prom === '2025-1 → 2025-2: +0.6' && /no significa «sin problemas»/.test(t));` },

  { id: 'PR-33', tarea: T5, tipo: 'Funcional', req: 'RN-07 · CA-09',
    caso: 'Expediente de Gabriela Ramos (ingresó en 2026-2)',
    esperado: '«Evaluación académica aún no aplicable», distinto de incompleta',
    js: `comoTutor('t1'); pick('00260102'); const g = ev(F('00260102'));
      return R((g.na ? 'aún no aplicable' : g.inc ? 'incompleta' : 'evaluada') + '; en pantalla: ' + (/aún no aplicable/.test(app()) ? 'sí' : 'no'), g.na && !g.inc && /aún no aplicable/.test(app()));` },

  { id: 'PR-34', tarea: T5, tipo: 'Funcional', req: 'RN-06 · CA-15',
    caso: 'Expediente de Paula Ortega (ingreso 2026-1, sin antecedente 2026-1)',
    esperado: '«Evaluación incompleta» (no «aún no aplicable»)',
    js: `const p = ev(F('00260106'));
      return R(p.inc ? 'Evaluación incompleta' : p.na ? 'aún no aplicable' : 'evaluada', p.inc && !p.na);` },

  { id: 'PR-35', tarea: T5, tipo: 'Funcional', req: 'RN-08',
    caso: 'Gabriela («aún no aplicable») acumula 2 «no asistió» en el periodo actual',
    esperado: 'Pasa a «Requiere atención»: las reglas de inasistencia sí aplican',
    js: `comoTutor('t1'); const g = F('00260102');
      doSes(g, { f: '2026-10-01', h: '10:00', r: 'no asistió', m: 'Presencial', tm: 'x', o: '', af: '', ah: '' }); doSes(g, { f: '2026-10-15', h: '10:00', r: 'no asistió', m: 'Presencial', tm: 'x', o: '', af: '', ah: '' });
      const e = ev(g); return R((e.att ? 'Requiere atención' : 'sin atención') + ': ' + e.r.join('; '), e.att && e.na);` },

  { id: 'PR-36', tarea: T5, tipo: 'Funcional', req: 'RF-ACU-03',
    caso: 'Carla (estudiante) aporta información a su acuerdo',
    esperado: 'El aporte queda guardado y el estado del acuerdo no cambia',
    js: `comoEst('00260101'); const c = F('00260101'), antes = c.a[0].done, e = doAp(c, 0, 'Ya tengo el horario del nuevo periodo');
      return R((e || 'aporte guardado') + '; aportes: ' + c.a[0].ap.length + '; estado ' + (antes ? 'cumplido' : 'pendiente') + ' → ' + (c.a[0].done ? 'cumplido' : 'pendiente'), !e && c.a[0].ap.length === 1 && c.a[0].done === antes);` },

  { id: 'PR-37', tarea: T5, tipo: 'Validación', req: 'SRS §7 (permisos del estudiante)',
    caso: 'Carla (estudiante) intenta ver el expediente de Diego',
    esperado: 'Solo ve el suyo; el de Diego muestra «Sin acceso»',
    js: `comoEst('00260101'); const n = vis().length, x = exp('00260103');
      return R('expedientes visibles: ' + n + '; Diego: ' + (/Sin acceso/.test(x) ? '«Sin acceso»' : 'visible'), n === 1 && /Sin acceso/.test(x));` },

  // ───────────── Recorrido completo del proceso principal ─────────────
  { id: 'PR-40', tarea: 'Recorrido', tipo: 'Funcional', req: 'Proceso principal T1 a T5 · CA-01 a CA-05, CA-11, CA-12',
    caso: 'Recorrido completo de Ana Cruz López en una sola sesión y solo desde la interfaz: T1 importar estudiantes → T2 antecedentes → T3 asignar a Lucía Herrera → T4 sesión, acuerdo y seguimiento → T5 expediente de Ana',
    esperado: 'Cada paso termina bien y el expediente de Ana muestra la sesión, el acuerdo «Pendiente» y la próxima fecha de seguimiento de la T4, con Lucía Herrera como tutora y sin «Pendiente de asignación» ni «Pendiente de programación»',
    js: `${RECORRIDO_ANA}
      const pasos = Object.entries(r).map(([k, v]) => k + ': ' + (v ? 'sí' : 'no')).join('; ');
      return R(pasos, Object.values(r).every(Boolean));` },

  // ───────────── Transversal ─────────────
  { id: 'PR-38', tarea: 'Transversal', tipo: 'Exploratoria', req: 'RF-AUD-03, RNF-08',
    caso: 'Hora registrada en la bitácora al asignar un tutor',
    esperado: 'La fecha y hora salen de la fecha vigente del sistema (3 nov 2026, 12:00), así que no puede ser posterior a «ahora»',
    js: `importarEstudiantes(); doAssign(F('00260105'), 't1', 'prueba'); const t = LOG[0].t;
      return R('bitácora: ' + t + '; «ahora» del sistema: ' + NOW.replace('T', ' '), t <= NOW.replace('T', ' '));` },

  // ───────────── Aceptación final: requisitos del SRS v1.4 que no tenían una prueba directa ─────────────
  { id: 'PR-42', tarea: T4, tipo: 'Funcional', req: 'RF-ACU-02, RF-AUD-03',
    caso: 'Confirmar el cumplimiento del acuerdo vencido de Mario Gil Reyes (tutor activo: Raúl Mendoza)',
    esperado: 'Lucía (no es la tutora activa) es rechazada; sin evidencia se rechaza; con evidencia queda «Cumplido» con la fecha del día y la bitácora registra Vencido → Cumplido',
    js: `const m = F('00260107');
      comoTutor('t1'); const e1 = doCum(m, 0, 'Constancia');
      comoTutor('t2'); const e2 = doCum(m, 0, '   '); const e3 = doCum(m, 0, 'Constancia de asesoría de cálculo');
      return R('Lucía: ' + (e1 || 'aceptado') + ' · sin evidencia: ' + (e2 || 'aceptado') + ' · con evidencia: ' + (e3 || 'cumplido el ' + m.a[0].on) + '; bitácora: ' + LOG[0].antes + ' → ' + LOG[0].desp,
        !!e1 && !!e2 && !e3 && m.a[0].done && m.a[0].on === T && LOG[0].antes === 'Vencido' && LOG[0].desp === 'Cumplido ' + T);` },

  { id: 'PR-43', tarea: 'Transversal', tipo: 'Funcional', req: 'RF-AUD-01, RF-AUD-03',
    caso: 'El tutor activo (Raúl Mendoza) corrige su propia sesión de Carla; otra tutora lo intenta',
    esperado: 'Raúl corrige sin justificación (corrección propia) y la bitácora guarda autor original, valor anterior y valor nuevo; Lucía es rechazada',
    js: `const c = F('00260101');
      comoTutor('t2'); const e = doCorr(c, 0, 'Buen avance; se acordó un horario fijo', ''); const l = LOG[0];
      comoTutor('t1'); const e2 = doCorr(c, 0, 'Otro texto', '');
      return R('Raúl: ' + (e || 'corrección guardada') + '; bitácora: autor original ' + l.orig + ', «' + l.antes + '» → «' + l.desp + '», motivo «' + l.mot + '» · Lucía: ' + (e2 || 'aceptado'),
        !e && l.orig === 'Raúl Mendoza' && l.antes === 'Buen avance' && l.mot === 'Corrección propia del tutor' && !!e2 && c.s[0].o === 'Buen avance; se acordó un horario fijo');` },

  { id: 'PR-44', tarea: T5, tipo: 'Funcional', req: 'RF-ATN-01, RN-01, RN-02',
    caso: 'Expediente de Sofía Cruz Pérez (2026-1: promedio 6.4, 3 reprobadas de 6)',
    esperado: '«Requiere atención» con dos motivos que muestran el periodo y el dato: promedio menor a 7 y 2 o más reprobadas',
    js: `comoCC('OAX'); const x = exp('00260120'), r = ev(F('00260120')).r;
      return R('motivos: ' + r.join('; ') + '; etiqueta «Requiere atención»: ' + (/Requiere atención/.test(x) ? 'sí' : 'no'),
        r.length === 2 && /^Promedio 6.4 en 2026-1/.test(r[0]) && /^3 materias reprobadas de 6 cursadas en 2026-1/.test(r[1]) && /Requiere atención/.test(x));` },

  { id: 'PR-45', tarea: T4, tipo: 'Funcional', req: 'RN-03, RN-05',
    caso: 'Inasistencias del periodo actual: Diego (1 «no asistió» y 1 «cancelada por el tutor») y Paula (2 «no asistió»)',
    esperado: 'La cancelación del tutor no cuenta como inasistencia: Diego no tiene motivo de inasistencia; Paula sí («2 inasistencias a tutoría en 2026-2»)',
    js: `comoTutor('t1'); const d = F('00260103');
      const e1 = doSes(d, { f: '2026-10-01', h: '10:00', r: 'no asistió', m: 'Presencial', tm: 'Seguimiento', o: '', af: '', ah: '' });
      const e2 = doSes(d, { f: '2026-10-15', h: '10:00', r: 'cancelada por el tutor', m: 'Presencial', tm: 'Seguimiento', o: 'Junta académica', af: '2026-10-14', ah: '09:00' });
      const rd = ev(d).r, rp = ev(F('00260106')).r, inas = rd.some(x => /inasistencias/.test(x));
      return R('Diego: ' + (inas ? 'con' : 'sin') + ' motivo de inasistencia (' + d.s.length + ' sesiones registradas) · Paula: ' + rp.join('; '),
        !e1 && !e2 && !inas && rp.some(x => /^2 inasistencias a tutoría en 2026-2/.test(x)));` },

  { id: 'PR-46', tarea: T5, tipo: 'Funcional', req: 'RF-ATN-02, SRS §7 (permisos del estudiante)',
    caso: 'Sofía (estudiante) consulta su expediente',
    esperado: 'Ve sus motivos en lenguaje claro y respetuoso («Para apoyarte mejor, conviene platicar con tu tutor sobre…») y no ve acciones de tutor o de coordinación',
    js: `comoEst('00260120'); const x = app();
      const claro = /Para apoyarte mejor, conviene platicar con tu tutor sobre: promedio 6.4 en 2026-1/.test(x) && /conviene platicar con tu tutor sobre: 3 materias reprobadas/.test(x);
      const acciones = /Registrar sesión|Corregir|Cambiar tutor|Historial de asignaciones/.test(x);
      return R('motivos en lenguaje claro: ' + (claro ? 'sí' : 'no') + '; acciones de tutor o coordinación visibles: ' + (acciones ? 'sí' : 'no'), claro && !acciones);` },

  { id: 'PR-47', tarea: 'Reportes', tipo: 'Funcional', req: 'RF-REP-01, RNF-04',
    caso: 'Filtros de reportes: coordinación OAX filtra por tutora (Lucía Herrera) y coordinación nacional filtra por campus (PUE)',
    esperado: 'Con el filtro de tutora solo aparecen sus estudiantes; con el filtro de campus el resumen nacional solo muestra PUE, sin nombres ni matrículas',
    js: `comoCC('OAX'); go(2); rt = 't1'; render(); const x = app();
      const soloLucia = /Sofía Cruz Pérez/.test(x) && !/Mario Gil Reyes|Paula Ortega Ruiz|Héctor López Medina|Carla Jiménez Ríos/.test(x);
      $('role').value = 'cn'; setRole(); rc = 'PUE'; render();
      const camp = [...document.querySelectorAll('#app table tr')].map(r => r.cells[0].innerText.trim()).filter(t => t !== 'Campus');
      const ids = /\\d{8}|Andrea Núñez|Jorge Castillo|Valeria Soto/.test(app());
      return R('OAX con filtro Lucía Herrera: ' + (soloLucia ? 'solo sus estudiantes' : 'aparecen estudiantes de otro tutor') + ' · nacional con filtro PUE, filas: ' + camp.join(', ') + '; nombres o matrículas: ' + (ids ? 'sí' : 'no'),
        soloLucia && camp.length && camp.every(t => t === 'PUE' || t === 'Total') && !ids);` },

  { id: 'PR-48', tarea: 'Reportes', tipo: 'Funcional', req: 'RF-REP-02',
    caso: 'Reporte de campus OAX: cambiar el periodo de actividad de 2026-2 a 2025-2',
    esperado: 'La «Situación actual» no cambia; la «Actividad del periodo» sí (5 sesiones en 2026-2; 0 en 2025-2)',
    js: `comoCC('OAX'); go(2);
      const cards = () => [...document.querySelectorAll('#app .card')].map(c => c.innerText);
      const sit = () => cards().find(t => /^Situación actual/.test(t)), ses = () => +(cards().find(t => /^Actividad del periodo/.test(t)).match(/(\\d+)\\s*Sesiones ocurridas/) || [])[1];
      const s1 = sit(), a1 = ses(); rp = '2025-2'; render(); const s2 = sit(), a2 = ses();
      return R('situación actual igual: ' + (s1 === s2 ? 'sí' : 'no') + '; sesiones ocurridas 2026-2: ' + a1 + ', 2025-2: ' + a2, s1 === s2 && a1 === 5 && a2 === 0);` },
];
