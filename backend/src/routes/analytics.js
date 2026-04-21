import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/dashboard', analyticsController.getDashboard);

router.get('/messages', analyticsController.getMessagesAnalytics);

router.get('/contacts', analyticsController.getContactsAnalytics);

router.get('/ai', analyticsController.getAIAnalytics);

export default router;
