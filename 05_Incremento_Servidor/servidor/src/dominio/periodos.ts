import { hoy } from '../reloj';

/** Catálogo del supuesto B (igual que la tabla periodo de la semilla). */
export const PERIODOS: Record<string, [inicio: string, fin: string]> = {
  '2025-1': ['2025-02-01', '2025-07-31'],
  '2025-2': ['2025-08-01', '2026-01-31'],
  '2026-1': ['2026-02-01', '2026-07-31'],
  '2026-2': ['2026-08-01', '2027-01-31'],
};

export function catalogo(fecha = hoy()) {
  const ids = Object.keys(PERIODOS);
  const actual = ids.find((p) => PERIODOS[p][0] <= fecha && fecha <= PERIODOS[p][1]) ?? ids[ids.length - 1];
  const i = ids.indexOf(actual);
  const concluidos = ids.slice(0, i);
  return { ids, actual, concluidos, ultimoConcluido: ids[i - 1], inicioActual: PERIODOS[actual][0] };
}
