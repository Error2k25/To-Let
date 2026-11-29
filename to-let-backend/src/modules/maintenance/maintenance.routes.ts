import type { FastifyPluginAsync } from "fastify";
import { MaintenanceController } from "./maintenance.controller.js";
import { MaintenanceService } from "./maintenance.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreateMaintenanceSchema, UpdateMaintenanceSchema, MaintenanceIdParamSchema, MaintenanceQuerySchema, MaintenanceSchema, PaginatedMaintenanceResponseSchema } from "./maintenance.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const maintenanceRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const maintenanceService = new MaintenanceService(fastify.prisma, cacheService, auditService);
  const controller = new MaintenanceController(maintenanceService);

  fastify.post("/", {
    schema: { tags: ["Maintenance"], summary: "Create maintenance request", body: CreateMaintenanceSchema, response: { 201: MaintenanceSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["maintenance:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Maintenance"], summary: "List maintenance requests", querystring: MaintenanceQuerySchema, response: { 200: PaginatedMaintenanceResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get("/:id", {
    schema: { tags: ["Maintenance"], summary: "Get maintenance request", params: MaintenanceIdParamSchema, response: { 200: MaintenanceSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Maintenance"], summary: "Update maintenance request", params: MaintenanceIdParamSchema, body: UpdateMaintenanceSchema, response: { 200: MaintenanceSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["maintenance:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Maintenance"], summary: "Delete maintenance request", params: MaintenanceIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["maintenance:delete"])],
    handler: controller.delete,
  });
};
