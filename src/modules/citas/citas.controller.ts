import type { Request, Response } from 'express';
import {
  listCitas,
  getCitaById,
  createCita,
  updateCitaEstado,
  cancelCita,
  type EstadoCita,
} from './citas.service.js';

export function listCitasCtrl(_req: Request, res: Response) {
  return res.json(listCitas());
}

export function getCitaCtrl(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de cita inválido' });
  }

  const cita = getCitaById(id);

  if (!cita) {
    return res.status(404).json({ message: 'Cita no encontrada' });
  }

  return res.json(cita);
}

export function createCitaCtrl(req: Request, res: Response) {
  const { tallerId, cocheId, fecha, hora, motivo, descripcion } = req.body;

  const nuevaCita = createCita({
    clienteId: req.user!.sub,
    tallerId,
    cocheId,
    fecha,
    hora,
    motivo,
    descripcion,
  });

  return res.status(201).json(nuevaCita);
}

export function updateCitaEstadoCtrl(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { estado } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de cita inválido' });
  }

  const estadosValidos: EstadoCita[] = [
    'PENDIENTE',
    'CONFIRMADA',
    'RECHAZADA',
    'CANCELADA',
  ];

  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ message: 'Estado de cita inválido' });
  }

  const cita = updateCitaEstado(id, estado);

  if (!cita) {
    return res.status(404).json({ message: 'Cita no encontrada' });
  }

  return res.json(cita);
}

export function cancelCitaCtrl(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID de cita inválido' });
  }

  const cita = cancelCita(id);

  if (!cita) {
    return res.status(404).json({ message: 'Cita no encontrada' });
  }

  return res.json(cita);
}
