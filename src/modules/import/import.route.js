import { $ref } from "./import.schema.js";
import { uploadImportHandler, downloadImportHandler, listImportsHandler,deleteImportHandler } from "./import.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function importRoutes(server) {
  // Upload Excel
  server.post(
    "/upload",
    {
      preHandler: [server.authenticate],
      schema: {
        body: $ref("uploadImportSchema"),
        response: {
          201: $ref("importResponseSchema"),
        },
      },
    },
    uploadImportHandler
  );

  // Download Excel
  server.get(
    "/download/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getImportParamsSchema"),
      },
    },
    downloadImportHandler
  );

  // List all uploads
  server.get(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        response: { 200: $ref("importListResponseSchema") },
      },
    },
    listImportsHandler
  );

  // Delete import file
  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: { params: $ref("getImportParamsSchema") },
    },
    deleteImportHandler
  );
}
