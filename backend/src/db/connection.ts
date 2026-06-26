import mongoose from 'mongoose';

import { Logger } from '@/config/logger.config.js';
import envConfig from '@/config/env.config.js';

const logger = Logger.getInstance();

export const dbConnect = async () => {
  // const MONGO_URI = `mongodb://${envConfig.MONGO_USER}:${envConfig.MONGO_PASSWORD}@mongo:27017/${envConfig.DB_NAME}?authSource=admin`;

  try {
    const mongoDbConnection = await mongoose.connect(envConfig.MONGO_URI);

    logger.info(`Database Connected : ${mongoDbConnection.connection.host}`);
  } catch (error: unknown) {
    if (error instanceof Error) {
      logger.error(`Database Connection Error : ${error.message}`, {
        stack: error.stack,
      });
    } else {
      logger.error('Database Connection Error : Unknown error', { error });
    }
  }
};

export const dbDisconnect = async () => {
  try {
    await mongoose.disconnect();
    logger.info(`Database Disconnected`);
  } catch (error: unknown) {
    if (error instanceof Error) {
      logger.error(`Database Disconnection Error : ${error.message}`, {
        stack: error.stack,
      });
    } else {
      logger.error('Database Disconnection Error : Unknown error', { error });
    }
  }
};
