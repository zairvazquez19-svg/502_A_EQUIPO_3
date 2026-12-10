# 502_A_EQUIPO_3

INGENIERÍA DE SOFTWARE · Sistema de Seguimiento de Tutorías (UTM · campus OAX, PUE y VER, con datos ficticios)

Este sistema da seguimiento a la tutoría de los estudiantes de tres campus:

- importa estudiantes y antecedentes académicos desde CSV, con validación;
- asigna tutores;
- registra sesiones y acuerdos;
- identifica con reglas acordadas a quién **requiere atención**;
- genera reportes por campus y un resumen nacional.

Hay cuatro roles: estudiante, tutor, coordinación de campus y coordinación nacional.

## Presentación final (10 dic 2026)

Lo que está y lo que falta para la presentación final, con la rúbrica, está en [`06_Presentacion_Final/README.md`](06_Presentacion_Final/README.md). El documento que se entrega es `06_Presentacion_Final/502_A_3.pdf`.

## Entrega E3 · «3. Construir y validar»: estado de las evidencias

**Objetivo:** demostrar un proceso principal funcional y gestionar la retroalimentación. **Fecha límite:** lunes 30 nov 2026, 9:59 a. m.

**Proceso principal:** «Alta y seguimiento de un estudiante», con 5 tareas: importar estudiantes, importar antecedentes, asignar tutor, registrar sesión y acuerdo, y consultar el expediente.

**Avance: 6 de 6 evidencias listas.** E3 fue aceptada por la clienta el 30 nov 2026.

| # | Evidencia | Estado | Qué hay | Dónde |
|---|---|---|---|---|
| 1 | Desarrollo de prototipos (Figma) | ✅ Lista | 15 pantallas en alta fidelidad más una portada, navegables. Cada una tiene una ficha con la pantalla, el rol, el requisito y el criterio de aceptación. También en PDF. | [`02_Prototipos/figma_alta_fidelidad/`](02_Prototipos/figma_alta_fidelidad/) |
| 2 | Aplicación parcial con un proceso principal completo (3 a 5 tareas) | ✅ Lista | El prototipo v3 en HTML hace las 5 tareas completas. Se abre en el navegador sin instalar nada. | [`02_Prototipos/v3_actual/prototipo_v3.html`](02_Prototipos/v3_actual/prototipo_v3.html) |
| 3 | Código e historial de versiones (GitHub) | ✅ Lista | 5 *tags* de versión (`v1.0-E1` a `v5.0-E3-figma`), lo que cambió en cada commit y el flujo de ramas. | [`04_Entrega_E3/HISTORIAL_DE_VERSIONES.md`](04_Entrega_E3/HISTORIAL_DE_VERSIONES.md) |
| 4 | Pruebas con resultados y problemas identificados | ✅ Lista | 43 casos automáticos: pasan los 43, más 16 de 16 criterios de aceptación. Los 5 problemas encontrados están corregidos (P-03 con la opción B de la clienta). PR-40 prueba el recorrido completo de Ana. Resultado para la clienta en [`3_Resultados_de_pruebas.pdf`](04_Entrega_E3/3_Resultados_de_pruebas.pdf). | [`04_Entrega_E3/pruebas/PRUEBAS_Y_RESULTADOS.md`](04_Entrega_E3/pruebas/PRUEBAS_Y_RESULTADOS.md) |
| 5 | Revisión con la clienta y SRS actualizado | ✅ Lista | **La clienta aceptó funcionalmente E3 el 30 nov 2026** para la aplicación parcial local (43 de 43 casos y 16 de 16 criterios). Su respuesta está registrada en el acta (revisión 3, sección 10), vinculada al SRS v1.4, a PR-40 y a las pruebas de CA-16. Autorizó avanzar con el incremento en servidor. | [Acta](04_Entrega_E3/1_Construir_y_validar_revision_clienta.pdf) · [SRS v1.4](04_Entrega_E3/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf) |
| 6 | Registro de cambios y uso de IA | ✅ Lista | Registro de cambios respecto al alcance y uso de IA, en la sección 6 del PDF completo de E3. | [`04_Entrega_E3/0_Entrega_E3_completa.pdf`](04_Entrega_E3/0_Entrega_E3_completa.pdf) |

### Pendientes de esta entrega

