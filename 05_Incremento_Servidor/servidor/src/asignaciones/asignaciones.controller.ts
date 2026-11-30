import { Body, Controller, ForbiddenException, Get, HttpCode, Param, Post } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { pool } from '../bd';
import { AsignacionesService } from './asignaciones.service';

/** Tutores disponibles para asignar: los de la sede de la coordinación (toda la red para la nacional). */
@Controller('tutores')
export class TutoresController {
  @Get()
  async lista(@UsuarioActual() s: Sesion) {
    if (s.rol !== 'coord_campus' && s.rol !== 'coord_nacional') throw new ForbiddenException({ mensaje: 'Solo la coordinación consulta la lista de tutores.' });
    const { rows } = await pool.query(
      "SELECT id, nombre, campus FROM usuario WHERE rol = 'tutor' AND ($1::text IS NULL OR campus = $1) ORDER BY campus, nombre",
      [s.rol === 'coord_campus' ? s.campus : null],
    );
    return rows;
  }
}

@Controller('estudiantes/:campus/:matricula/asignacion')
export class AsignacionesController {
  constructor(private readonly asignaciones: AsignacionesService) {}

  @Post()
  @HttpCode(200)
  asignar(
    @UsuarioActual() s: Sesion,
    @Param('campus') campus: string,
    @Param('matricula') matricula: string,
    @Body() b: { tutorId?: unknown; motivo?: unknown },
  ) {
    return this.asignaciones.asignar(s, campus, matricula, b?.tutorId, b?.motivo);
  }
}
