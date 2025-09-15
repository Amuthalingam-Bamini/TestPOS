// src/modules/purchaseOrder/purchaseOrder.service.js
import { db } from "../../utils/prisma.js";

/**
 * Create Purchase Order + auto‑items (stock decremented)
 */
// purchaseOrder.service.js
export async function createPurchaseOrder(data) {
  const { items = [], shipToId, status = "Pending", ...poHdr } = data;
  if (!items.length) throw new Error("items must contain at least one entry");

  // 🔍 Validate location exists
  const loc = await db.location.findUnique({ where: { id: shipToId } });
  if (!loc) throw new Error(`Location #${shipToId} not found`);

  return db.$transaction(async (tx) => {
    // 1️⃣ Create PO header
    const po = await tx.purchaseOrder.create({
      data: { ...poHdr, shipToId, status },
    });

    // 2️⃣ Prepare PO items without updating inStock
    const preparedItems = await Promise.all(
      items.map(async ({ variationId, quantity }) => {
        const variation = await tx.variation.findUnique({
          where: { id: variationId },
          include: { tax: true, discount: true, charge: true, item: true },
        });

        if (!variation) throw new Error(`Variation #${variationId} not found`);

        const sell = variation.unitSellingPrice ?? 0;
        const buy = variation.unitBuyingPrice ?? sell;
        const mrp = variation.mrp ?? sell;

        const pctT = variation.tax?.percentage ?? 0;
        const pctD = variation.discount?.percentage ?? 0;
        const flat = variation.charge?.amount ?? 0;

        const base = sell * quantity;
        const amount = Number(
          (base + flat + (base * pctT) / 100 - (base * pctD) / 100).toFixed(2)
        );

        return {
          purchaseOrderId: po.id,
          variationId,
          quantity,
          unitBuyingPrice: buy,
          unitSellingPrice: sell,
          mrp,
          discount: pctD,
          tax: pctT,
          charge: flat,
          amount,
        };
      })
    );

    // 3️⃣ Insert PO items
    await tx.purchaseOrderItem.createMany({ data: preparedItems });

    // 4️⃣ Return rich PO with nested variation and item info
    return tx.purchaseOrder.findUnique({
      where: { id: po.id },
      include: {
        vendor: true,
        shipTo: true,
        items: {
          include: {
            variation: {
              include: {
                item: true,
                tax: true,
                discount: true,
                charge: true,
              },
            },
          },
        },
      },
    });
  });
}


