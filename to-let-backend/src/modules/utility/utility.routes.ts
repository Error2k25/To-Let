import type { FastifyPluginAsync } from "fastify";
import { UtilityController } from "./utility.controller.js";
import { UtilityService } from "./utility.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreateUtilityBillSchema, UpdateUtilityBillSchema, UtilityBillIdParamSchema, UtilityBillQuerySchema, UtilityBillSchema, PaginatedUtilityBillResponseSchema } from "./utility.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const utilityRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db as unknown as import('mongodb').Db, fastify.log);
  const utilityService = new UtilityService(fastify.prisma, cacheService, auditService);
  const controller = new UtilityController(utilityService);

  fastify.post("/", {
    schema: { tags: ["Utilities"], summary: "Create utility bill", body: CreateUtilityBillSchema, response: { 201: UtilityBillSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["utility:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Utilities"], summary: "List utility bills", querystring: UtilityBillQuerySchema, response: { 200: PaginatedUtilityBillResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.post("/meters", {
    preHandler: [fastify.authenticate],
    handler: controller.recordMeter,
  });
  fastify.get("/meters", {
    preHandler: [fastify.authenticate],
    handler: controller.listMeters,
  });
  fastify.get("/:id", {
    schema: { tags: ["Utilities"], summary: "Get utility bill", params: UtilityBillIdParamSchema, response: { 200: UtilityBillSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Utilities"], summary: "Update utility bill", params: UtilityBillIdParamSchema, body: UpdateUtilityBillSchema, response: { 200: UtilityBillSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["utility:update"])],
    handler: controller.update,
  });
  fastify.patch("/:id", {
    schema: { tags: ["Utilities"], summary: "Update utility bill (partial)", params: UtilityBillIdParamSchema, body: UpdateUtilityBillSchema, response: { 200: UtilityBillSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["utility:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Utilities"], summary: "Delete utility bill", params: UtilityBillIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["utility:delete"])],
    handler: controller.delete,
  });
};
