# Plan del incremento en servidor

> **Estado:** plan completado. Las 9 tareas están implementadas y probadas: *tag* `v6.0-servidor`, 20 de 20 casos ([`Resultados_incremento_servidor.pdf`](Resultados_incremento_servidor.pdf)). Las casillas de abajo se dejaron como estaban en el plan original.

> **Para agentes:** SUB-SKILL REQUERIDA: usar superpowers:subagent-driven-development (recomendado) o superpowers:executing-plans para implementar este plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para el seguimiento.

**Objetivo:** construir la API del Sistema de Seguimiento de Tutorías sobre PostgreSQL y comprobar, con casos automáticos, las tres verificaciones que la clienta dejó pendientes al cerrar E3:

1. Autenticación y permisos por perfil.
2. Persistencia en PostgreSQL.
3. Reversión completa de una importación que falla a mitad del proceso.

**Arquitectura:** API REST en NestJS. Accede a PostgreSQL 16 con node-postgres (`pg`), sin ORM, con migraciones en SQL. Las reglas del prototipo v3 (validación de CSV, evaluación, permisos) se trasladan a un módulo `dominio/` en TypeScript, sin dependencias de NestJS, para que se prueben aisladas. Cada endpoint valida rol y alcance en el servidor. La importación se confirma en una sola transacción. La fecha de referencia se inyecta con una variable de entorno, para que las pruebas se puedan reproducir igual que en E3.

**Tecnologías:** Node 24, NestJS 11, TypeScript, `pg`, `bcryptjs`, `@nestjs/jwt`, Jest y supertest, PostgreSQL 16 en Docker Compose. Es el supuesto I del SRS.

**Especificación:** [`04_Entrega_E3/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf`](../04_Entrega_E3/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf), en particular las secciones 7 (permisos), 8 (excepciones), 9 (RNF-01, RNF-02, RNF-05) y 12 (pendientes). Además, el acta de E3, sección 10.2, en [`04_Entrega_E3/1_Construir_y_validar_revision_clienta.pdf`](../04_Entrega_E3/1_Construir_y_validar_revision_clienta.pdf). La referencia de comportamiento es [`02_Prototipos/v3_actual/prototipo_v3.js`](../02_Prototipos/v3_actual/prototipo_v3.js), aceptado por la clienta.

**Lo que hay que entregar a la clienta** (lo pidió en el hilo al cerrar E3): por el mismo hilo, **la versión probada** (tag y commit) y **el resultado observado de cada caso** de las tres verificaciones.

## Restricciones globales

- PostgreSQL **16** en Docker Compose; acceso con **node-postgres**, sin ORM (supuesto I).
- Contraseñas guardadas **con hash** (bcrypt, costo 10); nunca en texto plano (RNF-01).
- **Cada endpoint valida rol y alcance en el servidor** (RNF-01, SRS §7). La interfaz no es una barrera de seguridad (lección de P-02).
- Importación **en una sola transacción**, con **restricciones únicas en la base de datos** y **reversión completa (ROLLBACK) ante cualquier falla**: no queda ninguna fila incorporada ni registro en la bitácora (RNF-02).
- Los datos **sobreviven a reiniciar la API y la base de datos** (RNF-05): volumen de Docker con nombre.
- Fecha de referencia: `FECHA_REFERENCIA=2026-11-03T12:00` en pruebas. Sin la variable, se usa la fecha vigente (RNF-08). Zona horaria: `America/Mexico_City`.
- Mismos mensajes y reglas que el v3 aceptado, entre ellos P-01 (solo periodos concluidos), P-02 (tutor de la misma sede), P-03 (fecha límite hoy o posterior) y P-04 (CSV con comillas).
- Expediente fuera de alcance o matrícula inexistente: **misma respuesta**, `404 {"mensaje":"Sin acceso"}`, para no revelar si el estudiante existe (decisión del v3, CA-06). Acción no permitida al rol: `403 {"mensaje": <motivo>}`. Sin token o con token inválido: `401`.
- Bitácora **de solo inserción** (RNF-03): un *trigger* rechaza `UPDATE` y `DELETE`.
- Todos los datos son ficticios. Contraseña común de las cuentas de prueba: `Prueba2026!`.
- Textos, mensajes y documentos en español. Commits en español, uno por tarea.

## Puntos de revisión

1. **Token manipulado, vencido o de un usuario eliminado** → `401`, nunca acceso parcial. Prueba en la tarea 3.
2. **URL directa a un expediente ajeno o inexistente** (estudiante, tutor anterior o coordinación de otra sede) → la misma respuesta `404 «Sin acceso»`. Prueba en la tarea 4.
3. **Confirmar dos veces la misma importación** (doble clic o reintento) → la segunda responde `409` y no duplica filas. La validación entrega un identificador de un solo uso. Prueba en la tarea 5.
4. **Un registro creado entre «validar» y «confirmar»** → la restricción única de la base de datos detiene la confirmación y se revierte todo. Prueba en la tarea 5 (PS-I04).
5. **CSV exportado de Excel** (BOM, fin de línea CRLF, campo entre comillas con coma) → se acepta igual que en el v3. Prueba en la tarea 2.

