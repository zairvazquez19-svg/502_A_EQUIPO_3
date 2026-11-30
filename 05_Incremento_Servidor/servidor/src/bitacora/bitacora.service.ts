import { Injectable } from '@nestjs/common';
import { PoolClient } from 'pg';
import { ahora } from '../reloj';

export type EntradaBitacora = {
  responsable: string;
  campus: string | null;
  accion: string;
  antes?: string;
  despues?: string;
  motivo?: string;
  autorOriginal?: string;
};

/** Bitácora de solo inserción (RNF-03). */
@Injectable()
export class BitacoraService {
  /** Siempre con el cliente de la transacción en curso: si se revierte, el registro también desaparece. */
  async registrar(c: PoolClient, e: EntradaBitacora): Promise<void> {
    await c.query(
      `INSERT INTO bitacora(fecha_hora, responsable, campus, accion, autor_original, antes, despues, motivo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [ahora(), e.responsable, e.campus, e.accion, e.autorOriginal ?? '', e.antes ?? '', e.despues ?? '', e.motivo ?? ''],
    );
  }
}
