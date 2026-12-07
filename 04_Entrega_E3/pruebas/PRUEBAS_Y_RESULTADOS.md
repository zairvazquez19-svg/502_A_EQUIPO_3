# Pruebas, resultados y problemas identificados

**Sistema de Seguimiento de Tutorías · Equipo 3 (502 A) · Entrega «3. Construir y validar» · 29 nov 2026 · revisión 2: 30 nov 2026**

- **Qué se probó:** la aplicación parcial [`prototipo_v3.html`](../../02_Prototipos/v3_actual/prototipo_v3.html), en las 5 tareas del proceso principal «Alta y seguimiento de un estudiante».
- **Primera ejecución:** **33 de 38 casos pasaron.** La verificación integrada del v3 pasó sus **15 de 15** criterios de aceptación (CA-01 a CA-15).
- **Problemas encontrados:** 5, todos en pruebas exploratorias (casos límite que el SRS no detalla). Uno es de severidad alta. Además se registran 3 limitaciones conocidas de esta versión parcial.
- **Después de corregir:** se corrigieron 4 problemas (P-01, P-02, P-04 y P-05) y se agregó un caso para el lector de CSV nuevo (PR-39). Pasaron **38 de 39 casos** y los 15 de 15 CA. Solo fallaba PR-31 (P-03), que dependía de una decisión de la clienta.
- **Revisión 2 (30 nov, tras la revisión de la clienta):** la clienta eligió la **opción B para P-03** (fecha límite de un acuerdo nuevo: hoy o posterior; los vencidos ya registrados se conservan). Se implementó, se agregó **CA-16** al SRS v1.4 y PR-31 se ejecuta con tres fechas (**PR-31a** ayer, **PR-31b** hoy, **PR-31c** futura), más **PR-41** para los acuerdos vencidos ya registrados. Además, **PR-40** prueba el **recorrido completo de Ana Cruz López** (T1 → T5) en una sola sesión, como pidió la clienta. Ahora pasan **43 de 43 casos** y **16 de 16 CA**.
- **Presentación final (7 dic):** se agregaron PR-42 a PR-48 para requisitos del SRS v1.4 que no tenían una prueba directa. En `v7.0-final` pasan **50 de 50 casos** y **16 de 16 CA**. Esa evidencia está en [`06_Presentacion_Final/evidencia/`](../../06_Presentacion_Final/evidencia/); este documento conserva el estado de E3.

## 1. Cómo se hicieron las pruebas

Las pruebas son **automáticas y repetibles**. El ejecutor abre el v3 en Google Chrome sin interfaz, recarga la página antes de cada caso para que ninguno dependa de otro, ejecuta los pasos y compara lo obtenido con lo esperado.

```bash
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs   # desde la raíz del repositorio; requiere Node 22+ y Chrome
```

| Archivo | Contenido |
|---|---|
| [`casos.mjs`](casos.mjs) | Los 43 casos: tarea, tipo, requisito, pasos, resultado esperado y cómo se comprueba |
| [`ejecutar_pruebas.mjs`](ejecutar_pruebas.mjs) | El ejecutor |
| [`resultados.md`](resultados.md) | Tabla completa de la última ejecución, con lo esperado frente a lo obtenido en cada caso |
| [`resultados.json`](resultados.json) | Los mismos resultados en formato de datos |
| [`recorrido_ana_expediente.png`](recorrido_ana_expediente.png) | Captura del expediente de Ana al cerrar el recorrido (PR-40), tomada por el ejecutor |
| [`../3_Resultados_de_pruebas.pdf`](../3_Resultados_de_pruebas.pdf) | Resultado actualizado para la clienta (lo genera `node 04_Entrega_E3/_generar_pdf.mjs`) |

Hay tres tipos de caso:

- **Funcional:** el camino principal de la tarea, con datos válidos.
- **Validación:** datos inválidos o acciones no permitidas, que el sistema debe rechazar.
- **Exploratoria:** casos límite que el SRS no detalla. En cada una, el «esperado» explica el criterio usado.

Los datos son los ficticios del prototipo, con fecha de prueba 3 nov 2026 a las 12:00. Son los mismos CSV de los criterios de aceptación.

## 2. Resumen de resultados

