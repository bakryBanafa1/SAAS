import { Router } from 'express';
import { body } from 'express-validator';
import * as promptController from '../controllers/promptController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = Router();

router.use(authenticate);

router.get('/', promptController.listPrompts);

router.post('/templates', promptController.getPromptTemplates);

router.post('/',
  body('name').trim().isLength({ min: 2 }),
  body('systemPrompt').trim().isLength({ min: 10 }),
  validate,
  promptController.createPrompt
);

router.get('/:id', promptController.getPrompt);

router.put('/:id', promptController.updatePrompt);

router.delete('/:id', promptController.deletePrompt);

router.post('/:id/test',
  body('testMessage').trim().isLength({ min: 1 }),
  validate,
  promptController.testPrompt
);

export default router;
