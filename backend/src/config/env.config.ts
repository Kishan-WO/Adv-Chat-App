import dotenv from 'dotenv';
import { z } from 'zod';
import { type SignOptions } from 'jsonwebtoken';

import { Logger } from './logger.config.js';

const logger = Logger.getInstance();

const envFile =
  process.env.NODE_ENV === 'production'
    ? '.env.production'
    : '.env.development';
dotenv.config({ path: envFile });

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z.enum(['development', 'production']).default('development'),

  MONGO_URI: z.string(),

  CLIENT_ORIGIN: z.url(),

  WHITELIST_ORIGINS: z
    .string()
    .default('')
    .transform((val) => (val ? val.split(',').map((v) => v.trim()) : [])),

  JWT_SECRET: z.string(),

  JWT_EXPIRES_IN: z.string().default('7d') as z.ZodType<
    SignOptions['expiresIn']
  >,
});

type EnvConfig = z.infer<typeof envSchema>;

let envConfig: EnvConfig;

try {
  envConfig = envSchema.parse(process.env);
} catch (error: unknown) {
  if (error instanceof z.ZodError) {
    logger.error('Invalid environment variables');
    logger.error(JSON.stringify(z.treeifyError(error), null, 2));
  } else if (error instanceof Error) {
    logger.error(error.message);
  } else {
    logger.error('Unknown error while parsing environment variables', {
      error,
    });
  }

  process.exit(1);
}

export default envConfig;
export type { EnvConfig };
