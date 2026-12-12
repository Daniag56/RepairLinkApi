import type { Request, Response } from 'express';
import {
  createServicio,
  listServicios,
  findServicioById,
  updateServicioEstado,
  ServicioError,
} from './servicios.service.js';

function handleError(error: any, res: Response) {
  if (error instanceof ServicioError) {
    return res.status(error.status).json({
      message: error.message,
    });
  }

  if (error?.code === 'P2002') {
    return res.status(409).json({
      message: 'El servicio ya existe para esta cita',
    });
  }

  if (error?.code === 'P2025') {
    return res.status(404).json({
      message: 'Servicio no encontrado',
    });
  }

  return res.status(500).json({
    message: 'Error interno del servidor',
  });
}

export async function createServicioCtrl(req: Request, res: Response) {
  try {
    const servicio = await createServicio(
      req.body,
      req.user!.sub
    );

    return res.status(201).json(servicio);
  } catch (error) {
    return handleError(error, res);
  }
}

export async function listServiciosCtrl(req: Request, res: Response) {
  try {
    const servicios = await listServicios(
      req.user!.sub,
      req.user!.role
    );

    return res.json(servicios);
  } catch (error) {
    return handleError(error, res);
  }
}

export async function getServicioCtrl(req: Request, res: Response) {
  try {
    const servicio = await findServicioById(
      Number(req.params.id),
      req.user!.sub,
      req.user!.role
    );

    if (!servicio) {
      return res.status(404).json({
        message: 'Servicio no encontrado',
      });
    }

    return res.json(servicio);
  } catch (error) {
    return handleError(error, res);
  }
}

export async function updateServicioEstadoCtrl(
  req: Request,
  res: Response
) {
  try {
    const servicio = await updateServicioEstado(
      Number(req.params.id),
      req.body,
      req.user!.sub
    );

    return res.json(servicio);
  } catch (error) {
    return handleError(error, res);
  }
}