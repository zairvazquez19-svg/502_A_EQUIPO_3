# Proceso principal · Descripción de procesos, fallas y problemas identificados

**Sistema de Seguimiento de Tutorías · Prototipos del incremento E2 · 29 nov 2026**

Este documento describe el proceso principal que se construirá y se someterá a su revisión: las tareas que lo componen, qué ocurre cuando todo sale bien, qué ocurre cuando algo falla y los problemas que el equipo identificó al diseñar los prototipos.

El proceso principal corresponde a lo que usted indicó que se debe comprobar: **permisos por perfil**, **importación completa o reversión si falla** y **aplicación de RN-06 y RN-07**. No agrega funciones fuera del SRS v1.3.

Cada pantalla existe en tres niveles de fidelidad:

| Nivel | Qué muestra | Para qué sirve |
|---|---|---|
| Baja | Distribución de la pantalla: bloques, títulos y botones; el texto aparece como líneas grises. | Acordar qué va en cada pantalla y en qué orden. |
| Media | La misma estructura con los textos y datos reales, en escala de grises. | Revisar contenido, mensajes y reglas sin distraerse con colores. |
| Alta | Diseño final con colores, tipografía e indicadores de estado. | Ver cómo se verá la aplicación. |

Datos de prueba: los mismos datos ficticios del prototipo v3 y de los criterios de aceptación (campus OAX, fecha de prueba 3 nov 2026, periodo actual 2026-2, último concluido 2026-1).

---

## Tarea 1 · Iniciar sesión

**Pantallas:** 01 (inicio de sesión) y 02 (error). **Requisito:** RNF-01.

**Flujo normal**
1. La persona escribe su correo institucional de prueba y su contraseña.
2. El sistema verifica la cuenta y abre la vista que corresponde a su rol: coordinación de campus → «Estudiantes»; tutor → «Mis estudiantes»; estudiante → «Mi expediente».
3. En la parte superior se muestran el nombre, el rol, el periodo actual y el último periodo concluido, calculados con la fecha y el catálogo (RNF-08).

**Fallas y cómo responde el sistema**

| Falla | Respuesta |
|---|---|
| Correo o contraseña incorrectos | Mensaje «Correo o contraseña incorrectos». No indica cuál de los dos falló, para no revelar qué cuentas existen (pantalla 02). |
| Sesión vencida o cerrada | Se regresa a la pantalla de inicio de sesión; no se muestra ningún dato. |
| Intento de entrar a una dirección sin haber iniciado sesión | El servidor rechaza la petición y redirige al inicio de sesión. |

---

## Tarea 2 · Importar estudiantes (todo o nada)

**Pantallas:** 03 a 07. **Requisitos:** RF-IMP-01 a 08, RNF-02. **Criterios:** CA-01, CA-02.

**Flujo normal**
1. La coordinación de campus entra a «Importar CSV», paso 1, y selecciona el archivo de estudiantes de su sede.
2. Pulsa «Validar». El sistema revisa todas las filas antes de guardar nada.
3. Si no hay errores, muestra la vista previa y el botón «Confirmar importación» (pantalla 05).
4. Al confirmar, las filas se guardan **juntas en una sola operación**. Los estudiantes nuevos aparecen como «Pendiente de asignación» y la matrícula 00260105 conserva sus ceros (pantalla 06).
5. La importación queda registrada en la bitácora de la sede.

**Fallas y cómo responde el sistema**

| Falla | Respuesta |
|---|---|
| El archivo tiene errores (campus desconocido, campo vacío, correo inválido, periodo fuera del catálogo, duplicado, estado no válido, otra sede) | Se rechaza **el archivo completo**. Se muestra el reporte con fila, campo, motivo y cómo corregirlo, y el total antes y después del intento (8 → 8). Pantalla 04, CA-01. |
| Encabezados distintos o número de columnas distinto | Se rechaza el archivo e indica las columnas acordadas. |
| Una matrícula ya existe en el sistema | Es error; no se sobrescribe (RF-IMP-06). |
| Algo falla **mientras se guarda** (por ejemplo, otra persona registró la misma matrícula entre la validación y la confirmación, o se pierde la conexión con la base de datos) | Se revierten todos los cambios: 0 filas incorporadas, total 8 → 8. Se pide volver a validar (pantalla 07). |
| Una persona sin permiso intenta importar (tutor, estudiante, coordinación nacional o coordinación de otra sede) | La opción no aparece en su menú y, si se intenta por otra vía, el servidor la rechaza. |

---

## Tarea 3 · Importar antecedentes académicos (todo o nada)

**Pantalla:** 08. **Requisitos:** RF-IMP-01 a 08. **Criterios:** CA-03, CA-04.

**Flujo normal:** igual que la tarea 2, en el paso 2 y después de importar estudiantes. Al terminar, el expediente de cada estudiante muestra sus antecedentes y el sistema vuelve a calcular su situación (por ejemplo, Mario Gil Reyes queda con «Evaluación incompleta» porque le falta 2026-1, CA-04).

**Fallas y cómo responde el sistema**

| Falla | Respuesta |
|---|---|
| Errores en el archivo (promedio fuera de 0 a 10 o con coma decimal, materias no enteras, cursadas menor que 1, reprobadas mayores que cursadas, duplicados, estudiante inexistente) | Se rechaza el archivo completo con 7 errores; antecedentes 13 → 13 (CA-03). |
| Un antecedente del mismo estudiante y periodo ya existe | Es error; no se sobrescribe. |
| Falla al guardar | Se revierte todo, como en la tarea 2. |

