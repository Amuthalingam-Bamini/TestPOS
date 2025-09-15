import {
    createGRNOrderItemHandler,
    getAllGRNOrderItemsHandler,
    getGRNOrderItemByIdHandler,
    updateGRNOrderItemHandler,
    deleteGRNOrderItemHandler,
  } from "./grnOrderItem.controller.js";
  
  import { $ref } from "./grnOrderItem.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} instance
   */
  async function grnOrderItemRoutes(Server) {
    /* CREATE */
    Server.post(
      "/",
      {
        schema: {
          body: $ref("createGRNOrderItemSchema"),
          response: { 201: $ref("grnOrderItemSchema") },
        },
      },
      createGRNOrderItemHandler
    );
  
    /* READ ALL */
    Server.get(
      "/",
      {
        schema: {
          response: { 200: $ref("getAllGRNOrderItemsResponseSchema") },
        },
      },
      getAllGRNOrderItemsHandler
    );
  
    /* READ ONE */
    Server.get(
      "/:id",
      {
        schema: {
          params: $ref("getGRNOrderItemParamsSchema"),
          response: { 200: $ref("grnOrderItemSchema") },
        },
      },
      getGRNOrderItemByIdHandler
    );
  
    /* UPDATE */
    Server.put(
      "/:id",
      {
        schema: {
          params: $ref("getGRNOrderItemParamsSchema"),
          body: $ref("updateGRNOrderItemSchema"),
          response: { 200: $ref("grnOrderItemSchema") },
        },
      },
      updateGRNOrderItemHandler
    );
  
    /* DELETE */
    Server.delete(
      "/:id",
      {
        schema: {
          params: $ref("getGRNOrderItemParamsSchema"),
          response: {
            200: { type: "object", properties: { message: { type: "string" } } },
          },
        },
      },
      deleteGRNOrderItemHandler
    );
  }
  
  export default grnOrderItemRoutes;
  