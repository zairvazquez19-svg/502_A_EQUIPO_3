# Guion de la demostración (unos 12 minutos)

**Para el equipo 3.** Son los pasos exactos de la demostración del 10 de diciembre. La clienta pidió **un solo recorrido de Ana Cruz López en la interfaz conectada a la API**: iniciar sesión con cada perfil, seguir el mismo expediente de la importación al seguimiento, volver a iniciar sesión para comprobar que se conserva y mostrar que el servidor rechaza a un perfil sin permiso. Este guion es ese recorrido, con un escenario final de reversión y el cierre.

**Versión que se demuestra:** `v8.0-final` (commit `6b43951`), la misma de las pruebas del PDF. No hay que demostrar desde otro commit.

**Respaldo:** cada paso corresponde a un paso del recorrido automático (RC-01 a RC-17, sección 2.4 del PDF). Si algo falla en vivo, se muestra esa tabla y las capturas.

## Antes de empezar (15 minutos antes)

1. En la máquina de la presentación, desde la raíz del repositorio:
   ```bash
   git fetch --tags && git checkout v8.0-final
   ```
2. Abre dos terminales en `05_Incremento_Servidor/servidor`:
   - **Terminal 1 (base de datos):** `npm ci` (solo la primera vez) y luego `npm run db:local`. Déjala abierta.
   - **Terminal 2 (API):**
     ```bash
     export DATABASE_URL=postgres://tutorias:tutorias@localhost:5432/tutorias JWT_SECRETO=demo FECHA_REFERENCIA=2026-11-03T12:00
     npm run db:preparar && npm run build && npm start
     ```
     `db:preparar` deja la base limpia. **Si ensayaron con esa base, vuelvan a correrlo** para empezar de cero.
3. Abre Chrome en **`http://localhost:3000/app/`**. Debe aparecer la pantalla de inicio de sesión y el aviso **«Modo conectado a la API»**. Si el aviso dice «Atención» por la fecha, la API no se arrancó con `FECHA_REFERENCIA=2026-11-03T12:00`.
4. Ten a la mano: la contraseña de todas las cuentas es **`Prueba2026!`** y los correos terminan en **`@mixteca.edu.mx`**.
5. Para el escenario 2, ten lista una tercera terminal en `05_Incremento_Servidor/servidor`.

## Escenario 1 · Recorrido de Ana en la interfaz conectada (unos 9 minutos)

Hay que decirlo en voz alta al empezar: **cada perfil inicia sesión con su propia cuenta, y el servidor valida cada acción y la guarda en PostgreSQL.**

| # | Tiempo | Perfil (cuenta) | Qué se hace en pantalla | Qué se debe ver | Regla o requisito | Prueba |
|---|---|---|---|---|---|---|
| 1 | 30 s | Sin sesión | Mostrar la pantalla de inicio de sesión. Entrar con `coord.oax` y una contraseña equivocada; después con la correcta | Primero «Correo o contraseña incorrectos». Después «Sesión: Coordinación OAX · Coordinación de campus · OAX» y 8 estudiantes de OAX | RNF-01 | RC-01, RC-02 |
| 2 | 1.5 min | Coordinación OAX (`coord.oax`) | **Tarea 1.** Pestaña **Importar CSV** → **Cargar estudiantes_oax_con_errores.csv** → **Validar archivo**. Luego **Cargar estudiantes_oax_corregido.csv** → **Validar archivo** → **Confirmar e importar** | Con errores: rechazado con **7 errores**, el total sigue en 8. Corregido: **total 8 → 12** | Todo o nada; RF-IMP; CA-01, CA-02 | RC-03 |
| 3 | 1 min | Coordinación OAX | **Tarea 2.** Lo mismo con **antecedentes_oax_con_errores.csv** y **antecedentes_oax_corregido.csv** (segundo botón **Validar archivo**) | Con errores: 7 errores, sigue en 13. Corregido: **13 → 17** | RF-IMP; CA-03, CA-04 | RC-04 |
| 4 | 1 min | Coordinación OAX | **Tarea 3.** Pestaña **Estudiantes** → **Ana Cruz López** (aparece como «Pendiente de asignación») → tutora **Lucía Herrera**, motivo vacío → **Guardar asignación**. Luego motivo **«Asignación inicial»** → **Guardar asignación** | Sin motivo: «El motivo es obligatorio.» Con motivo: «tutor: Lucía Herrera» y una fila en **Historial de asignaciones** | Motivo obligatorio; RF-ASG-01 a 03; CA-05 | RC-05 |
| 5 | 30 s | Tutora Lucía Herrera (`lucia.herrera`) | **Cerrar sesión** → entrar como `lucia.herrera` | Ana está en su lista. No tiene las pestañas de la coordinación | RNF-01 | RC-06 |
| 6 | 1.5 min | Tutora Lucía Herrera | **Tarea 4.** Abrir a Ana → sesión del **2026-11-03 a las 10:00**, **asistió**, **Presencial**, tema **«Primera sesión»** → **Guardar sesión**. Acuerdo **«Entregar plan de estudio semanal»** con límite **2026-11-02** → **Agregar acuerdo**; luego con **2026-11-17** → **Agregar acuerdo**. Seguimiento **2026-11-17** → **Guardar fecha** | «Sesión guardada.» El acuerdo con fecha de ayer se rechaza: «La fecha límite debe ser hoy (2026-11-03) o posterior…». Con el 17: «Acuerdo registrado.» y estado **Pendiente**. «Próximo seguimiento: 2026-11-17» | RF-SES-01, RF-ACU-01, CA-16, RF-SES-05 | RC-07, RC-08, RC-09 |
| 7 | 1 min | **Tutor sin permiso:** Raúl Mendoza (`raul.mendoza`) | **Cerrar sesión** → entrar como `raul.mendoza` → en **Abrir expediente por matrícula** escribir **00260105** → **Abrir** | Ana no está en su lista. La pantalla dice **«Sin acceso»** y «El servidor rechazó la consulta… 404». No aparece ningún dato de Ana | **Rechazo del servidor**; RNF-01, RF-ASG-04, CA-06 | RC-10 (captura en el PDF) |
| 8 | 1 min | — | **Cerrar sesión.** **Reiniciar la API:** en la terminal 2, **Ctrl+C** y luego `npm start`. Recargar la página | La API vuelve a arrancar y la página pide iniciar sesión; los datos siguen en PostgreSQL | RNF-05 | — |
| 9 | 1 min | Tutora Lucía Herrera y luego Coordinación OAX | **Tarea 5.** Entrar como `lucia.herrera` → abrir a Ana. Después **Cerrar sesión** → `coord.oax` → Ana (historial) → pestaña **Bitácora** | Ana conserva tutora, sesión, acuerdo «Pendiente» y seguimiento del 17 nov. El historial dice «Asignación inicial». La bitácora tiene las dos importaciones, la asignación, la sesión, el acuerdo y el seguimiento | **Persistencia**; RNF-05, RNF-03 | RC-12 (captura en el PDF), RC-13 |

