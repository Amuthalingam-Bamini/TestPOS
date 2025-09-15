import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core schema for Payment
const paymentCore = {
  saleId: z.number({
    required_error: "Sale ID is required",
    invalid_type_error: "Sale ID must be a number",
  }),
  amount: z.number({
    required_error: "Amount is required",
    invalid_type_error: "Amount must be a number",
  }),
  balance: z.number({
    required_error: "balance is required",
    invalid_type_error: "Amount must be a number",
  }),
  paymentMethod: z.string({
    required_error: "Payment method is required",
  }),
  paymentDate: z.date().optional(),
};

// Schema to create a payment
const createPaymentSchema = z.object(paymentCore);

// Schema to update a payment (optional fields)
const updatePaymentSchema = z.object({
  saleId: z.number().optional(),
  amount: z.number().optional(),
  balance: z.number().optional(),
  paymentMethod: z.string().optional(),
  paymentDate: z.date().optional(),
});

// Params for routes like `/payments/:id`
const getPaymentParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schema for a single payment
const paymentResponseSchema = z.object({
  id: z.number(),
  ...paymentCore,
  paymentDate: z.date(),
});

// Array response schema for getAllPayments
const getAllPaymentsResponseSchema = z.array(paymentResponseSchema);

// Schema for delete response
const deletePaymentResponseSchema = z.object({
  message: z.string(),
});

// Register schemas with Fastify
const { schemas: paymentSchemas, $ref } = buildJsonSchemas(
  {
    createPaymentSchema,
    updatePaymentSchema,
    getPaymentParamsSchema,
    paymentResponseSchema,
    getAllPaymentsResponseSchema,
    deletePaymentResponseSchema,
  },
  { $id: "paymentSchemas" }
);

// Export schemas and $ref
export {
  createPaymentSchema,
  updatePaymentSchema,
  getPaymentParamsSchema,
  paymentResponseSchema,
  getAllPaymentsResponseSchema,
  deletePaymentResponseSchema,
  paymentSchemas,
  $ref,
};
