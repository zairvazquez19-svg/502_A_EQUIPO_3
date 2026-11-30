import { SetMetadata } from '@nestjs/common';

export const ES_PUBLICO = 'esPublico';
/** Marca una ruta que no requiere token (la guardia JWT es global). */
export const Publico = () => SetMetadata(ES_PUBLICO, true);
