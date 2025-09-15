/**
 * @typedef {import('@fastify/jwt').JWT} JWT
 * @typedef {import('fastify').FastifyRequest} FastifyRequest
 */

/**
 * @type {JWT}
 */
FastifyRequest.prototype.jwt;

// global.js

/**
 * @typedef {Object} UserPayload
 * @property {number} id
 * @property {string} email
 * @property {string} name
 */

/**
 * Extend FastifyRequest with `jwt` and `user`
 * @typedef {import('fastify').FastifyRequest & { jwt: import('@fastify/jwt').JWT, user?: UserPayload }} AuthenticatedRequest
 */

/**
 * Extend FastifyInstance with `authenticate` function
 * @typedef {import('fastify').FastifyInstance & { authenticate: (request: AuthenticatedRequest, reply: import('fastify').FastifyReply) => Promise<void> }} AuthenticatedFastifyInstance
 */
