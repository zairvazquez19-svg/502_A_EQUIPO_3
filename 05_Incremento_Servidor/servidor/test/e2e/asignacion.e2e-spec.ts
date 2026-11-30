import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

const idDe = async (correo: string) => (await pool.query('SELECT id FROM usuario WHERE correo=$1', [correo])).rows[0].id as number;

describe('Asignación de tutor', () => {
  let app: INestApplication;
  const asignar = async (correo: string, ruta: string, cuerpo: object) =>
    request(app.getHttpServer()).post(`/estudiantes/${ruta}/asignacion`).set('Authorization', 'Bearer ' + (await entrar(app, correo))).send(cuerpo);
  const get = async (correo: string, ruta: string) =>
    request(app.getHttpServer()).get(ruta).set('Authorization', 'Bearer ' + (await entrar(app, correo)));

  beforeAll(async () => { app = await crearApp(); });
  beforeEach(() => prepararBD());
  afterAll(async () => { await app.close(); await pool.end(); });

  it('PS-P02 tras el cambio de tutor, el tutor anterior pierde el acceso', async () => {
    const antesRaul = await get('raul.mendoza@mixteca.edu.mx', '/estudiantes/OAX/00260101');
    expect(antesRaul.status).toBe(200);
    const r = await asignar('coord.oax@mixteca.edu.mx', 'OAX/00260101', { tutorId: await idDe('lucia.herrera@mixteca.edu.mx'), motivo: 'Reequilibrio de carga del tutor' });
    expect(r.status).toBe(200);
    const raul = await get('raul.mendoza@mixteca.edu.mx', '/estudiantes/OAX/00260101');
    const lucia = await get('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260101');
    expect(raul.status).toBe(404);
    expect(raul.body).toEqual({ mensaje: 'Sin acceso' });
    expect(lucia.status).toBe(200);
    const activas = (await pool.query("SELECT tutor_id, inicio FROM asignacion WHERE campus='OAX' AND matricula='00260101' AND fin IS NULL")).rows;
    expect(activas).toHaveLength(1);
    expect(activas[0].inicio).toBe('2026-11-03');
    const b = (await pool.query("SELECT antes, despues, motivo FROM bitacora WHERE accion LIKE 'Cambio de tutor%'")).rows[0];
    expect(b).toEqual({ antes: 'Raúl Mendoza', despues: 'Lucía Herrera', motivo: 'Reequilibrio de carga del tutor' });
    // Lucía ve la sesión de Raúl con su autor original.
    expect(lucia.body.sesiones[0].autor).toBe('Raúl Mendoza');
    registrarObservado('PS-P02', `cambio Raúl → Lucía: ${r.status}; Raúl en OAX/00260101: ${raul.status} «${raul.body.mensaje}»; Lucía: ${lucia.status}; asignaciones activas: ${activas.length} (inicio ${activas[0].inicio}); bitácora: ${b.antes} → ${b.despues}, motivo «${b.motivo}»`);
  });

  it('PS-P07 no se asigna una tutora de otra sede', async () => {
    const r = await asignar('coord.oax@mixteca.edu.mx', 'OAX/00260103', { tutorId: await idDe('marina.solis@mixteca.edu.mx'), motivo: 'Prueba' });
    expect(r.status).toBe(422);
    expect(r.body).toEqual({ mensaje: 'El tutor debe ser de la misma sede que el estudiante.' });
    registrarObservado('PS-P07', `Marina Solís (PUE) a OAX/00260103: ${r.status} «${r.body.mensaje}»`);
  });

  it('PS-P06 (asignación) la coordinación nacional no asigna tutores', async () => {
    const r = await asignar('coord.nacional@mixteca.edu.mx', 'VER/00250301', { tutorId: await idDe('marcos.ibarra@mixteca.edu.mx'), motivo: 'Prueba' });
    expect(r.status).toBe(403);
    expect(r.body).toEqual({ mensaje: 'Solo la coordinación de la sede asigna tutores.' });
    registrarObservado('PS-P06', `asignar tutor: ${r.status}`);
  });

  it('GET /tutores lista solo los tutores de la sede de la coordinación', async () => {
    const r = await get('coord.oax@mixteca.edu.mx', '/tutores');
    expect(r.status).toBe(200);
    expect(r.body.map((t: any) => t.nombre)).toEqual(['Lucía Herrera', 'Raúl Mendoza']);
    expect(r.body[0].id).toBe(await idDe('lucia.herrera@mixteca.edu.mx'));
    expect((await get('lucia.herrera@mixteca.edu.mx', '/tutores')).status).toBe(403);
  });

  it('el motivo es obligatorio (sin contar espacios)', async () => {
    const r = await asignar('coord.oax@mixteca.edu.mx', 'OAX/00260101', { tutorId: await idDe('lucia.herrera@mixteca.edu.mx'), motivo: '   ' });
    expect(r.status).toBe(422);
    expect(r.body).toEqual({ mensaje: 'El motivo es obligatorio.' });
  });

  it('otras reglas de doAssign: tutor activo, estudiante no activo y fuera de la sede', async () => {
    const raul = await idDe('raul.mendoza@mixteca.edu.mx');
    expect((await asignar('coord.oax@mixteca.edu.mx', 'OAX/00260101', { tutorId: raul, motivo: 'x' })).body.mensaje).toBe('Ese tutor ya es el tutor activo.');
    expect((await asignar('coord.oax@mixteca.edu.mx', 'OAX/00250130', { tutorId: raul, motivo: 'x' })).body.mensaje).toBe('Solo se asigna tutor a estudiantes activos.');
    const pue = await asignar('coord.oax@mixteca.edu.mx', 'PUE/00260203', { tutorId: await idDe('marina.solis@mixteca.edu.mx'), motivo: 'x' });
    expect(pue.status).toBe(404);
    expect(pue.body).toEqual({ mensaje: 'Sin acceso' });
    const tutor = await asignar('lucia.herrera@mixteca.edu.mx', 'OAX/00260103', { tutorId: raul, motivo: 'x' });
    expect(tutor.status).toBe(403);
  });
});
