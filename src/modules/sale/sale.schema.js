import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Core sale fields (unchanged)
const saleCore = {
  userId: z.number(),
  customerId: z.number().nullable().optional(),
  paymentMethod: z.string(),
  referenceNumber: z.string().nullable().optional(),
};

// Sale CRUD schemas
const createSaleSchema = z.object({ ...saleCore });

const updateSaleSchema = z.object({
  userId: z.number().optional(),
  customerId: z.number().nullable().optional(),
  totalAmount: z.number().optional(),
  paymentStatus: z.string().optional(),
  paymentMethod: z.string().optional(),
  saleDate: z.string().optional(),
  referenceNumber: z.string().nullable().optional(),
});

const createSaleResponseSchema = z.object({
  id: z.number(),
  ...saleCore,
  totalAmount: z.number(),
  createdDate: z.string(),
  modifiedDate: z.string(),
});

const getSaleParamsSchema = z.object({ id: z.number() });

const getFullSaleParamsSchema = z.object({ id: z.number() });

const deleteSaleResponseSchema = z.object({ message: z.string() });

const createFullSaleSchema = z.object({
  userId: z.number(),
  customerId: z.number().nullable().optional(),
  paymentMethod: z.string(),
  amount: z.number(),
  cashDrawerId: z.number().nullable().optional(),
  items: z.array(
    z.object({
      variationId: z.number(),   // Changed from itemId
      quantity: z.number(),
      discountId: z.number().optional(),
      taxId: z.number().optional(),
    })
  ),
});

// -------------------
// Variation Schema (replaces itemSchema)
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
  expiredDate: z.string().nullable().optional(),
  discountId: z.number().nullable().optional(),
  taxId: z.number().nullable().optional(),
  chargeId: z.number().nullable().optional(),
});

// discountSchema and taxSchema unchanged
const discountSchema = z.object({
  id: z.number(),
  name: z.string(),
  percentage: z.number(),
});

const taxSchema = z.object({
  id: z.number(),
  name: z.string(),
  percentage: z.number(),
  type: z.string(),
});

// chargeSchema
const chargeSchema = z.object({
  id: z.number(),
  name: z.string(),
  amount: z.number(),
  type: z.string(),
});

// Sale Item Schema: itemId → variationId, item → variation
const saleItemSchema = z.object({
  id: z.number(),
  saleId: z.number(),
  variationId: z.number(),  // changed
  quantity: z.number(),
  unitPrice: z.number(),
  totalPrice: z.number(),
  discountId: z.number().nullable().optional(),
  taxId: z.number().nullable().optional(),
  variation: variationSchema,   // changed from itemSchema
  discount: discountSchema.nullable().optional(),
  tax: taxSchema.nullable().optional(),
  charge: chargeSchema.nullable().optional(),
});

// Payment, Customer, User schemas unchanged
const paymentSchema = z.object({
  id: z.number(),
  saleId: z.number(),
  amount: z.number(),
  balance: z.number(),
  paymentMethod: z.string(),
  paymentDate: z.string(),
});

const customerSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
});

const userSchema = z.object({
  id: z.number(),
  email: z.string(),
  name: z.string().nullable().optional(),
});

// Full Sale Response schema updated
const getFullSaleResponseSchema = z.object({
  id: z.number(),
  userId: z.number(),
  customerId: z.number().nullable(),
  totalAmount: z.number(),
  paymentStatus: z.string(),
  paymentMethod: z.string(),
  saleDate: z.string(),
  referenceNumber: z.string(),
  createdDate: z.string(),
  modifiedDate: z.string(),
  user: userSchema,
  customer: customerSchema.nullable().optional(),
  saleItems: z.array(saleItemSchema),
  payments: z.array(paymentSchema),
});

// Minimal sale info schema update (itemId → variationId)
export const saleInfoObjectSchema = z.object({
  saleId: z.number(),
  paymentStatus: z.string().nullable(),
  referenceNumber: z.string().nullable(),
  paymentMethod: z.string().nullable(),
  totalAmount: z.number(),
  createdDate: z.string(),
  items: z.array(
    z.object({
      variationId: z.number(),
      quantity: z.number(),
    })
  ),
});
export const saleInfoArraySchema = z.object({
  sales: z.array(saleInfoObjectSchema),
});

// Ordered item schema renamed and updated to variation info
const orderedVariationSchema = z.object({
  variationName: z.string(),   // changed from itemName
  unitPrice: z.number(),
  quantity: z.number(),
  totalPrice: z.number(),
});

const getOrderedDetailsResponseSchema = z.object({
  items: z.array(orderedVariationSchema),
  totalDiscount: z.number(),
  totalTax: z.number(),
  totalAmount: z.number(),
});

const paymentDetailSchema = z.object({
  paymentId: z.number(),
  paymentMethod: z.string(),
  createdAt: z.string(),
});

const getPaymentDetailsResponseSchema = z.array(paymentDetailSchema);

// Customer items schema update (itemId → variationId, saleItemName → saleVariationName)
// src/schemas/customerItems.schema.js
export const getCustomerItemsSchema = {
  description: "Get all customer-wise purchased sale items with saleId, variationId, and item name",
  tags: ["Sales"],
  summary: "Customer Items Summary with Sale Details",
  response: {
    200: {
      type: "array",
      items: {
        type: "object",
        properties: {
          customerId: { type: "integer" },
          customerCode: { type: "string" },
          customerName: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                saleId: { type: "integer" },
                variationId: { type: "integer" },
                saleVariationName: { type: "string" },
                itemName: { type: "string" },
                quantity: { type: "integer" },
                refundedAmount: { type: "number" },
              },
            },
          },
        },
      },
    },
  },
};


// Billing schema updated for variationId
const billingSchema = z.object({
  customerId: z.number().nullable().optional(),
  paymentMethod: z.string(),
  amount: z.number().nonnegative(),
  items: z.array(
    z.object({
      variationId: z.number(),  // changed from itemId
      quantity: z.number().min(1),
      discountId: z.number().optional(),
      taxId: z.number().optional(),
    })
  ),
});

const billingResponseSchema = z.any();

const { schemas: saleSchemas, $ref } = buildJsonSchemas(
  {
    createSaleSchema,
    updateSaleSchema,
    createSaleResponseSchema,
    getSaleParamsSchema,
    getFullSaleParamsSchema,
    deleteSaleResponseSchema,
    createFullSaleSchema,
    getFullSaleResponseSchema,
    saleInfoObjectSchema,
    saleInfoArraySchema,
    getOrderedDetailsResponseSchema,
    getPaymentDetailsResponseSchema,
    getCustomerItemsSchema,
    billingSchema,
    billingResponseSchema,
  },
  { $id: "saleSchemas" }
);

export { saleSchemas, $ref };
