// grnOrderItem.schema.js
import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const createGRNOrderItemSchema = z.object({
  grnOrderId: z.number(),
  variationId: z.number(),
  receiveStock: z.number().int().nonnegative(),
});

const updateGRNOrderItemSchema = z.object({
  grnOrderId: z.number().optional(),
  variationId: z.number().optional(),
  receiveStock: z.number().int().nonnegative().optional(),
  buyingPrice: z.number().nonnegative().optional(),
  sellingPrice: z.number().nonnegative().optional(),
  mrp: z.number().nonnegative().optional(),
});

const getGRNOrderItemParamsSchema = z.object({
  id: z.string().regex(/^[0-9]+$/, "Id must be numeric"),
});

const grnOrderItemSchema = z.object({
  id: z.number(),
  grnOrderId: z.number(),
  variationId: z.number(),
  buyingPrice: z.number(),
  sellingPrice: z.number(),
  mrp: z.number(),
  receiveStock: z.number(),
  variation: z.object({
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
    expiredDate: z.string().nullable().optional(),
    discountId: z.number().nullable().optional(),
    taxId: z.number().nullable().optional(),
    chargeId: z.number().nullable().optional(),
    itemId: z.number(),
    createdDate: z.string(),
    modifiedDate: z.string(),
  }),
});

const getAllGRNOrderItemsResponseSchema = z.array(grnOrderItemSchema);

const { schemas: grnOrderItemSchemas, $ref } = buildJsonSchemas(
  {
    createGRNOrderItemSchema,
    updateGRNOrderItemSchema,
    getGRNOrderItemParamsSchema,
    grnOrderItemSchema,
    getAllGRNOrderItemsResponseSchema,
  },
  { $id: "grnOrderItemSchemas" }
);

export {
  createGRNOrderItemSchema,
  updateGRNOrderItemSchema,
  getGRNOrderItemParamsSchema,
  grnOrderItemSchema,
  getAllGRNOrderItemsResponseSchema,
  grnOrderItemSchemas,
  $ref,
};
