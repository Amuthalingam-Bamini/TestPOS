import { db } from "../../utils/prisma.js";
import { v4 as uuidv4 } from "uuid"; // For unique referenceNumber

// 🔵 Helper to round to fixed decimals
function round(value, decimals = 2) {
  return Number(Math.round(value + "e" + decimals) + "e-" + decimals);
}

// ✅ 1. Create Sale
export async function createSale(data) {
  return await db.sale.create({ data });
}

// ✅ 2. Get All Sales
export async function getAllSales() {
  return await db.sale.findMany({
    include: {
      saleItems: {
        include: {
          variation: true,
        },
      },
    },
  });
}

// ✅ 3. Get Sale By ID
export async function getSaleById(id) {
  return await db.sale.findUnique({
    where: { id },
    include: {
      saleItems: {
        include: {
          variation: true,
        },
      },
    },
  });
}

// ✅ 4. Update Sale By ID
export async function updateSaleById(id, data) {
  return await db.sale.update({
    where: { id },
    data,
  });
}

// ✅ 5. Delete Sale By ID
export async function deleteSaleById(id) {
  return await db.sale.delete({ where: { id } });
}

// ✅ 6. Minimal sale info using `variation`
export async function getSaleInformation() {
  const sales = await db.sale.findMany({
    include: {
      saleItems: {
        select: {
          variationId: true,
          quantity: true,
        },
      },
    },
    orderBy: { createdDate: "desc" },
  });

  return sales.map(sale => ({
    saleId: sale.id,
    paymentStatus: sale.paymentStatus || null,
    referenceNumber: sale.referenceNumber || null,
    paymentMethod: sale.paymentMethod || null,
    totalAmount: sale.totalAmount || 0,
    createdDate: sale.createdDate.toISOString(),
    items: Array.isArray(sale.saleItems)
      ? sale.saleItems.map(item => ({
          variationId: item.variationId,
          quantity: item.quantity,
        }))
      : [], // ✅ default empty array if null
  }));
}

/**
 * Helper: normalize sale item for API response
 */
function normalizeSaleItem(si) {
  return {
    id: si.id,
    saleId: si.saleId,
    variationId: si.variationId,
    quantity: si.quantity,
    unitPrice: si.unitPrice,
    totalPrice: si.totalPrice,
    variation: si.variation
      ? {
          id: si.variation.id,
          name: si.variation.name,
          sku: si.variation.sku,
          type: si.variation.type,
          barcode: si.variation.barcode,
          measurementUnit: si.variation.measurementUnit,
          unitBuyingPrice: si.variation.unitBuyingPrice,
          unitSellingPrice: si.variation.unitSellingPrice,
          mrp: si.variation.mrp,
          inStock: si.variation.inStock,
          expiredDate: si.variation.expiredDate,
          itemId: si.variation.itemId,
          itemName: si.variation.item?.name,
        }
      : null,
    discount: si.discount
      ? {
          id: si.discount.id,
          name: si.discount.name,
          percentage: si.discount.percentage,
        }
      : null,
    tax: si.tax
      ? {
          id: si.tax.id,
          name: si.tax.name,
          percentage: si.tax.percentage,
          type: si.tax.type,
        }
      : null,
    charge: si.charge
      ? {
          id: si.charge.id,
          name: si.charge.name,
          amount: si.charge.amount,
          type: si.charge.type,
        }
      : null,
  };
}

/**
 * ✅ Discount validity checker
 */
function isDiscountValidNow(discount) {
  if (!discount) return false;

  const now = new Date();

  // --- Date range checks ---
  if (discount.validFrom && new Date(discount.validFrom) > now) return false;
  if (discount.expiresOn && new Date(discount.expiresOn) < now) return false;

  // --- Day-of-week check ---
  if (discount.days) {
    const today = now.toLocaleString("en-US", { weekday: "long" }).toLowerCase(); // e.g., monday
    const days = discount.days.toLowerCase().trim();

    if (days === "all") return true;

    if ((days === "weekday" || days === "weekdays") && ["monday","tuesday","wednesday","thursday","friday"].includes(today)) return true;
  if ((days === "weekend" || days === "weekends") && ["saturday","sunday"].includes(today)) return true;

    // Support comma-separated specific days: "monday,tuesday"
    const allowedDays = days.split(",").map(d => d.trim());
    if (allowedDays.includes(today)) return true;

    return false; // today is not allowed
  }

  return true; // default if no day restriction
}

/**
 * 🟣 Full sale creation with discount/tax/charge checks
 */
