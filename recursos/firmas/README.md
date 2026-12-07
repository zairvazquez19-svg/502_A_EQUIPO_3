# Firmas

Imágenes de firma para los documentos del equipo. Los generadores de PDF las insertan sobre la línea de firma.

| Archivo | De quién | Dónde se usa |
|---|---|---|
| [`firma_zair_vazquez.png`](firma_zair_vazquez.png) | Zair de Jesus Vazquez Moreno, líder de equipo | Acta de E3, sección 10 ([`04_Entrega_E3/_generar_pdf.mjs`](../../04_Entrega_E3/_generar_pdf.mjs)) y PDF de la presentación final ([`06_Presentacion_Final/_generar_502_A_3.mjs`](../../06_Presentacion_Final/_generar_502_A_3.mjs)) |

Para usarla en otro generador (Node):

```js
const FIRMA_LIDER = `data:image/png;base64,${readFileSync('recursos/firmas/firma_zair_vazquez.png').toString('base64')}`;
// <img src="${FIRMA_LIDER}" style="height:62pt"> encima de la línea de firma
```
