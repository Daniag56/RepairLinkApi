import { prisma } from '../../config/db.js';

export async function createCoche(data: {
  matricula: string;
  modelo: string;
  marca: string;
  numeroBastidor: string;
  userId: number;
}) {
  return prisma.coche.create({
    data: {
      matricula: data.matricula,
      modelo: data.modelo,
      marca: data.marca,
      numeroBastidor: data.numeroBastidor,
      userId: data.userId,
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