export async function createFullSale(data) {
  const { userId, customerId, items, paymentMethod, amount, cashDrawerId } = data;

  let sale;

  await db.$transaction(async (tx) => {
    // 1️⃣ Create sale
    sale = await tx.sale.create({
      data: {
        userId,
        customerId,
        referenceNumber: `REF-${Date.now()}`,
        paymentStatus: "UNPAID",
        paymentMethod,
        totalAmount: 0,
      },
    });

    let totalAmount = 0;

    // 2️⃣ Process each sale item
    for (const saleItem of items) {
      const variation = await tx.variation.findUnique({
        where: { id: saleItem.variationId },
        include: { discount: true, tax: true, charge: true, item: true },
      });

      if (!variation) throw new Error(`Variation with id ${saleItem.variationId} not found`);

      const unitPrice = variation.unitSellingPrice;
      const quantity = saleItem.quantity;
      let totalPrice = unitPrice * quantity;

      // --- Discount selection (passed vs variation default)
      const discountSource = saleItem.discountId
        ? await tx.discount.findUnique({ where: { id: saleItem.discountId } })
        : variation.discount ?? null;

      let discount = null;
      let discountAmount = 0;

      // ✅ Validate discount
      if (discountSource && isDiscountValidNow(discountSource)) {
        discount = discountSource;
        discountAmount = totalPrice * (discount.percentage / 100);
      }

      // --- Tax selection
      const tax = saleItem.taxId
        ? await tx.tax.findUnique({ where: { id: saleItem.taxId } })
        : variation.tax;

      let taxAmount = 0;
      if (tax) {
        taxAmount = (totalPrice - discountAmount) * (tax.percentage / 100);
      }

      // --- Charge selection
      const charge = saleItem.chargeId
        ? await tx.charge.findUnique({ where: { id: saleItem.chargeId } })
        : variation.charge;

      let chargeAmount = 0;
      if (charge) {
        chargeAmount = charge.amount;
      }

      // --- Final totalPrice per item
      totalPrice = totalPrice - discountAmount + taxAmount + chargeAmount;
      totalAmount += totalPrice;

      // 3️⃣ Create SaleItem row
      await tx.saleItem.create({
        data: {
          saleId: sale.id,
          variationId: saleItem.variationId,
          quantity,
          unitPrice,
          totalPrice,
          discountId: discount?.id ?? null,
          taxId: tax?.id ?? null,
          chargeId: charge?.id ?? null,
        },
      });

      // 4️⃣ Update stock
      await tx.variation.update({
        where: { id: saleItem.variationId },
        data: { inStock: { decrement: quantity } },
      });
    }

    // 5️⃣ Payment
    const paidAmount = typeof amount === "number" && amount >= 0 ? amount : 0;
    let balance = paidAmount - totalAmount;
    if (balance < 0) balance = 0;

    await tx.payment.create({
      data: {
        saleId: sale.id,
        amount: paidAmount,
        balance,
        paymentMethod,
      },
    });

    // 6️⃣ Update sale with total & payment status
    const roundedTotal = Math.round(totalAmount * 100) / 100;
    const roundedPaid = Math.round(paidAmount * 100) / 100;
    let paymentStatus = "UNPAID";
    if (roundedPaid >= roundedTotal) paymentStatus = "PAID";
    else if (roundedPaid > 0) paymentStatus = "PARTIALLY_PAID";

    await tx.sale.update({
      where: { id: sale.id },
      data: { totalAmount: roundedTotal, paymentStatus },
    });

    // 7️⃣ Cash drawer transaction
    if (cashDrawerId) {
      await tx.cashDrawerTransaction.create({
        data: {
          cashDrawerId,
          saleId: sale.id,
          amount: roundedTotal,
          type: "SALE",
          note: `Auto-generated for sale REF-${sale.id}`,
        },
      });
    }
  });

  // 8️⃣ Fetch final full sale with relations
  const fullSale = await db.sale.findUnique({
    where: { id: sale.id },
    include: {
      saleItems: {
        include: {
          variation: { include: { item: true } },
          discount: true,
          tax: true,
          charge: true,
        },
      },
      payments: true,
      customer: true,
      user: true,
    },
  });

  fullSale.saleItems = fullSale.saleItems.map(normalizeSaleItem);
  return fullSale;
}




// 🔵 Fetch full sale with variation instead of item
export async function getFullSale(saleId) {
  const sale = await db.sale.findUnique({
    where: { id: saleId },
    include: {
      saleItems: {
        include: {
          variation: true,
          discount: true,
          tax: true,
          charge: true, 
        },
      },
      payments: true,
      user: true,
      customer: true,
    },
  });

  if (!sale) return null;
  sale.saleItems = sale.saleItems.map(normalizeSaleItem);
  return sale;
}

// 🟡 Minimal sale information with variationId
// export async function getSaleInformation() {
//   const sales = await db.sale.findMany({
//     include: {
//       saleItems: {
//         select: { variationId: true, quantity: true },
//       },
//     },
//     orderBy: { createdDate: "desc" },
//   });