| Tarea | 1.ª ejecución (38 casos) | Tras corregir (39 casos) | Revisión 2 (43 casos) |
|---|---|---|---|
| T1 · Importar estudiantes desde CSV | 7 de 8 (falla PR-07) | 9 de 9 (se agrega PR-39) | 9 de 9 |
| T2 · Importar antecedentes académicos | 5 de 6 (falla PR-14) | 6 de 6 | 6 de 6 |
| T3 · Asignar tutor | 6 de 7 (falla PR-21) | 7 de 7 | 7 de 7 |
| T4 · Registrar sesión y acuerdo | 9 de 10 (falla PR-31) | 9 de 10 (PR-31: decisión de la clienta) | 13 de 13 (PR-31a a PR-31c y PR-41) |
| T5 · Consultar el expediente (casos complementarios) | 6 de 6 | 6 de 6 | 6 de 6 |
| Recorrido completo de Ana (T1 → T5) | — | — | 1 de 1 (PR-40) |
| Transversal (bitácora) | 0 de 1 (falla PR-38) | 1 de 1 | 1 de 1 |
| **Total** | **33 de 38** | **38 de 39** | **43 de 43** |
| Verificación integrada (CA) | 15 de 15 | 15 de 15 | 16 de 16 (se agrega CA-16) |

| Tipo | 1.ª ejecución | Tras corregir | Revisión 2 |
|---|---|---|---|
| Funcional | 14 de 14 | 14 de 14 | 15 de 15 |
| Validación | 16 de 16 | 17 de 17 | 21 de 21 |
| Exploratoria | 3 de 8 | 7 de 8 | 7 de 7 |

En la revisión 2, PR-31 dejó de ser exploratorio: con la decisión de la clienta ya es una regla del SRS (validación).

**Lectura:** el proceso principal funciona completo. Todo camino válido termina bien y toda acción inválida que pide el SRS se rechaza con un mensaje que explica cómo corregirla. Los problemas aparecieron solo en casos límite que el SRS no detalla.

La tabla siguiente muestra el resultado de la **primera ejecución**. El estado de cada problema después de corregir está en la sección 3.

### Casos por tarea

