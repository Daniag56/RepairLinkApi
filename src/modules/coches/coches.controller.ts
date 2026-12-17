import type { Request, Response } from 'express';
import {
  createCoche,
  listUserCoches,
  findCocheById,
  updateCoche,
  deleteCoche,
  listTallerCoches
} from './coches.service.js';

function handlePrismaError(error: any, res: Response) {
  if (error?.code === 'P2002') {
    return res.status(409).json({ message: 'La matrícula o el bastidor ya existen' });
  }
  if (error?.code === 'P2025') {
    return res.status(404).json({ message: 'Coche no encontrado' });
  }
  return res.status(500).json({ message: 'Error interno del servidor' });
}

export async function createCocheCtrl(req: Request, res: Response) {
  try {
    const coche = await createCoche({ ...req.body, userId: req.user!.sub });
    return res.status(201).json(coche);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function listCochesCtrl(req: Request, res: Response) {
  try {
    return res.json(await listUserCoches(req.user!.sub));
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function getCocheCtrl(req: Request, res: Response) {
  try {
    const coche = await findCocheById(Number(req.params.id));
    if (!coche) return res.status(404).json({ message: 'Coche no encontrado' });
    return res.json(coche);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function updateCocheCtrl(req: Request, res: Response) {
  try {
    const coche = await updateCoche(Number(req.params.id), req.body);
    return res.json(coche);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function deleteCocheCtrl(req: Request, res: Response) {
  try {
    await deleteCoche(Number(req.params.id));
    return res.status(204).send();
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

// obtiene el ID del taller autenticado, busca sus coches y devuelve el resultado.
export async function listTallerCochesCtrl(req: Request, res: Response) {
  try {
    const coches = await listTallerCoches(req.user!.sub);
    return res.json(coches);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}