---

## Estructura de archivos

```text
05_Incremento_Servidor/
├── PLAN_INCREMENTO_SERVIDOR.md        ← este plan
├── docker-compose.yml                 ← postgres:16 (volumen tutorias_datos) + api
├── servidor/                          ← API NestJS
│   ├── package.json, tsconfig.json, Dockerfile, .env.ejemplo
│   ├── db/
│   │   ├── migraciones/001_esquema.sql      ← tablas, restricciones, trigger de bitácora
│   │   ├── semilla.sql                      ← datos ficticios del v3 + cuentas de prueba
│   │   └── migrar.ts                        ← aplica migraciones y semilla (npm run db:preparar)
│   ├── src/
│   │   ├── main.ts, app.module.ts
│   │   ├── reloj.ts                         ← fecha de referencia
│   │   ├── bd.ts                            ← Pool de pg y ayuda transaccional
│   │   ├── dominio/                         ← reglas puras (sin NestJS)
│   │   │   ├── periodos.ts, csv.ts, importacion.ts, evaluacion.ts
│   │   ├── auth/                            ← login, JWT, guardia global
│   │   ├── alcance/alcance.service.ts       ← quién ve qué (SRS §7)
│   │   ├── estudiantes/                     ← lista y expediente
│   │   ├── importaciones/                   ← validar / confirmar (transacción)
│   │   ├── asignaciones/
│   │   ├── seguimiento/                     ← sesiones, acuerdos, fecha de seguimiento
│   │   └── bitacora/bitacora.service.ts
│   └── test/
│       ├── ayudas.ts                        ← prepararBD(), entrar(correo), app de prueba
│       ├── dominio/*.spec.ts                ← pruebas unitarias del dominio
│       └── e2e/*.e2e-spec.ts                ← casos PS-xx contra PostgreSQL real
└── pruebas/
    ├── ejecutar.mjs                         ← corre todo y genera la evidencia
    ├── persistencia.mjs                     ← casos PS-D01 y PS-D02 (reinicios reales)
    ├── RESULTADOS.md / resultados.json      ← generados
    └── (PDF para la clienta, generado con 04_Entrega_E3/_pdf.mjs)
```

## Casos de prueba que se reportan a la clienta

Son los casos de las tres verificaciones. Cada uno se reporta con lo **esperado** y lo **observado**. La tarea que lo implementa está entre paréntesis.

| ID | Verificación | Caso | Esperado |
|---|---|---|---|
| PS-A01 | Autenticación | Entrar con cada una de las 7 cuentas de prueba (T3) | `200`, token con el rol y el alcance correctos |
| PS-A02 | Autenticación | Contraseña incorrecta y correo inexistente (T3) | `401` con el mismo mensaje en ambos: «Correo o contraseña incorrectos» |
| PS-A03 | Autenticación | Petición sin token, con token alterado y con token vencido (T3) | `401` en los tres |
| PS-A04 | Autenticación | Contraseñas en la base de datos (T3) | Ninguna en texto plano; todas con hash `$2` de bcrypt |
| PS-P01 | Permisos · estudiante | Carla consulta su expediente y el de Diego (T4) | El suyo `200`; el de Diego `404 «Sin acceso»`; su lista tiene 1 expediente |
| PS-P02 | Permisos · tutor | Tras el cambio de tutor de Carla, Raúl la consulta (T6, CA-06) | `404 «Sin acceso»`; Lucía `200` |
| PS-P03 | Permisos · tutor | Un tutor intenta importar un CSV (T5) | `403` |
| PS-P04 | Permisos · coord. campus | Coordinación OAX importa un CSV de PUE y consulta un estudiante de PUE (T5, T4) | Importación rechazada (errores de campus de otra sede); consulta `404 «Sin acceso»` |
| PS-P05 | Permisos · coord. campus | Coordinación OAX intenta registrar una sesión (T7) | `403` |
| PS-P06 | Permisos · coord. nacional | Consulta un expediente de VER e intenta asignar tutor, importar y registrar una sesión (T4 a T7) | Consulta `200`; las tres escrituras `403` |
| PS-P07 | Permisos · alcance | Coordinación OAX asigna a una estudiante de OAX una tutora de PUE (T6, P-02) | `422` «El tutor debe ser de la misma sede que el estudiante.» |
| PS-P08 | Permisos · tutor | Lucía registra una sesión de Carla cuando el tutor activo es Raúl (T7) | `403` «Solo el tutor activo registra sesiones.» |
| PS-D01 | Persistencia | Importar, asignar y registrar una sesión; reiniciar la API (T8) | Los datos siguen iguales |
| PS-D02 | Persistencia | Reiniciar PostgreSQL y la API, `docker compose down` y `up` sin borrar el volumen (T8) | Los datos siguen iguales |
| PS-I01 | Importación | CSV de estudiantes con errores (T5, CA-01) | `422` con 7 errores (fila, campo, motivo); total OAX 8 → 8 |
| PS-I02 | Importación | CSV corregido: validar y confirmar (T5, CA-02) | Total OAX 8 → 12; 4 pendientes de asignación; matrícula `00260105` con ceros |
| PS-I03 | Importación | **Falla simulada a mitad del proceso**, después de insertar 2 de 4 filas (T5) | `500`; total 8 → 8; ninguna fila nueva; sin registro en la bitácora |
| PS-I04 | Importación | **Conflicto de unicidad al confirmar**: otra conexión inserta `00260109` entre validar y confirmar (T5) | `409` «El estudiante 00260109 ya existe…»; total 9 → 9 (solo el insertado por la otra conexión); ninguna fila del archivo |
| PS-I05 | Importación | Confirmar dos veces la misma validación (T5) | La 1.ª `200`; la 2.ª `409`; total 12, sin duplicados |
| PS-I06 | Importación | Antecedentes con errores y luego corregidos (T5, CA-03/04) | 7 errores, 13 → 13; luego 13 → 17 |

