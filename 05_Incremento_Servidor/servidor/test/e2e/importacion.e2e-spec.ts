import { INestApplication } from '@nestjs/common';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

const dato = (f: string) => readFileSync(join(__dirname, '..', 'datos', f), 'utf8');
const totalOAX = async () => (await pool.query("SELECT count(*)::int n FROM estudiante WHERE campus='OAX'")).rows[0].n;
const antecedentesOAX = async () => (await pool.query("SELECT count(*)::int n FROM antecedente WHERE campus='OAX'")).rows[0].n;
const bitacora = async () => (await pool.query('SELECT count(*)::int n FROM bitacora')).rows[0].n;
const existe = async (m: string) => (await pool.query("SELECT 1 FROM estudiante WHERE campus='OAX' AND matricula=$1", [m])).rowCount === 1;

describe('Importación transaccional con reversión', () => {
  let app: INestApplication;
  const validar = async (correo: string, tipo: string, csv: string) =>
    request(app.getHttpServer()).post(`/importaciones/${tipo}/validar`)
      .set('Authorization', 'Bearer ' + (await entrar(app, correo))).set('Content-Type', 'text/csv').send(csv);
  const confirmar = async (correo: string, id: string) =>
    request(app.getHttpServer()).post(`/importaciones/${id}/confirmar`).set('Authorization', 'Bearer ' + (await entrar(app, correo)));
  const OAX = 'coord.oax@mixteca.edu.mx';

  beforeAll(async () => { app = await crearApp(); });
  beforeEach(() => prepararBD());
  afterEach(() => { delete process.env.FALLA_IMPORTACION_TRAS_FILAS; });
  afterAll(async () => { await app.close(); await pool.end(); });

  it('PS-I01 el archivo de estudiantes con errores se rechaza completo', async () => {
    const r = await validar(OAX, 'estudiantes', dato('estudiantes_oax_con_errores.csv'));
    expect(r.status).toBe(422);
    expect(r.body.errores).toHaveLength(7);
    expect(r.body.errores.every((e: any) => e.fila && e.campo && e.motivo)).toBe(true);
    expect([r.body.totalAntes, r.body.totalDespues]).toEqual([8, 8]);
    expect(await totalOAX()).toBe(8);
    registrarObservado('PS-I01', `${r.status} con ${r.body.errores.length} errores en filas ${[...new Set(r.body.errores.map((e: any) => e.fila))].join(', ')}; total OAX ${r.body.totalAntes} → ${await totalOAX()}`);
  });

  it('PS-I02 el archivo corregido se valida y se confirma', async () => {
    const v = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    expect(v.status).toBe(200);
    expect(v.body).toMatchObject({ filas: 4, totalActual: 8 });
    const c = await confirmar(OAX, v.body.validacionId);
    expect(c.status).toBe(200);
    expect(c.body).toEqual({ importadas: 4, totalAntes: 8, totalDespues: 12 });
    expect(await totalOAX()).toBe(12);
    const lista = (await request(app.getHttpServer()).get('/estudiantes').set('Authorization', 'Bearer ' + (await entrar(app, OAX)))).body;
    const nuevos = lista.filter((x: any) => ['00260105', '00260108', '00260109', '00260110'].includes(x.matricula));
    expect(nuevos).toHaveLength(4);
    expect(nuevos.every((x: any) => x.tutor === null && x.situacion.includes('Pendiente de asignación'))).toBe(true);
    const { rows } = await pool.query("SELECT matricula FROM estudiante WHERE nombre='Ana Cruz López'");
    expect(rows[0].matricula).toBe('00260105');
    registrarObservado('PS-I02', `validar ${v.status} (4 filas); confirmar ${c.status}; total OAX ${c.body.totalAntes} → ${c.body.totalDespues}; ${nuevos.length} pendientes de asignación; matrícula «${rows[0].matricula}»`);
  });

  it('PS-I03 una falla a mitad del proceso revierte todo', async () => {
    const b0 = await bitacora();
    const v = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    process.env.FALLA_IMPORTACION_TRAS_FILAS = '2';
    const c = await confirmar(OAX, v.body.validacionId);
    expect(c.status).toBe(500);
    expect(c.body.mensaje).toBe('La importación falló y se revirtió por completo. No se importó ninguna fila.');
    expect(await totalOAX()).toBe(8);
    expect(await existe('00260105')).toBe(false);
    expect(await existe('00260108')).toBe(false);
    expect(await bitacora()).toBe(b0);
    const usada = (await pool.query('SELECT usada_en FROM validacion WHERE id=$1', [v.body.validacionId])).rows[0].usada_en;
    expect(usada).toBeNull();
    registrarObservado('PS-I03', `falla simulada tras insertar 2 de 4 filas: ${c.status} «${c.body.mensaje}»; total OAX 8 → ${await totalOAX()}; 00260105 y 00260108 no existen; bitácora ${b0} → ${await bitacora()} registros (sin cambios)`);
  });

  it('PS-I04 un conflicto de unicidad al confirmar revierte todo', async () => {
    const v = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    expect(v.status).toBe(200);
    // Otra conexión registra 00260109 entre «validar» y «confirmar».
    await pool.query("INSERT INTO estudiante(campus,matricula,nombre,correo,programa,periodo_ingreso,estado) VALUES ('OAX','00260109','Rosa Díaz','rosa.diaz@mixteca.edu.mx','Computación','2026-1','ACTIVO')");
    const c = await confirmar(OAX, v.body.validacionId);
    expect(c.status).toBe(409);
    expect(c.body.mensaje).toBe('El estudiante 00260109 ya existe (se registró después de validar). No se importó ninguna fila.');
    expect(await totalOAX()).toBe(9);
    expect(await existe('00260105')).toBe(false);
    expect(await existe('00260108')).toBe(false);
    registrarObservado('PS-I04', `${c.status} «${c.body.mensaje}»; total OAX 9 → ${await totalOAX()} (solo la fila de la otra conexión); 00260105 y 00260108 no existen`);
  });

  it('PS-I05 confirmar dos veces la misma validación no duplica', async () => {
    const v = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    const [a, b] = await Promise.all([confirmar(OAX, v.body.validacionId), confirmar(OAX, v.body.validacionId)]);
    const estados = [a.status, b.status].sort();
    expect(estados).toEqual([200, 409]);
    const c = await confirmar(OAX, v.body.validacionId);
    expect(c.status).toBe(409);
    expect(await totalOAX()).toBe(12);
    registrarObservado('PS-I05', `dos confirmaciones simultáneas: ${estados.join(' y ')}; un reintento posterior: ${c.status} «${c.body.mensaje}»; total OAX ${await totalOAX()}, sin duplicados`);
  });

  it('PS-I06 antecedentes con errores y luego corregidos', async () => {
    const e = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    await confirmar(OAX, e.body.validacionId);
    const malo = await validar(OAX, 'antecedentes', dato('antecedentes_oax_con_errores.csv'));
    expect(malo.status).toBe(422);
    expect(malo.body.errores).toHaveLength(7);
    expect([malo.body.totalAntes, malo.body.totalDespues]).toEqual([13, 13]);
    const v = await validar(OAX, 'antecedentes', dato('antecedentes_oax_corregido.csv'));
    const c = await confirmar(OAX, v.body.validacionId);
    expect(c.status).toBe(200);
    expect(c.body).toEqual({ importadas: 4, totalAntes: 13, totalDespues: 17 });
    expect(await antecedentesOAX()).toBe(17);
    registrarObservado('PS-I06', `con errores: ${malo.status}, ${malo.body.errores.length} errores, antecedentes 13 → ${malo.body.totalDespues}; corregido: ${c.status}, 13 → ${c.body.totalDespues}`);
  });

  it('PS-P03 un tutor no puede importar', async () => {
    const r = await validar('lucia.herrera@mixteca.edu.mx', 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    expect(r.status).toBe(403);
    expect(await totalOAX()).toBe(8);
    registrarObservado('PS-P03', `Lucía Herrera → validar: ${r.status} «${r.body.mensaje}»`);
  });

  it('PS-P04 (importación) la coordinación OAX no importa filas de PUE', async () => {
    const csv = dato('estudiantes_oax_corregido.csv').replace(/^OAX,/gm, 'PUE,');
    const r = await validar(OAX, 'estudiantes', csv);
    expect(r.status).toBe(422);
    expect(r.body.errores).toHaveLength(4);
    expect(r.body.errores.every((e: any) => e.motivo === 'Campus de otra sede: solo se importa la propia')).toBe(true);
    registrarObservado('PS-P04', `CSV de PUE importado por OAX: ${r.status}, ${r.body.errores.length} errores «${r.body.errores[0].motivo}»`);
  });

  it('PS-P06 (importación) la coordinación nacional no puede importar', async () => {
    const r = await validar('coord.nacional@mixteca.edu.mx', 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    expect(r.status).toBe(403);
    registrarObservado('PS-P06', `importar: ${r.status}`);
  });

  it('otra coordinación no puede confirmar una validación ajena', async () => {
    const v = await validar(OAX, 'estudiantes', dato('estudiantes_oax_corregido.csv'));
    const c = await confirmar('coord.pue@mixteca.edu.mx', v.body.validacionId);
    expect(c.status).toBe(404);
    expect(await totalOAX()).toBe(8);
  });
});
