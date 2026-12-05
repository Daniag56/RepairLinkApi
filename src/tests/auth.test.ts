import request from 'supertest';
import jwt from 'jsonwebtoken';
import { jest } from '@jest/globals';
import app from '../app.js';
import { logger } from '../utils/logger.js';

describe('Auth Endpoints', () => {
  const testUser = {
    email: `test${Date.now()}@example.com`,
    name: 'Test User',
    apellido1: 'Prueba',
    telefono: '600123456',
    password: 'password123',
  };

  describe('POST /api/auth/register', () => {
    it('debe registrar un nuevo usuario', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('user');
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe(testUser.email);
      expect(res.body.user.name).toBe(testUser.name);
      expect(res.body.user).not.toHaveProperty('passwordHash');
    });

    it('debe fallar con email duplicado', async () => {
      await request(app).post('/api/auth/register').send(testUser);

      const res = await request(app)
        .post('/api/auth/register')
        .send(testUser);

      expect(res.status).toBe(409);
      expect(res.body.message).toBe('Email ya registrado');
    });

    it('debe fallar con email inválido', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...testUser, email: 'invalid-email' });

      expect(res.status).toBe(400);
    });

    it('debe fallar con contraseña corta', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...testUser, email: 'new@example.com', password: '123' });

      expect(res.status).toBe(400);
    });

    it('debe fallar con nombre corto', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...testUser, email: 'new@example.com', name: 'A' });

      expect(res.status).toBe(400);
    });

    it('debe registrar como CLIENTE si no se indica rol', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...testUser, email: `cliente${Date.now()}@example.com` });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('CLIENTE');
    });

    it('debe registrar un taller', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          email: `taller${Date.now()}@example.com`,
          role: 'TALLER',
        });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('TALLER');
    });

    it('debe fallar con un rol que no existe', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          email: `admin${Date.now()}@example.com`,
          role: 'ADMIN',
        });

      expect(res.status).toBe(400);
    });

    it('debe meter el rol en el token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          ...testUser,
          email: `token${Date.now()}@example.com`,
          role: 'TALLER',
        });

      const payload = jwt.decode(res.body.token, { json: true });
      expect(payload?.sub).toBe(res.body.user.id);
      expect(payload?.role).toBe('TALLER');
    });
  });

  describe('POST /api/auth/login', () => {
    const loginUser = {
      email: `login${Date.now()}@example.com`,
      name: 'Login User',
      apellido1: 'Prueba',
      telefono: '600123456',
      password: 'password123',
    };

    beforeAll(async () => {
      await request(app).post('/api/auth/register').send(loginUser);
    });

    it('debe hacer login correctamente', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginUser.email, password: loginUser.password });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('user');
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe(loginUser.email);
      expect(res.body.user.role).toBe('CLIENTE');
    });

    it('debe fallar con contraseña incorrecta', async () => {
      const failUser = {
        email: `fail${Date.now()}@example.com`,
        name: 'Fail User',
        apellido1: 'Prueba',
        telefono: '600123456',
        password: 'correctpass123',
      };

      await request(app).post('/api/auth/register').send(failUser);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: failUser.email, password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Credenciales inválidas');
    });

    it('debe dejar en el log el login fallido', async () => {
      const aviso = jest.spyOn(logger, 'warn');
      const email = `log${Date.now()}@example.com`;

      await request(app)
        .post('/api/auth/login')
        .send({ email, password: 'password123' });

      expect(aviso).toHaveBeenCalledWith(
        expect.stringContaining(`Login fallido para ${email}`)
      );
      aviso.mockRestore();
    });

    it('debe fallar con email inexistente', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: `noexiste${Date.now()}@example.com`,
          password: 'password123',
        });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Credenciales inválidas');
    });
  });
});
