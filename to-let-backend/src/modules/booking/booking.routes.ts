import type { FastifyPluginAsync } from 'fastify';
import { BookingService } from './booking.service.js';
import { BookingController } from './booking.controller.js';
import { AuditService } from '../../services/audit.service.js';
import { CacheService } from '../../services/cache.service.js';
import {
  CreateBookingBodySchema,
  UpdateBookingStatusBodySchema,
  BookingIdParamSchema,
  BookingSchema,
} from './booking.schema.js';
import { Type } from '@sinclair/typebox';

export const bookingRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const bookingService = new BookingService(fastify.prisma, auditService, cacheService);
  const controller = new BookingController(bookingService);

  // All booking routes require authentication
  fastify.addHook('preHandler', fastify.authenticate);

  // POST /api/v1/bookings (Tenant applies for a listing)
  fastify.post('/', {
    schema: {
      tags: ['Bookings'],
      summary: 'Submit a rental application / booking request (Tenant)',
      body: CreateBookingBodySchema,
      response: {
        201: BookingSchema,
      },
    },
    preHandler: [fastify.requirePermissions(['booking:create'])],
    handler: controller.create,
  });

  // GET /api/v1/bookings/my-bookings (Tenant views own applications)
  fastify.get('/my-bookings', {
    schema: {
      tags: ['Bookings'],
      summary: 'Get all rental applications submitted by the authenticated tenant',
      response: {
        200: Type.Array(BookingSchema),
      },
    },
    preHandler: [fastify.requirePermissions(['booking:read'])],
    handler: controller.getMyBookings,
  });

  // GET /api/v1/bookings/listing/:listingId (Landlord views applications for listing)
  fastify.get('/building/:buildingId', {
    schema: {
      tags: ['Bookings'],
      summary: 'Get all booking applications for a specific building (Owner)',
      params: Type.Object({ buildingId: Type.String() }),
      response: {
        200: Type.Array(BookingSchema),
      },
    },
    preHandler: [fastify.requirePermissions(['booking:read'])],
    handler: controller.getListingBookings,
  });

  // PATCH /api/v1/bookings/:id/status (Landlord approves/rejects, Tenant cancels)
  fastify.patch('/:id/status', {
    schema: {
      tags: ['Bookings'],
      summary: 'Update application status (Landlord: APPROVED/REJECTED, Tenant: CANCELLED)',
      params: BookingIdParamSchema,
      body: UpdateBookingStatusBodySchema,
      response: {
        200: BookingSchema,
      },
    },
    preHandler: [fastify.requirePermissions(['booking:update'])],
    handler: controller.updateStatus,
  });
};
