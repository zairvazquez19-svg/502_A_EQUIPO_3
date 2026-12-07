# Presentación final: qué está y qué falta

**Para el equipo 3.** Esta página es nuestra lista de control para la presentación final. No es para la clienta ni para el maestro.

**Fecha de la presentación:** jueves 10 de diciembre de 2026.
**Entregable:** un solo PDF, `502_A_3.pdf`, más la demostración en vivo.
**Actualizado:** 7 de diciembre de 2026.

## La rúbrica en una tabla (5 puntos)

| # | Criterio | Puntos | Qué pide para la calificación máxima | Cómo lo cubrimos | Estado |
|---|---|---|---|---|---|
| 1 | Demostración por escenarios | 1.50 | Los escenarios principales de principio a fin, hasta un resultado verificable, con roles y reglas | Recorrido de Ana en el v3 (5 tareas, 4 roles) y la API en vivo para inicio de sesión, permisos, persistencia y reversión | ⏳ Falta el guion y ensayar |
| 2 | Pruebas de aceptación | 1.50 | Cada prueba ligada a un RF o CA del SRS v1.4, con lo esperado, lo obtenido y la evidencia; decir qué se cumplió, qué falló y qué quedó sin probar | 43 casos del v3, 16 de 16 CA y 20 casos del servidor; falta la matriz única de trazabilidad | ⏳ Falta la matriz y el PDF |
| 3 | Aplicación y código en GitHub | 1.00 | Enlace al repositorio, versión exacta presentada, acceso o instrucciones para ejecutar | El repositorio es público; falta el *tag* final y el enlace en GitHub Pages | ⏳ Falta el *tag* y Pages |
| 4 | Documentación y pendientes | 1.00 | Instrucciones de uso y cada pendiente con el requisito que afecta y su impacto para la clienta | Ya hay insumos en el SRS §12 y en las limitaciones del servidor | ⏳ Falta redactarlo |
| — | Ortografía y claridad | −2.00 | Pueden quitar hasta 2 puntos | Revisión final del PDF | ⏳ |

**Regla que no se puede romper:** la demostración y las pruebas tienen que ser **de la misma versión**. Por eso se presentará un único *tag*, `v7.0-final`, y las dos suites de pruebas se vuelven a correr sobre ese commit exacto.

## Lo que ya está

| Qué | Dónde | Comprobado |
|---|---|---|
| SRS vigente v1.4, con 16 criterios de aceptación | [`04_Entrega_E3/2_SRS_v1.4_…pdf`](../04_Entrega_E3/2_SRS_v1.4_Sistema_de_Seguimiento_de_Tutorias.pdf) | — |
| Aplicación v3 (HTML, CSS y JS): las 5 tareas del proceso principal con los 4 roles | [`02_Prototipos/v3_actual/`](../02_Prototipos/v3_actual/) | 43 de 43 casos y 16 de 16 CA (corrido de nuevo el 7 dic) |
| API en NestJS con PostgreSQL 16: autenticación, permisos, persistencia e importación con reversión | [`05_Incremento_Servidor/`](../05_Incremento_Servidor/) | 20 de 20 casos, más 15 unitarias y 41 e2e (corrido de nuevo el 7 dic en otra máquina) |
| Resultados del servidor en PDF | [`Resultados_incremento_servidor.pdf`](../05_Incremento_Servidor/Resultados_incremento_servidor.pdf) | *Tag* `v6.0-servidor` |
| E3 completa (6 evidencias, con el registro de cambios y el uso de IA) | [`04_Entrega_E3/0_Entrega_E3_completa.pdf`](../04_Entrega_E3/0_Entrega_E3_completa.pdf) | Aceptada por la clienta el 30 nov |
| Prototipo en Figma de alta fidelidad | [`02_Prototipos/figma_alta_fidelidad/`](../02_Prototipos/figma_alta_fidelidad/) | — |

## Lo que falta

### Antes de la presentación

| # | Tarea | Quién | Estado |
|---|---|---|---|
| 1 | **Enviar a la clienta los resultados del servidor** por el hilo de #general, con el PDF adjunto. El mensaje ya está redactado. Hay que hacerlo antes de que Rocha se vaya, porque probablemente no conteste el martes ni el miércoles | adrianarias2005 manda el mensaje y le avisa a Rocha por WhatsApp | ⏳ |
| 2 | Crear el *tag* `v7.0-final` (versión presentada) y volver a correr las dos suites sobre él | Claude crea el commit; **adrianarias2005 hace el *push* del commit y del *tag*** | ⏳ |
| 3 | Matriz de trazabilidad: cada RF, RN, RNF y CA del SRS v1.4 con su prueba, lo esperado, lo obtenido, la evidencia y el estado (cumple, falla o sin probar) | Claude | ⏳ |
| 4 | Instrucciones básicas de uso: el v3 por rol y la API con las cuentas de prueba | Claude | ⏳ |
| 5 | Lista de pendientes y limitaciones, cada uno con el requisito que afecta y su impacto para la clienta | Claude | ⏳ |
| 6 | Declaración de uso de IA con el texto exacto del maestro (Claude de Anthropic y Figma AI). **Falta confirmar para qué se usó Figma AI** | Equipo | ⏳ |
| 7 | Generar `502_A_3.pdf` y revisar la ortografía (pueden quitar hasta 2 puntos) | Claude genera; **el equipo lo lee completo** | ⏳ |
| 8 | Activar GitHub Pages para tener un enlace a la aplicación: *Settings → Pages → Deploy from a branch → `main` / root* | **Zair**, porque es el dueño del repositorio | ⏳ |
| 9 | Guion de la demostración (unos 10 minutos) y quién presenta cada parte | Claude escribe el guion; el equipo reparte las partes | ⏳ |
| 10 | Ensayar la demostración completa al menos una vez, en la máquina con la que se presentará | Equipo | ⏳ |

### Pendientes viejos que conviene cerrar

- **Figma:** compartir el archivo con «Anyone with the link → can view», para que el maestro lo pueda abrir.
- **Figma:** en la portada, cambiar «16 pantallas» por «15 pantallas y portada» y volver a exportar el PDF.
- **README principal:** dice que E3 está «En curso» y que falta la evidencia 6 y el *tag* `v5.0-E3`. Todo eso ya está hecho; hay que actualizarlo.
- **Errata en el ejecutor de pruebas del v3:** escribe «p.m..» con doble punto en `resultados.md`.

## Decisiones tomadas

- **Demostración:** los escenarios con roles se muestran en el v3; el inicio de sesión real, la persistencia y la reversión se muestran en la API. Que la interfaz web no esté conectada a la API se presenta como **pendiente**, explicando su impacto. No se intentará conectarlas antes del 10 de diciembre.
- **Documentos:** no hace falta cambiar el SRS ni el acta. La clienta solo pidió la versión probada y lo observado de cada caso.
- **Git:** Claude solo hace commits locales; el *push* lo hace una persona del equipo.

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
