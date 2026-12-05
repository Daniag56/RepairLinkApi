import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { requireRole } from '../../middleware/role.js';
import { validate } from '../../middleware/validate.js';
import {
  createTallerSchema,
  updateTallerSchema,
} from './talleres.schema.js';
import {
  createTallerCtrl,
  getMyTallerCtrl,
  updateMyTallerCtrl,
  deleteMyTallerCtrl,
} from './talleres.controller.js';

const router = Router();

router.use(auth, requireRole('TALLER'));

router.post('/', validate(createTallerSchema), createTallerCtrl);
router.get('/me', getMyTallerCtrl);
router.patch('/me', validate(updateTallerSchema), updateMyTallerCtrl);
router.delete('/me', deleteMyTallerCtrl);

export default router;