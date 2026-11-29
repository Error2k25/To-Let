import type { FastifyPluginAsync } from "fastify";
import { DisputeController } from "./dispute.controller.js";
import { DisputeService } from "./dispute.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreateDisputeSchema, UpdateDisputeSchema, DisputeIdParamSchema, DisputeQuerySchema, DisputeSchema, PaginatedDisputeResponseSchema } from "./dispute.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const disputeRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const disputeService = new DisputeService(fastify.prisma, cacheService, auditService);
  const controller = new DisputeController(disputeService);

  fastify.post("/", {
    schema: { tags: ["Disputes"], summary: "Create dispute", body: CreateDisputeSchema, response: { 201: DisputeSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["dispute:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Disputes"], summary: "List disputes", querystring: DisputeQuerySchema, response: { 200: PaginatedDisputeResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get("/:id", {
    schema: { tags: ["Disputes"], summary: "Get dispute", params: DisputeIdParamSchema, response: { 200: DisputeSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Disputes"], summary: "Update dispute", params: DisputeIdParamSchema, body: UpdateDisputeSchema, response: { 200: DisputeSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["dispute:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Disputes"], summary: "Delete dispute", params: DisputeIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["dispute:delete"])],
    handler: controller.delete,
  });
};
