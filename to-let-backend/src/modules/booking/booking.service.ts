import type { PrismaClient } from '@prisma/client';
import type { AuditService } from '../../services/audit.service.js';
import type { CacheService } from '../../services/cache.service.js';
import type { CreateBookingBody, UpdateBookingStatusBody } from './booking.schema.js';

export class BookingService {
  constructor(
    private prisma: PrismaClient,
    private auditService: AuditService,
    private cacheService?: CacheService,
  ) {}

  async createBooking(tenantId: string, data: CreateBookingBody, ip?: string) {
    const building = await this.prisma.building.findUnique({
      where: { id: data.unitId },
    });

    if (!building) {
      const error: any = new Error('Building not found');
      error.statusCode = 404;
      throw error;
    }

    if (building.ownerId === tenantId) {
      const error: any = new Error('Owners cannot rent their own building');
      error.statusCode = 400;
      throw error;
    }

    const rentRecord = await this.prisma.rentRecord.create({
      data: {
        unitId: data.unitId ?? '',
        tenantId,
        month: new Date().toISOString().slice(0, 7),
        amount: 0,
        status: 'UNPAID',
        dueDate: null,
      },
      include: {
        unit: {
          select: { id: true, unitNumber: true, rentAmount: true },
        },
      },
    });

    await this.auditService.logActivity({
      userId: tenantId,
      action: 'BOOKING_CREATED',
      resource: 'rentRecord',
      details: { rentRecordId: rentRecord.id },
      ip,
    });

    return {
      ...rentRecord,
      createdAt: rentRecord.createdAt.toISOString(),
      updatedAt: rentRecord.updatedAt.toISOString(),
    };
  }

  async getMyBookings(tenantId: string) {
    const rentRecords = await this.prisma.rentRecord.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        unit: {
          select: { id: true, unitNumber: true, rentAmount: true },
        },
      },
    });

    return rentRecords.map((b) => ({
      ...b,
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    }));
  }

  async getListingBookings(ownerId: string, buildingId: string, isAdmin = false) {
    const building = await this.prisma.building.findUnique({
      where: { id: buildingId },
    });

    if (!building) {
      const error: any = new Error('Building not found');
      error.statusCode = 404;
      throw error;
    }

    if (!isAdmin && building.ownerId !== ownerId) {
      const error: any = new Error('You do not have permission to view records for this building');
      error.statusCode = 403;
      throw error;
    }

    const rentRecords = await this.prisma.rentRecord.findMany({
      where: { unitId: buildingId },
      orderBy: { createdAt: 'desc' },
      include: {
        tenant: {
          select: { id: true, name: true, phone: true },
        },
      },
    });

    return rentRecords.map((b) => ({
      ...b,
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    }));
  }

  async updateBookingStatus(userId: string, rentRecordId: string, data: UpdateBookingStatusBody, isAdmin = false, ip?: string) {
    const rentRecord = await this.prisma.rentRecord.findUnique({
      where: { id: rentRecordId },
      include: { unit: { include: { building: true } } },
    });

    if (!rentRecord) {
      const error: any = new Error('Rent record not found');
      error.statusCode = 404;
      throw error;
    }

    if (data.status === 'CANCELLED') {
      if (rentRecord.tenantId !== userId && !isAdmin) {
        const error: any = new Error('You can only cancel your own rent records');
        error.statusCode = 403;
        throw error;
      }
    } else {
      if (rentRecord.unit.building.ownerId !== userId && !isAdmin) {
        const error: any = new Error('You do not have permission to update this rent record status');
        error.statusCode = 403;
        throw error;
      }
    }

    const updated = await this.prisma.rentRecord.update({
      where: { id: rentRecordId },
      data: { status: data.status },
    });

    if (data.status === 'APPROVED' && this.cacheService) {
      await this.cacheService.delByPattern('cache:rent:*');
    }

    await this.auditService.logActivity({
      userId,
      action: `BOOKING_${data.status}`,
      resource: 'rentRecord',
      details: { rentRecordId, status: data.status },
      ip,
    });

    return {
      ...updated,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }
}
