import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { pool } from '../../src/bd';
import { crearApp, entrar, prepararBD, registrarObservado } from '../ayudas';

describe('Alcance por perfil en lista y expediente', () => {
  let app: INestApplication;
  const get = async (correo: string, ruta: string) =>
    request(app.getHttpServer()).get(ruta).set('Authorization', 'Bearer ' + (await entrar(app, correo)));

  beforeAll(async () => { await prepararBD(); app = await crearApp(); });
  afterAll(async () => { await app.close(); await pool.end(); });

  it('GET /estudiantes sin token responde 401', async () => {
    expect((await request(app.getHttpServer()).get('/estudiantes')).status).toBe(401);
  });

  it('PS-P01 Carla ve solo su expediente', async () => {
    const lista = await get('carla.jimenez@mixteca.edu.mx', '/estudiantes');
    const suyo = await get('carla.jimenez@mixteca.edu.mx', '/estudiantes/OAX/00260101');
    const diego = await get('carla.jimenez@mixteca.edu.mx', '/estudiantes/OAX/00260103');
    expect(lista.status).toBe(200);
    expect(lista.body.map((x: any) => x.matricula)).toEqual(['00260101']);
    expect(suyo.status).toBe(200);
    expect(suyo.body.estudiante.nombre).toBe('Carla Jiménez Ríos');
    expect(diego.status).toBe(404);
    expect(diego.body).toEqual({ mensaje: 'Sin acceso' });
    registrarObservado('PS-P01', `su expediente: ${suyo.status}; el de Diego: ${diego.status} «${diego.body.mensaje}»; su lista: ${lista.body.length} expediente (${lista.body[0].matricula})`);
  });

  it('PS-P04 (consulta) la coordinación OAX no ve un estudiante de PUE', async () => {
    const r = await get('coord.oax@mixteca.edu.mx', '/estudiantes/PUE/00250201');
    const lista = await get('coord.oax@mixteca.edu.mx', '/estudiantes');
    expect(r.status).toBe(404);
    expect(r.body).toEqual({ mensaje: 'Sin acceso' });
    expect(lista.body.every((x: any) => x.campus === 'OAX')).toBe(true);
    expect(lista.body).toHaveLength(8);
    registrarObservado('PS-P04', `consulta de PUE/00250201: ${r.status} «${r.body.mensaje}»; su lista: ${lista.body.length} estudiantes, todos de OAX`);
  });

  it('PS-P06 (consulta) la coordinación nacional consulta un expediente de VER', async () => {
    const r = await get('coord.nacional@mixteca.edu.mx', '/estudiantes/VER/00250301');
    const lista = await get('coord.nacional@mixteca.edu.mx', '/estudiantes');
    expect(r.status).toBe(200);
    expect(r.body.estudiante.nombre).toBe('Iker Domínguez Paz');
    expect(lista.body).toHaveLength(13);
    registrarObservado('PS-P06', `consulta de VER/00250301: ${r.status} (${r.body.estudiante.nombre})`);
  });

  it('Lucía ve solo a sus estudiantes activos, sin los de Raúl', async () => {
    const r = await get('lucia.herrera@mixteca.edu.mx', '/estudiantes');
    expect(r.body.map((x: any) => x.matricula).sort()).toEqual(['00260102', '00260103', '00260120']);
    expect(r.body.every((x: any) => x.tutor === 'Lucía Herrera')).toBe(true);
    expect((await get('lucia.herrera@mixteca.edu.mx', '/estudiantes/OAX/00260101')).status).toBe(404);
  });

  it('la situación y la evaluación siguen las reglas del v3', async () => {
    const lista = (await get('coord.oax@mixteca.edu.mx', '/estudiantes')).body;
    const sit = (m: string) => lista.find((x: any) => x.matricula === m).situacion;
    expect(sit('00260103')).toEqual(['Evaluación incompleta']); // Diego
    expect(sit('00260102')).toEqual(['Evaluación académica aún no aplicable']); // Gabriela
    expect(sit('00260104')).toEqual(['Sin motivos de atención', 'Pendiente de programación']); // Héctor, fecha vencida
    expect(sit('00250130')).toEqual(['EGRESADO']);
    const sofia = (await get('coord.oax@mixteca.edu.mx', '/estudiantes/OAX/00260120')).body;
    expect(sofia.evaluacion.requiereAtencion).toBe(true);
    expect(sofia.evaluacion.motivos).toHaveLength(2);
  });

  it('punto de revisión 2: matrícula inexistente y expediente ajeno dan la misma respuesta', async () => {
    for (const correo of ['carla.jimenez@mixteca.edu.mx', 'raul.mendoza@mixteca.edu.mx', 'coord.pue@mixteca.edu.mx']) {
      const inexistente = await get(correo, '/estudiantes/OAX/00269999');
      const ajeno = await get(correo, '/estudiantes/OAX/00260103');
      expect(inexistente.status).toBe(404);
      expect(ajeno.status).toBe(inexistente.status);
      expect(ajeno.body).toEqual(inexistente.body);
    }
  });
});
