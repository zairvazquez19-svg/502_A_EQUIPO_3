import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

/** Todas las respuestas de error tienen la forma {mensaje, ...detalles}. */
@Catch()
export class FiltroErrores implements ExceptionFilter {
  catch(e: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (e instanceof HttpException) {
      const r = e.getResponse();
      const cuerpo = typeof r === 'object' && r && 'mensaje' in r ? r : { mensaje: typeof r === 'string' ? r : (r as any)?.message ?? e.message };
      if (Array.isArray((cuerpo as any).mensaje)) (cuerpo as any).mensaje = (cuerpo as any).mensaje.join('; ');
      return res.status(e.getStatus()).json(cuerpo);
    }
    if (process.env.NODE_ENV !== 'test') console.error(e);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ mensaje: 'Error interno del servidor' });
  }
}
