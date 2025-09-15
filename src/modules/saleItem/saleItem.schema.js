import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const saleItemCore = {
  saleId: z.number().optional(),
  variationId: z.number(),
  quantity: z.number().min(1),
  discountId: z.number().optional(),
  taxId: z.number().optional(),
};

const createSaleItemSchema = z.object({ ...saleItemCore });

const updateSaleItemSchema = z.object({ ...saleItemCore });

const getSaleItemParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const saleItemResponseSchema = z.object({
  id: z.number(),
  unitPrice: z.number(),
  totalPrice: z.number(),
  ...saleItemCore,
});

const { schemas: saleItemSchemas, $ref } = buildJsonSchemas(
  {
    createSaleItemSchema,
    updateSaleItemSchema,
    getSaleItemParamsSchema,
    saleItemResponseSchema,
  },
  { $id: "saleItemSchemas" }
);

export {
  createSaleItemSchema,
  updateSaleItemSchema,
  getSaleItemParamsSchema,
  saleItemResponseSchema,
  saleItemSchemas,
  $ref,
};
