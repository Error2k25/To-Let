import type { FastifyRequest, FastifyReply } from 'fastify';
import type { UnitService } from './unit.service.js';
import type { CreateUnitBody, UpdateUnitBody, UnitQuery, UnitIdParam } from './unit.schema.js';

export class UnitController {
  constructor(private unitService: UnitService) {}

  create = async (req: FastifyRequest<{ Body: CreateUnitBody }>, reply: FastifyReply) => reply.status(201).send(await this.unitService.createUnit(req.body.floorId || (req.body as any).buildingId, req.body, req.ip));
  getById = async (req: FastifyRequest<{ Params: UnitIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.unitService.getUnit(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: UnitQuery }>, reply: FastifyReply) => reply.status(200).send(await this.unitService.listUnits(req.query));
  update = async (req: FastifyRequest<{ Params: UnitIdParam; Body: UpdateUnitBody }>, reply: FastifyReply) => reply.status(200).send(await this.unitService.updateUnit(req.params.id, req.body, req.ip));
  delete = async (req: FastifyRequest<{ Params: UnitIdParam }>, reply: FastifyReply) => { await this.unitService.deleteUnit(req.params.id, req.ip); return reply.status(200).send({ message: 'Unit deleted successfully' }); };
}