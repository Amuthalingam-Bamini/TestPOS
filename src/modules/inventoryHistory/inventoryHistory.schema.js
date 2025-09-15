import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const baseFields = {
  itemId: z.number(),
  variationId: z.number().nullable().optional(),
  sku: z.string(),
  location: z.string(),
  adjustment: z.number(), // ✅ must be number
};

const createInventoryHistorySchema = z.object(baseFields);
const updateInventoryHistorySchema = z.object(baseFields);

const getInventoryHistoryParamsSchema = z.object({
  id: z.string().regex(/^\d+$/, { message: "ID must be a number" }),
});

const inventoryHistoryResponseSchema = z.object({
  id: z.number(),
  date: z.string(),
  ...baseFields,
});

const getAllInventoryHistoriesResponseSchema =
  z.array(inventoryHistoryResponseSchema);

const deleteInventoryHistoryResponseSchema = z.object({
  message: z.string(),
});

const adjustmentInfoSchema = z.object({
  date: z.string(),
  itemName: z.string(),
  variationName: z.string().nullable(),
  sku: z.string(),
  location: z.string(),
  adjustment: z.number(), // always a number
  source: z.enum(["transfer", "waste", "vendorReturn"]),
});

const getInventoryAdjustmentInfoResponseSchema = z.array(adjustmentInfoSchema);

const dashboardSummarySchema = z.object({
  todaySaleAmount: z.number(),
  totalSales: z.number(),
  totalVendors: z.number(),
  totalItemsInStock: z.number(),
  totalTransfers: z.number(),
  totalWasteItems: z.number(),
  totalVendorReturns: z.number(),
  totalPurchaseAmount: z.number(),
  totalPurchaseOrders: z.number(),
});

const stockSchema = z.object({
  id: z.number(),
  variationName: z.string(),
  sku: z.string(),
  unitPrice: z.number(),
  inStock: z.number(),
  createdDate: z.string(),
  expiredDate: z.string().nullable(),
  itemName: z.string(),
  category: z.string(),
  discount: z.number().nullable(),
  tax: z.number().nullable(),
  chargeAmount: z.number().nullable(),
});

const getAllStockResponseSchema = z.array(stockSchema);

const { schemas: inventoryHistorySchemas, $ref } = buildJsonSchemas(
  {
    createInventoryHistorySchema,
    updateInventoryHistorySchema,
    getInventoryHistoryParamsSchema,
    inventoryHistoryResponseSchema,
    deleteInventoryHistoryResponseSchema,
    getAllInventoryHistoriesResponseSchema,
    adjustmentInfoSchema,
    getInventoryAdjustmentInfoResponseSchema,
    dashboardSummarySchema,
    stockSchema,
    getAllStockResponseSchema,
  },
  { $id: "inventoryHistorySchemas" }
);

export {
  createInventoryHistorySchema,
  updateInventoryHistorySchema,
  getInventoryHistoryParamsSchema,
  inventoryHistoryResponseSchema,
  deleteInventoryHistoryResponseSchema,
  getAllInventoryHistoriesResponseSchema,
  adjustmentInfoSchema,
  getInventoryAdjustmentInfoResponseSchema,
  inventoryHistorySchemas,
  dashboardSummarySchema,
  stockSchema,
  getAllStockResponseSchema,
  $ref,
};
