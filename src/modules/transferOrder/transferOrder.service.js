import { db } from "../../utils/prisma.js";

// Create Transfer Order
async function createTransferOrder(data) {
  if (!data.shipFromId || !data.shipToId) {
    throw new Error("shipFromId and shipToId are required");
  }

  return await db.$transaction(async (tx) => {
    const itemsToCreate = [];

    for (const item of data.items) {
      const variation = await tx.variation.findUnique({
        where: { id: item.variationId },
      });

      if (!variation) {
        throw new Error(`Variation with ID ${item.variationId} not found`);
      }

      const lastTransferItem = await tx.transferOrderItem.findFirst({
        where: { variationId: item.variationId },
        orderBy: { createdAt: "desc" },
      });

      const currentStockDest = lastTransferItem ? lastTransferItem.transferStock : 0;

      itemsToCreate.push({
        variationId: item.variationId,
        transferStock: item.transferStock,
        currentStockSource: variation.inStock ?? 0,
        currentStockDest,
      });
    }

    const order = await tx.transferOrder.create({
      data: {
        shipFromId: data.shipFromId,
        shipToId: data.shipToId,
        receiver: data.receiver,
        note: data.note ?? "",
        status: data.status || "Pending",
        items: { create: itemsToCreate },
      },
      include: {
        items: { include: { variation: true } },
        shipFrom: { select: { id: true, name: true } },
        shipTo: { select: { id: true, name: true } },
      },
    });

    return order;
  });
}


async function getAllTransferOrders() {
  return await db.transferOrder.findMany({
    include: {
      items: { include: { variation: true } },
      shipFrom: { select: { id: true, name: true } },
      shipTo: { select: { id: true, name: true } },
    },
  });
}

async function getTransferOrderById(id) {
  return await db.transferOrder.findUnique({
    where: { id: Number(id) },
    include: {
      items: { include: { variation: true } },
      shipFrom: { select: { id: true, name: true } },
      shipTo: { select: { id: true, name: true } },
    },
  });
}

// Update transfer order
async function updateTransferOrderById(id, data) {
  return await db.transferOrder.update({
    where: { id: Number(id) },
    data: {
      shipFromId: data.shipFromId,
      shipToId: data.shipToId,
      receiver: data.receiver,
      note: data.note,
      status: data.status,
      items: data.items
        ? {
            deleteMany: { transferOrderId: id },
            create: data.items.map((item) => ({
              variationId: item.variationId,
              currentStockSource: item.currentStockSource,
              currentStockDest: item.currentStockDest,
              transferStock: item.transferStock,
            })),
          }
        : undefined,
    },
    include: {
      shipFrom: { select: { id: true, name: true } }, // ✅ include shipFrom
      shipTo: { select: { id: true, name: true } },   // ✅ include shipTo
      items: {
        include: {
          variation: true, // ✅ so variationSchema matches
        },
      },
    },
  });
}



// Delete transfer order
async function deleteTransferOrderById(id) {
  return await db.transferOrder.delete({ where: { id: Number(id) } });
}

// Mark transfer order as received and update stock
async function receivedTransferOrder(id) {
  return await db.$transaction(async (tx) => {
    // 1. Find transfer order with items and include shipFrom and shipTo with select
    const order = await tx.transferOrder.findUnique({
      where: { id: Number(id) },
      include: { 
        items: { include: { variation: true } },
        shipFrom: { select: { id: true, name: true } },
        shipTo: { select: { id: true, name: true } },
      },
    });

    if (!order) {
      throw new Error("Transfer order not found");
    }

    if (order.status === "Received") {
      throw new Error("Transfer order already completed");
    }

    // 2. Reduce stock for each item
    for (const item of order.items) {
      const variation = await tx.variation.findUnique({
        where: { id: item.variationId },
      });

      if (!variation) {
        throw new Error(`Variation with ID ${item.variationId} not found`);
      }

      if (variation.inStock < item.transferStock) {
        throw new Error(
          `Not enough stock for variation ${item.variationId}. Available: ${variation.inStock}, Required: ${item.transferStock}`
        );
      }

      // Deduct stock
      await tx.variation.update({
        where: { id: item.variationId },
        data: { inStock: variation.inStock - item.transferStock },
      });
    }

    // 3. Update transfer order status to Received and include shipFrom/shipTo with select
    const updatedOrder = await tx.transferOrder.update({
      where: { id: Number(id) },
      data: { status: "Received" },
      include: { 
        items: { include: { variation: true } },
        shipFrom: { select: { id: true, name: true } },
        shipTo: { select: { id: true, name: true } },
      },
    });

    return updatedOrder;
  });
}

export {
  createTransferOrder,
  getAllTransferOrders,
  getTransferOrderById,
  updateTransferOrderById,
  deleteTransferOrderById,
  receivedTransferOrder,
};
