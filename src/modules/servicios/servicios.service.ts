import { prisma } from '../../config/db.js';

export class ServicioError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ServicioError';
  }
}

// Crear un servicio a partir de una cita
export async function createServicio(
  data: {
    citaId: number;
    descripcion: string;
  },
  tallerUserId: number
) {
  const cita = await prisma.cita.findFirst({
    where: {
      id: data.citaId,
      taller: {
        userId: tallerUserId,
      },
    },
  });

  if (!cita) {
    throw new ServicioError(404, 'Cita no encontrada o no pertenece a este taller');
  }

  if (cita.estado !== 'CONFIRMADA') {
    throw new ServicioError(400, 'Solo se pueden crear servicios para citas confirmadas');
  }

  const existente = await prisma.servicio.findUnique({
    where: { citaId: data.citaId },
  });

  if (existente) {
    throw new ServicioError(409, 'Esta cita ya tiene un servicio asociado');
  }

  return prisma.$transaction(async (tx) => {
    const servicio = await tx.servicio.create({
      data: {
        citaId: data.citaId,
        estado: 'PENDIENTE',
      },
    });

    await tx.historialServicio.create({
      data: {
        servicioId: servicio.id,
        estado: 'PENDIENTE',
        descripcion: data.descripcion,
      },
    });

    return tx.servicio.findUnique({
      where: { id: servicio.id },
      include: {
        historial: {
          orderBy: { fecha: 'asc' },
        },
        cita: {
          include: {
            coche: true,
            taller: true,
          },
        },
      },
    });
  });
}

// Listar servicios del usuario autenticado
export async function listServicios(
  userId: number,
  role: 'CLIENTE' | 'TALLER'
) {
  return prisma.servicio.findMany({
    where:
      role === 'CLIENTE'
        ? {
            cita: {
              coche: {
                userId,
              },
            },
          }
        : {
            cita: {
              taller: {
                userId,
              },
            },
          },
    include: {
      historial: {
        orderBy: { fecha: 'asc' },
      },
      cita: {
        include: {
          coche: true,
          taller: true,
        },
      },
    },
    orderBy: {
      fechaInicio: 'desc',
    },
  });
}

// Obtener un servicio comprobando que pertenece al usuario
export async function findServicioById(
  id: number,
  userId: number,
  role: 'CLIENTE' | 'TALLER'
) {
  return prisma.servicio.findFirst({
    where: {
      id,
      ...(role === 'CLIENTE'
        ? {
            cita: {
              coche: {
                userId,
              },
            },
          }
        : {
            cita: {
              taller: {
                userId,
              },
            },
          }),
    },
    include: {
      historial: {
        orderBy: { fecha: 'asc' },
      },
      cita: {
        include: {
          coche: true,
          taller: true,
        },
      },
    },
  });
}

// Actualizar el estado y guardar el cambio en el historial
export async function updateServicioEstado(
  id: number,
  data: {
    estado:
      | 'PENDIENTE'
      | 'EN_REVISION'
      | 'EN_REPARACION'
      | 'ESPERANDO_REPUESTOS'
      | 'COMPLETADO'
      | 'CANCELADO';
    descripcion: string;
  },
  tallerUserId: number
) {
  const servicio = await prisma.servicio.findFirst({
    where: {
      id,
      cita: {
        taller: {
          userId: tallerUserId,
        },
      },
    },
  });

  if (!servicio) {
    throw new ServicioError(404, 'Servicio no encontrado');
  }

  if (servicio.estado === 'COMPLETADO' || servicio.estado === 'CANCELADO') {
    throw new ServicioError(400, 'El servicio ya ha finalizado');
  }

  return prisma.$transaction(async (tx) => {
    await tx.servicio.update({
      where: { id },
      data: {
        estado: data.estado,
        fechaFin:
          data.estado === 'COMPLETADO' || data.estado === 'CANCELADO'
            ? new Date()
            : null,
      },
    });

    await tx.historialServicio.create({
      data: {
        servicioId: id,
        estado: data.estado,
        descripcion: data.descripcion,
      },
    });

    return tx.servicio.findUnique({
      where: { id },
      include: {
        historial: {
          orderBy: { fecha: 'asc' },
        },
      },
    });
  });
}