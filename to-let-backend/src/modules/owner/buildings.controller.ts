import type { FastifyRequest, FastifyReply } from "fastify";
import type { BuildingService } from "../building/building.service.js";
import type { CreateBuildingBody, UpdateBuildingBody, BuildingQuery } from "../building/building.schema.js";

export class BuildingController {
  constructor(private buildingService: BuildingService) {}
  create = async (req: FastifyRequest<{ Body: CreateBuildingBody }>, reply: FastifyReply) => reply.status(201).send(await this.buildingService.createBuilding(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.getBuilding(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: BuildingQuery }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.listBuildings(req.query));
  update = async (req: FastifyRequest<{ Params: { id: string }; Body: UpdateBuildingBody }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.updateBuilding(req.params.id, req.user.sub, req.body, req.ip));
  delete = async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => { await this.buildingService.deleteBuilding(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Building deleted successfully" }); };
  approve = async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.approveBuilding(req.params.id, req.user.sub, req.ip));
}
