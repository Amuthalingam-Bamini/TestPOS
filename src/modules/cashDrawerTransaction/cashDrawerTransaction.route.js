// 🟣 routes/cashDrawerTransaction.route.js
import {
  createTransactionHandler,
  getAllTransactionsHandler,
  getTransactionByIdHandler,
  updateTransactionHandler,
  deleteTransactionHandler,
  refundCashDrawerTransactionHandler, // 🟣 New
  refundHandler,  
  getRefundsForCashierHandler 
} from "./cashDrawerTransaction.controller.js";
import { $ref } from "./cashDrawerTransaction.schema.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function cashDrawerTransactionRoutes(server) {
  // 🟣 REFUND endpoint
  server.post(
    "/refund",
    {
      schema: {
        body: $ref("createCashDrawerTransactionSchema"), // 🟣 Uses same schema
        response: {
          201: $ref("cashDrawerTransactionResponseSchema"),
        },
      },
    },
    refundCashDrawerTransactionHandler
  );

  // 🟢 Existing
  server.post(
    "/",
    {
      schema: {
        body: $ref("createCashDrawerTransactionSchema"),
        response: {
          201: $ref("cashDrawerTransactionResponseSchema"),
        },
      },
    },
    createTransactionHandler
  );

  server.get(
    "/",
    {
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("cashDrawerTransactionResponseSchema"),
          },
        },
      },
    },
    getAllTransactionsHandler
  );

  server.get(
    "/:id",
    {
      schema: {
        params: $ref("getCashDrawerTransactionParamsSchema"),
        response: {
          200: $ref("cashDrawerTransactionResponseSchema"),
        },
      },
    },
    getTransactionByIdHandler
  );

  server.put(
    "/:id",
    {
      schema: {
        params: $ref("getCashDrawerTransactionParamsSchema"),
        body: $ref("updateCashDrawerTransactionSchema"),
        response: {
          200: $ref("cashDrawerTransactionResponseSchema"),
        },
      },
    },
    updateTransactionHandler
  );

  server.delete(
    "/:id",
    {
      schema: {
        params: $ref("getCashDrawerTransactionParamsSchema"),
        response: {
          200: {
            type: "object",
            properties: {
              message: { type: "string" },
            },
          },
        },
      },
    },
    deleteTransactionHandler
  );

  server.post(
    "/refund-exchange",
    {
      preHandler: [server.authenticate],  // <-- add this line for auth check
      schema: {
        body: $ref("refundRequestSchema"),
        response: {
          201: $ref("refundResponseSchema"),
        },
      },
    },
    refundHandler
  );

  server.get(
    "/refunds/info",
    { preHandler: [server.authenticate] },  // make sure this route is protected
    getRefundsForCashierHandler
  );
}

export default cashDrawerTransactionRoutes;
