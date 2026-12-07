# Resultados del incremento en servidor

**Versión probada:** `v6.0-servidor` · commit `ce3fdcefd7f906a4091f90cf9c7c11d459a1838c` · 2026-12-07T23:25:32.172Z

**Resultado:** 20 de 20 casos de las tres verificaciones pasan. Suites completas: unitarias 15 de 15; e2e 41 de 41.

Generado con `node 05_Incremento_Servidor/pruebas/ejecutar.mjs`. Fecha de referencia de las pruebas: 2026-11-03T12:00 (America/Mexico_City). Persistencia: procesos locales (PostgreSQL 16 en 5433 con datos en servidor/.pgdatos-persistencia, API en 3000).

## Autenticación

| ID | Caso | Esperado | Observado | Resultado |
|---|---|---|---|---|
| PS-A01 | Entrar con cada una de las 7 cuentas de prueba | 200, token con el rol y el alcance correctos | 7 de 7 cuentas con 200 y token: carla.jimenez 200 estudiante OAX; lucia.herrera 200 tutor OAX; raul.mendoza 200 tutor OAX; marina.solis 200 tutor PUE; coord.oax 200 coord_campus OAX; coord.pue 200 coord_campus PUE; coord.nacional 200 coord_nacional; Carla con matrícula 00260101 | ✅ Pasa |
| PS-A02 | Contraseña incorrecta y correo inexistente | 401 con el mismo mensaje en ambos: «Correo o contraseña incorrectos» | contraseña incorrecta: 401 «Correo o contraseña incorrectos»; correo inexistente: 401 «Correo o contraseña incorrectos» (cuerpos idénticos) | ✅ Pasa |
| PS-A03 | Petición sin token, con token alterado y con token vencido | 401 en los tres | sin token: 401; token alterado: 401; token vencido: 401 (token válido: 200) | ✅ Pasa |
| PS-A04 | Contraseñas en la base de datos | Ninguna en texto plano; todas con hash $2 de bcrypt | 8 de 8 usuarios con hash $2b$10$… (bcrypt, costo 10); ninguno en texto plano | ✅ Pasa |

## Permisos

| ID | Caso | Esperado | Observado | Resultado |
|---|---|---|---|---|
| PS-P01 | Estudiante: Carla consulta su expediente y el de Diego | El suyo 200; el de Diego 404 «Sin acceso»; su lista tiene 1 expediente | su expediente: 200; el de Diego: 404 «Sin acceso»; su lista: 1 expediente (00260101) | ✅ Pasa |
| PS-P02 | Tutor: tras el cambio de tutor de Carla, Raúl la consulta (CA-06) | 404 «Sin acceso»; Lucía 200 | cambio Raúl → Lucía: 200; Raúl en OAX/00260101: 404 «Sin acceso»; Lucía: 200; asignaciones activas: 1 (inicio 2026-11-03); bitácora: Raúl Mendoza → Lucía Herrera, motivo «Reequilibrio de carga del tutor» | ✅ Pasa |
| PS-P03 | Tutor: intenta importar un CSV | 403 | Lucía Herrera → validar: 403 «Solo la coordinación de campus importa archivos de su sede.» | ✅ Pasa |
| PS-P04 | Coord. campus: OAX importa un CSV de PUE y consulta un estudiante de PUE | Importación rechazada (campus de otra sede); consulta 404 «Sin acceso» | CSV de PUE importado por OAX: 422, 4 errores «Campus de otra sede: solo se importa la propia» · consulta de PUE/00250201: 404 «Sin acceso»; su lista: 8 estudiantes, todos de OAX | ✅ Pasa |
| PS-P05 | Coord. campus: OAX intenta registrar una sesión | 403 | Coordinación OAX → sesión de Carla: 403 «Solo el tutor activo registra sesiones.»; sesiones 1 → 1 | ✅ Pasa |
| PS-P06 | Coord. nacional: consulta un expediente de VER e intenta asignar tutor, importar y registrar una sesión | Consulta 200; las tres escrituras 403 | importar: 403 · registrar sesión: 403 · asignar tutor: 403 · consulta de VER/00250301: 200 (Iker Domínguez Paz) | ✅ Pasa |
| PS-P07 | Alcance: OAX asigna a una estudiante de OAX una tutora de PUE (P-02) | 422 «El tutor debe ser de la misma sede que el estudiante.» | Marina Solís (PUE) a OAX/00260103: 422 «El tutor debe ser de la misma sede que el estudiante.» | ✅ Pasa |
| PS-P08 | Tutor: Lucía registra una sesión de Carla cuando el tutor activo es Raúl | 403 «Solo el tutor activo registra sesiones.» | Lucía → sesión de Carla (tutor activo Raúl): 403 «Solo el tutor activo registra sesiones.»; Raúl: 201 | ✅ Pasa |

