// 🟣 service/cashDrawerTransaction.service.js
import { db } from "../../utils/prisma.js";

export async function createCashDrawerTransaction(data) {
  const {
    cashDrawerId,
    saleId,
    itemId, // 🟣 Required to target correct SaleItem
    amount,
    note,
    type: originalType,
  } = data;

  // 🟡 Infer type as REFUND if not given and saleId is present
  const type = originalType ?? (saleId ? "REFUND" : undefined);
  if (!type) {
    throw new Error("Transaction type could not be determined");
  }

  // 🔁 Begin logic only for REFUNDs
  if (type === "REFUND" && saleId) {
    return await db.$transaction(async (tx) => {
      // ✅ 1. Get all SaleItems related to the sale
      const saleItems = await tx.saleItem.findMany({
        where: { saleId },
        select: { id: true, itemId: true, quantity: true },
      });

      // ✅ 2. Find the SaleItem that matches provided itemId
      const matchedSaleItem = saleItems.find(
        (saleItem) => saleItem.itemId === itemId
      );

      if (!matchedSaleItem) {
        throw new Error(
          `Item with ID ${itemId} not found in sale ${saleId}`
        );
      }

      // ✅ 3. Create cash drawer transaction
      const transaction = await tx.cashDrawerTransaction.create({
        data: {
          cashDrawerId,
          saleId,
          type,
          amount,
          note,
        },
      });

      // ✅ 4. If "without damage", restore stock & reduce SaleItem quantity
      if (note?.toLowerCase() === "without damage") {
        // 🟩 4a. Update Item stock
        await tx.item.update({
          where: { id: itemId },
          data: {
            inStock: { increment: matchedSaleItem.quantity },
          },
        });

        // 🟥 4b. Reduce SaleItem quantity (set to 0 or subtract)
        await tx.saleItem.update({
          where: { id: matchedSaleItem.id },
          data: {
            quantity: 0, // Or use: quantity: { decrement: matchedSaleItem.quantity }
          },
        });
      }

      return transaction;
    });
  }

  // ✅ 5. Default for non-refund transactions
  return await db.cashDrawerTransaction.create({
    data: {
      cashDrawerId,
      saleId,
      type,
      amount,
      note,
    },
  });
}
export async function getAllCashDrawerTransactions() {
  return await db.cashDrawerTransaction.findMany();
}

export async function getCashDrawerTransactionById(id) {
  return await db.cashDrawerTransaction.findUnique({
    where: { id: Number(id) },
  });
}

export async function updateCashDrawerTransaction(id, data) {
  return await db.cashDrawerTransaction.update({
    where: { id: Number(id) },
    data,
  });
}

export async function deleteCashDrawerTransaction(id) {
  return await db.cashDrawerTransaction.delete({
    where: { id: Number(id) },
  });
}

