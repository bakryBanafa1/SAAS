import { Router } from 'express';
import { body } from 'express-validator';
import * as contactController from '../controllers/contactController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/', contactController.listContacts);

router.post('/',
  body('instanceId').notEmpty(),
  body('name').trim().isLength({ min: 1 }),
  body('phone').trim().notEmpty(),
  validate,
  contactController.createContact
);

router.get('/:id', contactController.getContact);

router.put('/:id', contactController.updateContact);

router.delete('/:id', contactController.deleteContact);

router.post('/import', contactController.importContacts);

router.post('/bulk', contactController.bulkUpdateContacts);

export default router;
