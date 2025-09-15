import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core discount fields
const discountCore = {
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  percentage: z.number().min(0, "Percentage must be >= 0"),
  validFrom: z.string().datetime().optional(),
  expiresOn: z.string().datetime().optional(),
  days: z.string().optional(),
  buyDiscount: z.number().min(0).optional(),
};

// Create Discount schema
const createDiscountSchema = z.object({
  ...discountCore,
});

// Update Discount schema
const updateDiscountSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional(),
  percentage: z.number().min(0).optional(),
  validFrom: z.string().datetime().optional(),
  expiresOn: z.string().datetime().optional(),
  days: z.string().optional(),
  buyDiscount: z.number().min(0).optional(),
});

// Params schema for :id
const getDiscountParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schema
const discountResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  percentage: z.number(),
  validFrom: z.string().nullable(),
  expiresOn: z.string().nullable(),
  days: z.string().nullable(),
  buyDiscount: z.number().nullable(),
  createdDate: z.string(),
  modifiedDate: z.string(),
});

const getAllDiscountsResponseSchema = z.array(discountResponseSchema);

const deleteDiscountResponseSchema = z.object({
  message: z.string(),
});

const { schemas: discountSchemas, $ref } = buildJsonSchemas(
  {
    createDiscountSchema,
    updateDiscountSchema,
    getDiscountParamsSchema,
    discountResponseSchema,
    getAllDiscountsResponseSchema,
    deleteDiscountResponseSchema,
  },
  { $id: "discountSchemas" }
);

export {
  createDiscountSchema,
  updateDiscountSchema,
  getDiscountParamsSchema,
  discountResponseSchema,
  getAllDiscountsResponseSchema,
  deleteDiscountResponseSchema,
  discountSchemas,
  $ref,
};
