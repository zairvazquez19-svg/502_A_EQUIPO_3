import { Global, Module } from '@nestjs/common';
import { BitacoraService } from '../bitacora/bitacora.service';
import { AlcanceService } from './alcance.service';

/** Servicios compartidos por todos los módulos. */
@Global()
@Module({
  providers: [AlcanceService, BitacoraService],
  exports: [AlcanceService, BitacoraService],
})
export class ComunModule {}
