import http from 'http';

import { dbConnect, dbDisconnect } from '@/db/connection.js';
import envConfig from '@/config/env.config.js';
import { Logger } from '@/config/logger.config.js';

import app from './app.js';

const server = http.createServer(app);
const PORT = envConfig.PORT;
const logger = Logger.getInstance();

const startServer = async () => {
  try {
    await dbConnect();
    logger.info('Database Connected');

    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });

    // server = app.listen(envConfig.PORT, (err) => {
    //   if (err) {
    //     // this will catch errors like EADDRINUSE
    //     logger.error(
    //       `Critical: Server failed to bind to port ${envConfig.PORT}`,
    //       err,
    //     );
    //     process.exit(1);
    //   }
    //   logger.info(`Server running on port ${envConfig.PORT}`);
    // });
  } catch (error) {
    if (error instanceof Error) {
      logger.error(`Server START Error: ${error.message}`, {
        stack: error.stack,
      });
    } else {
      logger.error('Server START Error: Unknown error', { error });
    }

    process.exit(1);
  }
};

const handleServerShutdown = async () => {
  try {
    logger.info('Server shutdown initiated...');

    // Promisify server.close() so we can properly await it
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });

    logger.info('HTTP server closed');

    await dbDisconnect();
    logger.info('DB disconnected');

    Logger.reset();
    process.exit(0);
  } catch (error) {
    logger.error('Server shutdown error', {
      err: error instanceof Error ? error : new Error(String(error)),
    });
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  void handleServerShutdown();
});

process.on('SIGINT', () => {
  void handleServerShutdown();
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.message}`, { stack: error.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason}`);
  process.exit(1);
});

// start the server
void startServer();
