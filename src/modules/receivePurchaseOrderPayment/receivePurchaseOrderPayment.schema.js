import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Input schema for creating payment
const createReceivePaymentSchema = z.object({
  grnId: z.number(),
  paidAmount: z.number(),
  paymentMethod: z.string(),
});

// Response schema
const receivePaymentResponseSchema = z.object({
  id: z.number(),
  grnId: z.number(),
  amount: z.number(),
  paidAmount: z.number(),
  pendingAmount: z.number(),
  paymentStatus: z.string(),
  paymentMethod: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// Input schema for GRN payments
const receivedPaymentGrnSchema = z.object({
  grnId: z.number(),
});

// Response schema
const receivedPaymentGrnResponseSchema = z.object({
  grnId: z.number(),
  amount: z.number(),
  paidAmount: z.number(),
  pendingAmount: z.number(),
  paymentStatus: z.string(),
  paymentMethod: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const { schemas: receivePaymentSchemas, $ref } = buildJsonSchemas(
  { createReceivePaymentSchema, receivePaymentResponseSchema,receivedPaymentGrnResponseSchema, receivedPaymentGrnSchema },
  { $id: "receivePaymentSchemas" }
);

export { receivePaymentSchemas, $ref, createReceivePaymentSchema,receivedPaymentGrnResponseSchema, receivedPaymentGrnSchema,receivePaymentResponseSchema };
