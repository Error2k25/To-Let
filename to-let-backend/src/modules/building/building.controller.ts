import type { FastifyRequest, FastifyReply } from "fastify";
import type { BuildingService } from "./building.service.js";
import type { CreateBuildingBody, UpdateBuildingBody, BuildingQuery, BuildingIdParam } from "./building.schema.js";

export class BuildingController {
  constructor(private buildingService: BuildingService) {}
  create = async (req: FastifyRequest, reply: FastifyReply) => {
    const parts = req.parts();
    const fields: Record<string, string> = {};
    const images: string[] = [];

    for await (const part of parts) {
      if (part.type === 'field') {
        fields[part.fieldname] = part.value as string;
      } else if (part.type === 'file') {
        const buf = await part.toBuffer();
        images.push(`data:${part.mimetype};base64,${buf.toString('base64')}`);
      }
    }

    const data = {
      name: fields.name || '',
      address: fields.address || '',
      city: fields.city || '',
      contactPhone: fields.contactPhone || undefined,
      title: fields.title || undefined,
      description: fields.description || undefined,
      propertyType: fields.propertyType || 'APARTMENT',
      rentAmount: fields.rentAmount ? Number(fields.rentAmount) : undefined,
      bedrooms: fields.bedrooms ? Number(fields.bedrooms) : undefined,
      bathrooms: fields.bathrooms ? Number(fields.bathrooms) : undefined,
      images,
      youtubeUrl: fields.youtubeUrl || undefined,
    };

    return reply.status(201).send(await this.buildingService.createBuilding(data as CreateBuildingBody, req.user.sub, req.ip));
  };
  getById = async (req: FastifyRequest<{ Params: BuildingIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.getBuilding(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: BuildingQuery }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.listBuildings(req.query));
  update = async (req: FastifyRequest<{ Params: BuildingIdParam; Body: UpdateBuildingBody }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.updateBuilding(req.params.id, req.user.sub, req.body, req.ip));
  delete = async (req: FastifyRequest<{ Params: BuildingIdParam }>, reply: FastifyReply) => { await this.buildingService.deleteBuilding(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Building deleted successfully" }); };
  approve = async (req: FastifyRequest<{ Params: BuildingIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.buildingService.approveBuilding(req.params.id, req.user.sub, req.ip));
}
