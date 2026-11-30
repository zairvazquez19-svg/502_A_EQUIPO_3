// Aplica las migraciones de db/migraciones (en orden), crea las cuentas de prueba y carga la semilla.
// Uso: npm run db:preparar  (usa DATABASE_URL). Borra el esquema public: solo para datos ficticios.
import { Client } from 'pg';
import { hash } from 'bcryptjs';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const CONTRASENA_PRUEBA = 'Prueba2026!';

/** Cuentas ficticias. Marcos Ibarra (VER) no está en la tabla del plan, pero es tutor de la semilla del v3. */
export const CUENTAS: [correo: string, nombre: string, rol: string, campus: string | null, matricula: string | null][] = [
  ['carla.jimenez@mixteca.edu.mx', 'Carla Jiménez Ríos', 'estudiante', 'OAX', '00260101'],
  ['lucia.herrera@mixteca.edu.mx', 'Lucía Herrera', 'tutor', 'OAX', null],
  ['raul.mendoza@mixteca.edu.mx', 'Raúl Mendoza', 'tutor', 'OAX', null],
  ['marina.solis@mixteca.edu.mx', 'Marina Solís', 'tutor', 'PUE', null],
  ['coord.oax@mixteca.edu.mx', 'Coordinación OAX', 'coord_campus', 'OAX', null],
  ['coord.pue@mixteca.edu.mx', 'Coordinación PUE', 'coord_campus', 'PUE', null],
  ['coord.nacional@mixteca.edu.mx', 'Coordinación nacional', 'coord_nacional', null, null],
  ['marcos.ibarra@mixteca.edu.mx', 'Marcos Ibarra', 'tutor', 'VER', null],
];

const DIR = join(__dirname, existsSync(join(__dirname, 'migraciones')) ? '.' : '../../db');

export async function preparar(url: string): Promise<void> {
  const c = new Client({ connectionString: url });
  await c.connect();
  try {
    await c.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;');
    for (const f of readdirSync(join(DIR, 'migraciones')).filter((x) => x.endsWith('.sql')).sort()) {
      await c.query(readFileSync(join(DIR, 'migraciones', f), 'utf8'));
    }
    const h = await hash(CONTRASENA_PRUEBA, 10);
    for (const [correo, nombre, rol, campus, matricula] of CUENTAS) {
      await c.query('INSERT INTO usuario(correo,nombre,rol,campus,matricula,hash) VALUES ($1,$2,$3,$4,$5,$6)', [correo, nombre, rol, campus, matricula, h]);
    }
    await c.query(readFileSync(join(DIR, 'semilla.sql'), 'utf8'));
  } finally {
    await c.end();
  }
}

if (require.main === module) {
  preparar(process.env.DATABASE_URL ?? 'postgres://tutorias:tutorias@localhost:5432/tutorias')
    .then(() => console.log('Base preparada: migraciones, cuentas de prueba y semilla.'))
    .catch((e) => { console.error(e); process.exit(1); });
}
