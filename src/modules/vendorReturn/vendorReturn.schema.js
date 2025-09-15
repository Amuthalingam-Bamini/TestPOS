import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const vendorReturnItem = {
  variationId: z.number(),
  quantity: z.number(),
};

const vendorReturnBase = {
  vendorId: z.number(),
  returnReason: z.string(),
  note: z.string().optional(),
  items: z.array(z.object(vendorReturnItem)),
  status: z.string().optional(),
};

const createVendorReturnSchema = z.object(vendorReturnBase);

const updateVendorReturnSchema = z.object({
  returnReason: z.string().optional(),
  note: z.string().optional(),
  items: z.array(z.object(vendorReturnItem)).optional(),
  status: z.string().optional(),
});

const getVendorReturnParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const vendorReturnResponseSchema = z.object({
  id: z.number(),
  createdAt: z.string(),
  ...vendorReturnBase,
});

const deleteVendorReturnResponseSchema = z.object({ message: z.string() });

const { schemas: vendorReturnSchemas, $ref } = buildJsonSchemas(
  {
    createVendorReturnSchema,
    updateVendorReturnSchema,
    getVendorReturnParamsSchema,
    vendorReturnResponseSchema,
    deleteVendorReturnResponseSchema,
  },
  { $id: "vendorReturnSchemas" }
);

export {
  createVendorReturnSchema,
  updateVendorReturnSchema,
  getVendorReturnParamsSchema,
  vendorReturnResponseSchema,
  deleteVendorReturnResponseSchema,
  vendorReturnSchemas,
  $ref,
};
