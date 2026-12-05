import request from 'supertest';
import app from '../app.js';

describe('Coches API', () => {
  let clienteToken: string;
  let otroClienteToken: string;
  let cocheId: number;

  const datosCoche = {
    matricula: `TEST${Date.now()}`,
    modelo: 'Ibiza',
    marca: 'Seat',
    numeroBastidor: `BASTIDOR${Date.now()}`,
  };

  beforeAll(async () => {
    const cliente = await request(app)
      .post('/api/auth/register')
      .send({
        email: `cliente${Date.now()}@example.com`,
        name: 'Cliente',
        apellido1: 'Prueba',
        telefono: '600123456',
        password: 'password123',
      });

    const otroCliente = await request(app)
      .post('/api/auth/register')
      .send({
        email: `otro${Date.now()}@example.com`,
        name: 'Otro',
        apellido1: 'Prueba',
        telefono: '600123456',
        password: 'password123',
      });

    clienteToken = cliente.body.token;
    otroClienteToken = otroCliente.body.token;
  });

  it('debe impedir crear un coche sin autenticación', async () => {
    const res = await request(app)
      .post('/api/coches')
      .send(datosCoche);

    expect(res.status).toBe(401);
  });

  it('debe crear un coche asociado al usuario autenticado', async () => {
    const res = await request(app)
      .post('/api/coches')
      .set('Authorization', `Bearer ${clienteToken}`)
      .send(datosCoche);

    expect(res.status).toBe(201);
    expect(res.body.matricula).toBe(datosCoche.matricula);
    expect(res.body.userId).toBeDefined();

    cocheId = res.body.id;
  });

  it('debe listar solo los coches propios', async () => {
    const res = await request(app)
      .get('/api/coches')
      .set('Authorization', `Bearer ${otroClienteToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('debe obtener el coche propio', async () => {
    const res = await request(app)
      .get(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${clienteToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(cocheId);
  });

  it('debe impedir consultar el coche de otro usuario', async () => {
    const res = await request(app)
      .get(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${otroClienteToken}`);

    expect(res.status).toBe(403);
  });

  it('debe impedir actualizar el coche de otro usuario', async () => {
    const res = await request(app)
      .patch(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${otroClienteToken}`)
      .send({ modelo: 'Modelo ajeno' });

    expect(res.status).toBe(403);
  });

  it('debe actualizar el coche propio', async () => {
    const res = await request(app)
      .patch(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${clienteToken}`)
      .send({ modelo: 'Ibiza Actualizado' });

    expect(res.status).toBe(200);
    expect(res.body.modelo).toBe('Ibiza Actualizado');
  });

  it('debe rechazar una matrícula duplicada', async () => {
    const res = await request(app)
      .post('/api/coches')
      .set('Authorization', `Bearer ${clienteToken}`)
      .send({
        ...datosCoche,
        matricula: `DUP${Date.now()}`,
        numeroBastidor: datosCoche.numeroBastidor,
      });

    expect(res.status).toBe(409);
  });

  it('debe impedir borrar el coche de otro usuario', async () => {
    const res = await request(app)
      .delete(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${otroClienteToken}`);

    expect(res.status).toBe(403);
  });

  it('debe borrar el coche propio', async () => {
    const res = await request(app)
      .delete(`/api/coches/${cocheId}`)
      .set('Authorization', `Bearer ${clienteToken}`);

    expect(res.status).toBe(204);
  });
});
