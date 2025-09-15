import { db } from "../../utils/prisma.js";

export async function createVendorReturn(data) {
  // Expect `data.items` to be an array of { variationId, quantity }
  const { vendorId, returnReason, note, items } = data;

  if (!items || items.length === 0) {
    throw new Error("Vendor return must have at least one item.");
  }

  return await db.vendorReturn.create({
    data: {
      vendorId,
      returnReason,
      note,
      items: {
        create: items.map((itm) => ({
          variationId: itm.variationId,
          quantity: itm.quantity,
        })),
      },
    },
    include: { items: true },
  });
}

export async function getAllVendorReturns() {
  return await db.vendorReturn.findMany({
    include: { vendor: true, items: { include: { variation: { include: { item: true } } } } },
    orderBy: { id: "desc" },
  });
}

export async function getVendorReturnById(id) {
  return await db.vendorReturn.findUnique({
    where: { id: Number(id) },
    include: { vendor: true, items: { include: { variation: { include: { item: true } } } } },
  });
}

export async function updateVendorReturn(id, data) {
  const { items, ...rest } = data;

  const updatedReturn = await db.vendorReturn.update({
    where: { id: Number(id) },
    data: rest,
  });

  if (items && items.length > 0) {
    // Remove old items and add new ones
    await db.vendorReturnItem.deleteMany({ where: { vendorReturnId: updatedReturn.id } });
    await db.vendorReturnItem.createMany({
      data: items.map((itm) => ({
        vendorReturnId: updatedReturn.id,
        variationId: itm.variationId,
        quantity: itm.quantity,
      })),
    });
  }

  return getVendorReturnById(id);
}

export async function deleteVendorReturn(id) {
  return await db.vendorReturn.delete({ where: { id: Number(id) } });
}

export async function getAllVendorReturnInfo() {
  const returns = await db.vendorReturn.findMany({
    include: { vendor: true, items: { include: { variation: { include: { item: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  // Flatten items for table display
  return returns.flatMap((vr) =>
    vr.items.map((itm) => ({
      returnId: vr.id,
      date: vr.createdAt.toISOString(),
      vendorName: vr.vendor?.name || null,
      variationName: itm.variation?.name || null,
      sku: itm.variation?.sku || null,
      itemName: itm.variation?.item?.name || null,
      quantity: itm.quantity,
      status: vr.status || "Pending",
    }))
  );
}

export async function returnedVendorOrder(id) {
  return await db.vendorReturn.update({
    where: { id: Number(id) },
    data: { status: "Returned" },
  });
}
