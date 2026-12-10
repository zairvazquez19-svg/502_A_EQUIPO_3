import { Controller, Get, Query } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { ReportesService } from './reportes.service';

@Controller('reportes')
export class ReportesController {
  constructor(private readonly reportes: ReportesService) {}

  @Get('campus')
  campus(@UsuarioActual() s: Sesion, @Query('periodo') periodo?: string, @Query('tutor') tutor?: string) {
    return this.reportes.campus(s, periodo, tutor);
  }

  @Get('nacional')
  nacional(@UsuarioActual() s: Sesion, @Query('periodo') periodo?: string, @Query('campus') campus?: string) {
    return this.reportes.nacional(s, periodo, campus);
  }
}
