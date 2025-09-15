import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const createReceivePOSchema = z.object({
  purchaseOrderId: z.number().optional(),
  receivedQuantity: z.number().optional(),
  createdBy: z.string().optional(),
});

const updateReceivePOSchema = z.object({
  receivedQuantity: z.number().optional(),
  totalAmount: z.number().optional(),
});

const getReceivePOParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schemas
const receivePOResponseSchema = z.object({
  id: z.number(),
  purchaseOrderId: z.number().optional(),
  variationName: z.string(),
  unitSellingPrice: z.number(),
  orderedQuantity: z.number(),
  previouslyReceived: z.number(),
  receivedQuantity: z.number(),
  totalAmount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const grnOrderItemSchema = z.object({
  id: z.number(),
  variationId: z.number(),
  buyingPrice: z.number(),
  sellingPrice: z.number(),
  mrp: z.number(),
  receiveStock: z.number(),
});

const grnOrderSchema = z.object({
  id: z.number(),
  status: z.string(),
  vendorName: z.string(),
  location: z.string(),
  createdBy: z.string(),
  paymentStatus: z.string(),
  purchaseOrderId: z.number().optional(), // optional
  createdAt: z.string(),
  items: z.array(grnOrderItemSchema),
});

// Combined response for POST
const receivePOWithGRNSchema = z.object({
  data: z.object({
    receiveRecords: z.array(receivePOResponseSchema),
    grnOrder: grnOrderSchema,
  }),
});

// GET all response
const receivePOArrayResponseSchema = z.object({
  data: z.array(receivePOResponseSchema),
});

const receivedPOStockSchema = z.object({
  itemName: z.string(),
  variationName: z.string(),
  shipTo: z.string(),
  inStock: z.number(),
  quantity: z.number(),
  difference: z.number(),
});

const receivedPOStockResponseSchema = z.array(receivedPOStockSchema);

// Build schemas
const { schemas: receivePOSchemas, $ref } = buildJsonSchemas(
  {
    createReceivePOSchema,
    updateReceivePOSchema,
    getReceivePOParamsSchema,
    receivePOResponseSchema,
    receivePOArrayResponseSchema,
    receivePOWithGRNSchema,
    receivedPOStockSchema,
    receivedPOStockResponseSchema
  },
  { $id: "receivePOSchemas" }
);

export {
  createReceivePOSchema,
  updateReceivePOSchema,
  getReceivePOParamsSchema,
  receivePOResponseSchema,
  receivePOSchemas,
  receivePOWithGRNSchema,
  receivePOArrayResponseSchema,
  receivedPOStockSchema,
  receivedPOStockResponseSchema,
  $ref,
};
