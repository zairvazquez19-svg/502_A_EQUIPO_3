import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestApplicationOptions } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { FiltroErrores } from './errores';

/** Crea la aplicación con la misma configuración en main.ts y en las pruebas. */
export async function crearAplicacion(opciones: NestApplicationOptions = {}) {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, opciones);
  app.useBodyParser('text', { type: ['text/csv', 'text/plain'], limit: '2mb' });
  app.useGlobalFilters(new FiltroErrores());
  return app;
}
