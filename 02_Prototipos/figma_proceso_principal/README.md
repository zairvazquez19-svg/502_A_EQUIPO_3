# Prototipos del proceso principal (Figma)

Pantallas del incremento E2 en **tres niveles de fidelidad**, listas para importar en Figma.

| Carpeta | Fidelidad | Estilo |
|---|---|---|
| [`pantallas/1_baja_fidelidad/`](pantallas/1_baja_fidelidad/) | Baja | Boceto en grises; el texto corrido son barras; fuente Balsamiq Sans. |
| [`pantallas/2_media_fidelidad/`](pantallas/2_media_fidelidad/) | Media | Textos y datos reales en escala de grises; fuente Inter. |
| [`pantallas/3_alta_fidelidad/`](pantallas/3_alta_fidelidad/) | Alta | Diseño final con la paleta y tipografías del prototipo v3 (Figtree y Bitter). |

**Prototipo navegable en Figma (público, solo lectura):** [abrir prototipo](https://www.figma.com/proto/DxLxwtIhJaVQ9B9xUOPBT7/Tutor%C3%ADas-%C2%B7-Prototipos-E2?node-id=2-2212&p=f&t=EkDpK5gALES3uW8s-1&scaling=min-zoom&content-scaling=fixed&page-id=1%3A3&starting-point-node-id=2%3A2212&show-proto-sidebar=1). Archivo «Tutorías · Prototipos E2», 3 páginas (baja, media, alta), 13 conexiones y 3 flujos: 1 · Coordinación, 2 · Tutora, 3 · Estudiante.

La descripción de los procesos, sus fallas y los problemas identificados está en [`PROCESOS_Y_PROBLEMAS.md`](PROCESOS_Y_PROBLEMAS.md).

## Pantallas

| # | Pantalla | Rol | Tarea | Criterio |
|---|---|---|---|---|
| 01 | Inicio de sesión | Todos | 1 | RNF-01 |
| 02 | Inicio de sesión con error | Todos | 1 | RNF-01 |
| 03 | Estudiantes del campus | Coordinación OAX | 4 | Permisos |
| 04 | Importar estudiantes · rechazado (7 errores) | Coordinación OAX | 2 | CA-01 |
| 05 | Importar estudiantes · vista previa y confirmar | Coordinación OAX | 2 | CA-02 |
| 06 | Importar estudiantes · completado | Coordinación OAX | 2 | CA-02 |
| 07 | Importar · falla al guardar y reversión | Coordinación OAX | 2 | RNF-02 |
| 08 | Importar antecedentes · rechazado (7 errores) | Coordinación OAX | 3 | CA-03 |
| 09 | Mis estudiantes | Tutora Lucía Herrera | 4 | CA-06 |
| 10 | Expediente · evaluación incompleta (Diego) | Tutora | 5 | RN-06, CA-10 |
| 11 | Expediente · aún no aplicable (Gabriela) | Tutora | 5 | RN-07, CA-09 |
| 12 | Sin acceso | Tutora | 4 | CA-06 |
| 13 | Mi expediente (Paula) | Estudiante | 4, 5 | RN-06, CA-15 |

## Cómo pasarlas a Figma

1. En Figma crea un archivo de diseño nuevo con tres páginas: «Baja fidelidad», «Media fidelidad» y «Alta fidelidad».
2. Abre la página que corresponda y **arrastra los 13 archivos `.svg`** de su carpeta al lienzo (o usa *Archivo → Importar*). Cada uno se convierte en un marco con capas editables; los grupos llevan nombres como `boton-confirmar` o `reporte-errores`.
3. Selecciona cada marco importado y renómbralo con el número y nombre de la pantalla (por ejemplo, «05 Importar · confirmar»).
4. Las fuentes (Figtree, Bitter, Inter, Balsamiq Sans) son de Google Fonts y Figma las tiene disponibles. Si alguna aparece como faltante, elige la sustitución que ofrece Figma.

## Cómo hacerlas navegables (pestaña Prototype)

En la pestaña **Prototype**, selecciona el elemento de la columna «Desde», arrastra el círculo azul a la pantalla «Hacia» y deja la interacción en *On click → Navigate to*. Hazlo en la página de alta fidelidad (y, si quieres, en la de media).

| Desde (pantalla → elemento) | Hacia |
|---|---|
| 01 → `boton-entrar` | 02 (error) o 03 (coordinación) |
| 02 → `boton-entrar` | 03 |
| 03 → pestaña «Importar CSV» | 04 |
| 04 → `boton-validar` | 05 (con el archivo corregido) |
| 05 → `boton-confirmar` | 06 (éxito) o 07 (falla y reversión) |
| 07 → `boton-revalidar` | 05 |
| 06 → `boton-paso-2` | 08 |
| 09 → fila de Diego / fila de Gabriela | 10 / 11 |
| 09 → `boton-abrir-expediente` | 12 |
| 10, 11 → «← Mis estudiantes» | 09 |
| 12 → `boton-volver` | 09 |

Después, en *Prototype*, elige 01 como **pantalla inicial (Flow starting point)** y pulsa ▶ (*Present*) para recorrerlo. El enlace de *Share prototype* es el que va en el acta como evidencia del punto 1.

## Regenerar las pantallas

Si cambia algún texto o dato: edita [`_generar_pantallas.py`](_generar_pantallas.py) y ejecuta `python3 _generar_pantallas.py`. Se reescriben las tres carpetas. Los cambios hechos directamente en Figma no se pierden, pero tampoco vuelven a los SVG.
