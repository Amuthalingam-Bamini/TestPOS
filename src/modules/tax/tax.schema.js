import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core fields for Tax
const taxCore = {
  name: z.string({
    required_error: "Name is required",
  }),
  type: z.string({
    required_error: "Type is required",
  }), // e.g. "percentage", "fixed"
  percentage: z.number({
    required_error: "Percentage is required",
  }),
};

// Create Tax Schema
const createTaxSchema = z.object({
  ...taxCore,
});

// Update Tax Schema (all optional)
const updateTaxSchema = z.object({
  name: z.string().optional(),
  type: z.string().optional(),
  percentage: z.number().optional(),
});

// Params schema for routes with :id
const getTaxParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Tax response schema
const taxResponseSchema = z.object({
  id: z.number(),
  ...taxCore,
  createdDate: z.string(),
  modifiedDate: z.string(),
});

// Array response for getAll
const getAllTaxesResponseSchema = z.array(taxResponseSchema);

// Delete response schema
const deleteTaxResponseSchema = z.object({
  message: z.string(),
});

const { schemas: taxSchemas, $ref } = buildJsonSchemas(
  {
    createTaxSchema,
    updateTaxSchema,
    getTaxParamsSchema,
    taxResponseSchema,
    getAllTaxesResponseSchema,
    deleteTaxResponseSchema,
  },
  { $id: "taxSchemas" }
);

export {
  createTaxSchema,
  updateTaxSchema,
  getTaxParamsSchema,
  taxResponseSchema,
  getAllTaxesResponseSchema,
  deleteTaxResponseSchema,
  taxSchemas,
  $ref,
};
