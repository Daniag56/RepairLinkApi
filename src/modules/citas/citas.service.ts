import { prisma } from '../../config/db.js';
import type { EstadoCita as PrismaEstadoCita, Prisma, Role } from '@prisma/client';
import type { CreateCitaInput } from './citas.schema.js';

export type EstadoCita = PrismaEstadoCita;

type CitaConPropietario = Prisma.CitaGetPayload<{
  include: {
    coche: {
      select: {
        userId: true;
      };
    };
  };
}>;

// Conservamos clienteId en la respuesta de la API,
// pero lo obtenemos del propietario del coche.
function formatoCita(cita: CitaConPropietario) {
  const { coche, fecha, ...datosCita } = cita;

  return {
    ...datosCita,
    clienteId: coche.userId,
    fecha: fecha.toISOString().slice(0, 10),
  };
}

// Lista las citas del usuario según su rol.
export async function listCitas(userId: number, role: Role) {
  const where: Prisma.CitaWhereInput =
    role === 'CLIENTE'
      ? { coche: { is: { userId } } }
      : { taller: { is: { userId } } };

  const citas = await prisma.cita.findMany({
    where,
    include: {
      coche: {
        select: {
          userId: true,
        },
      },
    },
    orderBy: {
      fecha: 'asc',
    },
  });

  return citas.map(formatoCita);
}

// Busca una cita comprobando que pertenece al usuario.
export async function getCitaById(
  id: number,
  userId: number,
  role: Role,
) {
  const where: Prisma.CitaWhereInput =
    role === 'CLIENTE'
      ? { id, coche: { is: { userId } } }
      : { id, taller: { is: { userId } } };

  const cita = await prisma.cita.findFirst({
    where,
    include: {
      coche: {
        select: {
          userId: true,
        },
      },
    },
  });

  return cita ? formatoCita(cita) : null;
}

// Crea una cita para un coche que pertenezca al cliente.
export async function createCita(
  data: CreateCitaInput,
  userId: number,
) {
  const coche = await prisma.coche.findFirst({
    where: {
      id: data.cocheId,
      userId,
    },
  });

  if (!coche) {
    return null;
  }

  const taller = await prisma.taller.findUnique({
    where: {
      id: data.tallerId,
    },
  });

  if (!taller) {
    return null;
  }

  const cita = await prisma.cita.create({
    data: {
      tallerId: data.tallerId,
      cocheId: data.cocheId,
      fecha: new Date(`${data.fecha}T00:00:00.000Z`),
      hora: data.hora,
      motivo: data.motivo,
      descripcion: data.descripcion,
    },
    include: {
      coche: {
        select: {
          userId: true,
        },
      },
    },
  });

  return formatoCita(cita);
}

// Solo permite al taller propietario cambiar el estado.
export async function updateCitaEstado(
  id: number,
  estado: EstadoCita,
  userId: number,
) {
  const citaExistente = await prisma.cita.findFirst({
    where: {
      id,
      taller: {
        is: {
          userId,
        },
      },
    },
  });

  if (!citaExistente) {
    return null;
  }

  const cita = await prisma.cita.update({
    where: {
      id,
    },
    data: {
      estado,
    },
    include: {
      coche: {
        select: {
          userId: true,
        },
      },
    },
  });

  return formatoCita(cita);
}

// Solo permite al propietario del coche cancelar su cita.
export async function cancelCita(id: number, userId: number) {
  const citaExistente = await prisma.cita.findFirst({
    where: {
      id,
      coche: {
        is: {
          userId,
        },
      },
    },
  });

  if (!citaExistente) {
    return null;
  }

  const cita = await prisma.cita.update({
    where: {
      id,
    },
    data: {
      estado: 'CANCELADA',
    },
    include: {
      coche: {
        select: {
          userId: true,
        },
      },
    },
  });

  return formatoCita(cita);
}
