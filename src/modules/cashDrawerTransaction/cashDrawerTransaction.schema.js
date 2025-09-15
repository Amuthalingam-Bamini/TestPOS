// 🟣 schema/cashDrawerTransaction.schema.js
import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const transactionTypeEnum = z.enum(["SALE", "REFUND"]);

const cashDrawerTransactionCore = {
  cashDrawerId: z.number(),
  saleId: z.number().optional(), // 🟣 Add saleId for refund linkage
  itemId: z.number().optional(),
  type: transactionTypeEnum,
  amount: z.number(),
  note: z.string().optional(),
};

const createCashDrawerTransactionSchema = z.object({
  cashDrawerId: z.number(),
  saleId: z.number().optional(),
  type: transactionTypeEnum.optional(), // 🟡 changed from required to optional
  itemId: z.number().optional(), // 🔴 ADD THIS LINE
  amount: z.number(),
  note: z.string().optional(),
});

const updateCashDrawerTransactionSchema = z.object({
  cashDrawerId: z.number().optional(),
  saleId: z.number().optional(), // 🟣 Add for update
  type: transactionTypeEnum.optional(),
  amount: z.number().optional(),
  note: z.string().optional(),
});

const getCashDrawerTransactionParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const cashDrawerTransactionResponseSchema = z.object({
  id: z.number(),
  ...cashDrawerTransactionCore,
  createdAt: z.string(),
});

const refundRequestSchema = z.object({
  referenceNumber: z.string(),
  returnedVariationId: z.number(),
  returnedQuantity: z.number().min(1),
  changedVariationId: z.number(),
  changedQuantity: z.number().min(0),
  paymentMethod: z.string(),
  paymentAmount: z.number().min(0),
  description: z.string().optional(),
});

const refundResponseSchema = refundRequestSchema.extend({
  saleId: z.number(),
  oldTotal: z.number(),
  newTotal: z.number(),
  balance: z.number(),
  amount: z.number(),
  type: z.literal("REFUND"),
});

const { schemas: cashDrawerTransactionSchemas, $ref } = buildJsonSchemas(
  {
    createCashDrawerTransactionSchema,
    updateCashDrawerTransactionSchema,
    getCashDrawerTransactionParamsSchema,
    cashDrawerTransactionResponseSchema,
    refundRequestSchema,
    refundResponseSchema
  },
  { $id: "cashDrawerTransactionSchemas" }
);

export {
  createCashDrawerTransactionSchema,
  updateCashDrawerTransactionSchema,
  getCashDrawerTransactionParamsSchema,
  cashDrawerTransactionResponseSchema,
  cashDrawerTransactionSchemas,
  refundRequestSchema,
  refundResponseSchema,
  $ref,
};
