import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp } from '../ayudas';

describe('GET /salud', () => {
  let app: INestApplication;
  beforeAll(async () => { app = await crearApp(); });
  afterAll(async () => { await app.close(); await pool.end(); });

  it('es público y confirma la conexión con PostgreSQL', async () => {
    const r = await request(app.getHttpServer()).get('/salud');
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ bd: 'ok' });
  });
});
