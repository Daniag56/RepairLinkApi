import request from 'supertest';
import app from '../app.js';

describe('Users Endpoints', () => {
  let authToken: string;
  let userId: number;
  let tallerToken: string;
  let otroId: number;

  const testUser = {
    email: `testuser${Date.now()}@example.com`,
    name: 'Test User',
    apellido1: 'Prueba',
    telefono: '600123456',
    password: 'password123',
  };

  beforeAll(async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    authToken = res.body.token;
    userId = res.body.user.id;

    const tallerRes = await request(app)
      .post('/api/auth/register')
      .send({
        ...testUser,
        email: `testtaller${Date.now()}@example.com`,
        role: 'TALLER',
      });

    tallerToken = tallerRes.body.token;
    otroId = tallerRes.body.user.id;
  });

  describe('GET /api/users', () => {
    it('debe listar usuarios si es un taller', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${tallerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('debe dar 403 si es un cliente', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);
    });

    it('debe fallar sin autenticación', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });

    it('debe fallar con token inválido', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', 'Bearer invalid_token');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/users/me', () => {
    it('debe obtener perfil del usuario autenticado', async () => {
      const res = await request(app)
        .get('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe(testUser.email);
      expect(res.body.name).toBe(testUser.name);
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('debe fallar sin autenticación', async () => {
      const res = await request(app).get('/api/users/me');
      expect(res.status).toBe(401);
    });
  });

  describe('PATCH /api/users/me', () => {
    it('debe actualizar perfil propio', async () => {
      const res = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
    });

    it('debe fallar sin autenticación', async () => {
      const res = await request(app)
        .patch('/api/users/me')
        .send({ name: 'Updated Name' });

      expect(res.status).toBe(401);
    });

    it('debe fallar con email inválido', async () => {
      const res = await request(app)
        .patch('/api/users/me')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ email: 'invalid-email' });

      expect(res.status).toBe(400);
    });
  });

  describe('PATCH /api/users/me/password', () => {
    it('debe cambiar contraseña correctamente', async () => {
      const res = await request(app)
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: 'password123',
          newPassword: 'newpassword456',
        });

      expect(res.status).toBe(200);

      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'newpassword456',
        });

      expect(loginRes.status).toBe(200);
    });

    it('debe fallar con contraseña actual incorrecta', async () => {
      const res = await request(app)
        .patch('/api/users/me/password')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          currentPassword: 'wrongpassword',
          newPassword: 'newpassword789',
        });

      expect(res.status).toBe(400);
    });

    it('debe fallar sin autenticación', async () => {
      const res = await request(app)
        .patch('/api/users/me/password')
        .send({
          currentPassword: 'password123',
          newPassword: 'newpassword456',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/users/:id', () => {
    it('debe obtener usuario por ID', async () => {
      const res = await request(app)
        .get(`/api/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(userId);
    });

    it('debe fallar con ID inexistente', async () => {
      const res = await request(app)
        .get('/api/users/99999')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });

    it('debe dar 403 al leer a otro usuario', async () => {
      const res = await request(app)
        .get(`/api/users/${otroId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH y DELETE /api/users/:id', () => {
    it('debe dar 403 al cambiar a otro usuario', async () => {
      const res = await request(app)
        .patch(`/api/users/${otroId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Hackeado' });

      expect(res.status).toBe(403);
    });

    it('debe dar 403 al borrar a otro usuario', async () => {
      const res = await request(app)
        .delete(`/api/users/${otroId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);

      const sigue = await request(app)
        .get(`/api/users/${otroId}`)
        .set('Authorization', `Bearer ${tallerToken}`);

      expect(sigue.status).toBe(200);
    });

    it('debe dejar cambiarse a uno mismo', async () => {
      const res = await request(app)
        .patch(`/api/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Nombre Propio' });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Nombre Propio');
    });
  });

    describe('GET /api/users/clientes', () => {
    it('debe listar clientes si es un taller', async () => {
      const res = await request(app)
        .get('/api/users/clientes')
        .set('Authorization', `Bearer ${tallerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.some((cliente: any) => cliente.id === userId)).toBe(true);
    });

    it('debe dar 403 si es un cliente', async () => {
      const res = await request(app)
        .get('/api/users/clientes')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);
    });

    it('debe fallar sin autenticación', async () => {
      const res = await request(app).get('/api/users/clientes');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/users/clientes/:id', () => {
    it('debe obtener la ficha de un cliente con sus coches', async () => {
      const res = await request(app)
        .get(`/api/users/clientes/${userId}`)
        .set('Authorization', `Bearer ${tallerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(userId);
      expect(res.body.role).toBe('CLIENTE');
      expect(Array.isArray(res.body.coches)).toBe(true);
    });

    it('debe devolver 404 si el cliente no existe', async () => {
      const res = await request(app)
        .get('/api/users/clientes/99999')
        .set('Authorization', `Bearer ${tallerToken}`);

      expect(res.status).toBe(404);
    });

    it('debe fallar si no hay autenticación', async () => {
      const res = await request(app)
        .get(`/api/users/clientes/${userId}`);

      expect(res.status).toBe(401);
    });
  });
  
});
