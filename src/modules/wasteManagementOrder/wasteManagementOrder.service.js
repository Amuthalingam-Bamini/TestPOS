import { db } from "../../utils/prisma.js";

// ====================== WASTE MANAGEMENT ORDER ======================

// Create Order (with nested items and update Variation stock)
export async function createWasteOrder(data) {
  const { items, ...orderData } = data;

  return await db.$transaction(async (prisma) => {
    // Create Waste Management Order with items
    const order = await prisma.wasteManagementOrder.create({
      data: {
        ...orderData,
        items: items
          ? {
              create: items.map((item) => ({
                variationId: item.variationId,
                currentStock: item.currentStock,
                buyingPrice: item.buyingPrice,
                mrp: item.mrp,
                sellingPrice: item.sellingPrice,
                adjustmentStock: item.adjustmentStock,
                reason: item.reason,
              })),
            }
          : undefined,
      },
      include: { items: true },
    });

    return order;
  });
}


// Get All Orders
export async function getAllWasteOrders() {
  return await db.wasteManagementOrder.findMany({
    include: { items: true },
  });
}

// Get Order by ID
export async function getWasteOrderById(id) {
  return await db.wasteManagementOrder.findUnique({
    where: { id: Number(id) },
    include: { items: true },
  });
}

// Update Waste Order by ID with items reset
export async function updateWasteOrderById(id, data) {
  const { items, ...orderData } = data;

  // First update the order core details
  const updatedOrder = await db.wasteManagementOrder.update({
    where: { id: Number(id) },
    data: orderData,
  });

  if (items && items.length > 0) {
    // Remove all old items
    await db.wasteItem.deleteMany({
      where: { wasteOrderId: updatedOrder.id },
    });

    // Recreate all items
    await db.wasteItem.createMany({
      data: items.map((itm) => ({
        wasteOrderId: updatedOrder.id,
        variationId: itm.variationId,
        currentStock: itm.currentStock,
        buyingPrice: itm.buyingPrice,
        mrp: itm.mrp,
        sellingPrice: itm.sellingPrice,
        adjustmentStock: itm.adjustmentStock,
        reason: itm.reason,
      })),
    });
  }

  // Return updated order with items
  return db.wasteManagementOrder.findUnique({
    where: { id: Number(id) },
    include: { items: true },
  });
}

// Delete Order by ID
export async function deleteWasteOrderById(id) {
  await db.wasteItem.deleteMany({
    where: { wasteOrderId: Number(id) },
  });

  return await db.wasteManagementOrder.delete({
    where: { id: Number(id) },
  });
}

// ====================== WASTE ITEM ======================

// Create Item
export async function createWasteItem(data) {
  return await db.wasteItem.create({
    data,
    include: { wasteOrder: true, Variation: true },
  });
}

// Get All Items
export async function getAllWasteItems() {
  return await db.wasteItem.findMany({
    include: { wasteOrder: true, Variation: true },
  });
}

// Get Item by ID
export async function getWasteItemById(id) {
  return await db.wasteItem.findUnique({
    where: { id: Number(id) },
    include: { wasteOrder: true, Variation: true },
  });
}

// Update Item by ID
export async function updateWasteItemById(id, data) {
  return await db.wasteItem.update({
    where: { id: Number(id) },
    data,
    include: { wasteOrder: true, Variation: true },
  });
}

// Delete Item by ID
export async function deleteWasteItemById(id) {
  return await db.wasteItem.delete({
    where: { id: Number(id) },
  });
}

// Mark Waste Order as Received and decrement stock in Variation
export async function receivedWasteManagementOrder(id) {
  return await db.$transaction(async (prisma) => {
    const order = await prisma.wasteManagementOrder.findUnique({
      where: { id: Number(id) },
      include: { items: true },
    });

    if (!order) throw new Error("Waste Order not found");
    if (order.status === "Received") {
      throw new Error("Order already marked as received");
    }

    // Loop through each item and update stock
    for (const item of order.items) {
      if (!item.variationId || !item.adjustmentStock) continue;

      const variation = await prisma.variation.findUnique({
        where: { id: item.variationId },
        select: { id: true, inStock: true },
      });

      if (!variation) {
        console.warn(`Variation ID ${item.variationId} not found`);
        continue;
      }

      // Calculate new stock
      const newStock = variation.inStock - item.adjustmentStock;

      // Update stock, clamp at 0
      await prisma.variation.update({
        where: { id: item.variationId },
        data: { inStock: newStock >= 0 ? newStock : 0 },
      });
    }

    // Update Waste Order status
    const updatedOrder = await prisma.wasteManagementOrder.update({
      where: { id: Number(id) },
      data: { status: "Received" },
      include: {
        items: {
          include: { Variation: true },
        },
      },
    });

    return updatedOrder;
  });
}


export async function getWasteOrderWithDetails(id) {
  const order = await db.wasteManagementOrder.findUnique({
    where: { id: Number(id) },
    include: {
      items: {
        include: {
          Variation: {
            include: {
              item: true,
              discount: true,
              tax: true,
              charge: true,
            },
          },
        },
      },
    },
  });

  // Map to ensure nullable objects have all fields
  if (!order) return null;

  order.items = order.items.map(i => {
    const v = i.Variation;
    if (v) {
      v.discount = v.discount
        ? { id: v.discount.id ?? 0, name: v.discount.name ?? "", percentage: v.discount.percentage ?? 0 }
        : null;

      v.tax = v.tax
        ? { id: v.tax.id ?? 0, name: v.tax.name ?? "", percentage: v.tax.percentage ?? 0 }
        : null;

      v.charge = v.charge
        ? { id: v.charge.id ?? 0, name: v.charge.name ?? "", amount: v.charge.amount ?? 0 }
        : null;
    }
    return i;
  });

  return order;
}
