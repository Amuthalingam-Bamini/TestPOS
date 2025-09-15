import {
    createWasteItemHandler,
    getAllWasteItemsHandler,
    getWasteItemByIdHandler,
    updateWasteItemHandler,
    deleteWasteItemHandler,
  } from "./wasteItem.controller.js";
  
  import { $ref } from "./wasteItem.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} fastify
   */
  export default async function wasteItemRoutes(fastify) {
    fastify.post(
      "/",
      {
        schema: {
          body: $ref("createWasteItemSchema"),
          response: { 201: $ref("wasteItemResponseSchema") },
        },
      },
      createWasteItemHandler
    );
  
    fastify.get(
      "/",
      {
        schema: {
          response: {
            200: {
              type: "array",
              items: $ref("wasteItemResponseSchema"),
            },
          },
        },
      },
      getAllWasteItemsHandler
    );
  
    fastify.get(
      "/:id",
      {
        schema: {
          params: $ref("getWasteItemParamsSchema"),
          response: { 200: $ref("wasteItemResponseSchema") },
        },
      },
      getWasteItemByIdHandler
    );
  
    fastify.put(
      "/:id",
      {
        schema: {
          params: $ref("getWasteItemParamsSchema"),
          body: $ref("updateWasteItemSchema"),
          response: { 200: $ref("wasteItemResponseSchema") },
        },
      },
      updateWasteItemHandler
    );
  
    fastify.delete(
      "/:id",
      {
        schema: {
          params: $ref("getWasteItemParamsSchema"),
          response: { 200: $ref("deleteWasteItemResponseSchema") },
        },
      },
      deleteWasteItemHandler
    );
  }
  