//   return sales.map((sale) => ({
//     saleId: sale.id,
//     paymentStatus: sale.paymentStatus,
//     referenceNumber: sale.referenceNumber,
//     paymentMethod: sale.paymentMethod,
//     totalAmount: sale.totalAmount,
//     createdDate: sale.createdDate,
//     variations: sale.saleItems,
//   }));
// }

export async function getOrderedDetailsBySaleId(saleId) {
  const sale = await db.sale.findUnique({
    where: { id: saleId },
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

  if (!sale) return null;

  let totalDiscount = 0;
  let totalTax = 0;

  const items = sale.saleItems.map((si) => {
    const base = si.unitPrice * si.quantity;

    const discountValue = si.discount
      ? (base * si.discount.percentage) / 100
      : 0;

    const taxValue = si.tax
      ? (base * si.tax.percentage) / 100
      : 0;

    totalDiscount += discountValue;
    totalTax += taxValue;

    return {
      variationName: si.variation.name,  // changed here from itemName to variationName
      unitPrice: si.unitPrice,
      quantity: si.quantity,
      totalPrice: si.totalPrice,
    };
  });

  return {
    items,
    totalDiscount: Number(totalDiscount.toFixed(2)),
    totalTax: Number(totalTax.toFixed(2)),
    totalAmount: sale.totalAmount,
  };
}


export async function getTaxSplitUpDetailsBySaleId(saleId) {
  const sale = await db.sale.findUnique({
    where: { id: saleId },
    include: {
      saleItems: {
        include: {
          variation: true,
          tax: true,
        },
      },
    },
  });

  if (!sale) return null;

  let totalTaxAmount = 0;

  const taxDetails = sale.saleItems
    .filter(si => si.tax && si.variation)
    .map((si) => {
      const basePrice = si.unitPrice * si.quantity;
      const taxAmount = (basePrice * si.tax.percentage) / 100;
      totalTaxAmount += taxAmount;

      return {
        itemName: si.variation.name,
        taxName: si.tax.name,
        taxAmount: Number(taxAmount.toFixed(2)),
      };
    });

  return {
    saleId,
    taxDetails,
    totalTaxAmount: Number(totalTaxAmount.toFixed(2)),
  };
}

export async function getSalesSummary() {
  const allSaleItems = await db.saleItem.findMany({
    include: {
      variation: true,
      discount: true,
      tax: true,
    },
  });

  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { amount: true },
  });

  let grossSale = 0;
  let totalDiscount = 0;
  let totalTax = 0;

  let refundedAmount = 0;
  for (const refund of refundTransactions) {
    refundedAmount += parseFloat(refund.amount) || 0;
  }

  for (const si of allSaleItems) {
    const base = si.unitPrice * si.quantity;
    grossSale += base;

    if (si.discount) {
      totalDiscount += (base * si.discount.percentage) / 100;
    }

    if (si.tax) {
      totalTax += (base * si.tax.percentage) / 100;
    }
  }

  const netSale = grossSale - totalDiscount - refundedAmount;
  const netTotal = netSale + totalTax;

  return {
    grossSale: Number(grossSale.toFixed(2)),
    totalDiscount: Number(totalDiscount.toFixed(2)),
    refundedAmount: Number(refundedAmount.toFixed(2)),
    netSale: Number(netSale.toFixed(2)),
    totalTax: Number(totalTax.toFixed(2)),
    netTotal: Number(netTotal.toFixed(2)),
  };
}

export async function getSalesSummaryByPaymentMethod() {
  const allSales = await db.sale.findMany({
    include: {
      saleItems: {
        include: {
          variation: true,
          discount: true,
          tax: true,
        },
      },
      payments: true,
    },
  });

  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { saleId: true, amount: true },
  });

  const refundMap = {};
  for (const refund of refundTransactions) {
    const sid = refund.saleId;
    if (!refundMap[sid]) refundMap[sid] = 0;
    refundMap[sid] += parseFloat(refund.amount) || 0;
  }

  const result = {};

  for (const sale of allSales) {
    const paymentMethod = sale.paymentMethod || "UNKNOWN";

    if (!result[paymentMethod]) {
      result[paymentMethod] = {
        totalTransactions: 0,
        grossSale: 0,
        totalDiscount: 0,
        refundedAmount: 0,
        netSale: 0,
        totalTax: 0,
        netTotal: 0,
      };
    }

    result[paymentMethod].totalTransactions += 1;

    let grossSale = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    for (const si of sale.saleItems) {
      const base = si.unitPrice * si.quantity;
      grossSale += base;

      if (si.discount) {
        totalDiscount += (base * si.discount.percentage) / 100;
      }

      if (si.tax) {
        totalTax += (base * si.tax.percentage) / 100;
      }
    }

    const refundAmount = refundMap[sale.id] || 0;
    const netSale = grossSale - totalDiscount - refundAmount;
    const netTotal = netSale + totalTax;

    result[paymentMethod].grossSale += grossSale;
    result[paymentMethod].totalDiscount += totalDiscount;
    result[paymentMethod].refundedAmount += refundAmount;
    result[paymentMethod].totalTax += totalTax;
    result[paymentMethod].netSale += netSale;
    result[paymentMethod].netTotal += netTotal;
  }

  for (const method in result) {
    const summary = result[method];
    summary.grossSale = Number(summary.grossSale.toFixed(2));
    summary.totalDiscount = Number(summary.totalDiscount.toFixed(2));
    summary.refundedAmount = Number(summary.refundedAmount.toFixed(2));
    summary.netSale = Number(summary.netSale.toFixed(2));
    summary.totalTax = Number(summary.totalTax.toFixed(2));
    summary.netTotal = Number(summary.netTotal.toFixed(2));
  }

  return result;
}

