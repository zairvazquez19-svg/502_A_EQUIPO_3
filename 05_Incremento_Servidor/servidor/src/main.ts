import { crearAplicacion } from './app';

async function iniciar() {
  process.env.TZ ??= 'America/Mexico_City';
  const app = await crearAplicacion();
  app.enableShutdownHooks();
  const puerto = Number(process.env.PUERTO ?? 3000);
  await app.listen(puerto);
  console.log(`API de tutorías en http://localhost:${puerto}`);
}

iniciar();
