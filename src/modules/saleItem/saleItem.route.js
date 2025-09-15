import {
    createSaleItemHandler,
    getAllSaleItemsHandler,
    getSaleItemByIdHandler,
    updateSaleItemHandler,
    deleteSaleItemHandler,
  } from "./saleItem.controller.js";
  
  import { $ref } from "./saleItem.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  async function saleItemRoutes(server) {
    server.post("/", {
      schema: {
        body: $ref("createSaleItemSchema"),
        response: { 201: $ref("saleItemResponseSchema") },
      },
    }, createSaleItemHandler);
  
    server.get("/", {
      schema: {
        response: { 200: { type: "array", items: $ref("saleItemResponseSchema") } },
      },
    }, getAllSaleItemsHandler);
  
    server.get("/:id", {
      schema: {
        params: $ref("getSaleItemParamsSchema"),
        response: { 200: $ref("saleItemResponseSchema") },
      },
    }, getSaleItemByIdHandler);
  
    server.put("/:id", {
      schema: {
        params: $ref("getSaleItemParamsSchema"),
        body: $ref("updateSaleItemSchema"),
        response: { 200: $ref("saleItemResponseSchema") },
      },
    }, updateSaleItemHandler);
  
    server.delete("/:id", {
      schema: {
        params: $ref("getSaleItemParamsSchema"),
        response: {
          200: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    }, deleteSaleItemHandler);
  }
  
  export default saleItemRoutes;
  