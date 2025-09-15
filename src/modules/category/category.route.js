import {
    createCategoryHandler,
    getAllCategoriesHandler,
    getCategoryHandler,
    updateCategoryHandler,
    deleteCategoryHandler,
    getMenuInfoHandler,
    getAllVariationInfoHandler 
  } from "./category.controller.js";
  
  import { $ref } from "./category.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  async function categoryRoutes(server) {
    // Create category
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("createCategorySchema"),
          response: {
            201: $ref("categoryResponseSchema"),
          },
        },
      },
      createCategoryHandler
    );
  
    // Get all categories
    server.get(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          response: {
            200: $ref("getAllCategoriesResponseSchema"),
          },
        },
      },
      getAllCategoriesHandler
    );
  
    // Get category by ID
    server.get(
      "/:id",
      {
        preHandler: [server.authenticate, server.isAdmin],
        schema: {
          params: $ref("getCategoryParamsSchema"),
          response: {
            200: $ref("categoryResponseSchema"),
          },
        },
      },
      getCategoryHandler
    );
  
    // Update category by ID
    server.put(
      "/:id",
      {
        preHandler: [server.authenticate, server.isAdmin],
        schema: {
          params: $ref("getCategoryParamsSchema"),
          body: $ref("updateCategorySchema"),
          response: {
            200: $ref("categoryResponseSchema"),
          },
        },
      },
      updateCategoryHandler
    );
  
    // Delete category by ID
    server.delete(
      "/:id",
      {
        preHandler: [server.authenticate, server.isAdmin],
        schema: {
          params: $ref("getCategoryParamsSchema"),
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
      deleteCategoryHandler
    );

    server.get(
      "/menu-info",
      {
        preHandler: [server.authenticate], // optional: remove if public
        schema: {
          response: {
            200: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  categoryId: { type: "number" },
                  categoryName: { type: "string" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        itemId: { type: "number" },
                        itemName: { type: "string" },
                        price: {type: "number"},
                        variations: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              variationId: { type: "number" },
                              name: { type: "string" },
                             // price: { type: "number" },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      getMenuInfoHandler
    );

    server.get(
      "/variation-info",
      {
        preHandler: [server.authenticate], // Secure route
        schema: {
          response: {
            200: $ref("getAllVariationsResponseSchema"),
          },
        },
      },
      getAllVariationInfoHandler
    );
  }
  
  export default categoryRoutes;
  