import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { AsignacionesService } from './asignaciones.service';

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
