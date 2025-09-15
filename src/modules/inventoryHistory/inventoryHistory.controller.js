import {
  createInventoryHistory,
  getAllInventoryHistories,
  getInventoryHistoryById,
  updateInventoryHistory,
  deleteInventoryHistory,
  getInventoryAdjustmentInfo,
  getDashboardSummary,
  getAllStock,
} from "./inventoryHistory.service.js";

export async function createInventoryHistoryHandler(request, reply) {
  try {
    const entry = await createInventoryHistory(request.body);
    return reply.status(201).send(entry);
  } catch (error) {
    request.log.error(error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

export async function getAllInventoryHistoriesHandler(_, reply) {
  const records = await getAllInventoryHistories();
  return reply.send(records);
}

export async function getInventoryHistoryByIdHandler(request, reply) {
  const { id } = request.params;
  const record = await getInventoryHistoryById(id);

  if (!record) {
    return reply.status(404).send({ message: "InventoryHistory not found" });
  }

  return reply.send(record);
}

export async function updateInventoryHistoryHandler(request, reply) {
  const { id } = request.params;
  const updated = await updateInventoryHistory(id, request.body);
  return reply.send(updated);
}

export async function deleteInventoryHistoryHandler(request, reply) {
  const { id } = request.params;
  await deleteInventoryHistory(id);
  return reply.send({ message: "InventoryHistory deleted successfully" });
}

export async function getInventoryAdjustmentInfoHandler(_, reply) {
  const rows = await getInventoryAdjustmentInfo();

  // Ensure adjustment is always a number
  const safeRows = rows.map((r) => ({
    ...r,
    adjustment: Number(r.adjustment || 0),
  }));

  return reply.status(200).send(safeRows);
}
export async function getDashboardSummaryHandler(_, reply) {
  try {
    const summary = await getDashboardSummary();
    return reply.status(200).send(summary);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

export async function getAllStockHandler(_, reply) {
  try {
    const variations = await getAllStock();

    const result = variations.map((v) => {
      const chargeAmount =
        v.charges?.reduce((sum, c) => sum + c.amount, 0) || 0;

      return {
        id: v.id,
        variationName: v.name,
        sku: v.sku,
        unitPrice: v.unitSellingPrice,
        inStock: v.inStock,
        createdDate: v.createdDate.toISOString(),
        expiredDate: v.expiredDate ? v.expiredDate.toISOString() : null,
        itemName: v.item.name,
        category: v.item.category.name,
        discount: v.discount ? v.discount.percentage : null,
        tax: v.tax ? v.tax.percentage : null,
        chargeAmount,
      };
    });

    return reply.status(200).send(result);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}
