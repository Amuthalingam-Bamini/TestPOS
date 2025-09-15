import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const variationCore = {
  name: z.string({
    required_error: "Name is required",
  }),
  sku: z.string({
    required_error: "SKU is required",
  }),
  type: z.string({
    required_error: "Type is required",
  }),
  barcode: z.string({
    required_error: "Barcode is required",
  }),
  measurementUnit: z.string({
    required_error: "Measurement unit is required",
  }),
  unitBuyingPrice: z.number().nonnegative().default(0).optional(),
  unitSellingPrice: z.number().nonnegative().default(0).optional(),
  mrp: z.number().nonnegative().default(0).optional(),
  inStock: z.number().int().nonnegative().default(0).optional(),
  expiredDate: z.string().datetime().optional().nullable(),
  discountId: z.number().optional().nullable(),
  taxId: z.number().optional().nullable(),
  chargeId: z.number().optional().nullable(),
  itemId: z.number({
    required_error: "Item id is required",
  }),
};

// Create Variation schema (all required except optional fields)
const createVariationSchema = z.object({
  ...variationCore,
});

// Update Variation schema (all optional)
const updateVariationSchema = z.object({
  name: z.string().optional(),
  sku: z.string().optional(),
  type: z.string().optional(),
  barcode: z.string().optional(),
  measurementUnit: z.string().optional(),
  unitBuyingPrice: z.number().nonnegative().optional(),
  unitSellingPrice: z.number().nonnegative().optional(),
  mrp: z.number().nonnegative().optional(),
  inStock: z.number().int().nonnegative().optional(),
  expiredDate: z.string().datetime().optional().nullable(),
  discountId: z.number().optional().nullable(),
  taxId: z.number().optional().nullable(),
  chargeId: z.number().optional().nullable(),
  itemId: z.number().optional(),
});

// Params schema for routes like /:id
const getVariationParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schema for Variation
const createVariationResponseSchema = z.object({
  id: z.number(),
  ...variationCore,
  createdDate: z.string(), // ISO date string
  modifiedDate: z.string(), // ISO date string
});

// Response for getAllVariations (array)
const getAllVariationsResponseSchema = z.array(createVariationResponseSchema);

// Delete response schema
const deleteVariationResponseSchema = z.object({
  message: z.string(),
});

const getVariationsByItemIdParamsSchema = z.object({
  itemId: z.string().regex(/^\d+$/, { message: "itemId must be a number" }),
});

// Build all schemas for Fastify
const { schemas: variationSchemas, $ref } = buildJsonSchemas(
  {
    createVariationSchema,
    updateVariationSchema,
    getVariationParamsSchema,
    createVariationResponseSchema,
    getAllVariationsResponseSchema,
    deleteVariationResponseSchema,
    getVariationsByItemIdParamsSchema
  },
  { $id: "variationSchemas" }
);

export {
  createVariationSchema,
  updateVariationSchema,
  getVariationParamsSchema,
  createVariationResponseSchema,
  getAllVariationsResponseSchema,
  deleteVariationResponseSchema,
  variationSchemas,
  getVariationsByItemIdParamsSchema,
  $ref,
};
