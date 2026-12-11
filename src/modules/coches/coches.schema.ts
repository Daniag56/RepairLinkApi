import { z } from 'zod';

export const createCocheSchema = z.object({
  matricula: z.string().min(1, 'La matrícula es obligatoria'),
  modelo: z.string().min(1, 'El modelo es obligatorio'),
  marca: z.string().min(1, 'La marca es obligatoria'),
  numeroBastidor: z
    .string()
    .min(1, 'El número de bastidor es obligatorio')
    .max(17, 'El número de bastidor tiene como máximo 17 caracteres'),
});

export const updateCocheSchema = createCocheSchema.partial();

export type CreateCocheInput = z.infer<typeof createCocheSchema>;
export type UpdateCocheInput = z.infer<typeof updateCocheSchema>;
