import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const uploadImportSchema = z.object({
  file: z.any(),
});

const getImportParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const sheetStatsSchema = z.object({
  sheetName: z.string(),
  totalRecords: z.number(),
  errorLines: z.number(),
  failedRecords: z.number(),
  finishedRecords: z.number(),
  progress: z.number(),
});

const importResponseSchema = z.object({
  id: z.number(),
  fileName: z.string(),
  status: z.enum(["PROCESSING", "COMPLETED"]),
  createdAt: z.string(),
  createdBy: z.number(),
  stats: z.array(sheetStatsSchema).optional(),
});

const importListResponseSchema = z.array(importResponseSchema);

const { schemas: importSchemas, $ref } = buildJsonSchemas(
  {
    uploadImportSchema,
    getImportParamsSchema,
    importResponseSchema,
    importListResponseSchema,
  },
  { $id: "importSchemas" }
);

export { uploadImportSchema, getImportParamsSchema, importResponseSchema, importListResponseSchema, importSchemas, $ref };