Los casos de las reglas que ya se aceptaron en E3 se repiten en la API, como regresión y no como verificación nueva. Son: P-03 con ayer, hoy y una fecha futura (CA-16, tarea 7); la cancelación con aviso tardío (CA-11, tarea 7); y el antecedente del periodo en curso (P-01, tarea 2).

---

### Tarea 1: base de datos, andamiaje y semilla

**Archivos:**
- Crear: `05_Incremento_Servidor/docker-compose.yml`, `servidor/package.json`, `servidor/tsconfig.json`, `servidor/Dockerfile`, `servidor/.env.ejemplo`
- Crear: `servidor/db/migraciones/001_esquema.sql`, `servidor/db/semilla.sql`, `servidor/db/migrar.ts`
- Crear: `servidor/src/bd.ts`, `servidor/test/ayudas.ts`
- Prueba: `servidor/test/e2e/esquema.e2e-spec.ts`

**Interfaces:**
- Produce:
  - `bd.ts`: `pool: Pool` y `enTransaccion<T>(fn: (c: PoolClient) => Promise<T>): Promise<T>`, que ejecuta `BEGIN`, luego `COMMIT`, o `ROLLBACK` y vuelve a lanzar el error.
  - `ayudas.ts`: `prepararBD(): Promise<void>`, que borra el esquema `public`, migra y siembra la base `tutorias_prueba`.
  - Scripts de npm: `db:preparar`, `test`, `test:e2e`.
- Variables de entorno: `DATABASE_URL`, `JWT_SECRETO`, `FECHA_REFERENCIA`, `FALLA_IMPORTACION_TRAS_FILAS` (solo se respeta con `NODE_ENV=test`).

Esquema (columnas mínimas de SRS §6):
- `campus(codigo PK)`
- `periodo(id PK, inicio, fin)`
- `usuario(id serial PK, correo UNIQUE, nombre, rol CHECK IN ('estudiante','tutor','coord_campus','coord_nacional'), campus NULL → campus, matricula NULL, hash)`
- `estudiante(campus, matricula text, nombre, correo, programa, periodo_ingreso → periodo, estado CHECK IN ('ACTIVO','BAJA','EGRESADO'), fecha_seguimiento date NULL, PRIMARY KEY(campus, matricula))`
- `antecedente(campus, matricula, periodo, promedio numeric(4,2) CHECK 0..10, cursadas int CHECK ≥ 1, reprobadas int CHECK 0..cursadas, PK(campus, matricula, periodo), FK → estudiante)`
- `asignacion(id, campus, matricula, tutor_id → usuario, inicio date, fin date NULL, motivo NOT NULL, asigno_id)` con **índice único parcial** `(campus, matricula) WHERE fin IS NULL`
- `sesion(id, campus, matricula, fecha_hora, resultado CHECK IN (5 valores RF-SES-02), modalidad, tema, observaciones, autor_id, aviso NULL)`
- `acuerdo(id, campus, matricula, descripcion, fecha_limite, registrado_en date, cumplido_en NULL, evidencia NULL, autor_id, CHECK (fecha_limite >= registrado_en))`
- `bitacora(id, fecha_hora, responsable, campus NULL, accion, autor_original, antes, despues, motivo)`, con el trigger `bitacora_solo_insercion` que lanza un error en `UPDATE` y `DELETE`.

