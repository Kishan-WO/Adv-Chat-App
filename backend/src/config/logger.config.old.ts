import fs from 'fs';
import path from 'path';

import winston from 'winston';

import envConfig from './env.config.js';

const { createLogger, transports, format } = winston;

const env: string = envConfig.NODE_ENV;

const logDir: string = path.join(process.cwd(), 'logs');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const logLevel: string = env === 'production' ? 'info' : 'debug';

const logger: winston.Logger = createLogger({
  level: logLevel,
  format: format.combine(
    format.timestamp({
      format: 'DD-MM-YYYY hh:mm:ss A',
    }),
    format.errors({ stack: true }),
    format.printf((info) => {
      const { timestamp, level, message, stack } =
        info as winston.Logform.TransformableInfo & {
          timestamp?: string;
          stack?: string;
        };

      return stack
        ? `${timestamp} - ${level}: ${stack}`
        : `${timestamp} - ${level}: ${message}`;
    }),
  ),
  transports: [
    new transports.Console({
      format: format.combine(format.colorize(), format.simple()),
    }),
    new transports.File({
      filename: path.join(logDir, 'app.log'),
      maxsize: 5 * 1024 * 1024,
    }),
  ],
  exitOnError: false,
});

// Stream for HTTP logging (Morgan)
interface MorganStream {
  write: (message: string) => void;
}

const stream: MorganStream = {
  write(message: string): void {
    logger.info(message.trim());
  },
};

export { logger, stream };
export default logger;
