import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OBSERVADO = join(__dirname, 'observado.json');

/** Anexa lo observado de un caso a test/observado.json (evidencia para la clienta; lo lee pruebas/ejecutar.mjs). */
export function registrarObservado(id: string, texto: string): void {
  const o = existsSync(OBSERVADO) ? JSON.parse(readFileSync(OBSERVADO, 'utf8')) : {};
  o[id] = o[id] ? `${o[id]} · ${texto}` : texto;
  writeFileSync(OBSERVADO, JSON.stringify(o, null, 2));
}
