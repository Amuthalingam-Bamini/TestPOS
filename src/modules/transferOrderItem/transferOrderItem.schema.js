import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

/* --------- INPUT (client ⇢ server) -------------------- */
const createTransferOrderItemSchema = z.object({
  transferOrderId: z.number(),
  variationId: z.number(),
  currentStockSource: z.number().int().min(0),
  currentStockDest:   z.number().int().min(0),
  transferStock:      z.number().int().min(1),
});

const updateTransferOrderItemSchema = createTransferOrderItemSchema.partial();

/* --------- PARAMS ------------------------------------- */
const getTransferOrderItemParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, "id must be numeric"),
});

/* --------- RESPONSE ----------------------------------- */
const transferOrderItemSchema = createTransferOrderItemSchema.extend({
  id: z.number(),
});

const getAllTransferOrderItemsResponseSchema = z.array(transferOrderItemSchema);

/* --------- EXPORT TO FASTIFY -------------------------- */
const { schemas: transferOrderItemSchemas, $ref } = buildJsonSchemas(
  {
    createTransferOrderItemSchema,
    updateTransferOrderItemSchema,
    getTransferOrderItemParamsSchema,
    transferOrderItemSchema,
    getAllTransferOrderItemsResponseSchema,
  },
  { $id: "transferOrderItemSchemas" },
);

export {
  createTransferOrderItemSchema,
  updateTransferOrderItemSchema,
  getTransferOrderItemParamsSchema,
  transferOrderItemSchema,
  getAllTransferOrderItemsResponseSchema,
  transferOrderItemSchemas,
  $ref,
};
