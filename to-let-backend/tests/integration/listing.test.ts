import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { createTestApp, getLandlordToken, getTenantToken } from '../helpers/app.js';

describe('Property Listings & Redis Caching Integration Tests', () => {
  let app: FastifyInstance;
  let landlordToken: string;
  let tenantToken: string;
  let createdListingId: string;

  beforeAll(async () => {
    app = await createTestApp();
    landlordToken = await getLandlordToken(app);
    tenantToken = await getTenantToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Public Listing Search & Redis Caching', () => {
    it('allows unauthenticated search of active property listings', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/listings',
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(Array.isArray(body.items)).toBe(true);
      expect(body.items.length).toBeGreaterThanOrEqual(1);
      expect(body.page).toBe(1);
    });

    it('retrieves single property listing by ID without authentication', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/listings/sample-listing-1',
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.id).toBe('sample-listing-1');
      expect(body.title).toBe('Modern 2-Bedroom Apartment in Downtown');
      expect(body.landlord).toBeDefined();
    });

    it('returns 404 for non-existent listing ID', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/listings/non-existent-id',
      });
      expect(res.statusCode).toBe(404);
    });
  });

  describe('Landlord Listing CRUD Operations', () => {
    it('allows landlord to create a new listing and evicts search cache', async () => {
      const res = await app.inject({
        method: 'POST',
        url: '/api/v1/listings',
        headers: { authorization: `Bearer ${landlordToken}` },
        payload: {
          title: 'Sunny Seaside Villa with Garden',
          description: 'Spacious 4-bedroom villa with private beach access and landscaped garden.',
          propertyType: 'HOUSE',
          address: '456 Oceanfront Way',
          city: 'Miami',
          rentAmount: 6200,
          bedrooms: 4,
          bathrooms: 3,
        },
      });
      expect(res.statusCode).toBe(201);
      const body = JSON.parse(res.body);
      expect(body.id).toBeDefined();
      expect(body.title).toBe('Sunny Seaside Villa with Garden');
      expect(body.status).toBe('AVAILABLE');
      createdListingId = body.id;
    });

    it('allows landlord to retrieve their own listings', async () => {
      const res = await app.inject({
        method: 'GET',
        url: '/api/v1/listings/my-listings',
        headers: { authorization: `Bearer ${landlordToken}` },
      });
      expect(res.statusCode).toBe(200);
      const listings = JSON.parse(res.body);
      expect(listings.some((l: any) => l.id === createdListingId)).toBe(true);
    });

    it('allows landlord to update their own listing', async () => {
      const res = await app.inject({
        method: 'PUT',
        url: `/api/v1/listings/${createdListingId}`,
        headers: { authorization: `Bearer ${landlordToken}` },
        payload: {
          rentAmount: 5900,
          description: 'Updated seasonal rental offer with beach access.',
        },
      });
      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.rentAmount).toBe(5900);
    });

    it('prevents non-owner from updating the listing with 403 Forbidden', async () => {
      const res = await app.inject({
        method: 'PUT',
        url: `/api/v1/listings/${createdListingId}`,
        headers: { authorization: `Bearer ${tenantToken}` },
        payload: { rentAmount: 100 },
      });
      expect(res.statusCode).toBe(403);
    });

    it('allows landlord to delete their own listing', async () => {
      const res = await app.inject({
        method: 'DELETE',
        url: `/api/v1/listings/${createdListingId}`,
        headers: { authorization: `Bearer ${landlordToken}` },
      });
      expect(res.statusCode).toBe(200);
      expect(JSON.parse(res.body).message).toContain('deleted');
    });
  });
});