### Funciones del alcance que pidió la clienta (si hay tiempo; si no, se mencionan con el PDF)

| # | Tiempo | Perfil | Qué se hace | Qué se debe ver | Requisito | Prueba |
|---|---|---|---|---|---|---|
| 10 | 30 s | Coordinación OAX | Pestaña **Reportes** → filtro de tutora **Lucía Herrera** | 11 activos y 3 sin tutor; Ana ya no está en «Pendientes de asignación». Con el filtro solo aparecen estudiantes de Lucía | RF-REP-01, RF-REP-02 | RC-14 |
| 11 | 45 s | Tutora Lucía Herrera | Ana → **Confirmar cumplimiento** sin evidencia → **Confirmar**; luego evidencia «Plan de estudio entregado» → **Confirmar**. En la sesión: **Corregir** → «Llegó puntual; plan acordado» → **Guardar corrección** | Sin evidencia: «La evidencia breve es obligatoria.» Con evidencia: «Cumplido 2026-11-03». La corrección se guarda | RF-ACU-02, RF-AUD-01, RF-AUD-03 | RC-15 |
| 12 | 30 s | Estudiante Carla Jiménez (`carla.jimenez`) | En su acuerdo, escribir «Ya subí mi horario actualizado» → **Aportar** | Solo ve su expediente. «Aporte enviado. El estado del acuerdo no cambia; lo confirma tu tutor.» | RF-ACU-03 | RC-16 |
| 13 | 30 s | Coordinación nacional (`coord.nacional`) | Pestaña **Resumen nacional** y luego **Bitácora** | El resumen no muestra nombres ni matrículas. La bitácora tiene la corrección con su autor y el cumplimiento | RF-REP-01, RNF-04, CA-14 | RC-17 |

## Escenario 2 · Reversión de una importación que falla a mitad (1 minuto)

Esto no se puede provocar desde la interfaz, porque la falla es simulada. Se muestra con las pruebas de la API, en la tercera terminal:

```bash
npx jest --config jest.e2e.config.js --verbose -t "PS-I0[34]"
```

**Qué decir:** la falla ocurre después de insertar 2 de 4 filas, y la transacción deshace todo. El total sigue igual (RNF-02). Pasan PS-I03 y PS-I04.

## Cierre (30 segundos)

Mostrar la portada del PDF: **17 de 17** pasos del recorrido conectado, **16 de 16** criterios de aceptación, **50 de 50** casos del v3 y **20 de 20** del servidor, todos sobre `v8.0-final`.

## Qué decir de lo que falta

Mejor decirlo nosotros antes de que lo pregunten. Está en la sección 5 del PDF:

- **La API no está publicada en un servidor (L-01).** La interfaz conectada funciona al ejecutar la API de forma local. El enlace de GitHub Pages abre la misma interfaz en modo demostrativo, sin inicio de sesión real.
- **RNF-07 (interfaz responsiva) no tiene prueba automática.** Se revisa a mano.
- **La interfaz usa una fecha fija, el 3 nov 2026 (L-04),** para que los resultados se puedan repetir.

## Si algo sale mal

| Problema | Qué hacer |
|---|---|
| Datos de un ensayo anterior (por ejemplo, el total no es 8) | Detener la API, `npm run db:preparar` y `npm start` |
| La página no abre en `localhost:3000/app/` | Revisar que la terminal 2 diga que la API está escuchando, y que la terminal 1 siga abierta |
| Un paso falla en vivo | Mostrar la tabla de la sección 2.4 del PDF (RC-01 a RC-17) y sus capturas |

## Reparto

| Parte | Quién |
|---|---|
| Introducción y alcance (30 s) | _por definir_ |
| Pasos 1 a 4: coordinación, importación y asignación | _por definir_ |
| Pasos 5 a 7: tutora y rechazo sin permiso | _por definir_ |
| Pasos 8 y 9: reinicio y persistencia | _por definir_ |
| Pasos 10 a 13, escenario 2, pendientes y cierre | _por definir_ |
