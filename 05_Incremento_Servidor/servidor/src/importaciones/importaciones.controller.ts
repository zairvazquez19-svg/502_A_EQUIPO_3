import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { Sesion } from '../auth/sesion';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import { ImportacionesService } from './importaciones.service';

@Controller('importaciones')
export class ImportacionesController {
  constructor(private readonly importaciones: ImportacionesService) {}

  /** Cuerpo text/csv. 200 con un identificador de un solo uso, o 422 con los errores por fila. */
  @Post(':tipo/validar')
  @HttpCode(200)
  validar(@UsuarioActual() s: Sesion, @Param('tipo') tipo: string, @Body() csv: unknown) {
    return this.importaciones.validar(s, tipo, csv);
  }

  /** Inserta todas las filas en una sola transacción, o ninguna. */
  @Post(':validacionId/confirmar')
  @HttpCode(200)
  confirmar(@UsuarioActual() s: Sesion, @Param('validacionId') id: string) {
    return this.importaciones.confirmar(s, id);
  }
}
