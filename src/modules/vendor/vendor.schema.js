import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const vendorCore = {
  name: z.string({ required_error: "Name is required" }),
  email: z.string().email({ message: "Invalid email format" }),
  phone: z.string({ required_error: "Phone is required" }),
  addressLine1: z.string({ required_error: "Address Line 1 is required" }),
  city: z.string({ required_error: "City is required" }),
  region: z.string({ required_error: "Region is required" }),
  country: z.string({ required_error: "Country is required" }),
  postalCode: z.string({ required_error: "Postal Code is required" }),

  // Optional fields
  addressLine2: z.string().optional(),
  taxRegistrationNumber: z.string().optional(),
  companyRegistrationNumber: z.string().optional(),
};

const createVendorSchema = z.object({
  ...vendorCore,
});

const updateVendorSchema = z.object({
  ...vendorCore,
}).partial();

const getVendorParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID must be a number"),
});

const vendorResponseSchema = z.object({
  id: z.number(),
  ...vendorCore,
});

const deleteVendorResponseSchema = z.object({
  message: z.string(),
});

const vendorPurchaseOrdersInfoSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  region: z.string(),
  country: z.string(),
  postalCode: z.string(),
  taxRegistrationNumber: z.string().nullable(),
  companyRegistrationNumber: z.string().nullable(),

  outstanding: z.number(),
  paymentsGiven: z.number(),

  purchaseOrders: z.array(
    z.object({
      id: z.number(),
      poNumber: z.string(),
      invoiceNumber: z.string(),
      expectedDelivery: z.string(),
      billingDate: z.string(),
      category: z.string(),
      note: z.string().nullable(),
      status: z.string(),

      items: z.array(
        z.object({
          id: z.number(),
          variationId: z.number(),
          quantity: z.number(),
          unitBuyingPrice: z.number(),
          unitSellingPrice: z.number(),
          mrp: z.number(),
          discount: z.number(),
          tax: z.number(),
          charge: z.number(),
          amount: z.number(),
        })
      ),
    })
  ),
});

const { schemas: vendorSchemas, $ref } = buildJsonSchemas(
  {
    createVendorSchema,
    updateVendorSchema,
    getVendorParamsSchema,
    vendorResponseSchema,
    deleteVendorResponseSchema,
    vendorPurchaseOrdersInfoSchema
  },
  { $id: "vendorSchemas" }
);

export {
  createVendorSchema,
  updateVendorSchema,
  getVendorParamsSchema,
  vendorResponseSchema,
  deleteVendorResponseSchema,
  vendorSchemas,
  vendorPurchaseOrdersInfoSchema,
  $ref,
};
