import { Router } from 'express';
import * as workflowController from '../controllers/workflowController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', workflowController.listWorkflows);

router.post('/', workflowController.createWorkflow);

router.get('/:id', workflowController.getWorkflow);

router.put('/:id', workflowController.updateWorkflow);

router.delete('/:id', workflowController.deleteWorkflow);

router.post('/:id/test', workflowController.testWorkflow);

router.post('/:id/trigger', workflowController.triggerWorkflow);

export default router;
