import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Create schema: only accept these three fields on create
const createItemPriceChangeSchema = z.object({
  variationId: z.number(),
  newSellingPrice: z.number(),
  newBuyingPrice: z.number(),
});

// Update schema: allow partial update of all fields (optional)
const updateItemPriceChangeSchema = z.object({
  variationId: z.number().optional(),
  itemId: z.number().optional(),
  oldSellingPrice: z.number().optional(),
  oldBuyingPrice: z.number().optional(),
  newSellingPrice: z.number().optional(),
  newBuyingPrice: z.number().optional(),
  sellingDifference: z.number().optional(),
  buyingDifference: z.number().optional(),
});

// Params schema for routes with ID param
const getItemPriceChangeParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schema: full record returned from DB
const itemPriceChangeResponseSchema = z.object({
  id: z.number(),
  itemId: z.number(),
  oldSellingPrice: z.number(),
  oldBuyingPrice: z.number(),
  newSellingPrice: z.number(),
  newBuyingPrice: z.number(),
  sellingDifference: z.number(),
  buyingDifference: z.number(),
  modifiedDate: z.string(), // ISO date string
  variationId: z.number(),
  item: z.object({ id: z.number(), name: z.string() }).nullable().optional(),
  variation: z.object({ id: z.number(), name: z.string() }).nullable().optional(),
});

// Summary schema for your summary endpoint
const priceChangeSummarySchema = z.object({
  item: z
    .object({
      name: z.string(),
    })
    .nullable()
    .optional(),
  variation: z
    .object({
      name: z.string(),
    })
    .nullable()
    .optional(),
  newSellingPrice: z.number(),
  newBuyingPrice: z.number(),
  oldSellingPrice: z.number(),
  oldBuyingPrice: z.number(),
  sellingDifference: z.number(),
  buyingDifference: z.number(),
  modifiedDate: z.string(),
});

const { schemas: itemPriceChangeSchemas, $ref } = buildJsonSchemas(
  {
    createItemPriceChangeSchema,
    updateItemPriceChangeSchema,
    getItemPriceChangeParamsSchema,
    itemPriceChangeResponseSchema,
    priceChangeSummarySchema,
  },
  { $id: "itemPriceChangeSchemas" }
);

export {
  createItemPriceChangeSchema,
  updateItemPriceChangeSchema,
  getItemPriceChangeParamsSchema,
  itemPriceChangeResponseSchema,
  itemPriceChangeSchemas,
  priceChangeSummarySchema,
  $ref,
};
