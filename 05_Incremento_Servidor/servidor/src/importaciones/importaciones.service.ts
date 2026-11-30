import { ConflictException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { enTransaccion, pool } from '../bd';
import { Sesion } from '../auth/sesion';
import { BitacoraService } from '../bitacora/bitacora.service';
import { FilaAntecedente, FilaEstudiante, validarAntecedentes, validarEstudiantes } from '../dominio/importacion';

export type Tipo = 'estudiantes' | 'antecedentes';
const TIPOS: Tipo[] = ['estudiantes', 'antecedentes'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NO_ENCONTRADA = () => new NotFoundException({ mensaje: 'Validación inexistente' });

@Injectable()
export class ImportacionesService {
  constructor(private readonly bitacora: BitacoraService) {}

  private exigirCoordinacion(s: Sesion) {
    if (s.rol !== 'coord_campus' || !s.campus) throw new ForbiddenException({ mensaje: 'Solo la coordinación de campus importa archivos de su sede.' });
  }

  private async total(c: PoolClient | typeof pool, tipo: Tipo, campus: string): Promise<number> {
    const tabla = tipo === 'estudiantes' ? 'estudiante' : 'antecedente';
    return (await c.query(`SELECT count(*)::int n FROM ${tabla} WHERE campus = $1`, [campus])).rows[0].n;
  }

  async validar(s: Sesion, tipo: string, texto: unknown) {
    this.exigirCoordinacion(s);
    if (!TIPOS.includes(tipo as Tipo)) throw new NotFoundException({ mensaje: 'Tipo de importación desconocido' });
    const t = tipo as Tipo, campus = s.campus!;
    const csv = typeof texto === 'string' ? texto : '';
    let r: { errores: { fila: number; campo: string; motivo: string }[]; filas: unknown[] };
    if (t === 'estudiantes') {
      const { rows } = await pool.query(`SELECT campus || '|' || matricula AS k FROM estudiante`);
      r = validarEstudiantes(csv, campus, new Set(rows.map((x) => x.k)));
    } else {
      const { rows } = await pool.query(
        `SELECT e.campus || '|' || e.matricula AS k, array_remove(array_agg(a.periodo), NULL) AS periodos
           FROM estudiante e LEFT JOIN antecedente a ON a.campus = e.campus AND a.matricula = e.matricula
          GROUP BY e.campus, e.matricula`,
      );
      r = validarAntecedentes(csv, campus, new Map(rows.map((x) => [x.k, new Set<string>(x.periodos)])));
    }
    const totalActual = await this.total(pool, t, campus);
    if (r.errores.length) {
      throw new UnprocessableEntityException({
        mensaje: `Archivo rechazado con ${r.errores.length} errores. No se incorporó ninguna fila.`,
        errores: r.errores, totalAntes: totalActual, totalDespues: await this.total(pool, t, campus),
      });
    }
    const { rows } = await pool.query(
      'INSERT INTO validacion(campus, tipo, filas, creada_por) VALUES ($1, $2, $3, $4) RETURNING id',
      [campus, t, JSON.stringify(r.filas), s.id],
    );
    return { validacionId: rows[0].id, filas: r.filas.length, totalActual };
  }

  async confirmar(s: Sesion, id: string) {
    this.exigirCoordinacion(s);
    if (!UUID.test(id)) throw NO_ENCONTRADA();
    let actual = '';
    try {
      return await enTransaccion(async (c) => {
        // FOR UPDATE: una segunda confirmación simultánea espera aquí y luego ve usada_en.
        const { rows } = await c.query('SELECT * FROM validacion WHERE id = $1 FOR UPDATE', [id]);
        const v = rows[0];
        if (!v || v.campus !== s.campus) throw NO_ENCONTRADA();
        if (v.usada_en) throw new ConflictException({ mensaje: 'Esta validación ya se usó para importar. No se importó nada nuevo.' });
        const tipo = v.tipo as Tipo;
        const totalAntes = await this.total(c, tipo, v.campus);
        const falla = process.env.NODE_ENV === 'test' ? Number(process.env.FALLA_IMPORTACION_TRAS_FILAS ?? 0) : 0;
        let n = 0;
        for (const f of v.filas as (FilaEstudiante | FilaAntecedente)[]) {
          if (tipo === 'estudiantes') {
            const e = f as FilaEstudiante;
            actual = `El estudiante ${e.matricula}`;
            await c.query(
              'INSERT INTO estudiante(campus, matricula, nombre, correo, programa, periodo_ingreso, estado) VALUES ($1, $2, $3, $4, $5, $6, $7)',
              [e.campus, e.matricula, e.nombre, e.correo, e.programa, e.periodoIngreso, e.estado],
            );
          } else {
            const a = f as FilaAntecedente;
            actual = `El antecedente ${a.periodo} del estudiante ${a.matricula}`;
            await c.query(
              'INSERT INTO antecedente(campus, matricula, periodo, promedio, cursadas, reprobadas) VALUES ($1, $2, $3, $4, $5, $6)',
              [a.campus, a.matricula, a.periodo, a.promedio, a.cursadas, a.reprobadas],
            );
          }
          n++;
          if (falla && n === falla) throw new Error('Falla simulada a mitad de la importación');
        }
        await this.bitacora.registrar(c, {
          responsable: s.nombre, campus: v.campus,
          accion: `Importación de ${n} ${tipo} (una sola transacción)`,
        });
        await c.query('UPDATE validacion SET usada_en = now() WHERE id = $1', [id]);
        return { importadas: n, totalAntes, totalDespues: totalAntes + n };
      });
    } catch (e: any) {
      if (e instanceof HttpException) throw e;
      if (e?.code === '23505') throw new ConflictException({ mensaje: `${actual} ya existe (se registró después de validar). No se importó ninguna fila.` });
      if (process.env.NODE_ENV !== 'test') console.error(e);
      throw new InternalServerErrorException({ mensaje: 'La importación falló y se revirtió por completo. No se importó ninguna fila.' });
    }
  }
}
