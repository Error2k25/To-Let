import pino from 'pino';
import { env } from '../config/env.js';

/**
 * Creates Pino logger configuration.
 * Uses asynchronous stream in production for maximum throughput without blocking event loop.
 * Explicit rule: Logs are purely streamed to stdout/stderr and NEVER written to databases.
 */
export function createLoggerConfig() {
  if (process.env.NODE_ENV === 'test' || env.NODE_ENV === 'test') {
    return {
      level: 'silent',
    };
  }

  if (env.NODE_ENV === 'development') {
    return {
      level: 'debug',
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
      redact: ['req.headers.authorization', 'password', 'token'],
    };
  }

  return {
    level: 'info',
    redact: ['req.headers.authorization', 'password', 'token'],
    stream: pino.destination({ sync: false, minLength: 4096 }),
  };
}
