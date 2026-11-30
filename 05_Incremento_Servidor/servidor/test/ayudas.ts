import { INestApplication } from '@nestjs/common';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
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

const OBSERVADO = join(__dirname, 'observado.json');

/** Anexa lo observado de un caso PS-xx a test/observado.json (evidencia para la clienta). */
export function registrarObservado(id: string, texto: string): void {
  const o = existsSync(OBSERVADO) ? JSON.parse(readFileSync(OBSERVADO, 'utf8')) : {};
  o[id] = o[id] ? `${o[id]} · ${texto}` : texto;
  writeFileSync(OBSERVADO, JSON.stringify(o, null, 2));
}
