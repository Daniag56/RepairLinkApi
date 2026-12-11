import type { Request, Response, NextFunction } from 'express';
import {
  listCitas,
  getCitaById,
  createCita,
  updateCitaEstado,
  cancelCita,
  type EstadoCita,
} from './citas.service.js';

import type { CreateCitaInput } from './citas.schema.js';

export async function listCitasCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const citas = await listCitas(req.user.sub, req.user.role);

    return res.json(citas);
  } catch (error) {
    next(error);
  }
}

export async function getCitaCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de cita inválido' });
    }

    const cita = await getCitaById(
      id,
      req.user.sub,
      req.user.role,
    );

    if (!cita) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    return res.json(cita);
  } catch (error) {
    next(error);
  }
}

export async function createCitaCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const datos = req.body as CreateCitaInput;

    const nuevaCita = await createCita(datos, req.user.sub);

    if (!nuevaCita) {
      return res.status(404).json({
        message: 'El coche o el taller no existen, o el coche no pertenece al usuario',
      });
    }

    return res.status(201).json(nuevaCita);
  } catch (error) {
    next(error);
  }
}

export async function updateCitaEstadoCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);
    const { estado } = req.body as { estado: EstadoCita };

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de cita inválido' });
    }

    const cita = await updateCitaEstado(
      id,
      estado,
      req.user.sub,
    );

    if (!cita) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    return res.json(cita);
  } catch (error) {
    next(error);
  }
}

export async function cancelCitaCtrl(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID de cita inválido' });
    }

    const cita = await cancelCita(id, req.user.sub);

    if (!cita) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    return res.json(cita);
  } catch (error) {
    next(error);
  }
}
