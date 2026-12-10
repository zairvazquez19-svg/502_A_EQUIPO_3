# Guion de la demostración (8 minutos)

**Para el equipo 3.** Son los pasos exactos de la demostración del 10 de diciembre. La clienta pidió **un solo recorrido de Ana Cruz López en la interfaz conectada a la API**: iniciar sesión con cada perfil, seguir el mismo expediente de la importación al seguimiento, volver a iniciar sesión para comprobar que se conserva y mostrar que el servidor rechaza a un perfil sin permiso. Este guion es solo ese recorrido. Las demás funciones se mencionan al cierre con el PDF.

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
5. Ten abierto `06_Presentacion_Final/502_A_3.pdf` en la portada, para el cierre.
6. **Para RNF-07 (paso 2b):** prueba antes que en Chrome se abren las herramientas de desarrollo con **Cmd+Opt+I** (en Windows, **F12**) y la vista de teléfono con **Cmd+Shift+M** (**Ctrl+Shift+M**). Deja elegido **iPhone 12 Pro** (390 × 844) y vuelve a cerrar las herramientas.

## Recorrido de Ana en la interfaz conectada

Al empezar hay que decir: **cada perfil inicia sesión con su propia cuenta, y el servidor valida cada acción y la guarda en PostgreSQL.**

| # | Tiempo | Perfil (cuenta) | Qué se hace en pantalla | Qué se debe ver | Requisito | Prueba |
|---|---|---|---|---|---|---|
| 0 | 20 s | — | Presentación: qué es el sistema y que se va a seguir el expediente de Ana de principio a fin | — | — | — |
| 1 | 20 s | Coordinación OAX (`coord.oax`) | Entrar con una contraseña equivocada; después con la correcta | «Correo o contraseña incorrectos». Después «Sesión: Coordinación OAX» y 8 estudiantes | RNF-01 | RC-02 |
| 2 | 1.5 min | Coordinación OAX | **Tareas 1 y 2.** Pestaña **Importar CSV** → **Cargar estudiantes_oax_con_errores.csv** → **Validar archivo** (se rechaza). Luego **Cargar estudiantes_oax_corregido.csv** → **Validar archivo** → **Confirmar e importar**. Repetir solo con **antecedentes_oax_corregido.csv** (segundo **Validar archivo**) | Con errores: **7 errores** y el total sigue en 8. Corregido: **8 → 12**. Antecedentes: **13 → 17** | Todo o nada; RF-IMP; CA-01 a CA-04 | RC-03, RC-04 |
| 2b | 40 s | Coordinación OAX | **RNF-07, lo pidió la clienta.** Con el mensaje de error del archivo con errores todavía en pantalla: **Cmd+Opt+I** y **Cmd+Shift+M** (vista de teléfono, 390 px). Mostrar el mensaje y la tabla de errores; luego la pestaña **Estudiantes**. Cerrar las herramientas para volver a escritorio | El mensaje dice qué falló y cómo corregirlo («Archivo rechazado con 7 errores… Corrige las filas indicadas y vuelve a validar.») y la tabla da fila, campo y motivo. En el teléfono, la línea de encabezados de la ayuda se sale del borde: **decirlo**, está anotado como observación (L-07). **Anotar lo que se vea** | RNF-07 | 502_A_3.pdf §2.7 |
| 3 | 45 s | Coordinación OAX | **Tarea 3.** Pestaña **Estudiantes** → **Ana Cruz López** → tutora **Lucía Herrera**, motivo vacío → **Guardar asignación**. Luego motivo **«Asignación inicial»** → **Guardar asignación** | «El motivo es obligatorio.» Después «tutor: Lucía Herrera» en el expediente | RF-ASG-03; CA-05 | RC-05 |
| 4 | 1.5 min | Tutora Lucía Herrera (`lucia.herrera`) | **Cerrar sesión** → `lucia.herrera` → Ana. **Tarea 4:** sesión **2026-11-03, 10:00, asistió, Presencial, «Primera sesión»** → **Guardar sesión**. Acuerdo **«Entregar plan de estudio semanal»**, límite **2026-11-02** → **Agregar acuerdo** (se rechaza); luego **2026-11-17** → **Agregar acuerdo**. Seguimiento **2026-11-17** → **Guardar fecha** | «Sesión guardada.» Fecha de ayer: «La fecha límite debe ser hoy (2026-11-03) o posterior…». Con el 17: acuerdo **Pendiente**. «Próximo seguimiento: 2026-11-17» | RF-SES-01, RF-ACU-01, CA-16, RF-SES-05 | RC-07 a RC-09 |
| 5 | 45 s | **Tutor sin permiso:** Raúl Mendoza (`raul.mendoza`) | **Cerrar sesión** → `raul.mendoza` → **Abrir expediente por matrícula**: **00260105** → **Abrir** | **«Sin acceso»**: el servidor rechazó la consulta con 404 y no aparece ningún dato de Ana | **Rechazo del servidor**; RNF-01, CA-06 | RC-10 |
| 6 | 1.5 min | Tutora Lucía Herrera | **Cerrar sesión.** En la terminal 2: **Ctrl+C** y `npm start`. Recargar la página → entrar como `lucia.herrera` → **Tarea 5:** abrir a Ana | Después del reinicio, Ana conserva tutora, sesión, acuerdo «Pendiente» y seguimiento del 17 nov | **Persistencia**; RNF-05 | RC-12 |
| 7 | 45 s | — | **Cierre con el PDF.** Portada: 17 de 17 pasos del recorrido, 16 de 16 criterios, 50 de 50 y 20 de 20, todo en `v8.0-final`. Mencionar que reportes, correcciones con bitácora, cumplimiento y aportes también funcionan en la interfaz conectada (RC-14 a RC-17), y la reversión de la importación (PS-I03). Después, los pendientes (abajo) | — | — | — |

