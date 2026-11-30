import { evaluar, ExpedienteDatos } from '../../src/dominio/evaluacion';
import { catalogo } from '../../src/dominio/periodos';
import { hoy, ahora } from '../../src/reloj';

const base = (x: Partial<ExpedienteDatos>): ExpedienteDatos => ({
  periodoIngreso: '2025-1', estado: 'ACTIVO', antecedentes: {}, sesiones: [], acuerdos: [], ...x,
});

describe('reloj y catálogo', () => {
  it('usa FECHA_REFERENCIA', () => {
    expect(hoy()).toBe('2026-11-03');
    expect(ahora()).toBe('2026-11-03T12:00');
  });
  it('periodo actual 2026-2; último concluido 2026-1', () => {
    expect(catalogo()).toEqual({
      ids: ['2025-1', '2025-2', '2026-1', '2026-2'], actual: '2026-2',
      concluidos: ['2025-1', '2025-2', '2026-1'], ultimoConcluido: '2026-1', inicioActual: '2026-08-01',
    });
  });
});

describe('evaluar (ev del v3)', () => {
  it('Diego (sin 2026-1) tiene evaluación incompleta', () => {
    const r = evaluar(base({ antecedentes: { '2025-1': { promedio: 6.8, cursadas: 6, reprobadas: 2 }, '2025-2': { promedio: 7.4, cursadas: 6, reprobadas: 1 } } }));
    expect(r.incompleta).toBe(true);
    expect(r.noAplicable).toBe(false);
  });

  it('Gabriela (ingreso 2026-2) es aún no aplicable', () => {
    const r = evaluar(base({ periodoIngreso: '2026-2' }));
    expect(r.noAplicable).toBe(true);
    expect(r.incompleta).toBe(false);
  });

  it('Paula (ingreso 2026-1, sin antecedente) es incompleta y requiere atención por 2 inasistencias', () => {
    const r = evaluar(base({
      periodoIngreso: '2026-1',
      sesiones: [{ fechaHora: '2026-09-10T11:00', resultado: 'no asistió' }, { fechaHora: '2026-10-08T11:00', resultado: 'no asistió' }],
    }));
    expect(r.incompleta).toBe(true);
    expect(r.motivos).toEqual(['2 inasistencias a tutoría en 2026-2']);
    expect(r.requiereAtencion).toBe(true);
  });

  it('Sofía: promedio menor a 7 y 3 reprobadas en 2026-1', () => {
    const r = evaluar(base({ antecedentes: { '2026-1': { promedio: 6.4, cursadas: 6, reprobadas: 3 } } }));
    expect(r.motivos).toEqual(['Promedio 6.4 en 2026-1 (menor a 7)', '3 materias reprobadas de 6 cursadas en 2026-1']);
  });

  it('Mario: un acuerdo vencido sin cumplir', () => {
    const r = evaluar(base({
      antecedentes: { '2026-1': { promedio: 8, cursadas: 6, reprobadas: 0 } },
      acuerdos: [{ fechaLimite: '2026-10-15', cumplido: false }, { fechaLimite: '2026-11-30', cumplido: true }],
    }));
    expect(r.motivos).toEqual(['1 acuerdo(s) vencido(s) sin cumplir']);
  });
});
