# Historial de versiones

**Sistema de Seguimiento de Tutorías · Equipo 3 (502 A) · Entrega «3. Construir y validar» · 29 nov 2026**

- **Repositorio:** <https://github.com/zairvazquez19-svg/502_A_EQUIPO_3>
- **Código de la aplicación parcial:** [`02_Prototipos/v3_actual/prototipo_v3.html`](../02_Prototipos/v3_actual/prototipo_v3.html). Desde el 30 nov está separado en capas: `prototipo_v3.html` (estructura), `prototipo_v3.css` (estilos) y `prototipo_v3.js` (lógica), en la misma carpeta. Se abre el HTML en el navegador sin instalar nada.

Este documento resume las versiones del proyecto (marcadas con *tags* en GitHub), lo que cambió en cada commit y cómo trabajamos con ramas.

## 1. Versiones

Cada versión es un *tag* anotado de Git, que marca el commit con el que se entregó o se cerró esa etapa.

| Versión | Fecha | Commit | Qué incluye |
|---|---|---|---|
| [`v1.0-E1`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v1.0-E1) | 12 nov | `0f36142` | **Entrega E1 · Requerimientos:** evidencia de entrevistas, SRS, método y métricas de calidad, plan de desarrollo y minuta de alcance. Se entregó al cliente el 3 nov y se subió al repositorio el 12 nov. |
| [`v2.0-prototipo`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v2.0-prototipo) | 25 nov | `886d750` | **Prototipo v2** en HTML. Es el que revisó el cliente, que hizo 12 observaciones (minuta, sección 6). |
| [`v3.0-prototipo`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v3.0-prototipo) | 26 nov | `d9e47fc` | **Prototipo v3:** corrige los errores del v2, completa lo que faltaba frente al SRS y verifica por sí mismo los criterios CA-01 a CA-15 (15 de 15). También reorganiza las carpetas del repositorio. |
| [`v4.0-E2`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v4.0-E2) | 29 nov | `8ab97b3` | **Entrega E2:** 13 pantallas del proceso principal en baja, media y alta fidelidad, descripción de procesos y problemas, y PDF para la clienta. |
| [`v5.0-E3-figma`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v5.0-E3-figma) | 29 nov | `f5bc53e` | **E3 · Prototipo Figma en alta fidelidad:** proceso principal de 5 tareas en 15 pantallas más una portada (la descripción del *tag* dice «16 pantallas» por error). Cada pantalla tiene una ficha con la pantalla, el rol y el requisito. Sustituye a las 3 fidelidades de E2. |
| [`v5.0-E3`](https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/releases/tag/v5.0-E3) | 30 nov | `262e963` | **Entrega E3 aceptada por la clienta (30 nov):** prototipo, aplicación parcial separada en HTML, CSS y JS, pruebas (43 de 43 y 16 de 16 CA), acta con la aceptación registrada (revisión 3) y SRS v1.4. |
| `v6.0-servidor` | 30 nov | `19a65aa` | **Incremento en servidor** (rama `incremento-servidor`): API en NestJS sobre PostgreSQL 16 con autenticación por perfil (bcrypt y JWT), permisos validados en cada endpoint, importación en una sola transacción con reversión completa y persistencia tras reinicios. Pasan los 20 casos de las tres verificaciones que la clienta dejó pendientes, más 3 de regresión de E3. Evidencia en [`05_Incremento_Servidor/Resultados_incremento_servidor.pdf`](../05_Incremento_Servidor/Resultados_incremento_servidor.pdf). |
| `v7.0-final` | 7 dic | `f55b246` | **Versión de la presentación final (10 dic):** el v3 con 7 pruebas de aceptación nuevas (PR-42 a PR-48; pasan 50 de 50 y 16 de 16 CA) y la API del incremento en servidor (20 de 20). La demostración y las pruebas de [`06_Presentacion_Final/502_A_3.pdf`](../06_Presentacion_Final/502_A_3.pdf) corresponden a esta versión. |

## 2. Commits

Algunos de los primeros commits tienen mensajes genéricos («prototipo», «Cambios 3»). **No reescribimos el historial**, porque el repositorio es compartido y queremos que quede tal como ocurrió. Por eso la última columna explica qué cambió en cada uno, según `git log --stat`.

