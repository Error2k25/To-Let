import type { FastifyPluginAsync } from "fastify";
import { BuildingController } from "./building.controller.js";
import { BuildingService } from "./building.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreateBuildingSchema, UpdateBuildingSchema, BuildingIdParamSchema, BuildingQuerySchema, BuildingSchema, PaginatedBuildingResponseSchema } from "./building.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const buildingRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const buildingService = new BuildingService(fastify.prisma, cacheService, auditService);
  const controller = new BuildingController(buildingService);

  fastify.post("/", {
    schema: { tags: ["Buildings"], summary: "Create building", body: CreateBuildingSchema, response: { 201: BuildingSchema }, consumes: ['multipart/form-data'] },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Buildings"], summary: "List buildings", querystring: BuildingQuerySchema, response: { 200: PaginatedBuildingResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get("/:id", {
    schema: { tags: ["Buildings"], summary: "Get building", params: BuildingIdParamSchema, response: { 200: BuildingSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Buildings"], summary: "Update building", params: BuildingIdParamSchema, body: UpdateBuildingSchema, response: { 200: BuildingSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:update"])],
    handler: controller.update,
  });
  fastify.patch("/:id", {
    schema: { tags: ["Buildings"], summary: "Update building (partial)", params: BuildingIdParamSchema, body: UpdateBuildingSchema, response: { 200: BuildingSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Buildings"], summary: "Delete building", params: BuildingIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:delete"])],
    handler: controller.delete,
  });
  fastify.patch("/:id/approve", {
    schema: { tags: ["Buildings"], summary: "Approve building", params: BuildingIdParamSchema },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["building:approve"])],
    handler: controller.approve,
  });
};
