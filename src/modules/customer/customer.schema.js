import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core fields for reuse
const customerCore = {
  name: z.string({
    required_error: "Name is required",
  }),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
};

// Schema for creating a customer
const createCustomerSchema = z.object({
  ...customerCore,
});

// Schema for updating a customer (all fields optional)
const updateCustomerSchema = z.object({
  name: z.string().optional(),
  email: z.string().email("Invalid email address").optional(),
  phone: z.string().optional(),
});

// Schema for path parameters like `:id`
const getCustomerParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Schema for customer response
const createCustomerResponseSchema = z.object({
  id: z.number(),
  ...customerCore,
});

// Schema for array response (getAll)
const getAllCustomersResponseSchema = z.array(createCustomerResponseSchema);

// Schema for delete confirmation
const deleteCustomerResponseSchema = z.object({
  message: z.string(),
});

// Build schemas for Fastify
const { schemas: customerSchemas, $ref } = buildJsonSchemas(
  {
    createCustomerSchema,
    updateCustomerSchema,
    getCustomerParamsSchema,
    createCustomerResponseSchema,
    getAllCustomersResponseSchema,
    deleteCustomerResponseSchema,
  },
  { $id: "customerSchemas" }
);

// Export
export {
  createCustomerSchema,
  updateCustomerSchema,
  getCustomerParamsSchema,
  createCustomerResponseSchema,
  getAllCustomersResponseSchema,
  deleteCustomerResponseSchema,
  customerSchemas,
  $ref,
};
