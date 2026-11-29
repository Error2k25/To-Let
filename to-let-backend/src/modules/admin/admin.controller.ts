import type { FastifyRequest, FastifyReply } from "fastify";
import type { AdminService } from "./admin.service.js";

export class AdminController {
  constructor(private adminService: AdminService) {}

  getDashboardStats = async (req: FastifyRequest, reply: FastifyReply) => {
    const stats = await this.adminService.getDashboardStats();
    return reply.status(200).send(stats);
  };

  getUsers = async (req: FastifyRequest, reply: FastifyReply) => {
    const users = await this.adminService.getUsers(req.query as any);
    return reply.status(200).send(users);
  };

  updateUserStatus = async (req: FastifyRequest<{ Params: { id: string }; Body: { isActive: boolean } }>, reply: FastifyReply) => {
    const user = await this.adminService.updateUserStatus(req.params.id, req.body.isActive, req.user.sub, req.ip);
    return reply.status(200).send(user);
  };

  getBuilding = async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const building = await this.adminService.getBuilding(req.params.id);
    return reply.status(200).send(building);
  };

  updateBuildingStatus = async (req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { status } = req.body as { status: string };
    const building = await this.adminService.updateBuildingStatus(req.params.id, status, req.user.sub, req.ip);
    return reply.status(200).send(building);
  };

  getBuildings = async (req: FastifyRequest, reply: FastifyReply) => {
    const buildings = await this.adminService.getBuildings(req.query as any);
    return reply.status(200).send(buildings);
  };

  getPayments = async (req: FastifyRequest, reply: FastifyReply) => {
    const payments = await this.adminService.getPayments(req.query as any);
    return reply.status(200).send(payments);
  };

  getReports = async (req: FastifyRequest, reply: FastifyReply) => {
    const reports = await this.adminService.getReports(req.query as any);
    return reply.status(200).send(reports);
  };
}
