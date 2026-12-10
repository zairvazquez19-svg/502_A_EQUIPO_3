import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

// Entrega final: correcciones con bitácora, cumplimiento, aportes, bitácora y reportes en la API.
describe('Entrega final: funciones que antes solo existían en el v3', () => {
  let app: INestApplication;
  const tokens: Record<string, string> = {};
  const tk = async (u: string) => (tokens[u] ??= await entrar(app, `${u}@mixteca.edu.mx`));
  const pedir = async (u: string, metodo: 'get' | 'post' | 'put', ruta: string, cuerpo?: object) => {
    const r = request(app.getHttpServer())[metodo](ruta).set('Authorization', 'Bearer ' + (await tk(u)));
    return cuerpo ? r.send(cuerpo) : r;
  };
  const exp = async (u: string, m: string) => (await pedir(u, 'get', `/estudiantes/OAX/${m}`)).body;
  const bitacora = async () => (await pool.query('SELECT * FROM bitacora ORDER BY id DESC LIMIT 1')).rows[0];

  beforeAll(async () => { app = await crearApp(); });
  beforeEach(async () => { await prepararBD(); for (const k of Object.keys(tokens)) delete tokens[k]; });
  afterAll(async () => { await app.close(); await pool.end(); });

  it('PF-01 RF-AUD-01: el tutor activo corrige sus propias observaciones; otro tutor no', async () => {
    const id = (await exp('raul.mendoza', '00260101')).sesiones[0].id;
    const lucia = await pedir('lucia.herrera', 'put', `/estudiantes/OAX/00260101/sesiones/${id}/observaciones`, { observaciones: 'x' });
    const r = await pedir('raul.mendoza', 'put', `/estudiantes/OAX/00260101/sesiones/${id}/observaciones`, { observaciones: 'Buen avance; trae plan semanal' });
    expect(lucia.status).toBe(404);
    expect(r.status).toBe(200);
    const s = (await exp('raul.mendoza', '00260101')).sesiones[0], b = await bitacora();
    expect([s.observaciones, s.correccion]).toEqual(['Buen avance; trae plan semanal', 'Corrección propia del tutor']);
    expect([b.autor_original, b.antes, b.despues]).toEqual(['Raúl Mendoza', 'Buen avance', 'Buen avance; trae plan semanal']);
    registrarObservado('PF-01', `Lucía (no es su tutora): ${lucia.status} «${lucia.body.mensaje}» · Raúl: ${r.status}; observaciones «${s.observaciones}»; bitácora: autor original ${b.autor_original}, antes «${b.antes}», después «${b.despues}»`);
  });

  it('PF-02 RF-AUD-02/03: la coordinación corrige registros de un tutor anterior solo con justificación; no los del tutor actual (CA-08)', async () => {
    await pedir('coord.oax', 'post', '/estudiantes/OAX/00260101/asignacion', { tutorId: (await pedir('coord.oax', 'get', '/tutores')).body.find((t: any) => t.nombre === 'Lucía Herrera').id, motivo: 'Reequilibrio de carga del tutor' });
    await pedir('lucia.herrera', 'post', '/estudiantes/OAX/00260101/sesiones', { fecha: '2026-10-30', hora: '10:00', resultado: 'asistió', modalidad: 'Presencial', tema: 'Primera sesión con nueva tutora', observaciones: '' });
    const [vieja, nueva] = (await exp('coord.oax', '00260101')).sesiones;
    const ruta = (i: number) => `/estudiantes/OAX/00260101/sesiones/${i}/observaciones`;
    const sinJ = await pedir('coord.oax', 'put', ruta(vieja.id), { observaciones: 'Buen avance (corregido)' });
    const conJ = await pedir('coord.oax', 'put', ruta(vieja.id), { observaciones: 'Buen avance (corregido)', justificacion: 'Dato capturado incompleto' });
    const b = await bitacora();
    const actual = await pedir('coord.oax', 'put', ruta(nueva.id), { observaciones: 'cambio', justificacion: 'intento' });
    const pue = await pedir('coord.pue', 'put', ruta(vieja.id), { observaciones: 'otra', justificacion: 'x' });
    expect([sinJ.status, conJ.status, actual.status, pue.status]).toEqual([422, 200, 403, 404]);
    expect(sinJ.body.mensaje).toBe('La justificación es obligatoria para corregir registros de tutores anteriores.');
    expect([b.responsable, b.autor_original, b.antes, b.despues, b.motivo]).toEqual(['Coordinación OAX', 'Raúl Mendoza', 'Buen avance', 'Buen avance (corregido)', 'Dato capturado incompleto']);
    registrarObservado('PF-02', `sin justificación: ${sinJ.status} «${sinJ.body.mensaje}» · con justificación: ${conJ.status}; bitácora: responsable ${b.responsable}, autor original ${b.autor_original}, antes «${b.antes}», después «${b.despues}», motivo «${b.motivo}» · registro de la tutora actual: ${actual.status} «${actual.body.mensaje}» · Coordinación PUE: ${pue.status} «${pue.body.mensaje}»`);
  });

  it('PF-03 RF-ACU-02: solo el tutor activo confirma el cumplimiento, con evidencia', async () => {
    const a = (await exp('raul.mendoza', '00260107')).acuerdos.find((x: any) => x.estado === 'Vencido');
    const ruta = `/estudiantes/OAX/00260107/acuerdos/${a.id}/cumplimiento`;
    const coord = await pedir('coord.oax', 'post', ruta, { evidencia: 'x' });
    const sinEv = await pedir('raul.mendoza', 'post', ruta, { evidencia: ' ' });
    const ok = await pedir('raul.mendoza', 'post', ruta, { evidencia: 'Constancia de asesoría' });
    const otra = await pedir('raul.mendoza', 'post', ruta, { evidencia: 'otra vez' });
    const despues = (await exp('raul.mendoza', '00260107')).acuerdos.find((x: any) => x.id === a.id), b = await bitacora();
    expect([coord.status, sinEv.status, ok.status, otra.status]).toEqual([403, 422, 200, 422]);
    expect([despues.estado, despues.cumplidoEn, despues.evidencia]).toEqual(['Cumplido', '2026-11-03', 'Constancia de asesoría']);
    expect([b.antes, b.despues]).toEqual(['Vencido', 'Cumplido 2026-11-03']);
    registrarObservado('PF-03', `coordinación: ${coord.status} «${coord.body.mensaje}» · sin evidencia: ${sinEv.status} «${sinEv.body.mensaje}» · Raúl con evidencia: ${ok.status}; estado ${despues.estado} ${despues.cumplidoEn} · segunda vez: ${otra.status} «${otra.body.mensaje}» · bitácora: ${b.antes} → ${b.despues}`);
  });

  it('PF-04 RF-ACU-03: el estudiante aporta a su acuerdo sin cambiar el estado; nadie más aporta', async () => {
    const a = (await exp('carla.jimenez', '00260101')).acuerdos[0];
    const ruta = `/estudiantes/OAX/00260101/acuerdos/${a.id}/aportes`;
    const tutor = await pedir('raul.mendoza', 'post', ruta, { texto: 'x' });
    const vacio = await pedir('carla.jimenez', 'post', ruta, { texto: '' });
    const ok = await pedir('carla.jimenez', 'post', ruta, { texto: 'Adjunto mi horario actualizado' });
    const ajeno = await pedir('carla.jimenez', 'post', '/estudiantes/OAX/00260103/acuerdos/1/aportes', { texto: 'x' });
    const despues = (await exp('carla.jimenez', '00260101')).acuerdos[0];
    expect([tutor.status, vacio.status, ok.status, ajeno.status]).toEqual([403, 422, 201, 404]);
    expect(despues.estado).toBe(a.estado);
    expect(despues.aportes).toEqual([{ texto: 'Adjunto mi horario actualizado', registradoEn: '2026-11-03' }]);
    registrarObservado('PF-04', `tutor: ${tutor.status} «${tutor.body.mensaje}» · vacío: ${vacio.status} · Carla: ${ok.status}; aportes ${despues.aportes.length}; estado ${a.estado} → ${despues.estado} · acuerdo de otro estudiante: ${ajeno.status} «${ajeno.body.mensaje}»`);
  });

  it('PF-05 Bitácora: la coordinación la consulta según su alcance; tutor y estudiante no', async () => {
    await pedir('coord.oax', 'post', '/estudiantes/OAX/00260105/asignacion', {});
    const oax = await pedir('coord.oax', 'get', '/bitacora'), pue = await pedir('coord.pue', 'get', '/bitacora');
    await pedir('raul.mendoza', 'put', '/estudiantes/OAX/00260101/seguimiento', { fecha: '2026-11-21' });
    const oax2 = await pedir('coord.oax', 'get', '/bitacora'), pue2 = await pedir('coord.pue', 'get', '/bitacora'), nac = await pedir('coord.nacional', 'get', '/bitacora');
    const tut = await pedir('lucia.herrera', 'get', '/bitacora'), est = await pedir('carla.jimenez', 'get', '/bitacora');
    expect([oax.status, tut.status, est.status]).toEqual([200, 403, 403]);
    expect(oax2.body.length).toBe(oax.body.length + 1);
    expect(pue2.body.length).toBe(pue.body.length);
    expect(nac.body[0].accion).toBe('Fecha de seguimiento de Carla Jiménez Ríos');
    registrarObservado('PF-05', `OAX: ${oax.body.length} → ${oax2.body.length} entradas (ve el cambio de su sede); PUE: ${pue.body.length} → ${pue2.body.length} (no lo ve); nacional, última: «${nac.body[0].accion}» · tutor: ${tut.status} · estudiante: ${est.status}`);
  });

  it('PF-06 RF-REP-01/02: reporte de campus con filtros de tutor y periodo, según permisos', async () => {
    const r = (await pedir('coord.oax', 'get', '/reportes/campus')).body;
    const lucia = (await pedir('coord.oax', 'get', '/tutores')).body.find((t: any) => t.nombre === 'Lucía Herrera').id;
    const rl = (await pedir('coord.oax', 'get', `/reportes/campus?tutor=${lucia}`)).body;
    const r25 = (await pedir('coord.oax', 'get', '/reportes/campus?periodo=2025-2')).body;
    const tut = await pedir('lucia.herrera', 'get', '/reportes/campus'), nac = await pedir('coord.nacional', 'get', '/reportes/campus');
    expect(r.situacion).toEqual({ activos: 7, conTutor: 7, sinTutor: 0, requierenAtencion: 3, evaluacionIncompleta: 3, aunNoAplicable: 1, pendientesProgramacion: 1 });
    expect(r.listas.requierenAtencion.map((x: any) => x.nombre).sort()).toEqual(['Mario Gil Reyes', 'Paula Ortega Ruiz', 'Sofía Cruz Pérez']);
    expect(r.actividad).toEqual({ sesiones: 5, asistio: 3, noAsistio: 2, canceladas: 0, acuerdosVencidos: 2, cumplidos: 1 });
    expect(rl.listas.requierenAtencion.every((x: any) => x.tutor === 'Lucía Herrera')).toBe(true);
    expect(r.situacion).toEqual(r25.situacion);
    expect(r25.actividad.sesiones).toBe(0);
    expect([tut.status, nac.status]).toEqual([403, 403]);
    registrarObservado('PF-06', `OAX ${r.periodo}: activos ${r.situacion.activos}, requieren atención ${r.situacion.requierenAtencion} (${r.listas.requierenAtencion.map((x: any) => x.nombre).join(', ')}); actividad: ${r.actividad.sesiones} sesiones, ${r.actividad.noAsistio} no asistió, ${r.actividad.cumplidos} de ${r.actividad.acuerdosVencidos} acuerdos vencidos cumplidos · filtro Lucía: ${rl.listas.requierenAtencion.map((x: any) => x.nombre).join(', ')} · periodo 2025-2: situación actual igual, ${r25.actividad.sesiones} sesiones · tutor: ${tut.status} · nacional: ${nac.status}`);
  });

  it('PF-07 RF-REP-01, RNF-04: resumen nacional solo con cifras, sin nombres ni matrículas (CA-14)', async () => {
    const r = await pedir('coord.nacional', 'get', '/reportes/nacional');
    const ver = (await pedir('coord.nacional', 'get', '/reportes/nacional?campus=VER')).body;
    const cc = await pedir('coord.oax', 'get', '/reportes/nacional');
    const texto = JSON.stringify(r.body);
    const { rows } = await pool.query('SELECT nombre, matricula FROM estudiante');
    const fugas = rows.filter((e) => texto.includes(e.nombre) || texto.includes(e.matricula)).length;
    const atencion = (await pedir('coord.nacional', 'get', '/estudiantes')).body.filter((e: any) => e.situacion.includes('Requiere atención')).length;
    expect(r.status).toBe(200);
    expect(fugas).toBe(0);
    expect(r.body.total.situacion.requierenAtencion).toBe(atencion);
    expect(ver.campus.map((c: any) => c.campus)).toEqual(['VER']);
    expect(cc.status).toBe(403);
    registrarObservado('PF-07', `identificadores en el resumen: ${fugas}; requieren atención en la red: ${r.body.total.situacion.requierenAtencion} (estudiantes distintos: ${atencion}); filtro VER: ${ver.campus.map((c: any) => c.campus).join(', ')} · coordinación de campus: ${cc.status}`);
  });
});
