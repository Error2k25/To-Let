import type { FastifyRequest, FastifyReply } from "fastify";
import type { UtilityService } from "./utility.service.js";
import type { CreateUtilityBillBody, UpdateUtilityBillBody, UtilityBillQuery, UtilityBillIdParam } from "./utility.schema.js";

export class UtilityController {
  constructor(private utilityService: UtilityService) {}
  create = async (req: FastifyRequest<{ Body: CreateUtilityBillBody }>, reply: FastifyReply) => reply.status(201).send(await this.utilityService.createUtilityBill(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: UtilityBillIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.utilityService.getUtilityBill(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: UtilityBillQuery }>, reply: FastifyReply) => reply.status(200).send(await this.utilityService.listUtilityBills(req.query));
  update = async (req: FastifyRequest<{ Params: UtilityBillIdParam; Body: UpdateUtilityBillBody }>, reply: FastifyReply) => reply.status(200).send(await this.utilityService.updateUtilityBill(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: UtilityBillIdParam }>, reply: FastifyReply) => { await this.utilityService.deleteUtilityBill(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Utility bill deleted successfully" }); };
  recordMeter = async (req: FastifyRequest<{ Body: { unitId: string; type: string; reading: number; date?: string } }>, reply: FastifyReply) => reply.status(201).send(await this.utilityService.recordMeterReading(req.body, req.user.sub));
  listMeters = async (req: FastifyRequest<{ Querystring: { unitId?: string } }>, reply: FastifyReply) => reply.status(200).send(await this.utilityService.listMeterReadings(req.query.unitId));
}
