import { z } from 'zod';

export const createTallerSchema = z.object({
  cif: z.string().min(1, 'El CIF es obligatorio'),
  nombreTaller: z.string().min(1, 'El nombre del taller es obligatorio'),
  tipoTaller: z.string().min(1, 'El tipo de taller es obligatorio'),
  direccionTaller: z.string().min(1, 'La dirección es obligatoria'),
  puntosTaller: z.number().min(0).optional(),
  horarioTaller: z.string().min(1, 'El horario es obligatorio'),
});

export const updateTallerSchema = createTallerSchema.partial();

export type CreateTallerInput = z.infer<typeof createTallerSchema>;
export type UpdateTallerInput = z.infer<typeof updateTallerSchema>;
