import { Controller, Get, Param } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { EstudiantesService } from './estudiantes.service';

@Controller('estudiantes')
export class EstudiantesController {
  constructor(private readonly estudiantes: EstudiantesService) {}

  @Get()
  lista(@UsuarioActual() s: Sesion) {
    return this.estudiantes.lista(s);
  }

  @Get(':campus/:matricula')
  expediente(@UsuarioActual() s: Sesion, @Param('campus') campus: string, @Param('matricula') matricula: string) {
    return this.estudiantes.expediente(s, campus, matricula);
  }
}
