import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core fields
const categoryCore = {
  name: z.string({
    required_error: "Name is required",
  }),
};

// Create Category schema
const createCategorySchema = z.object({
  ...categoryCore,
});

// Update Category schema (all fields optional)
const updateCategorySchema = z.object({
  name: z.string().optional(),
});

// Params schema for routes with :id
const getCategoryParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schema
const categoryResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  createdDate: z.string(),  // ISO date string
  modifiedDate: z.string(),
});

// Response schema for getAll - array of categories
const getAllCategoriesResponseSchema = z.array(categoryResponseSchema);

// Response for delete
const deleteCategoryResponseSchema = z.object({
  message: z.string(),
});

const variationResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  sku: z.string(),
  type: z.string(),
  barcode: z.string(),
  measurementUnit: z.string(),
  unitBuyingPrice: z.number(),
  unitSellingPrice: z.number(),
  mrp: z.number(),
  inStock: z.number(),
  expiredDate: z.string().nullable(),
  createdDate: z.string(),
  modifiedDate: z.string(),
  item: z.object({
    id: z.number(),
    name: z.string(),
    category: z.object({
      id: z.number(),
      name: z.string(),
    }),
  }),
});

const getAllVariationsResponseSchema = z.array(variationResponseSchema);


// Build all schemas for Fastify
const { schemas: categorySchemas, $ref } = buildJsonSchemas(
  {
    createCategorySchema,
    updateCategorySchema,
    getCategoryParamsSchema,
    categoryResponseSchema,
    getAllCategoriesResponseSchema,
    deleteCategoryResponseSchema,
    variationResponseSchema,
    getAllVariationsResponseSchema
  },
  { $id: "categorySchemas" }
);

export {
  createCategorySchema,
  updateCategorySchema,
  getCategoryParamsSchema,
  categoryResponseSchema,
  getAllCategoriesResponseSchema,
  deleteCategoryResponseSchema,
  categorySchemas,
  variationResponseSchema,
  getAllVariationsResponseSchema,
  $ref,
};
