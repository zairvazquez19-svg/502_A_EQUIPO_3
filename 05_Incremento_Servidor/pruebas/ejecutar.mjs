// Corre todas las pruebas del incremento en servidor y genera la evidencia para la clienta:
// pruebas/resultados.json y pruebas/RESULTADOS.md (lo esperado y lo observado de cada caso).
// Uso: node 05_Incremento_Servidor/pruebas/ejecutar.mjs   (el árbol de trabajo debe estar limpio)
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const SERVIDOR = join(RAIZ, 'servidor');
const git = (c) => execSync('git ' + c, { cwd: RAIZ, encoding: 'utf8' }).trim();
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 1. Versión probada: exactamente un commit ---------- */
// Cambios en archivos versionados, o archivos nuevos dentro del incremento, impiden ejecutar.
// Los archivos que este mismo proceso genera (evidencia y PDF) no cuentan.
const GENERADOS = /(pruebas\/(resultados\.json|RESULTADOS\.md|persistencia(-borrando)?\.json)|Resultados_incremento_servidor\.pdf)$/;
const sucio = [git('status --porcelain --untracked-files=no'), git('status --porcelain -- .')]
  .join('\n').split('\n').filter((l) => l.trim() && !GENERADOS.test(l)).join('\n');
if (sucio) {
  console.error('El árbol de trabajo tiene cambios sin commit. La versión probada debe ser exactamente un commit:\n' + sucio);
  process.exit(1);
}
const commit = git('rev-parse HEAD');
let tag = null;
try { tag = git('describe --tags --exact-match HEAD'); } catch { /* commit sin tag */ }
const version = { tag, commit, fecha: new Date().toISOString() };
console.log(`Versión probada: ${tag ?? '(sin tag)'} · ${commit}`);

/* ---------- 2. PostgreSQL para las pruebas (puerto 5432) ---------- */
const puertoAbierto = () => new Promise((r) => { const s = connect(5432, '127.0.0.1'); s.once('connect', () => { s.end(); r(true); }); s.once('error', () => r(false)); });
let bdLocal = null;
if (!(await puertoAbierto())) {
  let docker = false;
  try { execSync('docker info', { stdio: 'ignore' }); docker = true; } catch { /* sin Docker */ }
  if (docker) execSync('docker compose up -d --wait db', { cwd: RAIZ, stdio: 'inherit' });
  else {
    bdLocal = spawn(process.execPath, ['db/local.mjs'], { cwd: SERVIDOR, stdio: 'ignore' });
    for (let i = 0; i < 120 && !(await puertoAbierto()); i++) await esperar(500);
  }
}

/* ---------- 3. Jest (unitarias y e2e) y persistencia ---------- */
const OBS = join(SERVIDOR, 'test', 'observado.json');
rmSync(OBS, { force: true });
const jest = (config, salida) => {
  try { execSync(`npx jest --config ${config} --runInBand --json --outputFile="${salida}"`, { cwd: SERVIDOR, stdio: ['ignore', 'ignore', 'inherit'] }); } catch { /* el JSON registra las fallas */ }
  return JSON.parse(readFileSync(salida, 'utf8'));
};
const TMP = join(SERVIDOR, 'dist');
execSync('npm run build', { cwd: SERVIDOR, stdio: 'ignore' });
const unit = jest('jest.config.js', join(TMP, 'jest-unit.json'));
const e2e = jest('jest.e2e.config.js', join(TMP, 'jest-e2e.json'));
if (bdLocal) bdLocal.kill();
const observado = existsSync(OBS) ? JSON.parse(readFileSync(OBS, 'utf8')) : {};

let persistencia = { casos: [] };
try { execSync('node pruebas/persistencia.mjs', { cwd: RAIZ, stdio: 'inherit' }); } catch { /* el JSON registra las fallas */ }
persistencia = JSON.parse(readFileSync(join(AQUI, 'persistencia.json'), 'utf8'));

