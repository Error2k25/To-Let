import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getLandlordToken, getTenantToken } from '../helpers/app.js';

describe('Tenant Booking Applications & Cache Invalidation Integration Tests', () => {
  let app: FastifyInstance;
  let landlordToken: string;
  let tenantToken: string;
  let listingId: string;
  let bookingId: string;

  beforeAll(async () => {
    app = await createTestApp();
    landlordToken = await getLandlordToken(app);
    tenantToken = await getTenantToken(app);

    // Create a property listing for booking tests
    const listRes = await app.inject({
      method: 'POST',
      url: '/api/v1/listings',
      headers: { authorization: `Bearer ${landlordToken}` },
      payload: {
        title: 'Modern Loft for Booking Suite',
        description: 'Chic urban loft ready for tenant booking verification test.',
        propertyType: 'LOFT',
        address: '101 Pine Street, Apt 3',
        city: 'Chicago',
        rentAmount: 3200,
        bedrooms: 2,
        bathrooms: 2,
      },
    });
    const created = JSON.parse(listRes.body);
    listingId = created.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Booking Submission & Ownership Validations', () => {
    it('allows tenant to submit a rental booking request', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/bookings',
        headers: { authorization: `Bearer ${tenantToken}` },
        payload: {
          listingId,
          startDate: new Date(Date.now() + 86400000).toISOString(),
          note: 'Credit score 750, ready to sign lease.',
        },
      });
      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body.id).toBeDefined();
      expect(body.status).toBe('PENDING');
      expect(body.listingId).toBe(listingId);
      bookingId = body.id;
    });

    it('rejects duplicate pending application from same tenant with 409 Conflict', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/bookings',
        headers: { authorization: `Bearer ${tenantToken}` },
        payload: {
          listingId,
          startDate: new Date(Date.now() + 86400000).toISOString(),
          note: 'Duplicate application attempt.',
        },
      });
      expect(res.statusCode).toBe(409);
      expect(JSON.parse(res.body).message).toContain('already have a pending');
    });

    it('prevents landlord from applying for their own listing with 403 or 400', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/bookings',
        headers: { authorization: `Bearer ${landlordToken}` },
        payload: {
          listingId,
          startDate: new Date(Date.now() + 86400000).toISOString(),
          note: 'Landlord applying for own property.',
        },
      });
      expect([400, 403]).toContain(res.statusCode);
    });
  });

  describe('Viewing Bookings', () => {
    it('allows tenant to view their own rental applications', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/bookings/my-bookings',
        headers: { authorization: `Bearer ${tenantToken}` },
      });
      expect(res.statusCode).toBe(200);
      const bookings = JSON.parse(res.body);
      expect(bookings.some((b: any) => b.id === bookingId)).toBe(true);
    });

    it('allows landlord to view applications submitted for their listing', async () => {
      const res = await app.inject({
        method: 'GET',
        url: `/api/v1/bookings/listing/${listingId}`,
        headers: { authorization: `Bearer ${landlordToken}` },
      });
      expect(res.statusCode).toBe(200);
      const bookings = JSON.parse(res.body);
      expect(bookings.some((b: any) => b.id === bookingId)).toBe(true);
    });
  });

  describe('Status Updates & Automatic Cache Eviction', () => {
    it('allows landlord to approve booking and marks listing as RENTED', async () => {
      // Warm up listing search cache first
      await app.inject({ method: 'GET', url: '/api/v1/listings' });

      const res = await app.inject({
        method: 'PATCH',
        url: `/api/v1/bookings/${bookingId}/status`,
        headers: { authorization: `Bearer ${landlordToken}` },
        payload: { status: 'APPROVED' },
      });
      expect(res.statusCode).toBe(200);
      const updated = JSON.parse(res.body);
      expect(updated.status).toBe('APPROVED');

      // Verify listing status is now RENTED and isAvailable is false
      const listingRes = await app.inject({
        method: 'GET',
        url: `/api/v1/listings/${listingId}`,
      });
      const listingData = JSON.parse(listingRes.body);
      expect(listingData.status).toBe('RENTED');
      expect(listingData.isAvailable).toBe(false);
    });
  });
});
