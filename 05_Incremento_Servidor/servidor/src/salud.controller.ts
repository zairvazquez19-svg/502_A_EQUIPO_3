import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Publico } from './auth/publico.decorator';
import { pool } from './bd';

@Controller('salud')
export class SaludController {
  @Publico()
  @Get()
  async salud() {
    try {
      await pool.query('SELECT 1');
      return { bd: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ mensaje: 'Sin conexión con la base de datos', bd: 'sin conexión' });
    }
  }
}
