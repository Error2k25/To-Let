import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getAdminToken, getTenantToken, getLandlordToken } from '../helpers/app.js';

describe('Admin Namespace & RBAC Encapsulation Integration Tests', () => {
  let app: FastifyInstance;
  let adminToken: string;
  let tenantToken: string;
  let landlordToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    adminToken = await getAdminToken(app);
    tenantToken = await getTenantToken(app);
    landlordToken = await getLandlordToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Dedicated Admin Login (/api/v1/admin/login)', () => {
    it('authenticates system administrator and returns admin token', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/admin/login',
        payload: { email: 'admin@tolet.com', password: 'Admin@123456' },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.token).toBeDefined();
      expect(body.user.role).toBe('ADMIN');
    });

    it('rejects regular tenant user attempting admin login with 403 Forbidden', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/admin/login',
        payload: { email: 'tenant@tolet.com', password: 'Tenant@123456' },
      });
      expect(res.statusCode).toBe(403);
      expect(JSON.parse(res.body).message).toContain('Administrator privileges required');
    });

    it('rejects landlord user attempting admin login with 403 Forbidden', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/admin/login',
        payload: { email: 'landlord@tolet.com', password: 'Landlord@123456' },
      });
      expect(res.statusCode).toBe(403);
    });
  });

  describe('Route Segregation & Encapsulation Hooks', () => {
    it('blocks tenant from accessing /api/v1/admin/users with 403', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/users',
        headers: { authorization: `Bearer ${tenantToken}` },
      });
      expect(res.statusCode).toBe(403);
    });

    it('blocks landlord from accessing /api/v1/admin/users with 403', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/users',
        headers: { authorization: `Bearer ${landlordToken}` },
      });
      expect(res.statusCode).toBe(403);
    });

    it('allows administrator to access /api/v1/admin/users', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/users',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.items.length).toBeGreaterThanOrEqual(3);
      expect(body.total).toBeGreaterThanOrEqual(3);
    });
  });

  describe('User Management & Status Moderation', () => {
    let targetUserId = '';

    beforeAll(async () => {
      const usersRes = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/users?limit=50',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      const data = JSON.parse(usersRes.body);
      targetUserId = data.items[0].id;
    });

    it('updates user activation status', async () => {
      // Deactivate
      const deactRes = await app.inject({
        method: 'PATCH',
        url: `/api/v1/admin/users/${targetUserId}/status`,
        headers: { authorization: `Bearer ${adminToken}` },
        payload: { isActive: false },
      });
      expect(deactRes.statusCode).toBe(200);
      expect(JSON.parse(deactRes.body).isActive).toBe(false);

      // Reactivate
      const reactRes = await app.inject({
        method: 'PATCH',
        url: `/api/v1/admin/users/${targetUserId}/status`,
        headers: { authorization: `Bearer ${adminToken}` },
        payload: { isActive: true },
      });
      expect(reactRes.statusCode).toBe(200);
      expect(JSON.parse(reactRes.body).isActive).toBe(true);
    });

    it('updates user role via PATCH /api/v1/admin/users/:id/role', async () => {
      const res = await app.inject({
        method: 'PATCH',
        url: `/api/v1/admin/users/${targetUserId}/role`,
        headers: { authorization: `Bearer ${adminToken}` },
        payload: { roleName: 'LANDLORD' },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.user.role).toBe('LANDLORD');
    });
  });

  describe('Roles & Dynamic RBAC Management', () => {
    const customRoleName = `TEST_ROLE_${Date.now()}`;
    let createdRoleId = '';

    it('lists all system roles with assigned permissions', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/roles',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(200);
      const roles = JSON.parse(res.body);
      expect(roles.some((r: any) => r.name === 'ADMIN')).toBe(true);
      expect(roles.some((r: any) => r.name === 'LANDLORD')).toBe(true);
      expect(roles.some((r: any) => r.name === 'TENANT')).toBe(true);
    });

    it('creates a custom role with permissions', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/admin/roles',
        headers: { authorization: `Bearer ${adminToken}` },
        payload: {
          name: customRoleName,
          description: 'Automated test custom role',
          permissionNames: ['listing:read', 'inquiry:read'],
        },
      });
      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body.name).toBe(customRoleName);
      createdRoleId = body.id;
    });

    it('lists system permissions', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/permissions',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(200);
      const permissions = JSON.parse(res.body);
      expect(permissions.length).toBeGreaterThan(10);
    });
  });

  describe('Platform Listing Moderation', () => {
    it('lists all platform listings for moderation', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/listings',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.items).toBeDefined();
    });
  });

  describe('MongoDB Audit Logs', () => {
    it('allows admin to query administrative audit logs from MongoDB', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/admin/audit-logs',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(Array.isArray(body.items)).toBe(true);
      expect(typeof body.total).toBe('number');
    });
  });
});
