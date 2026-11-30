import { Module } from '@nestjs/common';
import { ComunModule } from './alcance/comun.module';
import { AsignacionesController } from './asignaciones/asignaciones.controller';
import { AsignacionesService } from './asignaciones/asignaciones.service';
import { AuthModule } from './auth/auth.module';
import { EstudiantesController } from './estudiantes/estudiantes.controller';
import { EstudiantesService } from './estudiantes/estudiantes.service';
import { ImportacionesController } from './importaciones/importaciones.controller';
import { ImportacionesService } from './importaciones/importaciones.service';

@Module({
  imports: [ComunModule, AuthModule],
  controllers: [EstudiantesController, ImportacionesController, AsignacionesController],
  providers: [EstudiantesService, ImportacionesService, AsignacionesService],
})
export class AppModule {}
