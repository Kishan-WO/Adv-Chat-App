import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';

import { corsConfig } from '@/config/cors.config.js';
import authRoutes from '@/routes/auth.route.js';
import { globalErrorHandler } from '@/middlewares/globalErrorHandler.middleware.js';
import { authenticate } from '@/middlewares/authenticate.middleware.js';
import { requestIdMiddleware } from '@/middlewares/requestId.middleware.js';
import { Logger } from '@/config/logger.config.js';

const app = express();

app.use(requestIdMiddleware);

app.use(cors(corsConfig));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(helmet());

app.use(Logger.getHttpLogger());

app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const statusMap = [
    'disconnected',
    'connected',
    'connecting',
    'disconnecting',
  ];

  res.status(200).json({
    message: 'API is live',
    status: 'OK',
    timestamp: new Date().toISOString(),
    mongodb: {
      status: statusMap[dbStatus],
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    },
  });
});

app.get('/me', authenticate, (req, res) => {
  res.status(200).json({ user: req.user });
});

app.use('/api/auth', authRoutes);

app.use(globalErrorHandler);

export default app;
