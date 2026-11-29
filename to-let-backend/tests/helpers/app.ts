import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.js';

process.env.NODE_ENV = 'test';

export interface AuthTokens {
  adminToken: string;
  landlordToken: string;
  tenantToken: string;
}

let sharedApp: FastifyInstance | null = null;

/**
 * Creates and initializes a Fastify instance for testing.
 */
export async function createTestApp(): Promise<FastifyInstance> {
  process.env.NODE_ENV = 'test';
  const app = await buildApp();
  await app.ready();
  return app;
}

/**
 * Returns or creates a singleton Fastify test instance.
 */
export async function getSharedTestApp(): Promise<FastifyInstance> {
  if (!sharedApp) {
    sharedApp = await createTestApp();
  }
  return sharedApp;
}

/**
 * Closes the singleton test app if running.
 */
export async function closeSharedTestApp(): Promise<void> {
  if (sharedApp) {
    await sharedApp.close();
    sharedApp = null;
  }
}

/**
 * Retrieves authentication token for the seeded Administrator account.
 */
export async function getAdminToken(app: FastifyInstance): Promise<string> {
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: {
      email: 'admin@tolet.com',
      password: 'Admin@123456',
    },
  });
  if (res.statusCode !== 200) {
    throw new Error(`Failed to obtain admin token: ${res.body}`);
  }
  const body = JSON.parse(res.body);
  return body.token;
}

/**
 * Retrieves authentication token for the seeded Landlord account.
 */
export async function getLandlordToken(app: FastifyInstance): Promise<string> {
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: {
      email: 'landlord@tolet.com',
      password: 'Landlord@123456',
    },
  });
  if (res.statusCode !== 200) {
    throw new Error(`Failed to obtain landlord token: ${res.body}`);
  }
  const body = JSON.parse(res.body);
  return body.token;
}

/**
 * Retrieves authentication token for the seeded Tenant account.
 */
export async function getTenantToken(app: FastifyInstance): Promise<string> {
  const res = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: {
      email: 'tenant@tolet.com',
      password: 'Tenant@123456',
    },
  });
  if (res.statusCode !== 200) {
    throw new Error(`Failed to obtain tenant token: ${res.body}`);
  }
  const body = JSON.parse(res.body);
  return body.token;
}