- [x] **Evidencia 5:** primera versión del acta enviada; la clienta respondió el 30 nov (diseño aceptado con observaciones; P-03: opción B).
- [x] **Evidencia 5:** acta en su revisión 2, SRS v1.4 y resultados actualizados (`node 04_Entrega_E3/_generar_pdf.mjs` y `node 04_Entrega_E3/_generar_srs.mjs`).
- [x] **Evidencia 5:** archivos enviados por el hilo; **aceptación funcional recibida el 30 nov** y registrada en el acta (revisión 3).
- [x] **Incremento en servidor:** autenticación y permisos por perfil, persistencia en PostgreSQL y reversión completa de una importación que falla a mitad del proceso. **Pasan 20 de 20 casos** en la versión `v6.0-servidor`: [`05_Incremento_Servidor/Resultados_incremento_servidor.pdf`](05_Incremento_Servidor/Resultados_incremento_servidor.pdf).
- [ ] **Incremento en servidor:** compartir la versión probada y los resultados por el hilo de la clienta.
- [x] **Datos de prueba:** la tutora ficticia de PUE se renombró a «Marina Solís» (problema 2 de E2).
- [x] **Evidencia 6:** registro de cambios y uso de IA (sección 6 de `0_Entrega_E3_completa.pdf`).
- [ ] **Figma:** compartir el archivo con «Anyone with the link → can view», para que el maestro pueda abrir el enlace.
- [ ] **Figma:** corregir en la portada «16 pantallas» por «15 pantallas y portada» y volver a exportar el PDF.
- [x] **P-03:** opción B aplicada en `doAcu`; PR-31 con tres fechas (PR-31a a PR-31c), PR-41 y CA-16. Pasan 43 de 43.
- [x] **Guion del recorrido de Ana** con rol, campos y botones de cada tarea: acta, sección 5.
- [x] **Al final:** marcar la versión entregada con el *tag* `v5.0-E3`.

## Qué se está haciendo ahora

| Etapa | Qué es | Estado |
|---|---|---|
| E1 · Requerimientos | SRS, evidencia de entrevistas, método y métricas, plan y minuta de alcance, más el prototipo v2. El cliente aprobó el alcance el 3 nov 2026. | Entregada |
| Prototipo v3 | Corrige los errores del v2, completa lo que faltaba frente al SRS y comprueba por sí mismo los 16 criterios de aceptación (CA-01 a CA-16). | **Aceptado** por la clienta en E3 |
| E2 · Prototipos del proceso principal | 13 pantallas en baja, media y alta fidelidad (Figma), descripción de procesos, fallas y problemas identificados, en [`03_Entrega_E2/1_Prototipos_y_Procesos.pdf`](03_Entrega_E2/1_Prototipos_y_Procesos.pdf). | Entregada |
| E3 · «3. Construir y validar» | Prototipo Figma en alta fidelidad del proceso principal (5 tareas, 15 pantallas y portada), con el v3 como aplicación parcial; historial de versiones con *tags*; pruebas, revisión con la clienta, SRS actualizado y registro de cambios y uso de IA. Se trabaja en `main`. | **Aceptada** por la clienta el 30 nov 2026 |
| Incremento en servidor | API en NestJS sobre PostgreSQL 16 ([`05_Incremento_Servidor/`](05_Incremento_Servidor/)): cuentas de prueba, permisos en cada endpoint, importación transaccional con reversión y persistencia tras reinicios. Para repetir la evidencia: `node 05_Incremento_Servidor/pruebas/ejecutar.mjs`. | **Listo:** 20 de 20 casos en `v6.0-servidor`; falta compartirlo con la clienta |
| Presentación final | Recorrido de Ana en la interfaz conectada a la API, pruebas de aceptación contra el SRS v1.5, versión exacta en GitHub, instrucciones de uso y pendientes conocidos, en un solo PDF ([`06_Presentacion_Final/`](06_Presentacion_Final/)). | **En curso** (10 dic 2026) |

### Por qué se hizo un prototipo v3

El cliente aprobó el alcance, pero **no ha respondido** a la confirmación por escrito de los supuestos A a I (SRS, sección 3). Por eso el equipo tomó una **decisión ejecutiva**:

- **No detener el avance:** se completa el prototipo con los mismos criterios que el SRS (coherencia con lo confirmado, el menor alcance posible, protección de datos y reversibilidad).
- **No ampliar el alcance:** no se agregó ninguna función que no esté en el SRS. Cualquier idea nueva se registra como propuesta.
- **Dejar evidencia que se verifique sola:** el prototipo incluye una pestaña que ejecuta los 15 criterios de aceptación y muestra lo esperado frente a lo obtenido. Así el cliente puede comprobarlo sin recorrer todo el sistema.
- **Documentar el silencio del cliente:** una pestaña lista cada supuesto como «pendiente de confirmación por escrito».

## Registro de cambios

### 9 dic 2026 · Interfaz conectada a la API

- La clienta pidió para la entrega final el recorrido de Ana en la **interfaz conectada a la API**. La API ahora sirve la interfaz en `/app/`, con inicio de sesión real, y agrega reportes, correcciones con bitácora, confirmación de cumplimiento, aportes y consulta de bitácora.
- **Versión presentada:** *tag* `v8.0-final` (commit `6b43951`). Sobre ese commit pasan **17 de 17** pasos del recorrido conectado (`node 06_Presentacion_Final/recorrido_conectado.mjs`), **50 de 50** casos del v3 y **20 de 20** del servidor. `502_A_3.pdf` se regeneró con esos resultados.

### 7 dic 2026 · Presentación final

- **7 pruebas de aceptación nuevas** en el v3 (PR-42 a PR-48) para requisitos del SRS v1.4 que no tenían una prueba directa. Pasan **50 de 50** y **16 de 16 CA**.
- **Versión presentada:** *tag* `v7.0-final`. Las pruebas del v3 y del servidor (20 de 20) se ejecutaron sobre ese mismo commit.
- **[`06_Presentacion_Final/`](06_Presentacion_Final/):** `502_A_3.pdf` (pruebas de aceptación contra el SRS, versión, instrucciones de uso, pendientes y uso de IA), guion de la demostración, demo de la API y lista de control del equipo.
- **`index.html`** en la raíz, para abrir el v3 desde GitHub Pages.

### 29 nov 2026 · E3: pruebas del proceso principal

- **Casos de prueba automáticos** sobre el v3 en las 5 tareas. En la primera ejecución pasaron 33 de 38. La verificación integrada pasa 15 de 15 criterios.
- **5 problemas identificados** (P-01 a P-05; uno de severidad alta) y 3 limitaciones conocidas, en [`04_Entrega_E3/pruebas/PRUEBAS_Y_RESULTADOS.md`](04_Entrega_E3/pruebas/PRUEBAS_Y_RESULTADOS.md).
- **Se corrigieron 4 problemas en el v3** (P-01, P-02, P-04 y P-05; detalle en [`CAMBIOS_v3.md`](02_Prototipos/v3_actual/CAMBIOS_v3.md)). Ahora pasan **38 de 39** casos. P-03 espera la decisión de la clienta.
- Para repetirlas: `node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs`.

### 29 nov 2026 · E3: prototipo Figma en alta fidelidad e historial de versiones

- **Prototipo Figma en alta fidelidad** del proceso principal «Alta y seguimiento de un estudiante»: 5 tareas y 15 pantallas navegables, más una portada; también en PDF. Cada pantalla trae una ficha con la pantalla, el rol, el requisito y el criterio de aceptación. Sustituye a las 3 fidelidades de E2. Ver [`02_Prototipos/figma_alta_fidelidad/`](02_Prototipos/figma_alta_fidelidad/).
- **Versiones marcadas con tags** (`v1.0-E1` a `v5.0-E3-figma`) y un documento con lo que cambió en cada commit: [`04_Entrega_E3/HISTORIAL_DE_VERSIONES.md`](04_Entrega_E3/HISTORIAL_DE_VERSIONES.md).

### 29 nov 2026 · Prototipos E2 del proceso principal

- **13 pantallas** del proceso principal (iniciar sesión, importar estudiantes, importar antecedentes, permisos por perfil, RN-06 y RN-07) en tres fidelidades, como SVG para importar en Figma: [`02_Prototipos/figma_proceso_principal/`](02_Prototipos/figma_proceso_principal/). Se generan con `_generar_pantallas.py`.
- **Prototipo navegable en Figma** con 3 flujos (coordinación, tutora, estudiante). El enlace está en el [README de la carpeta](02_Prototipos/figma_proceso_principal/README.md).
- **Procesos, fallas y 6 problemas identificados:** [`PROCESOS_Y_PROBLEMAS.md`](02_Prototipos/figma_proceso_principal/PROCESOS_Y_PROBLEMAS.md).
- **PDF para la clienta** con firmas: [`03_Entrega_E2/1_Prototipos_y_Procesos.pdf`](03_Entrega_E2/1_Prototipos_y_Procesos.pdf) (20 páginas). Se genera con `_generar_pdf.py`.