**Total: unos 7 minutos y 55 segundos.** Para ganar tiempo en el paso 2, la importación de antecedentes se puede solo mencionar.

## Después de la presentación: anotar RNF-07

La clienta pidió anotar en el informe lo que se observe en el paso 2b. Una persona del equipo apunta en la presentación qué se vio en el teléfono, en escritorio y en el mensaje de error. Después se escribe en la constante `RNF07_PRESENTACION` de `06_Presentacion_Final/_generar_502_A_3.mjs` y se regenera el PDF con `node 06_Presentacion_Final/_generar_502_A_3.mjs`.

## Qué decir de lo que falta (dentro del paso 7)

Mejor decirlo nosotros antes de que lo pregunten. Está en la sección 5 del PDF:

- **La API no está publicada en un servidor (L-01).** La interfaz conectada funciona al ejecutar la API de forma local. El enlace de GitHub Pages abre la misma interfaz en modo demostrativo.
- **RNF-07 (interfaz responsiva) no tiene prueba automática.** Se revisó a mano en el paso 2b. En el teléfono, la pantalla «Importar CSV» queda más ancha que la pantalla por la línea de encabezados (L-07); se corrige en la siguiente versión.
- **Para la puesta en operación** (lo dijo la clienta): desplegar la API, usar la fecha vigente de forma consistente y probar la API con 900 estudiantes. Los supuestos A a I siguen sin confirmar.

## Si preguntan por algo que no se mostró

| Pregunta | Dónde mostrarlo |
|---|---|
| Reportes, cumplimiento, correcciones o aportes | Hacerlo en vivo si hay tiempo (pestaña **Reportes** con `coord.oax`; **Confirmar cumplimiento** y **Corregir** con `lucia.herrera`; **Aportar** con `carla.jimenez`), o mostrar RC-14 a RC-17 en la sección 2.4 del PDF |
| Bitácora | `coord.oax` → pestaña **Bitácora** (RC-13) |
| Reversión de una importación que falla a mitad | En una terminal en `05_Incremento_Servidor/servidor`: `npx jest --config jest.e2e.config.js --verbose -t "PS-I0[34]"` |

## Si algo sale mal

| Problema | Qué hacer |
|---|---|
| Datos de un ensayo anterior (por ejemplo, el total no es 8) | Detener la API, `npm run db:preparar` y `npm start` |
| La página no abre en `localhost:3000/app/` | Revisar que la terminal 2 diga que la API está escuchando, y que la terminal 1 siga abierta |
| Un paso falla en vivo | Mostrar la tabla de la sección 2.4 del PDF (RC-01 a RC-17) y sus capturas |

## Reparto

| Parte | Quién |
|---|---|
| Pasos 0 a 2b: presentación, inicio de sesión, importación y RNF-07 | _por definir_ |
| Pasos 3 y 4: asignación y seguimiento | _por definir_ |
| Pasos 5 y 6: rechazo sin permiso y persistencia | _por definir_ |
| Paso 7: cierre y pendientes | _por definir_ |
