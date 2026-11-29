import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getLandlordToken, getTenantToken } from '../helpers/app.js';

describe('MongoDB Inquiry Threads & Chat Integration Tests', () => {
  let app: FastifyInstance;
  let landlordToken: string;
  let tenantToken: string;
  let threadId: string;

  beforeAll(async () => {
    app = await createTestApp();
    landlordToken = await getLandlordToken(app);
    tenantToken = await getTenantToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows tenant to start an inquiry thread about a listing', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/inquiries',
      headers: { authorization: `Bearer ${tenantToken}` },
      payload: {
        listingId: 'sample-listing-1',
        message: 'Hello! Is private parking included with this apartment?',
      },
    });
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.id).toBeDefined();
    expect(body.listingId).toBe('sample-listing-1');
    expect(body.lastMessage).toBe('Hello! Is private parking included with this apartment?');
    threadId = body.id;
  });

  it('allows landlord to reply to the inquiry thread', async () => {
    const res = await app.inject({
      method: 'POST',
      url: `/api/v1/inquiries/thread/${threadId}/messages`,
      headers: { authorization: `Bearer ${landlordToken}` },
      payload: {
        message: 'Yes, an underground reserved parking space is included in the rent.',
      },
    });
    expect(res.statusCode).toBe(201);
    const body = JSON.parse(res.body);
    expect(body.senderRole).toBe('LANDLORD');
    expect(body.message).toContain('underground reserved parking');
  });

  it('allows participant to retrieve full conversation thread with messages', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/v1/inquiries/thread/${threadId}`,
      headers: { authorization: `Bearer ${tenantToken}` },
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.id).toBe(threadId);
    expect(Array.isArray(body.messages)).toBe(true);
    expect(body.messages.length).toBeGreaterThanOrEqual(2);
    expect(body.messages[0].senderRole).toBe('TENANT');
    expect(body.messages[1].senderRole).toBe('LANDLORD');
  });

  it('lists user conversation threads', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/v1/inquiries/my-threads',
      headers: { authorization: `Bearer ${tenantToken}` },
    });
    expect(res.statusCode).toBe(200);
    const threads = JSON.parse(res.body);
    expect(Array.isArray(threads)).toBe(true);
    expect(threads.some((t: any) => t.id === threadId)).toBe(true);
  });
});
