import type { FastifyRequest, FastifyReply } from "fastify";
import type { DisputeService } from "./dispute.service.js";
import type { CreateDisputeBody, UpdateDisputeBody, DisputeQuery, DisputeIdParam } from "./dispute.schema.js";

export class DisputeController {
  constructor(private disputeService: DisputeService) {}
  create = async (req: FastifyRequest<{ Body: CreateDisputeBody }>, reply: FastifyReply) => reply.status(201).send(await this.disputeService.createDispute(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: DisputeIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.disputeService.getDispute(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: DisputeQuery }>, reply: FastifyReply) => reply.status(200).send(await this.disputeService.listDisputes(req.query, req.user));
  update = async (req: FastifyRequest<{ Params: DisputeIdParam; Body: UpdateDisputeBody }>, reply: FastifyReply) => reply.status(200).send(await this.disputeService.updateDispute(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: DisputeIdParam }>, reply: FastifyReply) => { await this.disputeService.deleteDispute(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Dispute deleted successfully" }); };
}
