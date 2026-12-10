import { ForbiddenException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { enTransaccion } from '../bd';
import { AlcanceService, sinAcceso } from '../alcance/alcance.service';
import { Sesion } from '../auth/sesion';
import { BitacoraService } from '../bitacora/bitacora.service';
import { hoy } from '../reloj';

const rechazo = (mensaje: string) => new UnprocessableEntityException({ mensaje });
const prohibido = (mensaje: string) => new ForbiddenException({ mensaje });
const texto = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const id = (v: string) => (/^\d+$/.test(v) ? Number(v) : -1);

/** Reglas y mensajes de doCorr, doCum y doAp del v3 (RF-AUD-01 a 03, RF-ACU-02, RF-ACU-03). */
@Injectable()
export class RegistrosService {
  constructor(private readonly alcance: AlcanceService, private readonly bitacora: BitacoraService) {}

  /** RF-AUD-01/02/03: el tutor activo corrige lo suyo; la coordinación de la sede, lo de tutores anteriores con justificación. */
  corregirSesion(s: Sesion, campus: string, matricula: string, sesionId: string, observaciones: unknown, justificacion: unknown) {
    return enTransaccion(async (c) => {
      await this.alcance.exigirVer(s, campus, matricula, c);
      const x = (await c.query(
        `SELECT s.id, s.fecha_hora, s.observaciones, s.autor_id, u.nombre AS autor, e.nombre AS estudiante,
                (SELECT a.tutor_id FROM asignacion a WHERE a.campus = s.campus AND a.matricula = s.matricula AND a.fin IS NULL) AS tutor_activo
           FROM sesion s JOIN usuario u ON u.id = s.autor_id JOIN estudiante e ON e.campus = s.campus AND e.matricula = s.matricula
          WHERE s.id = $1 AND s.campus = $2 AND s.matricula = $3 FOR UPDATE OF s`, [id(sesionId), campus, matricula])).rows[0];
      if (!x) throw new NotFoundException({ mensaje: 'Sesión inexistente' });
      const propio = s.rol === 'tutor' && x.autor_id === s.id && x.tutor_activo === s.id;
      const deAnterior = s.rol === 'coord_campus' && s.campus === campus && x.autor_id !== x.tutor_activo;
      if (!propio && !deAnterior) throw prohibido('No tienes permiso para corregir este registro.');
      const j = texto(justificacion);
      if (deAnterior && !j) throw rechazo('La justificación es obligatoria para corregir registros de tutores anteriores.');
      const nuevas = typeof observaciones === 'string' ? observaciones : '';
      if (nuevas === x.observaciones) throw rechazo('No hay cambios que guardar.');
      const motivo = deAnterior ? j : 'Corrección propia del tutor';
      await c.query('UPDATE sesion SET observaciones = $1, correccion = $2 WHERE id = $3', [nuevas, motivo, x.id]);
      await this.bitacora.registrar(c, {
        responsable: s.nombre, campus, accion: `Corrección de sesión ${x.fecha_hora.replace('T', ' ')} de ${x.estudiante}`,
        autorOriginal: x.autor, antes: x.observaciones || '(vacío)', despues: nuevas || '(vacío)', motivo,
      });
      return { mensaje: 'Corrección guardada en la bitácora con valores anteriores y nuevos.' };
    });
  }

  /** RF-ACU-02: solo el tutor activo confirma el cumplimiento, con fecha del día y evidencia breve. */
  confirmarCumplimiento(s: Sesion, campus: string, matricula: string, acuerdoId: string, evidencia: unknown) {
    return enTransaccion(async (c) => {
      if (!(await this.alcance.esTutorActivo(s, campus, matricula, c))) {
        if (!(await this.alcance.puedeVer(s, campus, matricula, c))) throw sinAcceso();
        throw prohibido('Solo el tutor activo confirma el cumplimiento.');
      }
      const a = (await c.query(
        `SELECT a.id, a.descripcion, a.fecha_limite, a.cumplido_en, e.nombre AS estudiante
           FROM acuerdo a JOIN estudiante e ON e.campus = a.campus AND e.matricula = a.matricula
          WHERE a.id = $1 AND a.campus = $2 AND a.matricula = $3 FOR UPDATE OF a`, [id(acuerdoId), campus, matricula])).rows[0];
      if (!a) throw new NotFoundException({ mensaje: 'Acuerdo inexistente' });
      if (a.cumplido_en) throw rechazo('El acuerdo ya está cumplido.');
      const ev = texto(evidencia);
      if (!ev) throw rechazo('La evidencia breve es obligatoria.');
      const T = hoy();
      await c.query('UPDATE acuerdo SET cumplido_en = $1, evidencia = $2 WHERE id = $3', [T, ev, a.id]);
      await this.bitacora.registrar(c, {
        responsable: s.nombre, campus, accion: `Cumplimiento confirmado: «${a.descripcion}» de ${a.estudiante}`,
        antes: a.fecha_limite < T ? 'Vencido' : 'Pendiente', despues: 'Cumplido ' + T, motivo: ev,
      });
      return { cumplidoEn: T, mensaje: `Cumplimiento confirmado con fecha ${T}.` };
    });
  }

  /** RF-ACU-03: el estudiante aporta información a sus propios acuerdos, sin cambiar su estado. */
  aportar(s: Sesion, campus: string, matricula: string, acuerdoId: string, txt: unknown) {
    return enTransaccion(async (c) => {
      await this.alcance.exigirVer(s, campus, matricula, c);
      if (s.rol !== 'estudiante') throw prohibido('Solo el estudiante aporta información a sus acuerdos.');
      const a = (await c.query('SELECT id, descripcion FROM acuerdo WHERE id = $1 AND campus = $2 AND matricula = $3', [id(acuerdoId), campus, matricula])).rows[0];
      if (!a) throw new NotFoundException({ mensaje: 'Acuerdo inexistente' });
      const t = texto(txt);
      if (!t) throw rechazo('Escribe tu aporte antes de enviarlo.');
      await c.query('INSERT INTO aporte(acuerdo_id, texto, registrado_en, autor_id) VALUES ($1, $2, $3, $4)', [a.id, t, hoy(), s.id]);
      await this.bitacora.registrar(c, { responsable: s.nombre, campus, accion: `Aporte del estudiante al acuerdo «${a.descripcion}»`, despues: t });
      return { mensaje: 'Aporte enviado. El estado del acuerdo no cambia; lo confirma tu tutor.' };
    });
  }
}
