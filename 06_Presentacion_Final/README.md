# Presentación final: qué está y qué falta

**Para el equipo 3.** Esta página es nuestra lista de control para la presentación final. No es para la clienta ni para el maestro.

**Fecha de la presentación:** jueves 10 de diciembre de 2026.
**Entregable:** un solo PDF, `502_A_3.pdf`, más la demostración en vivo.
**Actualizado:** 9 de diciembre de 2026.

> **9 dic, noche:** la clienta **aceptó funcionalmente `v8.0-final`** en el entorno local. Registrado en el acta (revisión 5, sección 12). Pidió revisar RNF-07 a mano en la presentación (paso 2b del guion) y anotar lo observado en `502_A_3.pdf` §2.7 (constante `RNF07_PRESENTACION`).
>
> **Cambio del 9 dic:** la clienta pidió el recorrido de Ana en la **interfaz conectada a la API**. Ya está: la versión presentada ahora es **`v8.0-final`** (commit `6b43951`). Pasan 17 de 17 pasos del recorrido conectado, 50 de 50 del v3 y 20 de 20 del servidor, todos sobre ese commit. `v7.0-final` queda como versión anterior.

## La rúbrica en una tabla (5 puntos)

| # | Criterio | Puntos | Qué pide para la calificación máxima | Cómo lo cubrimos | Estado |
|---|---|---|---|---|---|
| 1 | Demostración por escenarios | 1.50 | Los escenarios principales de principio a fin, hasta un resultado verificable, con roles y reglas | Recorrido de Ana en el v3 (5 tareas, 4 roles) y la API en vivo con [`demo_api.mjs`](demo_api.mjs). Guion: [`GUION_DEMO.md`](GUION_DEMO.md) | ⏳ Falta repartir partes y ensayar |
| 2 | Pruebas de aceptación | 1.50 | Cada prueba ligada a un RF o CA del SRS v1.4, con lo esperado, lo obtenido y la evidencia; decir qué se cumplió, qué falló y qué quedó sin probar | Sección 2 del PDF: 16 de 16 CA, matriz de 46 requisitos (45 cumplen; RNF-07 sin prueba automática), 50 casos del v3 y 20 del servidor | ✅ |
| 3 | Aplicación y código en GitHub | 1.00 | Enlace al repositorio, versión exacta presentada, acceso o instrucciones para ejecutar | Sección 3 del PDF. *Tag* `v7.0-final` creado (falta el *push*). `index.html` listo para Pages | ⏳ Falta el *push* y activar Pages |
| 4 | Documentación y pendientes | 1.00 | Instrucciones de uso y cada pendiente con el requisito que afecta y su impacto para la clienta | Secciones 4 y 5 del PDF: uso por rol, uso de la API y 9 pendientes con requisito e impacto | ✅ |
| — | Ortografía y claridad | −2.00 | Pueden quitar hasta 2 puntos | Revisión final del PDF | ⏳ El equipo debe leerlo completo |

**Regla que no se puede romper:** la demostración y las pruebas tienen que ser **de la misma versión**. Por eso se presentará un único *tag*, `v7.0-final`, y las dos suites de pruebas se vuelven a correr sobre ese commit exacto.

## Lo que ya está

| Qué | Dónde | Comprobado |
|---|---|---|
| SRS vigente v1.4, con 16 criterios de aceptación | [`04_Entrega_E3/2_SRS_v1.4_…pdf`](../04_Entrega_E3/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf) | — |
| Aplicación v3 (HTML, CSS y JS): las 5 tareas del proceso principal con los 4 roles | [`02_Prototipos/v3_actual/`](../02_Prototipos/v3_actual/) | 50 de 50 casos y 16 de 16 CA en `v7.0-final` |
| API en NestJS con PostgreSQL 16: autenticación, permisos, persistencia e importación con reversión | [`05_Incremento_Servidor/`](../05_Incremento_Servidor/) | 20 de 20 casos, más 15 unitarias y 41 e2e en `v7.0-final` (corrido en una segunda máquina) |
| Resultados del servidor en PDF | [`Resultados_incremento_servidor.pdf`](../05_Incremento_Servidor/Resultados_incremento_servidor.pdf) | *Tag* `v6.0-servidor` |
| E3 completa (6 evidencias, con el registro de cambios y el uso de IA) | [`04_Entrega_E3/0_Entrega_E3_completa.pdf`](../04_Entrega_E3/0_Entrega_E3_completa.pdf) | Aceptada por la clienta el 30 nov |
| Prototipo en Figma de alta fidelidad | [`02_Prototipos/figma_alta_fidelidad/`](../02_Prototipos/figma_alta_fidelidad/) | — |
| **PDF de la presentación final** | [`502_A_3.pdf`](502_A_3.pdf) (se genera con `node 06_Presentacion_Final/_generar_502_A_3.mjs`) | Evidencia de `v7.0-final` en [`evidencia/`](evidencia/) |
| Guion de la demostración y demo de la API | [`GUION_DEMO.md`](GUION_DEMO.md) y [`demo_api.mjs`](demo_api.mjs) | `demo_api.mjs` se probó completo el 7 dic, incluido el reinicio |

## Lo que falta

### Antes de la presentación

