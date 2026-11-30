import { Injectable, NotFoundException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { pool } from '../bd';
import { Sesion } from '../auth/sesion';

/** Misma respuesta para «no existe» y «no te toca», para no revelar si el estudiante existe (CA-06). */
export const sinAcceso = () => new NotFoundException({ mensaje: 'Sin acceso' });

/** Quién ve qué (SRS §7). Reglas de canSee() y vis() del v3. */
@Injectable()
export class AlcanceService {
  /** Cláusula WHERE sobre la tabla estudiante con alias e; los parámetros empiezan en $1. */
  filtroLista(s: Sesion): { sql: string; params: unknown[] } {
    switch (s.rol) {
      case 'estudiante':
        return { sql: 'e.campus = $1 AND e.matricula = $2', params: [s.campus, s.matricula] };
      case 'tutor':
        return {
          sql: `e.estado = 'ACTIVO' AND EXISTS (SELECT 1 FROM asignacion a
                 WHERE a.campus = e.campus AND a.matricula = e.matricula AND a.fin IS NULL AND a.tutor_id = $1)`,
          params: [s.id],
        };
      case 'coord_campus':
        return { sql: 'e.campus = $1', params: [s.campus] };
      case 'coord_nacional':
        return { sql: 'TRUE', params: [] };
      default:
        return { sql: 'FALSE', params: [] };
    }
  }

  async puedeVer(s: Sesion, campus: string, matricula: string, c?: PoolClient): Promise<boolean> {
    const f = this.filtroLista(s);
    const n = f.params.length;
    const { rows } = await (c ?? pool).query(
      `SELECT 1 FROM estudiante e WHERE e.campus = $${n + 1} AND e.matricula = $${n + 2} AND (${f.sql})`,
      [...f.params, campus, matricula],
    );
    return rows.length > 0;
  }

  /** Lanza 404 «Sin acceso» si el estudiante no está en el alcance de la sesión. */
  async exigirVer(s: Sesion, campus: string, matricula: string, c?: PoolClient): Promise<void> {
    if (!(await this.puedeVer(s, campus, matricula, c))) throw sinAcceso();
  }

  /** ¿Es la sesión el tutor activo de un estudiante ACTIVO? (isTut del v3) */
  async esTutorActivo(s: Sesion, campus: string, matricula: string, c?: PoolClient): Promise<boolean> {
    return s.rol === 'tutor' && this.puedeVer(s, campus, matricula, c);
  }
}
