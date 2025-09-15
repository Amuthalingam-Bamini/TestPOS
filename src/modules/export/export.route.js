import {
    createExportHandler,
    getAllExportsHandler,
    getExportHandler,
    updateExportHandler,
    deleteExportHandler,
  } from "./export.controller.js";
  import { $ref } from "./export.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  export async function exportRoutes(server) {
    // Create export
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("exportSchema"),
          response: { 201: $ref("exportResponseSchema") },
        },
      },
      createExportHandler
    );
  
    // Get all exports
    server.get(
      "/",
      {
        preHandler: [server.authenticate],
        schema: { response: { 200: $ref("getAllExportsResponseSchema") } },
      },
      getAllExportsHandler
    );
  
    // Get export by ID
    server.get(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getExportParamsSchema"),
          response: { 200: $ref("exportResponseSchema") },
        },
      },
      getExportHandler
    );
  
    // Update export
    server.put(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getExportParamsSchema"),
          body: $ref("updateExportSchema"),
          response: { 200: $ref("exportResponseSchema") },
        },
      },
      updateExportHandler
    );
  
    // Delete export
    server.delete(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getExportParamsSchema"),
          response: { 200: { type: "object", properties: { message: { type: "string" } } } },
        },
      },
      deleteExportHandler
    );
  }
  