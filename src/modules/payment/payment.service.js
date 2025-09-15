import { db } from "../../utils/prisma.js";

// Create a new payment
async function createPayment(data) {
  const payment = await db.payment.create({
    data,
  });
  return payment;
}

// Get all payments
async function getAllPayments() {
  return await db.payment.findMany({
    include: {
      sale: true, // Include related sale info if needed
    },
  });
}

// Get a payment by ID
async function getPaymentById(id) {
  return await db.payment.findUnique({
    where: { id: Number(id) },
    include: {
      sale: true,
    },
  });
}

// Update a payment by ID
async function updatePaymentById(id, data) {
  return await db.payment.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete a payment by ID
async function deletePaymentById(id) {
  return await db.payment.delete({
    where: { id: Number(id) },
  });
}

export {
  createPayment,
  getAllPayments,
  getPaymentById,
  updatePaymentById,
  deletePaymentById,
};
