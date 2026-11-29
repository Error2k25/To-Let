import type { FastifyPluginAsync } from 'fastify';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { AuditService } from '../../services/audit.service.js';
import { SmsService } from '../../services/sms.service.js';
import {
  RegisterBodySchema,
  RegisterResponseSchema,
  VerifyOtpBodySchema,
  ResendOtpBodySchema,
  LoginBodySchema,
  ChangePasswordBodySchema,
  ForgotPasswordBodySchema,
  ResetPasswordBodySchema,
  AuthTokenResponseSchema,
  UserResponseSchema,
  GenericMessageResponseSchema,
} from './auth.schema.js';

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const smsService = new SmsService(fastify.log);
  const authService = new AuthService(fastify.prisma, fastify.redis, smsService, auditService, fastify.log);
  const controller = new AuthController(authService);

  // POST /api/v1/auth/register
  fastify.post('/register', {
    schema: {
      tags: ['Authentication'],
      summary: 'Register a new tenant or landlord user with SMS verification',
      body: RegisterBodySchema,
      response: {
        201: RegisterResponseSchema,
      },
    },
    handler: controller.register,
  });

  // POST /api/v1/auth/verify-otp
  fastify.post('/verify-otp', {
    schema: {
      tags: ['Authentication'],
      summary: 'Verify 6-digit SMS OTP to activate user and obtain access token',
      body: VerifyOtpBodySchema,
      response: {
        200: AuthTokenResponseSchema,
      },
    },
    handler: controller.verifyOtp,
  });

  // POST /api/v1/auth/resend-otp
  fastify.post('/resend-otp', {
    schema: {
      tags: ['Authentication'],
      summary: 'Resend SMS verification OTP with 60-second cooldown rate limit',
      body: ResendOtpBodySchema,
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    handler: controller.resendOtp,
  });

  // POST /api/v1/auth/login
  fastify.post('/login', {
    schema: {
      tags: ['Authentication'],
      summary: 'Authenticate user with email and password (enforces phone verification)',
      body: LoginBodySchema,
      response: {
        200: AuthTokenResponseSchema,
      },
    },
    handler: controller.login,
  });

  // GET /api/v1/auth/me
  fastify.get('/me', {
    schema: {
      tags: ['Authentication'],
      summary: 'Retrieve authenticated user profile and dynamic permissions',
      response: {
        200: UserResponseSchema,
      },
    },
    preHandler: [fastify.authenticate],
    handler: controller.me,
  });

  // POST /api/v1/auth/logout
  fastify.post('/logout', {
    schema: {
      tags: ['Authentication'],
      summary: 'Revoke the current access token instantly via Redis blocklist',
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    preHandler: [fastify.authenticate],
    handler: controller.logout,
  });

  // POST /api/v1/auth/change-password
  fastify.post('/change-password', {
    schema: {
      tags: ['Authentication'],
      summary: 'Change account password and revoke active token',
      body: ChangePasswordBodySchema,
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    preHandler: [fastify.authenticate],
    handler: controller.changePassword,
  });

  // POST /api/v1/auth/forgot-password
  fastify.post('/forgot-password', {
    schema: {
      tags: ['Authentication'],
      summary: 'Request password reset SMS OTP code',
      body: ForgotPasswordBodySchema,
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    handler: controller.forgotPassword,
  });

  // POST /api/v1/auth/reset-password
  fastify.post('/reset-password', {
    schema: {
      tags: ['Authentication'],
      summary: 'Reset account password with SMS OTP code',
      body: ResetPasswordBodySchema,
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    handler: controller.resetPassword,
  });
};
