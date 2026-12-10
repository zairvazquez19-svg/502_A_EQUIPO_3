import { Injectable } from '@nestjs/common';
import { pool } from '../bd';
import { AlcanceService, sinAcceso } from '../alcance/alcance.service';
import { Sesion } from '../auth/sesion';
import { evaluar, ExpedienteDatos } from '../dominio/evaluacion';
import { ahora, hoy } from '../reloj';

type Fila = Record<string, any>;
export type Cargado = { e: Fila; antecedentes: Fila[]; sesiones: Fila[]; acuerdos: Fila[] };
const clave = (r: Fila) => `${r.campus}|${r.matricula}`;
const agrupar = (filas: Fila[]) => {
  const m = new Map<string, Fila[]>();
  for (const r of filas) m.set(clave(r), [...(m.get(clave(r)) ?? []), r]);
  return m;
};

@Injectable()
export class EstudiantesService {
  constructor(private readonly alcance: AlcanceService) {}

  /** Estudiantes visibles con su tutor activo, antecedentes, sesiones y acuerdos. Consultas parametrizadas. */
  async cargar(where: string, params: unknown[]) {
    const { rows: est } = await pool.query(
      `SELECT e.*, u.nombre AS tutor, u.id AS tutor_id
         FROM estudiante e
         LEFT JOIN asignacion a ON a.campus = e.campus AND a.matricula = e.matricula AND a.fin IS NULL
         LEFT JOIN usuario u ON u.id = a.tutor_id
        WHERE ${where}
        ORDER BY e.campus, e.matricula`,
      params,
    );
    const claves = est.map(clave);
    const por = (t: string) => `(${t}.campus || '|' || ${t}.matricula) = ANY($1)`;
    const [ant, ses, acu] = await Promise.all([
      pool.query(`SELECT * FROM antecedente x WHERE ${por('x')} ORDER BY periodo`, [claves]),
      pool.query(`SELECT s.*, u.nombre AS autor FROM sesion s JOIN usuario u ON u.id = s.autor_id WHERE ${por('s')} ORDER BY s.fecha_hora, s.id`, [claves]),
      pool.query(`SELECT a.*, u.nombre AS autor FROM acuerdo a JOIN usuario u ON u.id = a.autor_id WHERE ${por('a')} ORDER BY a.id`, [claves]),
    ]);
    const A = agrupar(ant.rows), S = agrupar(ses.rows), C = agrupar(acu.rows);
    return est.map((e): Cargado => ({ e, antecedentes: A.get(clave(e)) ?? [], sesiones: S.get(clave(e)) ?? [], acuerdos: C.get(clave(e)) ?? [] }));
  }

  datos(x: Cargado): ExpedienteDatos {
    return {
      periodoIngreso: x.e.periodo_ingreso,
      estado: x.e.estado,
      antecedentes: Object.fromEntries(x.antecedentes.map((a) => [a.periodo, { promedio: a.promedio, cursadas: a.cursadas, reprobadas: a.reprobadas }])),
      sesiones: x.sesiones.map((s) => ({ fechaHora: s.fecha_hora, resultado: s.resultado })),
      acuerdos: x.acuerdos.map((a) => ({ fechaLimite: a.fecha_limite, cumplido: !!a.cumplido_en })),
    };
  }

  /** Etiquetas de badges() del v3. */
  /** pAsg() y pProg() del v3, para estudiantes activos. */
  banderas(x: Cargado) {
    const { e, sesiones } = x;
    const activo = e.estado === 'ACTIVO';
    const futura = sesiones.some((s) => s.resultado === 'programada' && s.fecha_hora > ahora());
    return {
      activo,
      pendienteAsignacion: activo && !e.tutor_id,
      pendienteProgramacion: activo && !!e.tutor_id && !futura && !(e.fecha_seguimiento && e.fecha_seguimiento >= hoy()),
    };
  }

  private situacion(x: Cargado): string[] {
    const { e } = x;
    if (e.estado !== 'ACTIVO') return [e.estado];
    const ev = evaluar(this.datos(x)), b = this.banderas(x);
    const r: string[] = [];
    if (ev.requiereAtencion) r.push('Requiere atención');
    else if (!ev.incompleta && !ev.noAplicable) r.push('Sin motivos de atención');
    if (ev.incompleta) r.push('Evaluación incompleta');
    if (ev.noAplicable) r.push('Evaluación académica aún no aplicable');
    if (b.pendienteAsignacion) r.push('Pendiente de asignación');
    if (b.pendienteProgramacion) r.push('Pendiente de programación');
    return r;
  }

  async lista(s: Sesion) {
    const f = this.alcance.filtroLista(s);
    const xs = await this.cargar(f.sql, f.params);
    return xs.map((x) => ({ campus: x.e.campus, matricula: x.e.matricula, nombre: x.e.nombre, tutor: x.e.tutor ?? null, situacion: this.situacion(x) }));
  }

  async expediente(s: Sesion, campus: string, matricula: string) {
    await this.alcance.exigirVer(s, campus, matricula);
    const [x] = await this.cargar('e.campus = $1 AND e.matricula = $2', [campus, matricula]);
    if (!x) throw sinAcceso();
    const { e } = x;
    const T = hoy();
    // El estudiante no ve el historial de asignaciones (igual que en el v3).
    const asignaciones = s.rol === 'estudiante' ? [] : (await pool.query(
      `SELECT u.nombre AS tutor, a.inicio, a.fin, a.motivo, COALESCE(c.nombre, 'Sistema') AS asigno
         FROM asignacion a JOIN usuario u ON u.id = a.tutor_id LEFT JOIN usuario c ON c.id = a.asigno_id
        WHERE a.campus = $1 AND a.matricula = $2 ORDER BY a.inicio, a.id`, [campus, matricula])).rows;
    const aportes = x.acuerdos.length ? (await pool.query(
      'SELECT acuerdo_id, texto, registrado_en FROM aporte WHERE acuerdo_id = ANY($1) ORDER BY id', [x.acuerdos.map((a) => a.id)])).rows : [];
    return {
      estudiante: {
        campus: e.campus, matricula: e.matricula, nombre: e.nombre, correo: e.correo, programa: e.programa,
        periodoIngreso: e.periodo_ingreso, estado: e.estado, tutor: e.tutor ?? null,
      },
      situacion: this.situacion(x),
      evaluacion: evaluar(this.datos(x)),
      antecedentes: x.antecedentes.map((a) => ({ periodo: a.periodo, promedio: a.promedio, cursadas: a.cursadas, reprobadas: a.reprobadas })),
      sesiones: x.sesiones.map((r) => ({
        id: r.id, fechaHora: r.fecha_hora, resultado: r.resultado, modalidad: r.modalidad, tema: r.tema,
        observaciones: r.observaciones, autor: r.autor, aviso: r.aviso, correccion: r.correccion,
      })),
      acuerdos: x.acuerdos.map((a) => ({
        id: a.id, descripcion: a.descripcion, fechaLimite: a.fecha_limite, registradoEn: a.registrado_en,
        cumplidoEn: a.cumplido_en, evidencia: a.evidencia, autor: a.autor, aportes: aportes.filter((p) => p.acuerdo_id === a.id).map((p) => ({ texto: p.texto, registradoEn: p.registrado_en })),
        estado: a.cumplido_en ? 'Cumplido' : a.fecha_limite < T ? 'Vencido' : 'Pendiente',
      })),
      asignaciones,
      fechaSeguimiento: e.fecha_seguimiento,
    };
  }
}
