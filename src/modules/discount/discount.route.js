import {
    createDiscountHandler,
    getAllDiscountsHandler,
    getDiscountHandler,
    updateDiscountHandler,
    deleteDiscountHandler,
  } from "./discount.controller.js";
  import { $ref } from "./discount.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  async function discountRoutes(server) {
    // Create discount
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("createDiscountSchema"),
          response: {
            201: $ref("discountResponseSchema"),
          },
        },
      },
      createDiscountHandler
    );
  
    // Get all discounts
    server.get(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          response: {
            200: $ref("getAllDiscountsResponseSchema"),
          },
        },
      },
      getAllDiscountsHandler
    );
  
    // Get discount by id
    server.get(
      "/:id",
      {
        schema: {
          params: $ref("getDiscountParamsSchema"),
          response: {
            200: $ref("discountResponseSchema"),
          },
        },
      },
      getDiscountHandler
    );
  
    // Update discount by id
    server.put(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getDiscountParamsSchema"),
          body: $ref("updateDiscountSchema"),
          response: {
            200: $ref("discountResponseSchema"),
          },
        },
      },
      updateDiscountHandler
    );
  
    // Delete discount by id
    server.delete(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getDiscountParamsSchema"),
          response: {
            200: $ref("deleteDiscountResponseSchema"),
          },
        },
      },
      deleteDiscountHandler
    );
  }
  
  export default discountRoutes;
  