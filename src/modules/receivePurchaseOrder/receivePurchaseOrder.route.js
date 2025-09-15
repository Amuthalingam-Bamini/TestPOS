import { $ref, receivePOWithGRNSchema } from "./receivePurchaseOrder.schema.js";
import {
  createReceivePOHandler,
  getAllReceivePOHandler,
  getReceivePOHandler,
  updateReceivePOHandler,
  deleteReceivePOHandler,
  receivedPurchaseOrderStockHandler,
} from "./receivePurchaseOrder.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function receivePORoutes(server) {
  // ✅ Apply authentication for all routes in this module
  server.addHook("preHandler", server.authenticate);

  server.post(
    "/",
    {
      schema: {
        body: $ref("createReceivePOSchema"),
        response: {
          201: $ref("receivePOWithGRNSchema"),
        },
      },
    },
    createReceivePOHandler
  );

  server.get(
    "/",
    {
      schema: {
        response: { 200: $ref("receivePOArrayResponseSchema") },
      },
    },
    getAllReceivePOHandler
  );

  server.get(
    "/:id",
    {
      schema: {
        params: $ref("getReceivePOParamsSchema"),
        response: { 200: $ref("receivePOResponseSchema") },
      },
    },
    getReceivePOHandler
  );

  server.put(
    "/:id",
    {
      schema: {
        params: $ref("getReceivePOParamsSchema"),
        body: $ref("updateReceivePOSchema"),
        response: { 200: $ref("receivePOResponseSchema") },
      },
    },
    updateReceivePOHandler
  );

  server.delete(
    "/:id",
    {
      schema: {
        params: $ref("getReceivePOParamsSchema"),
        response: {
          200: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    deleteReceivePOHandler
  );

  server.get(
    "/received-stock",
    {
      schema: {
        response: { 200: $ref("receivedPOStockResponseSchema") },
      },
    },
    receivedPurchaseOrderStockHandler
  );
}