Semilla: periodos y campus del v3; **los 13 estudiantes, antecedentes, sesiones, acuerdos y asignaciones del arreglo `S`** de `prototipo_v3.js`; y 7 cuentas:

| Correo | Rol | Alcance |
|---|---|---|
| `carla.jimenez@mixteca.edu.mx` | estudiante | OAX · 00260101 |
| `lucia.herrera@mixteca.edu.mx` | tutor | OAX |
| `raul.mendoza@mixteca.edu.mx` | tutor | OAX |
| `marina.solis@mixteca.edu.mx` | tutor | PUE |
| `coord.oax@mixteca.edu.mx` | coord_campus | OAX |
| `coord.pue@mixteca.edu.mx` | coord_campus | PUE |
| `coord.nacional@mixteca.edu.mx` | coord_nacional | — |

Los hashes de `Prueba2026!` se generan en `migrar.ts` con bcryptjs, no se escriben a mano en el SQL.

- [ ] **Paso 1: escribir la prueba que falla** `esquema.e2e-spec.ts`:
  - `prepararBD()` deja 8 estudiantes en OAX y 13 antecedentes en OAX.
  - Insertar un estudiante repetido `(OAX, 00260101)` lanza el código `23505`.
  - Una segunda asignación activa para el mismo estudiante lanza `23505`.
  - Un acuerdo con `fecha_limite < registrado_en` lanza `23514`.
  - `UPDATE bitacora` y `DELETE FROM bitacora` lanzan un error con el texto `solo inserción`.
- [ ] **Paso 2:** levantar la base con `docker compose up -d db` y correr `npm run test:e2e -- esquema`. Esperado: FALLA (no hay esquema).
- [ ] **Paso 3:** escribir el compose (servicio `db`: `postgres:16`, volumen `tutorias_datos`, base `tutorias`, más la base `tutorias_prueba` creada con un script de inicio), la migración, la semilla, `migrar.ts`, `bd.ts` y `ayudas.ts`.
- [ ] **Paso 4:** `npm run test:e2e -- esquema`. Esperado: PASA, 5 de 5.
- [ ] **Paso 5:** commit «Servidor: esquema en PostgreSQL, semilla ficticia y restricciones».

### Tarea 2: reloj de referencia y reglas del dominio

**Archivos:**
- Crear: `servidor/src/reloj.ts`, `servidor/src/dominio/periodos.ts`, `csv.ts`, `importacion.ts`, `evaluacion.ts`
- Prueba: `servidor/test/dominio/importacion.spec.ts`, `evaluacion.spec.ts`
- Datos de prueba: `servidor/test/datos/` con `estudiantes_oax_con_errores.csv`, `estudiantes_oax_corregido.csv`, `antecedentes_oax_con_errores.csv` y `antecedentes_oax_corregido.csv`. Su contenido es exacto al de las constantes `BAD`, `OK`, `BADA` y `OKA` del v3.

**Interfaces:**
- Produce:
  - `reloj.ts`: `hoy(): string` (`AAAA-MM-DD`) y `ahora(): string` (`AAAA-MM-DDTHH:mm`), ambos de `FECHA_REFERENCIA` o del reloj real en `America/Mexico_City`.
  - `periodos.ts`: `catalogo(): { ids: string[]; actual: string; concluidos: string[]; ultimoConcluido: string; inicioActual: string }`.
  - `csv.ts`: `celdas(linea: string): string[]` y `lineas(texto: string): string[]` (quitan el BOM y el `\r`).
  - `importacion.ts`:
    - `type ErrorFila = { fila: number; campo: string; motivo: string }`.
    - `validarEstudiantes(texto: string, campus: string, existentes: Set<string>): { errores: ErrorFila[]; filas: FilaEstudiante[] }`. La clave de `existentes` es `"CAMPUS|matricula"`.
    - `validarAntecedentes(texto: string, campus: string, estudiantes: Map<string, Set<string>>): { errores: ErrorFila[]; filas: FilaAntecedente[] }`. El mapa va de la clave del estudiante a los periodos que ya tiene.
  - `evaluacion.ts`: `evaluar(e: ExpedienteDatos): { motivos: string[]; incompleta: boolean; noAplicable: boolean; requiereAtencion: boolean }`, que porta `ev()` del v3.
- Mensajes: copiar **literalmente** los de `validateStu` y `validateAnt` del v3.

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - El archivo de estudiantes con errores da 7 errores en las filas 3 a 9; el corregido da 0 errores y 4 filas.
  - El archivo de antecedentes con errores da 7 errores; el corregido da 0.
  - `celdas('OAX,"López, Ana María",x')` da 3 celdas, con `López, Ana María` en la 2.ª.
  - El texto con BOM y CRLF da el mismo resultado que sin ellos.
  - Un antecedente `2026-2` da el error con el motivo `El periodo 2026-2 aún no concluye…` (P-01).
  - `evaluar` de Diego da `incompleta`; el de Gabriela da `noAplicable`; el de Paula da `incompleta`.
