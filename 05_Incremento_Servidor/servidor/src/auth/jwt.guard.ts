import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { pool } from '../bd';
import { ES_PUBLICO } from './publico.decorator';

/** Guardia global: toda ruta exige un token válido salvo las marcadas con @Publico(). */
@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [ctx.getHandler(), ctx.getClass()])) return true;
    const req = ctx.switchToHttp().getRequest();
    const [tipo, token] = String(req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Se requiere iniciar sesión');
    let sub: number;
    try {
      sub = (await this.jwt.verifyAsync<{ sub: number }>(token)).sub;
    } catch {
      throw new UnauthorizedException('Sesión inválida o vencida');
    }
    // Se relee al usuario: si se eliminó o cambió de rol, el token ya no da acceso con los datos viejos.
    const { rows } = await pool.query('SELECT id, rol, campus, matricula, nombre FROM usuario WHERE id = $1', [sub]);
    if (!rows.length) throw new UnauthorizedException('Sesión inválida o vencida');
    req.usuario = rows[0];
    return true;
  }
}
