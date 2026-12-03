import type { PrismaClient } from "@prisma/client";
import type { CacheService } from "../../services/cache.service.js";
import type { AuditService } from "../../services/audit.service.js";
import type { CreateBuildingBody, UpdateBuildingBody, BuildingQuery } from "./building.schema.js";

export class BuildingService {
  constructor(
    private prisma: PrismaClient,
    private cacheService: CacheService,
    private auditService: AuditService,
  ) {}

  async createBuilding(data: CreateBuildingBody, userId: string, ip?: string) {
    const building = await this.prisma.building.create({
      data: {
        ownerId: userId,
        name: data.name,
        address: data.address,
        city: data.city,
        contactPhone: data.contactPhone ? data.contactPhone.trim() : null,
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
    await this.cacheService.delByPattern("cache:buildings:*");
    await this.auditService.logActivity({
      userId: userId,
      action: "BUILDING_CREATED",
      resource: "building",
      details: { buildingId: building.id, newValues: { name: data.name, address: data.address, city: data.city } },
      ip,
    });
    return {
      ...building,
      createdAt: building.createdAt.toISOString(),
      updatedAt: building.updatedAt.toISOString(),
    };
  }

  async getBuilding(id: string) {
    const building = await this.prisma.building.findUnique({
      where: { id },
      include: {
        floors: { include: { units: true } },
        _count: { select: { units: true } },
      },
    });

    if (!building) {
      const error: any = new Error("Building not found");
      error.statusCode = 404;
      throw error;
    }

    return {
      ...building,
      createdAt: building.createdAt.toISOString(),
      updatedAt: building.updatedAt.toISOString(),
    };
  }

  async listBuildings(query: BuildingQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;
    const cacheKey = `cache:buildings:${JSON.stringify({ ...query, page, limit })}`;
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;
    const where: any = {};
    if (query.ownerId) where.ownerId = query.ownerId;
    if (query.city) where.city = { contains: query.city, mode: "insensitive" };
    if (query.isApproved !== undefined) where.isApproved = query.isApproved;
    const [rawItems, total] = await Promise.all([
      this.prisma.building.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          owner: { select: { id: true, email: true, firstName: true, lastName: true } },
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
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateBuilding(id: string, userId: string, data: UpdateBuildingBody, ip?: string) {
    const existing = await this.prisma.building.findUnique({ where: { id } });
    if (!existing) { const error: any = new Error("Building not found"); error.statusCode = 404; throw error; }
    if (existing.ownerId !== userId) { const error: any = new Error("You do not own this building"); error.statusCode = 403; throw error; }
    const updated = await this.prisma.building.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(data.address ? { address: data.address } : {}),
        ...(data.city ? { city: data.city } : {}),
        ...(data.contactPhone !== undefined ? { contactPhone: data.contactPhone ? data.contactPhone.trim() : null } : {}),
      },
    });
    await this.cacheService.delByPattern("cache:buildings:*");
    await this.auditService.logActivity({
      userId,
      action: "BUILDING_UPDATED",
      resource: "building",
      details: { buildingId: id, newValues: { name: data.name, address: data.address, city: data.city } },
      ip,
    });
    return { ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() };
  }

  async deleteBuilding(id: string, userId: string, ip?: string) {
    const existing = await this.prisma.building.findUnique({
      where: { id },
      include: {
        units: {
          include: {
            tenancies: { where: { isActive: true } },
          },
        },
      },
    });
    if (!existing) { const error: any = new Error("Building not found"); error.statusCode = 404; throw error; }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    const isAdmin = user?.role?.name === "ADMIN";
    if (existing.ownerId !== userId && !isAdmin) {
      const error: any = new Error("You do not own this building");
      error.statusCode = 403;
      throw error;
    }

    const hasActiveTenancies = existing.units.some((u) => u.tenancies.length > 0);
    if (hasActiveTenancies) {
      const error: any = new Error(
        "Cannot delete building with active tenancies. Please move out or end tenancies before deleting the building."
      );
      error.statusCode = 400;
      throw error;
    }

    await this.prisma.building.delete({ where: { id } });
    await this.cacheService.delByPattern("cache:buildings:*");
    await this.cacheService.delByPattern("cache:units:*");
    await this.auditService.logActivity({
      userId,
      action: "BUILDING_DELETED",
      resource: "building",
      details: { buildingId: id, oldValues: { name: existing.name } },
      ip,
    });
    return { message: "Building deleted successfully" };
  }

  async approveBuilding(id: string, adminId: string, ip?: string) {
    const existing = await this.prisma.building.findUnique({ where: { id } });
    if (!existing) { const error: any = new Error("Building not found"); error.statusCode = 404; throw error; }
    const updated = await this.prisma.building.update({ where: { id }, data: { isApproved: true } });
    await this.cacheService.delByPattern("cache:buildings:*");
    await this.auditService.logActivity({
      userId: adminId,
      action: "BUILDING_APPROVED",
      resource: "building",
      details: { buildingId: id, newValues: { isApproved: true } },
      ip,
    });
    return { ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() };
  }
}