- [ ] **Paso 2:** `npm test -- dominio`. Esperado: FALLA (los módulos no existen).
- [ ] **Paso 3:** portar `cells`, `lines`, `validateStu`, `validateAnt`, `campusErr` y `ev` de `prototipo_v3.js` con las firmas de arriba, sin acceso a la base de datos.
- [ ] **Paso 4:** `npm test -- dominio`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: reglas de importación y evaluación portadas del v3».

### Tarea 3: autenticación por perfil

**Archivos:**
- Crear: `servidor/src/auth/auth.module.ts`, `auth.controller.ts`, `auth.service.ts`, `jwt.guard.ts`, `publico.decorator.ts`, `usuario-actual.decorator.ts`
- Modificar: `servidor/src/app.module.ts` (la guardia JWT queda **global**; solo `@Publico()` se salta)
- Prueba: `servidor/test/e2e/autenticacion.e2e-spec.ts`

**Interfaces:**
- Produce:
  - `POST /auth/entrar {correo, contrasena}` → `200 {token, usuario: {nombre, rol, campus, matricula}}`, o `401 {"mensaje":"Correo o contraseña incorrectos"}`.
  - `type Sesion = { id: number; rol: 'estudiante'|'tutor'|'coord_campus'|'coord_nacional'; campus: string|null; matricula: string|null; nombre: string }`, que se obtiene con `@UsuarioActual()`.
  - Token: firmado con `JWT_SECRETO`, vence en 8 h. En cada petición, la guardia vuelve a leer al usuario de la base de datos: si ya no existe, responde `401`.
  - `test/ayudas.ts`: `entrar(app, correo): Promise<string>`, que devuelve el token.

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - **PS-A01:** las 7 cuentas responden `200`, cada una con su rol y su campus de la tabla de la tarea 1.
  - **PS-A02:** contraseña mala y correo inexistente responden `401` con el cuerpo idéntico.
  - **PS-A03:** `GET /estudiantes` sin token, con un carácter del token cambiado y con un token firmado con `expiresIn: -1` responde `401` en los tres.
  - **PS-A04:** `SELECT hash FROM usuario` → todos empiezan con `$2` y ninguno es igual a `Prueba2026!`.
  - **Punto de revisión 1:** borrar al usuario después de emitir su token hace que `GET /estudiantes` responda `401`.
- [ ] **Paso 2:** `npm run test:e2e -- autenticacion`. Esperado: FALLA.
- [ ] **Paso 3:** implementar el módulo con bcryptjs (`compare`) y `@nestjs/jwt`.
- [ ] **Paso 4:** `npm run test:e2e -- autenticacion`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: autenticación por perfil con hash y JWT».

### Tarea 4: alcance, lista y expediente

**Archivos:**
- Crear: `servidor/src/alcance/alcance.service.ts`, `servidor/src/estudiantes/estudiantes.controller.ts`, `estudiantes.service.ts`
- Prueba: `servidor/test/e2e/permisos-consulta.e2e-spec.ts`

**Interfaces:**
- Consume: `Sesion` (tarea 3), `evaluar` (tarea 2), `pool` (tarea 1).
- Produce:
  - `AlcanceService.puedeVer(s: Sesion, campus: string, matricula: string, c?: PoolClient): Promise<boolean>`. Las reglas son las de `canSee` del v3:
    - El estudiante solo ve su propio expediente.
    - El tutor solo ve a sus estudiantes con asignación activa y estado ACTIVO.
    - La coordinación de campus ve solo su sede.
    - La coordinación nacional ve todo.
  - `AlcanceService.filtroLista(s: Sesion): { sql: string; params: unknown[] }`, la cláusula `WHERE` equivalente a `vis()`.
  - `GET /estudiantes` → `200 [{campus, matricula, nombre, tutor, situacion: string[]}]`.
  - `GET /estudiantes/:campus/:matricula` → `200 {estudiante, evaluacion, sesiones, acuerdos, asignaciones, fechaSeguimiento}`, o `404 {"mensaje":"Sin acceso"}`.

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - **PS-P01:** Carla obtiene en la lista exactamente `['00260101']`; su expediente responde `200`; `OAX/00260103` responde `404` con `Sin acceso`.
  - **PS-P04** (consulta): `coord.oax` en `PUE/00250201` responde `404`.
  - **PS-P06** (consulta): `coord.nacional` en `VER/00250301` responde `200`.
  - Lucía obtiene una lista sin estudiantes de Raúl.
  - **Punto de revisión 2:** `OAX/00269999` (no existe) y `OAX/00260103` (ajeno), consultados por Carla, dan la misma respuesta, igual en estado y en cuerpo.
