import { db } from "../../utils/prisma.js";

// Create vendor
export async function createVendor(data) {
  return await db.vendor.create({
    data,
  });
}

// Get all vendors
export async function getAllVendors() {
  return await db.vendor.findMany();
}

// Get vendor by ID
export async function getVendorById(id) {
  return await db.vendor.findUnique({
    where: { id: Number(id) },
  });
}

// Update vendor by ID
export async function updateVendorById(id, data) {
  return await db.vendor.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete vendor by ID
export async function deleteVendorById(id) {
  return await db.vendor.delete({
    where: { id: Number(id) },
  });
}

// Vendor purchase orders info with calculations
export async function vendor_purchase_orders_info(vendorId) {
  const vendor = await db.vendor.findUnique({
    where: { id: Number(vendorId) },
    include: {
      purchaseOrders: {
        include: {
          items: true, // include PurchaseOrderItems
        },
      },
    },
  });

  if (!vendor) return null;

  // Calculate totals
  let outstanding = 0;
  let paymentsGiven = 0;

  vendor.purchaseOrders.forEach((po) => {
    const totalPOAmount = po.items.reduce((sum, item) => sum + item.amount, 0);

    if (po.status === "Pending" || po.status === "Received_all") {
      outstanding += totalPOAmount;
    } else if (po.status === "Closed") {
      paymentsGiven += totalPOAmount;
    }
  });

  return {
    ...vendor,
    outstanding,
    paymentsGiven,
  };
}
