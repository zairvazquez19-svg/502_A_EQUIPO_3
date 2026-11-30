// PostgreSQL 16 local sin Docker (binarios oficiales vía embedded-postgres).
// Mismo usuario, bases y puerto que docker-compose.yml. Los datos persisten en .pgdatos/.
import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../.pgdatos', import.meta.url));
const nuevo = !existsSync(dir);
const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'tutorias', password: 'tutorias', port: 5432, persistent: true,
  initdbFlags: ['--encoding=UTF8', '--no-locale'] });
if (nuevo) await pg.initialise();
await pg.start();
if (nuevo) { await pg.createDatabase('tutorias'); await pg.createDatabase('tutorias_prueba'); }
console.log('PostgreSQL 16 listo en localhost:5432 (bases tutorias y tutorias_prueba)');
const parar = async () => { await pg.stop(); process.exit(0); };
process.on('SIGINT', parar); process.on('SIGTERM', parar);
setInterval(() => {}, 1 << 30);
