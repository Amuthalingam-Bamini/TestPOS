import {
  createWasteItem,
  getAllWasteItems,
  getWasteItemById,
  updateWasteItem,
  deleteWasteItem,
} from "./wasteItem.service.js";

export async function createWasteItemHandler(request, reply) {
  try {
    const item = await createWasteItem(request.body);
    return reply.status(201).send(item);
  } catch (err) {
    console.error("Create WasteItem Error:", err);
    return reply.status(500).send({ message: err.message || "Internal Server Error" });
  }
}

export async function getAllWasteItemsHandler(_, reply) {
  const items = await getAllWasteItems();
  return reply.send(items);
}

export async function getWasteItemByIdHandler(request, reply) {
  const { id } = request.params;
  const item = await getWasteItemById(id);

  if (!item) {
    return reply.status(404).send({ message: "WasteItem not found" });
  }

  return reply.send(item);
}

export async function updateWasteItemHandler(request, reply) {
  const { id } = request.params;
  const item = await updateWasteItem(id, request.body);
  return reply.send(item);
}

export async function deleteWasteItemHandler(request, reply) {
  const { id } = request.params;
  await deleteWasteItem(id);
  return reply.send({ message: "WasteItem deleted successfully" });
}
