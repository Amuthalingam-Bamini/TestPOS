import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Discount schema including optional fields
const discountSchema = z.union([
  z.object({
    id: z.number(),
    percentage: z.number(),
    name: z.string(),
    description: z.string().optional(),
    validFrom: z.string().optional(),
    expiresOn: z.string().optional(),
    days: z.string().optional(),
    buyDiscount: z.number().optional(),
    createdDate: z.string().optional(),
    modifiedDate: z.string().optional(),
  }),
  z.null(),
]);

// Tax schema including optional fields
const taxSchema = z.union([
  z.object({
    id: z.number(),
    name: z.string(),
    type: z.string(),
    percentage: z.number(),
    createdDate: z.string().optional(),
    modifiedDate: z.string().optional(),
  }),
  z.null(),
]);

// Charge schema including optional fields
const chargeSchema = z.union([
  z.object({
    id: z.number(),
    name: z.string(),
    amount: z.number(),
    type: z.string().optional(),
    createdDate: z.string().optional(),
    modifiedDate: z.string().optional(),
    description: z.string().optional(),
  }),
  z.null(),
]);

// Input schema for Purchase Order item
const poItemInput = z.object({
  variationId: z.number(),
  quantity: z.number().int().min(1),
});

// PO Header input fields
const poHeaderInput = {
  vendorId: z.number(),
  shipToId: z.number(),
  expectedDelivery: z.string(),
  poNumber: z.string(),
  invoiceNumber: z.string(),
  billingDate: z.string(),
  category: z.enum(["PHARMACY","ELECTRONICS", "FASHION","BEVERAGES", "STATIONERY", "GROCERY","OTHERS"]),
  note: z.string().optional(),
  status: z.string().optional(), // <-- added status field
  items: z.array(poItemInput).min(1),
};

// Output schema for Purchase Order item including variation details
const poItemOutput = poItemInput.extend({
  unitBuyingPrice: z.number(),
  unitSellingPrice: z.number(),
  mrp: z.number(),
  discount: z.number().optional(),
  tax: z.number().optional(),
  charge: z.number().optional(),
  amount: z.number(),

  variation: z.object({
    id: z.number(),
    name: z.string(),
    unitBuyingPrice: z.number().optional(),
    unitSellingPrice: z.number().optional(),
    mrp: z.number().optional(),
    inStock: z.number().optional(),

    tax: taxSchema.optional(),
    discount: discountSchema.optional(),
    charge: chargeSchema.optional(),

    item: z.object({
      id: z.number(),
      name: z.string(),
      description: z.string().optional(),
    }),
  }),
});

// Location schema for shipping address
const locationSchema = z.object({
  id: z.number(),
  name: z.string(),
  phone: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable().optional(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postalCode: z.string(),
});

// Vendor schema
const vendorSchema = z.object({
  id: z.number(),
  name: z.string(),
});

// Purchase Order schemas for create, update, params, response
const createPOSchema = z.object(poHeaderInput);
const updatePOSchema = createPOSchema.partial();
const getPOParamsSchema = z.object({ id: z.string().regex(/^\d+$/) });

const poResponseSchema = createPOSchema.extend({
  id: z.number(),
  createdAt: z.string(),
  vendor: vendorSchema,
  shipTo: locationSchema,
  items: z.array(poItemOutput),
});

// Summary and profit schemas
const purchaseOrderSummarySchema = z.object({
  totalPurchases: z.number(),
  totalTransactions: z.number(),
  totalDiscounts: z.number(),
  totalTaxes: z.number(),
});

const itemProfitInfoSchema = z.object({
  itemName: z.string(),
  sellingPrice: z.number(),
  buyingPrice: z.number(),
  profit: z.number(),
  profitMargin: z.number(),
});

const totalProfitInfoSchema = z.object({
  totalSellingPrice: z.number(),
  totalBuyingPrice: z.number(),
  profit: z.number(),
  profitMargin: z.number(),
});

const aggregatedProfitInfoSchema = z.object({
  itemName: z.string(),
  totalBuyingPrice: z.number(),
  totalSellingPrice: z.number(),
  profit: z.number(),
  profitMargin: z.number(),
});

// Build schemas for fastify-zod
const { schemas: purchaseOrderSchemas, $ref } = buildJsonSchemas(
  {
    createPOSchema,
    updatePOSchema,
    getPOParamsSchema,
    poResponseSchema,
    purchaseOrderSummarySchema,
    itemProfitInfoSchema,
    totalProfitInfoSchema,
    aggregatedProfitInfoSchema,
    
  },
  { $id: "purchaseOrderSchemas" }
);

export {
  purchaseOrderSchemas,
  $ref,
  createPOSchema,
  updatePOSchema,
  getPOParamsSchema,
  poResponseSchema,
  purchaseOrderSummarySchema,
  itemProfitInfoSchema,
  totalProfitInfoSchema,
  aggregatedProfitInfoSchema,
  
};