export async function createRefundTransaction({
  referenceNumber,
  returnedVariationId,
  returnedQuantity,
  changedVariationId,
  changedQuantity,
  paymentMethod,
  paymentAmount,
  description,
  cashierUserId,
}) {
  return await db.$transaction(async (tx) => {
    // 1. Check open cash drawer for cashierUserId
    const openCashDrawer = await tx.cashDrawer.findFirst({
      where: { userId: cashierUserId, status: "OPEN" },
    });
    if (!openCashDrawer) throw new Error("No open cash drawer found for cashier");

    // 2. Get sale by referenceNumber with saleItems (including variation, discount, tax)
    const sale = await tx.sale.findUnique({
      where: { referenceNumber },
      include: {
        saleItems: {
          include: {
            variation: true,
            discount: true,
            tax: true,
          },
        },
      },
    });
    if (!sale) throw new Error("Sale not found");

    // 3. Find returned saleItem in saleItems by returnedVariationId
    const returnedSaleItem = sale.saleItems.find(
      (si) => si.variationId === returnedVariationId
    );
    if (!returnedSaleItem) throw new Error("Returned variation not found in sale");
    if (returnedQuantity > returnedSaleItem.quantity)
      throw new Error("Returned quantity exceeds sold quantity");

    // 4. Get changed variation info (with discount, tax)
    const changedVariation = await tx.variation.findUnique({
      where: { id: changedVariationId },
      include: {
        discount: true,
        tax: true,
      },
    });
    if (!changedVariation) throw new Error("Changed variation not found");

    // 5. Helper to calculate price with discount and tax
    function calcPrice(unitPrice, quantity, discount, tax) {
      const discMultiplier = 1 - (discount?.percentage ?? 0) / 100;
      const priceAfterDiscount = unitPrice * quantity * discMultiplier;
      const taxAmount = (unitPrice * quantity) * ((tax?.percentage ?? 0) / 100);
      return priceAfterDiscount + taxAmount;
    }

    // 6. Calculate totals
    const oldTotal = calcPrice(
      returnedSaleItem.variation.unitSellingPrice,
      returnedQuantity,
      returnedSaleItem.discount,
      returnedSaleItem.tax
    );

    const newTotal = calcPrice(
      changedVariation.unitSellingPrice,
      changedQuantity,
      changedVariation.discount,
      changedVariation.tax
    );

    if (newTotal < oldTotal) {
      throw new Error(
        "Invalid refund transaction: New total must be equal or greater than old total"
      );
    }

    const amount = newTotal - oldTotal;

    // 7. Create cash drawer transaction
    await tx.cashDrawerTransaction.create({
      data: {
        cashDrawerId: openCashDrawer.id,
        saleId: sale.id,
        type: "REFUND",
        amount,
        note: description,
      },
    });

    const balance = paymentAmount - amount;

    // 8. Always create a new payment record (do not update existing payments)
    await tx.payment.create({
      data: {
        saleId: sale.id,
        amount: paymentAmount,
        balance: balance,
        paymentMethod,
        paymentDate: new Date(),
      },
    });

    // 9. Update stock: increase returned variation stock
    await tx.variation.update({
      where: { id: returnedVariationId },
      data: {
        inStock: { increment: returnedQuantity },
      },
    });

    const returnedVariation = await tx.variation.findUnique({
      where: { id: returnedVariationId },
      select: { itemId: true },
    });
    if (!returnedVariation) throw new Error("Returned variation not found");

    await tx.item.update({
      where: { id: returnedVariation.itemId },
      data: {
        inStock: { increment: returnedQuantity },
      },
    });

    // 10. Update stock: decrease changed variation stock
    await tx.variation.update({
      where: { id: changedVariationId },
      data: {
        inStock: { decrement: changedQuantity },
      },
    });

    await tx.item.update({
      where: { id: changedVariation.itemId },
      data: {
        inStock: { decrement: changedQuantity },
      },
    });

    // 11. REMOVE update of returned saleItem quantity (as requested)
    // await tx.saleItem.update({...})

    // 12. Create new saleItem for changed variation
    const changedItemTotalPrice = calcPrice(
      changedVariation.unitSellingPrice,
      changedQuantity,
      changedVariation.discount,
      changedVariation.tax
    );

    await tx.saleItem.create({
      data: {
        saleId: sale.id,
        variationId: changedVariationId,
        quantity: changedQuantity,
        unitPrice: changedVariation.unitSellingPrice,
        discountId: changedVariation.discount?.id || null,
        taxId: changedVariation.tax?.id || null,
        totalPrice: changedItemTotalPrice,
      },
    });

    // 13. Create Refund record in Refund table with userId (cashierUserId)
    await tx.refund.create({
      data: {
        referenceNumber,
        returnedVariationId,
        returnedQuantity,
        changedVariationId,
        changedQuantity,
        paymentMethod,
        paymentAmount,
        saleId: sale.id,
        oldTotal,
        newTotal,
        balance,
        amount,
        description,
        type: "REFUND",
        userId: cashierUserId,
      },
    });

    // 14. Return transaction summary
    return {
      referenceNumber,
      returnedVariationId,
      returnedQuantity,
      changedVariationId,
      changedQuantity,
      paymentMethod,
      paymentAmount,
      description,
      balance,
      type: "REFUND",
      saleId: sale.id,
      oldTotal,
      newTotal,
      amount,
    };
  });
}


// service/cashDrawerTransaction.service.js

export async function getRefundsByCashierUserId(cashierUserId) {
  // Step 1: Get all refunds by userId
  const refunds = await db.refund.findMany({
    where: {
      userId: cashierUserId,
    },
    include: {
      sale: true, // Fetch associated Sale
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Step 2: Map each refund to enriched info
  const refundInfo = await Promise.all(
    refunds.map(async (refund) => {
      // Get the associated payment
      const payment = await db.payment.findFirst({
        where: {
          saleId: refund.saleId,
          amount: refund.paymentAmount,
          balance: refund.balance,
        },
        select: {
          paymentDate: true,
          sale: {
            select: {
              paymentStatus: true,
            },
          },
        },
      });

      // Fetch returnedVariation details
      const returnedVariation = await db.variation.findUnique({
        where: {
          id: refund.returnedVariationId,
        },
        select: {
          name: true,
          unitSellingPrice: true,
          item: {
            select: {
              name: true,
            },
          },
          discount: {
            select: {
              percentage: true,
            },
          },
          tax: {
            select: {
              percentage: true,
            },
          },
        },
      });

      // Fetch changedVariation details
      const changedVariation = await db.variation.findUnique({
        where: {
          id: refund.changedVariationId,
        },
        select: {
          name: true,
          unitSellingPrice: true,
          item: {
            select: {
              name: true,
            },
          },
          discount: {
            select: {
              percentage: true,
            },
          },
          tax: {
            select: {
              percentage: true,
            },
          },
        },
      });

      // Final structured response
      return {
        referenceNumber: refund.referenceNumber,
        date: payment?.paymentDate ?? null,
        paymentMethod: refund.paymentMethod,
        amount: refund.amount,
        paymentStatus: payment?.sale?.paymentStatus ?? 'UNKNOWN',
        returnedVariation: {
          variationName: returnedVariation?.name ?? null,
          itemName: returnedVariation?.item?.name ?? null,
          unitSellingPrice: returnedVariation?.unitSellingPrice ?? null,
          discountPercentage: returnedVariation?.discount?.percentage ?? 0,
          taxPercentage: returnedVariation?.tax?.percentage ?? 0,
        },
        changedVariation: {
          variationName: changedVariation?.name ?? null,
          itemName: changedVariation?.item?.name ?? null,
          unitSellingPrice: changedVariation?.unitSellingPrice ?? null,
          discountPercentage: changedVariation?.discount?.percentage ?? 0,
          taxPercentage: changedVariation?.tax?.percentage ?? 0,
        },
        fullRefundData: refund,
      };
    })
  );

  return refundInfo;
}
