import type { PrismaClient } from '@prisma/client';
import type { CacheService } from '../../services/cache.service.js';
import type { AuditService } from '../../services/audit.service.js';
import type { CreateUnitBody, UpdateUnitBody, UnitQuery } from './unit.schema.js';

export class UnitService {
  constructor(private prisma: PrismaClient, private cacheService: CacheService, private auditService: AuditService) {}

  async getUnit(id: string) {
    const unit = await this.prisma.unit.findUnique({ where: { id } });
    if (!unit) { const e: any = new Error('Unit not found'); e.statusCode = 404; throw e; }
    return { ...unit, createdAt: unit.createdAt.toISOString(), updatedAt: unit.updatedAt.toISOString() };
  }

  async createUnit(floorIdOrBuildingId: string | undefined, data: CreateUnitBody, ip?: string) {
    let floor = floorIdOrBuildingId
      ? await this.prisma.floor.findUnique({ where: { id: floorIdOrBuildingId } })
      : null;

    if (!floor) {
      const bId = data.buildingId || floorIdOrBuildingId;
      if (!bId) {
        const e: any = new Error('floorId or buildingId is required');
        e.statusCode = 400;
        throw e;
      }
      const building = await this.prisma.building.findUnique({ where: { id: bId } });
      if (!building) {
        const e: any = new Error('Building not found');
        e.statusCode = 404;
        throw e;
      }
      floor = await this.prisma.floor.findFirst({ where: { buildingId: building.id } });
      if (!floor) {
        floor = await this.prisma.floor.create({
          data: {
            buildingId: building.id,
            name: 'Floor 1',
            number: 1,
          },
        });
      }
    }

    const existing = await this.prisma.unit.findFirst({
      where: { floorId: floor.id, unitNumber: data.unitNumber },
    });
    if (existing) {
      const e: any = new Error('Unit number already exists on this floor');
      e.statusCode = 409;
      throw e;
    }

    const unit = await this.prisma.unit.create({
      data: {
        floorId: floor.id,
        buildingId: floor.buildingId,
        unitNumber: data.unitNumber,
        category: data.category,
        rentAmount: data.rentAmount,
        status: data.status || 'VACANT',
        sqft: data.sqft ?? 0,
      },
    });

    await this.cacheService.delByPattern('cache:units:*');
    await this.auditService.logActivity({
      userId: '',
      action: 'UNIT_CREATED',
      resource: 'unit',
      details: { unitId: unit.id, newValues: { unitNumber: data.unitNumber } },
      ip,
    });

    return { ...unit, createdAt: unit.createdAt.toISOString(), updatedAt: unit.updatedAt.toISOString() };
  }

  async listUnits(query: UnitQuery) {
    const page = query.page || 1, limit = query.limit || 10, skip = (page - 1) * limit;
    const cacheKey = 'cache:units:' + JSON.stringify({ ...query, page, limit });
    const cached = await this.cacheService.get(cacheKey);
    if (cached) return cached;

    const where: any = {};
    if (query.buildingId) where.buildingId = query.buildingId;
    if (query.floorId) where.floorId = query.floorId;
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;

    const [items, total] = await Promise.all([
      this.prisma.unit.findMany({ where, skip, take: limit, orderBy: { unitNumber: 'asc' } }),
      this.prisma.unit.count({ where }),
    ]);

    const result = { items: items.map(u => ({ ...u, createdAt: u.createdAt.toISOString(), updatedAt: u.updatedAt.toISOString() })), total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
    await this.cacheService.set(cacheKey, result, 60);
    return result;
  }

  async updateUnit(id: string, data: UpdateUnitBody, ip?: string) {
    const existing = await this.prisma.unit.findUnique({ where: { id } });
    if (!existing) { const e: any = new Error('Unit not found'); e.statusCode = 404; throw e; }
    const updated = await this.prisma.unit.update({ where: { id }, data: { ...(data.unitNumber ? { unitNumber: data.unitNumber } : {}), ...(data.category ? { category: data.category } : {}), ...(data.rentAmount !== undefined ? { rentAmount: data.rentAmount } : {}), ...(data.sqft !== undefined ? { sqft: data.sqft } : {}), ...(data.status ? { status: data.status } : {}) } });
    await this.cacheService.delByPattern('cache:units:*');
    await this.auditService.logActivity({ userId: '', action: 'UNIT_UPDATED', resource: 'unit', details: { unitId: id, newValues: data }, ip });
    return { ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() };
  }

  async deleteUnit(id: string, ip?: string) {
    const existing = await this.prisma.unit.findUnique({
      where: { id },
      include: {
        tenancies: { where: { isActive: true } },
      },
    });
    if (!existing) { const e: any = new Error('Unit not found'); e.statusCode = 404; throw e; }
    if (existing.tenancies.length > 0) {
      const e: any = new Error('Cannot delete unit with an active tenancy. Please end the tenancy or move out the tenant first.');
      e.statusCode = 400;
      throw e;
    }
    await this.prisma.unit.delete({ where: { id } });
    await this.cacheService.delByPattern('cache:units:*');
    await this.cacheService.delByPattern('cache:buildings:*');
    await this.auditService.logActivity({ userId: '', action: 'UNIT_DELETED', resource: 'unit', details: { unitId: id, oldValues: { unitNumber: existing.unitNumber } }, ip });
    return { message: 'Unit deleted successfully' };
  }
}