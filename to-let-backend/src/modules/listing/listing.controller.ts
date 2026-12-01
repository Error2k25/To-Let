import type { FastifyRequest, FastifyReply } from 'fastify';
import type { ListingService } from './listing.service.js';
import type { CreateListingBody, UpdateListingBody, ListingQuery, ListingIdParam } from './listing.schema.js';

export class ListingController {
  constructor(private listingService: ListingService) {}

  search = async (request: FastifyRequest<{ Querystring: ListingQuery }>, reply: FastifyReply) => {
    const result = await this.listingService.searchListings(request.query);
    return reply.status(200).send(result);
  };

  getById = async (request: FastifyRequest<{ Params: ListingIdParam }>, reply: FastifyReply) => {
    const listing = await this.listingService.getListingById(request.params.id);
    return reply.status(200).send(listing);
  };

  getMyListings = async (request: FastifyRequest, reply: FastifyReply) => {
    const listings = await this.listingService.getMyListings(request.user.sub);
    return reply.status(200).send(listings);
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const parts = request.parts();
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
      title: fields.title || '',
      description: fields.description || '',
      propertyType: fields.propertyType || 'APARTMENT',
      address: fields.address || '',
      city: fields.city || '',
      rentAmount: Number(fields.rentAmount) || 0,
      bedrooms: fields.bedrooms ? Number(fields.bedrooms) : undefined,
      bathrooms: fields.bathrooms ? Number(fields.bathrooms) : undefined,
      images,
      youtubeUrl: fields.youtubeUrl || undefined,
    };

    const listing = await this.listingService.createListing(request.user.sub, data as any, request.ip);
    return reply.status(201).send(listing);
  };

  update = async (request: FastifyRequest<{ Params: ListingIdParam; Body: UpdateListingBody }>, reply: FastifyReply) => {
    const listing = await this.listingService.updateListing(request.user.sub, request.params.id, request.body, false, request.ip);
    return reply.status(200).send(listing);
  };

  delete = async (request: FastifyRequest<{ Params: ListingIdParam }>, reply: FastifyReply) => {
    await this.listingService.deleteListing(request.user.sub, request.params.id, false, request.ip);
    return reply.status(200).send({ message: 'Listing deleted successfully' });
  };
}
