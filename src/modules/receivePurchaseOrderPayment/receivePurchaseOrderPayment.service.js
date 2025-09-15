import { db } from "../../utils/prisma.js";

export async function createReceivePayment(input) {
    const { grnId, paidAmount, paymentMethod } = input;
  
    // 1️⃣ Get the GRN and its items
    const grn = await db.gRNOrder.findUnique({
      where: { id: grnId },
      include: { items: true },
    });
  
    if (!grn) {
      throw new Error("GRN not found");
    }
  
    // 2️⃣ Calculate total amount of the GRN (sellingPrice * receiveStock)
    const amount = grn.items.reduce((sum, item) => {
      return sum + item.sellingPrice * item.receiveStock;
    }, 0);
  
    // 3️⃣ Calculate pending amount
    let pendingAmount = amount - paidAmount;
    if (pendingAmount < 0) pendingAmount = 0;
  
    // 4️⃣ Determine payment status
    const paymentStatus = paidAmount >= amount ? "received" : "pending";
  
    // 5️⃣ Create the receivePurchaseOrderPayment record
    const payment = await db.receivePurchaseOrderPayment.create({
      data: {
        grnId,
        amount,
        paidAmount,
        pendingAmount,
        paymentStatus,
        paymentMethod,
      },
    });
  
    return payment;
  }

// Get all payments
export async function getAllReceivePayments() {
  return await db.receivePurchaseOrderPayment.findMany();
}

// Get single payment by ID
export async function getReceivePaymentById(id) {
  return await db.receivePurchaseOrderPayment.findUnique({ where: { id } });
}

// Update payment
export async function updateReceivePayment(id, data) {
  return await db.receivePurchaseOrderPayment.update({ where: { id }, data });
}

// Delete payment
export async function deleteReceivePayment(id) {
  return await db.receivePurchaseOrderPayment.delete({ where: { id } });
}

// 🔹 New function to get aggregated payment for a GRN
export async function receivedPaymentGrn(grnId) {
  // Get all payments for this GRN
  const payments = await db.receivePurchaseOrderPayment.findMany({
    where: { grnId },
    orderBy: { createdAt: "asc" },
  });

  if (!payments.length) {
    return {
      grnId,
      amount: 0,
      paidAmount: 0,
      pendingAmount: 0,
      paymentStatus: "pending",
      paymentMethod: null,
      createdAt: null,
      updatedAt: null,
    };
  }

  // Aggregate totals
  const amount = payments[0].amount; // total GRN amount is same for all payments
  const paidAmount = payments.reduce((sum, p) => sum + p.paidAmount, 0);
  const pendingAmount = Math.max(amount - paidAmount, 0);
  const paymentStatus = paidAmount >= amount ? "received" : "pending";

  // Auto-update GRNOrder if fully paid
  if (paymentStatus === "Received") {
    await db.gRNOrder.update({
      where: { id: grnId },
      data: { paymentStatus: "Received" },
    });
  }

  const paymentMethod = payments.map((p) => p.paymentMethod).join(", ");
  const createdAt = payments[0].createdAt;
  const updatedAt = payments[payments.length - 1].updatedAt;

  return {
    grnId,
    amount,
    paidAmount,
    pendingAmount,
    paymentStatus,
    paymentMethod,
    createdAt,
    updatedAt,
  };
}