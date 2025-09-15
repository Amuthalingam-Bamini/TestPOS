import { $ref } from "./itemPriceChange.schema.js";
import {
  createItemPriceChangeHandler,
  getAllItemPriceChangesHandler,
  getItemPriceChangeHandler,
  updateItemPriceChangeHandler,
  deleteItemPriceChangeHandler,
  getPriceChangeSummaryHandler 
} from "./itemPriceChange.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export default async function itemPriceChangeRoutes(server) {
  const preAuth = [server.authenticate, server.isAdmin]; // adjust guards as needed

  /* CREATE */
  server.post(
    "/",
    {
      //preHandler: preAuth,
      schema: {
        body: $ref("createItemPriceChangeSchema"),
        response: { 201: $ref("itemPriceChangeResponseSchema") },
      },
    },
    createItemPriceChangeHandler
  );

  /* READ ALL */
  server.get(
    "/",
    {
      preHandler: server.authenticate, // ✅ Added authentication middleware
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("itemPriceChangeResponseSchema"),
          },
        },
      },
    },
    getAllItemPriceChangesHandler
  );
  
  /* READ ONE */
  server.get(
    "/:id",
    {
      //preHandler: preAuth,
      schema: {
        params: $ref("getItemPriceChangeParamsSchema"),
        response: { 200: $ref("itemPriceChangeResponseSchema") },
      },
    },
    getItemPriceChangeHandler
  );

  /* UPDATE */
  server.put(
    "/:id",
    {
      //preHandler: preAuth,
      schema: {
        params: $ref("getItemPriceChangeParamsSchema"),
        body: $ref("updateItemPriceChangeSchema"),
        response: { 200: $ref("itemPriceChangeResponseSchema") },
      },
    },
    updateItemPriceChangeHandler
  );

  /* DELETE */
  server.delete(
    "/:id",
    {
      //preHandler: preAuth,
      schema: {
        params: $ref("getItemPriceChangeParamsSchema"),
        response: {
          200: { type: "object", properties: { message: { type: "string" } } },
        },
      },
    },
    deleteItemPriceChangeHandler
  );

  server.get(
    "/summary",
    { preHandler: [server.authenticate] },
    getPriceChangeSummaryHandler
  );
}
