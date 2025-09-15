import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const createLocationSchema = z.object({
  name: z.string(),
  phone: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().optional(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postalCode: z.string(),
  taxRegistrationNumber: z.string(),
  companyRegistrationNumber: z.string(),
  status: z.string().optional(),
  approvalStatus: z.string().optional(),
});

const updateLocationSchema = createLocationSchema.partial();

const getLocationParamsSchema = z.object({
  id: z.string().regex(/^\d+$/),
});

const locationResponseSchema = createLocationSchema.extend({
  id: z.number(),
  createdAt: z.string(),
});

const locationInfoSchema = z.object({
  id: z.number(),
  name: z.string(),
  address: z.string(),
  phone: z.string(),
  status: z.string(),
  approvalStatus: z.string(),
  createdAt: z.string(),
});

const getAllLocationInfoResponseSchema = z.array(locationInfoSchema);

const { schemas: locationSchemas, $ref } = buildJsonSchemas(
  {
    createLocationSchema,
    updateLocationSchema,
    getLocationParamsSchema,
    locationResponseSchema,
    getAllLocationInfoResponseSchema,
  },
  { $id: "locationSchemas" }
);

export {
  createLocationSchema,
  updateLocationSchema,
  getLocationParamsSchema,
  locationResponseSchema,
  locationSchemas,
  getAllLocationInfoResponseSchema,
  $ref,
};
