import { Controller, ForbiddenException, Get } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { pool } from '../bd';

/** Consulta de la bitácora (SRS §7): la coordinación de campus ve su sede y la red; la nacional, todo. */
@Controller('bitacora')
export class BitacoraController {
  @Get()
  async lista(@UsuarioActual() s: Sesion) {
    if (s.rol !== 'coord_campus' && s.rol !== 'coord_nacional') throw new ForbiddenException({ mensaje: 'Solo la coordinación consulta la bitácora.' });
    const { rows } = await pool.query(
      `SELECT fecha_hora AS "fechaHora", responsable, campus, accion, autor_original AS "autorOriginal", antes, despues, motivo
         FROM bitacora WHERE $1::text IS NULL OR campus = $1 OR campus IS NULL ORDER BY id DESC`,
      [s.rol === 'coord_campus' ? s.campus : null],
    );
    return rows;
  }
}
