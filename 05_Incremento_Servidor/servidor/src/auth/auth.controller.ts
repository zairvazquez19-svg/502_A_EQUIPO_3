import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { ahora } from '../reloj';
import { AuthService } from './auth.service';
import { Publico } from './publico.decorator';
import { Sesion } from './sesion';
import { UsuarioActual } from './usuario-actual.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Publico()
  @Post('entrar')
  @HttpCode(200)
  entrar(@Body() b: { correo?: unknown; contrasena?: unknown }) {
    return this.auth.entrar(b?.correo, b?.contrasena);
  }

  @Get('yo')
  yo(@UsuarioActual() s: Sesion) {
    // fechaReferencia: la interfaz conectada la compara con su propia fecha de prueba (RNF-08).
    return { nombre: s.nombre, rol: s.rol, campus: s.campus, matricula: s.matricula, fechaReferencia: ahora() };
  }
}
