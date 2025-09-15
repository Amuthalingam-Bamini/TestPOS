import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const createWasteItemSchema = z.object({
  wasteOrderId: z.number(),
  variationId: z.number(),
  quantity: z.number().int().min(1),
  reason: z.string().min(1),
});

const updateWasteItemSchema = z.object({
  wasteOrderId: z.number().optional(),
  variationId: z.number().optional(),
  quantity: z.number().int().optional(),
  reason: z.string().optional(),
});

const getWasteItemParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response includes fields from Variation
const wasteItemResponseSchema = z.object({
  id: z.number(),
  wasteOrderId: z.number(),
  variationId: z.number(),
  currentStock: z.number().int(),
  buyingPrice: z.number(),     // from variation.unitBuyingPrice
  sellingPrice: z.number(),    // from variation.unitSellingPrice
  mrp: z.number(),
  adjustment: z.number().int(),
  quantity: z.number().int(),
  reason: z.string(),
});

const deleteWasteItemResponseSchema = z.object({
  message: z.string(),
});

const { schemas: wasteItemSchemas, $ref } = buildJsonSchemas(
  {
    createWasteItemSchema,
    updateWasteItemSchema,
    getWasteItemParamsSchema,
    wasteItemResponseSchema,
    deleteWasteItemResponseSchema,
  },
  { $id: "wasteItemSchemas" }
);

export {
  createWasteItemSchema,
  updateWasteItemSchema,
  getWasteItemParamsSchema,
  wasteItemResponseSchema,
  deleteWasteItemResponseSchema,
  wasteItemSchemas,
  $ref,
};
