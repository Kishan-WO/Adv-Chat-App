import { Router } from 'express';

import {
  signInController,
  signUpController,
} from '@/controllers/auth.controller.js';
import { validate } from '@/middlewares/validate.middleware.js';
import { signInSchema, signUpSchema } from '@/validations/auth.validation.js';

const router = Router();

router.post('/signin', validate({ body: signInSchema }), signInController);

router.post('/signup', validate({ body: signUpSchema }), signUpController);

export default router;