export async function getItemSalesSummary() {
  // Fetch sale items with proper include (no select+include conflict)
  const saleItems = await db.saleItem.findMany({
    include: {
      variation: { 
        include: { 
          item: { 
            include: { category: true } // include item and its category
          } 
        } 
      },
      discount: true,
      tax: true,
      sale: true,
    },
  });

  // Fetch refund transactions
  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { saleId: true, amount: true },
  });

  // Map refunds by saleId
  const refundMap = {};
  for (const r of refundTransactions) {
    const sid = r.saleId;
    if (!refundMap[sid]) refundMap[sid] = 0;
    refundMap[sid] += parseFloat(r.amount) || 0;
  }

  // Map total sale amounts by saleId
  const saleTotals = {};
  for (const si of saleItems) {
    if (!si.sale) continue; // skip null sales
    const sid = si.sale.id;
    const base = si.unitPrice * si.quantity;
    if (!saleTotals[sid]) saleTotals[sid] = 0;
    saleTotals[sid] += base;
  }

  // Build summary by variation
  const summary = {};

  for (const si of saleItems) {
    if (!si.variation || !si.sale) continue;

    const variationId = si.variation.id;
    const variationName = si.variation.name;
    const itemName = si.variation.item?.name || "Unknown Item";
    const category = si.variation.item?.category?.name || "Uncategorized";

    if (!summary[variationId]) {
      summary[variationId] = {
        variationName,
        itemName,
        category,
        totalQuantity: 0,
        grossSale: 0,
        totalDiscount: 0,
        refundedAmount: 0,
        netSale: 0,
        totalTax: 0,
        netTotal: 0,
      };
    }

    const quantity = si.quantity;
    const base = si.unitPrice * quantity;

    const discountAmount = si.discount
      ? (base * si.discount.percentage) / 100
      : 0;

    const taxAmount = si.tax
      ? (base * si.tax.percentage) / 100
      : 0;

    const saleId = si.sale.id;
    const totalSaleAmount = saleTotals[saleId] || 0;
    const saleRefundAmount = refundMap[saleId] || 0;

    const refundAmount = totalSaleAmount > 0
      ? (base / totalSaleAmount) * saleRefundAmount
      : 0;

    const netSale = base - discountAmount - refundAmount;
    const netTotal = netSale + taxAmount;

    const current = summary[variationId];
    current.totalQuantity += quantity;
    current.grossSale += base;
    current.totalDiscount += discountAmount;
    current.refundedAmount += refundAmount;
    current.totalTax += taxAmount;
    current.netSale += netSale;
    current.netTotal += netTotal;
  }

  // Round numbers to 2 decimals
  for (const id in summary) {
    const s = summary[id];
    s.grossSale = Number(s.grossSale.toFixed(2));
    s.totalDiscount = Number(s.totalDiscount.toFixed(2));
    s.totalTax = Number(s.totalTax.toFixed(2));
    s.refundedAmount = Number(s.refundedAmount.toFixed(2));
    s.netSale = Number(s.netSale.toFixed(2));
    s.netTotal = Number(s.netTotal.toFixed(2));
  }

  return Object.values(summary);
}



