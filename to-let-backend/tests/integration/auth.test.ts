import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getLandlordToken, getTenantToken } from '../helpers/app.js';

describe('Authentication & User Lifecycle Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Login & Role Access', () => {
    it('succeeds for valid seeded Landlord credentials', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: 'landlord@tolet.com', password: 'Landlord@123456' },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.token).toBeDefined();
      expect(body.user.email).toBe('landlord@tolet.com');
      expect(body.user.role).toBe('LANDLORD');
    });

    it('succeeds for valid seeded Tenant credentials', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: 'tenant@tolet.com', password: 'Tenant@123456' },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.token).toBeDefined();
      expect(body.user.email).toBe('tenant@tolet.com');
      expect(body.user.role).toBe('TENANT');
    });

    it('rejects invalid email or password with 401 Unauthorized', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: 'landlord@tolet.com', password: 'WrongPassword' },
      });
      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body).message).toBe('Invalid email or password');
    });
  });

  describe('Authenticated Profile & Dynamic RBAC (GET /api/v1/auth/me)', () => {
    it('returns profile and dynamic permissions for authenticated landlord', async () => {
      const landlordToken = await getLandlordToken(app);
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/auth/me',
        headers: { authorization: `Bearer ${landlordToken}` },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.firstName).toBe('John');
      expect(body.lastName).toBe('Landlord');
      expect(body.role).toBe('LANDLORD');
      expect(body.permissions).toContain('listing:create');
      expect(body.permissions).toContain('listing:read');
    });

    it('rejects unauthenticated requests with 401 Unauthorized', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/auth/me',
      });
      expect(res.statusCode).toBe(401);
    });
  });

  describe('User Registration & SMS Verification Flow', () => {
    const testPhone = `+1555${Math.floor(1000000 + Math.random() * 9000000)}`;
    const testEmail = `newuser.${Date.now()}@example.com`;
    let generatedOtp = '';

    it('rejects registration attempting ADMIN role with 400 or 403', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          firstName: 'Hacker',
          lastName: 'Admin',
          email: `hacker.${Date.now()}@example.com`,
          phone: '+15559998888',
          password: 'Password@123',
          role: 'ADMIN',
        },
      });
      expect([400, 403]).toContain(res.statusCode);
    });

    it('registers a new tenant with isVerified=false and sends SMS OTP', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          firstName: 'Jane',
          lastName: 'Doe',
          email: testEmail,
          phone: testPhone,
          password: 'Password@1234',
          role: 'TENANT',
        },
      });
      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body.isVerified).toBe(false);
      expect(body.phone).toBe(testPhone);

      // Verify OTP was saved in Redis
      const storedOtpRaw = await app.redis.get(`otp:reg:${testPhone}`);
      expect(storedOtpRaw).toBeDefined();
      const payload = JSON.parse(storedOtpRaw!);
      expect(payload.otp).toHaveLength(6);
      generatedOtp = payload.otp;
    });

    it('rejects duplicate email with 409 Conflict', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          firstName: 'Duplicate',
          lastName: 'Email',
          email: testEmail,
          phone: '+15550009999',
          password: 'Password@1234',
        },
      });
      expect(res.statusCode).toBe(409);
    });

    it('rejects duplicate phone with 409 Conflict', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          firstName: 'Duplicate',
          lastName: 'Phone',
          email: `unique.${Date.now()}@example.com`,
          phone: testPhone,
          password: 'Password@1234',
        },
      });
      expect(res.statusCode).toBe(409);
    });

    it('prevents unverified users from logging in with 403 Forbidden', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: testEmail, password: 'Password@1234' },
      });
      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body).message).toContain('verified');
    });

    it('rejects invalid OTP with 400 Bad Request and tracks attempts', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-otp',
        payload: { phone: testPhone, otp: '000000' },
      });
      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).message).toContain('attempt(s) remaining');
    });

    it('throttles immediate OTP resend with 429 Too Many Requests', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/resend-otp',
        payload: { phone: testPhone },
      });
      expect(res.statusCode).toBe(429);
      expect(JSON.parse(res.body).message).toContain('Please wait');
    });

    it('verifies valid OTP, marks account verified, and issues access token', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-otp',
        payload: { phone: testPhone, otp: generatedOtp },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.token).toBeDefined();
      expect(body.user.isVerified).toBe(true);
      expect(body.user.firstName).toBe('Jane');
      expect(body.user.lastName).toBe('Doe');
    });

    it('allows verified user to log in successfully', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: testEmail, password: 'Password@1234' },
      });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).token).toBeDefined();
    });
  });

  describe('Token Revocation & Logout (Redis Blocklist)', () => {
    it('revokes JWT access token on logout and blocks subsequent calls', async () => {
      const tenantToken = await getTenantToken(app);

      // Verify token initially works
      const profileBefore = await app.inject({
        method: 'GET',
        url: '/api/v1/auth/me',
        headers: { authorization: `Bearer ${tenantToken}` },
      });
      expect(profileBefore.statusCode).toBe(200);

      // Logout
      const logoutRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/logout',
        headers: { authorization: `Bearer ${tenantToken}` },
      });
      expect(logoutRes.statusCode).toBe(200);
      expect(JSON.parse(logoutRes.body).message).toContain('revoked');

      // Subsequent access with revoked token is rejected with 401
      const profileAfter = await app.inject({
        method: 'GET',
        url: '/api/v1/auth/me',
        headers: { authorization: `Bearer ${tenantToken}` },
      });
      expect(profileAfter.statusCode).toBe(401);
      expect(JSON.parse(profileAfter.body).message).toBe('Token has been revoked');
    });
  });

  describe('SMS Forgot Password & Reset Password Flow', () => {
    const tempPhone = `+1555${Math.floor(1000000 + Math.random() * 9000000)}`;
    const tempEmail = `resetuser.${Date.now()}@example.com`;

    beforeAll(async () => {
      // Create and verify user for password reset tests
      await app.inject({
        method: 'POST',
        url: '/api/v1/auth/register',
        payload: {
          firstName: 'Reset',
          lastName: 'User',
          email: tempEmail,
          phone: tempPhone,
          password: 'OldPassword@123',
          role: 'TENANT',
        },
      });

      const otpRaw = await app.redis.get(`otp:reg:${tempPhone}`);
      const { otp } = JSON.parse(otpRaw!);
      await app.inject({
        method: 'POST',
        url: '/api/v1/auth/verify-otp',
        payload: { phone: tempPhone, otp },
      });
    });

    it('returns 404 for non-existent phone number in forgot-password', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/forgot-password',
        payload: { phone: '+15550000000' },
      });
      expect(res.statusCode).toBe(404);
    });

    it('dispatches reset OTP for registered user', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/forgot-password',
        payload: { phone: tempPhone },
      });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).message).toContain('sent to your phone');

      const resetOtpRaw = await app.redis.get(`otp:reset:${tempPhone}`);
      expect(resetOtpRaw).toBeDefined();
      const payload = JSON.parse(resetOtpRaw!);
      expect(payload.otp).toHaveLength(6);
    });

    it('enforces 60-second cooldown on repeated forgot-password requests', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/forgot-password',
        payload: { phone: tempPhone },
      });
      expect(res.statusCode).toBe(429);
      expect(JSON.parse(res.body).message).toContain('Please wait');
    });

    it('rejects invalid OTP during reset-password', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/reset-password',
        payload: {
          phone: tempPhone,
          otp: '000000',
          newPassword: 'BrandNewPassword@456',
        },
      });
      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).message).toContain('attempt(s) remaining');
    });

    it('resets password with valid OTP and enables login with new password', async () => {
      const resetOtpRaw = await app.redis.get(`otp:reset:${tempPhone}`);
      const { otp } = JSON.parse(resetOtpRaw!);

      const resetRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/reset-password',
        payload: {
          phone: tempPhone,
          otp,
          newPassword: 'BrandNewPassword@456',
        },
      });
      expect(resetRes.statusCode).toBe(200);

      // Old password fails
      const oldLoginRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: tempEmail, password: 'OldPassword@123' },
      });
      expect(oldLoginRes.statusCode).toBe(401);

      // New password succeeds
      const newLoginRes = await app.inject({
        method: 'POST',
        url: '/api/v1/auth/login',
        payload: { email: tempEmail, password: 'BrandNewPassword@456' },
      });
      expect(newLoginRes.statusCode).toBe(200);
      expect(JSON.parse(newLoginRes.body).token).toBeDefined();
    });
  });
});
