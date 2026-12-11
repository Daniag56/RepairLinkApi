
import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/role.js';
import {
  listCitasCtrl,
  getCitaCtrl,
  createCitaCtrl,
  updateCitaEstadoCtrl,
  cancelCitaCtrl,
} from './citas.controller.js';
import { validate } from '../../middleware/validate.js';
import {
  createCitaSchema,
  updateCitaEstadoSchema,
} from './citas.schema.js';

const router = Router();

/**
 * @swagger
 * /api/citas:
 *   get:
 *     summary: Lista las citas
 *     tags: [Citas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de citas
 */
router.get(
  '/',
  auth,
  requireRole('CLIENTE', 'TALLER'),
  listCitasCtrl,
);

/**
 * @swagger
 * /api/citas/{id}:
 *   get:
 *     summary: Consulta una cita por ID
 *     tags: [Citas]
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
 *         description: Cita encontrada
 *       404:
 *         description: Cita no encontrada
 */
router.get(
  '/:id',
  auth,
  requireRole('CLIENTE', 'TALLER'),
  getCitaCtrl,
);

/**
 * @swagger
 * /api/citas:
 *   post:
 *     summary: Crea una cita
 *     tags: [Citas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Cita creada
 */
router.post(
  '/',
  auth,
  requireRole('CLIENTE'),
  validate(createCitaSchema),
  createCitaCtrl,
);

/**
 * @swagger
 * /api/citas/{id}/estado:
 *   patch:
 *     summary: Cambia el estado de una cita
 *     tags: [Citas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado actualizado
 */
router.patch(
  '/:id/estado',
  auth,
  requireRole('TALLER'),
  validate(updateCitaEstadoSchema),
  updateCitaEstadoCtrl,
);

/**
 * @swagger
 * /api/citas/{id}/cancelar:
 *   patch:
 *     summary: Cancela una cita
 *     tags: [Citas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cita cancelada
 */
router.patch(
  '/:id/cancelar',
  auth,
  requireRole('CLIENTE'),
  cancelCitaCtrl,
);

export default router;
