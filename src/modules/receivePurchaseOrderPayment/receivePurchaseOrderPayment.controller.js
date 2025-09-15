import * as receivePaymentService from "./receivePurchaseOrderPayment.service.js";

export async function createReceivePaymentHandler(req, reply) {
    try {
      const payment = await receivePaymentService.createReceivePayment(req.body);
      return reply.status(201).send(payment);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: error.message });
    }
  }

// Get all payments
export async function getAllReceivePaymentsHandler(req, reply) {
  try {
    const payments = await receivePaymentService.getAllReceivePayments();
    return reply.send(payments);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Get single payment by ID
export async function getReceivePaymentHandler(req, reply) {
  try {
    const payment = await receivePaymentService.getReceivePaymentById(Number(req.params.id));
    if (!payment) return reply.status(404).send({ message: "Payment not found" });
    return reply.send(payment);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Update payment
export async function updateReceivePaymentHandler(req, reply) {
  try {
    const payment = await receivePaymentService.updateReceivePayment(Number(req.params.id), req.body);
    return reply.send(payment);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Delete payment
export async function deleteReceivePaymentHandler(req, reply) {
  try {
    await receivePaymentService.deleteReceivePayment(Number(req.params.id));
    return reply.send({ message: "Payment deleted successfully" });
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

export async function receivedPaymentGrnHandler(req, reply) {
  try {
    const grnId = Number(req.params.grnId);
    const data = await receivePaymentService.receivedPaymentGrn(grnId);
    return reply.send(data);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: err.message });
  }
}