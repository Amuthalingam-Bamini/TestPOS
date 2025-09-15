import { db } from "../../utils/prisma.js";

// Create SaleItem (unitPrice, discountId, taxId from Variation table)
export async function createSaleItem(data) {
  const variation = await db.variation.findUnique({
    where: { id: data.variationId },
  });

  if (!variation) throw new Error("Variation not found");

  const unitPrice = variation.unitSellingPrice;
  const totalPrice = unitPrice * data.quantity;

  return await db.saleItem.create({
    data: {
      saleId: data.saleId,
      variationId: data.variationId,
      quantity: data.quantity,
      unitPrice,
      totalPrice,
      discountId: variation.discountId ?? null,
      taxId: variation.taxId ?? null,
    },
  });
}

// Get all SaleItems
export async function getAllSaleItems() {
  const saleItems = await db.saleItem.findMany({
    include: {
      variation: true, // optionally include variation details
    },
  });

  return saleItems.map((s) => ({
    id: s.id,
    saleId: s.saleId,
    variationId: s.variationId,
    quantity: s.quantity,
    unitPrice: s.unitPrice,
    totalPrice: s.totalPrice,
    discountId: s.discountId,
    taxId: s.taxId,
  }));
}

// Get SaleItem by ID
export async function getSaleItemById(id) {
  const s = await db.saleItem.findUnique({
    where: { id: Number(id) },
    include: {
      variation: true,
    },
  });

  if (!s) throw new Error("SaleItem not found");

  return {
    id: s.id,
    saleId: s.saleId,
    variationId: s.variationId,
    quantity: s.quantity,
    unitPrice: s.unitPrice,
    totalPrice: s.totalPrice,
    discountId: s.discountId,
    taxId: s.taxId,
  };
}

// Update SaleItem (quantity, variationId, discountId, taxId)
export async function updateSaleItemById(id, data) {
  const variation = await db.variation.findUnique({
    where: { id: data.variationId },
  });

  if (!variation) throw new Error("Variation not found");

  const unitPrice = variation.unitSellingPrice;
  const totalPrice = unitPrice * data.quantity;

  return await db.saleItem.update({
    where: { id: Number(id) },
    data: {
      variationId: data.variationId,
      quantity: data.quantity,
      unitPrice,
      totalPrice,
      discountId: data.discountId ?? variation.discountId ?? null,
      taxId: data.taxId ?? variation.taxId ?? null,
    },
  });
}

// Delete SaleItem
export async function deleteSaleItemById(id) {
  return await db.saleItem.delete({
    where: { id: Number(id) },
  });
}
