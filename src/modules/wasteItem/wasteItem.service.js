import { db } from "../../utils/prisma.js";

export async function createWasteItem(data) {
  return db.$transaction(async (tx) => {
    // Get variation info (includes stock and prices)
    const variation = await tx.variation.findUnique({
      where: { id: data.variationId },
    });

    if (!variation) {
      throw new Error(`Variation with id=${data.variationId} not found`);
    }

    // Calculate adjustment = currentStock - quantity
    const adjustment = variation.inStock - data.quantity;

    if (adjustment < 0) {
      throw new Error(
        `Insufficient stock in variation id=${data.variationId}: only ${variation.inStock} units available`
      );
    }

    const wasteItemData = {
      wasteOrderId: data.wasteOrderId,
      variationId: data.variationId,
      currentStock: variation.inStock,
      buyingPrice: variation.unitBuyingPrice,
      sellingPrice: variation.unitSellingPrice,
      mrp: variation.mrp,
      adjustment,
      quantity: data.quantity,
      reason: data.reason,
    };

    const createdWasteItem = await tx.wasteItem.create({ data: wasteItemData });

    // Update stock in variation table
    await tx.variation.update({
      where: { id: data.variationId },
      data: {
        inStock: { decrement: data.quantity },
      },
    });

    return createdWasteItem;
  });
}

export async function getAllWasteItems() {
  return db.wasteItem.findMany({
    include: {
      Variation: true,
    },
    orderBy: { id: "desc" },
  });
}

export async function getWasteItemById(id) {
  return db.wasteItem.findUnique({
    where: { id: Number(id) },
    include: {
      Variation: true,
    },
  });
}

export async function updateWasteItem(id, data) {
  return db.wasteItem.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteWasteItem(id) {
  return db.wasteItem.delete({
    where: { id: Number(id) },
  });
}
