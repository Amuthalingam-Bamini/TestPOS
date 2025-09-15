// grnOrderItem.controller.js
import {
  createGRNOrderItem,
  getAllGRNOrderItems,
  getGRNOrderItemById,
  updateGRNOrderItem,
  deleteGRNOrderItem,
} from "./grnOrderItem.service.js";

import { ActivityLogger } from "../employeeActivity/employeeActivity.service.js";

export async function createGRNOrderItemHandler(request, reply) {
  try {
    const item = await createGRNOrderItem(request.body);

    if (request.user?.id) {
      await ActivityLogger.createGRNOrderItem(request.user.id, item.id, request.user.role);
    }

    return reply.status(201).send(item);
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error", error: err.message });
  }
}

export async function getAllGRNOrderItemsHandler(_, reply) {
  try {
    const items = await getAllGRNOrderItems();
    return reply.send(items);
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error", error: err.message });
  }
}

export async function getGRNOrderItemByIdHandler(request, reply) {
  try {
    const item = await getGRNOrderItemById(request.params.id);
    if (!item) return reply.status(404).send({ message: "GRN Order Item not found" });
    return reply.send(item);
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error", error: err.message });
  }
}

export async function updateGRNOrderItemHandler(request, reply) {
  try {
    const item = await updateGRNOrderItem(request.params.id, request.body);
    return reply.send(item);
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error", error: err.message });
  }
}

export async function deleteGRNOrderItemHandler(request, reply) {
  try {
    await deleteGRNOrderItem(request.params.id);
    return reply.send({ message: "GRN Order Item deleted successfully" });
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error", error: err.message });
  }
}
