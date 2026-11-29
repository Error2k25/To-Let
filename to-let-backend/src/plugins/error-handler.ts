import fp from 'fastify-plugin';
import type { FastifyPluginAsync, FastifyError, FastifyRequest, FastifyReply } from 'fastify';

/**
 * Centralized Fastify Error Handler.
 * Formats errors into standard, predictable HTTP payloads:
 * { statusCode, error, message, details? }
 */
const errorHandlerPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
    // Log error asynchronously with request context
    request.log.error({
      err: error,
      url: request.raw.url,
      method: request.raw.method,
      statusCode: error.statusCode,
    }, 'Request execution error');

    // 1. Schema Validation Errors (Ajv / TypeBox)
    if (error.validation) {
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Request validation failed',
        details: error.validation.map((v) => ({
          params: v.params,
          message: v.message,
          instancePath: v.instancePath,
        })),
      });
    }

    // 2. Prisma Known Errors
    if ((error as any).code === 'P2002') {
      const target = (error as any).meta?.target;
      return reply.status(409).send({
        statusCode: 409,
        error: 'Conflict',
        message: `Resource with this ${Array.isArray(target) ? target.join(', ') : 'field'} already exists`,
      });
    }

    if ((error as any).code === 'P2003') {
      const target = (error as any).meta?.field_name || (error as any).meta?.constraint || 'referenced record';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: `Invalid reference: the specified ${target} does not exist`,
      });
    }

    if ((error as any).code === 'P2025') {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Requested record does not exist',
      });
    }

    // 3. Explicit HTTP Status Errors
    const statusCode = error.statusCode || 500;
    if (statusCode < 500) {
      return reply.status(statusCode).send({
        statusCode,
        error: error.name || 'Client Error',
        message: error.message,
      });
    }

    // 4. Internal Server Error (Sanitize in production)
    return reply.status(500).send({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred. Please try again later.',
    });
  });
};

export default fp(errorHandlerPlugin, {
  name: 'error-handler-plugin',
});
