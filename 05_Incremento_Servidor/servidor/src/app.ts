import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { NestApplicationOptions } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { FiltroErrores } from './errores';

/** Carpeta de la interfaz (prototipo v3), buscada hacia arriba desde este archivo (src/ o dist/src/). */
function carpetaInterfaz(): string | null {
  for (let d = __dirname; d !== dirname(d); d = dirname(d)) {
    const c = join(d, '02_Prototipos', 'v3_actual');
    if (existsSync(join(c, 'prototipo_v3.html'))) return c;
  }
  return null;
}

/** Crea la aplicación con la misma configuración en main.ts y en las pruebas. */
export async function crearAplicacion(opciones: NestApplicationOptions = {}) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, opciones);
  app.useBodyParser('text', { type: ['text/csv', 'text/plain'], limit: '2mb' });
  app.useGlobalFilters(new FiltroErrores());
  // La interfaz se sirve desde el mismo origen que la API: en /app/ funciona en modo conectado (conectado.js).
  const interfaz = carpetaInterfaz();
  if (interfaz) {
    app.useStaticAssets(interfaz, { prefix: '/app/', index: 'prototipo_v3.html' });
    app.getHttpAdapter().get('/', (_req: unknown, res: any) => res.redirect('/app/'));
  }
  return app;
}
