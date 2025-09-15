import {
    createPaymentHandler,
    getAllPaymentsHandler,
    getPaymentByIdHandler,
    updatePaymentByIdHandler,
    deletePaymentByIdHandler,
    getPaymentCashierInfoHandlerByUserId 
  } from "./payment.controller.js";
  
  import { $ref } from "./payment.schema.js"; // If you're using JSON schema validation
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  async function paymentRoutes(server) {
    // Create a new payment
    server.post(
      "/",
      {
        schema: {
          body: $ref("createPaymentSchema"),
          response: {
            201: $ref("paymentResponseSchema"),
          },
        },
      },
      createPaymentHandler
    );
  
    // Get all payments
    server.get(
      "/",
      {
        schema: {
          response: {
            200: {
              type: "array",
              items: $ref("paymentResponseSchema"),
            },
          },
        },
      },
      getAllPaymentsHandler
    );
  
    // Get a single payment by ID
    server.get(
      "/:id",
      {
        schema: {
          params: $ref("getPaymentParamsSchema"),
          response: {
            200: $ref("paymentResponseSchema"),
          },
        },
      },
      getPaymentByIdHandler
    );
  
    // Update a payment by ID
    server.put(
      "/:id",
      {
        schema: {
          params: $ref("getPaymentParamsSchema"),
          body: $ref("updatePaymentSchema"),
          response: {
            200: $ref("paymentResponseSchema"),
          },
        },
      },
      updatePaymentByIdHandler
    );
  
    // Delete a payment by ID
    server.delete(
      "/:id",
      {
        schema: {
          params: $ref("getPaymentParamsSchema"),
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
      deletePaymentByIdHandler
    );

    server.get("/cashier-info/:id", {
      preHandler: [server.authenticate], // Require login
      handler: getPaymentCashierInfoHandlerByUserId,
    });
  }
  
  export default paymentRoutes;
  