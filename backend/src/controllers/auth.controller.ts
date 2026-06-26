import type { Response } from 'express';

import { asyncHandler } from '@/utils/asyncHandler.util.js';
import type {
  SignInInput,
  SignUpInput,
} from '@/validations/auth.validation.js';
import type { TypedRequest } from '@/types/express.type.js';
import { HTTPSTATUS } from '@/utils/http.util.js';
import { apiResponse } from '@/utils/apiResponse.util.js';
import { setAuthCookie, signIn, signUp } from '@/services/auth.service.js';

export const signInController = asyncHandler(
  async (req: TypedRequest<SignInInput>, res: Response): Promise<void> => {
    const { user, token } = await signIn(req.body);

    setAuthCookie(res, token);

    res
      .status(HTTPSTATUS.OK)
      .json(apiResponse(HTTPSTATUS.OK, user, 'Sign in successfully'));
  },
);

export const signUpController = asyncHandler(
  async (req: TypedRequest<SignUpInput>, res: Response): Promise<void> => {
    const { user, token } = await signUp(req.body);

    setAuthCookie(res, token);

    res
      .status(HTTPSTATUS.CREATED)
      .json(apiResponse(HTTPSTATUS.CREATED, user, 'Sign up successfully'));
  },
);
