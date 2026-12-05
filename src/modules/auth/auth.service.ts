import bcrypt from 'bcrypt';
  import jwt from 'jsonwebtoken';
  import type { Role } from '@prisma/client';
  import { env } from '../../config/env.js';
  import { createUser, findUserByEmail } from '../users/users.service.js';


export async function register(
  email: string,
  name: string,
  apellido1: string,
  apellido2: string | undefined,
  telefono: string,
  password: string,
  role?: Role
) {
  const existing = await findUserByEmail(email);

  if (existing) {
    throw new Error('Email ya registrado');
  }

  const hash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

  const user = await createUser(
    email,
    name,
    apellido1,
    apellido2,
    telefono,
    hash,
    role
  );

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  return { user, token };
}


  export async function login(email: string, password: string) {
    const user = await findUserByEmail(email);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new Error('Credenciales inválidas');
    }

    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt
      },
      token
    };
  }