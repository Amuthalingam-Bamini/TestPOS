import {
    createTransferOrderItem,
    getAllTransferOrderItems,
    getTransferOrderItemById,
    updateTransferOrderItemById,
    deleteTransferOrderItemById,
  } from "./transferOrderItem.service.js";
  
  /* CREATE ------------------------------------------------ */
  export async function createTransferOrderItemHandler(req, reply) {
    const item = await createTransferOrderItem(req.body);
    return reply.status(201).send(item);
  }
  
  /* LIST -------------------------------------------------- */
  export async function getAllTransferOrderItemsHandler(_, reply) {
    const rows = await getAllTransferOrderItems();
    return reply.send(rows);
  }
  
  /* READ ONE --------------------------------------------- */
  export async function getTransferOrderItemByIdHandler(req, reply) {
    const row = await getTransferOrderItemById(Number(req.params.id));
    if (!row) return reply.status(404).send({ message: "Not found" });
    return reply.send(row);
  }
  
  /* UPDATE ------------------------------------------------ */
  export async function updateTransferOrderItemHandler(req, reply) {
    const updated = await updateTransferOrderItemById(
      Number(req.params.id),
      req.body,
    );
    return reply.send(updated);
  }
  
  /* DELETE ------------------------------------------------ */
  export async function deleteTransferOrderItemHandler(req, reply) {
    await deleteTransferOrderItemById(Number(req.params.id));
    return reply.send({ message: "Transfer‑order item deleted" });
  }
  