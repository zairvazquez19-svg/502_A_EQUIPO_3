import { Global, Module } from '@nestjs/common';
import { AlcanceService } from './alcance.service';

/** Servicios compartidos por todos los módulos. */
@Global()
@Module({
  providers: [AlcanceService],
  exports: [AlcanceService],
})
export class ComunModule {}
