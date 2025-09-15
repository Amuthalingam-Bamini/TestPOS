// ✅ src/modules/adminPaymentMethod/adminPaymentMethod.schema.js
import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const paymentMethodEnum = z.enum([
  "CASH",
  "CREDIT",
  "SPLIT",
  "ONLINE",
  "OTHER",
  "WALLET",
  "NO_SALE"
]);

const createAdminPaymentMethodSchema = z.object({
  label: z.string(),
  paymentMethod: paymentMethodEnum,
  position: z.number().min(0),
});

const adminPaymentMethodResponseSchema = createAdminPaymentMethodSchema.extend({
  id: z.number(),
  createdAt: z.string(),
  modifiedAt: z.string(),
});

const { schemas: adminPaymentMethodSchemas, $ref } = buildJsonSchemas(
  {
    createAdminPaymentMethodSchema,
    adminPaymentMethodResponseSchema,
  },
  { $id: "adminPaymentMethodSchemas" }
);

export {
  createAdminPaymentMethodSchema,
  adminPaymentMethodResponseSchema,
  adminPaymentMethodSchemas,
  $ref
};
