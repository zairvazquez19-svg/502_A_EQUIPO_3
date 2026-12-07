// Demostración en vivo de la API (escenario 6 del guion): inicio de sesión, permisos por perfil,
// importación transaccional y persistencia. Solo hace peticiones HTTP a la API, como lo haría la interfaz.
//
// Antes (ver 06_Presentacion_Final/GUION_DEMO.md):
//   terminal 1:  cd 05_Incremento_Servidor/servidor && npm run db:local
//   terminal 2:  cd 05_Incremento_Servidor/servidor && export DATABASE_URL=postgres://tutorias:tutorias@localhost:5432/tutorias \
//                JWT_SECRETO=demo FECHA_REFERENCIA=2026-11-03T12:00 && npm run db:preparar && npm run build && npm start
//
// Uso (desde la raíz del repositorio):
//   node 06_Presentacion_Final/demo_api.mjs            demostración completa, con pausas (Enter para seguir)
//   node 06_Presentacion_Final/demo_api.mjs --sin-pausa  sin pausas
//   node 06_Presentacion_Final/demo_api.mjs --huella     solo la huella de datos (después de reiniciar la API o PostgreSQL)

import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const API = process.env.API ?? 'http://localhost:3000';
const DATOS = new URL('../05_Incremento_Servidor/servidor/test/datos/', import.meta.url);
const csv = (n) => readFileSync(new URL(n, DATOS), 'utf8');
const args = new Set(process.argv.slice(2));
const PAUSA = !args.has('--sin-pausa') && !args.has('--huella');
const CLAVE = 'Prueba2026!';
const correo = (u) => `${u}@mixteca.edu.mx`;

const rl = PAUSA ? createInterface({ input: process.stdin, output: process.stdout }) : null;
const pausa = async () => { if (rl) await rl.question('\n   (Enter para continuar) '); };
const titulo = (t) => console.log(`\n━━━ ${t} ━━━`);
const linea = (ok, texto) => console.log(`   ${ok ? '✔' : '✘'} ${texto}`);

async function pedir(metodo, ruta, { token, json, texto } = {}) {
  const h = {};
  if (token) h.authorization = `Bearer ${token}`;
  let body;
  if (json !== undefined) { h['content-type'] = 'application/json'; body = JSON.stringify(json); }
  if (texto !== undefined) { h['content-type'] = 'text/csv'; body = texto; }
  const r = await fetch(API + ruta, { method: metodo, headers: h, body });
  let cuerpo = null;
  try { cuerpo = await r.json(); } catch { /* sin cuerpo */ }
  return { estado: r.status, cuerpo };
}
const entrar = async (u, clave = CLAVE) => pedir('POST', '/auth/entrar', { json: { correo: correo(u), contrasena: clave } });
const token = async (u) => (await entrar(u)).cuerpo.token;

async function huella() {
  const t = await token('coord.oax');
  const lista = (await pedir('GET', '/estudiantes', { token: t })).cuerpo;
  const oax = lista.filter((e) => e.campus === 'OAX').length;
  const ana = lista.find((e) => e.matricula === '00260105');
  const exp = ana ? (await pedir('GET', '/estudiantes/OAX/00260105', { token: t })).cuerpo : null;
  return { oax, tutorAna: ana?.tutor ?? '(Ana no existe)', sesionesAna: exp?.sesiones?.length ?? 0 };
}

try {
  const salud = await pedir('GET', '/salud');
  if (salud.estado !== 200) throw new Error();
} catch {
  console.error(`La API no responde en ${API}. Arráncala primero (ver el encabezado de este archivo).`);
  process.exit(1);
}

if (args.has('--huella')) {
  titulo('Huella de datos (persistencia)');
  console.log('  ', await huella());
  process.exit(0);
}

/* ---------- 1. Autenticación ---------- */
titulo('1. Inicio de sesión por perfil (RNF-01)');
for (const u of ['carla.jimenez', 'lucia.herrera', 'coord.oax', 'coord.nacional']) {
  const r = await entrar(u);
  const us = r.cuerpo?.usuario ?? {};
  linea(r.estado === 200, `${correo(u)} → ${r.estado} · rol ${us.rol} · campus ${us.campus ?? 'toda la red'}`);
}
const mala = await entrar('coord.oax', 'otra-clave');
linea(mala.estado === 401, `contraseña incorrecta → ${mala.estado} «${mala.cuerpo?.mensaje}»`);
const sinToken = await pedir('GET', '/estudiantes');
linea(sinToken.estado === 401, `consulta sin iniciar sesión → ${sinToken.estado}`);
await pausa();

