import request from 'supertest';
import app from '../app.js';

describe('Talleres API', () => {
  let tallerToken: string;
  let clienteToken: string;

  const datosTaller = {
    cif: `B${Date.now()}`,
    nombreTaller: 'Taller de Prueba',
    tipoTaller: 'Mecánica general',
    direccionTaller: 'Calle Prueba 10',
    horarioTaller: 'Lunes a viernes',
  };

  beforeAll(async () => {
    const taller = await request(app)
      .post('/api/auth/register')
      .send({
        email: `taller${Date.now()}@example.com`,
        name: 'Taller',
        apellido1: 'Prueba',
        telefono: '600123456',
        password: 'password123',
        role: 'TALLER',
      });

    const cliente = await request(app)
      .post('/api/auth/register')
      .send({
        email: `cliente${Date.now()}@example.com`,
        name: 'Cliente',
        apellido1: 'Prueba',
        telefono: '600123456',
        password: 'password123',
      });

    tallerToken = taller.body.token;
    clienteToken = cliente.body.token;
  });

  it('debe impedir crear un taller sin autenticación', async () => {
    const res = await request(app)
      .post('/api/talleres')
      .send(datosTaller);

    expect(res.status).toBe(401);
  });

  it('debe impedir que un cliente cree un taller', async () => {
    const res = await request(app)
      .post('/api/talleres')
      .set('Authorization', `Bearer ${clienteToken}`)
      .send(datosTaller);

    expect(res.status).toBe(403);
  });

  it('debe crear el taller del usuario autenticado', async () => {
    const res = await request(app)
      .post('/api/talleres')
      .set('Authorization', `Bearer ${tallerToken}`)
      .send(datosTaller);

    expect(res.status).toBe(201);
    expect(res.body.nombreTaller).toBe(datosTaller.nombreTaller);
    expect(res.body.userId).toBeDefined();
  });

  it('debe obtener el taller propio', async () => {
    const res = await request(app)
      .get('/api/talleres/me')
      .set('Authorization', `Bearer ${tallerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.cif).toBe(datosTaller.cif);
  });

  it('debe impedir crear un segundo taller para el mismo usuario', async () => {
    const res = await request(app)
      .post('/api/talleres')
      .set('Authorization', `Bearer ${tallerToken}`)
      .send({
        ...datosTaller,
        cif: `C${Date.now()}`,
      });

    expect(res.status).toBe(409);
  });

  it('debe actualizar el taller propio', async () => {
    const res = await request(app)
      .patch('/api/talleres/me')
      .set('Authorization', `Bearer ${tallerToken}`)
      .send({ nombreTaller: 'Taller Actualizado' });

    expect(res.status).toBe(200);
    expect(res.body.nombreTaller).toBe('Taller Actualizado');
  });

  it('debe impedir que un cliente consulte un taller', async () => {
    const res = await request(app)
      .get('/api/talleres/me')
      .set('Authorization', `Bearer ${clienteToken}`);

    expect(res.status).toBe(403);
  });

  it('debe borrar el taller propio', async () => {
    const res = await request(app)
      .delete('/api/talleres/me')
      .set('Authorization', `Bearer ${tallerToken}`);

    expect(res.status).toBe(204);
  });

  it('debe impedir listar talleres sin autenticación', async () => {
    const res = await request(app).get('/api/talleres');
    expect(res.status).toBe(401);
  });

  it('debe listar los talleres a un cliente', async () => {
    const res = await request(app)
      .get('/api/talleres')
      .set('Authorization', `Bearer ${clienteToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

});


