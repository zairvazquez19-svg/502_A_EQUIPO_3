import { Module } from '@nestjs/common';
import { ComunModule } from './alcance/comun.module';
import { AuthModule } from './auth/auth.module';
import { EstudiantesController } from './estudiantes/estudiantes.controller';
import { EstudiantesService } from './estudiantes/estudiantes.service';

@Module({
  imports: [ComunModule, AuthModule],
  controllers: [EstudiantesController],
  providers: [EstudiantesService],
})
export class AppModule {}
