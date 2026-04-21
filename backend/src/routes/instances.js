import { Router } from 'express';
import { body } from 'express-validator';
import * as instanceController from '../controllers/instanceController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/', instanceController.listInstances);

router.post('/',
  body('name').trim().isLength({ min: 2, max: 50 }),
  validate,
  instanceController.createInstance
);

router.get('/:id', instanceController.getInstance);

router.put('/:id', instanceController.updateInstance);

router.delete('/:id', instanceController.deleteInstance);

router.post('/:id/connect', instanceController.connectInstance);

router.get('/:id/qr', instanceController.getQRCode);

router.post('/:id/disconnect', instanceController.disconnectInstance);

router.post('/:id/restart', instanceController.restartInstance);

router.put('/:id/webhook', instanceController.updateWebhook);

export default router;