Pendiente de esta entrega: acta de aceptación (requiere la aplicación construida) y SRS v1.4. Ver [`03_Entrega_E2/README.md`](03_Entrega_E2/README.md). *(Ambos se completaron en E3.)*

### 26 nov 2026 · Prototipo v3

El detalle completo está en [`CAMBIOS_v3.md`](02_Prototipos/v3_actual/CAMBIOS_v3.md). Ahí se indica, para cada cambio, dónde verlo en el prototipo, en qué función del código está y qué requisito atiende.

#### Errores del v2 que se corrigieron

| Error | Corrección |
|---|---|
| El archivo de estudiantes con errores producía **8** errores, no los **7** acordados (CA-01). | Se corrigió la fila de prueba que provocaba un error extra. |
| Coordinación de un campus veía la bitácora de **todas** las sedes. | Ahora cada sede ve solo su bitácora. |
| «Corregir» y «Confirmar cumplimiento» usaban ventanas emergentes, que no funcionan en algunos visores. | Ahora son formularios dentro de la página, con justificación o evidencia obligatoria. |

#### Lo que faltaba frente al SRS y se agregó

| Se agregó | Requisito |
|---|---|
| Importación de **antecedentes académicos** (paso 2), todo o nada | RF-IMP; CA-03, CA-04 |
| El estudiante puede **aportar información a un acuerdo** sin cambiar su estado | RF-ACU-03 |
| El tutor anterior ve **«Sin acceso»** al abrir un expediente que ya no le corresponde | RF-ASG-04; CA-06 |
| **Historial de asignaciones** de tutor (inicio, fin, motivo y quién asignó) | RF-ASG-02 a 04; CA-05 |
| **Filtros** de reportes por tutor, campus y periodo | RF-REP-01, 02 |
| Bitácora con autor original, valor anterior, valor nuevo y motivo | RF-AUD-03 |
| El periodo actual se **calcula** con la fecha y el catálogo, ya no se escribe a mano | RNF-08 |
| Datos de prueba para el acuerdo cumplido que aún no vence | CA-13 |

#### Lo nuevo para la revisión del cliente

- **Pestaña «Verificación»:** ejecuta CA-01 a CA-15. Resultado: **15 de 15 cumplidos**.
- **Pestaña «Supuestos»:** puntos A a I con la decisión de la minuta y su estado pendiente.

### 26 nov 2026 · Reorganización del repositorio

Antes, los prototipos v2 y v3 estaban en la misma carpeta, con nombres casi iguales y sin índice.

| Antes | Ahora |
|---|---|
| `Entrega-Requerimientos_Sistema-Tutorias_Fase1/` | `01_Requerimientos_Fase1/` |
| `…/3_Metodo_y_Metricas_de_Calidad (1).pdf` | `01_Requerimientos_Fase1/3_Metodo_y_Metricas_de_Calidad.pdf` |
| `prototipos/Prototipo · Sistema de Seguimiento de Tutorías.html` (v2) | `02_Prototipos/v2_revisado_por_cliente/prototipo_v2.html` |
| `prototipos/Prototipo · Sistema de Seguimiento de Tutorías.md` (v2) | `02_Prototipos/v2_revisado_por_cliente/prototipo_v2.md` |
| `prototipos/Prototipo · … - Claude.pdf` (v2) | `02_Prototipos/v2_revisado_por_cliente/prototipo_v2_captura.pdf` |
| — | `02_Prototipos/v3_actual/prototipo_v3.html` y `CAMBIOS_v3.md` (nuevos) |

El contenido de los PDF entregados y del prototipo v2 **no cambió**; solo cambió su ubicación y su nombre. El historial de Git se conserva.

### 3 nov 2026 · Entrega E1

Se entregaron los documentos de requerimientos y el prototipo v2. El cliente revisó el prototipo, hizo 12 observaciones (Minuta, sección 6) y aprobó el alcance.

## Mapa del repositorio

