import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';
import { createTallerSchema, updateTallerSchema } from './talleres.schema.js';
import {
  createTallerCtrl,
  getMyTallerCtrl,
  updateMyTallerCtrl,
  deleteMyTallerCtrl,
  listTalleresCtrl,
} from './talleres.controller.js';

const router = Router();

/**
 * @swagger
 * /api/talleres:
 *   post:
 *     summary: Crea el perfil del taller autenticado
 *     tags: [Talleres]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTallerInput'
 *     responses:
 *       201:
 *         description: Taller creado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol TALLER
 *       409:
 *         description: Ya existe un taller con esos datos
 */
router.post('/', auth, requireRole('TALLER'), validate(createTallerSchema), createTallerCtrl);

/**
 * @swagger
 * /api/talleres:
 *   get:
 *     summary: Lista todos los talleres (para el cliente)
 *     tags: [Talleres]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de talleres
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol CLIENTE
 */
router.get('/', auth, requireRole('CLIENTE'), listTalleresCtrl);
/**
 * @swagger
 * /api/talleres/me:
 *   get:
 *     summary: Obtiene el perfil del taller autenticado
 *     tags: [Talleres]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil obtenido correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol TALLER
 *       404:
 *         description: Taller no encontrado
 */
router.get('/me', auth, requireRole('TALLER'), getMyTallerCtrl);

/**
 * @swagger
 * /api/talleres/me:
 *   patch:
 *     summary: Actualiza el perfil del taller autenticado
 *     tags: [Talleres]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTallerInput'
 *     responses:
 *       200:
 *         description: Taller actualizado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol TALLER
 *       404:
 *         description: Taller no encontrado
 *       409:
 *         description: CIF duplicado
 */
router.patch('/me', auth, requireRole('TALLER'), validate(updateTallerSchema), updateMyTallerCtrl);

/**
 * @swagger
 * /api/talleres/me:
 *   delete:
 *     summary: Elimina el perfil del taller autenticado
 *     tags: [Talleres]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       204:
 *         description: Taller eliminado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol TALLER
 *       404:
 *         description: Taller no encontrado
 */
router.delete('/me', auth, requireRole('TALLER'), deleteMyTallerCtrl);

export default router;