## Persistencia

| ID | Caso | Esperado | Observado | Resultado |
|---|---|---|---|---|
| PS-D01 | Importar, asignar y registrar una sesión; reiniciar la API | Los datos siguen iguales | antes: OAX 12; tutor de Ana: Lucía Herrera; sesiones de Ana: 1 · después de reiniciar la API: OAX 12; tutor de Ana: Lucía Herrera; sesiones de Ana: 1 | ✅ Pasa |
| PS-D02 | Reiniciar PostgreSQL y la API; bajar y subir todo sin borrar los datos | Los datos siguen iguales | tras reiniciar PostgreSQL y la API: OAX 12; tutor de Ana: Lucía Herrera; sesiones de Ana: 1 · tras bajar y subir: OAX 12; tutor de Ana: Lucía Herrera; sesiones de Ana: 1 | ✅ Pasa |

## Importación

| ID | Caso | Esperado | Observado | Resultado |
|---|---|---|---|---|
| PS-I01 | CSV de estudiantes con errores (CA-01) | 422 con 7 errores (fila, campo, motivo); total OAX 8 → 8 | 422 con 7 errores en filas 3, 4, 5, 6, 7, 8, 9; total OAX 8 → 8 | ✅ Pasa |
| PS-I02 | CSV corregido: validar y confirmar (CA-02) | Total OAX 8 → 12; 4 pendientes de asignación; matrícula 00260105 con ceros | validar 200 (4 filas); confirmar 200; total OAX 8 → 12; 4 pendientes de asignación; matrícula «00260105» | ✅ Pasa |
| PS-I03 | Falla simulada a mitad del proceso, después de insertar 2 de 4 filas | 500; total 8 → 8; ninguna fila nueva; sin registro en la bitácora | falla simulada tras insertar 2 de 4 filas: 500 «La importación falló y se revirtió por completo. No se importó ninguna fila.»; total OAX 8 → 8; 00260105 y 00260108 no existen; bitácora 1 → 1 registros (sin cambios) | ✅ Pasa |
| PS-I04 | Conflicto de unicidad al confirmar: otra conexión inserta 00260109 entre validar y confirmar | 409 «El estudiante 00260109 ya existe…»; total 9 → 9; ninguna fila del archivo | 409 «El estudiante 00260109 ya existe (se registró después de validar). No se importó ninguna fila.»; total OAX 9 → 9 (solo la fila de la otra conexión); 00260105 y 00260108 no existen | ✅ Pasa |
| PS-I05 | Confirmar dos veces la misma validación | Una 200 y la otra 409; total 12, sin duplicados | dos confirmaciones simultáneas: 200 y 409; un reintento posterior: 409 «Esta validación ya se usó para importar. No se importó nada nuevo.»; total OAX 12, sin duplicados | ✅ Pasa |
| PS-I06 | Antecedentes con errores y luego corregidos (CA-03/04) | 7 errores, 13 → 13; luego 13 → 17 | con errores: 422, 7 errores, antecedentes 13 → 13; corregido: 200, 13 → 17 | ✅ Pasa |

## Regresión de E3 en la API

| ID | Caso | Esperado | Observado | Resultado |
|---|---|---|---|---|
| CA-11 | Cancelación del estudiante con aviso posterior al inicio | 422; se indica registrar «no asistió»; la sesión no se agrega | 422 «Aviso posterior al inicio: la cancelación se rechaza. Registra la sesión como «no asistió».»; sesiones de Diego 0 → 0 | ✅ Pasa |
| CA-16 | P-03: acuerdos con fecha límite de ayer, de hoy y futura | Ayer 422; hoy y futura 201; el acuerdo vencido de Mario se conserva | ayer (2026-11-02): 422; hoy (2026-11-03): 201; futura (2026-11-17): 201; acuerdos de Diego 0 → 2; el acuerdo vencido de Mario (2026-10-15) se conserva | ✅ Pasa |
| P-01 | Antecedente del periodo en curso (2026-2) | Se rechaza: solo periodos concluidos | antecedente 2026-2: 1 error, fila 2, «El periodo 2026-2 aún no concluye: solo se importan antecedentes de periodos concluidos (2025-1 a 2026-1)» | ✅ Pasa |