- [ ] **Paso 2:** `npm run test:e2e -- permisos-consulta`. Esperado: FALLA.
- [ ] **Paso 3:** implementar el servicio y el controlador. El expediente se arma con consultas parametrizadas, nunca concatenando texto en el SQL.
- [ ] **Paso 4:** `npm run test:e2e -- permisos-consulta`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: alcance por perfil en lista y expediente».

### Tarea 5: importación transaccional con reversión

**Archivos:**
- Crear: `servidor/src/importaciones/importaciones.controller.ts`, `importaciones.service.ts`, `servidor/src/bitacora/bitacora.service.ts`
- Migración: `servidor/db/migraciones/002_importacion.sql`, con la tabla `validacion(id uuid PK, campus, tipo, filas jsonb, creada_por, usada_en NULL)`
- Prueba: `servidor/test/e2e/importacion.e2e-spec.ts`

**Interfaces:**
- Consume: `validarEstudiantes` y `validarAntecedentes` (tarea 2), `enTransaccion` (tarea 1), `Sesion` (tarea 3).
- Produce:
  - `POST /importaciones/:tipo/validar` (`tipo` ∈ `estudiantes` | `antecedentes`; cuerpo `text/csv`; solo `coord_campus`, campus = el de la sesión):
    - `422 {errores: ErrorFila[], totalAntes, totalDespues}`, o
    - `200 {validacionId, filas: n, totalActual}`.
  - `POST /importaciones/:validacionId/confirmar` → `200 {importadas, totalAntes, totalDespues}`, `409` (validación ya usada o conflicto de unicidad) o `500` (falla).
  - `BitacoraService.registrar(c: PoolClient, entrada: {responsable, campus, accion, antes?, despues?, motivo?, autorOriginal?})`. **Siempre usa el cliente de la transacción**, para que la reversión también quite el registro.

Lo que hace `confirmar`, en un solo `enTransaccion`:
1. `SELECT … FOR UPDATE` de la validación; si `usada_en` no es nulo, responde `409`.
2. Inserta las filas una por una. Con `NODE_ENV=test` y `FALLA_IMPORTACION_TRAS_FILAS=n`, lanza `Error('Falla simulada a mitad de la importación')` después de la fila *n*.
3. Registra en la bitácora y marca la validación como usada.

Un error `23505` se traduce a `409` con el mensaje `El estudiante <matrícula> ya existe (se registró después de validar). No se importó ninguna fila.` Cualquier otro error se traduce a `500` con el mensaje `La importación falló y se revirtió por completo. No se importó ninguna fila.`

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - **PS-I01:** validar el archivo de estudiantes con errores como `coord.oax` responde `422`, 7 errores, `totalAntes = totalDespues = 8`.
  - **PS-I02:** validar el corregido y luego confirmar responde `200`, total 8 → 12; los 4 nuevos sin asignación; `matricula = '00260105'`.
  - **PS-I03:** con `FALLA_IMPORTACION_TRAS_FILAS=2`, confirmar responde `500` con el mensaje de reversión. Luego, `COUNT(*)` de OAX = 8, ninguna fila de `00260105` ni de `00260108`, y `bitacora` sin una acción nueva de importación.
  - **PS-I04:** validar el corregido; desde otra conexión del `pool`, `INSERT` de `(OAX, 00260109)`; confirmar. Resultado: `409` con `00260109`; total 9 (solo la fila insertada por la otra conexión); `00260105` no existe.
  - **PS-I05:** confirmar el mismo `validacionId` dos veces da `200` y luego `409`; total 12.
  - **PS-I06:** antecedentes con errores dan `422`, 7 errores, 13 → 13; los corregidos, después de los estudiantes, dan 13 → 17.
  - **PS-P03:** `lucia.herrera` → `validar` responde `403`.
  - **PS-P04** (importación): `coord.oax` con un CSV cuyas filas son `PUE` responde `422`, con motivo `Campus de otra sede: solo se importa la propia`.
  - **PS-P06** (importación): `coord.nacional` → `validar` responde `403`.
- [ ] **Paso 2:** `npm run test:e2e -- importacion`. Esperado: FALLA.
- [ ] **Paso 3:** implementar el controlador, el servicio y la bitácora como se describe arriba.
- [ ] **Paso 4:** `npm run test:e2e -- importacion`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: importación transaccional con reversión completa ante fallas».

### Tarea 6: asignación de tutor

**Archivos:**
- Crear: `servidor/src/asignaciones/asignaciones.controller.ts`, `asignaciones.service.ts`
- Prueba: `servidor/test/e2e/asignacion.e2e-spec.ts`

