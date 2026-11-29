import type { FastifyRequest, FastifyReply } from "fastify";
import type { MaintenanceService } from "./maintenance.service.js";
import type { CreateMaintenanceBody, UpdateMaintenanceBody, MaintenanceQuery, MaintenanceIdParam } from "./maintenance.schema.js";

export class MaintenanceController {
  constructor(private maintenanceService: MaintenanceService) {}
  create = async (req: FastifyRequest<{ Body: CreateMaintenanceBody }>, reply: FastifyReply) => reply.status(201).send(await this.maintenanceService.createMaintenance(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: MaintenanceIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.maintenanceService.getMaintenance(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: MaintenanceQuery }>, reply: FastifyReply) => reply.status(200).send(await this.maintenanceService.listMaintenance(req.query, req.user));
  update = async (req: FastifyRequest<{ Params: MaintenanceIdParam; Body: UpdateMaintenanceBody }>, reply: FastifyReply) => reply.status(200).send(await this.maintenanceService.updateMaintenance(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: MaintenanceIdParam }>, reply: FastifyReply) => { await this.maintenanceService.deleteMaintenance(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Maintenance deleted successfully" }); };
}
