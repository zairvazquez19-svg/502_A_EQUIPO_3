# Pruebas, resultados y problemas identificados

**Sistema de Seguimiento de Tutorías · Equipo 3 (502 A) · Entrega «3. Construir y validar» · 29 nov 2026**

- **Qué se probó:** la aplicación parcial [`prototipo_v3.html`](../../02_Prototipos/v3_actual/prototipo_v3.html), en las 5 tareas del proceso principal «Alta y seguimiento de un estudiante».
- **Resultado:** **33 de 38 casos pasan.** Además, la verificación integrada del v3 pasa sus **15 de 15** criterios de aceptación (CA-01 a CA-15).
- **Problemas encontrados:** 5, todos en pruebas exploratorias (casos límite que el SRS no detalla). Uno es de severidad alta. Además se registran 3 limitaciones conocidas de esta versión parcial.

## 1. Cómo se hicieron las pruebas

Las pruebas son **automáticas y repetibles**. El ejecutor abre el v3 en Google Chrome sin interfaz, recarga la página antes de cada caso para que ninguno dependa de otro, ejecuta los pasos y compara lo obtenido con lo esperado.

```bash
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs   # desde la raíz del repositorio; requiere Node 22+ y Chrome
```

| Archivo | Contenido |
|---|---|
| [`casos.mjs`](casos.mjs) | Los 38 casos: tarea, tipo, requisito, pasos, resultado esperado y cómo se comprueba |
| [`ejecutar_pruebas.mjs`](ejecutar_pruebas.mjs) | El ejecutor |
| [`resultados.md`](resultados.md) | Tabla completa de la última ejecución, con lo esperado frente a lo obtenido en cada caso |
| [`resultados.json`](resultados.json) | Los mismos resultados en formato de datos |

Hay tres tipos de caso:

- **Funcional:** el camino principal de la tarea, con datos válidos.
- **Validación:** datos inválidos o acciones no permitidas, que el sistema debe rechazar.
- **Exploratoria:** casos límite que el SRS no detalla. En cada una, el «esperado» explica el criterio usado.

Los datos son los ficticios del prototipo, con fecha de prueba 3 nov 2026 a las 12:00. Son los mismos CSV de los criterios de aceptación.

## 2. Resumen de resultados

| Tarea | Casos | Pasan | Fallan |
|---|---|---|---|
| T1 · Importar estudiantes desde CSV | 8 | 7 | 1 (PR-07) |
| T2 · Importar antecedentes académicos | 6 | 5 | 1 (PR-14) |
| T3 · Asignar tutor | 7 | 6 | 1 (PR-21) |
| T4 · Registrar sesión y acuerdo | 10 | 9 | 1 (PR-31) |
| T5 · Consultar el expediente | 6 | 6 | 0 |
| Transversal (bitácora) | 1 | 0 | 1 (PR-38) |
| **Total** | **38** | **33** | **5** |

| Tipo | Casos | Pasan |
|---|---|---|
| Funcional | 14 | 14 |
| Validación | 16 | 16 |
| Exploratoria | 8 | 3 |

**Lectura:** el proceso principal funciona completo. Todo camino válido termina bien y toda acción inválida que pide el SRS se rechaza con un mensaje que explica cómo corregirla. Los problemas aparecen solo en casos límite que el SRS no detalla.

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
| PR-32 | T5 | Diego: evaluación incompleta, 2025-1 → 2025-2: +0.6 | RN-06, IND-01 · CA-10 | Pasa |
| PR-33 | T5 | Gabriela: aún no aplicable | RN-07 · CA-09 | Pasa |
| PR-34 | T5 | Paula: evaluación incompleta | RN-06 · CA-15 | Pasa |
| PR-35 | T5 | Gabriela con 2 inasistencias: «Requiere atención» | RN-08 | Pasa |
| PR-36 | T5 | El estudiante aporta a un acuerdo; el estado no cambia | RF-ACU-03 | Pasa |
| PR-37 | T5 | El estudiante intenta ver otro expediente: «Sin acceso» | SRS §7 | Pasa |
| PR-38 | — | Hora de la bitácora frente a la fecha vigente | RF-AUD-03, RNF-08 | **Falla → P-05** |

