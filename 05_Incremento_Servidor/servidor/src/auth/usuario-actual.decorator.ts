import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Sesion } from './sesion';

export const UsuarioActual = createParamDecorator((_: unknown, ctx: ExecutionContext): Sesion => ctx.switchToHttp().getRequest().usuario);
