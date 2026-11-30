import { Body, Controller, Param, Post, Put } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { NuevaSesion, SeguimientoService } from './seguimiento.service';

@Controller('estudiantes/:campus/:matricula')
export class SeguimientoController {
  constructor(private readonly seguimiento: SeguimientoService) {}

  @Post('sesiones')
  sesion(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Body() b: NuevaSesion) {
    return this.seguimiento.registrarSesion(s, campus, matricula, b ?? {});
  }

  @Post('acuerdos')
  acuerdo(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Body() b: { descripcion?: unknown; fechaLimite?: unknown }) {
    return this.seguimiento.registrarAcuerdo(s, campus, matricula, b?.descripcion, b?.fechaLimite);
  }

  @Put('seguimiento')
  fecha(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Body() b: { fecha?: unknown }) {
    return this.seguimiento.fijarSeguimiento(s, campus, matricula, b?.fecha);
  }
}