/* ---------- 2. Permisos ---------- */
titulo('2. Permisos por perfil: cada petición se valida en el servidor (SRS §7)');
const tCarla = await token('carla.jimenez'), tLucia = await token('lucia.herrera');
const tOax = await token('coord.oax'), tNac = await token('coord.nacional');
const listaCarla = (await pedir('GET', '/estudiantes', { token: tCarla })).cuerpo;
linea(listaCarla.length === 1, `Carla (estudiante) ve ${listaCarla.length} expediente: el suyo (${listaCarla.map((e) => e.matricula).join(', ')})`);
const diego = await pedir('GET', '/estudiantes/OAX/00260103', { token: tCarla });
linea(diego.estado === 404, `Carla abre el expediente de Diego → ${diego.estado} «${diego.cuerpo?.mensaje}»`);
const pue = await pedir('GET', '/estudiantes/PUE/00250201', { token: tOax });
linea(pue.estado === 404, `Coordinación OAX abre un expediente de PUE → ${pue.estado} «${pue.cuerpo?.mensaje}»`);
const impTutor = await pedir('POST', '/importaciones/estudiantes/validar', { token: tLucia, texto: csv('estudiantes_oax_corregido.csv') });
linea(impTutor.estado === 403, `Lucía (tutora) intenta importar → ${impTutor.estado} «${impTutor.cuerpo?.mensaje}»`);
const asgNac = await pedir('POST', '/estudiantes/VER/00250301/asignacion', { token: tNac, json: { tutorId: 1, motivo: 'prueba' } });
linea(asgNac.estado === 403, `Coordinación nacional intenta asignar tutor → ${asgNac.estado} «${asgNac.cuerpo?.mensaje}»`);
await pausa();

/* ---------- 3. Importación ---------- */
titulo('3. Importación de estudiantes: todo o nada (RF-IMP-07, RF-IMP-08, RNF-02)');
const yaImportado = (await pedir('GET', '/estudiantes/OAX/00260105', { token: tOax })).estado === 200;
if (yaImportado) {
  console.log('   Ana Cruz López ya existe: esta base ya se usó en una demostración anterior.');
  console.log('   Para empezar de cero: npm run db:preparar (en 05_Incremento_Servidor/servidor) y vuelve a correr este script.');
} else {
  const malo = await pedir('POST', '/importaciones/estudiantes/validar', { token: tOax, texto: csv('estudiantes_oax_con_errores.csv') });
  linea(malo.estado === 422, `archivo con errores → ${malo.estado}, ${malo.cuerpo?.errores?.length} errores; total OAX ${malo.cuerpo?.totalAntes} → ${malo.cuerpo?.totalDespues}`);
  for (const e of (malo.cuerpo?.errores ?? []).slice(0, 3)) console.log(`       fila ${e.fila} · ${e.campo} · ${e.motivo}`);
  const v = await pedir('POST', '/importaciones/estudiantes/validar', { token: tOax, texto: csv('estudiantes_oax_corregido.csv') });
  linea(v.estado === 200, `archivo corregido → ${v.estado}, ${v.cuerpo?.filas} filas válidas (aún no se guarda nada)`);
  const c1 = await pedir('POST', `/importaciones/${v.cuerpo.validacionId}/confirmar`, { token: tOax });
  linea(c1.estado === 200, `confirmar → ${c1.estado}; total OAX ${c1.cuerpo?.totalAntes} → ${c1.cuerpo?.totalDespues}, en una sola transacción`);
  const c2 = await pedir('POST', `/importaciones/${v.cuerpo.validacionId}/confirmar`, { token: tOax });
  linea(c2.estado === 409, `confirmar otra vez (doble clic) → ${c2.estado} «${c2.cuerpo?.mensaje}»`);
  console.log('   La reversión ante una falla a mitad del proceso se muestra con su prueba (PS-I03):');
  console.log('   cd 05_Incremento_Servidor/servidor && npx jest --config jest.e2e.config.js --verbose -t "PS-I0[34]"');
}
await pausa();

/* ---------- 4. Asignación, sesión y huella para la persistencia ---------- */
titulo('4. Ana: asignar tutora y registrar una sesión; luego reiniciar (RNF-05)');
const ana = (await pedir('GET', '/estudiantes/OAX/00260105', { token: tOax })).cuerpo;
if (ana?.estudiante && !ana.estudiante.tutor) {
  const lucia = (await pedir('GET', '/tutores', { token: tOax })).cuerpo.find((t) => t.nombre === 'Lucía Herrera');
  const a = await pedir('POST', '/estudiantes/OAX/00260105/asignacion', { token: tOax, json: { tutorId: lucia.id, motivo: 'Asignación inicial' } });
  linea(a.estado === 200, `Coordinación OAX asigna a Lucía Herrera → ${a.estado}`);
  const s = await pedir('POST', '/estudiantes/OAX/00260105/sesiones', { token: tLucia, json: { fecha: '2026-11-03', hora: '10:00', resultado: 'asistió', modalidad: 'Presencial', tema: 'Primera sesión', observaciones: 'Plan de estudio semanal' } });
  linea(s.estado === 201, `Lucía registra la sesión «asistió» de Ana → ${s.estado}`);
}
console.log('   Huella antes de reiniciar:', await huella());
console.log('\n   Ahora detén la API (Ctrl+C en la terminal 2) y, si quieres, también PostgreSQL (terminal 1).');
console.log('   Arráncalos otra vez y corre:  node 06_Presentacion_Final/demo_api.mjs --huella');
console.log('   La huella debe ser la misma.');
rl?.close();
