// Genera Resultados_incremento_servidor.pdf a partir de pruebas/resultados.json (salida de pruebas/ejecutar.mjs).
// Uso: node 05_Incremento_Servidor/_generar_pdf.mjs   (Chrome en la variable CHROME si no está en la ruta común)
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
if (!process.env.CHROME) {
  const rutas = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const r = rutas.find((x) => existsSync(x));
  if (r) process.env.CHROME = r;
}
const { CSS, esc, tabla, htmlAPdf } = await import('../04_Entrega_E3/_pdf.mjs');

const R = JSON.parse(readFileSync(join(AQUI, 'pruebas', 'resultados.json'), 'utf8'));
const v = R.version;
const fecha = new Date(v.fecha).toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'long', timeStyle: 'short' });
const estado = (c) => (c.pasa ? '<span class="ok">Pasa</span>' : '<span class="alta">No pasa</span>');
const filas = (cs) => cs.map((c) => [`<b>${c.id}</b>`, esc(c.caso), esc(c.esperado), esc(c.observado), estado(c)]);
const ENC = ['ID', 'Caso', 'Esperado', 'Observado', 'Resultado'];
const porV = (n) => R.casos.filter((c) => c.verificacion === n);
const resumen = (n) => { const c = porV(n); return `${c.filter((x) => x.pasa).length} de ${c.length}`; };

const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${CSS}
td:nth-child(1) { white-space: nowrap; } td:nth-child(4) { font-size: 8pt; }
code { font-size: 8.5pt; background: #eef2f5; padding: 0 3pt; }</style></head><body>
<h1>Resultados del incremento en servidor</h1>
<p class="sub">Sistema de Seguimiento de Tutorías · Equipo 3 (502 A)</p>
<p class="meta">Verificaciones pendientes al cerrar E3 (acta, sección 10.2): autenticación y permisos por perfil, persistencia en PostgreSQL y reversión completa de una importación que falla a mitad del proceso. Todos los datos son ficticios.</p>

<div class="${R.pasan === R.total ? 'hecho' : 'pide'}"><b>${R.pasan} de ${R.total} casos pasan.</b>
Autenticación ${resumen('Autenticación')} · Permisos ${resumen('Permisos')} · Persistencia ${resumen('Persistencia')} · Importación ${resumen('Importación')}.
Regresión de E3: ${R.regresion.filter((c) => c.pasa).length} de ${R.regresion.length}. Suites completas: unitarias ${R.suites.unitarias}; e2e ${R.suites.e2e}.</div>

<h2>1. Versión probada</h2>
${tabla(['Dato', 'Valor'], [
  ['Tag', v.tag ? `<code>${esc(v.tag)}</code>` : 'Sin tag (solo commit)'],
  ['Commit', `<code>${esc(v.commit)}</code>`],
  ['Fecha de ejecución', esc(fecha)],
  ['Fecha de referencia de las reglas', '<code>2026-11-03T12:00</code> (America/Mexico_City), la misma de E3'],
  ['Persistencia probada con', esc(R.entornoPersistencia ?? '—')],
])}
<p>El ejecutor se niega a correr si hay cambios sin commit, así que estos resultados corresponden exactamente a ese commit.</p>

<h2>2. Cómo reproducir</h2>
<ol>
<li>Con Docker: <code>cd 05_Incremento_Servidor</code> y <code>docker compose up -d db</code>. Sin Docker: <code>cd 05_Incremento_Servidor/servidor</code>, <code>npm install</code> y <code>npm run db:local</code> (PostgreSQL 16 en el puerto 5432).</li>
<li>En la raíz del repositorio, con el árbol limpio: <code>node 05_Incremento_Servidor/pruebas/ejecutar.mjs</code>. Corre las pruebas unitarias, las e2e contra PostgreSQL real y la prueba de persistencia con reinicios, y genera <code>pruebas/RESULTADOS.md</code> y <code>pruebas/resultados.json</code>.</li>
<li>Este PDF: <code>node 05_Incremento_Servidor/_generar_pdf.mjs</code>.</li>
</ol>
<p>Cuentas de prueba (contraseña común <code>Prueba2026!</code>): carla.jimenez (estudiante), lucia.herrera y raul.mendoza (tutores OAX), marina.solis (tutora PUE), coord.oax, coord.pue y coord.nacional, todas <code>@mixteca.edu.mx</code>.</p>

<h2>3. Resultados por verificación</h2>
<h3>3.1 Autenticación</h3>${tabla(ENC, filas(porV('Autenticación')))}
<h3>3.2 Permisos por perfil</h3>
<p>Un expediente fuera de alcance y una matrícula inexistente dan la misma respuesta (<code>404 «Sin acceso»</code>), para no revelar si el estudiante existe. Cada endpoint valida rol y alcance en el servidor.</p>
${tabla(ENC, filas(porV('Permisos')))}
<h3>3.3 Persistencia en PostgreSQL</h3>
<p>Huella comparada: total de estudiantes de OAX, tutor de Ana Cruz López y número de sesiones de Ana. Además se comprobó que el caso detecta una pérdida de datos: al borrar los datos en lugar de solo detener los servicios, PS-D02 reporta «No pasa».</p>
${tabla(ENC, filas(porV('Persistencia')))}
<h3>3.4 Importación con reversión completa</h3>
<p>La confirmación inserta todas las filas en una sola transacción. Ante cualquier falla se revierte todo (ROLLBACK), incluido el registro de la bitácora. La validación entrega un identificador de un solo uso.</p>
${tabla(ENC, filas(porV('Importación')))}

<h2>4. Regresión de E3 en la API</h2>
<p>Reglas ya aceptadas en E3, repetidas en el servidor como regresión, no como verificación nueva.</p>
${tabla(ENC, filas(R.regresion))}

<h2>5. Limitaciones</h2>
<ul>
<li><b>Persistencia sin contenedores en esta ejecución.</b> La PC donde se generó la evidencia no tiene Docker. PS-D01 y PS-D02 reiniciaron procesos reales de PostgreSQL 16 y de la API sobre un directorio de datos persistente. Con Docker, el mismo script usa <code>docker compose</code> y el volumen <code>tutorias_datos</code>; esa variante no se ejecutó aquí.</li>
<li><b>Falla simulada.</b> PS-I03 provoca la falla con una variable que solo se respeta en modo de prueba (<code>FALLA_IMPORTACION_TRAS_FILAS</code>). No es una caída real del servidor ni de la red.</li>
<li><b>Sin interfaz web conectada.</b> Este incremento entrega la API. La interfaz conectada, los reportes, las correcciones con bitácora, los aportes del estudiante y la confirmación de cumplimiento se planean aparte; sus reglas siguen probadas en el v3 aceptado.</li>
<li><b>Fecha fija.</b> Las pruebas usan la fecha de referencia de E3. Sin la variable <code>FECHA_REFERENCIA</code>, la API usa la fecha vigente (RNF-08).</li>
</ul>
</body></html>`;

const salida = join(AQUI, 'Resultados_incremento_servidor.pdf');
await htmlAPdf(html, salida, 'Sistema de Seguimiento de Tutorías · Resultados del incremento en servidor');
console.log('PDF generado:', salida);
