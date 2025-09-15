import { $ref } from "./customer.schema.js";
import {
  createCustomerHandler,
  getAllCustomersHandler,
  getCustomerHandler,
  updateCustomerHandler,
  deleteCustomerHandler,
} from "./customer.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function customerRoutes(server) {
  // Create customer
  server.post(
    "/",
    {
      preHandler: [server.authenticate], 
      schema: {
        body: $ref("createCustomerSchema"),
        response: {
          201: $ref("createCustomerResponseSchema"),
        },
      },
    },
    createCustomerHandler
  );

  // Get all customers
  server.get(
    "/",
    {
      preHandler: [server.authenticate], 
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("createCustomerResponseSchema"),
          },
        },
      },
    },
    getAllCustomersHandler
  );

  // Get customer by ID
  server.get(
    "/:id",
    {
      schema: {
        params: $ref("getCustomerParamsSchema"),
        response: {
          200: $ref("createCustomerResponseSchema"),
        },
      },
    },
    getCustomerHandler
  );

  // Update customer by ID
  server.put(
    "/:id",
    {
      preHandler: [server.authenticate], 
      schema: {
        params: $ref("getCustomerParamsSchema"),
        body: $ref("updateCustomerSchema"),
        response: {
          200: $ref("createCustomerResponseSchema"),
        },
      },
    },
    updateCustomerHandler
  );

  // Delete customer by ID
  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate], 
      schema: {
        params: $ref("getCustomerParamsSchema"),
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
    deleteCustomerHandler
  );
}

export default customerRoutes;
