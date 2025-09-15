// src/modules/inventoryHistory/inventoryHistory.route.js
import {
    createInventoryHistoryHandler,
    getAllInventoryHistoriesHandler,
    getInventoryHistoryByIdHandler,
    updateInventoryHistoryHandler,
    deleteInventoryHistoryHandler,
    getInventoryAdjustmentInfoHandler,
    getDashboardSummaryHandler ,
    getAllStockHandler
  } from "./inventoryHistory.controller.js";
  
  import { $ref } from "./inventoryHistory.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  export default async function inventoryHistoryRoutes(server) {
    server.post("/", {
      schema: {
        body: $ref("createInventoryHistorySchema"),
        response: { 201: $ref("inventoryHistoryResponseSchema") },
      },
    }, createInventoryHistoryHandler);
  
    server.get("/", {
      schema: {
        response: { 200: $ref("getAllInventoryHistoriesResponseSchema") },
      },
    }, getAllInventoryHistoriesHandler);
  
    server.get("/:id", {
      schema: {
        params: $ref("getInventoryHistoryParamsSchema"),
        response: { 200: $ref("inventoryHistoryResponseSchema") },
      },
    }, getInventoryHistoryByIdHandler);
  
    server.put("/:id", {
      schema: {
        params: $ref("getInventoryHistoryParamsSchema"),
        body: $ref("updateInventoryHistorySchema"),
        response: { 200: $ref("inventoryHistoryResponseSchema") },
      },
    }, updateInventoryHistoryHandler);
  
    server.delete("/:id", {
      schema: {
        params: $ref("getInventoryHistoryParamsSchema"),
        response: { 200: { type: "object", properties: { message: { type: "string" } } } },
      },
    }, deleteInventoryHistoryHandler);

    server.get(
      "/inventory-adjustments",
      {
        schema: {
          response: {
            200: $ref("getInventoryAdjustmentInfoResponseSchema")
          }
        }
      },
      getInventoryAdjustmentInfoHandler
    );

    server.get(
      "/summary",
      {
        onRequest: [server.authenticate], // 🔐 Require authentication
        schema: {
          response: {
            200: $ref("dashboardSummarySchema"),
          },
        },
      },
      getDashboardSummaryHandler
    );

    server.get(
      "/stock",
      {
        onRequest: [server.authenticate], // 🔐 require authentication
        schema: {
          response: {
            200: $ref("getAllStockResponseSchema"),
          },
        },
      },
      getAllStockHandler
    );
  }

  