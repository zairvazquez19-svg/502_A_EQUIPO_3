import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { celdas, lineas } from '../../src/dominio/csv';
import { validarEstudiantes, validarAntecedentes } from '../../src/dominio/importacion';
import { registrarObservado } from '../observado';

const dato = (f: string) => readFileSync(join(__dirname, '..', 'datos', f), 'utf8');

// Estudiantes y antecedentes de OAX en la semilla.
const existentes = new Set(['00260101', '00260102', '00260103', '00260104', '00260106', '00260107', '00260120', '00250130'].map((m) => 'OAX|' + m));
const conNuevos = () => {
  const m = new Map<string, Set<string>>();
  for (const k of existentes) m.set(k, new Set());
  for (const n of ['00260105', '00260108', '00260109', '00260110']) m.set('OAX|' + n, new Set());
  return m;
};

describe('CSV (P-04)', () => {
  it('respeta comillas con coma dentro del campo', () => {
    const c = celdas('OAX,"López, Ana María",x');
    expect(c).toHaveLength(3);
    expect(c[1]).toBe('López, Ana María');
  });

  it('BOM y CRLF dan el mismo resultado que sin ellos (punto de revisión 5)', () => {
    const t = dato('estudiantes_oax_corregido.csv');
    const excel = '﻿' + t.replace(/\n/g, '\r\n');
    expect(lineas(excel)).toEqual(lineas(t));
    expect(validarEstudiantes(excel, 'OAX', existentes)).toEqual(validarEstudiantes(t, 'OAX', existentes));
  });
});

describe('validarEstudiantes', () => {
  it('el archivo con errores da 7 errores en las filas 3 a 9', () => {
    const r = validarEstudiantes(dato('estudiantes_oax_con_errores.csv'), 'OAX', existentes);
    expect(r.errores).toHaveLength(7);
    expect(r.errores.map((e) => e.fila)).toEqual([3, 4, 5, 6, 7, 8, 9]);
    expect(r.errores.every((e) => e.fila && e.campo && e.motivo)).toBe(true);
    expect(r.errores[6]).toEqual({ fila: 9, campo: 'campus', motivo: 'Campus de otra sede: solo se importa la propia' });
  });

  it('el corregido da 0 errores y 4 filas, con la matrícula como texto', () => {
    const r = validarEstudiantes(dato('estudiantes_oax_corregido.csv'), 'OAX', existentes);
    expect(r.errores).toEqual([]);
    expect(r.filas).toHaveLength(4);
    expect(r.filas[0].matricula).toBe('00260105');
  });

  it('un estudiante que ya existe es error y no se sobrescribe', () => {
    const t = 'campus,matricula,nombre_completo,correo_institucional,programa,periodo_ingreso,estado\nOAX,00260101,Carla,c@mixteca.edu.mx,Computación,2025-1,ACTIVO\n';
    expect(validarEstudiantes(t, 'OAX', existentes).errores).toEqual([{ fila: 2, campo: 'matricula', motivo: 'El estudiante ya existe: no se sobrescribe' }]);
  });
});

describe('validarAntecedentes', () => {
  it('el archivo con errores da 7 errores', () => {
    expect(validarAntecedentes(dato('antecedentes_oax_con_errores.csv'), 'OAX', conNuevos()).errores).toHaveLength(7);
  });

  it('el corregido da 0 errores y 4 filas', () => {
    const r = validarAntecedentes(dato('antecedentes_oax_corregido.csv'), 'OAX', conNuevos());
    expect(r.errores).toEqual([]);
    expect(r.filas).toHaveLength(4);
    expect(r.filas[2]).toEqual({ campus: 'OAX', matricula: '00260109', periodo: '2026-1', promedio: 6.5, cursadas: 6, reprobadas: 2 });
  });

  it('P-01 un antecedente del periodo en curso (2026-2) se rechaza', () => {
    const t = 'campus,matricula,periodo,promedio,materias_cursadas,materias_reprobadas\nOAX,00260105,2026-2,8,6,0\n';
    const r = validarAntecedentes(t, 'OAX', conNuevos());
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0].motivo).toMatch(/^El periodo 2026-2 aún no concluye/);
    registrarObservado('P-01', `antecedente 2026-2: ${r.errores.length} error, fila ${r.errores[0].fila}, «${r.errores[0].motivo}»`);
  });
});
