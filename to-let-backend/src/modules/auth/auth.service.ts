import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { PrismaClient } from '@prisma/client';
import type { FastifyRedis } from '@fastify/redis';
import type { FastifyBaseLogger } from 'fastify';
import { env } from '../../config/env.js';
import type { AuditService } from '../../services/audit.service.js';
import type { SmsService } from '../../services/sms.service.js';
import type {
  RegisterBody,
  VerifyOtpBody,
  ResendOtpBody,
  LoginBody,
  ChangePasswordBody,
  ForgotPasswordBody,
  ResetPasswordBody,
} from './auth.schema.js';

export class AuthService {
  constructor(
    private prisma: PrismaClient,
    private redis: FastifyRedis,
    private smsService: SmsService,
    private auditService: AuditService,
    private logger: FastifyBaseLogger,
  ) {}

  async register(data: RegisterBody, ip?: string) {
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });

    if (existingEmail) {
      const error: any = new Error('Email is already registered');
      error.statusCode = 409;
      throw error;
    }

    const existingPhone = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (existingPhone) {
      const error: any = new Error('Phone number is already registered');
      error.statusCode = 409;
      throw error;
    }

    const roleName = data.role || 'TENANT';
    if ((roleName as string) === 'ADMIN') {
      const error: any = new Error('Cannot register as administrator');
      error.statusCode = 403;
      throw error;
    }

    const role = await this.prisma.role.findUnique({
      where: { name: roleName },
    });

    if (!role) {
      const error: any = new Error(`Role ${roleName} does not exist`);
      error.statusCode = 400;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user with single assigned role
    const user = await this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        isVerified: false,
        roleId: role.id,
      },
    });

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpData = JSON.stringify({ otp, attempts: 0, userId: user.id });

    // Store in Redis with TTL
    await this.redis.set(`otp:reg:${data.phone}`, otpData, 'EX', env.OTP_EXPIRY_SECONDS);
    // Set resend rate limit cooldown
    await this.redis.set(`ratelimit:otp:resend:${data.phone}`, '1', 'EX', env.OTP_RESEND_COOLDOWN_SECONDS);

    // Send SMS via SmsService
    await this.smsService.sendOtp(data.phone, otp);

    await this.auditService.logActivity({
      userId: user.id,
      action: 'USER_REGISTERED',
      resource: 'auth',
      details: { role: roleName, phone: data.phone },
      ip,
    });

    return {
      message: 'Registration successful. An SMS verification code has been sent to your phone.',
      userId: user.id,
      phone: user.phone,
      isVerified: false,
    };
  }

  async verifyOtp(data: VerifyOtpBody, ip?: string) {
    const cacheKey = `otp:reg:${data.phone}`;
    const stored = await this.redis.get(cacheKey);

    if (!stored) {
      const error: any = new Error('OTP has expired or is invalid. Please request a new code.');
      error.statusCode = 400;
      throw error;
    }

    const otpPayload = JSON.parse(stored) as { otp: string; attempts: number; userId: string };

    if (otpPayload.attempts >= 5) {
      await this.redis.del(cacheKey);
      const error: any = new Error('Maximum OTP verification attempts exceeded. Please request a new code.');
      error.statusCode = 429;
      throw error;
    }

    if (otpPayload.otp !== data.otp) {
      otpPayload.attempts += 1;
      const remainingTtl = await this.redis.ttl(cacheKey);
      if (remainingTtl > 0) {
        await this.redis.set(cacheKey, JSON.stringify(otpPayload), 'EX', remainingTtl);
      }
      const remaining = 5 - otpPayload.attempts;
      const error: any = new Error(`Invalid verification code. ${remaining} attempt(s) remaining.`);
      error.statusCode = 400;
      throw error;
    }

    // OTP verified successfully: mark user as verified in PostgreSQL
    const updatedUser = await this.prisma.user.update({
      where: { phone: data.phone },
      data: { isVerified: true },
      include: {
        role: true,
      },
    });

    // Evict OTP from Redis
    await this.redis.del(cacheKey);

    const roleName = updatedUser.role.name;

    await this.auditService.logActivity({
      userId: updatedUser.id,
      action: 'USER_PHONE_VERIFIED',
      resource: 'auth',
      details: { phone: data.phone },
      ip,
    });

    return {
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        phone: updatedUser.phone,
        isActive: updatedUser.isActive,
        isVerified: updatedUser.isVerified,
        role: roleName,
        createdAt: updatedUser.createdAt.toISOString(),
      },
      role: roleName,
    };
  }

  async resendOtp(data: ResendOtpBody) {
    const user = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (!user) {
      const error: any = new Error('User with this phone number was not found');
      error.statusCode = 404;
      throw error;
    }

    if (user.isVerified) {
      const error: any = new Error('Phone number is already verified. Please log in.');
      error.statusCode = 400;
      throw error;
    }

    const cooldownKey = `ratelimit:otp:resend:${data.phone}`;
    const cooldown = await this.redis.get(cooldownKey);
    if (cooldown) {
      const ttl = await this.redis.ttl(cooldownKey);
      const error: any = new Error(`Please wait ${ttl > 0 ? ttl : 60} seconds before requesting a new code.`);
      error.statusCode = 429;
      throw error;
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpData = JSON.stringify({ otp, attempts: 0, userId: user.id });

    await this.redis.set(`otp:reg:${data.phone}`, otpData, 'EX', env.OTP_EXPIRY_SECONDS);
    await this.redis.set(cooldownKey, '1', 'EX', env.OTP_RESEND_COOLDOWN_SECONDS);

    await this.smsService.sendOtp(data.phone, otp);

    return {
      message: 'A new verification code has been sent to your phone.',
    };
  }

  async login(data: LoginBody, ip?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
      include: {
        role: true,
      },
    });

    if (!user) {
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error: any = new Error('Account is deactivated. Please contact support.');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (!user.isVerified) {
      const error: any = new Error('Phone number is not verified. Please verify your phone number via SMS OTP before logging in.');
      error.statusCode = 403;
      error.requiresVerification = true;
      error.phone = user.phone;
      throw error;
    }

    const roleName = user.role.name;

    await this.auditService.logActivity({
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'auth',
      ip,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        isActive: user.isActive,
        isVerified: user.isVerified,
        role: roleName,
        createdAt: user.createdAt.toISOString(),
      },
      role: roleName,
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      const error: any = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const permissions = user.role.rolePermissions.map((rp) => rp.permission.name);

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      isActive: user.isActive,
      isVerified: user.isVerified,
      role: user.role.name,
      permissions,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async changePassword(userId: string, data: ChangePasswordBody, ip?: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      const error: any = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await bcrypt.compare(data.currentPassword, user.password);
    if (!isMatch) {
      const error: any = new Error('Incorrect current password');
      error.statusCode = 400;
      throw error;
    }

    const newHashed = await bcrypt.hash(data.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: newHashed },
    });

    await this.auditService.logActivity({
      userId,
      action: 'PASSWORD_CHANGED',
      resource: 'auth',
      ip,
    });
  }

  async forgotPassword(data: ForgotPasswordBody, ip?: string) {
    const user = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (!user) {
      const error: any = new Error('User with this phone number was not found');
      error.statusCode = 404;
      throw error;
    }

    if (!user.isActive) {
      const error: any = new Error('Account is deactivated. Please contact support.');
      error.statusCode = 403;
      throw error;
    }

    const cooldownKey = `ratelimit:otp:reset:${data.phone}`;
    const cooldown = await this.redis.get(cooldownKey);
    if (cooldown) {
      const ttl = await this.redis.ttl(cooldownKey);
      const error: any = new Error(`Please wait ${ttl > 0 ? ttl : 60} seconds before requesting a new code.`);
      error.statusCode = 429;
      throw error;
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpData = JSON.stringify({ otp, attempts: 0, userId: user.id });

    await this.redis.set(`otp:reset:${data.phone}`, otpData, 'EX', env.OTP_EXPIRY_SECONDS);
    await this.redis.set(cooldownKey, '1', 'EX', env.OTP_RESEND_COOLDOWN_SECONDS);

    await this.smsService.sendPasswordResetOtp(data.phone, otp);

    await this.auditService.logActivity({
      userId: user.id,
      action: 'PASSWORD_RESET_OTP_REQUESTED',
      resource: 'auth',
      details: { phone: data.phone },
      ip,
    });

    return {
      message: 'Password reset code has been sent to your phone.',
    };
  }

  async resetPassword(data: ResetPasswordBody, ip?: string) {
    const cacheKey = `otp:reset:${data.phone}`;
    const stored = await this.redis.get(cacheKey);

    if (!stored) {
      const error: any = new Error('Password reset code has expired or is invalid. Please request a new code.');
      error.statusCode = 400;
      throw error;
    }

    const otpPayload = JSON.parse(stored) as { otp: string; attempts: number; userId: string };

    if (otpPayload.attempts >= 5) {
      await this.redis.del(cacheKey);
      const error: any = new Error('Maximum verification attempts exceeded. Please request a new code.');
      error.statusCode = 429;
      throw error;
    }

    if (otpPayload.otp !== data.otp) {
      otpPayload.attempts += 1;
      const remainingTtl = await this.redis.ttl(cacheKey);
      if (remainingTtl > 0) {
        await this.redis.set(cacheKey, JSON.stringify(otpPayload), 'EX', remainingTtl);
      }
      const remaining = 5 - otpPayload.attempts;
      const error: any = new Error(`Invalid verification code. ${remaining} attempt(s) remaining.`);
      error.statusCode = 400;
      throw error;
    }

    const user = await this.prisma.user.findUnique({
      where: { phone: data.phone },
    });

    if (!user) {
      const error: any = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const newHashed = await bcrypt.hash(data.newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: newHashed },
    });

    // Delete the reset OTP from Redis
    await this.redis.del(cacheKey);

    await this.auditService.logActivity({
      userId: user.id,
      action: 'PASSWORD_RESET_SUCCESSFUL',
      resource: 'auth',
      details: { phone: data.phone },
      ip,
    });

    return {
      message: 'Password has been reset successfully. Please log in with your new password.',
    };
  }
}
