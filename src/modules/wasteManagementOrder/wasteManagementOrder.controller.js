import * as wasteManagementOrderService from "./wasteManagementOrder.service.js";
// wasteManagementOrder.controller.js
import { updateWasteOrderById } from "./wasteManagementOrder.service.js";
import { updateWasteOrderSchema } from "./wasteManagementOrder.schema.js"; // <-- make sure the path is correct
import { z } from "zod";
// ====================== WASTE ORDER ======================

// Create a new waste order
export async function createWasteOrderHandler(req, reply) {
  try {
    const order = await wasteManagementOrderService.createWasteOrder(req.body);
    return reply.status(201).send(order);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Get all waste orders
export async function getAllWasteOrdersHandler(req, reply) {
  try {
    const orders = await wasteManagementOrderService.getAllWasteOrders();
    return reply.send(orders);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Get a single waste order by ID
export async function getWasteOrderHandler(req, reply) {
  try {
    const { id } = req.params;
    const order = await wasteManagementOrderService.getWasteOrderById(Number(id));
    if (!order) return reply.status(404).send({ message: "Order not found" });
    return reply.send(order);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Update a waste order
export async function updateWasteOrderHandler(req, reply) {
  try {
    const { id } = req.params;

    // Validate body
    const validated = updateWasteOrderSchema.parse(req.body);

    const updated = await updateWasteOrderById(Number(id), validated);
    return reply.send(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return reply.status(400).send({ message: err.errors });
    }
    return reply.status(500).send({ message: err.message });
  }
}

// Delete a waste order
export async function deleteWasteOrderHandler(req, reply) {
  try {
    const { id } = req.params;
    await wasteManagementOrderService.deleteWasteOrderById(Number(id));
    return reply.send({ message: "Order deleted successfully" });
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Receive a waste order
export async function receiveWasteOrderHandler(req, reply) {
  try {
    const { id } = req.params;
    const updatedOrder = await wasteManagementOrderService.receivedWasteManagementOrder(Number(id));
    return reply.send(updatedOrder);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: err.message });
  }
}

// Get full details of a waste order
export async function getWasteOrderFullHandler(req, reply) {
  try {
    const { id } = req.params;
    if (!id) {
      return reply.code(400).send({ message: "Waste Order ID is required" });
    }

    const wasteOrder = await wasteManagementOrderService.getWasteOrderWithDetails(Number(id));
    if (!wasteOrder) {
      return reply.code(404).send({ message: "Waste Order not found" });
    }

    // Optional: validate response with Zod before sending
    // wasteOrderFullResponseSchema.parse(wasteOrder);

    return reply.send(wasteOrder);
  } catch (err) {
    console.error("Error in getWasteOrderFullHandler:", err);
    return reply.code(500).send({ message: "Error fetching waste order" });
  }
}


// ====================== WASTE ITEM ======================

// Create a waste item
export async function createWasteItemHandler(req, reply) {
  try {
    const item = await wasteManagementOrderService.createWasteItem(req.body);
    return reply.status(201).send(item);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Get all waste items
export async function getAllWasteItemsHandler(req, reply) {
  try {
    const items = await wasteManagementOrderService.getAllWasteItems();
    return reply.send(items);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Get a single waste item by ID
export async function getWasteItemHandler(req, reply) {
  try {
    const { id } = req.params;
    const item = await wasteManagementOrderService.getWasteItemById(Number(id));
    if (!item) return reply.status(404).send({ message: "Item not found" });
    return reply.send(item);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Update a waste item
export async function updateWasteItemHandler(req, reply) {
  try {
    const { id } = req.params;
    const updated = await wasteManagementOrderService.updateWasteItemById(Number(id), req.body);
    return reply.send(updated);
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}

// Delete a waste item
export async function deleteWasteItemHandler(req, reply) {
  try {
    const { id } = req.params;
    await wasteManagementOrderService.deleteWasteItemById(Number(id));
    return reply.send({ message: "Item deleted successfully" });
  } catch (err) {
    return reply.status(500).send({ message: err.message });
  }
}
