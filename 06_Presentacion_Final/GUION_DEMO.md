# Guion de la demostración (unos 12 minutos)

**Para el equipo 3.** Son los pasos exactos de la demostración del 10 de diciembre. La rúbrica pide mostrar los escenarios principales **desde el inicio hasta un resultado verificable, con los roles y las reglas**. Cada escenario de abajo termina en algo que se ve en pantalla, y la última columna dice qué prueba lo respalda.

**Versión que se demuestra:** `v7.0-final`, la misma de las pruebas del PDF. No hay que demostrar desde otro commit.

## Antes de empezar (10 minutos antes)

1. `git checkout v7.0-final` en la máquina de la presentación.
2. **Aplicación (v3):** ábrela desde GitHub Pages o con doble clic en `02_Prototipos/v3_actual/prototipo_v3.html`. Si algo sale mal, **F5** regresa todo a los datos iniciales.
3. **API:** abre dos terminales en `05_Incremento_Servidor/servidor`:
   - Terminal 1: `npm run db:local` (PostgreSQL 16; no necesita Docker).
   - Terminal 2:
     ```bash
     export DATABASE_URL=postgres://tutorias:tutorias@localhost:5432/tutorias JWT_SECRETO=demo FECHA_REFERENCIA=2026-11-03T12:00
     npm run db:preparar && npm run build && npm start
     ```
   - En una tercera terminal, desde la raíz del repositorio, ten listo: `node 06_Presentacion_Final/demo_api.mjs`.
4. Si ya ensayaste con esa base, vuelve a correr `npm run db:preparar` para empezar de cero.

## Escenarios

En el v3, el rol se elige arriba con **«Ver como»** y **«Usuario»**. Hay que decirlo en voz alta: en el v3 eso no es un inicio de sesión real. El inicio de sesión real está en la API (escenario 6).

| # | Escenario y tiempo | Rol | Pasos | Regla que se ve | Resultado verificable | Prueba |
|---|---|---|---|---|---|---|
| 1 | **Recorrido de Ana, tareas 1 a 5** (4 min) | Coordinación de campus OAX, luego Tutor: Lucía Herrera | **T1:** Importar CSV → «Cargar estudiantes_oax_con_errores.csv» → Validar. Luego «…corregido.csv» → Validar → Confirmar. **T2:** lo mismo con antecedentes. **T3:** Estudiantes → Ana Cruz López → Asignar tutor: Lucía Herrera, motivo «Asignación inicial». **T4:** Ver como Tutor, Lucía Herrera → Ana → sesión del 2026-11-03 a las 10:00, «asistió», «Primera sesión»; acuerdo «Entregar plan de estudio semanal» con límite 2026-11-17; seguimiento el 2026-11-17. **T5:** expediente de Ana | Todo o nada (7 errores y el total sigue en 8). Motivo obligatorio. Fecha límite hoy o posterior: prueba antes con **2026-11-02**, que se rechaza | Total 8 → 12 y antecedentes 13 → 17. Expediente con tutora Lucía, la sesión, el acuerdo «Pendiente» y el seguimiento del 17 nov | PR-40, CA-01 a CA-05, CA-16 |
| 2 | **Cambio de tutor y pérdida de acceso** (1.5 min) | Coordinación OAX, Tutor: Raúl Mendoza y Tutor: Lucía Herrera | Coordinación → Carla Jiménez → Cambiar tutor a Lucía, con motivo. Ver como Raúl → «Abrir expediente por matrícula» 00260101. Ver como Lucía → Carla | Un solo tutor activo; el anterior pierde el acceso; la autoría se conserva | Raúl ve «Sin acceso». Lucía ve la sesión de Raúl, sin poder editarla | CA-05, CA-06, CA-07 |
| 3 | **Quién requiere atención** (1.5 min) | Coordinación OAX | Lista de Estudiantes: Sofía, Diego, Gabriela, Paula y Héctor | RN-01 a RN-10 | Sofía «Requiere atención» con 2 motivos; Diego y Paula «Evaluación incompleta»; Gabriela «aún no aplicable»; Héctor «Pendiente de programación» | PR-44, CA-09, CA-10, CA-12, CA-15 |
| 4 | **Vista del estudiante** (1 min) | Estudiante: 00260101 (Carla) y 00260120 (Sofía) | Carla: su expediente y «Aportar» en su acuerdo. Sofía: sus motivos | Solo ve lo suyo; el aporte no cambia el estado; lenguaje respetuoso | Carla ve 1 expediente; aporte guardado. Sofía lee «Para apoyarte mejor, conviene platicar con tu tutor sobre…» | PR-36, PR-37, PR-46 |
| 5 | **Reportes** (1 min) | Coordinación OAX y Coordinación nacional | Reportes: filtro de tutor y de periodo. Resumen nacional: filtro de campus | Situación actual separada de la actividad del periodo; resumen sin nombres | Con el filtro de Lucía solo aparecen sus estudiantes; el resumen nacional no muestra nombres ni matrículas | PR-47, PR-48, CA-14 |
| 6 | **Servidor: inicio de sesión, permisos, importación y persistencia** (2.5 min) | Las 7 cuentas de prueba | `node 06_Presentacion_Final/demo_api.mjs` (Enter entre secciones). Al final: Ctrl+C en la API, `npm start` otra vez y `node 06_Presentacion_Final/demo_api.mjs --huella`. Reversión: `npx jest --config jest.e2e.config.js --verbose -t "PS-I0[34]"` | Cada petición se valida en el servidor; la importación es una sola transacción | 401 sin sesión, 403 y 404 fuera de rol o de alcance; total 8 → 12; segunda confirmación 409; la huella es igual después del reinicio; PS-I03 y PS-I04 pasan | PS-A01 a PS-A03, PS-P01 a PS-P06, PS-I01, PS-I02, PS-I05, PS-D01, PS-I03, PS-I04 |
| — | **Cierre** (30 s) | Cualquiera | Pestaña **Verificación** del v3 | — | 16 de 16 criterios de aceptación en verde | CA-01 a CA-16 |

## Qué decir de lo que falta

Mejor decirlo nosotros antes de que lo pregunten. Está en la sección de pendientes del PDF:

- La interfaz web (v3) **todavía no usa la API**. Por eso, en la interfaz, «Ver como» no es un inicio de sesión real y los datos se reinician al recargar. La seguridad y la persistencia ya existen y están probadas en la API.
- La API todavía no tiene reportes, correcciones, aportes del estudiante ni confirmación de cumplimiento. Esas reglas están probadas en el v3.

## Reparto sugerido

| Parte | Quién |
|---|---|
| Introducción y alcance (30 s) | _por definir_ |
| Escenarios 1 y 2 | _por definir_ |
| Escenarios 3, 4 y 5 | _por definir_ |
| Escenario 6 (terminal) | _por definir_ |
| Pendientes y cierre | _por definir_ |
