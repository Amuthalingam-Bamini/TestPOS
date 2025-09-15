import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const exportSchema = z.object({
  fileName: z.string().min(1),
  sheet: z.string().min(1),
  status: z.string().optional(),
});

const exportResponseSchema = z.object({
  id: z.number(),
  fileName: z.string(),
  sheet: z.string(),
  status: z.string(),
  createdAt: z.string(),
});

const getAllExportsResponseSchema = z.array(exportResponseSchema);

const updateExportSchema = z.object({
  fileName: z.string().optional(),
  sheet: z.string().optional(),
  status: z.string().optional(),
});

const getExportParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const { schemas: exportSchemas, $ref } = buildJsonSchemas(
  {
    exportSchema,
    exportResponseSchema,
    getAllExportsResponseSchema,
    updateExportSchema,
    getExportParamsSchema,
  },
  { $id: "exportSchemas" }
);

export {
  exportSchemas,
  exportSchema,
  exportResponseSchema,
  getAllExportsResponseSchema,
  updateExportSchema,
  getExportParamsSchema,
  $ref,
};
