// Portado de lines() y cells() de prototipo_v3.js (P-04). Además quita el BOM de Excel.

/** Líneas no vacías, sin BOM ni \r final. */
export function lineas(texto: string): string[] {
  return String(texto ?? '')
    .replace(/^﻿/, '')
    .split('\n')
    .map((x) => x.replace(/\r$/, ''))
    .filter((x) => x.trim());
}

/** Separa una línea CSV respetando campos entre comillas ("López, Ana") y comillas dobles escapadas (""). */
export function celdas(linea: string): string[] {
  const c: string[] = [];
  let v = '';
  let q = false;
  for (let i = 0; i < linea.length; i++) {
    const ch = linea[i];
    if (q) {
      if (ch === '"' && linea[i + 1] === '"') { v += '"'; i++; }
      else if (ch === '"') q = false;
      else v += ch;
    } else if (ch === '"' && !v.trim()) { v = ''; q = true; }
    else if (ch === ',') { c.push(v.trim()); v = ''; }
    else v += ch;
  }
  c.push(v.trim());
  return c;
}