**Interfaces:**
- Consume: `AlcanceService` (tarea 4), `BitacoraService` y `enTransaccion` (tareas 1 y 5).
- Produce: `POST /estudiantes/:campus/:matricula/asignacion {tutorId, motivo}`.
  - Solo `coord_campus` de esa sede. Si el estudiante no está en su alcance: `404 «Sin acceso»`. Con otro rol: `403 «Solo la coordinación de la sede asigna tutores.»`.
  - Se valida en este orden, con los mensajes de `doAssign` del v3 (`422`): estudiante ACTIVO; tutor existente, de rol tutor y **de la misma sede**; distinto al activo; motivo no vacío (sin contar espacios).
  - En una transacción: cierra la asignación activa con `fin = hoy()`, inserta la nueva con `inicio = hoy()` y registra en la bitácora (antes, después, motivo).

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - **PS-P02:** `coord.oax` cambia a Carla de Raúl a Lucía con un motivo y recibe `200`. Después, Raúl en `OAX/00260101` recibe `404 Sin acceso` y Lucía recibe `200`; hay exactamente 1 asignación activa.
  - **PS-P07:** asignar a Marina Solís (PUE) a `00260103` responde `422` con «El tutor debe ser de la misma sede que el estudiante.».
  - **PS-P06** (asignación): `coord.nacional` responde `403`.
  - Un motivo `"   "` responde `422` con «El motivo es obligatorio.».
- [ ] **Paso 2:** `npm run test:e2e -- asignacion`. Esperado: FALLA.
- [ ] **Paso 3:** implementar.
- [ ] **Paso 4:** `npm run test:e2e -- asignacion`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: asignación de tutor con alcance por sede».

### Tarea 7: sesiones, acuerdos y fecha de seguimiento

**Archivos:**
- Crear: `servidor/src/seguimiento/seguimiento.controller.ts`, `seguimiento.service.ts`
- Prueba: `servidor/test/e2e/seguimiento.e2e-spec.ts`

**Interfaces:**
- Consume: `AlcanceService`, `BitacoraService`, `reloj`.
- Produce (todos solo para el **tutor activo** del estudiante; los demás roles reciben `403` con el mensaje del v3):
  - `POST /estudiantes/:campus/:matricula/sesiones {fecha, hora, resultado, modalidad, tema, observaciones, avisoFecha?, avisoHora?}`, con las reglas de `doSes`: RF-SES-03 y RF-SES-04, y RN-05 con el mensaje «…Registra la sesión como «no asistió».».
  - `POST …/acuerdos {descripcion, fechaLimite}`, con la regla de `doAcu`, P-03: `fechaLimite < hoy()` responde `422` con «La fecha límite debe ser hoy (AAAA-MM-DD) o posterior…». `registrado_en = hoy()`.
  - `PUT …/seguimiento {fecha}`, con la regla de `doF`.

- [ ] **Paso 1: escribir las pruebas que fallan:**
  - **PS-P05:** `coord.oax` → sesión responde `403`.
  - **PS-P06** (sesión): `coord.nacional` responde `403`.
  - **PS-P08:** Lucía registra una sesión de Carla (el tutor activo es Raúl) y recibe `403` con «Solo el tutor activo registra sesiones.».
  - **CA-16 en la API:** Lucía registra acuerdos de Diego con fecha `2026-11-02` (`422`), `2026-11-03` (`201`) y `2026-11-17` (`201`). El acuerdo vencido de Mario sigue en su expediente.
  - **CA-11 en la API:** una cancelación del estudiante con aviso posterior al inicio responde `422` y no agrega la sesión.
- [ ] **Paso 2:** `npm run test:e2e -- seguimiento`. Esperado: FALLA.
- [ ] **Paso 3:** implementar.
- [ ] **Paso 4:** `npm run test:e2e -- seguimiento`. Esperado: PASA.
- [ ] **Paso 5:** commit «Servidor: sesiones, acuerdos y seguimiento solo para el tutor activo».

### Tarea 8: persistencia con reinicios reales

**Archivos:**
- Crear: `05_Incremento_Servidor/pruebas/persistencia.mjs`
- Modificar: `05_Incremento_Servidor/docker-compose.yml` (servicio `api` construido desde `servidor/Dockerfile`, en el puerto 3000, con `depends_on: db` y la condición de salud `pg_isready`)

**Interfaces:**
- Consume: los endpoints de las tareas 3 a 7, por HTTP, contra `http://localhost:3000`.
- Produce: `persistencia.mjs` escribe `pruebas/persistencia.json` con `[{id, caso, esperado, observado, pasa}]`.

