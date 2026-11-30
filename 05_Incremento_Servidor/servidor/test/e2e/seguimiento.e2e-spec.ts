import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

const SESION = { fecha: '2026-10-30', hora: '10:00', resultado: 'asistió', modalidad: 'Presencial', tema: 'Seguimiento', observaciones: '' };
const sesiones = async (m: string) => (await pool.query("SELECT count(*)::int n FROM sesion WHERE campus='OAX' AND matricula=$1", [m])).rows[0].n;

describe('Sesiones, acuerdos y seguimiento solo para el tutor activo', () => {
  let app: INestApplication;
  const post = async (correo: string, ruta: string, cuerpo: object) =>
    request(app.getHttpServer()).post(ruta).set('Authorization', 'Bearer ' + (await entrar(app, correo))).send(cuerpo);

  beforeAll(async () => { app = await crearApp(); });
  beforeEach(() => prepararBD());
  afterAll(async () => { await app.close(); await pool.end(); });

  it('PS-P05 la coordinación de campus no registra sesiones', async () => {
    const r = await post('coord.oax@mixteca.edu.mx', '/estudiantes/OAX/00260101/sesiones', SESION);
    expect(r.status).toBe(403);
    expect(r.body).toEqual({ mensaje: 'Solo el tutor activo registra sesiones.' });
    expect(await sesiones('00260101')).toBe(1);
    registrarObservado('PS-P05', `Coordinación OAX → sesión de Carla: ${r.status} «${r.body.mensaje}»; sesiones 1 → ${await sesiones('00260101')}`);
  });

  it('PS-P06 (sesión) la coordinación nacional no registra sesiones', async () => {
    const r = await post('coord.nacional@mixteca.edu.mx', '/estudiantes/VER/00250301/sesiones', SESION);
    expect(r.status).toBe(403);
    registrarObservado('PS-P06', `registrar sesión: ${r.status}`);
  });

  it('PS-P08 una tutora que no es la activa no registra sesiones', async () => {
    const r = await post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260101/sesiones', SESION);
    expect(r.status).toBe(403);
    expect(r.body).toEqual({ mensaje: 'Solo el tutor activo registra sesiones.' });
    expect(await sesiones('00260101')).toBe(1);
    const raul = await post('raul.mendoza@mixteca.edu.mx', '/estudiantes/OAX/00260101/sesiones', SESION);
    expect(raul.status).toBe(201);
    expect(await sesiones('00260101')).toBe(2);
    registrarObservado('PS-P08', `Lucía → sesión de Carla (tutor activo Raúl): ${r.status} «${r.body.mensaje}»; Raúl: ${raul.status}`);
  });

  it('CA-16 en la API: fecha límite de ayer, de hoy y futura', async () => {
    const acu = (fechaLimite: string) => post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260103/acuerdos', { descripcion: 'Acuerdo ' + fechaLimite, fechaLimite });
    const ayer = await acu('2026-11-02'), hoy = await acu('2026-11-03'), futura = await acu('2026-11-17');
    expect([ayer.status, hoy.status, futura.status]).toEqual([422, 201, 201]);
    expect(ayer.body.mensaje).toBe('La fecha límite debe ser hoy (2026-11-03) o posterior. Los acuerdos ya registrados que vencieron se conservan en el historial.');
    const diego = (await request(app.getHttpServer()).get('/estudiantes/OAX/00260103').set('Authorization', 'Bearer ' + (await entrar(app, 'lucia.herrera@mixteca.edu.mx')))).body;
    expect(diego.acuerdos.map((a: any) => [a.fechaLimite, a.registradoEn, a.estado])).toEqual([['2026-11-03', '2026-11-03', 'Pendiente'], ['2026-11-17', '2026-11-03', 'Pendiente']]);
    const mario = (await request(app.getHttpServer()).get('/estudiantes/OAX/00260107').set('Authorization', 'Bearer ' + (await entrar(app, 'raul.mendoza@mixteca.edu.mx')))).body;
    expect(mario.acuerdos.find((a: any) => a.estado === 'Vencido')).toMatchObject({ descripcion: 'Asistir a asesoría de cálculo', fechaLimite: '2026-10-15' });
    registrarObservado('CA-16', `ayer (2026-11-02): ${ayer.status}; hoy (2026-11-03): ${hoy.status}; futura (2026-11-17): ${futura.status}; acuerdos de Diego 0 → ${diego.acuerdos.length}; el acuerdo vencido de Mario (2026-10-15) se conserva`);
  });

  it('CA-11 en la API: cancelación del estudiante con aviso posterior al inicio', async () => {
    const r = await post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260103/sesiones', {
      fecha: '2026-10-20', hora: '10:00', resultado: 'cancelada por el estudiante', modalidad: 'Presencial', tema: 'Seguimiento',
      observaciones: 'Avisó tarde', avisoFecha: '2026-10-20', avisoHora: '11:00',
    });
    expect(r.status).toBe(422);
    expect(r.body.mensaje).toBe('Aviso posterior al inicio: la cancelación se rechaza. Registra la sesión como «no asistió».');
    expect(await sesiones('00260103')).toBe(0);
    registrarObservado('CA-11', `${r.status} «${r.body.mensaje}»; sesiones de Diego 0 → ${await sesiones('00260103')}`);
  });

  it('reglas de doSes: asistencia futura y programada pasada', async () => {
    const fut = await post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260103/sesiones', { ...SESION, fecha: '2026-11-10' });
    expect(fut.body.mensaje).toBe('No se registra asistencia de una sesión futura. Usa «programada».');
    const pas = await post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260103/sesiones', { ...SESION, resultado: 'programada' });
    expect(pas.status).toBe(422);
    const prog = await post('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260103/sesiones', { ...SESION, fecha: '2026-11-10', resultado: 'programada' });
    expect(prog.status).toBe(201);
  });

  it('PUT seguimiento: solo el tutor activo fija la fecha', async () => {
    const put = async (correo: string, fecha: string | null) =>
      request(app.getHttpServer()).put('/estudiantes/OAX/00260104/seguimiento').set('Authorization', 'Bearer ' + (await entrar(app, correo))).send({ fecha });
    expect((await put('lucia.herrera@mixteca.edu.mx', '2026-11-20')).body).toEqual({ mensaje: 'Solo el tutor activo fija la fecha de seguimiento.' });
    expect((await put('raul.mendoza@mixteca.edu.mx', '2026-11-20')).status).toBe(200);
    const f = (await pool.query("SELECT fecha_seguimiento f FROM estudiante WHERE matricula='00260104'")).rows[0].f;
    expect(f).toBe('2026-11-20');
  });
});
