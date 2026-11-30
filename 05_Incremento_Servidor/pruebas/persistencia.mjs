// PS-D01 y PS-D02 (RNF-05): los datos sobreviven a reiniciar la API y PostgreSQL.
// Uso: node 05_Incremento_Servidor/pruebas/persistencia.mjs [--borrar-volumen]
//   --borrar-volumen  comprueba que el caso puede fallar: en PS-D02 borra los datos (down -v) y debe reportar pasa:false.
// Con Docker disponible usa docker compose. Sin Docker, reinicia procesos reales: PostgreSQL 16 (embedded-postgres,
// directorio de datos persistente en servidor/.pgdatos-persistencia, puerto 5433) y la API compilada (puerto 3000).
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SERVIDOR = join(RAIZ, 'servidor');
const API = 'http://localhost:3000';
const BORRAR = process.argv.includes('--borrar-volumen');
const FECHA_REFERENCIA = '2026-11-03T12:00';
const sh = (cmd, cwd = RAIZ) => execSync(cmd, { cwd, stdio: 'inherit' });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

const conDocker = (() => { try { execSync('docker compose version', { stdio: 'ignore' }); execSync('docker info', { stdio: 'ignore' }); return true; } catch { return false; } })();

/* ---------- Entorno: docker compose o procesos locales ---------- */
function entornoDocker() {
  const url = 'postgres://tutorias:tutorias@localhost:5432/tutorias';
  return {
    nombre: 'docker compose (postgres:16 con volumen tutorias_datos)', url,
    bajar: async (borrar) => sh(`docker compose down${borrar ? ' -v' : ''}`),
    subir: async () => sh('docker compose up -d --build --wait'),
    reiniciarApi: async () => sh('docker compose restart api'),
    reiniciarBdYApi: async () => sh('docker compose restart db api'),
    cerrar: async () => {},
  };
}

function entornoLocal() {
  const requerir = createRequire(join(SERVIDOR, 'package.json'));
  const EmbeddedPostgres = requerir('embedded-postgres').default;
  const DATOS = join(SERVIDOR, '.pgdatos-persistencia');
  const PUERTO = 5433;
  const url = `postgres://tutorias:tutorias@localhost:${PUERTO}/tutorias`;
  let pg = null, api = null;
  const iniciarBd = async () => {
    const nuevo = !existsSync(DATOS);
    pg = new EmbeddedPostgres({ databaseDir: DATOS, user: 'tutorias', password: 'tutorias', port: PUERTO, persistent: true, initdbFlags: ['--encoding=UTF8', '--no-locale'], onLog: () => {} });
    if (nuevo) await pg.initialise();
    await pg.start();
    if (nuevo) await pg.createDatabase('tutorias');
  };
  const pararBd = async () => { if (pg) { await pg.stop(); pg = null; } };
  const iniciarApi = () => {
    api = spawn(process.execPath, ['dist/src/main.js'], {
      cwd: SERVIDOR, stdio: 'ignore',
      env: { ...process.env, DATABASE_URL: url, JWT_SECRETO: 'secreto-persistencia', FECHA_REFERENCIA, PUERTO: '3000', NODE_ENV: 'production' },
    });
  };
  const pararApi = async () => {
    if (!api) return;
    const p = api; api = null;
    await new Promise((r) => { p.once('exit', r); p.kill(); });
  };
  return {
    nombre: `procesos locales (PostgreSQL 16 en ${PUERTO} con datos en servidor/.pgdatos-persistencia, API en 3000)`, url,
    bajar: async (borrar) => { await pararApi(); await pararBd(); if (borrar) rmSync(DATOS, { recursive: true, force: true }); },
    subir: async () => { sh('npm run build', SERVIDOR); await iniciarBd(); iniciarApi(); },
    reiniciarApi: async () => { await pararApi(); iniciarApi(); },
    reiniciarBdYApi: async () => { await pararApi(); await pararBd(); await iniciarBd(); iniciarApi(); },
    cerrar: async () => { await pararApi(); await pararBd(); },
  };
}

/* ---------- Cliente HTTP ---------- */
async function salud(intentos = 120) {
  for (let i = 0; i < intentos; i++) {
    try { const r = await fetch(API + '/salud'); if (r.status === 200) return; } catch { /* aún no responde */ }
    await esperar(500);
  }
  throw new Error('La API no respondió 200 en /salud');
}

async function llamar(metodo, ruta, { token, cuerpo, csv } = {}) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (csv) headers['Content-Type'] = 'text/csv';
  else if (cuerpo) headers['Content-Type'] = 'application/json';
  const r = await fetch(API + ruta, { method: metodo, headers, body: csv ?? (cuerpo ? JSON.stringify(cuerpo) : undefined) });
  const b = await r.json().catch(() => null);
  if (r.status >= 400) throw new Error(`${metodo} ${ruta} → ${r.status} ${JSON.stringify(b)}`);
  return b;
}