```text
502_A_EQUIPO_3/
├── README.md                          ← este archivo
├── 01_Requerimientos_Fase1/           ← documentos entregados el 3 nov 2026 (no se modifican)
│   ├── 1_Evidencia_de_entrevistas.pdf
│   ├── 2_SRS_Sistema_de_Seguimiento_de_Tutorias.pdf
│   ├── 3_Metodo_y_Metricas_de_Calidad.pdf
│   ├── 4_Plan_de_Desarrollo.pdf
│   └── 5_Minuta_de_Alcance_Validada.pdf
├── 02_Prototipos/
│   ├── README.md                      ← qué versión es cuál y cómo revisarla
│   ├── figma_alta_fidelidad/          ← E3: prototipo Figma en alta fidelidad (enlace y fichas)
│   ├── figma_proceso_principal/       ← pantallas E2 (baja, media, alta) para Figma
│   │   ├── pantallas/                 ← 13 SVG por fidelidad
│   │   ├── PROCESOS_Y_PROBLEMAS.md    ← tareas, fallas y problemas identificados
│   │   └── _generar_pantallas.py, _generar_pdf.py
│   ├── v2_revisado_por_cliente/       ← versión revisada por el cliente (histórica)
│   └── v3_actual/                     ← prototipo HTML VIGENTE
│       ├── prototipo_v3.html          ← estructura; se abre en el navegador
│       ├── prototipo_v3.css           ← estilos
│       ├── prototipo_v3.js            ← lógica (reglas, permisos, importación, verificación)
│       └── CAMBIOS_v3.md              ← qué cambió, dónde verlo y evidencia de los CA
└── 03_Entrega_E2/
    ├── README.md                      ← estado de los documentos de E2
    └── 1_Prototipos_y_Procesos.pdf    ← documento para la clienta
└── 04_Entrega_E3/
    ├── 1_Construir_y_validar_revision_clienta.pdf  ← acta para la clienta (revisión 2)
    ├── 2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf  ← SRS vigente
    ├── 3_Resultados_de_pruebas.pdf    ← resultado actualizado de las pruebas
    ├── HISTORIAL_DE_VERSIONES.md      ← versiones (tags), commits y flujo de ramas
    └── pruebas/                       ← 50 casos automáticos del v3, resultados y problemas identificados
└── 05_Incremento_Servidor/            ← API en NestJS y PostgreSQL 16, pruebas y resultados (v6.0-servidor)
└── 06_Presentacion_Final/             ← presentación final: lista de control del equipo y 502_A_3.pdf
└── index.html                         ← entrada para GitHub Pages: abre el prototipo v3
```

## Por dónde empezar

| Si quieres… | Abre |
|---|---|
| Ver qué se pidió y qué se acordó con el cliente | [`01_Requerimientos_Fase1/2_SRS_…pdf`](01_Requerimientos_Fase1/2_SRS_Sistema_de_Seguimiento_de_Tutorias.pdf) y [`5_Minuta_…pdf`](01_Requerimientos_Fase1/5_Minuta_de_Alcance_Validada.pdf) |
| Probar el prototipo actual | [`02_Prototipos/v3_actual/prototipo_v3.html`](02_Prototipos/v3_actual/prototipo_v3.html): se abre con doble clic, sin instalar nada. Necesita junto a él `prototipo_v3.css` y `prototipo_v3.js` |
| Ver la comprobación de los 15 criterios | En el prototipo v3, pestaña **Verificación** |
| Saber qué cambió del v2 al v3 y dónde verlo | [`02_Prototipos/v3_actual/CAMBIOS_v3.md`](02_Prototipos/v3_actual/CAMBIOS_v3.md) |
| Ver los prototipos E2 y el proceso principal | [`03_Entrega_E2/1_Prototipos_y_Procesos.pdf`](03_Entrega_E2/1_Prototipos_y_Procesos.pdf) o el prototipo en Figma (enlace en [`figma_proceso_principal/README.md`](02_Prototipos/figma_proceso_principal/README.md)) |
| Ver lo que el cliente revisó | [`02_Prototipos/v2_revisado_por_cliente/`](02_Prototipos/v2_revisado_por_cliente/) |

> El prototipo es demostrativo: «Ver como» no es autenticación y los datos se reinician al recargar la página. La autenticación real y la persistencia llegan en E2.
