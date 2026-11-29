import 'dotenv/config';
import { Type, type Static } from '@sinclair/typebox';

export const EnvSchema = Type.Object({
  NODE_ENV: Type.Union([
    Type.Literal('development'),
    Type.Literal('production'),
    Type.Literal('test'),
  ], { default: 'development' }),
  PORT: Type.Integer({ default: 3000 }),
  HOST: Type.String({ default: '0.0.0.0' }),
  DATABASE_URL: Type.String({ minLength: 1 }),
  MONGODB_URL: Type.String({ minLength: 1 }),
  REDIS_URL: Type.String({ minLength: 1 }),
  JWT_SECRET: Type.String({ minLength: 16 }),
  JWT_EXPIRES_IN: Type.String({ default: '1d' }),
  RATE_LIMIT_MAX: Type.Integer({ default: 100 }),
  RATE_LIMIT_TIME_WINDOW: Type.String({ default: '1 minute' }),
  REGISTERCAMP_API_TOKEN: Type.Optional(Type.String()),
  REGISTERCAMP_SENDER_ID: Type.Optional(Type.String()),
  REGISTERCAMP_API_URL: Type.String({ default: 'https://sms.registercamp.com/api/v1/send-sms.php' }),
  OTP_EXPIRY_SECONDS: Type.Integer({ default: 600 }),
  OTP_RESEND_COOLDOWN_SECONDS: Type.Integer({ default: 60 }),
});

export type EnvConfig = Static<typeof EnvSchema>;

export function loadConfig(): EnvConfig {
  const env = {
    NODE_ENV: (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development',
    PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
    HOST: process.env.HOST || '0.0.0.0',
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgrespassword@localhost:5432/tolet_db?schema=public',
    MONGODB_URL: process.env.MONGODB_URL || 'mongodb://localhost:27017/tolet_db',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
    JWT_SECRET: process.env.JWT_SECRET || 'super-secret-jwt-key-change-this-in-production-min-32-chars',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
    RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX ? parseInt(process.env.RATE_LIMIT_MAX, 10) : 100,
    RATE_LIMIT_TIME_WINDOW: process.env.RATE_LIMIT_TIME_WINDOW || '1 minute',
    REGISTERCAMP_API_TOKEN: process.env.REGISTERCAMP_API_TOKEN || undefined,
    REGISTERCAMP_SENDER_ID: process.env.REGISTERCAMP_SENDER_ID || undefined,
    REGISTERCAMP_API_URL: process.env.REGISTERCAMP_API_URL || 'https://sms.registercamp.com/api/v1/send-sms.php',
    OTP_EXPIRY_SECONDS: process.env.OTP_EXPIRY_SECONDS ? parseInt(process.env.OTP_EXPIRY_SECONDS, 10) : 600,
    OTP_RESEND_COOLDOWN_SECONDS: process.env.OTP_RESEND_COOLDOWN_SECONDS ? parseInt(process.env.OTP_RESEND_COOLDOWN_SECONDS, 10) : 60,
  };

  return env;
}

export const env = loadConfig();
