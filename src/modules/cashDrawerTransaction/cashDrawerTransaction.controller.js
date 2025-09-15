// ✅ controller/cashDrawerTransaction.controller.js
import {
  createCashDrawerTransaction,
  getAllCashDrawerTransactions,
  getCashDrawerTransactionById,
  updateCashDrawerTransaction,
  deleteCashDrawerTransaction,
  createRefundTransaction,
  getRefundsByCashierUserId 
} from "./cashDrawerTransaction.service.js";

// 🟣 NEW: Refund with restock logic
export async function refundCashDrawerTransactionHandler(request, reply) {
  try {
    const { cashDrawerId, saleId, variationId, amount, note } = request.body;

    if (!variationId) {
      return reply.status(400).send({ message: 'variationId is required' });
    }

    const transaction = await createCashDrawerTransaction({
      cashDrawerId,
      saleId,
      variationId,
      amount,
      note,
      type: "REFUND",
    });

    return reply.code(201).send(transaction);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: error.message });
  }
}

// 🟢 Existing
export async function createTransactionHandler(req, reply) {
  const transaction = await createCashDrawerTransaction(req.body);
  return reply.code(201).send(transaction);
}

export async function getAllTransactionsHandler(req, reply) {
  const transactions = await getAllCashDrawerTransactions();
  return reply.send(transactions);
}

export async function getTransactionByIdHandler(req, reply) {
  const { id } = req.params;
  const transaction = await getCashDrawerTransactionById(id);
  if (!transaction) return reply.status(404).send({ message: "Not found" });
  return reply.send(transaction);
}

export async function updateTransactionHandler(req, reply) {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const updatedTransaction = await updateCashDrawerTransaction(id, updateData);
    return reply.code(200).send(updatedTransaction);
  } catch (error) {
    if (error.code === "P2025") {
      return reply.code(404).send({ message: "Transaction not found" });
    }
    req.log.error(error);
    return reply.code(500).send({ message: "Internal Server Error" });
  }
}

export async function deleteTransactionHandler(req, reply) {
  try {
    const { id } = req.params;
    await deleteCashDrawerTransaction(id);
    return reply.code(200).send({ message: "Transaction deleted successfully" });
  } catch (error) {
    if (error.code === "P2025") {
      return reply.code(404).send({ message: "Transaction not found" });
    }
    req.log.error(error);
    return reply.code(500).send({ message: "Internal Server Error" });
  }
}

export async function refundHandler(request, reply) {
  try {
    const cashierUserId = request.user.id; // Assuming user info is added by auth plugin
    const refundData = request.body;
    const result = await createRefundTransaction({ ...refundData, cashierUserId });
    return reply.code(201).send(result);
  } catch (error) {
    console.error(error);
    return reply.status(400).send({ message: error.message });
  }
}

export async function getRefundsForCashierHandler(request, reply) {
  try {
    const cashierUserId = request.user.id;  // Assuming auth middleware adds user info
    const refunds = await getRefundsByCashierUserId(cashierUserId);
    return reply.code(200).send(refunds);
  } catch (error) {
    console.error(error);
    return reply.code(500).send({ message: error.message });
  }
}