---

## Tarea 4 · Permisos por perfil

**Pantallas:** 03, 09, 12 y 13. **Requisitos:** sección 7 del SRS, RNF-01. **Criterio:** CA-06.

**Flujo normal**

| Perfil | Qué ve y qué puede hacer en este incremento |
|---|---|
| Coordinación de campus | Estudiantes de su sede; importar CSV de su sede. |
| Tutor | Solo sus estudiantes con asignación activa, con motivos e indicadores. |
| Estudiante | Solo su propio expediente, con motivos en lenguaje claro y respetuoso. |
| Coordinación nacional | Consulta de toda la red; no importa ni modifica. |

Los permisos se revisan **en el servidor en cada operación**, no solo ocultando botones.

**Fallas y cómo responde el sistema**

| Falla | Respuesta |
|---|---|
| Un tutor abre por matrícula un expediente que no le corresponde (por ejemplo, Lucía Herrera intenta abrir a Carla Jiménez, que tiene a Raúl Mendoza) | Pantalla «Sin acceso»; no se muestra ningún dato del estudiante (pantalla 12). El intento queda registrado como evidencia de acceso rechazado. |
| Una coordinación intenta ver estudiantes de otra sede | Rechazado por el servidor; solo ve su sede. |
| Un estudiante intenta ver otro expediente | Rechazado; solo ve el suyo. |

---

## Tarea 5 · Aplicar RN-06 y RN-07 en el expediente

**Pantallas:** 10, 11 y 13. **Requisitos:** RN-06, RN-07, RN-08, IND-01 a 04. **Criterios:** CA-09, CA-10, CA-15.

**Cómo decide el sistema** (último periodo concluido: 2026-1)

| Situación del estudiante | Resultado | Ejemplo |
|---|---|---|
| Ingresó en 2026-1 o antes y **no** tiene antecedente de 2026-1 | **Evaluación incompleta** (RN-06). Promedio y reprobadas no se evalúan ni se sustituyen con un periodo anterior. | Diego Morales Sánchez (CA-10), Paula Ortega Ruiz (CA-15) |
| Ingresó **después** de 2026-1 (en 2026-2) | **Evaluación académica aún no aplicable** (RN-07). No es información faltante. | Gabriela Ramos Torres (CA-09) |
| En ambos casos | Inasistencias (RN-03) y acuerdos vencidos (RN-04) **sí** se evalúan. Si no hay motivos, no se muestra «sin problemas» (RN-08). | Paula: requiere atención por 2 inasistencias |

Los indicadores muestran leyendas cuando no hay datos («Sin información suficiente», «Sin sesiones celebradas», «No aplica»), nunca un cero. La evolución del promedio indica qué periodos compara (Diego: 2025-1 → 2025-2, +0.6).

**Fallas y cómo responde el sistema**

| Falla | Respuesta |
|---|---|
| Se importa después el antecedente que faltaba | El expediente deja de mostrar «Evaluación incompleta» y se evalúan RN-01 y RN-02 con ese periodo. |
| Cambia la fecha y concluye un nuevo periodo | El sistema recalcula el último periodo concluido con el catálogo (RNF-08); no se escribe a mano. |

---

## Problemas identificados al diseñar los prototipos

| # | Problema | Impacto | Acción propuesta | ¿Requiere su aprobación? |
|---|---|---|---|---|
| 1 | El SRS enviado dice «Versión 1.2» en la primera página, pero su control de cambios incluye la fila 1.3 sin fecha. | Confusión sobre qué versión se revisa. | Se aclaró por mensaje que la versión vigente es la 1.3, sin cambios de requisitos. En la versión 1.4 se corrigen la leyenda y las fechas. | No. Es una corrección editorial. |
| 2 | Los datos ficticios del prototipo v3 incluyen una tutora llamada «Elena Vargas» (PUE), igual que su nombre. | Puede confundirse con una persona real en la bitácora y en las pruebas. | Cambiar ese nombre ficticio en los datos de prueba del incremento. | No. Solo cambia un dato ficticio. |
| 3 | El SRS no dice qué pasa si otra persona registra la misma matrícula entre la validación y la confirmación. | Podría quedar una importación parcial si no se controla. | El sistema vuelve a validar al guardar y, si encuentra el conflicto, revierte todo (pantalla 07). Esto se deriva de RF-IMP-06, RF-IMP-07 y RNF-02. | No. Aplica reglas ya acordadas; se le informa para su conocimiento. |
| 4 | En la lista del tutor, un estudiante con dos motivos ocupa dos renglones (pantalla 09) y el segundo renglón parece de otro estudiante. | Lectura confusa de la lista. | En la aplicación, los motivos de un mismo estudiante se mostrarán dentro de la misma fila. | No. Es un ajuste de diseño. |
| 5 | El texto que ve el estudiante («Tu tutor quiere acompañarte…») es una propuesta del equipo para cumplir RF-ATN-02 (lenguaje claro y respetuoso). | La redacción final debe ser aceptable para la institución. | Se usará este texto salvo que usted indique otro. | Sí, solo si desea cambiar la redacción. |
| 6 | El registro de accesos rechazados (pantalla 12) se guardará en la bitácora de la sede; el SRS pide evidencia de estos intentos, pero no dice dónde se consultan. | Definir quién puede ver esos registros. | Se mostrarán con los mismos permisos que la bitácora: coordinación de su sede y coordinación nacional. | No. Sigue la tabla de permisos de la bitácora. |
