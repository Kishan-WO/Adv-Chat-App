/* eslint-disable @typescript-eslint/no-extraneous-class */
/* eslint-disable @typescript-eslint/dot-notation */

import * as os from 'os';
import path from 'path';
import fs from 'fs';
import { type IncomingMessage, type ServerResponse } from 'http';

import {
  createLogger,
  format,
  transports,
  type Logger as WinstonLogger,
} from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import morgan, { type Options } from 'morgan';

import { getRequestId } from '@/context/requestContext.js';

const { combine, timestamp, json, colorize, printf, errors } = format;

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DEFAULT_LEVEL = IS_PRODUCTION ? 'info' : 'debug';
const EFFECTIVE_LEVEL = process.env.LOG_LEVEL ?? DEFAULT_LEVEL;
const LOG_DIR = path.resolve('logs');
const ROTATE_BASE = {
  datePattern: 'YYYY-MM-DD',
  zippedArchive: true,
  maxSize: '20m',
  maxFiles: '30d',
};

type ConsoleTransportType = typeof transports.Console;

if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const injectRequestId = () =>
  format((info) => {
    const rid = getRequestId();
    if (rid) info['requestId'] = rid;
    return info;
  })();

const serializeErrors = () =>
  format((info) => {
    if (info['err'] instanceof Error) {
      const err = info['err'] as NodeJS.ErrnoException;
      info['err'] = {
        message: err.message,
        stack: err.stack,
        code: err.code,
        ...(err as unknown as Record<string, unknown>),
      };
    }
    return info;
  })();

const enrichMeta = () =>
  format((info) => {
    info['host'] = os.hostname();
    info['pid'] = process.pid;
    info['env'] = process.env.NODE_ENV ?? 'development';
    return info;
  })();

const levelFilter = (targetLevel: string) =>
  format((info) => (info.level === targetLevel ? info : false))();

const prodFormat = () =>
  combine(
    errors({ stack: true }),
    timestamp(),
    injectRequestId(),
    serializeErrors(),
    enrichMeta(),
    json(),
  );

const devFormat = () =>
  combine(
    colorize({ all: true }),
    timestamp({ format: 'HH:mm:ss' }),
    errors({ stack: true }),
    injectRequestId(),
    serializeErrors(),
    printf(({ timestamp, level, message, stack, requestId, ...meta }) => {
      const rid = requestId ? ` [${requestId as string}]` : '';
      const metaStr = Object.keys(meta).length
        ? ` ${JSON.stringify(meta)}`
        : '';
      const stackStr = stack ? `\n${stack as string}` : '';
      return `${timestamp as string}${rid} ${level}: ${message as string}${metaStr}${stackStr}`;
    }),
  );

function buildRotateTransport(
  level: string,
  filename: string,
  extra: Record<string, unknown> = {},
): DailyRotateFile {
  return new DailyRotateFile({
    ...ROTATE_BASE,
    filename: path.join(LOG_DIR, filename),
    level,
    format: combine(levelFilter(level), prodFormat()),
    ...extra,
  });
}

function buildExceptionTransport(filename: string): DailyRotateFile {
  return new DailyRotateFile({
    ...ROTATE_BASE,
    filename: path.join(LOG_DIR, filename),
    format: prodFormat(),
  });
}

function buildAllTransports(opts: {
  level: string;
  disableConsole?: boolean;
  disableFiles?: boolean;
}): (ConsoleTransportType | DailyRotateFile)[] {
  const list: (ConsoleTransportType | DailyRotateFile)[] = [];

  if (!opts.disableConsole) {
    list.push(
      new transports.Console({
        level: opts.level,
        format: IS_PRODUCTION ? prodFormat() : devFormat(),
      }),
    );
  }

  if (!opts.disableFiles) {
    list.push(
      buildRotateTransport('http', 'http-%DATE%.log'),
      buildRotateTransport('info', 'info-%DATE%.log'),
      buildRotateTransport('warn', 'warn-%DATE%.log'),
      buildRotateTransport('error', 'error-%DATE%.log'),
    );
  }

  return list;
}

interface LoggerOpts {
  level?: string;
  disableConsole?: boolean;
  disableFiles?: boolean;
}

let _instance: WinstonLogger | null = null;

export class Logger {
  static getInstance(opts: LoggerOpts = {}): WinstonLogger {
    if (_instance) return _instance;

    const level = opts.level ?? EFFECTIVE_LEVEL;

    const logger = createLogger({
      level,
      exitOnError: false,
      transports: buildAllTransports({
        level,
        disableConsole: opts.disableConsole,
        disableFiles: opts.disableFiles ?? shouldDisableFileLogs(),
      }),
      exceptionHandlers: [buildExceptionTransport('exceptions-%DATE%.log')],
      rejectionHandlers: [buildExceptionTransport('rejections-%DATE%.log')],
    });

    logger.debug('Logger initialised', { level, pid: process.pid });
    _instance = logger;
    return _instance;
  }

  static reset(): void {
    if (_instance) {
      _instance.close();
      _instance = null;
    }
  }

  static child(
    meta: Record<string, unknown>,
    parent?: WinstonLogger,
  ): WinstonLogger {
    return (parent ?? Logger.getInstance()).child(meta);
  }

  static getHttpLogger(opts: LoggerOpts = {}) {
    const logger = Logger.getInstance(opts);
    const stream = { write: (msg: string) => logger.http(msg.trim()) };

    const skip = IS_PRODUCTION
      ? () => false
      : (req: IncomingMessage) => req.url === '/health';

    const fmt = IS_PRODUCTION
      ? ':remote-addr ":method :url HTTP/:http-version" :status :res[content-length] :response-time ms ":referrer" ":user-agent" :req[x-request-id]'
      : ':method :url :status :res[content-length] - :response-time ms';

    const option: Options<IncomingMessage, ServerResponse> = { stream, skip };
    return morgan(fmt, option);
  }
}

function shouldDisableFileLogs(): boolean {
  return (
    process.env.KUBERNETES_SERVICE_HOST !== undefined ||
    process.env.PM2_HOME !== undefined ||
    process.env.AWS_LAMBDA_FUNCTION_NAME !== undefined ||
    process.env.FUNCTION_NAME !== undefined ||
    process.env.K_SERVICE !== undefined ||
    process.env.CI !== undefined
  );
}

// Example for child logging

// import { Logger } from "./logger.config";

// All lines from this logger carry { module: "PaymentService" }
// const logger = Logger.child({ module: "PaymentService" });

// export async function chargeCard(amount: number) {
//   logger.info("Charging card", { amount });
// }