export async function getCategorySalesSummary() {
  // Step 1: Fetch saleItems with related variation, item, and category info, plus discount, tax, sale
  const saleItems = await db.saleItem.findMany({
    include: {
      variation: {
        include: {
          item: {
            include: { category: true }
          }
        }
      },
      discount: true,
      tax: true,
      sale: true,
    },
  });

  // Step 2: Fetch refund transactions by saleId
  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { saleId: true, amount: true },
  });

  // Step 3: Aggregate refund amounts by saleId
  const refundMap = {};
  for (const r of refundTransactions) {
    if (!refundMap[r.saleId]) refundMap[r.saleId] = 0;
    refundMap[r.saleId] += parseFloat(r.amount) || 0;
  }

  // Step 4: Calculate total base sale amount per saleId
  const saleTotals = {};
  for (const si of saleItems) {
    const sid = si.sale.id;
    const base = si.unitPrice * si.quantity;
    if (!saleTotals[sid]) saleTotals[sid] = 0;
    saleTotals[sid] += base;
  }

  const summary = {};

  for (const si of saleItems) {
    // Use variation -> item -> category to get category name
    const categoryName = si.variation?.item?.category
      ? si.variation.item.category.name
      : "Uncategorized";

    if (!summary[categoryName]) {
      summary[categoryName] = {
        category: categoryName,
        totalQuantity: 0,
        grossSale: 0,
        totalDiscount: 0,
        refundedAmount: 0,
        netSale: 0,
        totalTax: 0,
        netTotal: 0,
      };
    }

    const quantity = si.quantity;
    const base = si.unitPrice * quantity;

    const discountAmount = si.discount
      ? (base * si.discount.percentage) / 100
      : 0;

    const taxAmount = si.tax
      ? (base * si.tax.percentage) / 100
      : 0;

    // Step 5: Calculate refund allocation proportionally by saleId
    const saleId = si.sale.id;
    const totalSaleAmount = saleTotals[saleId] || 0;
    const saleRefundAmount = refundMap[saleId] || 0;

    const refundAmount = totalSaleAmount > 0
      ? (base / totalSaleAmount) * saleRefundAmount
      : 0;

    const netSale = base - discountAmount - refundAmount;
    const netTotal = netSale + taxAmount;

    // Step 6: Aggregate per category
    const current = summary[categoryName];
    current.totalQuantity += quantity;
    current.grossSale += base;
    current.totalDiscount += discountAmount;
    current.refundedAmount += refundAmount;
    current.totalTax += taxAmount;
    current.netSale += netSale;
    current.netTotal += netTotal;
  }

  // Step 7: Round all amounts
  for (const category in summary) {
    const c = summary[category];
    c.grossSale = Number(c.grossSale.toFixed(2));
    c.totalDiscount = Number(c.totalDiscount.toFixed(2));
    c.totalTax = Number(c.totalTax.toFixed(2));
    c.refundedAmount = Number(c.refundedAmount.toFixed(2));
    c.netSale = Number(c.netSale.toFixed(2));
    c.netTotal = Number(c.netTotal.toFixed(2));
  }

  return Object.values(summary);
}

export async function getEmployeeSalesSummary() {
  // 1. Fetch all sales with user and saleItems info (including variation)
  const sales = await db.sale.findMany({
    include: {
      user: true,
      saleItems: {
        include: {
          variation: true,
          discount: true,
          tax: true,
        },
      },
    },
  });

  // 2. Fetch all refund transactions with saleId
  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { saleId: true, amount: true },
  });

  // 3. Build a map of total refunds by saleId
  const refundsBySaleId = {};
  for (const r of refundTransactions) {
    if (!refundsBySaleId[r.saleId]) refundsBySaleId[r.saleId] = 0;
    refundsBySaleId[r.saleId] += parseFloat(r.amount) || 0;
  }

  // 4. Build a map of refunds by userId by summing refunds of their sales
  const refundsByUserId = {};
  for (const sale of sales) {
    const saleRefund = refundsBySaleId[sale.id] || 0;
    const uid = sale.userId;

    if (!refundsByUserId[uid]) refundsByUserId[uid] = 0;
    refundsByUserId[uid] += saleRefund;
  }

  const summary = {};

  // 5. Aggregate sales per user, also add refunds from refundsByUserId map
  for (const sale of sales) {
    const userId = sale.userId;
    const userName = sale.user?.name || "Unknown";

    if (!summary[userId]) {
      summary[userId] = {
        userId,
        userName,
        salesCount: 0,
        grossSale: 0,
        totalDiscount: 0,
        refundedAmount: 0,
        netSale: 0,
        totalTax: 0,
        netTotal: 0,
      };
    }

    summary[userId].salesCount += 1;

    let grossSale = 0;
    let totalDiscount = 0;
    let totalTax = 0;

    for (const si of sale.saleItems) {
      const base = si.unitPrice * si.quantity;
      grossSale += base;

      if (si.discount) {
        totalDiscount += (base * si.discount.percentage) / 100;
      }

      if (si.tax) {
        totalTax += (base * si.tax.percentage) / 100;
      }
    }

    const netSale = grossSale - totalDiscount;
    const netTotal = netSale + totalTax;

    summary[userId].grossSale += grossSale;
    summary[userId].totalDiscount += totalDiscount;
    summary[userId].totalTax += totalTax;
    summary[userId].netSale += netSale;
    summary[userId].netTotal += netTotal;

    // 6. Add refunds for this user (employee) from the precomputed map
    summary[userId].refundedAmount = refundsByUserId[userId] || 0;
  }

  // 7. Round off values
  for (const id in summary) {
    const s = summary[id];
    s.grossSale = Number(s.grossSale.toFixed(2));
    s.totalDiscount = Number(s.totalDiscount.toFixed(2));
    s.totalTax = Number(s.totalTax.toFixed(2));
    s.netSale = Number(s.netSale.toFixed(2));
    s.netTotal = Number(s.netTotal.toFixed(2));
    s.refundedAmount = Number(s.refundedAmount.toFixed(2));
  }

  return Object.values(summary);
}

