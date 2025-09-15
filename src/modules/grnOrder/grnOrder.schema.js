import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// GRNOrder schema
const grnOrderSchema = z.object({
  id: z.number().optional(),
  status: z.string(),
  vendorName: z.string(),
  location: z.string(),
  createdBy: z.string(),
  paymentStatus: z.string(),
  purchaseOrderId: z.number().optional(),
  createdAt: z.string().optional(),
});

// GRNOrderItem schema
const grnOrderItemSchema = z.object({
  id: z.number().optional(),
  grnOrderId: z.number(),
  variationId: z.number(),
  buyingPrice: z.number(),
  sellingPrice: z.number(),
  mrp: z.number(),
  receiveStock: z.number(),
});

// Input schema for creating GRN with items
const createGRNSchema = z.object({
  grn: grnOrderSchema.omit({ id: true, createdAt: true }),
  items: z.array(grnOrderItemSchema.omit({ id: true, grnOrderId: true })),
});

// Response schema
const grnResponseSchema = grnOrderSchema.extend({
  items: z.array(grnOrderItemSchema),
});

// Response for GRNOrders by purchaseOrderId (array of GRNResponse)
const grnByPurchaseOrderResponseSchema = z.array(grnResponseSchema);

const { schemas: grnSchemas, $ref } = buildJsonSchemas(
  { grnOrderSchema, grnOrderItemSchema, createGRNSchema, grnResponseSchema, grnByPurchaseOrderResponseSchema },
  { $id: "grnSchemas" }
);

export {
  grnSchemas,
  $ref,
  grnOrderSchema,
  grnOrderItemSchema,
  createGRNSchema,
  grnResponseSchema,
  grnByPurchaseOrderResponseSchema
};
