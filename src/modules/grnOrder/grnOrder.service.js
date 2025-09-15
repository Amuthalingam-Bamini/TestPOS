import { db } from "../../utils/prisma.js";

// Create GRNOrder with optional purchaseOrderId and items
export async function createGRNOrder(input) {
  const { status, vendorName, location, createdBy, paymentStatus, purchaseOrderId, items } = input;

  // Fetch all variations involved in the items
  const variationIds = items.map(item => item.variationId);
  const variations = await db.variation.findMany({
    where: { id: { in: variationIds } },
  });

  // Check if receiveStock exceeds available inStock
  for (const item of items) {
    const variation = variations.find(v => v.id === item.variationId);
    if (!variation) {
      throw new Error(`Variation with id ${item.variationId} not found`);
    }
    if (item.receiveStock > variation.inStock) {
      throw new Error(
        `Cannot receive ${item.receiveStock} units for variation ${variation.id} (${variation.name}). Only ${variation.inStock} in stock`
      );
    }
  }

  // If all checks pass, create the GRN order
  return await db.gRNOrder.create({
    data: {
      status,
      vendorName,
      location,
      createdBy,
      paymentStatus,
      purchaseOrderId: purchaseOrderId || null,
      items: {
        create: items.map(item => ({
          variationId: item.variationId,
          buyingPrice: item.buyingPrice,
          sellingPrice: item.sellingPrice,
          mrp: item.mrp,
          receiveStock: item.receiveStock,
        })),
      },
    },
    include: { items: true },
  });
}


// Get all GRNOrders
export async function getAllGRNOrders() {
  return await db.gRNOrder.findMany({ include: { items: true } });
}

// Get single GRNOrder by ID
export async function getGRNOrderById(id) {
  return await db.gRNOrder.findUnique({
    where: { id: Number(id) },
    include: { items: true },
  });
}

// Update GRNOrder
export async function updateGRNOrder(id, input) {
  const { vendorName, location, createdBy, status, items } = input;

  return await db.gRNOrder.update({
    where: { id: Number(id) },
    data: {
      vendorName,
      location,
      createdBy,
      status,
      items: {
        deleteMany: {}, // remove all existing items
        create: items.map(item => ({
          variationId: item.variationId,
          buyingPrice: item.buyingPrice,
          sellingPrice: item.sellingPrice,
          mrp: item.mrp,
          receiveStock: item.receiveStock,
        })),
      },
    },
    include: { items: true },
  });
}


export async function deleteGRNOrder(id) {
  // Delete all items related to this GRNOrder
  await db.gRNOrderItem.deleteMany({
    where: { grnOrderId: Number(id) },
  });

  // Now delete the GRNOrder
  return await db.gRNOrder.delete({
    where: { id: Number(id) },
  });
}


// Mark GRN as received and update stock
export async function receiveGRNOrder(grnId) {
  // Fetch the GRN with items
  const grn = await db.gRNOrder.findUnique({
    where: { id: Number(grnId) },
    include: { items: true },
  });

  if (!grn) throw new Error("GRNOrder not found");
  if (grn.status === "Received") throw new Error("GRNOrder already received");

  // Update variation inStock
  const updatePromises = grn.items.map((item) =>
    db.variation.update({
      where: { id: item.variationId },
      data: { inStock: { decrement: item.receiveStock } },
    })
  );

  await Promise.all(updatePromises);

  // Update GRN status to Received
  const updatedGRN = await db.gRNOrder.update({
    where: { id: Number(grnId) },
    data: { status: "Received" },
    include: { items: true },
  });

  return updatedGRN;
}

// Get GRN Orders by purchaseOrderId
export async function getGRNOrdersByPurchaseOrderId(purchaseOrderId) {
  return await db.gRNOrder.findMany({
    where: { purchaseOrderId: Number(purchaseOrderId) },
    include: { items: true },
  });
}

