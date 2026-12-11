import { z } from 'zod';

export const createCitaSchema = z.object({
  tallerId: z.number().int().positive('El taller es obligatorio'),
  cocheId: z.number().int().positive('El coche es obligatorio'),
  fecha: z.iso.date('La fecha debe tener formato YYYY-MM-DD'),
  hora: z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    'La hora debe tener formato HH:mm',
  ),
  motivo: z.string().min(2, 'El motivo debe tener al menos 2 caracteres'),
  descripcion: z.string().min(1, 'La descripción es obligatoria'),
});

export const updateCitaEstadoSchema = z.object({
  estado: z.enum([
    'PENDIENTE',
    'CONFIRMADA',
    'RECHAZADA',
    'CANCELADA',
    'COMPLETADA',
  ]),
});

export type CreateCitaInput = z.infer<typeof createCitaSchema>;
export type UpdateCitaEstadoInput = z.infer<typeof updateCitaEstadoSchema>;
