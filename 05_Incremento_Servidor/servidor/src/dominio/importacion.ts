// Portado de validateStu, validateAnt y campusErr de prototipo_v3.js. Mensajes literales del v3.
import { celdas, lineas } from './csv';
import { catalogo } from './periodos';

export type ErrorFila = { fila: number; campo: string; motivo: string };
export type FilaEstudiante = { campus: string; matricula: string; nombre: string; correo: string; programa: string; periodoIngreso: string; estado: string };
export type FilaAntecedente = { campus: string; matricula: string; periodo: string; promedio: number; cursadas: number; reprobadas: number };

export const ENC_ESTUDIANTES = 'campus,matricula,nombre_completo,correo_institucional,programa,periodo_ingreso,estado';
export const ENC_ANTECEDENTES = 'campus,matricula,periodo,promedio,materias_cursadas,materias_reprobadas';
const CAMPUS = ['OAX', 'PUE', 'VER'];
const ESTADOS = ['ACTIVO', 'BAJA', 'EGRESADO'];

function errorCampus(E: ErrorFila[], fila: number, cp: string, campus: string) {
  if (cp && !CAMPUS.includes(cp)) E.push({ fila, campo: 'campus', motivo: 'Campus desconocido' });
  else if (cp && cp !== campus) E.push({ fila, campo: 'campus', motivo: 'Campus de otra sede: solo se importa la propia' });
}

/** existentes: claves "CAMPUS|matricula" de los estudiantes ya registrados. */
export function validarEstudiantes(texto: string, campus: string, existentes: Set<string>): { errores: ErrorFila[]; filas: FilaEstudiante[] } {
  const L = lineas(texto), E: ErrorFila[] = [], vistos: Record<string, number> = {}, filas: FilaEstudiante[] = [];
  const { ids } = catalogo();
  if (L.length < 2) return { errores: [{ fila: 1, campo: 'archivo', motivo: 'El archivo está vacío o no tiene filas' }], filas };
  if (L[0].trim() !== ENC_ESTUDIANTES) E.push({ fila: 1, campo: 'encabezado', motivo: 'Encabezados distintos a los acordados: ' + ENC_ESTUDIANTES });
  const nombres = ENC_ESTUDIANTES.split(',');
  L.slice(1).forEach((l, i) => {
    const f = i + 2, c = celdas(l);
    if (c.length !== 7) { E.push({ fila: f, campo: 'columnas', motivo: 'Se esperaban 7 columnas y hay ' + c.length }); return; }
    const [cp, m, n, em, pg, pi, es] = c;
    c.forEach((v, k) => { if (!v) E.push({ fila: f, campo: nombres[k], motivo: 'Campo vacío' }); });
    errorCampus(E, f, cp, campus);
    if (em && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) E.push({ fila: f, campo: 'correo_institucional', motivo: 'Correo inválido' });
    if (pi && !ids.includes(pi)) E.push({ fila: f, campo: 'periodo_ingreso', motivo: `Periodo fuera del catálogo (${ids[0]} a ${ids[ids.length - 1]})` });
    if (es && !ESTADOS.includes(es)) E.push({ fila: f, campo: 'estado', motivo: 'Estado fuera del catálogo (ACTIVO, BAJA, EGRESADO)' });
    const k = cp + '|' + m;
    if (m) {
      if (vistos[k]) E.push({ fila: f, campo: 'matricula', motivo: 'Duplicado dentro del archivo (fila ' + vistos[k] + ')' });
      else vistos[k] = f;
      if (existentes.has(k)) E.push({ fila: f, campo: 'matricula', motivo: 'El estudiante ya existe: no se sobrescribe' });
    }
    filas.push({ campus: cp, matricula: m, nombre: n, correo: em, programa: pg, periodoIngreso: pi, estado: es });
  });
  return { errores: E, filas };
}

/** estudiantes: clave "CAMPUS|matricula" → periodos que ya tienen antecedente. */
export function validarAntecedentes(texto: string, campus: string, estudiantes: Map<string, Set<string>>): { errores: ErrorFila[]; filas: FilaAntecedente[] } {
  const L = lineas(texto), E: ErrorFila[] = [], vistos: Record<string, number> = {}, filas: FilaAntecedente[] = [];
  const { ids, concluidos, ultimoConcluido } = catalogo();
  if (L.length < 2) return { errores: [{ fila: 1, campo: 'archivo', motivo: 'El archivo está vacío o no tiene filas' }], filas };
  if (L[0].trim() !== ENC_ANTECEDENTES) E.push({ fila: 1, campo: 'encabezado', motivo: 'Encabezados distintos a los acordados: ' + ENC_ANTECEDENTES });
  const nombres = ENC_ANTECEDENTES.split(',');
  L.slice(1).forEach((l, i) => {
    const f = i + 2, c = celdas(l);
    if (c.length !== 6) { E.push({ fila: f, campo: 'columnas', motivo: `Se esperaban 6 columnas y hay ${c.length}. Si el promedio usa coma decimal, cámbiala por punto` }); return; }
    const [cp, m, pi, pr, cu, re] = c;
    c.forEach((v, k) => { if (!v) E.push({ fila: f, campo: nombres[k], motivo: 'Campo vacío' }); });
    errorCampus(E, f, cp, campus);
    if (pi && !ids.includes(pi)) E.push({ fila: f, campo: 'periodo', motivo: `Periodo fuera del catálogo (${ids[0]} a ${ids[ids.length - 1]})` });
    else if (pi && !concluidos.includes(pi)) E.push({ fila: f, campo: 'periodo', motivo: `El periodo ${pi} aún no concluye: solo se importan antecedentes de periodos concluidos (${concluidos[0]} a ${ultimoConcluido})` });
    if (pr) {
      if (!/^\d+(\.\d+)?$/.test(pr)) E.push({ fila: f, campo: 'promedio', motivo: 'Promedio no numérico (usa punto decimal)' });
      else if (+pr < 0 || +pr > 10) E.push({ fila: f, campo: 'promedio', motivo: 'Promedio fuera de 0 a 10' });
    }
    const ci = /^\d+$/.test(cu), ri = /^\d+$/.test(re);
    if (cu && !ci) E.push({ fila: f, campo: 'materias_cursadas', motivo: 'Debe ser un número entero' });
    else if (cu && +cu < 1) E.push({ fila: f, campo: 'materias_cursadas', motivo: 'Materias cursadas menor que 1' });
    if (re && !ri) E.push({ fila: f, campo: 'materias_reprobadas', motivo: 'Debe ser un número entero' });
    else if (re && ci && +cu >= 1 && +re > +cu) E.push({ fila: f, campo: 'materias_reprobadas', motivo: 'Reprobadas fuera de 0..cursadas' });
    if (m && cp) {
      const st = estudiantes.get(cp + '|' + m);
      if (!st) E.push({ fila: f, campo: 'matricula', motivo: 'Antecedente de estudiante inexistente (importa primero el archivo de estudiantes)' });
      else if (pi && st.has(pi)) E.push({ fila: f, campo: 'periodo', motivo: 'El antecedente ya existe: no se sobrescribe' });
      const k = cp + '|' + m + '|' + pi;
      if (vistos[k]) E.push({ fila: f, campo: 'matricula', motivo: 'Duplicado dentro del archivo (fila ' + vistos[k] + ')' });
      else vistos[k] = f;
    }
    filas.push({ campus: cp, matricula: m, periodo: pi, promedio: +pr, cursadas: +cu, reprobadas: +re });
  });
  return { errores: E, filas };
}
