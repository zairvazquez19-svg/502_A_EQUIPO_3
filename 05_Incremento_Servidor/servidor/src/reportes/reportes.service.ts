import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { pool } from '../bd';
import { Sesion } from '../auth/sesion';
import { evaluar } from '../dominio/evaluacion';
import { catalogo, PERIODOS } from '../dominio/periodos';
import { Cargado, EstudiantesService } from '../estudiantes/estudiantes.service';
import { ahora, hoy } from '../reloj';

const CAMPUS = ['OAX', 'PUE', 'VER'];

/** Reportes (RF-REP-01, RF-REP-02, RNF-04): mismas cuentas que stats(), actPer(), rep() y repNac() del v3. */
@Injectable()
export class ReportesService {
  constructor(private readonly estudiantes: EstudiantesService) {}

  private periodo(p: unknown): string {
    if (p === undefined || p === '') return catalogo().actual;
    if (typeof p !== 'string' || !PERIODOS[p]) throw new BadRequestException({ mensaje: 'Periodo fuera del catálogo' });
    return p;
  }

  /** Situación actual (a la fecha vigente) de los estudiantes activos. */
  private situacion(xs: Cargado[]) {
    const v = xs.filter((x) => x.e.estado === 'ACTIVO').map((x) => ({ x, ev: evaluar(this.estudiantes.datos(x)), b: this.estudiantes.banderas(x) }));
    return {
      filas: v,
      cifras: {
        activos: v.length, conTutor: v.filter((y) => y.x.e.tutor_id).length, sinTutor: v.filter((y) => y.b.pendienteAsignacion).length,
        requierenAtencion: v.filter((y) => y.ev.requiereAtencion).length, evaluacionIncompleta: v.filter((y) => y.ev.incompleta).length,
        aunNoAplicable: v.filter((y) => y.ev.noAplicable).length, pendientesProgramacion: v.filter((y) => y.b.pendienteProgramacion).length,
      },
    };
  }

  /** Actividad del periodo: sesiones ya ocurridas y acuerdos ya vencidos con fecha límite en el periodo. */
  private actividad(xs: Cargado[], p: string, tutorId: number | null) {
    const [ini, fin] = PERIODOS[p], NOW = ahora(), T = hoy();
    const fin2 = p === catalogo().actual ? NOW : fin + 'T23:59';
    const ses = xs.flatMap((x) => x.sesiones).filter((s) => s.fecha_hora >= ini && s.fecha_hora <= fin2 && s.fecha_hora <= NOW && (!tutorId || s.autor_id === tutorId));
    const acu = xs.flatMap((x) => x.acuerdos).filter((a) => (!tutorId || a.autor_id === tutorId) && a.fecha_limite >= ini && a.fecha_limite <= fin && a.fecha_limite < T);
    return {
      sesiones: ses.length, asistio: ses.filter((s) => s.resultado === 'asistió').length, noAsistio: ses.filter((s) => s.resultado === 'no asistió').length,
      canceladas: ses.filter((s) => s.resultado.startsWith('cancelada')).length, acuerdosVencidos: acu.length, cumplidos: acu.filter((a) => a.cumplido_en).length,
    };
  }

  /** Reporte de campus: cifras y listas operativas con nombre y matrícula (solo la coordinación de la sede). */
  async campus(s: Sesion, periodo: unknown, tutor: unknown) {
    if (s.rol !== 'coord_campus') throw new ForbiddenException({ mensaje: 'Solo la coordinación de campus consulta el reporte de su sede.' });
    const p = this.periodo(periodo);
    let tutorId: number | null = null;
    if (tutor !== undefined && tutor !== '') {
      const t = (await pool.query("SELECT id FROM usuario WHERE id = $1 AND rol = 'tutor' AND campus = $2", [Number(tutor) || -1, s.campus])).rows[0];
      if (!t) throw new BadRequestException({ mensaje: 'Tutor fuera de la sede' });
      tutorId = t.id;
    }
    const xs = await this.estudiantes.cargar('e.campus = $1', [s.campus]);
    const sit = this.situacion(xs);
    const vt = sit.filas.filter((y) => !tutorId || y.x.e.tutor_id === tutorId);
    const fila = (y: (typeof vt)[number], detalle: string) => ({ matricula: y.x.e.matricula, nombre: y.x.e.nombre, tutor: y.x.e.tutor ?? null, detalle });
    const LC = catalogo().ultimoConcluido;
    return {
      campus: s.campus, fecha: hoy(), periodo: p, tutorId,
      situacion: sit.cifras,
      listas: {
        requierenAtencion: vt.filter((y) => y.ev.requiereAtencion).map((y) => fila(y, y.ev.motivos.join('; '))),
        informacionInsuficiente: vt.filter((y) => y.ev.incompleta || y.ev.noAplicable)
          .map((y) => fila(y, y.ev.incompleta ? 'Evaluación incompleta: falta ' + LC : 'Evaluación académica aún no aplicable (nuevo ingreso)')),
        pendientesAsignacion: tutorId ? [] : vt.filter((y) => y.b.pendienteAsignacion).map((y) => fila(y, 'Activo sin tutor')),
        pendientesProgramacion: vt.filter((y) => y.b.pendienteProgramacion)
          .map((y) => fila(y, y.x.e.fecha_seguimiento ? `Fecha de seguimiento vencida (${y.x.e.fecha_seguimiento})` : 'Sin sesión futura ni fecha de seguimiento')),
      },
      actividad: this.actividad(xs, p, tutorId),
    };
  }

  /** Resumen nacional: solo cifras agregadas, sin nombres ni matrículas (RNF-04). */
  async nacional(s: Sesion, periodo: unknown, campus: unknown) {
    if (s.rol !== 'coord_nacional') throw new ForbiddenException({ mensaje: 'Solo la coordinación nacional consulta el resumen nacional.' });
    const p = this.periodo(periodo);
    if (campus !== undefined && campus !== '' && !CAMPUS.includes(String(campus))) throw new BadRequestException({ mensaje: 'Campus desconocido' });
    const cs = campus ? [String(campus)] : CAMPUS;
    const filas: { campus: string; situacion: Record<string, number>; actividad: Record<string, number> }[] = [];
    for (const c of cs) {
      const xs = await this.estudiantes.cargar('e.campus = $1', [c]);
      filas.push({ campus: c, situacion: this.situacion(xs).cifras, actividad: this.actividad(xs, p, null) });
    }
    const suma = (k: 'situacion' | 'actividad') => filas.reduce((a: Record<string, number>, f) => {
      for (const [n, v] of Object.entries(f[k])) a[n] = (a[n] ?? 0) + v;
      return a;
    }, {});
    return { fecha: hoy(), periodo: p, campus: filas, total: { situacion: suma('situacion'), actividad: suma('actividad') } };
  }
}