| ID | Tarea | Caso | Requisito | Resultado |
|---|---|---|---|---|
| PR-01 | T1 | CSV de estudiantes con errores: 7 errores en filas 3 a 9; total sin cambio | RF-IMP-04, 07 · CA-01 | Pasa |
| PR-02 | T1 | CSV corregido: válido, no se guarda hasta confirmar | RF-IMP-08 | Pasa |
| PR-03 | T1 | Confirmar: 8 → 12, 4 «pendientes de asignación», matrícula con ceros | RF-IMP-03, 08 · CA-02 | Pasa |
| PR-04 | T1 | Reimportar el mismo archivo: rechazado, no sobrescribe | RF-IMP-06 | Pasa |
| PR-05 | T1 | Archivo vacío o con encabezados distintos: rechazado | RF-IMP-02, 04 | Pasa |
| PR-06 | T1 | Archivo de Excel con BOM y CRLF: aceptado | RF-IMP-02 | Pasa |
| PR-07 | T1 | Nombre con coma entre comillas | RF-IMP-02 | **Falla → P-04** |
| PR-08 | T1 | 900 estudiantes: importados y listados en 5 ms | RNF-06 | Pasa |
| PR-39 | T1 | Comillas escapadas y campo vacío entre comillas (agregado al corregir P-04) | RF-IMP-02, 04 | Pasa (2.ª ejecución) |
| PR-09 | T2 | CSV de antecedentes con errores: 7 errores; 13 → 13 | RF-IMP-04, 05, 07 · CA-03 | Pasa |
| PR-10 | T2 | Antecedentes corregidos: 13 → 17; Mario con evaluación incompleta | RF-IMP-08, RN-06 · CA-04 | Pasa |
| PR-11 | T2 | Antecedentes antes que estudiantes: rechazado | RF-IMP-05 | Pasa |
| PR-12 | T2 | Reimportar antecedentes: rechazado | RF-IMP-06 | Pasa |
| PR-13 | T2 | Límites: promedio 0 y 10, reprobadas = cursadas: aceptado | RF-IMP-04 | Pasa |
| PR-14 | T2 | Antecedente del periodo en curso (2026-2) | RN-06 | **Falla → P-01** |
| PR-15 | T3 | Asignar sin motivo: «El motivo es obligatorio.» | RF-ASG-03 | Pasa |
| PR-16 | T3 | Motivo solo con espacios: rechazado | RF-ASG-03 | Pasa |
| PR-17 | T3 | Asignar con motivo: 1 activa, fecha del día, bitácora | RF-ASG-02, 03 | Pasa |
| PR-18 | T3 | Cambiar tutor de Carla: cierra la anterior, 1 activa | RF-ASG-02, 03 · CA-05 | Pasa |
| PR-19 | T3 | Tutor anterior: Carla no aparece, «Sin acceso» | RF-ASG-04 · CA-06 | Pasa |
| PR-20 | T3 | Un tutor intenta asignar: rechazado | RF-ASG-03 | Pasa |
| PR-21 | T3 | Asignar tutor de otra sede llamando a la función | RF-ASG-03, SRS §7 | **Falla → P-02** |
| PR-22 | T4 | Cancelación del estudiante con aviso tardío: rechazada, pide «no asistió» | RF-SES-03, RN-05 · CA-11 | Pasa |
| PR-23 | T4 | Cancelación con aviso previo: guardada con hora del aviso | RF-SES-03 | Pasa |
| PR-24 | T4 | «Asistió» en sesión futura: rechazado | RF-SES-04 | Pasa |
| PR-25 | T4 | «Programada» en sesión pasada: rechazado | RF-SES-04 | Pasa |
| PR-26 | T4 | Sesión válida: autora la tutora; asistencia 1 de 1 | RF-SES-01 | Pasa |
| PR-27 | T4 | Acuerdo sin fecha límite: rechazado | RF-ACU-01 | Pasa |
| PR-28 | T4 | Acuerdo «Pendiente» y fecha de seguimiento | RF-ACU-01, 04, RF-SES-05 | Pasa |
| PR-29 | T4 | Héctor con seguimiento vencido: «Pendiente de programación» | RF-SES-05 · CA-12 | Pasa |
| PR-30 | T4 | Tutora que no es la activa registra sesión: rechazado | RF-SES-01 | Pasa |
| PR-31 | T4 | Acuerdo con fecha límite ya pasada | RF-ACU-01, RN-04 | **Falla → P-03** |
| PR-31a | T4 | P-03 opción B · fecha límite de **ayer** (2 nov): rechazado | RF-ACU-01 (SRS v1.4) · CA-16 | Pasa (revisión 2) |
| PR-31b | T4 | P-03 opción B · fecha límite de **hoy** (3 nov): «Pendiente» | RF-ACU-01 (SRS v1.4) · CA-16 | Pasa (revisión 2) |
| PR-31c | T4 | P-03 opción B · fecha límite **futura** (17 nov): «Pendiente» | RF-ACU-01 (SRS v1.4) · CA-16 | Pasa (revisión 2) |
| PR-41 | T4 | El acuerdo vencido de Mario (15 oct) se conserva y sigue contando para RN-04 | RF-ACU-04, RN-04 | Pasa (revisión 2) |
| PR-32 | T5 | Diego: evaluación incompleta, 2025-1 → 2025-2: +0.6 | RN-06, IND-01 · CA-10 | Pasa |
| PR-33 | T5 | Gabriela: aún no aplicable | RN-07 · CA-09 | Pasa |
| PR-34 | T5 | Paula: evaluación incompleta | RN-06 · CA-15 | Pasa |
| PR-35 | T5 | Gabriela con 2 inasistencias: «Requiere atención» | RN-08 | Pasa |
| PR-36 | T5 | El estudiante aporta a un acuerdo; el estado no cambia | RF-ACU-03 | Pasa |
| PR-37 | T5 | El estudiante intenta ver otro expediente: «Sin acceso» | SRS §7 | Pasa |
| PR-40 | Recorrido | **Recorrido completo de Ana Cruz López**: T1 → T5 en una sesión, solo desde la interfaz; el expediente de Ana muestra la sesión, el acuerdo y el seguimiento de la T4 | Proceso principal | Pasa (revisión 2) |
| PR-38 | — | Hora de la bitácora frente a la fecha vigente | RF-AUD-03, RNF-08 | **Falla → P-05** |

## 3. Problemas identificados

