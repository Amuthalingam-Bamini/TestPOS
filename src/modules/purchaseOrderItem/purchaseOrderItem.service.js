import { db } from '../../utils/prisma.js';

/**
 * Create a single Purchase Order Item
 * Automatically fetches and calculates pricing-related fields from Variation
 */
export async function createPurchaseOrderItem(data) {
  const { purchaseOrderId, variationId, quantity } = data;

  // 🔍 Validate input
  if (!purchaseOrderId || !variationId || !quantity) {
    throw new Error("purchaseOrderId, variationId, and quantity are required");
  }

  // 🔍 Fetch the Variation with related info
  const variation = await db.variation.findUnique({
    where: { id: variationId },
    include: {
      tax: true,
      discount: true,
      charge: true,
      item: true, // for name, etc.
    },
  });

  // ❌ Variation not found
  if (!variation) {
    throw new Error(`Variation with ID ${variationId} not found`);
  }

  // ❌ Not enough stock
  if (variation.inStock < quantity) {
    throw new Error(`Only ${variation.inStock} units available for variation "${variation.name}", requested ${quantity}`);
  }

  // ✅ Price calculations
  const unitSellingPrice = variation.unitSellingPrice ?? 0;
  const unitBuyingPrice = variation.unitBuyingPrice ?? unitSellingPrice;
  const mrp = variation.mrp ?? unitSellingPrice;

  const discount = variation.discount?.percentage ?? 0;
  const tax = variation.tax?.percentage ?? 0;
  const charge = variation.charge?.amount ?? 0;

  const base = unitSellingPrice * quantity;
  const amount = Number((base + charge + base * tax / 100 - base * discount / 100).toFixed(2));

  // ✅ Decrease stock in Variation
  await db.variation.update({
    where: { id: variationId },
    data: {
      inStock: { decrement: quantity },
    },
  });

  // ✅ Create the Purchase Order Item
  const newPOItem = await db.purchaseOrderItem.create({
    data: {
      purchaseOrderId,
      variationId,
      quantity,
      unitBuyingPrice,
      unitSellingPrice,
      mrp,
      discount,
      tax,
      charge,
      amount,
    },
    include: {
      variation: {
        include: {
          item: true, // for item name
        },
      },
      purchaseOrder: true,
    },
  });

  return newPOItem;
}

/**
 * Retrieve all Purchase Order Items
 */
export async function getAllPurchaseOrderItems() {
  return await db.purchaseOrderItem.findMany({
    include: {
      variation: {
        include: {
          item: true,
        },
      },
      purchaseOrder: true,
    },
    orderBy: { id: 'desc' },
  });
}

/**
 * Get Purchase Order Item by ID
 */
export async function getPurchaseOrderItemById(id) {
  return await db.purchaseOrderItem.findUnique({
    where: { id },
    include: {
      variation: {
        include: {
          item: true,
        },
      },
      purchaseOrder: true,
    },
  });
}

/**
 * Update Purchase Order Item by ID
 */
export async function updatePurchaseOrderItemById(id, data) {
  return await db.purchaseOrderItem.update({
    where: { id },
    data,
  });
}

/**
 * Delete Purchase Order Item by ID
 */
export async function deletePurchaseOrderItemById(id) {
  return await db.purchaseOrderItem.delete({
    where: { id },
  });
}
