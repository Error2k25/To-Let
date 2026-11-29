import type { FastifyPluginAsync } from 'fastify';
import { authRoutes } from '../../modules/auth/auth.routes.js';
import { userRoutes } from '../../modules/user/user.routes.js';
import { listingRoutes } from '../../modules/listing/listing.routes.js';
import { bookingRoutes } from '../../modules/booking/booking.routes.js';
import { inquiryRoutes } from '../../modules/inquiry/inquiry.routes.js';
import { adminRoutes } from '../../modules/admin/admin.routes.js';
import { buildingRoutes } from '../../modules/building/building.routes.js';
import { unitRoutes } from '../../modules/unit/unit.routes.js';
import { tenantRoutes } from '../../modules/tenant/tenant.routes.js';
import { rentRoutes } from '../../modules/rent/rent.routes.js';
import { utilityRoutes } from '../../modules/utility/utility.routes.js';
import { paymentRoutes } from '../../modules/payment/payment.routes.js';
import { maintenanceRoutes } from '../../modules/maintenance/maintenance.routes.js';
import { disputeRoutes } from '../../modules/dispute/dispute.routes.js';
import { expenseRoutes } from '../../modules/expense/expense.routes.js';
import { notificationRoutes } from '../../modules/notification/notification.routes.js';

/**
 * API v1 Route Registry.
 */
export const v1Routes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(authRoutes, { prefix: '/auth' });
  await fastify.register(userRoutes, { prefix: '/users' });
  await fastify.register(listingRoutes, { prefix: '/listings' });
  await fastify.register(bookingRoutes, { prefix: '/bookings' });
  await fastify.register(inquiryRoutes, { prefix: '/inquiries' });
  await fastify.register(buildingRoutes, { prefix: '/buildings' });
  await fastify.register(unitRoutes, { prefix: '/units' });
  await fastify.register(tenantRoutes, { prefix: '/tenants' });
  await fastify.register(rentRoutes, { prefix: '/rent' });
  await fastify.register(utilityRoutes, { prefix: '/utilities' });
  await fastify.register(paymentRoutes, { prefix: '/payments' });
  await fastify.register(maintenanceRoutes, { prefix: '/maintenance' });
  await fastify.register(disputeRoutes, { prefix: '/disputes' });
  await fastify.register(expenseRoutes, { prefix: '/expenses' });
  await fastify.register(notificationRoutes, { prefix: '/notifications' });
  await fastify.register(adminRoutes, { prefix: '/admin' });
};
