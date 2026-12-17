import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/role.js';
import { requireOwner } from '../../middleware/owner.js';
import { validate } from '../../middleware/validate.js';
import { getCocheOwnerId } from './coches.service.js';
import { createCocheSchema, updateCocheSchema } from './coches.schema.js';
import {
  createCocheCtrl,
  listCochesCtrl,
  getCocheCtrl,
  updateCocheCtrl,
  deleteCocheCtrl,
  listTallerCochesCtrl
} from './coches.controller.js';

const router = Router();

/**
 * @swagger
 * /api/coches:
 *   post:
 *     summary: Registra un coche para el cliente autenticado
 *     tags: [Coches]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCocheInput'
 *     responses:
 *       201:
 *         description: Coche creado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol CLIENTE
 *       409:
 *         description: Matrícula o bastidor duplicado
 */
router.post('/', auth, requireRole('CLIENTE'), validate(createCocheSchema), createCocheCtrl);

/**
 * @swagger
 * /api/coches:
 *   get:
 *     summary: Lista los coches del cliente autenticado
 *     tags: [Coches]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de coches obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Coche'
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Se requiere el rol CLIENTE
 */
router.get('/', auth, requireRole('CLIENTE'), listCochesCtrl);


/**
 * @swagger
 * /api/coches/taller:
 *   get:
 *     summary: Obtener los coches del taller autenticado
 *     description: Devuelve los coches que tienen una cita en el taller del usuario autenticado, incluyendo sus servicios e historial.
 *     tags:
 *       - Coches
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de coches del taller
 *       401:
 *         description: No autenticado
 *       403:
 *         description: El usuario no tiene permisos de taller
 *       500:
 *         description: Error interno del servidor
 */
router.get('/taller', auth, requireRole('TALLER'), listTallerCochesCtrl);
/**
 * @swagger
 * /api/coches/{id}:
 *   get:
 *     summary: Obtiene un coche por ID
 *     tags: [Coches]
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
 *         description: Coche encontrado
 *       401:
 *         description: No autorizado
 *       403:
 *         description: El coche pertenece a otro usuario
 *       404:
 *         description: Coche no encontrado
 */
router.get('/:id', auth, requireRole('CLIENTE'), requireOwner(getCocheOwnerId, 'Coche no encontrado'), getCocheCtrl);

/**
 * @swagger
 * /api/coches/{id}:
 *   patch:
 *     summary: Actualiza un coche propio
 *     tags: [Coches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCocheInput'
 *     responses:
 *       200:
 *         description: Coche actualizado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: El coche pertenece a otro usuario
 *       404:
 *         description: Coche no encontrado
 *       409:
 *         description: Matrícula o bastidor duplicado
 */
router.patch('/:id', auth, requireRole('CLIENTE'), requireOwner(getCocheOwnerId, 'Coche no encontrado'), validate(updateCocheSchema), updateCocheCtrl);

/**
 * @swagger
 * /api/coches/{id}:
 *   delete:
 *     summary: Elimina un coche propio
 *     tags: [Coches]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Coche eliminado correctamente
 *       401:
 *         description: No autorizado
 *       403:
 *         description: El coche pertenece a otro usuario
 *       404:
 *         description: Coche no encontrado
 */
router.delete('/:id', auth, requireRole('CLIENTE'), requireOwner(getCocheOwnerId, 'Coche no encontrado'), deleteCocheCtrl);

export default router;