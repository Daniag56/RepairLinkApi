import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';

import {
  createServicioSchema,
  updateServicioEstadoSchema,
} from './servicios.schema.js';

import {
  createServicioCtrl,
  listServiciosCtrl,
  getServicioCtrl,
  updateServicioEstadoCtrl,
} from './servicios.controller.js';

const router = Router();

/**
 * @swagger
 * /api/servicios:
 *   post:
 *     summary: Crea un servicio a partir de una cita confirmada
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Servicio creado correctamente
 *       400:
 *         description: La cita no está confirmada
 *       403:
 *         description: Se requiere el rol TALLER
 *       404:
 *         description: Cita no encontrada
 *       409:
 *         description: La cita ya tiene un servicio
 */
router.post(
  '/',
  auth,
  requireRole('TALLER'),
  validate(createServicioSchema),
  createServicioCtrl
);

/**
 * @swagger
 * /api/servicios:
 *   get:
 *     summary: Lista los servicios del cliente o taller autenticado
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Servicios obtenidos correctamente
 *       401:
 *         description: No autorizado
 */
router.get(
  '/',
  auth,
  listServiciosCtrl
);

/**
 * @swagger
 * /api/servicios/{id}:
 *   get:
 *     summary: Obtiene un servicio y su historial
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Servicio encontrado
 *       404:
 *         description: Servicio no encontrado
 */
router.get(
  '/:id',
  auth,
  getServicioCtrl
);

/**
 * @swagger
 * /api/servicios/{id}/estado:
 *   patch:
 *     summary: Actualiza el estado de un servicio y registra el historial
 *     tags: [Servicios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Estado actualizado correctamente
 *       400:
 *         description: El servicio ya ha finalizado
 *       403:
 *         description: Se requiere el rol TALLER
 *       404:
 *         description: Servicio no encontrado
 */
router.patch(
  '/:id/estado',
  auth,
  requireRole('TALLER'),
  validate(updateServicioEstadoSchema),
  updateServicioEstadoCtrl
);

export default router;