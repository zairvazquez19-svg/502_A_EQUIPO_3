import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

const CUENTAS: [string, string, string | null][] = [
  ['carla.jimenez@mixteca.edu.mx', 'estudiante', 'OAX'],
  ['lucia.herrera@mixteca.edu.mx', 'tutor', 'OAX'],
  ['raul.mendoza@mixteca.edu.mx', 'tutor', 'OAX'],
  ['marina.solis@mixteca.edu.mx', 'tutor', 'PUE'],
  ['coord.oax@mixteca.edu.mx', 'coord_campus', 'OAX'],
  ['coord.pue@mixteca.edu.mx', 'coord_campus', 'PUE'],
  ['coord.nacional@mixteca.edu.mx', 'coord_nacional', null],
];

describe('Autenticación por perfil', () => {
  let app: INestApplication;
  beforeAll(async () => { await prepararBD(); app = await crearApp(); });
  afterAll(async () => { await app.close(); await pool.end(); });

  it('PS-A01 las 7 cuentas de prueba entran con su rol y alcance', async () => {
    const obs: string[] = [];
    for (const [correo, rol, campus] of CUENTAS) {
      const r = await request(app.getHttpServer()).post('/auth/entrar').send({ correo, contrasena: 'Prueba2026!' });
      expect(r.status).toBe(200);
      expect(typeof r.body.token).toBe('string');
      expect(r.body.usuario).toMatchObject({ rol, campus });
      const yo = await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + r.body.token);
      expect(yo.body).toMatchObject({ rol, campus });
      obs.push(`${correo.split('@')[0]} ${r.status} ${rol}${campus ? ' ' + campus : ''}`);
    }
    expect(r0(await request(app.getHttpServer()).post('/auth/entrar').send({ correo: CUENTAS[0][0], contrasena: 'Prueba2026!' })).usuario.matricula).toBe('00260101');
    registrarObservado('PS-A01', `7 de 7 cuentas con 200 y token: ${obs.join('; ')}; Carla con matrícula 00260101`);
  });

  it('PS-A02 contraseña incorrecta y correo inexistente dan el mismo 401', async () => {
    const a = await request(app.getHttpServer()).post('/auth/entrar').send({ correo: 'coord.oax@mixteca.edu.mx', contrasena: 'otra' });
    const b = await request(app.getHttpServer()).post('/auth/entrar').send({ correo: 'nadie@mixteca.edu.mx', contrasena: 'Prueba2026!' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body).toEqual({ mensaje: 'Correo o contraseña incorrectos' });
    expect(b.body).toEqual(a.body);
    registrarObservado('PS-A02', `contraseña incorrecta: ${a.status} «${a.body.mensaje}»; correo inexistente: ${b.status} «${b.body.mensaje}» (cuerpos idénticos)`);
  });

  it('PS-A03 sin token, token alterado y token vencido dan 401', async () => {
    const t = await entrar(app, 'coord.oax@mixteca.edu.mx');
    const [h, p, s] = t.split('.');
    const i = Math.floor(s.length / 2);
    const alterado = [h, p, s.slice(0, i) + (s[i] === 'A' ? 'B' : 'A') + s.slice(i + 1)].join('.');
    const { rows } = await pool.query("SELECT id FROM usuario WHERE correo='coord.oax@mixteca.edu.mx'");
    const vencido = new JwtService({ secret: process.env.JWT_SECRETO }).sign({ sub: rows[0].id }, { expiresIn: -1 });
    const sin = await request(app.getHttpServer()).get('/auth/yo');
    const alt = await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + alterado);
    const ven = await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + vencido);
    const ok = await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + t);
    expect([sin.status, alt.status, ven.status]).toEqual([401, 401, 401]);
    expect(ok.status).toBe(200);
    registrarObservado('PS-A03', `sin token: ${sin.status}; token alterado: ${alt.status}; token vencido: ${ven.status} (token válido: ${ok.status})`);
  });

  it('PS-A04 las contraseñas se guardan con hash de bcrypt', async () => {
    const { rows } = await pool.query('SELECT hash FROM usuario');
    expect(rows.length).toBeGreaterThanOrEqual(7);
    expect(rows.every((r) => r.hash.startsWith('$2'))).toBe(true);
    expect(rows.some((r) => r.hash === 'Prueba2026!')).toBe(false);
    registrarObservado('PS-A04', `${rows.length} de ${rows.length} usuarios con hash ${rows[0].hash.slice(0, 7)}… (bcrypt, costo 10); ninguno en texto plano`);
  });

  it('punto de revisión 1: el token de un usuario eliminado da 401', async () => {
    const t = await entrar(app, 'coord.pue@mixteca.edu.mx');
    expect((await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + t)).status).toBe(200);
    await pool.query("DELETE FROM usuario WHERE correo='coord.pue@mixteca.edu.mx'");
    expect((await request(app.getHttpServer()).get('/auth/yo').set('Authorization', 'Bearer ' + t)).status).toBe(401);
  });
});

const r0 = (r: request.Response) => r.body;