## 3. Problemas identificados

| ID | Severidad | Problema | Caso | Dónde está | Propuesta | Estado |
|---|---|---|---|---|---|---|
| **P-01** | **Alta** | **Se acepta un antecedente del periodo en curso.** Se importó un antecedente de 2026-2 aunque ese periodo termina el 31 ene 2027. Cuando 2026-2 concluya, el antecedente real se rechazará como «ya existe», porque RF-IMP-06 prohíbe sobrescribir. El dato prematuro quedaría fijo. | PR-14 | `validateAnt`: el periodo solo se compara contra el catálogo completo, sin excluir el periodo actual | Aceptar solo periodos concluidos (`CONC`) y mostrar «El periodo aún no concluye». | Abierto |
| P-02 | Media | **La regla «tutor de la misma sede» solo existe en la interfaz.** La lista de tutores solo ofrece los de la sede, pero `doAssign` acepta un tutor de otra sede si se le llama directamente (se asignó Elena Vargas, de PUE, a una estudiante de OAX). Con el servidor (RNF-01: cada endpoint valida rol y alcance), esto sería una falla de permisos. | PR-21 | `doAssign` valida la sede del estudiante, pero no la del tutor | Agregar en `doAssign` la condición `TUT[n][1] === s.c` y repetirla en la API. | Abierto |
| P-03 | Baja | **Se puede registrar un acuerdo con fecha límite ya pasada.** Por RN-04, el estudiante pasa en ese momento a «Requiere atención» por un acuerdo que nunca estuvo vigente. | PR-31 | `doAcu` solo exige que haya fecha | Pedir confirmación cuando la fecha sea anterior a hoy, o rechazarla. **Decisión de la clienta:** ¿se permiten acuerdos retroactivos? | Por decidir con la clienta |
| P-04 | Baja | **No acepta campos entre comillas del estándar CSV.** Un nombre como `"López, Ana María"`, que Excel exporta así, se rechaza con «Se esperaban 7 columnas y hay 8». | PR-07 | `validateStu` y `validateAnt` separan cada línea con `split(',')` | Usar un lector de CSV que respete comillas, o documentar en el formato que los campos no llevan comas. | Abierto |
| P-05 | Baja | **La hora de la bitácora no sale de la fecha vigente del sistema.** La fecha es la de prueba (3 nov), pero la hora es la del reloj real (por ejemplo, 22:41), así que un registro puede quedar después de «ahora» (12:00). Solo falla si se prueba después del mediodía. | PR-38 | `log` arma la marca de tiempo con `T` y `new Date()` | Tomar fecha y hora de la misma fuente (`NOW`). | Abierto |

## 4. Limitaciones conocidas de la aplicación parcial

No son fallas de las pruebas: son partes del SRS que esta versión todavía no cubre. El propio prototipo las avisa en pantalla.

| ID | Limitación | Requisito pendiente |
|---|---|---|
| L-01 | «Ver como» elige el rol **sin autenticación**: cualquiera puede verse como cualquier rol. | RNF-01 (cuentas de prueba con hash y validación en servidor) |
| L-02 | Los datos **se pierden al recargar** la página. | RNF-05 (persistencia en PostgreSQL) |
| L-03 | La importación «en una sola transacción» se simula en memoria; no hay restricciones únicas de base de datos. | RNF-02 |

## 5. Siguiente paso

- Presentar los problemas P-01 a P-05 a la clienta en la revisión (evidencia 5). P-03 requiere su decisión.
- Las correcciones que se aprueben se registran en el registro de cambios (evidencia 6). Después se vuelve a ejecutar esta batería para confirmar que los 38 casos pasen.
