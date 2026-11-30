// Portado de ev() de prototipo_v3.js (RN-01 a RN-11).
import { ahora, hoy } from '../reloj';
import { catalogo } from './periodos';

export type Antecedente = { promedio: number; cursadas: number; reprobadas: number };
export type ExpedienteDatos = {
  periodoIngreso: string;
  estado: string;
  antecedentes: Record<string, Antecedente>;
  sesiones: { fechaHora: string; resultado: string }[];
  acuerdos: { fechaLimite: string; cumplido: boolean }[];
};

export function evaluar(e: ExpedienteDatos) {
  const { ids, actual, ultimoConcluido: LC, inicioActual } = catalogo();
  const T = hoy(), NOW = ahora();
  const motivos: string[] = [];
  let incompleta = false, noAplicable = false;
  const h = e.antecedentes[LC];
  if (ids.indexOf(e.periodoIngreso) > ids.indexOf(LC)) noAplicable = true;
  else if (!h) incompleta = true;
  else {
    if (h.promedio < 7) motivos.push(`Promedio ${h.promedio} en ${LC} (menor a 7)`);
    if (h.reprobadas >= 2) motivos.push(`${h.reprobadas} materias reprobadas de ${h.cursadas} cursadas en ${LC}`);
  }
  const ns = e.sesiones.filter((x) => x.resultado === 'no asistió' && x.fechaHora >= inicioActual && x.fechaHora <= NOW).length;
  if (ns >= 2) motivos.push(`${ns} inasistencias a tutoría en ${actual}`);
  const av = e.acuerdos.filter((x) => !x.cumplido && x.fechaLimite < T).length;
  if (av) motivos.push(`${av} acuerdo(s) vencido(s) sin cumplir`);
  return { motivos, incompleta, noAplicable, requiereAtencion: e.estado === 'ACTIVO' && motivos.length > 0 };
}
