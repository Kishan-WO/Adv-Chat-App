/* eslint-disable @typescript-eslint/no-unused-vars */
import { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { HTTPSTATUS, ErrorCodeEnum } from '@/utils/http.util.js';
import { ApiError } from '@/utils/ApiError.util.js';
import { Logger } from '@/config/logger.config.js';

const logger = Logger.getInstance();

export const globalErrorHandler: ErrorRequestHandler = (
  error: unknown,
  req,
  res,
  _next,
) => {
  logger.error({
    message: error instanceof Error ? error.message : 'Unknown error',
    path: req.path,
    method: req.method,
    stack: error instanceof Error ? error.stack : undefined,
  });

  // Zod Error
  if (error instanceof ZodError) {
    const formattedErrors = error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));

    res.status(HTTPSTATUS.BAD_REQUEST).json({
      message: 'Validation failed',
      errorCode: ErrorCodeEnum.VALIDATION_ERROR,
      details: formattedErrors,
    });
    return;
  }

  // AppError
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      message: error.message,
      errorCode: error.errorCode,
      details: error.details ?? null,
    });
    return;
  }

  // Unknown Error
  res.status(HTTPSTATUS.INTERNAL_SERVER_ERROR).json({
    message: 'Internal Server Error',
    errorCode: ErrorCodeEnum.INTERNAL_SERVER_ERROR,
    details: error instanceof Error ? error.message : 'Unknown error',
  });
};
