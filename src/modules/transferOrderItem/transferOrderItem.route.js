import {
    createTransferOrderItemHandler,
    getAllTransferOrderItemsHandler,
    getTransferOrderItemByIdHandler,
    updateTransferOrderItemHandler,
    deleteTransferOrderItemHandler,
  } from "./transferOrderItem.controller.js";
  
  import { $ref } from "./transferOrderItem.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  export default async function transferOrderItemRoutes(server) {
    server.post(
      "/",
      {
        schema: {
          body: $ref("createTransferOrderItemSchema"),
          response: { 201: $ref("transferOrderItemSchema") },
        },
      },
      createTransferOrderItemHandler,
    );
  
    server.get(
      "/",
      {
        schema: {
          response: { 200: $ref("getAllTransferOrderItemsResponseSchema") },
        },
      },
      getAllTransferOrderItemsHandler,
    );
  
    server.get(
      "/:id",
      {
        schema: {
          params: $ref("getTransferOrderItemParamsSchema"),
          response: { 200: $ref("transferOrderItemSchema") },
        },
      },
      getTransferOrderItemByIdHandler,
    );
  
    server.put(
      "/:id",
      {
        schema: {
          params: $ref("getTransferOrderItemParamsSchema"),
          body: $ref("updateTransferOrderItemSchema"),
          response: { 200: $ref("transferOrderItemSchema") },
        },
      },
      updateTransferOrderItemHandler,
    );
  
    server.delete(
      "/:id",
      {
        schema: {
          params: $ref("getTransferOrderItemParamsSchema"),
          response: {
            200: {
              type: "object",
              properties: { message: { type: "string" } },
            },
          },
        },
      },
      deleteTransferOrderItemHandler,
    );
  }
  