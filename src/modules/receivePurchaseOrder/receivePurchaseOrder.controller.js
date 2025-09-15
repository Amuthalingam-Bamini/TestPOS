import {
  createReceivePO,
  getAllReceivePOs,
  getReceivePOById,
  updateReceivePOById,
  deleteReceivePOById,
  receivedPurchaseOrderStock
} from "./receivePurchaseOrder.service.js";

export async function createReceivePOHandler(req, reply) {
  console.log("Request body:", req.body); // Debugging
  try {
    const { receiveRecords, grnOrder } = await createReceivePO(req.body);
    return reply.status(201).send({ data: { receiveRecords, grnOrder } });
  } catch (err) {
    console.error(err);
    return reply.status(400).send({ message: err.message });
  }
}

// Get all Receive POs
export async function getAllReceivePOHandler(req, reply) {
  const records = await getAllReceivePOs();

  const formattedRecords = records.map(r => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  return reply.send({ data: formattedRecords });
}

export async function getReceivePOHandler(req, reply) {
  const { id } = req.params;
  const record = await getReceivePOById(Number(id));
  if (!record) return reply.status(404).send({ message: "Record not found" });
  return reply.send(record);
}

export async function updateReceivePOHandler(req, reply) {
  const { id } = req.params;
  const record = await updateReceivePOById(Number(id), req.body);
  return reply.send(record);
}

export async function deleteReceivePOHandler(req, reply) {
  const { id } = req.params;
  await deleteReceivePOById(Number(id));
  return reply.send({ message: "Record deleted successfully" });
}

export async function receivedPurchaseOrderStockHandler(req, reply) {
  try {
    const data = await receivedPurchaseOrderStock();
    return reply.status(200).send(data);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}
