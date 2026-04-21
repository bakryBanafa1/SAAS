import { Router } from 'express';
import { body } from 'express-validator';
import * as broadcastController from '../controllers/broadcastController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import { broadcastLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(authenticate);

router.get('/', broadcastController.listBroadcasts);

router.post('/',
  body('instanceId').notEmpty(),
  body('name').trim().isLength({ min: 2 }),
  body('messageTemplate').trim().isLength({ min: 1 }),
  validate,
  broadcastController.createBroadcast
);

router.get('/:id', broadcastController.getBroadcast);

router.post('/:id/send', broadcastLimiter, broadcastController.startBroadcast);

router.post('/:id/pause', broadcastController.pauseBroadcast);

router.post('/:id/cancel', broadcastController.cancelBroadcast);

router.get('/:id/progress', broadcastController.getBroadcastProgress);

router.delete('/:id', broadcastController.deleteBroadcast);

export default router;
