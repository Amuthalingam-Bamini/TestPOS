import {
  createPurchaseOrderItem,
  getAllPurchaseOrderItems,
  getPurchaseOrderItemById,
  updatePurchaseOrderItemById,
  deletePurchaseOrderItemById,
} from './purchaseOrderItem.service.js';

export async function createPurchaseOrderItemHandler(request, reply) {
  const newItem = await createPurchaseOrderItem(request.body);
  return reply.status(201).send(newItem);
}

export async function getAllPurchaseOrderItemsHandler(request, reply) {
  const items = await getAllPurchaseOrderItems();
  return reply.send(items);
}

export async function getPurchaseOrderItemByIdHandler(request, reply) {
  const { id } = request.params;
  const item = await getPurchaseOrderItemById(Number(id));
  if (!item) return reply.status(404).send({ message: 'Not found' });
  return reply.send(item);
}

export async function updatePurchaseOrderItemHandler(request, reply) {
  const { id } = request.params;
  const updated = await updatePurchaseOrderItemById(Number(id), request.body);
  return reply.send(updated);
}

export async function deletePurchaseOrderItemHandler(request, reply) {
  const { id } = request.params;
  await deletePurchaseOrderItemById(Number(id));
  return reply.send({ message: 'Deleted successfully' });
}
