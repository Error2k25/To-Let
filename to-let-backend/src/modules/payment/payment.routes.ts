import type { FastifyPluginAsync } from "fastify";
import { PaymentController } from "./payment.controller.js";
import { PaymentService } from "./payment.service.js";
import { CacheService } from "../../services/cache.service.js";
import { AuditService } from "../../services/audit.service.js";
import { CreatePaymentSchema, UpdatePaymentSchema, PaymentIdParamSchema, PaymentQuerySchema, PaymentSchema, PaginatedPaymentResponseSchema } from "./payment.schema.js";
import { GenericMessageResponseSchema as GenericMsg } from "../auth/auth.schema.js";

export const paymentRoutes: FastifyPluginAsync = async (fastify) => {
  const cacheService = new CacheService(fastify.redis, fastify.log);
  const auditService = new AuditService(fastify.mongo.db!, fastify.log);
  const paymentService = new PaymentService(fastify.prisma, cacheService, auditService);
  const controller = new PaymentController(paymentService);

  fastify.post("/", {
    schema: { tags: ["Payments"], summary: "Create payment", body: CreatePaymentSchema, response: { 201: PaymentSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["payment:create"])],
    handler: controller.create,
  });
  fastify.get("/", {
    schema: { tags: ["Payments"], summary: "List payments", querystring: PaymentQuerySchema, response: { 200: PaginatedPaymentResponseSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.list,
  });
  fastify.get("/:id", {
    schema: { tags: ["Payments"], summary: "Get payment", params: PaymentIdParamSchema, response: { 200: PaymentSchema } },
    preHandler: [fastify.authenticate],
    handler: controller.getById,
  });
  fastify.put("/:id", {
    schema: { tags: ["Payments"], summary: "Update payment", params: PaymentIdParamSchema, body: UpdatePaymentSchema, response: { 200: PaymentSchema } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["payment:update"])],
    handler: controller.update,
  });
  fastify.delete("/:id", {
    schema: { tags: ["Payments"], summary: "Delete payment", params: PaymentIdParamSchema, response: { 200: GenericMsg } },
    preHandler: [fastify.authenticate, fastify.requirePermissions(["payment:delete"])],
    handler: controller.delete,
  });
};
