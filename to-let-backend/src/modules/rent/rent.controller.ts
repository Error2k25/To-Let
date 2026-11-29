import type { FastifyRequest, FastifyReply } from 'fastify';
import type { RentService } from './rent.service.js';
import type { CreateRentRecordBody, UpdateRentRecordBody, RentRecordQuery, RentRecordIdParam } from './rent.schema.js';

export class RentController {
  constructor(private rentService: RentService) {}
  create = async (req: FastifyRequest<{ Body: CreateRentRecordBody }>, reply: FastifyReply) => reply.status(201).send(await this.rentService.createRentRecord(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: RentRecordIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.rentService.getRentRecord(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: RentRecordQuery }>, reply: FastifyReply) => reply.status(200).send(await this.rentService.listRentRecords(req.query, req.user));
  update = async (req: FastifyRequest<{ Params: RentRecordIdParam; Body: UpdateRentRecordBody }>, reply: FastifyReply) => reply.status(200).send(await this.rentService.updateRentRecord(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: RentRecordIdParam }>, reply: FastifyReply) => { await this.rentService.deleteRentRecord(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: 'Rent record deleted successfully' }); };
}
