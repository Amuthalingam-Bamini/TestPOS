import { db } from "../../utils/prisma.js";

export async function createReceivePO(input) {
  const { purchaseOrderId, receivedQuantity, createdBy } = input;

  if (!purchaseOrderId) throw new Error("purchaseOrderId is required");

  let actualReceivedQuantity = Number(receivedQuantity);
  if (isNaN(actualReceivedQuantity) || actualReceivedQuantity <= 0) {
    throw new Error("receivedQuantity must be a positive number");
  }

  // 🔹 Fetch the purchase order and its items
  const purchaseOrder = await db.purchaseOrder.findUnique({
    where: { id: purchaseOrderId },
    include: {
      items: { include: { variation: true } },
      vendor: true,
      shipTo: true,
    },
  });

  if (!purchaseOrder) throw new Error("PurchaseOrder not found");

  const poItem = purchaseOrder.items[0];
  if (!poItem) throw new Error("No items found in purchase order");

  // 🔹 Calculate previously received stock
  const previouslyReceived =
    (await db.receivePurchaseOrder.aggregate({
      _sum: { receivedQuantity: true },
      where: {
        purchaseOrderId,
        variationName: poItem.variation.name,
      },
    }))._sum.receivedQuantity || 0;

  const remainingQuantity = poItem.quantity - previouslyReceived;
  if (remainingQuantity <= 0)
    throw new Error("All items have already been received");

  const actualReceived = Math.min(actualReceivedQuantity, remainingQuantity);
  const totalAmount = poItem.variation.unitSellingPrice * actualReceived;

  // 🔹 Create receive record
  const receiveRecord = await db.receivePurchaseOrder.create({
    data: {
      purchaseOrderId,
      variationName: poItem.variation.name,
      unitSellingPrice: poItem.variation.unitSellingPrice,
      orderedQuantity: poItem.quantity,
      previouslyReceived,
      receivedQuantity: actualReceived,
      totalAmount,
    },
  });

  // 🔹 Create GRN Order
  const grnOrder = await db.gRNOrder.create({
    data: {
      status: "Received",
      vendorName: purchaseOrder.vendor?.name || "Unknown Vendor",
      location: purchaseOrder.shipTo?.name || "Unknown Location",
      paymentStatus: "pending",
      purchaseOrderId,
      createdBy: createdBy || "Admin",
      items: {
        create: [
          {
            variationId: poItem.variation.id,
            buyingPrice: poItem.variation.unitBuyingPrice,
            sellingPrice: poItem.variation.unitSellingPrice,
            mrp: poItem.variation.mrp,
            receiveStock: actualReceived,
          },
        ],
      },
    },
    include: { items: true },
  });

  // 🔹 Update Variation inStock
  await db.variation.update({
    where: { id: poItem.variation.id },
    data: {
      inStock: {
        decrement: actualReceived, // increase stock by received qty
      },
    },
  });

  return { receiveRecords: [receiveRecord], grnOrder };
}

export async function getAllReceivePOs() {
  return await db.receivePurchaseOrder.findMany();
}

export async function getReceivePOById(id) {
  return await db.receivePurchaseOrder.findUnique({ where: { id: Number(id) } });
}

export async function updateReceivePOById(id, data) {
  return await db.receivePurchaseOrder.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteReceivePOById(id) {
  return await db.receivePurchaseOrder.delete({
    where: { id: Number(id) },
  });
}

// Service function to fetch received stock details
export async function receivedPurchaseOrderStock() {
  const receivePOs = await db.receivePurchaseOrder.findMany({
    include: {
      purchaseOrder: {
        include: {
          shipTo: true,
          items: {
            include: {
              variation: {
                include: {
                  item: true,
                },
              },
            },
          },
        },
      },
    },
  });

  // Map raw data into structured objects
  const mapped = receivePOs.map((rpo) => {
    const variation = rpo.purchaseOrder.items.find(
      (it) => it.variation.name === rpo.variationName
    )?.variation;

    return {
      itemName: variation?.item?.name || "Unknown Item",
      variationName: variation?.name || rpo.variationName,
      shipTo: rpo.purchaseOrder.shipTo?.name || "Unknown Location",
      inStock: variation?.inStock || 0,
      receivedQuantity: rpo.receivedQuantity || 0,
      previouslyReceived: rpo.previouslyReceived || 0,
    };
  });

  // Group by variation + itemName + shipTo
  const grouped = Object.values(
    mapped.reduce((acc, curr) => {
      const key = `${curr.itemName}-${curr.variationName}-${curr.shipTo}`;
      if (!acc[key]) {
        acc[key] = {
          itemName: curr.itemName,
          variationName: curr.variationName,
          shipTo: curr.shipTo,
          inStock: curr.inStock,
          quantity: 0,
        };
      }
      acc[key].quantity += curr.receivedQuantity + curr.previouslyReceived;
      return acc;
    }, {})
  );

  // Add difference field
  return grouped.map((g) => ({
    ...g,
    difference: g.inStock - g.quantity,
  }));
}