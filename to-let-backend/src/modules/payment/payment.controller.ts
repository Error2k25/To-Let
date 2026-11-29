import type { FastifyRequest, FastifyReply } from "fastify";
import type { PaymentService } from "./payment.service.js";
import type { CreatePaymentBody, UpdatePaymentBody, PaymentQuery, PaymentIdParam } from "./payment.schema.js";

export class PaymentController {
  constructor(private paymentService: PaymentService) {}
  create = async (req: FastifyRequest<{ Body: CreatePaymentBody }>, reply: FastifyReply) => reply.status(201).send(await this.paymentService.createPayment(req.body, req.user.sub, req.ip));
  getById = async (req: FastifyRequest<{ Params: PaymentIdParam }>, reply: FastifyReply) => reply.status(200).send(await this.paymentService.getPayment(req.params.id));
  list = async (req: FastifyRequest<{ Querystring: PaymentQuery }>, reply: FastifyReply) => reply.status(200).send(await this.paymentService.listPayments(req.query, req.user));
  update = async (req: FastifyRequest<{ Params: PaymentIdParam; Body: UpdatePaymentBody }>, reply: FastifyReply) => reply.status(200).send(await this.paymentService.updatePayment(req.params.id, req.body, req.user.sub, req.ip));
  delete = async (req: FastifyRequest<{ Params: PaymentIdParam }>, reply: FastifyReply) => { await this.paymentService.deletePayment(req.params.id, req.user.sub, req.ip); return reply.status(200).send({ message: "Payment deleted successfully" }); };
}
