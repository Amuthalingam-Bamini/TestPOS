// modules/inventory/inventory.schema.js
import { z } from 'zod';
import { buildJsonSchemas } from 'fastify-zod';

const inventorySummarySchema = z.object({
  itemId: z.number(),
  itemName: z.string(),
  openingQuantity: z.number(),
  openingValue: z.number(),
  purchaseQuantity: z.number(),
  purchaseValue: z.number(),
  saleQuantity: z.number(),
  saleValue: z.number(),
  closingQuantity: z.number(),
  closingValue: z.number(),
});

const { schemas: inventorySchemas, $ref } = buildJsonSchemas(
  { inventorySummarySchema },
  { $id: 'inventorySchemas' }
);

export { inventorySchemas, $ref, inventorySummarySchema };
