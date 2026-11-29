import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getTenantToken } from '../helpers/app.js';

describe('User Self-Service Profile Integration Tests', () => {
  let app: FastifyInstance;
  let tenantToken: string;

  beforeAll(async () => {
    app = await createTestApp();
    tenantToken = await getTenantToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('retrieves user profile via GET /api/v1/users/profile', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/users/profile',
      headers: { authorization: `Bearer ${tenantToken}` },
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.email).toBe('tenant@tolet.com');
    expect(body.role).toBe('TENANT');
  });

  it('updates profile fields via PUT /api/v1/users/profile', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/api/v1/users/profile',
      headers: { authorization: `Bearer ${tenantToken}` },
      payload: {
        firstName: 'AliceUpdated',
        lastName: 'TenantUpdated',
      },
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.firstName).toBe('AliceUpdated');
    expect(body.lastName).toBe('TenantUpdated');

    // Restore original profile
    await app.inject({
      method: 'PUT',
      url: '/api/v1/users/profile',
      headers: { authorization: `Bearer ${tenantToken}` },
      payload: {
        firstName: 'Alice',
        lastName: 'Tenant',
      },
    });
  });
});
