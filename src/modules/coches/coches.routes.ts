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
} from './coches.controller.js';

const router = Router();

router.use(auth, requireRole('CLIENTE'));

router.post('/', validate(createCocheSchema), createCocheCtrl);
router.get('/', listCochesCtrl);
router.get('/:id', requireOwner(getCocheOwnerId, 'Coche no encontrado'), getCocheCtrl);
router.patch('/:id', requireOwner(getCocheOwnerId, 'Coche no encontrado'), validate(updateCocheSchema), updateCocheCtrl);
router.delete('/:id', requireOwner(getCocheOwnerId, 'Coche no encontrado'), deleteCocheCtrl);

export default router;