import {
    createPurchaseOrderHandler,
    getAllPurchaseOrdersHandler,
    getPurchaseOrderHandler,
    updatePurchaseOrderHandler,
    deletePurchaseOrderHandler,
    purchaseOrdersInformationHandler,
    purchaseOrderSummaryHandler,
    getPOItemWiseProfitHandler,
    getTotalProfitInfoHandler,
    getAggregatedProfitInfoHandler,
  
  } from "./purchaseOrder.controller.js";
  import { $ref } from "./purchaseOrder.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  export default async function purchaseOrderRoutes(server) {
    // List
    server.get(
      "/",
      {
        preHandler: server.authenticate, // <-- add this to run authentication before handler
        schema: {
          response: {
            200: { type: "array", items: $ref("poResponseSchema") }
          }
        }
      },
      getAllPurchaseOrdersHandler
    );
  
    // Create
    server.post(
      "/",
      {
        schema: {
          body: $ref("createPOSchema"),
          response: { 201: $ref("poResponseSchema") },
        },
      },
      createPurchaseOrderHandler
    );
  
    // Read
    server.get(
      "/:id",
      {
        schema: {
          params: $ref("getPOParamsSchema"),
          response: { 200: $ref("poResponseSchema") },
        },
      },
      getPurchaseOrderHandler
    );
  
    // Update
    server.put(
      "/:id",
      {
        preHandler: server.authenticate,
        schema: {
          params: $ref("getPOParamsSchema"),
          body: $ref("updatePOSchema"),
          response: { 200: $ref("poResponseSchema") },
        },
      },
      updatePurchaseOrderHandler
    );
  
    // Delete
    server.delete(
      "/:id",
      {
        schema: {
          params: $ref("getPOParamsSchema"),
          response: { 200: { type: "object", properties: { message: { type: "string" } } } },
        },
      },
      deletePurchaseOrderHandler
    );

    server.get("/information", {
      preHandler: server.authenticate,
      handler: purchaseOrdersInformationHandler
    });

    server.get(
      "/summary",
      {
        preHandler: server.authenticate,
        schema: { response: { 200: $ref("purchaseOrderSummarySchema") } },
      },
      purchaseOrderSummaryHandler
    );

    server.get("/item-wise-profit", {
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("itemProfitInfoSchema"),
          },
        },
      },
    }, getPOItemWiseProfitHandler);
    
    server.get(
      "/total-profit-info",
      {
        schema: {
          response: {
            200: $ref("totalProfitInfoSchema"),
          },
        },
      },
      getTotalProfitInfoHandler
    );

    server.get(
      "/aggregated-profit-info",
      {
        preHandler: server.authenticate,
        schema: {
          response: {
            200: {
              type: "array",
              items: $ref("aggregatedProfitInfoSchema"),
            },
          },
        },
      },
      getAggregatedProfitInfoHandler
    );

  }
  