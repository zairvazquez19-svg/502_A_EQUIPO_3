import { Module } from '@nestjs/common';
import { ComunModule } from './alcance/comun.module';
import { AsignacionesController, TutoresController } from './asignaciones/asignaciones.controller';
import { AsignacionesService } from './asignaciones/asignaciones.service';
import { AuthModule } from './auth/auth.module';
import { EstudiantesController } from './estudiantes/estudiantes.controller';
import { EstudiantesService } from './estudiantes/estudiantes.service';
import { ImportacionesController } from './importaciones/importaciones.controller';
import { ImportacionesService } from './importaciones/importaciones.service';
import { SeguimientoController } from './seguimiento/seguimiento.controller';
import { SeguimientoService } from './seguimiento/seguimiento.service';
import { SaludController } from './salud.controller';
import { BitacoraController } from './bitacora/bitacora.controller';
import { RegistrosController } from './registros/registros.controller';
import { RegistrosService } from './registros/registros.service';
import { ReportesController } from './reportes/reportes.controller';
import { ReportesService } from './reportes/reportes.service';

@Module({
  imports: [ComunModule, AuthModule],
  controllers: [EstudiantesController, ImportacionesController, AsignacionesController, TutoresController, SeguimientoController, SaludController,
    RegistrosController, BitacoraController, ReportesController],
  providers: [EstudiantesService, ImportacionesService, AsignacionesService, SeguimientoService, RegistrosService, ReportesService],
})
export class AppModule {}
