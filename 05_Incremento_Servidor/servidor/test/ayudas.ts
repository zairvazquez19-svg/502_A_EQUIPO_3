import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { preparar } from '../db/migrar';
import { crearAplicacion } from '../src/app';

/** Borra el esquema public de la base de pruebas, migra y siembra. */
export async function prepararBD(): Promise<void> {
  await preparar(process.env.DATABASE_URL!);
}

/** La misma aplicación que main.ts, sin escuchar en un puerto. */
export async function crearApp(): Promise<INestApplication> {
  const app = await crearAplicacion({ logger: false });
  await app.init();
  return app;
}

/** Entra con la contraseña común de las cuentas de prueba y devuelve el token. */
export async function entrar(app: INestApplication, correo: string): Promise<string> {
  const r = await request(app.getHttpServer()).post('/auth/entrar').send({ correo, contrasena: 'Prueba2026!' });
  if (r.status !== 200) throw new Error(`No se pudo entrar como ${correo}: ${r.status}`);
  return r.body.token;
}

export { registrarObservado } from './observado';
