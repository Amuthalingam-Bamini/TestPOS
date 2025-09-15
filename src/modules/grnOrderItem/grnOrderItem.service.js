// grnOrderItem.service.js
import { db } from "../../utils/prisma.js";

export async function createGRNOrderItem(data) {
  if (!data.variationId) {
    throw new Error("variationId is required to derive prices");
  }

  const variation = await db.variation.findUnique({
    where: { id: data.variationId },
  });

  if (!variation) {
    throw new Error(`Variation with id=${data.variationId} not found`);
  }

  return db.gRNOrderItem.create({
    data: {
      grnOrderId: data.grnOrderId,
      variationId: data.variationId,
      buyingPrice: variation.unitBuyingPrice,
      sellingPrice: variation.unitSellingPrice,
      mrp: variation.mrp,
      receiveStock: data.receiveStock,
    },
    include: { variation: true },
  });
}

export async function getAllGRNOrderItems() {
  return db.gRNOrderItem.findMany({
    include: {
      variation: true,
    },
    orderBy: { id: "asc" },
  });
}

export async function getGRNOrderItemById(id) {
  return db.gRNOrderItem.findUnique({
    where: { id: Number(id) },
    include: {
      variation: true,
    },
  });
}

export async function updateGRNOrderItem(id, data) {
  return db.gRNOrderItem.update({
    where: { id: Number(id) },
    data,
    include: { variation: true },
  });
}

export async function deleteGRNOrderItem(id) {
  return db.gRNOrderItem.delete({
    where: { id: Number(id) },
  });
}
