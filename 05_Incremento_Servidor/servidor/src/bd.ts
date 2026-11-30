import { Pool, PoolClient, types } from 'pg';

// Fechas y marcas de tiempo como texto, sin conversión a la zona del proceso.
types.setTypeParser(1082, (v) => v); // date → 'AAAA-MM-DD'
types.setTypeParser(1114, (v) => v.slice(0, 16).replace(' ', 'T')); // timestamp → 'AAAA-MM-DDTHH:mm'
types.setTypeParser(1700, (v) => Number(v)); // numeric → number

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/** Ejecuta fn dentro de BEGIN/COMMIT; ante cualquier error hace ROLLBACK y relanza. */
export async function enTransaccion<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => undefined);
    throw e;
  } finally {
    c.release();
  }
}