El script:
1. `docker compose down -v`, luego `up -d --build` y `db:preparar`.
2. Como `coord.oax`: importar el archivo corregido y asignar a Ana con Lucía. Como Lucía: una sesión «asistió» de Ana.
3. Tomar una **huella**: total OAX, tutor de Ana y número de sesiones de Ana.
4. **PS-D01:** `docker compose restart api`, esperar a que `/salud` responda `200`, entrar de nuevo y comparar la huella.
5. **PS-D02:** `docker compose restart db api`, luego `docker compose down` (sin `-v`) y `up -d`, y comparar la huella.

- [ ] **Paso 1:** agregar `GET /salud` (público; responde `200 {bd: "ok"}` después de un `SELECT 1`) y escribir `persistencia.mjs`.
- [ ] **Paso 2:** `node 05_Incremento_Servidor/pruebas/persistencia.mjs`. Esperado: PS-D01 y PS-D02 con `pasa: true` y la huella `{oax: 12, tutorAna: "Lucía Herrera", sesionesAna: 1}` antes y después.
- [ ] **Paso 3:** comprobar que el caso puede fallar: correr el script con `down -v` en lugar de `down` y confirmar que PS-D02 reporta `pasa: false`. Después regresar a `down`.
- [ ] **Paso 4:** commit «Servidor: prueba de persistencia con reinicio de la API y de PostgreSQL».

### Tarea 9: ejecutor de evidencia e informe para la clienta

**Archivos:**
- Crear: `05_Incremento_Servidor/pruebas/ejecutar.mjs`, `05_Incremento_Servidor/_generar_pdf.mjs`
- Generados: `pruebas/resultados.json`, `pruebas/RESULTADOS.md`, `05_Incremento_Servidor/Resultados_incremento_servidor.pdf`
- Modificar: `README.md` (estado del incremento) y `04_Entrega_E3/HISTORIAL_DE_VERSIONES.md` (tag `v6.0-servidor`)

**Interfaces:**
- Consume: Jest con `--json --outputFile`, que da los casos PS-A, PS-P e PS-I (el nombre de cada `it` empieza con su ID, por ejemplo `it('PS-I03 …')`); `persistencia.json` (tarea 8); y `htmlAPdf`, `tabla` y `CSS` de `04_Entrega_E3/_pdf.mjs`.
- Produce: `resultados.json`, con `{version: {tag, commit, fecha}, total, pasan, casos: [{id, verificacion, caso, esperado, observado, pasa}]}`.

**Versión probada:** el ejecutor se niega a correr si `git status --porcelain` no está vacío. Así la versión reportada es exactamente un commit. Lee el tag con `git describe --tags --exact-match`, o reporta el commit solo.

**Observado:** cada caso de Jest escribe lo observado con `registrarObservado(id, texto)`, que se define en `test/ayudas.ts` y anexa a `test/observado.json`. Ejemplo: `"500 «La importación falló…»; OAX 8 → 8; bitácora sin cambios"`.

- [ ] **Paso 1:** escribir `ejecutar.mjs`: levanta el compose, corre `npm run test:e2e -- --json`, corre `persistencia.mjs`, cruza todo con la tabla de casos de este plan y genera el JSON y el MD.
- [ ] **Paso 2:** ejecutar en un árbol limpio, con el commit del tag `v6.0-servidor`. Esperado: los 20 casos de la tabla, cada uno con lo observado y `pasa: true`.
- [ ] **Paso 3:** escribir `_generar_pdf.mjs`. Secciones del PDF:
  1. Versión probada.
  2. Cómo reproducir.
  3. Una tabla por verificación con lo esperado y lo observado.
  4. Regresión de E3: CA-11, CA-16 y P-01.
  5. Limitaciones.
- [ ] **Paso 4:** revisar el PDF a mano: el tag y el commit coinciden con `git log -1`.
- [ ] **Paso 5:** commit «Servidor: evidencia de las tres verificaciones para la clienta». Luego `git tag -a v6.0-servidor` y push del commit y del tag.
- [ ] **Paso 6:** dejar en Slack un **borrador** (no enviar) en el hilo de la clienta en #general, con la versión probada, el resumen por verificación y el PDF adjunto.

---

## Fuera de este incremento

Lo pide el SRS, pero no las tres verificaciones. Se planea aparte:
- Interfaz web conectada a la API: React, o el v3 consumiendo la API.
- Reportes de campus y resumen nacional (RF-REP).
- Correcciones con bitácora (RF-AUD-01, 02).
- Aportes del estudiante (RF-ACU-03).
- Confirmación de cumplimiento (RF-ACU-02).

Sus reglas siguen probadas en el v3 aceptado.

## Orden y dependencias

T1 → T2 → T3 → T4 → (T5, T6, T7 en cualquier orden) → T8 → T9. Las tareas T5 a T7 dependen de `AlcanceService` y de `Sesion`; T8 y T9 necesitan todas las anteriores.
