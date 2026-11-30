import { pool } from '../../src/bd';
import { prepararBD } from '../ayudas';

const codigo = async (sql: string, params: unknown[] = []) => {
  try { await pool.query(sql, params); return 'sin error'; } catch (e: any) { return e.code as string; }
};

describe('Esquema en PostgreSQL', () => {
  beforeEach(() => prepararBD());
  afterAll(() => pool.end());

  it('la semilla deja 8 estudiantes y 13 antecedentes en OAX', async () => {
    const e = await pool.query("SELECT count(*)::int n FROM estudiante WHERE campus='OAX'");
    const a = await pool.query("SELECT count(*)::int n FROM antecedente WHERE campus='OAX'");
    expect(e.rows[0].n).toBe(8);
    expect(a.rows[0].n).toBe(13);
  });

  it('un estudiante repetido (OAX, 00260101) viola la llave primaria (23505)', async () => {
    expect(await codigo(
      "INSERT INTO estudiante(campus,matricula,nombre,correo,programa,periodo_ingreso,estado) VALUES ('OAX','00260101','X','x@mixteca.edu.mx','Computación','2026-1','ACTIVO')",
    )).toBe('23505');
  });

  it('una segunda asignación activa para el mismo estudiante viola el índice único parcial (23505)', async () => {
    expect(await codigo(
      "INSERT INTO asignacion(campus,matricula,tutor_id,inicio,motivo) SELECT 'OAX','00260101',id,'2026-11-03','Prueba' FROM usuario WHERE correo='lucia.herrera@mixteca.edu.mx'",
    )).toBe('23505');
  });

  it('un acuerdo con fecha límite anterior al registro viola el CHECK (23514)', async () => {
    expect(await codigo(
      "INSERT INTO acuerdo(campus,matricula,descripcion,fecha_limite,registrado_en,autor_id) SELECT 'OAX','00260103','Prueba','2026-11-02','2026-11-03',id FROM usuario WHERE correo='lucia.herrera@mixteca.edu.mx'",
    )).toBe('23514');
  });

  it('la bitácora es de solo inserción: UPDATE y DELETE fallan', async () => {
    await expect(pool.query("UPDATE bitacora SET accion='x'")).rejects.toThrow(/solo inserción/);
    await expect(pool.query('DELETE FROM bitacora')).rejects.toThrow(/solo inserción/);
  });
});