| # | Commit | Fecha | Autor | Mensaje original | Qué cambió |
|---|---|---|---|---|---|
| 1 | `7406b07` | 11 nov | zair_V | Initial commit | Crea el repositorio con el README inicial. |
| 2 | `c18b196` | 12 nov | zair_V | Add initial content to 1.txt | Archivo temporal para crear la carpeta de la entrega E1. |
| 3 | `af5f501` | 12 nov | zair_V | Add files via upload | Sube los 5 PDF de la entrega E1 (entrevistas, SRS, método y métricas, plan y minuta). |
| 4 | `0f36142` | 12 nov | zair_V | Delete …/1.txt | Borra el archivo temporal. **→ `v1.0-E1`** |
| 5 | `886d750` | 25 nov | zair v | prototipo | Sube el prototipo v2 (HTML, su descripción en Markdown y una captura en PDF). **→ `v2.0-prototipo`** |
| 6 | `d9e47fc` | 26 nov | adrianarias2005-toexee | Cambios 3 | Prototipo v3 y su registro de cambios (`CAMBIOS_v3.md`). Además, reorganiza las carpetas (`01_Requerimientos_Fase1/`, `02_Prototipos/`) y amplía el README con el registro de cambios y el mapa del repositorio. **→ `v3.0-prototipo`** |
| 7 | `8ab97b3` | 29 nov | sinai-juarez | Prototipos E2: pantallas en baja, media y alta fidelidad, procesos y PDF para la clienta | 13 pantallas en 3 fidelidades (SVG), los scripts que las generan, el documento de procesos y problemas, y el PDF de E2. **→ `v4.0-E2`** |
| 8 | `3d9c9f1` | 29 nov | adrianarias2005-toexee | README: agregar la entrega E2 (prototipos Figma, procesos y PDF) | Actualiza el README raíz con la entrega E2. |
| 9 | `58aaf41` | 29 nov | adrianarias2005-toexee | Actualiza prototipo v3 | **Solo formato:** el código del v3 quedó con sangrías y una instrucción por línea, para que sea legible. Sin espacios ni saltos de línea, el archivo es idéntico al anterior, así que el comportamiento no cambia. Por eso no lleva *tag* propio. |
| 10 | `f5bc53e` | 29 nov | adrianarias2005-toexee | Prototipo Figma en alta fidelidad: proceso principal de 5 tareas (16 pantallas) | README del prototipo Figma con enlace, recorrido y la ficha de cada pantalla, más las primeras capturas. El mensaje dice «16 pantallas», pero son 15 más la portada. **→ `v5.0-E3-figma`** |

A partir del commit 7, los mensajes ya describen el cambio.

## 3. Ramas y flujo de trabajo

| Rama | Para qué |
|---|---|
| `main` | Versión estable. Recibe el trabajo terminado de cada entrega. |
| `entrega-lunes` | Trabajo de la entrega E3. Se une a `main` con un commit de unión (`git merge --no-ff`), para que quede registrado cuándo se integró. |

La unión fue el commit `ad06188` (29 nov). Integró en `main` el prototipo Figma y este historial. Después se eliminó `entrega-lunes` y el resto de la entrega se trabaja en `main`.

```text
v1.0-E1 ── v2.0-prototipo ── v3.0-prototipo ── v4.0-E2 ── 3d9c9f1 ──────────────────────────────┬── ad06188 (main)
                                                                     └── 58aaf41 ── v5.0-E3-figma ── 785ee4d ──┘ (entrega-lunes)
```

## 4. Convención de mensajes desde E3

- En español, en una línea, diciendo **qué cambió**. Por ejemplo: «Pruebas: casos de las 5 tareas con resultados».
- Si hace falta, un cuerpo breve que explique **por qué**.
- Un commit por cambio con sentido propio (prototipo, pruebas, documento…), no «Cambios N».
- Cuando un commit se hizo con ayuda de IA, lo indica en la última línea (`Co-Authored-By`). El detalle se reporta en el registro de uso de IA de esta entrega.

## 5. Cómo verificarlo

```bash
git log --oneline --graph --all --decorate   # historial completo con ramas y tags
git tag -n                                   # versiones y su descripción
git show v3.0-prototipo --stat               # qué incluye una versión
```

En GitHub, las versiones se ven en la página de *tags* del repositorio (<https://github.com/zairvazquez19-svg/502_A_EQUIPO_3/tags>).
