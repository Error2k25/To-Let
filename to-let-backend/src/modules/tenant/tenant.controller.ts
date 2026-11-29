import type { FastifyRequest, FastifyReply } from "fastify";
import type { TenantService } from "./tenant.service.js";
import type { CreateTenantBody, UpdateTenantBody, TenantQuery, TenantIdParam } from "./tenant.schema.js";

export class TenantController {
  constructor(private tenantService: TenantService) {}
  create = async (req: FastifyRequest<{ Body: CreateTenantBody }>, reply: FastifyReply) => reply.status(201).send(await this.tenantService.createTenant(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: TenantIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.tenantService.getTenant(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: TenantQuery }>, reply: FastifyReply) => reply.status(200).send(await this.tenantService.listTenants(req.query));
  update = async (req: FastifyRequest<{ Params: TenantIdParam; Body: UpdateTenantBody }>, reply: FastifyReply) => reply.status(200).send(await this.tenantService.updateTenant(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: TenantIdParam }>, reply: FastifyReply) => { await this.tenantService.deleteTenant(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Tenant deleted successfully" }); };
}
