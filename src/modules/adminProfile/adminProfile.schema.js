import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const adminProfileCore = {
  ownerName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  businessName: z.string(),
  userName: z.string(),
  businessType: z.string(),
  businessAddressLine1: z.string(),
  businessAddressLine2: z.string().optional(),
  city: z.string(),
  province: z.string(),
  country: z.string(),
  postalCode: z.string(),
  timeZone: z.string(),
  currency: z.string(),
  taxRegistrationNumber: z.string().optional(),
  companyRegistrationNumber: z.string().optional(),
  userId: z.number(),
};

// Create
const createAdminProfileSchema = z.object({
  ...adminProfileCore,
});

// Update
const updateAdminProfileSchema = z.object({
  ...Object.fromEntries(
    Object.entries(adminProfileCore).map(([key, value]) => [key, value.optional()])
  ),
});

// Params
const getAdminProfileParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

// Response
const adminProfileResponseSchema = z.object({
  id: z.number(),
  ...adminProfileCore,
});

// List response
const getAllAdminProfilesResponseSchema = z.array(adminProfileResponseSchema);

// Delete response
const deleteAdminProfileResponseSchema = z.object({
  message: z.string(),
});

// Params by userId
const getAdminProfileByUserIdParamsSchema = z.object({
    userId: z.string().regex(/^\d+$/, { message: "userId must be a number" }),
  });

// Register schemas
const { schemas: adminProfileSchemas, $ref } = buildJsonSchemas(
  {
    createAdminProfileSchema,
    updateAdminProfileSchema,
    getAdminProfileParamsSchema,
    adminProfileResponseSchema,
    getAllAdminProfilesResponseSchema,
    deleteAdminProfileResponseSchema,
    getAdminProfileByUserIdParamsSchema
  },
  { $id: "adminProfileSchemas" }
);

export {
  createAdminProfileSchema,
  updateAdminProfileSchema,
  getAdminProfileParamsSchema,
  adminProfileResponseSchema,
  getAllAdminProfilesResponseSchema,
  deleteAdminProfileResponseSchema,
  adminProfileSchemas,
  getAdminProfileByUserIdParamsSchema,
  $ref,
};
