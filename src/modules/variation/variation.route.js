import { $ref } from "./variation.schema.js";
import {
  createVariationHandler,
  getAllVariationsHandler,
  getVariationHandler,
  updateVariationHandler,
  deleteVariationHandler,
  getVariationsByItemIdHandler,
  getAllVariationsWithDetailsHandler
} from "./variation.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function variationRoutes(server) {
  // Create Variation
  server.post(
    "/",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        body: $ref("createVariationSchema"),
        response: {
          201: $ref("createVariationResponseSchema"),
        },
      },
    },
    createVariationHandler
  );

  // Get all Variations
  server.get(
    "/",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("createVariationResponseSchema"),
          },
        },
      },
    },
    getAllVariationsHandler
  );

  // Get Variation by ID
  server.get(
    "/:id",
    {
      schema: {
        params: $ref("getVariationParamsSchema"),
        response: {
          200: $ref("createVariationResponseSchema"),
        },
      },
    },
    getVariationHandler
  );

  // Update Variation by ID
  server.put(
    "/:id",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        params: $ref("getVariationParamsSchema"),
        body: $ref("updateVariationSchema"),
        response: {
          200: $ref("createVariationResponseSchema"),
        },
      },
    },
    updateVariationHandler
  );

  // Delete Variation by ID
  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getVariationParamsSchema"),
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
    deleteVariationHandler
  );

  server.get(
    "/item/:itemId",
    {
      schema: {
        params: $ref("getVariationsByItemIdParamsSchema"),
        response: {
          200: {
            type: "array",
            items: $ref("createVariationResponseSchema"),
          },
        },
      },
    },
    getVariationsByItemIdHandler
  );

  server.get(
    "/with-details",
    {
      preHandler: [server.authenticate],
      schema: {
        response: {
          200: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "number" },
                name: { type: "string" },
                sku: { type: "string" },
                type: { type: "string" },
                barcode: { type: "string" },
                measurementUnit: { type: "string" },
                unitBuyingPrice: { type: "number" },
                unitSellingPrice: { type: "number" },
                mrp: { type: "number" },
                inStock: { type: "number" },
                expiredDate: { type: ["string", "null"] },
                item: {
                  type: "object",
                  properties: {
                    id: { type: "number" },
                    name: { type: "string" },
                  },
                },
                discount: {
                  type: ["object", "null"],
                  properties: {
                    id: { type: "number" },
                    name: { type: "string" },
                    percentage: { type: "number" },
                    description: { type: "string" },
                  },
                },
              },
            },
          },
        },
      },
    },
    getAllVariationsWithDetailsHandler
  );
  

}

export default variationRoutes;
