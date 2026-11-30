import { ForbiddenException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { enTransaccion } from '../bd';
import { AlcanceService } from '../alcance/alcance.service';
import { Sesion } from '../auth/sesion';
import { BitacoraService } from '../bitacora/bitacora.service';
import { ahora, hoy } from '../reloj';

const rechazo = (mensaje: string) => new UnprocessableEntityException({ mensaje });
const RESULTADOS = ['programada', 'asistió', 'no asistió', 'cancelada por el tutor', 'cancelada por el estudiante'];
const MODALIDADES = ['Presencial', 'Virtual'];
const FECHA = /^\d{4}-\d{2}-\d{2}$/, HORA = /^\d{2}:\d{2}$/;
const texto = (v: unknown) => (typeof v === 'string' ? v : '');

export type NuevaSesion = {
  fecha?: unknown; hora?: unknown; resultado?: unknown; modalidad?: unknown; tema?: unknown; observaciones?: unknown;
  avisoFecha?: unknown; avisoHora?: unknown;
};

/** Reglas y mensajes de doSes, doAcu y doF del v3: solo el tutor activo escribe el seguimiento. */
@Injectable()
export class SeguimientoService {
  constructor(private readonly alcance: AlcanceService, private readonly bitacora: BitacoraService) {}

  /** Ejecuta fn en una transacción si la sesión es el tutor activo; si no, 403 con el mensaje del v3. */
  private async comoTutorActivo<T>(s: Sesion, campus: string, matricula: string, mensaje: string, fn: (c: PoolClient, nombre: string) => Promise<T>) {
    return enTransaccion(async (c) => {
      if (!(await this.alcance.esTutorActivo(s, campus, matricula, c))) throw new ForbiddenException({ mensaje });
      const { rows } = await c.query('SELECT nombre FROM estudiante WHERE campus = $1 AND matricula = $2 FOR UPDATE', [campus, matricula]);
      return fn(c, rows[0].nombre);
    });
  }

  registrarSesion(s: Sesion, campus: string, matricula: string, x: NuevaSesion) {
    return this.comoTutorActivo(s, campus, matricula, 'Solo el tutor activo registra sesiones.', async (c, nombre) => {
      const f = texto(x.fecha), h = texto(x.hora), r = texto(x.resultado), obs = texto(x.observaciones);
      if (!FECHA.test(f) || !HORA.test(h)) throw rechazo('Fecha y hora son obligatorias.');
      if (!RESULTADOS.includes(r)) throw rechazo('Resultado fuera del catálogo: ' + RESULTADOS.join(', ') + '.');
      if (!MODALIDADES.includes(texto(x.modalidad))) throw rechazo('Modalidad fuera del catálogo: Presencial o Virtual.');
      const d = `${f}T${h}`, NOW = ahora();
      if ((r === 'asistió' || r === 'no asistió') && d > NOW) throw rechazo('No se registra asistencia de una sesión futura. Usa «programada».');
      if (r === 'programada' && d <= NOW) throw rechazo('Una sesión pasada no puede quedar como programada; registra «asistió» o «no asistió».');
      let aviso: string | null = null;
      if (r.startsWith('cancelada')) {
        const af = texto(x.avisoFecha), ah = texto(x.avisoHora);
        if (!FECHA.test(af) || !HORA.test(ah)) throw rechazo('La cancelación requiere fecha y hora del aviso.');
        if (!obs.trim()) throw rechazo('Indica el motivo de la cancelación en observaciones.');
        aviso = `${af}T${ah}`;
        if (r.endsWith('estudiante') && aviso >= d) throw rechazo('Aviso posterior al inicio: la cancelación se rechaza. Registra la sesión como «no asistió».');
      }
      const { rows } = await c.query(
        `INSERT INTO sesion(campus, matricula, fecha_hora, resultado, modalidad, tema, observaciones, autor_id, aviso)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [campus, matricula, d, r, x.modalidad, texto(x.tema), obs, s.id, aviso],
      );
      await this.bitacora.registrar(c, { responsable: s.nombre, campus, accion: `Sesión «${r}» de ${nombre} (${d.replace('T', ' ')})` });
      return { id: rows[0].id, mensaje: 'Sesión guardada.' };
    });
  }

  registrarAcuerdo(s: Sesion, campus: string, matricula: string, descripcion: unknown, fechaLimite: unknown) {
    return this.comoTutorActivo(s, campus, matricula, 'Solo el tutor activo registra acuerdos.', async (c, nombre) => {
      const x = texto(descripcion).trim(), lim = texto(fechaLimite);
      if (!x || !FECHA.test(lim)) throw rechazo('El acuerdo necesita descripción y fecha límite.');
      const T = hoy();
      // P-03, opción B: la fecha límite de un acuerdo nuevo es hoy o posterior.
      if (lim < T) throw rechazo(`La fecha límite debe ser hoy (${T}) o posterior. Los acuerdos ya registrados que vencieron se conservan en el historial.`);
      const { rows } = await c.query(
        'INSERT INTO acuerdo(campus, matricula, descripcion, fecha_limite, registrado_en, autor_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
        [campus, matricula, x, lim, T, s.id],
      );
      await this.bitacora.registrar(c, { responsable: s.nombre, campus, accion: `Acuerdo registrado para ${nombre}: «${x}» (límite ${lim})` });
      return { id: rows[0].id, mensaje: 'Acuerdo registrado.' };
    });
  }

  fijarSeguimiento(s: Sesion, campus: string, matricula: string, fecha: unknown) {
    return this.comoTutorActivo(s, campus, matricula, 'Solo el tutor activo fija la fecha de seguimiento.', async (c, nombre) => {
      const f = texto(fecha) || null;
      if (f && !FECHA.test(f)) throw rechazo('La fecha de seguimiento debe tener el formato AAAA-MM-DD.');
      const antes = (await c.query('SELECT fecha_seguimiento f FROM estudiante WHERE campus = $1 AND matricula = $2', [campus, matricula])).rows[0].f;
      await c.query('UPDATE estudiante SET fecha_seguimiento = $1 WHERE campus = $2 AND matricula = $3', [f, campus, matricula]);
      await this.bitacora.registrar(c, { responsable: s.nombre, campus, accion: `Fecha de seguimiento de ${nombre}`, antes: antes ?? 'sin fecha', despues: f ?? 'sin fecha' });
      return { fechaSeguimiento: f, mensaje: 'Fecha de seguimiento guardada.' };
    });
  }
}