export async function getCustomerSalesSummary() {
  // 1. Fetch all sales with related customer and saleItems (including variation)
  const sales = await db.sale.findMany({
    include: {
      customer: true,
      saleItems: {
        include: {
          variation: {
            include: {
              discount: true,
              tax: true,
            },
          },
          discount: true,
          tax: true,
        },
      },
    },
  });

  // 2. Fetch refunds by saleId
  const refundTransactions = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
    select: { saleId: true, amount: true },
  });

  // 3. Map refunds by saleId
  const refundsBySaleId = {};
  for (const refund of refundTransactions) {
    if (!refundsBySaleId[refund.saleId]) refundsBySaleId[refund.saleId] = 0;
    refundsBySaleId[refund.saleId] += parseFloat(refund.amount) || 0;
  }

  // 4. Map refunds by customerId
  const refundsByCustomerId = {};
  for (const sale of sales) {
    if (!sale.customerId) continue;

    const refundAmount = refundsBySaleId[sale.id] || 0;
    const custId = sale.customerId;
    if (!refundsByCustomerId[custId]) refundsByCustomerId[custId] = 0;
    refundsByCustomerId[custId] += refundAmount;
  }

  const summary = {};

  // 5. Aggregate sales and refunds by customer
  for (const sale of sales) {
    if (!sale.customerId) continue;

    const customerId = sale.customerId;
    const customerCode = sale.customer?.code || "N/A";
    const customerName = sale.customer?.name || "Unknown";

    if (!summary[customerId]) {
      summary[customerId] = {
        customerId,
        customerCode,
        customerName,
        transactions: 0,
        grossSale: 0,
        totalDiscount: 0,
        refundedAmount: 0,
        netSale: 0,
        totalTax: 0,
        netTotal: 0,
      };
    }

    summary[customerId].transactions += 1;

    let gross = 0;
    let discount = 0;
    let tax = 0;

    for (const si of sale.saleItems) {
      const base = si.unitPrice * si.quantity;
      gross += base;

      // Use discount from saleItem if present, else from variation
      const discountPerc = si.discount?.percentage ?? si.variation?.discount?.percentage ?? 0;
      discount += (base * discountPerc) / 100;

      // Use tax from saleItem if present, else from variation
      const taxPerc = si.tax?.percentage ?? si.variation?.tax?.percentage ?? 0;
      tax += (base * taxPerc) / 100;
    }

    const netSale = gross - discount;
    const netTotal = netSale + tax;

    const c = summary[customerId];
    c.grossSale += gross;
    c.totalDiscount += discount;
    c.totalTax += tax;
    c.netSale += netSale;
    c.netTotal += netTotal;

    // Add refund amount
    c.refundedAmount = refundsByCustomerId[customerId] || 0;
  }

  // 7. Round off amounts
  for (const id in summary) {
    const s = summary[id];
    s.grossSale = Number(s.grossSale.toFixed(2));
    s.totalDiscount = Number(s.totalDiscount.toFixed(2));
    s.totalTax = Number(s.totalTax.toFixed(2));
    s.netSale = Number(s.netSale.toFixed(2));
    s.netTotal = Number(s.netTotal.toFixed(2));
    s.refundedAmount = Number(s.refundedAmount.toFixed(2));
  }

  return Object.values(summary);
}


export async function getCustomerItemDetails() {
  // Fetch sales excluding guests, include customer and saleItems with variations and items
  const sales = await db.sale.findMany({
    where: { NOT: { customerId: null } },
    include: {
      customer: true,
      saleItems: {
        include: {
          variation: {
            include: {
              item: true, // include item to get itemName
            },
          },
        },
      },
    },
  });

  // Fetch refunds
  const allRefunds = await db.cashDrawerTransaction.findMany({
    where: { type: "REFUND" },
  });

  // Map refunds by saleId
  const refundMap = {};
  for (const r of allRefunds) {
    if (!refundMap[r.saleId]) refundMap[r.saleId] = 0;
    refundMap[r.saleId] += Number(r.amount);
  }

  const summary = {};

  for (const sale of sales) {
    const customerId = sale.customerId;
    const customerCode = sale.customer?.code || "N/A";
    const customerName = sale.customer?.name || "Unknown";

    if (!summary[customerId]) {
      summary[customerId] = {
        customerId,
        customerCode,
        customerName,
        items: [],
      };
    }

    const saleRefund = refundMap[sale.id] || 0;
    const totalBase = sale.saleItems.reduce((sum, si) => sum + si.unitPrice * si.quantity, 0);

    for (const si of sale.saleItems) {
      const base = si.unitPrice * si.quantity;

      let refundedAmount = 0;
      if (saleRefund > 0 && totalBase > 0) {
        refundedAmount = (base / totalBase) * saleRefund;
      } else if (saleRefund > 0 && totalBase === 0) {
        refundedAmount = sale.saleItems.length > 0
          ? saleRefund / sale.saleItems.length
          : saleRefund;
      }

      summary[customerId].items.push({
        saleId: sale.id,
        variationId: si.variationId,
        saleVariationName: si.variation?.name || "Unknown Variation",
        itemName: si.variation?.item?.name || "Unknown Item",
        quantity: si.quantity,
        refundedAmount: Number(refundedAmount.toFixed(2)),
      });
    }
  }

  return Object.values(summary);
}



