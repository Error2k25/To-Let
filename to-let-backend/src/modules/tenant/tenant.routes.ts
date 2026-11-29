import type { FastifyPluginAsync } from "fastify";
import { TenantController } from "./tenant.controller.js";
import { TenantService } from "./tenant.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreateTenantSchema, UpdateTenantSchema, TenantIdParamSchema, TenantQuerySchema, TenantSchema, PaginatedTenantResponseSchema } from "./tenant.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const tenantRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db as unknown as import('mongodb').Db, fastify.log);
  const tenantService = new TenantService(fastify.prisma, cacheService, auditService);
  const controller = new TenantController(tenantService);

  fastify.post("/", {
    schema: { tags: ["Tenants"], summary: "Create tenant", body: CreateTenantSchema, response: { 201: TenantSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["tenant:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Tenants"], summary: "List tenants", querystring: TenantQuerySchema, response: { 200: PaginatedTenantResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get("/:id", {
    schema: { tags: ["Tenants"], summary: "Get tenant", params: TenantIdParamSchema, response: { 200: TenantSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Tenants"], summary: "Update tenant", params: TenantIdParamSchema, body: UpdateTenantSchema, response: { 200: TenantSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["tenant:update"])],
    handler: controller.update,
  });
  fastify.patch("/:id", {
    schema: { tags: ["Tenants"], summary: "Update tenant (partial)", params: TenantIdParamSchema, body: UpdateTenantSchema, response: { 200: TenantSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["tenant:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Tenants"], summary: "Delete tenant", params: TenantIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["tenant:delete"])],
    handler: controller.delete,
  });
};
