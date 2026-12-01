import type { FastifyPluginAsync } from 'fastify';
import { ListingService } from './listing.service.js';
import { ListingController } from './listing.controller.js';
import { CacheService } from '../../services/cache.service.js';
import { AuditService } from '../../services/audit.service.js';
import {
  CreateListingBodySchema,
  UpdateListingBodySchema,
  ListingQuerySchema,
  ListingIdParamSchema,
  PropertyListingSchema,
  PaginatedListingResponseSchema,
} from './listing.schema.js';
import { GenericMessageResponseSchema } from '../auth/auth.schema.js';

export const listingRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const listingService = new ListingService(fastify.prisma, cacheService, auditService);
  const controller = new ListingController(listingService);

  // GET /api/v1/listings (Public search)
  fastify.get('/', {
    schema: {
      tags: ['Listings'],
      summary: 'Search and filter active property listings (cached in Redis)',
      querystring: ListingQuerySchema,
      response: {
        200: PaginatedListingResponseSchema,
      },
    },
    handler: controller.search,
  });

  // GET /api/v1/listings/my-listings (Landlord's own listings)
  fastify.get('/my-listings', {
    schema: {
      tags: ['Listings'],
      summary: 'Get all property listings owned by the authenticated landlord',
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['listing:read'])],
    handler: controller.getMyListings,
  });

  // GET /api/v1/listings/:id (Public single property details)
  fastify.get('/:id', {
    schema: {
      tags: ['Listings'],
      summary: 'Get property listing details by ID',
      params: ListingIdParamSchema,
      response: {
        200: PropertyListingSchema,
      },
    },
    handler: controller.getById,
  });

  // POST /api/v1/listings (Landlord creates property listing — multipart)
  fastify.post('/', {
    schema: {
      tags: ['Listings'],
      summary: 'Create a new property listing with images and YouTube link (Landlords)',
      consumes: ['multipart/form-data'],
      response: {
        201: PropertyListingSchema,
      },
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['listing:create'])],
    handler: controller.create,
  });

  // PUT /api/v1/listings/:id (Landlord updates own listing)
  fastify.put('/:id', {
    schema: {
      tags: ['Listings'],
      summary: 'Update own property listing',
      params: ListingIdParamSchema,
      body: UpdateListingBodySchema,
      response: {
        200: PropertyListingSchema,
      },
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['listing:update'])],
    handler: controller.update,
  });

  // DELETE /api/v1/listings/:id (Landlord deletes own listing)
  fastify.delete('/:id', {
    schema: {
      tags: ['Listings'],
      summary: 'Delete own property listing',
      params: ListingIdParamSchema,
      response: {
        200: GenericMessageResponseSchema,
      },
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(['listing:delete'])],
    handler: controller.delete,
  });
};
