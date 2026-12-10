import type { Request, Response } from 'express';
import {
  createTaller,
  findTallerByUserId,
  updateTaller,
  deleteTaller,
  listTalleres,
} from './talleres.service.js';

function handlePrismaError(error: any, res: Response) {
  if (error?.code === 'P2002') {
    return res.status(409).json({ message: 'Ya existe un taller con esos datos' });
  }

  if (error?.code === 'P2025') {
    return res.status(404).json({ message: 'Taller no encontrado' });
  }

  return res.status(500).json({ message: 'Error interno del servidor' });
}

export async function createTallerCtrl(req: Request, res: Response) {
  try {
    const taller = await createTaller({
      ...req.body,
      userId: req.user!.sub,
    });
    return res.status(201).json(taller);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function getMyTallerCtrl(req: Request, res: Response) {
  try {
    const taller = await findTallerByUserId(req.user!.sub);

    if (!taller) {
      return res.status(404).json({ message: 'Taller no encontrado' });
    }

    return res.json(taller);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function updateMyTallerCtrl(req: Request, res: Response) {
  try {
    const taller = await findTallerByUserId(req.user!.sub);

    if (!taller) {
      return res.status(404).json({ message: 'Taller no encontrado' });
    }

    const updated = await updateTaller(taller.id, req.body);
    return res.json(updated);
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function deleteMyTallerCtrl(req: Request, res: Response) {
  try {
    const taller = await findTallerByUserId(req.user!.sub);

    if (!taller) {
      return res.status(404).json({ message: 'Taller no encontrado' });
    }

    await deleteTaller(taller.id);
    return res.status(204).send();
  } catch (error) {
    return handlePrismaError(error, res);
  }
}

export async function listTalleresCtrl(req: Request, res: Response) {
  try{
    return res.json(await listTalleres());
  }catch(error){
    return handlePrismaError(error, res);
  }
}
