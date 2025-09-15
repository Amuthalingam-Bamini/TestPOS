import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const chargeCore = {
  name: z.string(),
  amount: z.number(),
  type: z.string(),
};

// Create schema
const createChargeSchema = z.object({ ...chargeCore });

// Update schema
const updateChargeSchema = z.object({
  name: z.string().optional(),
  amount: z.number().optional(),
  type: z.string().optional(),
});

// Params schema
const chargeParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response schemas
const chargeResponseSchema = z.object({
  id: z.number(),
  ...chargeCore,
  createdDate: z.string(),
  modifiedDate: z.string(),
});
const getAllChargesResponseSchema = z.array(chargeResponseSchema);
const deleteChargeResponseSchema = z.object({ message: z.string() });

const { schemas: chargeSchemas, $ref } = buildJsonSchemas(
  {
    createChargeSchema,
    updateChargeSchema,
    chargeParamsSchema,
    chargeResponseSchema,
    getAllChargesResponseSchema,
    deleteChargeResponseSchema,
  },
  { $id: "chargeSchemas" }
);

export {
  createChargeSchema,
  updateChargeSchema,
  chargeParamsSchema,
  chargeResponseSchema,
  getAllChargesResponseSchema,
  deleteChargeResponseSchema,
  chargeSchemas,
  $ref,
};