const entrar = async (correo) => (await llamar('POST', '/auth/entrar', { cuerpo: { correo, contrasena: 'Prueba2026!' } })).token;

async function huella() {
  const coord = await entrar('coord.oax@mixteca.edu.mx');
  const lista = await llamar('GET', '/estudiantes', { token: coord });
  const ana = lista.find((x) => x.matricula === '00260105');
  const lucia = await entrar('lucia.herrera@mixteca.edu.mx');
  const exp = await llamar('GET', '/estudiantes/OAX/00260105', { token: lucia }).catch(() => null);
  return { oax: lista.length, tutorAna: ana?.tutor ?? null, sesionesAna: exp ? exp.sesiones.length : 0 };
}

/* ---------- Casos ---------- */
const e = conDocker ? entornoDocker() : entornoLocal();
const casos = [];
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fmt = (h) => `OAX ${h.oax}; tutor de Ana: ${h.tutorAna ?? 'sin tutor'}; sesiones de Ana: ${h.sesionesAna}`;
console.log('Entorno:', e.nombre);

try {
  // 1. Desde cero.
  await e.bajar(true);
  await e.subir();
  execSync('npx tsx db/migrar.ts', { cwd: SERVIDOR, stdio: 'inherit', env: { ...process.env, DATABASE_URL: e.url } });
  await salud();

  // 2. Importar, asignar y registrar una sesión.
  const coord = await entrar('coord.oax@mixteca.edu.mx');
  const csv = readFileSync(join(SERVIDOR, 'test', 'datos', 'estudiantes_oax_corregido.csv'), 'utf8');
  const v = await llamar('POST', '/importaciones/estudiantes/validar', { token: coord, csv });
  await llamar('POST', `/importaciones/${v.validacionId}/confirmar`, { token: coord });
  const idLucia = (await llamar('GET', '/tutores', { token: coord })).find((t) => t.nombre === 'Lucía Herrera').id;
  await llamar('POST', '/estudiantes/OAX/00260105/asignacion', { token: coord, cuerpo: { tutorId: idLucia, motivo: 'Asignación inicial tras importación' } });
  const lucia = await entrar('lucia.herrera@mixteca.edu.mx');
  await llamar('POST', '/estudiantes/OAX/00260105/sesiones', { token: lucia, cuerpo: { fecha: '2026-11-02', hora: '10:00', resultado: 'asistió', modalidad: 'Presencial', tema: 'Primera sesión', observaciones: '' } });

  // 3. Huella.
  const h0 = await huella();
  console.log('Huella inicial:', h0);

  // 4. PS-D01: reiniciar la API.
  await e.reiniciarApi();
  await salud();
  const h1 = await huella();
  casos.push({ id: 'PS-D01', caso: 'Importar, asignar y registrar una sesión; reiniciar la API', esperado: fmt({ oax: 12, tutorAna: 'Lucía Herrera', sesionesAna: 1 }) + ' antes y después', observado: `antes: ${fmt(h0)} · después de reiniciar la API: ${fmt(h1)}`, pasa: igual(h0, h1) && igual(h0, { oax: 12, tutorAna: 'Lucía Herrera', sesionesAna: 1 }) });

  // 5. PS-D02: reiniciar PostgreSQL y la API; luego down (sin -v) y up.
  await e.reiniciarBdYApi();
  await salud();
  const h2 = await huella();
  await e.bajar(BORRAR);
  await e.subir();
  if (BORRAR) execSync('npx tsx db/migrar.ts', { cwd: SERVIDOR, stdio: 'inherit', env: { ...process.env, DATABASE_URL: e.url } });
  await salud();
  const h3 = await huella();
  casos.push({ id: 'PS-D02', caso: `Reiniciar PostgreSQL y la API; luego bajar y subir todo ${BORRAR ? 'BORRANDO los datos (comprobación de que el caso puede fallar)' : 'sin borrar los datos'}`, esperado: fmt(h0) + ' después de cada reinicio', observado: `tras reiniciar PostgreSQL y la API: ${fmt(h2)} · tras bajar y subir: ${fmt(h3)}`, pasa: igual(h0, h2) && igual(h0, h3) });
} catch (err) {
  casos.push({ id: 'ERROR', caso: 'Ejecución del script', esperado: 'Sin errores', observado: String(err?.message ?? err), pasa: false });
} finally {
  await e.cerrar();
}

const salida = join(AQUI, BORRAR ? 'persistencia-borrando.json' : 'persistencia.json');
writeFileSync(salida, JSON.stringify({ entorno: e.nombre, casos }, null, 2));
for (const c of casos) console.log(`${c.pasa ? 'PASA' : 'FALLA'} ${c.id}: ${c.observado}`);
process.exit(casos.every((c) => c.pasa) ? 0 : 1);
