import { prisma } from '../../config/db.js';
import bcrypt from 'bcrypt';
import type { Role } from '@prisma/client';
import { env } from '../../config/env.js';



export async function createUser(
  email: string,
  name: string,
  apellido1: string,
  apellido2: string | undefined,
  telefono: string,
  passwordHash: string,
  role?: Role
) {
  return prisma.user.create({
    data: {
      email,
      name,
      apellido1,
      ...(apellido2 !== undefined ? { apellido2 } : {}),
      telefono,
      passwordHash,
      ...(role !== undefined ? { role } : {})
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true }
  });
}


export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: number) {
  return prisma.user.findUnique({ 
    where: { id },
    select: { id: true, email: true, name: true, role: true, createdAt: true }
  });
}

export async function getUserOwnerId(id: number) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });
  return user?.id ?? null;
}

export async function listUsers() {
  return prisma.user.findMany({ 
    select: { id: true, email: true, name: true, role: true, createdAt: true },
    orderBy: { id: 'asc' }
  });
}

export async function updateUser(id: number, data: { name?: string; email?: string }) {
  return prisma.user.update({
    where: { id },
    data,
    select: { id: true, email: true, name: true, role: true, createdAt: true }
  });
}

export async function deleteUser(id: number) {
  return prisma.user.delete({ where: { id } });
}

export async function updateProfile(userId: number, data: { name?: string; email?: string }) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, name: true, role: true, createdAt: true }
  });
}

export async function changePassword(userId: number, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) {
    throw new Error('Usuario no encontrado');
  }

  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!isValid) {
    throw new Error('Contraseña actual incorrecta');
  }

  const newHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash }
  });

  return { message: 'Contraseña actualizada correctamente' };
}

export async function listClients() {
  return prisma.user.findMany({
    where: { role: 'CLIENTE' },
    select: {
      id: true,
      email: true,
      name: true,
      apellido1: true,
      apellido2: true,
      telefono: true,
      role: true,
      createdAt: true,
    },
    orderBy: { id: 'asc' },
  });
}

// Esta función sirve para obtener los clientes JUNTO a sus coches
export async function findClientById(id: number) {
  return prisma.user.findFirst({
    where: {
      id,
      role: 'CLIENTE',
    },
    select: {
      id: true,
      email: true,
      name: true,
      apellido1: true,
      apellido2: true,
      telefono: true,
      role: true,
      createdAt: true,
      coches: {
        select: {
          id: true,
          matricula: true,
          marca: true,
          modelo: true,
          numeroBastidor: true,
        },
        orderBy: {
          id: 'asc',
        },
      },
    },
  });
}