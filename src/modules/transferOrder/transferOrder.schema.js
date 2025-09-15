import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// --- Core Transfer Order ---
const transferOrderCore = {
  shipFromId: z.number().int(),
  shipToId: z.number().int(),
  receiver: z.string(),
  note: z.string().optional(),
  status: z.enum(["Pending", "Approved", "Completed", "Cancelled"]).default("Pending"),
};

// --- Variation Schema ---
const variationSchema = z.object({
  id: z.number(),
  name: z.string(),
  inStock: z.number().optional(),
});

// --- Transfer Order Item Schema ---
const transferOrderItemSchema = z.object({
  variationId: z.number(),
  transferStock: z.number().min(1, "transferStock must be at least 1"),
  currentStockSource: z.number().optional(),
  currentStockDest: z.number().optional(),
});

// --- Create/Update Schemas ---
const createTransferOrderSchema = z.object({
  shipFromId: z.number().int(),
  shipToId: z.number().int(),
  receiver: z.string(),
  note: z.string().optional(),
  items: z.array(transferOrderItemSchema),
});

// Request validation
const updateTransferOrderSchema = z.object({
  shipFromId: z.number().optional(),
  shipToId: z.number().optional(),
  receiver: z.string().optional(),
  note: z.string().optional(),
  status: z.enum(["Pending", "Approved", "Completed", "Cancelled"]).optional(),
  items: z.array(transferOrderItemSchema).optional(),
});

// --- Params Schema ---
const getTransferOrderParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// --- Response Schemas ---
const transferOrderResponseSchema = z.object({
  id: z.number(),
  ...transferOrderCore,
  createdAt: z.string(),
  updatedAt: z.string(),
  shipFrom: z.object({ id: z.number(), name: z.string() }).nullable(),
  shipTo: z.object({ id: z.number(), name: z.string() }).nullable(),
  items: z.array(
    transferOrderItemSchema.extend({
      id: z.number(),
      createdAt: z.string(),
      updatedAt: z.string(),
      variation: variationSchema,
    })
  ),
});

const getAllTransferOrdersResponseSchema = z.array(transferOrderResponseSchema);

// --- Build schemas for Fastify ---
const { schemas: transferOrderSchemas, $ref } = buildJsonSchemas(
  {
    createTransferOrderSchema,
    updateTransferOrderSchema,
    getTransferOrderParamsSchema,
    transferOrderResponseSchema,
    getAllTransferOrdersResponseSchema,
  },
  { $id: "transferOrderSchemas" }
);

export {
  createTransferOrderSchema,
  updateTransferOrderSchema,
  getTransferOrderParamsSchema,
  transferOrderResponseSchema,
  getAllTransferOrdersResponseSchema,
  transferOrderSchemas,
  $ref,
};