| # | Tarea | Quién | Estado |
|---|---|---|---|
| 1 | **Enviar a la clienta los resultados del servidor** por el hilo de #general, con el PDF adjunto. El mensaje ya está redactado. Hay que hacerlo antes de que Rocha se vaya, porque probablemente no conteste el martes ni el miércoles | adrianarias2005 manda el mensaje y le avisa a Rocha por WhatsApp | ⏳ |
| 2 | Crear el *tag* `v7.0-final` (versión presentada) y volver a correr las dos suites sobre él | Claude crea el commit y el *tag* (hecho); **adrianarias2005 hace el *push*:** `git push origin main v7.0-final` | ⏳ Falta el *push* |
| 3 | Matriz de trazabilidad: cada RF, RN, RNF y CA del SRS v1.4 con su prueba, lo esperado, lo obtenido, la evidencia y el estado (cumple, falla o sin probar) | Claude | ✅ |
| 4 | Instrucciones básicas de uso: el v3 por rol y la API con las cuentas de prueba | Claude | ✅ |
| 5 | Lista de pendientes y limitaciones, cada uno con el requisito que afecta y su impacto para la clienta | Claude | ✅ |
| 6 | Declaración de uso de IA con el texto exacto del maestro (Claude de Anthropic y Figma AI). Figma AI se usó para generar las pantallas del prototipo | Equipo | ✅ |
| 7 | Generar `502_A_3.pdf` y revisar la ortografía (pueden quitar hasta 2 puntos) | Claude genera (hecho, 22 páginas); **el equipo lo lee completo** | ⏳ Falta la lectura del equipo |
| 8 | Activar GitHub Pages para tener un enlace a la aplicación: *Settings → Pages → Deploy from a branch → `main` / root* | **Zair**, porque es el dueño del repositorio | ⏳ |
| 9 | Guion de la demostración (8 minutos) y quién presenta cada parte | Claude escribe el guion (actualizado el 9 dic al recorrido conectado); el equipo reparte las partes | ⏳ Falta el reparto |
| 10 | Ensayar la demostración completa al menos una vez, en la máquina con la que se presentará | Equipo | ⏳ |

### Pendientes viejos que conviene cerrar

- **Figma:** compartir el archivo con «Anyone with the link → can view», para que el maestro lo pueda abrir.
- **Figma:** en la portada, cambiar «16 pantallas» por «15 pantallas y portada» y volver a exportar el PDF.
- ~~**README principal** desactualizado~~: corregido.
- ~~**Errata «p.m..»** en el ejecutor de pruebas del v3~~: corregida.

## Decisiones tomadas

- **Demostración (9 dic, reemplaza la decisión del 7 dic):** el recorrido de Ana se presenta en la interfaz conectada a la API (`http://localhost:3000/app/`), como pidió la clienta. La reversión ante una falla a mitad de la importación se muestra con `demo_api.mjs`.
- **Documentos:** no hace falta cambiar el SRS ni el acta. La clienta solo pidió la versión probada y lo observado de cada caso.
- **Git:** Claude solo hace commits locales; el *push* lo hace una persona del equipo.

## Cómo regenerar la evidencia y el PDF

Si cambia el código, la versión presentada cambia. Hay que crear un *tag* nuevo y repetir esto en orden; el ejecutor del servidor exige el árbol limpio, por eso va primero:

```bash
git checkout <tag>
node 05_Incremento_Servidor/pruebas/ejecutar.mjs
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs
# copiar la evidencia antes de restaurar las carpetas de pruebas:
cp 04_Entrega_E3/pruebas/resultados.json 06_Presentacion_Final/evidencia/v3_resultados.json
cp 04_Entrega_E3/pruebas/resultados.md 06_Presentacion_Final/evidencia/v3_RESULTADOS.md
cp 04_Entrega_E3/pruebas/recorrido_ana_expediente.png 06_Presentacion_Final/evidencia/
cp 05_Incremento_Servidor/pruebas/resultados.json 06_Presentacion_Final/evidencia/servidor_resultados.json
cp 05_Incremento_Servidor/pruebas/RESULTADOS.md 06_Presentacion_Final/evidencia/servidor_RESULTADOS.md
cp 05_Incremento_Servidor/pruebas/persistencia.json 06_Presentacion_Final/evidencia/servidor_persistencia.json
# guardar la evidencia copiada fuera del repositorio, restaurar y correr el recorrido conectado con el árbol limpio:
git checkout -- 04_Entrega_E3/pruebas 05_Incremento_Servidor/pruebas 06_Presentacion_Final/evidencia
node 06_Presentacion_Final/recorrido_conectado.mjs
# volver a copiar la evidencia guardada del v3 y del servidor a 06_Presentacion_Final/evidencia/
node 06_Presentacion_Final/_generar_502_A_3.mjs
```

Cambiar solo el texto del PDF (por ejemplo `FIGMA_AI`) no cambia la versión presentada: basta con el último comando.

## Cómo correr todo

```bash
# Pruebas del v3 (43 casos y 16 CA). Requiere Google Chrome.
node 04_Entrega_E3/pruebas/ejecutar_pruebas.mjs

# Pruebas del servidor (20 casos de las tres verificaciones). No requiere Docker:
# si no hay PostgreSQL, se descarga uno embebido (PostgreSQL 16).
cd 05_Incremento_Servidor/servidor && npm ci && cd ../..
node 05_Incremento_Servidor/pruebas/ejecutar.mjs   # el árbol de trabajo debe estar limpio
```

Los dos ejecutores reescriben sus archivos de resultados. Si solo estabas comprobando, descarta esos cambios con `git checkout -- <archivo>` antes de hacer commit.
