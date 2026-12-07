# Prototipo en Figma · alta fidelidad · proceso principal

**Sistema de Seguimiento de Tutorías · Entrega «3. Construir y validar» · 29 nov 2026**

- **Archivo de Figma:** <https://www.figma.com/design/yr6CiT60vetUCcyweKJ6Ee>
- **Proceso principal:** «Alta y seguimiento de un estudiante». Son 5 tareas, 15 pantallas y una portada. También está en PDF: [`Prototipo_alta_fidelidad.pdf`](Prototipo_alta_fidelidad.pdf).
- **Fidelidad:** solo alta. Reemplaza a la carpeta [`../figma_proceso_principal/`](../figma_proceso_principal/), que tenía baja, media y alta fidelidad.
- **Fuente de textos y datos:** el prototipo HTML [`../v3_actual/prototipo_v3.html`](../v3_actual/prototipo_v3.html), que es la aplicación parcial. Los textos se copiaron del v3 ejecutándolo en el navegador, así que las pantallas coinciden con la aplicación.

## Cómo recorrerlo

1. Abre el archivo y entra a la página **«Prototipo · Alta fidelidad»**.
2. Pulsa **Present**. El recorrido empieza en **P0 · Portada**.
3. Avanza con los botones y filas de cada pantalla. También puedes hacer clic en la **banda morada** para pasar a la siguiente.

Cada pantalla empieza con una **Ficha de pantalla** (la banda morada). Indica el código, el nombre, la tarea, el rol, el requisito del SRS, el criterio de aceptación (CA) y qué valida esa pantalla.

## Pantallas

| Código | Pantalla | Rol | Requisito | CA |
|---|---|---|---|---|
| P0 | Portada del proceso principal | — | — | — |
| **Tarea 1** | **Importar estudiantes desde CSV (todo o nada)** | | | |
| P1.1 | Importar CSV · estado inicial | Coordinación de campus (OAX) | RF-IMP-01, RF-IMP-02 | — |
| P1.2 | Archivo de estudiantes rechazado | Coordinación de campus (OAX) | RF-IMP-04, RF-IMP-05, RF-IMP-07 | CA-01 |
| P1.3 | Archivo de estudiantes válido | Coordinación de campus (OAX) | RF-IMP-03, RF-IMP-08 | CA-02 (paso previo) |
| P1.4 | Estudiantes importados | Coordinación de campus (OAX) | RF-IMP-08, RF-ASG-01 | CA-02 |
| **Tarea 2** | **Importar antecedentes académicos** | | | |
| P2.1 | Archivo de antecedentes rechazado | Coordinación de campus (OAX) | RF-IMP-01, RF-IMP-04, RF-IMP-05, RF-IMP-07 | CA-03 |
| P2.2 | Antecedentes importados | Coordinación de campus (OAX) | RF-IMP-08, RN-06 | CA-04 |
| **Tarea 3** | **Asignar tutor con motivo** | | | |
| P3.1 | Lista de estudiantes del campus | Coordinación de campus (OAX) | RF-ASG-01, RN-09 | CA-02 |
| P3.2 | Asignar tutor · falta el motivo | Coordinación de campus (OAX) | RF-ASG-03 | — (valida que el motivo sea obligatorio) |
| P3.3 | Tutor asignado | Coordinación de campus (OAX) | RF-ASG-02, RF-ASG-03 | CA-05* |
| **Tarea 4** | **Registrar sesión, acuerdo y seguimiento** | | | |
| P4.1 | Mis estudiantes (tutor) | Tutor (Lucía Herrera) | RF-ASG-04 | — |
| P4.2 | Cancelación con aviso tardío rechazada | Tutor (Lucía Herrera) | RF-SES-01 a RF-SES-03, RN-05 | CA-11 |
| P4.3 | Sesión, acuerdo y seguimiento guardados | Tutor (Lucía Herrera) | RF-SES-01, RF-SES-05, RF-ACU-01, RF-ACU-04 | — |
| **Tarea 5** | **Consultar el expediente** | | | |
| P5.1 | Expediente · evaluación incompleta (Diego) | Tutor (Lucía Herrera) | RN-06, RN-08, IND-01, IND-02 | CA-10 |
| P5.2 | Expediente · evaluación aún no aplicable (Gabriela) | Tutor (Lucía Herrera) | RN-07, RN-08 | CA-09 |
| P5.3 | Mi expediente (vista del estudiante) | Estudiante (Carla Jiménez) | RF-ACU-03, RF-ACU-02 | — |

\* En el SRS, CA-05 se prueba cambiando el tutor de Carla Jiménez Ríos. El prototipo muestra la asignación inicial de Ana Cruz López, que usa el mismo formulario y las mismas reglas.

## Organización del archivo de Figma

- **Página «Prototipo · Alta fidelidad»:** una sección por tarea y una para la portada. El recorrido está definido como un flujo: «Proceso principal · Alta y seguimiento de un estudiante».
- **Página «Componentes»:**
  - componentes: Botón, Insignia, Mensaje, Campo, Pestaña, Ficha de pantalla y Encabezado app;
  - variables de color iguales a las del CSS del v3 (`--ink`, `--ac`, etc.);
  - estilos de texto en Bitter, Figtree y JetBrains Mono.

## Exportación

- **[`Prototipo_alta_fidelidad.pdf`](Prototipo_alta_fidelidad.pdf):** las 16 páginas del prototipo (portada y P1.1 a P5.3), una por página, exportadas desde Figma. Sirve para revisarlo sin abrir Figma.
- **[`pantallas/`](pantallas/):** imágenes PNG sueltas de P0, P1.3 y P2.2.

**Fe de erratas:** la portada dice «16 pantallas». Son **15 pantallas más la portada** (16 frames).

## Problema detectado al capturar los textos del v3

En la Bitácora, la hora de cada registro sale del reloj real (por ejemplo, `2026-11-03 22:02`). En cambio, la fecha de prueba está fija en `2026-11-03 12:00`. Por eso un registro puede quedar con una hora posterior a «ahora». Se anota para la evidencia 4 (pruebas y problemas identificados).

**Estado:** corregido en el v3 como P-05 (commit `a86ecef`). La prueba PR-38 lo comprueba.