| ID | Severidad | Problema | Caso | Causa | Corrección | Estado |
|---|---|---|---|---|---|---|
| **P-01** | **Alta** | **Se aceptaba un antecedente del periodo en curso.** Se importó un antecedente de 2026-2 aunque ese periodo termina el 31 ene 2027. Cuando 2026-2 concluyera, el antecedente real se rechazaría como «ya existe», porque RF-IMP-06 prohíbe sobrescribir, y el dato prematuro quedaría fijo. | PR-14 | `validateAnt` solo comparaba el periodo contra el catálogo completo, sin excluir el periodo actual | `validateAnt` acepta solo periodos concluidos (`CONC`) y rechaza con «El periodo 2026-2 aún no concluye: solo se importan antecedentes de periodos concluidos (2025-1 a 2026-1)». | **Corregido**: PR-14 pasa |
| P-02 | Media | **La regla «tutor de la misma sede» solo existía en la interfaz.** La lista de tutores solo ofrece los de la sede, pero `doAssign` aceptaba un tutor de otra sede si se le llamaba directamente (se asignó Marina Solís, de PUE, a una estudiante de OAX). Con el servidor (RNF-01: cada endpoint valida rol y alcance), esto sería una falla de permisos. | PR-21 | `doAssign` validaba la sede del estudiante, pero no la del tutor | `doAssign` rechaza con «El tutor debe ser de la misma sede que el estudiante.». La misma regla deberá ir en la API. | **Corregido**: PR-21 pasa |
| P-03 | Baja | **Se puede registrar un acuerdo con fecha límite ya pasada.** Por RN-04, el estudiante pasa en ese momento a «Requiere atención» por un acuerdo que nunca estuvo vigente. | PR-31 | `doAcu` solo exige que haya fecha | **Decisión de la clienta (30 nov): opción B.** `doAcu` rechaza una fecha límite anterior a hoy («La fecha límite debe ser hoy (2026-11-03) o posterior…»); los acuerdos vencidos ya registrados se conservan. SRS v1.4: RF-ACU-01, RF-ACU-04 y CA-16. | **Corregido**: PR-31a a PR-31c y PR-41 pasan |
| P-04 | Baja | **No aceptaba campos entre comillas del estándar CSV.** Un nombre como `"López, Ana María"`, que Excel exporta así, se rechazaba con «Se esperaban 7 columnas y hay 8». | PR-07 | `validateStu` y `validateAnt` separaban cada línea con `split(',')` | Nueva función `cells()` que respeta comillas y comillas dobles escapadas (`""`), usada por los dos validadores. Nuevo caso PR-39. | **Corregido**: PR-07 y PR-39 pasan |
| P-05 | Baja | **La hora de la bitácora no salía de la fecha vigente del sistema.** La fecha era la de prueba (3 nov), pero la hora era la del reloj real (por ejemplo, 22:41), así que un registro podía quedar después de «ahora» (12:00). | PR-38 | `log` armaba la marca de tiempo con `T` y `new Date()` | `log` toma fecha y hora de `NOW`, la misma fuente que el resto del sistema. | **Corregido**: PR-38 pasa |

## 4. Limitaciones conocidas: pendientes del incremento en servidor

No son fallas de las pruebas: son partes del SRS que esta versión todavía no cubre. El propio prototipo las avisa en pantalla. A petición de la clienta, quedan identificadas como **pendientes del incremento en servidor** en el acta y en el SRS v1.4 (secciones 9 y 12).

| ID | Limitación | Pendiente del incremento en servidor |
|---|---|---|
| L-01 | «Ver como» elige el rol **sin autenticación**: cualquiera puede verse como cualquier rol. | RNF-01: **autenticación por perfil** (cuentas de prueba con hash) y validación de rol y alcance en cada endpoint |
| L-02 | Los datos **se pierden al recargar** la página. | RNF-05: **persistencia** en PostgreSQL |
| L-03 | La importación «en una sola transacción» se simula en memoria; no hay restricciones únicas de base de datos. | RNF-02: **importación transaccional en PostgreSQL**, con restricciones únicas e **incluida la reversión ante una falla** |

## 5. Siguiente paso

- Compartir con la clienta, por el hilo, `prototipo_v3.html`, [`3_Resultados_de_pruebas.pdf`](../3_Resultados_de_pruebas.pdf), el acta (revisión 2) y el SRS v1.4, y recibir su aceptación funcional.
- Las correcciones están en el registro de cambios del v3 ([`CAMBIOS_v3.md`](../../02_Prototipos/v3_actual/CAMBIOS_v3.md)).
- Incremento en servidor: atender L-01 a L-03 y repetir los casos de permisos e importación contra la API.
