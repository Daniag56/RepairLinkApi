
import { z } from 'zod';

export const estadoReparacionSchema = z.enum([
  'EN_REVISION',
  'ESPERANDO_PRESUPUESTO',
  'PIEZAS_EN_CAMINO',
  'EN_REPARACION',
  'LISTO',
]);

export const createCocheSchema = z.object({
  matricula: z.string().min(1, 'La matrícula es obligatoria'),
  modelo: z.string().min(1, 'El modelo es obligatorio'),
  marca: z.string().min(1, 'La marca es obligatoria'),
  numeroBastidor: z
    .string()
    .min(1, 'El número de bastidor es obligatorio')
    .max(17, 'El número de bastidor tiene como máximo 17 caracteres'),

  trabajo: z.string().optional(),
  estado: estadoReparacionSchema.optional(),
  fechaEntrada: z.coerce.date().optional(),
});

export const updateCocheSchema = createCocheSchema.partial();

export type CreateCocheInput = z.infer<typeof createCocheSchema>;
export type UpdateCocheInput = z.infer<typeof updateCocheSchema>;
