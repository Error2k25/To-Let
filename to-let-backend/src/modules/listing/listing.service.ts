import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateListingBody, UpdateListingBody, ListingQuery } from './listing.schema.js';

export class ListingService {
  constructor(
    private prisma: PrismaClient,
    private cacheService: CacheService,
    private auditService: AuditService,
  ) {}

  async searchListings(query: ListingQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const cacheKey = `cache:listings:${JSON.stringify({ ...query, page, limit })}`;
    const cached = await this.cacheService.get<{ items: any[]; total: number; page: number; limit: number; totalPages: number }>(cacheKey);
    if (cached) {
      return cached;
    }

    const where: any = {
      isApproved: true,
    };

    if (query.city) {
      where.city = { contains: query.city, mode: 'insensitive' };
    }
    if (query.minRent || query.maxRent) {
      where.rentAmount = {};
      if (query.minRent) where.rentAmount.gte = query.minRent;
      if (query.maxRent) where.rentAmount.lte = query.maxRent;
    }

    const [rawItems, total] = await Promise.all([
      this.prisma.building.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          owner: {
            select: { id: true, firstName: true, lastName: true, email: true, phone: true },
          },
        },
      }),
      this.prisma.building.count({ where }),
    ]);

    const items = rawItems.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));

    const result = {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };

    // Cache search results in Redis for 60 seconds
    await this.cacheService.set(cacheKey, result, 60);

    return result;
  }

  async getListingById(id: string) {
    const item = await this.prisma.building.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, firstName: true, lastName: true, email: true, phone: true },
        },
      },
    });

    if (!item) {
      const error: any = new Error('Property listing not found');
      error.statusCode = 404;
      throw error;
    }

    return {
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  }

  async getMyListings(ownerId: string) {
    const rawItems = await this.prisma.building.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },

    });

    return rawItems.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
  }

  async createListing(ownerId: string, data: CreateListingBody, ip?: string) {
    const listing = await this.prisma.building.create({
      data: {
        ownerId,
        name: data.title,
        address: data.address,
        city: data.city,
        contactPhone: null,
        images: data.images || [],
        youtubeUrl: data.youtubeUrl || null,
        isApproved: false,
        ...(data.images && data.images.length > 0
          ? {
              buildingImages: {
                create: data.images.map((url, idx) => ({
                  url,
                  isPrimary: idx === 0,
                })),
              },
            }
          : {}),
      },
      include: {
        buildingImages: true,
      },
    });

    // Invalidate listing search caches
    await this.cacheService.delByPattern('cache:listings:*');

    await this.auditService.logActivity({
      userId: ownerId,
      action: 'LISTING_CREATED',
      resource: 'listing',
      details: { listingId: listing.id, name: listing.name, city: listing.city },
      ip,
    });

    return {
      ...listing,
      images: listing.images,
      youtubeUrl: listing.youtubeUrl,
      buildingImages: listing.buildingImages,
      createdAt: listing.createdAt.toISOString(),
      updatedAt: listing.updatedAt.toISOString(),
    };
  }

  async updateListing(userId: string, id: string, data: UpdateListingBody, isAdmin = false, ip?: string) {
    const existing = await this.prisma.building.findUnique({
      where: { id },
    });

    if (!existing) {
      const error: any = new Error('Listing not found');
      error.statusCode = 404;
      throw error;
    }

    if (!isAdmin && existing.ownerId !== userId) {
      const error: any = new Error('You do not have permission to edit this listing');
      error.statusCode = 403;
      throw error;
    }

    const updated = await this.prisma.building.update({
      where: { id },
      data: {
        ...(data.title ? { name: data.title } : {}),
        ...(data.address ? { address: data.address } : {}),
        ...(data.city ? { city: data.city } : {}),
        ...(data.images !== undefined ? { images: data.images } : {}),
        ...(data.youtubeUrl !== undefined ? { youtubeUrl: data.youtubeUrl } : {}),
      },
    });

    await this.cacheService.delByPattern('cache:listings:*');

    await this.auditService.logActivity({
      userId,
      action: 'LISTING_UPDATED',
      resource: 'listing',
      details: { listingId: id },
      ip,
    });

    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  async deleteListing(userId: string, id: string, isAdmin = false, ip?: string) {
    const existing = await this.prisma.building.findUnique({
      where: { id },
    });

    if (!existing) {
      const error: any = new Error('Listing not found');
      error.statusCode = 404;
      throw error;
    }

    if (!isAdmin && existing.ownerId !== userId) {
      const error: any = new Error('You do not have permission to delete this listing');
      error.statusCode = 403;
      throw error;
    }

    await this.prisma.building.delete({
      where: { id },
    });

    await this.cacheService.delByPattern('cache:listings:*');

    await this.auditService.logActivity({
      userId,
      action: 'LISTING_DELETED',
      resource: 'listing',
      details: { listingId: id },
      ip,
    });
  }
}