export const getAllPurchaseOrders = () =>
  db.purchaseOrder.findMany({
    include: {
      vendor: true,
      shipTo: true,
      items: {
        include: {
          variation: {
            select: {
              id: true,
              name: true,        // explicitly select variation name
              unitBuyingPrice: true,
              unitSellingPrice: true,
              mrp: true,
              inStock: true,
              item: true,        // related item details
              tax: true,
              discount: true,
              charge: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });



export const getPurchaseOrderById = (id) =>
  db.purchaseOrder.findUnique({
    where: { id: Number(id) },
    include: { vendor: true, shipTo: true, items: true },
  });

  export const updatePurchaseOrder = (id, data) =>
  db.purchaseOrder.update({
    where: { id: Number(id) },
    data,
    include: {
      vendor: true,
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
  });

export const deletePurchaseOrder = (id) =>
  db.$transaction(async (tx) => {
    await tx.purchaseOrderItem.deleteMany({ where: { purchaseOrderId: Number(id) } });
    return tx.purchaseOrder.delete({ where: { id: Number(id) } });
  });

export async function getPurchaseOrdersInformation() {
  const pos = await db.purchaseOrder.findMany({
    include: { vendor: true, shipTo: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return pos.map(po => {
    const totalAmount = po.items.reduce((sum, item) => sum + item.amount, 0);
    return {
      poNumber: po.poNumber,
      billingDate: po.billingDate,
      expectedDelivery: po.expectedDelivery,
      vendorName: po.vendor?.name ?? null,
      destination: po.shipTo?.name ?? null,
      amount: Number(totalAmount.toFixed(2)),
    };
  });
}

export async function getPurchaseOrderSummary() {
  const [totalTransactions, items] = await Promise.all([
    db.purchaseOrder.count(),
    db.purchaseOrderItem.findMany({
      select: {
        unitSellingPrice: true,
        quantity: true,
        discount: true,
        tax: true,
        amount: true,
      },
    }),
  ]);

  let totalPurchases = 0;
  let totalDiscounts = 0;
  let totalTaxes = 0;

  for (const it of items) {
    const base = it.unitSellingPrice * it.quantity;
    const discAmt = base * (it.discount ?? 0) / 100;
    const taxAmt = base * (it.tax ?? 0) / 100;

    totalPurchases += it.amount;
    totalDiscounts += discAmt;
    totalTaxes += taxAmt;
  }

  return {
    totalPurchases: Number(totalPurchases.toFixed(2)),
    totalTransactions,
    totalDiscounts: Number(totalDiscounts.toFixed(2)),
    totalTaxes: Number(totalTaxes.toFixed(2)),
  };
}

export async function getPurchaseOrderItemsProfitInfo() {
  const items = await db.purchaseOrderItem.findMany({
    include: { variation: { include: { item: true } } },
  });

  return items
    .filter(poItem => poItem.variation?.item)
    .map(poItem => {
      const itemName = poItem.variation.item.name;
      const sellingPrice = poItem.variation.unitSellingPrice ?? 0;
      const buyingPrice = poItem.unitBuyingPrice ?? 0;

      const profit = Number((sellingPrice - buyingPrice).toFixed(2));
      const profitMargin = buyingPrice > 0 ? Number(((profit / buyingPrice) * 100).toFixed(2)) : 0;

      return { itemName, sellingPrice, buyingPrice, profit, profitMargin };
    });
}

export async function getPurchaseOrderTotalProfitInfo() {
  const items = await db.purchaseOrderItem.findMany({
    include: { variation: true },
  });

  let totalSellingPrice = 0;
  let totalBuyingPrice = 0;

  for (const poItem of items) {
    const quantity = poItem.quantity;
    const selling = poItem.variation?.unitSellingPrice ?? 0;
    const buying = poItem.unitBuyingPrice ?? 0;

    totalSellingPrice += selling * quantity;
    totalBuyingPrice += buying * quantity;
  }

  const profit = totalSellingPrice - totalBuyingPrice;
  const profitMargin = totalBuyingPrice > 0 ? Number(((profit / totalBuyingPrice) * 100).toFixed(2)) : 0;

  return {
    totalSellingPrice: Number(totalSellingPrice.toFixed(2)),
    totalBuyingPrice: Number(totalBuyingPrice.toFixed(2)),
    profit: Number(profit.toFixed(2)),
    profitMargin,
  };
}

export async function getPurchaseOrderAggregatedProfitInfo() {
  const items = await db.purchaseOrderItem.findMany({
    include: { variation: { include: { item: true } } },
  });

  // Aggregate by item+variation
  const grouped = {};

  for (const poItem of items) {
    if (!poItem.variation?.item) continue;

    const key = `${poItem.variation.item.name} - ${poItem.variation.name}`;
    const buying = poItem.unitBuyingPrice ?? 0;
    const selling = poItem.variation.unitSellingPrice ?? 0;
    const qty = poItem.quantity;

    if (!grouped[key]) {
      grouped[key] = { totalBuyingPrice: 0, totalSellingPrice: 0 };
    }

    grouped[key].totalBuyingPrice += buying * qty;
    grouped[key].totalSellingPrice += selling * qty;
  }

  return Object.entries(grouped).map(([itemName, { totalBuyingPrice, totalSellingPrice }]) => {
    const profit = totalSellingPrice - totalBuyingPrice;
    const profitMargin = totalBuyingPrice > 0 ? Number(((profit / totalBuyingPrice) * 100).toFixed(2)) : 0;

    return {
      itemName,
      totalBuyingPrice: Number(totalBuyingPrice.toFixed(2)),
      totalSellingPrice: Number(totalSellingPrice.toFixed(2)),
      profit: Number(profit.toFixed(2)),
      profitMargin,
    };
  });
}

