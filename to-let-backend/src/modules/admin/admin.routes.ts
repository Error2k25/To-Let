import type { FastifyPluginAsync } from "fastify";
import { AdminController } from "./admin.controller.js";
import { AdminService } from "./admin.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { AdminUserQuerySchema, UserIdParamSchema, UpdateUserStatusBodySchema, UserResponseSchema, PaginatedUserResponseSchema } from "./admin.schema.js";
import { CreateBuildingSchema, UpdateBuildingSchema, BuildingIdParamSchema, BuildingQuerySchema, BuildingSchema, PaginatedBuildingResponseSchema } from "../building/building.schema.js";
import { PaymentQuerySchema, PaginatedPaymentResponseSchema } from "../payment/payment.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const adminRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db as any, fastify.log);
  const adminService = new AdminService(fastify.prisma, fastify.redis, fastify.mongo.db as any, fastify.log);
  const controller = new AdminController(adminService);

  fastify.get("/", {
    schema: { tags: ["Admin"], summary: "Dashboard stats" },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["admin:dashboard"])],
    handler: controller.getDashboardStats,
  });
  fastify.get("/users", {
    schema: { tags: ["Admin"], summary: "List users", querystring: AdminUserQuerySchema, response: { 200: PaginatedUserResponseSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["user:read"])],
    handler: controller.getUsers,
  });
  fastify.put("/users/:id/status", {
    schema: {
      tags: ["Admin"],
      summary: "Activate or deactivate user",
      params: UserIdParamSchema,
      body: UpdateUserStatusBodySchema,
      response: { 200: UserResponseSchema },
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["user:update"])],
    handler: controller.updateUserStatus,
  });
  fastify.patch("/users/:id/status", {
    schema: {
      tags: ["Admin"],
      summary: "Activate or deactivate user (patch)",
      params: UserIdParamSchema,
      body: UpdateUserStatusBodySchema,
      response: { 200: UserResponseSchema },
    },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["user:update"])],
    handler: controller.updateUserStatus,
  });
  fastify.get("/buildings/:id", {
    schema: { tags: ["Admin"], summary: "Get building", params: BuildingIdParamSchema, response: { 200: BuildingSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:read"])],
    handler: controller.getBuilding,
  });
  fastify.put("/buildings/:id/status", {
    schema: { tags: ["Admin"], summary: "Approve/Reject building", params: BuildingIdParamSchema, body: UpdateBuildingSchema, response: { 200: BuildingSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:update"])],
    handler: controller.updateBuildingStatus,
  });
  fastify.get("/buildings", {
    schema: { tags: ["Admin"], summary: "List buildings", querystring: BuildingQuerySchema, response: { 200: PaginatedBuildingResponseSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:read"])],
    handler: controller.getBuildings,
  });
  fastify.get("/payments", {
    schema: { tags: ["Admin"], summary: "List all payments", querystring: PaymentQuerySchema, response: { 200: PaginatedPaymentResponseSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["payment:read"])],
    handler: controller.getPayments,
  });
  fastify.get("/reports", {
    schema: { tags: ["Admin"], summary: "Get reports", querystring: PaymentQuerySchema },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["report:read"])],
    handler: controller.getReports,
  });
};
