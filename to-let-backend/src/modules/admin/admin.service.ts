import type { FastifyRequest, FastifyReply } from "fastify";
import type { PrismaClient } from "@prisma/client";
import type { FastifyRedis } from "@fastify/redis";
import type { FastifyBaseLogger } from "fastify";
import type { MongoClient } from "mongodb";
import { env } from "../../config/env.js";
import { ObjectId } from "mongodb";

import { AuditService } from "../../services/audit.service.js";

export class AdminService {
  private auditService: AuditService;

  constructor(
    private prisma: PrismaClient,
    private redis: FastifyRedis,
    private mongo: MongoClient,
    private logger: FastifyBaseLogger,
  ) {
    const db = (mongo as any)?.collection ? (mongo as any) : (mongo as any)?.db ? (mongo as any).db() : mongo;
    this.auditService = new AuditService(db, logger);
  }

  async getDashboardStats() {
    const [
      totalUsers,
      totalBuildings,
      totalUnits,
      totalTenants,
      totalRentCollection,
      totalRentAmount,
      totalExpenses,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.building.count(),
      this.prisma.unit.count(),
      this.prisma.tenant.count(),
      this.prisma.rentRecord.aggregate({ _sum: { paidAmount: true } }),
      this.prisma.rentRecord.aggregate({ _sum: { amount: true } }),
      this.prisma.expense.aggregate({ _sum: { amount: true } }),
    ]);

    return {
      totalUsers,
      totalBuildings,
      totalUnits,
      totalTenants,
      totalRentCollection: totalRentCollection._sum.paidAmount || 0,
      totalOutstanding: (totalRentAmount._sum.amount || 0) - (totalRentCollection._sum.paidAmount || 0),
      totalExpenses: totalExpenses._sum.amount || 0,
    };
  }

  async getUsers(query: any) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.role) where.role = { name: query.role };
    if (query.isActive !== undefined) where.isActive = query.isActive === "true" || query.isActive === true;
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          roleId: true,
          role: { select: { name: true } },
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    const items = users.map((u) => ({
      ...u,
      role: u.role?.name || "TENANT",
      createdAt: u.createdAt.toISOString(),
    }));

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  async updateUserStatus(id: string, isActive: boolean, adminId: string, ip?: string) {
    const user = await this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        roleId: true,
        role: { select: { name: true } },
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
    });

    await this.redis.del(`user:perms:${id}`);
    await this.redis.del(`user:${id}`);
    await this.auditService.logActivity({
      userId: adminId,
      action: "USER_STATUS_UPDATED",
      resource: "user",
      details: { targetUserId: id, isActive },
      ip,
    });

    return {
      ...user,
      role: user.role?.name || "TENANT",
      createdAt: user.createdAt.toISOString(),
    };
  }

  async getBuilding(id: string) {
    return this.prisma.building.findUnique({ where: { id }, include: { owner: { select: { id: true, email: true, firstName: true, lastName: true } }, floors: { include: { units: true } } } });
  }

  async updateBuildingStatus(id: string, status: string, adminId: string, ip?: string) {
    const building = await this.prisma.building.update({ where: { id }, data: { isApproved: status === "approved" } });
    return building;
  }

  async getBuildings(query: any) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.isApproved !== undefined) where.isApproved = query.isApproved === "true";
    if (query.ownerId) where.ownerId = query.ownerId;

    const [buildings, total] = await Promise.all([
      this.prisma.building.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      this.prisma.building.count({ where }),
    ]);

    return { items: buildings, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  async getPayments(query: any) {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.status) where.status = query.status;
    if (query.method) where.method = query.method;

    const [payments, total] = await Promise.all([
      this.prisma.payment.findMany({ where, skip, take: limit, orderBy: { paidAt: "desc" }, include: { tenant: { select: { id: true, name: true, phone: true } } } }),
      this.prisma.payment.count({ where }),
    ]);

    return { items: payments, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  async getReports(query: any) {
    const period = query.period || "monthly";
    const date = new Date();
    let startDate: Date;

    if (period === "yearly") {
      startDate = new Date(date.getFullYear(), 0, 1);
    } else {
      startDate = new Date(date.getFullYear(), date.getMonth() - 1, 1);
    }

    const [rentCollection, utilityCollection, expenses] = await Promise.all([
      this.prisma.rentRecord.aggregate({ where: { createdAt: { gte: startDate } }, _sum: { paidAmount: true } }),
      this.prisma.payment.aggregate({ where: { paidAt: { gte: startDate } }, _sum: { amount: true } }),
      this.prisma.expense.aggregate({ where: { date: { gte: startDate } }, _sum: { amount: true } }),
    ]);

    return {
      period,
      totalRentCollection: rentCollection._sum.paidAmount || 0,
      totalUtilityCollection: utilityCollection._sum.amount || 0,
      totalExpenses: expenses._sum.amount || 0,
      netIncome: (rentCollection._sum.paidAmount || 0) - (expenses._sum.amount || 0),
    };
  }
}