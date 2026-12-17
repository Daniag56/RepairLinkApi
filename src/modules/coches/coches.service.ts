import { Prisma } from '@prisma/client';
import { prisma } from '../../config/db.js';
type EstadoReparacion = Prisma.CocheGetPayload<{}>['estado'];

export async function createCoche(data: {
  matricula: string;
  modelo: string;
  marca: string;
  numeroBastidor: string;
  userId: number;
  trabajo?: string;
  estado?: EstadoReparacion;
  fechaEntrada?: Date;
}) {
  return prisma.coche.create({
data: {
  matricula: data.matricula,
  modelo: data.modelo,
  marca: data.marca,
  numeroBastidor: data.numeroBastidor,
  userId: data.userId,
  ...(data.trabajo !== undefined && { trabajo: data.trabajo }),
  ...(data.estado !== undefined && { estado: data.estado }),
  ...(data.fechaEntrada !== undefined && { fechaEntrada: data.fechaEntrada }),
},
  });
}

export async function listUserCoches(userId: number) {
  return prisma.coche.findMany({
    where: { userId },
    orderBy: { id: 'asc' },
    include: {
      citas: {
        where: { servicio: { isNot: null } },
        orderBy: { fecha: 'desc' },
        take: 1,
        select: {
          taller: { select: { nombreTaller: true } },
          servicio: {
            select: {
              estado: true,
              historial: {
                orderBy: { fecha: 'desc' },
                take: 1,
                select: { descripcion: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function findCocheById(id: number) {
  return prisma.coche.findUnique({
    where: { id },
  });
}

export async function getCocheOwnerId(id: number) {
  const coche = await prisma.coche.findUnique({
    where: { id },
    select: { userId: true },
  });

  return coche?.userId ?? null;
}

export async function updateCoche(
  id: number,
  data: {
    matricula?: string;
    modelo?: string;
    marca?: string;
    numeroBastidor?: string;
    trabajo?: string | null;
    estado?: EstadoReparacion;
    fechaEntrada?: Date;
  }
) {
  return prisma.coche.update({
    where: { id },
    data,
  });
}

export async function deleteCoche(id: number) {
  return prisma.coche.delete({
    where: { id },
  });
}

// Listar coches asociados a un taller
// Busca los coches que tienen alguna cita en ese taller y devuelve sus citas, 
// servicios e historial. Cada coche aparece una sola vez.
export async function listTallerCoches(tallerUserId: number) {
  return prisma.coche.findMany({
    where: {
      citas: {
        some: {
          taller: {
            userId: tallerUserId,
          },
        },
      },
    },
    include: {
      citas: {
        where: {
          taller: {
            userId: tallerUserId,
          },
        },
        orderBy: {
          fecha: 'desc',
        },
        include: {
          servicio: {
            include: {
              historial: {
                orderBy: {
                  fecha: 'asc',
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      id: 'asc',
    },
  });
}