/* ---------- 4. Tabla de casos del plan ---------- */
const CASOS = [
  ['PS-A01', 'Autenticación', 'Entrar con cada una de las 7 cuentas de prueba', '200, token con el rol y el alcance correctos'],
  ['PS-A02', 'Autenticación', 'Contraseña incorrecta y correo inexistente', '401 con el mismo mensaje en ambos: «Correo o contraseña incorrectos»'],
  ['PS-A03', 'Autenticación', 'Petición sin token, con token alterado y con token vencido', '401 en los tres'],
  ['PS-A04', 'Autenticación', 'Contraseñas en la base de datos', 'Ninguna en texto plano; todas con hash $2 de bcrypt'],
  ['PS-P01', 'Permisos', 'Estudiante: Carla consulta su expediente y el de Diego', 'El suyo 200; el de Diego 404 «Sin acceso»; su lista tiene 1 expediente'],
  ['PS-P02', 'Permisos', 'Tutor: tras el cambio de tutor de Carla, Raúl la consulta (CA-06)', '404 «Sin acceso»; Lucía 200'],
  ['PS-P03', 'Permisos', 'Tutor: intenta importar un CSV', '403'],
  ['PS-P04', 'Permisos', 'Coord. campus: OAX importa un CSV de PUE y consulta un estudiante de PUE', 'Importación rechazada (campus de otra sede); consulta 404 «Sin acceso»'],
  ['PS-P05', 'Permisos', 'Coord. campus: OAX intenta registrar una sesión', '403'],
  ['PS-P06', 'Permisos', 'Coord. nacional: consulta un expediente de VER e intenta asignar tutor, importar y registrar una sesión', 'Consulta 200; las tres escrituras 403'],
  ['PS-P07', 'Permisos', 'Alcance: OAX asigna a una estudiante de OAX una tutora de PUE (P-02)', '422 «El tutor debe ser de la misma sede que el estudiante.»'],
  ['PS-P08', 'Permisos', 'Tutor: Lucía registra una sesión de Carla cuando el tutor activo es Raúl', '403 «Solo el tutor activo registra sesiones.»'],
  ['PS-D01', 'Persistencia', 'Importar, asignar y registrar una sesión; reiniciar la API', 'Los datos siguen iguales'],
  ['PS-D02', 'Persistencia', 'Reiniciar PostgreSQL y la API; bajar y subir todo sin borrar los datos', 'Los datos siguen iguales'],
  ['PS-I01', 'Importación', 'CSV de estudiantes con errores (CA-01)', '422 con 7 errores (fila, campo, motivo); total OAX 8 → 8'],
  ['PS-I02', 'Importación', 'CSV corregido: validar y confirmar (CA-02)', 'Total OAX 8 → 12; 4 pendientes de asignación; matrícula 00260105 con ceros'],
  ['PS-I03', 'Importación', 'Falla simulada a mitad del proceso, después de insertar 2 de 4 filas', '500; total 8 → 8; ninguna fila nueva; sin registro en la bitácora'],
  ['PS-I04', 'Importación', 'Conflicto de unicidad al confirmar: otra conexión inserta 00260109 entre validar y confirmar', '409 «El estudiante 00260109 ya existe…»; total 9 → 9; ninguna fila del archivo'],
  ['PS-I05', 'Importación', 'Confirmar dos veces la misma validación', 'Una 200 y la otra 409; total 12, sin duplicados'],
  ['PS-I06', 'Importación', 'Antecedentes con errores y luego corregidos (CA-03/04)', '7 errores, 13 → 13; luego 13 → 17'],
];
const REGRESION = [
  ['CA-11', 'Cancelación del estudiante con aviso posterior al inicio', '422; se indica registrar «no asistió»; la sesión no se agrega'],
  ['CA-16', 'P-03: acuerdos con fecha límite de ayer, de hoy y futura', 'Ayer 422; hoy y futura 201; el acuerdo vencido de Mario se conserva'],
  ['P-01', 'Antecedente del periodo en curso (2026-2)', 'Se rechaza: solo periodos concluidos'],
];

const pruebas = [...unit.testResults, ...e2e.testResults].flatMap((r) => r.assertionResults);
function deJest(id) {
  const its = pruebas.filter((a) => a.title.startsWith(id + ' '));
  const pasa = its.length > 0 && its.every((a) => a.status === 'passed');
  const fallas = its.filter((a) => a.status !== 'passed').map((a) => `FALLA «${a.title}»: ${(a.failureMessages[0] ?? '').split('\n')[0]}`);
  return { pasa, observado: [observado[id], ...fallas].filter(Boolean).join(' · ') || 'Sin observación (el caso no se ejecutó)' };
}
const casos = CASOS.map(([id, verificacion, caso, esperado]) => {
  if (id.startsWith('PS-D')) {
    const p = persistencia.casos.find((c) => c.id === id);
    const error = persistencia.casos.find((c) => c.id === 'ERROR');
    return { id, verificacion, caso, esperado, observado: p?.observado ?? error?.observado ?? 'No se ejecutó', pasa: !!p?.pasa };
  }
  return { id, verificacion, caso, esperado, ...deJest(id) };
});
const regresion = REGRESION.map(([id, caso, esperado]) => ({ id, caso, esperado, ...deJest(id) }));
const resultados = {
  version, entornoPersistencia: persistencia.entorno,
  total: casos.length, pasan: casos.filter((c) => c.pasa).length, casos,
  regresion,
  suites: { unitarias: `${unit.numPassedTests} de ${unit.numTotalTests}`, e2e: `${e2e.numPassedTests} de ${e2e.numTotalTests}` },
};
writeFileSync(join(AQUI, 'resultados.json'), JSON.stringify(resultados, null, 2) + '\n');

/* ---------- 5. RESULTADOS.md ---------- */
const celda = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const tabla = (filas) => ['| ID | Caso | Esperado | Observado | Resultado |', '|---|---|---|---|---|',
  ...filas.map((c) => `| ${c.id} | ${celda(c.caso)} | ${celda(c.esperado)} | ${celda(c.observado)} | ${c.pasa ? '✅ Pasa' : '❌ No pasa'} |`)].join('\n');
const md = `# Resultados del incremento en servidor

**Versión probada:** ${tag ? `\`${tag}\` · ` : ''}commit \`${commit}\` · ${version.fecha}

**Resultado:** ${resultados.pasan} de ${resultados.total} casos de las tres verificaciones pasan. Suites completas: unitarias ${resultados.suites.unitarias}; e2e ${resultados.suites.e2e}.

Generado con \`node 05_Incremento_Servidor/pruebas/ejecutar.mjs\`. Fecha de referencia de las pruebas: 2026-11-03T12:00 (America/Mexico_City). Persistencia: ${persistencia.entorno}.

${['Autenticación', 'Permisos', 'Persistencia', 'Importación'].map((v) => `## ${v}\n\n${tabla(casos.filter((c) => c.verificacion === v))}`).join('\n\n')}

## Regresión de E3 en la API

${tabla(regresion)}
`;
writeFileSync(join(AQUI, 'RESULTADOS.md'), md);
console.log(`\n${resultados.pasan} de ${resultados.total} casos pasan · regresión ${regresion.filter((c) => c.pasa).length} de ${regresion.length} · unitarias ${resultados.suites.unitarias} · e2e ${resultados.suites.e2e}`);
process.exit(resultados.pasan === resultados.total && regresion.every((c) => c.pasa) ? 0 : 1);
