import { $ref } from "./transferOrder.schema.js";
import {
  createTransferOrderHandler,
  getAllTransferOrdersHandler,
  getTransferOrderHandler,
  updateTransferOrderHandler,
  deleteTransferOrderHandler,
  receivedTransferOrderHandler
} from "./transferOrder.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function transferOrderRoutes(server) {
  // Create
  server.post(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        body: $ref("createTransferOrderSchema"),
        response: { 201: $ref("transferOrderResponseSchema") },
      },
    },
    createTransferOrderHandler
  );

  // Get all
  server.get(
    "/",
    {
      preHandler: [server.authenticate],
      schema: { response: { 200: $ref("getAllTransferOrdersResponseSchema") } },
    },
    getAllTransferOrdersHandler
  );

  server.get(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getTransferOrderParamsSchema"),
        response: { 200: $ref("transferOrderResponseSchema") },
      },
    },
    getTransferOrderHandler
  );

  // Update
  server.put(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getTransferOrderParamsSchema"),
        body: $ref("updateTransferOrderSchema"),
        response: { 200: $ref("transferOrderResponseSchema") },
      },
    },
    updateTransferOrderHandler
  );

  // Delete
  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getTransferOrderParamsSchema"),
        response: {
          200: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    deleteTransferOrderHandler
  );

  server.put(
    "/received/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getTransferOrderParamsSchema"),
        response: { 200: $ref("transferOrderResponseSchema") },
      },
    },
    receivedTransferOrderHandler
  );
}
