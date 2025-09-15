import { db } from "../../utils/prisma.js";
import { startOfDay, endOfDay } from "date-fns";

export async function createInventoryHistory(data) {
  return await db.inventoryHistory.create({ data });
}

export async function getAllInventoryHistories() {
  return await db.inventoryHistory.findMany({
    include: {
      item: true,
      variation: true,
    },
    orderBy: { id: "desc" },
  });
}

export async function getInventoryHistoryById(id) {
  return await db.inventoryHistory.findUnique({
    where: { id: Number(id) },
    include: {
      item: true,
      variation: true,
    },
  });
}

export async function updateInventoryHistory(id, data) {
  return await db.inventoryHistory.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteInventoryHistory(id) {
  return await db.inventoryHistory.delete({
    where: { id: Number(id) },
  });
}

// -------------------- INVENTORY ADJUSTMENTS --------------------
export async function getInventoryAdjustmentInfo() {
  // ---------------- TRANSFERS ----------------
  const transfers = await db.transferOrderItem.findMany({
    include: {
      variation: {
        select: {
          name: true,
          sku: true,
          item: { select: { name: true } },
        },
      },
      transferOrder: {
        select: {
          createdAt: true,
          shipFrom: { select: { name: true } },
        },
      },
    },
  });

  const transferRows = transfers.map((t) => ({
    date: t.transferOrder.createdAt.toISOString(),
    itemName: t.variation.item.name,
    variationName: t.variation.name,
    sku: t.variation.sku,
    location: t.transferOrder.shipFrom.name,
    adjustment: Number(t.transferStock || 0),
    source: "transfer",
  }));

  // ---------------- WASTE ----------------
  const wastes = await db.wasteItem.findMany({
    include: {
      Variation: {
        select: {
          name: true,
          sku: true,
          item: { select: { name: true } },
        },
      },
      wasteOrder: {
        select: {
          createdAt: true,
          shipTo: true,
        },
      },
    },
  });

  const wasteRows = wastes.map((w) => ({
    date: w.wasteOrder.createdAt.toISOString(),
    itemName: w.Variation.item.name,
    variationName: w.Variation.name,
    sku: w.Variation.sku,
    location: w.wasteOrder.shipTo || "-",
    adjustment: Number(w.adjustmentStock || 0), // ✅ use adjustmentStock
    source: "waste",
  }));

  // ---------------- VENDOR RETURNS ----------------
  const vendorReturns = await db.vendorReturnItem.findMany({
    include: {
      variation: {
        select: {
          name: true,
          sku: true,
          item: { select: { name: true } },
        },
      },
      vendorReturn: {
        select: {
          createdAt: true,
          vendor: { select: { name: true } },
        },
      },
    },
  });

  const vendorReturnRows = vendorReturns.map((v) => ({
    date: v.vendorReturn.createdAt.toISOString(),
    itemName: v.variation.item.name,
    variationName: v.variation.name,
    sku: v.variation.sku,
    location: v.vendorReturn.vendor.name,
    adjustment: Number(v.quantity || 0),
    source: "vendorReturn",
  }));

  return [...transferRows, ...wasteRows, ...vendorReturnRows].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );
}

// ---------------- DASHBOARD SUMMARY ----------------
export async function getDashboardSummary() {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [
    todaySale,
    todaySalesCount,
    todayWasteCount,
    todayVendorReturnCount,
    todayPurchaseAmount,
    todayTransfersCount,
    todayPurchaseOrdersCount,
  ] = await Promise.all([
    db.sale.aggregate({
      where: { createdDate: { gte: todayStart, lte: todayEnd } },
      _sum: { totalAmount: true },
    }),
    db.sale.count({
      where: { createdDate: { gte: todayStart, lte: todayEnd } },
    }),
    db.wasteItem.count({
      where: { wasteOrder: { createdAt: { gte: todayStart, lte: todayEnd } } },
    }),
    db.vendorReturn.count({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    }),
    db.purchaseOrderItem.aggregate({
      where: { purchaseOrder: { createdAt: { gte: todayStart, lte: todayEnd } } },
      _sum: { amount: true },
    }),
    db.transferOrder.count({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    }),
    db.purchaseOrder.count({
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    }),
  ]);

  const [totalVendors, totalItemsInStock] = await Promise.all([
    db.vendor.count(),
    db.variation.aggregate({ _sum: { inStock: true } }),
  ]);

  return {
    todaySaleAmount: todaySale._sum.totalAmount || 0,
    totalSales: todaySalesCount,
    totalVendors,
    totalItemsInStock: totalItemsInStock._sum.inStock || 0,
    totalTransfers: todayTransfersCount,
    totalWasteItems: todayWasteCount,
    totalVendorReturns: todayVendorReturnCount,
    totalPurchaseAmount: todayPurchaseAmount._sum.amount || 0,
    totalPurchaseOrders: todayPurchaseOrdersCount,
  };
}

// ---------------- ALL STOCK ----------------
export async function getAllStock() {
  return await db.variation.findMany({
    include: {
      item: {
        select: {
          name: true,
          sku: true,
          category: { select: { name: true } },
        },
      },
      discount: { select: { percentage: true } },
      tax: { select: { percentage: true } },
      charge: { select: { amount: true } }, // ✅ singular
    },
    orderBy: { createdDate: "desc" },
  });
}
