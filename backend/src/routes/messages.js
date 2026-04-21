import { Router } from 'express';
import { body } from 'express-validator';
import * as messageController from '../controllers/messageController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/', messageController.listMessages);

router.post('/send',
  body('instanceId').notEmpty(),
  body('contactId').notEmpty(),
  body('content').notEmpty(),
  validate,
  messageController.sendMessage
);

router.get('/conversation/:contactId', messageController.getConversation);

router.get('/stats', messageController.getMessageStats);

export default router;
