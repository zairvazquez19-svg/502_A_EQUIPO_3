import { ForbiddenException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { enTransaccion } from '../bd';
import { AlcanceService, sinAcceso } from '../alcance/alcance.service';
import { Sesion } from '../auth/sesion';
import { BitacoraService } from '../bitacora/bitacora.service';
import { hoy } from '../reloj';

const rechazo = (mensaje: string) => new UnprocessableEntityException({ mensaje });

/** Reglas y mensajes de doAssign() del v3. */
@Injectable()
export class AsignacionesService {
  constructor(private readonly alcance: AlcanceService, private readonly bitacora: BitacoraService) {}

  async asignar(s: Sesion, campus: string, matricula: string, tutorId: unknown, motivo: unknown) {
    if (s.rol !== 'coord_campus') throw new ForbiddenException({ mensaje: 'Solo la coordinación de la sede asigna tutores.' });
    return enTransaccion(async (c) => {
      await this.alcance.exigirVer(s, campus, matricula, c);
      // Bloquea al estudiante: dos cambios simultáneos se atienden uno tras otro.
      const e = (await c.query('SELECT nombre, estado FROM estudiante WHERE campus = $1 AND matricula = $2 FOR UPDATE', [campus, matricula])).rows[0];
      if (!e) throw sinAcceso();
      if (e.estado !== 'ACTIVO') throw rechazo('Solo se asigna tutor a estudiantes activos.');
      if (tutorId === undefined || tutorId === null || tutorId === '') throw rechazo('No hay otro tutor disponible en esta sede.');
      const t = Number.isInteger(Number(tutorId))
        ? (await c.query("SELECT id, nombre, campus FROM usuario WHERE id = $1 AND rol = 'tutor'", [Number(tutorId)])).rows[0]
        : undefined;
      if (!t || t.campus !== campus) throw rechazo('El tutor debe ser de la misma sede que el estudiante.');
      const previo = (await c.query(
        `SELECT a.id, a.tutor_id, u.nombre FROM asignacion a JOIN usuario u ON u.id = a.tutor_id
          WHERE a.campus = $1 AND a.matricula = $2 AND a.fin IS NULL`, [campus, matricula])).rows[0];
      if (previo?.tutor_id === t.id) throw rechazo('Ese tutor ya es el tutor activo.');
      const m = typeof motivo === 'string' ? motivo.trim() : '';
      if (!m) throw rechazo('El motivo es obligatorio.');
      const T = hoy();
      if (previo) await c.query('UPDATE asignacion SET fin = $1 WHERE id = $2', [T, previo.id]);
      await c.query('INSERT INTO asignacion(campus, matricula, tutor_id, inicio, motivo, asigno_id) VALUES ($1, $2, $3, $4, $5, $6)', [campus, matricula, t.id, T, m, s.id]);
      await this.bitacora.registrar(c, {
        responsable: s.nombre, campus,
        accion: `${previo ? 'Cambio' : 'Asignación'} de tutor de ${e.nombre}`,
        antes: previo ? previo.nombre : 'sin tutor', despues: t.nombre, motivo: m,
      });
      return { tutor: t.nombre, inicio: T, mensaje: `Tutor asignado con fecha ${T}. El tutor anterior ya no tiene acceso.` };
    });
  }
}
