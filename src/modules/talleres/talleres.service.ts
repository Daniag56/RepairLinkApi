import { prisma } from '../../config/db.js';

export async function createTaller(data: {
  cif: string;
  nombreTaller: string;
  tipoTaller: string;
  direccionTaller: string;
  puntosTaller?: number;
  horarioTaller: string;
  userId: number;
}) {
  return prisma.taller.create({
    data: {
      cif: data.cif,
      nombreTaller: data.nombreTaller,
      tipoTaller: data.tipoTaller,
      direccionTaller: data.direccionTaller,
...(data.puntosTaller !== undefined
  ? { puntosTaller: data.puntosTaller }
  : {}),
      horarioTaller: data.horarioTaller,
      userId: data.userId,
    },
  });
}

export async function findTallerByUserId(userId: number) {
  return prisma.taller.findUnique({
    where: { userId },
  });
}

export async function getTallerOwnerId(id: number) {
  const taller = await prisma.taller.findUnique({
    where: { id },
    select: { userId: true },
  });

  return taller?.userId ?? null;
}

export async function updateTaller(
  id: number,
  data: {
    cif?: string;
    nombreTaller?: string;
    tipoTaller?: string;
    direccionTaller?: string;
    puntosTaller?: number;
    horarioTaller?: string;
  }
) {
  return prisma.taller.update({
    where: { id },
    data,
  });
}

export async function deleteTaller(id: number) {
  return prisma.taller.delete({
    where: { id },
  });
}

export async function listTalleres() {
  return prisma.taller.findMany();
}


