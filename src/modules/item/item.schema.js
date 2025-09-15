import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const variationInputSchema = z.object({
  name: z.string(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  measurementUnit: z.string().optional(),
  type: z.string().optional(),
  unitBuyingPrice: z.number().nonnegative().default(0),
  unitSellingPrice: z.number().nonnegative().default(0),
  mrp: z.number().nonnegative().default(0),
  inStock: z.number().int().nonnegative().default(0),
  discountId: z.number().optional(),
  taxId: z.number().optional(),
  chargeId: z.number().optional(),
  expiredDate: z.string().optional(),
});

const createItemSchema = z.object({
  name: z.string(),
  sku: z.string(),
  description: z.string().optional(),
  inStock: z.number().int().nonnegative().optional(), 
  categoryId: z.number(),
  variations: z.array(variationInputSchema).optional(),
});

const updateItemSchema = createItemSchema.partial();

const itemResponseSchema = createItemSchema.extend({
  id: z.number(),
  createdDate: z.string(),
  modifiedDate: z.string(),
  inStock: z.number().int().nonnegative(),
  variations: z.array(variationInputSchema).optional(),
});

const getItemParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID must be numeric"),
});

const lowStockVariationResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  sku: z.string(),
  barcode: z.string(),
  measurementUnit: z.string(),
  type: z.string(),
  unitBuyingPrice: z.number(),
  unitSellingPrice: z.number(),
  mrp: z.number(),
  inStock: z.number(),
  expiredDate: z.string().nullable(),
  item: z.object({
    id: z.number(),
    name: z.string(),
    sku: z.string(),
    description: z.string().nullable(),
    inStock: z.number(),
    category: z.object({
      id: z.number(),
      name: z.string(),
    }),
  }),
});

const expiredVariationResponseSchema = z.object({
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
  expiredDate: z.string().nullable(),
  createdDate: z.string(),
  modifiedDate: z.string(),
  item: z.object({
    id: z.number(),
    name: z.string(),
    sku: z.string(),
    inStock: z.number(),
    description: z.string().nullable(),
    createdDate: z.string(),
    modifiedDate: z.string(),
    category: z.object({
      id: z.number(),
      name: z.string(),
    }),
  }),
});

const variationSchema = z.object({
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
  expiredDate: z.string().nullable(),
  createdDate: z.string(),
  modifiedDate: z.string(),
});

const inactiveItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  sku: z.string(),
  inStock: z.number(),
  description: z.string().nullable(),
  createdDate: z.string(),
  modifiedDate: z.string(),
  category: z.object({
    id: z.number(),
    name: z.string(),
  }),
  variations: z.array(variationSchema),
});

export const { schemas: itemSchemas, $ref } = buildJsonSchemas(
  {
    createItemSchema,
    updateItemSchema,
    itemResponseSchema,
    getItemParamsSchema,
    lowStockVariationResponseSchema,
    expiredVariationResponseSchema,
    inactiveItemSchema
  },
  { $id: "itemSchemas" }
);