export async function getTaxSummaryReport() {
  const saleItems = await db.saleItem.findMany({
    include: {
      variation: true,
      tax: true,
    },
  });

  const summary = {};
  let totalNonTaxableAmount = 0;

  for (const si of saleItems) {
    const baseAmount = si.unitPrice * si.quantity;

    if (si.tax) {
      const taxName = si.tax.name;
      const taxPercentage = si.tax.percentage;

      if (!summary[taxName]) {
        summary[taxName] = {
          taxName,
          taxableAmount: 0,
          totalTax: taxPercentage,
          totalTaxCollected: 0,
        };
      }

      const taxAmount = (baseAmount * taxPercentage) / 100;

      summary[taxName].taxableAmount += baseAmount;
      summary[taxName].totalTaxCollected += taxAmount;
    } else {
      totalNonTaxableAmount += baseAmount;
    }
  }

  // Round and format
  const result = Object.values(summary).map((t) => ({
    taxName: t.taxName,
    taxableAmount: Number(t.taxableAmount.toFixed(2)),
    totalTax: t.totalTax,
    totalTaxCollected: Number(t.totalTaxCollected.toFixed(2)),
  }));

  result.push({
    taxName: "Non-Taxable",
    taxableAmount: 0,
    totalTax: 0,
    totalTaxCollected: 0,
    nonTaxableAmount: Number(totalNonTaxableAmount.toFixed(2)),
  });

  return result;
}

export async function billing({ customerId, items, paymentMethod, amount, user }) {
  if (user.role !== "CASHIER") {
    throw new Error("Only cashiers can perform billing");
  }

  const openDrawer = await db.cashDrawer.findFirst({
    where: { userId: user.id, status: "OPEN" },
  });

  if (!openDrawer) throw new Error("No open cash drawer found for this cashier");

  const cashDrawerId = openDrawer.id;
  let sale;

  await db.$transaction(async (tx) => {
    // Step 1: Create Sale
    sale = await tx.sale.create({
      data: {
        userId: user.id,
        customerId,
        referenceNumber: `REF-${Date.now()}`,
        paymentStatus: "UNPAID",
        paymentMethod,
        totalAmount: 0,
      },
    });

    let totalAmount = 0;

    for (const saleItem of items) {
      const variationDetails = await tx.variation.findUnique({
        where: { id: saleItem.variationId },
        include: { discount: true, tax: true },
      });

      if (!variationDetails) throw new Error(`Variation ID ${saleItem.variationId} not found`);

      if (variationDetails.inStock < saleItem.quantity) {
        throw new Error(`Insufficient stock for variation ID ${saleItem.variationId}`);
      }

      const unitPrice = variationDetails.unitSellingPrice;
      const quantity = saleItem.quantity;
      let totalPrice = unitPrice * quantity;

      let discountAmount = 0;
      let taxAmount = 0;

      const discount = saleItem.discountId
        ? await tx.discount.findUnique({ where: { id: saleItem.discountId } })
        : variationDetails.discount;

      const tax = saleItem.taxId
        ? await tx.tax.findUnique({ where: { id: saleItem.taxId } })
        : variationDetails.tax;

      if (discount) discountAmount = totalPrice * (discount.percentage / 100);
      if (tax) taxAmount = totalPrice * (tax.percentage / 100);

      totalPrice = totalPrice - discountAmount + taxAmount;
      totalAmount += totalPrice;

      await tx.saleItem.create({
        data: {
          saleId: sale.id,
          variationId: saleItem.variationId,
          quantity,
          unitPrice,
          totalPrice,
          discountId: discount?.id ?? null,
          taxId: tax?.id ?? null,
        },
      });

      // Step 2: Update variation stock
      await tx.variation.update({
        where: { id: saleItem.variationId },
        data: { inStock: { decrement: quantity } },
      });

      // ✅ Step 3: Update item stock from variations
      const variation = await tx.variation.findUnique({
        where: { id: saleItem.variationId },
        select: { itemId: true },
      });

      const updatedInStockSum = await tx.variation.aggregate({
        where: { itemId: variation.itemId },
        _sum: { inStock: true },
      });

      await tx.item.update({
        where: { id: variation.itemId },
        data: {
          inStock: updatedInStockSum._sum.inStock || 0,
        },
      });
    }

    const paidAmount = typeof amount === "number" && amount >= 0 ? amount : 0;
    let balance = paidAmount - totalAmount;
    if (balance < 0) balance = 0;

    await tx.payment.create({
      data: {
        saleId: sale.id,
        amount: paidAmount,
        balance,
        paymentMethod,
      },
    });

    const roundedTotal = round(totalAmount);
    const roundedPaid = round(paidAmount);
    let paymentStatus = "UNPAID";
    if (roundedPaid >= roundedTotal) paymentStatus = "PAID";
    else if (roundedPaid > 0) paymentStatus = "PARTIALLY_PAID";

    await tx.sale.update({
      where: { id: sale.id },
      data: { totalAmount: roundedTotal, paymentStatus },
    });

    await tx.cashDrawerTransaction.create({
      data: {
        cashDrawerId,
        saleId: sale.id,
        amount: roundedTotal,
        type: "SALE",
        note: `Billing sale REF-${sale.id}`,
      },
    });
  });

  return await db.sale.findUnique({
    where: { id: sale.id },
    include: {
      saleItems: {
        include: { variation: true, discount: true, tax: true },
      },
      payments: true,
      customer: true,
      user: true,
    },
  });
}


