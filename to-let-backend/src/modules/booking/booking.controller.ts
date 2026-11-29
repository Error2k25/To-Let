import type { FastifyRequest, FastifyReply } from 'fastify';
import type { BookingService } from './booking.service.js';
import type { CreateBookingBody, UpdateBookingStatusBody, BookingIdParam } from './booking.schema.js';

export class BookingController {
  constructor(private bookingService: BookingService) {}

  create = async (request: FastifyRequest<{ Body: CreateBookingBody }>, reply: FastifyReply) => {
    const booking = await this.bookingService.createBooking(request.user.sub, request.body, request.ip);
    return reply.status(201).send(booking);
  };

  getMyBookings = async (request: FastifyRequest, reply: FastifyReply) => {
    const bookings = await this.bookingService.getMyBookings(request.user.sub);
    return reply.status(200).send(bookings);
  };

  getListingBookings = async (request: FastifyRequest<{ Params: { buildingId: string } }>, reply: FastifyReply) => {
    const bookings = await this.bookingService.getListingBookings(request.user.sub, request.params.buildingId, false);
    return reply.status(200).send(bookings);
  };

  updateStatus = async (request: FastifyRequest<{ Params: BookingIdParam; Body: UpdateBookingStatusBody }>, reply: FastifyReply) => {
    const booking = await this.bookingService.updateBookingStatus(request.user.sub, request.params.id, request.body, false, request.ip);
    return reply.status(200).send(booking);
  };
}
