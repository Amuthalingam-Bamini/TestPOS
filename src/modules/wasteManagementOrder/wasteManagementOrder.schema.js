import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const wasteOrderCore = {
  shipTo: z.string().optional(),
  approver: z.string().optional(),
  orderDate: z.string().datetime().optional(),
  notes: z.string().optional(),
  status: z.string().optional(), 
};

const wasteItemCore = {
  variationId: z.number(),
  currentStock: z.number(),
  buyingPrice: z.number(),
  mrp: z.number(),
  sellingPrice: z.number(),
  adjustmentStock: z.number(),
  reason: z.string(),
};

// ================= WASTE ITEM SCHEMAS =================
const createWasteItemSchema = z.object({ ...wasteItemCore });

const wasteItemResponseSchema = z.object({
  id: z.number(),
  wasteOrderId: z.number(),
  ...wasteItemCore,
});

const updateWasteItemSchema = z.object({
  id: z.number().optional(), // existing items must have id, new items optional
  variationId: z.number().nullable(),
  currentStock: z.number(),
  buyingPrice: z.number(),
  mrp: z.number(),
  sellingPrice: z.number(),
  adjustmentStock: z.number(),
  reason: z.string(),
});

// ================= WASTE ORDER SCHEMAS =================
const createWasteOrderSchema = z.object({
  ...wasteOrderCore,
  items: z.array(createWasteItemSchema).min(1, "At least one item is required"),
});

const updateWasteOrderSchema = z.object({
  ...wasteOrderCore,
  items: z.array(
    z.object({
      id: z.number().optional(), // optional since we delete/recreate anyway
      variationId: z.number(),
      currentStock: z.number(),
      buyingPrice: z.number(),
      mrp: z.number(),
      sellingPrice: z.number(),
      adjustmentStock: z.number(),
      reason: z.string().optional(),
    })
  ).optional(),
});


const wasteOrderResponseSchema = z.object({
  id: z.number(),
  ...wasteOrderCore,
  items: z.array(wasteItemResponseSchema),
});

const receivedWasteOrderSchema = z.object({
  id: z.number(),
});

const receivedWasteOrderResponseSchema = z.object({
  id: z.number(),
  status: z.string(),
  items: z.array(
    z.object({
      id: z.number(),
      variationId: z.number(),
      adjustmentStock: z.number(),
    })
  ),
});

// Response schema with full nested details
const wasteOrderFullResponseSchema = z.object({
  id: z.number(),
  shipTo: z.string(),
  approver: z.string(),
  orderDate: z.string(),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      id: z.number(),
      wasteOrderId: z.number(),
      adjustmentStock: z.number(),
      reason: z.string(),
      buyingPrice: z.number(),
      mrp: z.number(),
      sellingPrice: z.number(),
      currentStock: z.number(),
      Variation: z.object({
        id: z.number(),
        name: z.string(),
        sku: z.string(),
        unitBuyingPrice: z.number(),
        unitSellingPrice: z.number(),
        mrp: z.number(),
        inStock: z.number(),
        item: z.object({
          id: z.number(),
          name: z.string(),
          sku: z.string(),
        }),
        discount: z
        .object({
          id: z.number().optional(),
          name: z.string().optional(),
          percentage: z.number().optional(),
        })
        .nullable(),
        tax: z.object({
          id: z.number(),
          name: z.string(),
          percentage: z.number(),
        }).nullable(),
        charge: z.object({
          id: z.number(),
          name: z.string(),
          amount: z.number(),
        }).nullable(),
      }),
    })
  ),
});


// ================= BUILD JSON SCHEMAS =================
const { schemas: wasteManagementOrderSchemas, $ref } = buildJsonSchemas(
  {
    createWasteOrderSchema,
    updateWasteOrderSchema,
    wasteOrderResponseSchema,
    createWasteItemSchema,
    updateWasteItemSchema,
    wasteItemResponseSchema,
    receivedWasteOrderResponseSchema,
    receivedWasteOrderSchema,
    wasteOrderFullResponseSchema
  },
  { $id: "wasteManagementOrderSchemas" }
);

export {
  wasteManagementOrderSchemas,
  $ref,
  createWasteOrderSchema,
  updateWasteOrderSchema,
  wasteOrderResponseSchema,
  createWasteItemSchema,
  updateWasteItemSchema,
  wasteItemResponseSchema,
  receivedWasteOrderResponseSchema,
  receivedWasteOrderSchema,
  wasteOrderFullResponseSchema
};
