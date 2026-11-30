import { preparar } from '../db/migrar';

/** Borra el esquema public de la base de pruebas, migra y siembra. */
export async function prepararBD(): Promise<void> {
  await preparar(process.env.DATABASE_URL!);
}
