import { z } from 'zod';

const estadosServicio = [
  'PENDIENTE',
  'EN_REVISION',
  'EN_REPARACION',
  'ESPERANDO_REPUESTOS',
  'COMPLETADO',
  'CANCELADO',
] as const;

export const createServicioSchema = z.object({
  citaId: z.number().int().positive('El ID de la cita no es válido'),
  descripcion: z.string().min(1, 'La descripción es obligatoria'),
});

export const updateServicioEstadoSchema = z.object({
  estado: z.enum(estadosServicio),
  descripcion: z.string().min(1, 'La descripción del cambio es obligatoria'),
});

export type CreateServicioInput = z.infer<typeof createServicioSchema>;
export type UpdateServicioEstadoInput = z.infer<typeof updateServicioEstadoSchema>;