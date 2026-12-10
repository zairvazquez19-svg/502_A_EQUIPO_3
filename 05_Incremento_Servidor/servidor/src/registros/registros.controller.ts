import { Body, Controller, HttpCode, Param, Post, Put } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { RegistrosService } from './registros.service';

@Controller('estudiantes/:campus/:matricula')
export class RegistrosController {
  constructor(private readonly registros: RegistrosService) {}

  @Put('sesiones/:id/observaciones')
  corregir(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Param('id') id: string,
    @Body() b: { observaciones?: unknown; justificacion?: unknown }) {
    return this.registros.corregirSesion(s, campus, matricula, id, b?.observaciones, b?.justificacion);
  }

  @Post('acuerdos/:id/cumplimiento')
  @HttpCode(200)
  cumplir(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Param('id') id: string, @Body() b: { evidencia?: unknown }) {
    return this.registros.confirmarCumplimiento(s, campus, matricula, id, b?.evidencia);
  }

  @Post('acuerdos/:id/aportes')
  aportar(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string, @Param('id') id: string, @Body() b: { texto?: unknown }) {
    return this.registros.aportar(s, campus, matricula, id, b?.texto);
  }
}
