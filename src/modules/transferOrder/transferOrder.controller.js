import {
  createTransferOrder,
  getAllTransferOrders,
  getTransferOrderById,
  updateTransferOrderById,
  deleteTransferOrderById,
  receivedTransferOrder
} from "./transferOrder.service.js";

export async function createTransferOrderHandler(req, reply) {
  try {
    const order = await createTransferOrder(req.body);
    return reply.status(201).send(order);
  } catch (err) {
    console.error("Create TransferOrder Error:", err);
    return reply.status(400).send({ message: err.message || "Internal Server Error" });
  }
}

export async function getAllTransferOrdersHandler(req, reply) {
  try {
    const orders = await getAllTransferOrders();
    return reply.send(orders);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: err.message || "Internal Server Error" });
  }
}

export async function getTransferOrderHandler(req, reply) {
  const { id } = req.params;
  const order = await getTransferOrderById(id);
  if (!order) return reply.status(404).send({ message: "Transfer order not found" });
  return reply.send(order);
}


export async function updateTransferOrderHandler(req, reply) {
  const { id } = req.params;
  const order = await updateTransferOrderById(Number(id), req.body);
  return reply.send(order);
}

export async function deleteTransferOrderHandler(req, reply) {
  const { id } = req.params;
  await deleteTransferOrderById(Number(id));
  return reply.send({ message: "Transfer order deleted successfully" });
}

export async function receivedTransferOrderHandler(req, reply) {
  try {
    const { id } = req.params;
    const order = await receivedTransferOrder(Number(id));
    return reply.send(order);
  } catch (err) {
    console.error("Received TransferOrder Error:", err);
    return reply.status(500).send({ message: err.message || "Internal Server Error" });
  }
}