export async function getAllBillingResponses(userId) {
  const sales = await db.sale.findMany({
    where: {
      userId: userId, // ✅ Only retrieve sales made by the logged-in cashier
    },
    orderBy: { createdDate: 'desc' },
    include: {
      saleItems: {
        include: {
          variation: true,
          discount: true,
          tax: true,
        },
      },
      payments: true,
      customer: true,
      user: true,
    },
  });

  return sales.map((sale) => ({
    ...sale,
    saleItems: sale.saleItems.map((si) => ({
      ...si,
      discount: si.discount && si.discount.id
        ? {
            id: si.discount.id,
            name: si.discount.name,
            percentage: si.discount.percentage,
          }
        : null,
      tax: si.tax && si.tax.id
        ? {
            id: si.tax.id,
            name: si.tax.name,
            percentage: si.tax.percentage,
            type: si.tax.type,
          }
        : null,
    })),
  }));
}



export async function getPaymentDetailsBySaleId(saleId) {
  const payments = await db.payment.findMany({
    where: { saleId },
    select: {
      id: true,
      paymentMethod: true,
      paymentDate: true,
    },
  });

  return payments.map((payment) => ({
    paymentId: payment.id,
    paymentMethod: payment.paymentMethod,
    createdAt: payment.paymentDate,
  }));
}

export async function getAllBillingResponsesByUserId(userId) {
  // Fetch all sales for the given user
  const sales = await db.sale.findMany({
    where: { userId },
    orderBy: { createdDate: 'desc' },
    include: {
      saleItems: {
        include: {
          variation: true,
          discount: true,
          tax: true,
        },
      },
      payments: true,
      customer: true,
      user: true,
      refunds: true, // Include related refunds for filtering
    },
  });

  // Flatten all refunds of the user to filter against
  const userRefunds = await db.refund.findMany({
    where: { userId },
  });

  return sales.map((sale) => {
    const filteredSaleItems = sale.saleItems.filter((si) => {
      // Skip if this saleItem matches a refund's changedVariationId and changedQuantity
      return !userRefunds.some(
        (refund) =>
          refund.saleId === sale.id &&
          refund.changedVariationId === si.variationId &&
          refund.changedQuantity === si.quantity
      );
    });

    const filteredPayments = sale.payments.filter((p) => {
      // Skip if this payment matches a refund
      return !userRefunds.some(
        (refund) =>
          refund.saleId === sale.id &&
          refund.paymentAmount === p.amount &&
          refund.paymentMethod === p.paymentMethod &&
          refund.balance === p.balance
      );
    });

    return {
      ...sale,
      saleItems: filteredSaleItems.map((si) => ({
        ...si,
        discount: si.discount && si.discount.id
          ? {
              id: si.discount.id,
              name: si.discount.name,
              percentage: si.discount.percentage,
            }
          : null,
        tax: si.tax && si.tax.id
          ? {
              id: si.tax.id,
              name: si.tax.name,
              percentage: si.tax.percentage,
              type: si.tax.type,
            }
          : null,
      })),
      payments: filteredPayments,
      refunds: userRefunds.filter((r) => r.saleId === sale.id),
    };
  });
}
